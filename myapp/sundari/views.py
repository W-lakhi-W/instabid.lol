import asyncio
import json
import logging
import re
from decimal import Decimal
from typing import Optional

from django.conf import settings
from django.core.paginator import Paginator
from django.db.models import (
    BooleanField,
    DateTimeField,
    DecimalField,
    F,
    OuterRef,
    Subquery,
    Window,
)
from django.db.models.functions import RowNumber
from django.utils import timezone
from celery.result import AsyncResult
from playwright.async_api import (
    Browser,
    TimeoutError as PlaywrightTimeoutError,
    async_playwright,
)
import razorpay
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ActiveVisitor, Category, Payment, Sundari
from .serializer import (
    CategorySerializer,
    PaymentCreateSerializer,
    SundariSerializer,
)

logger = logging.getLogger(__name__)


class InstagramScraper:
    def __init__(self):
        self.playwright = None
        self.browser: Optional[Browser] = None

    async def start(self):
        self.playwright = await async_playwright().start()
        self.browser = await self.playwright.chromium.launch(
            headless=True,
            args=["--disable-dev-shm-usage", "--no-sandbox"],
        )

    async def close(self):
        if self.browser:
            await self.browser.close()
        if self.playwright:
            await self.playwright.stop()

    async def scrape(self, username: str):
        if not self.browser:
            raise RuntimeError("Scraper is not started")

        clean_username = username.strip().strip("/")
        profile_url = f"https://www.instagram.com/{clean_username}/"
        context = await self.browser.new_context(
            user_agent=(
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/140.0.0.0 Safari/537.36"
            ),
            viewport={"width": 1280, "height": 720},
        )
        page = await context.new_page()

        async def block_resources(route):
            if route.request.resource_type in {"image", "media", "font", "stylesheet"}:
                await route.abort()
            else:
                await route.continue_()

        await page.route("**/*", block_resources)
        try:
            response = await page.goto(
                profile_url,
                wait_until="domcontentloaded",
                timeout=15_000,
            )
            #test code output
            print("*******************************")
            print("*******************************")
            print("Requested URL:", profile_url)
            print("Final URL:", page.url)
            print("Page title:", await page.title())
            print("*******************************")
            print("*******************************")

            if not response:
                raise RuntimeError("Instagram did not return a profile page.")
            if response.status == 404:
                raise ValueError("Instagram account not found.")
            if response.status >= 400:
                raise RuntimeError(
                    f"Instagram rejected the profile request (HTTP {response.status})."
                )

            try:
                await page.wait_for_function(
                    """(username) => {
                        const title = document.querySelector(
                            'meta[property="og:title"]'
                        )?.content;
                        const html = document.documentElement?.innerHTML ?? "";
                        if (title?.toLowerCase().includes(`@${username.toLowerCase()}`)) {
                            return true;
                        }

                        const escapedUsername = username.replace(
                            /[.*+?^${}()|[\\]\\\\]/g,
                            "\\\\$&"
                        );
                        const userMatch = new RegExp(
                            `"username"\\\\s*:\\\\s*"${escapedUsername}"`,
                            "i"
                        ).exec(html);
                        if (!userMatch) {
                            return false;
                        }

                        const start = Math.max(0, userMatch.index - 2048);
                        const end = Math.min(
                            html.length,
                            userMatch.index + userMatch[0].length + 2048
                        );
                        return /"full_name"\\s*:/.test(html.slice(start, end));
                    }""",
                    arg=clean_username,
                    timeout=8_000,
                    polling=250,
                )
            except PlaywrightTimeoutError:
                pass

            data = await page.evaluate(
                """
                () => {
                    const getMeta = (property) => {
                        const element = document.querySelector(
                            `meta[property="${property}"]`
                        );
                        return element?.content ?? null;
                    };
                    return {
                        title: getMeta("og:title"),
                        description: getMeta("og:description"),
                        image: getMeta("og:image"),
                        document_title: document.title,
                    };
                }
                """
            )
            html = await page.content()
            try:
                return self._parse_profile(
                    username=clean_username,
                    url=profile_url,
                    data=data,
                    html=html,
                )
            except RuntimeError:
                target_username = re.compile(
                    rf'"username"\s*:\s*"{re.escape(clean_username)}"',
                    re.IGNORECASE,
                )
                logger.warning(
                    "Instagram page lacked target profile metadata "
                    "(status=%s, page_title=%r, login_url=%s, "
                    "target_username_found=%s, has_full_name=%s)",
                    response.status,
                    data.get("document_title"),
                    "/accounts/login" in page.url,
                    bool(target_username.search(html)),
                    '"full_name"' in html,
                )
                raise
        finally:
            await context.close()

    @staticmethod
    def _parse_profile(username, url, data, html):
        title = data.get("title") or data.get("document_title")
        description = data.get("description")
        name = None
        extracted_username = username

        if title:
            match = re.search(r"^(.*?)\s*\(@([^)]+)\)", title)
            if match:
                name = match.group(1).strip()
                extracted_username = match.group(2).strip()

        stats = {"followers": None, "following": None, "posts": None}
        if description:
            value = r"[\d,.]+(?:[KMB])?"
            for field, pattern in {
                "followers": rf"({value})\s+followers\b",
                "following": rf"({value})\s+following\b",
                "posts": rf"({value})\s+posts\b",
            }.items():
                match = re.search(pattern, description, re.IGNORECASE)
                if match:
                    stats[field] = match.group(1)

        def html_value(pattern):
            match = re.search(pattern, html)
            return match.group(1) if match else None

        stats["followers"] = stats["followers"] or html_value(
            r'"follower_count"\s*:\s*(\d+)'
        )
        stats["following"] = stats["following"] or html_value(
            r'"following_count"\s*:\s*(\d+)'
        )
        stats["posts"] = stats["posts"] or html_value(
            r'"all_media_count"\s*:\s*(\d+)'
        )
        verified_value = html_value(r'"is_verified"\s*:\s*(true|false)')
        biography_value = html_value(
            r'"biography"\s*:\s*"((?:\\.|[^"\\])*)"'
        )

        biography = None
        if biography_value:
            try:
                biography = json.loads(f'"{biography_value}"')
            except json.JSONDecodeError:
                pass

        if not name:
            name = InstagramScraper._profile_name_from_html(username, html)

        if not name:
            raise RuntimeError(
                "Instagram did not provide profile metadata; the page may be "
                "restricted or require sign-in."
            )

        return {
            "username": extracted_username,
            "name": name,
            "followers": stats["followers"],
            "following": stats["following"],
            "posts": stats["posts"],
            "verified": verified_value == "true" if verified_value else None,
            "bio": biography,
            "image": data.get("image"),
            "profile_url": url,
        }

    @staticmethod
    def _profile_name_from_html(username, html):
        username_pattern = re.compile(
            rf'"username"\s*:\s*"{re.escape(username)}"',
            re.IGNORECASE,
        )
        full_name_pattern = re.compile(
            r'"full_name"\s*:\s*"((?:\\.|[^"\\])*)"'
        )

        for username_match in username_pattern.finditer(html):
            context_start = max(0, username_match.start() - 2_048)
            context_end = min(len(html), username_match.end() + 2_048)
            full_name_match = full_name_pattern.search(
                html[context_start:context_end]
            )
            if full_name_match:
                try:
                    return json.loads(f'"{full_name_match.group(1)}"')
                except json.JSONDecodeError:
                    continue

        return None


async def get_instagram_user_data(username):
    if not username or not username.strip():
        raise ValueError("Instagram username is required.")

    scraper = InstagramScraper()
    await scraper.start()
    try:
        return await scraper.scrape(username)
    finally:
        await scraper.close()


def run_instagram_user_scraper(username):
    try:
        return asyncio.run(get_instagram_user_data(username))
    except RuntimeError:
        loop = asyncio.new_event_loop()
        try:
            return loop.run_until_complete(get_instagram_user_data(username))
        finally:
            loop.close()


class CategoryListView(APIView):
    def get(self, request):
        categories = Category.objects.all().order_by("id")
        serializer = CategorySerializer(categories, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class CategoryRankingsView(APIView):
    def get(self, request):
        categories = list(Category.objects.order_by("id"))
        latest_paid_payment = Payment.objects.filter(
            sundari=OuterRef("pk"), paid=True
        ).order_by("-created_at", "-id")

        ranked_sundaris = (
            Sundari.objects.select_related("category")
            .annotate(
                latest_paid_amount=Subquery(
                    latest_paid_payment.values("amount")[:1],
                    output_field=DecimalField(max_digits=10, decimal_places=2),
                ),
                latest_paid_created_at=Subquery(
                    latest_paid_payment.values("created_at")[:1],
                    output_field=DateTimeField(),
                ),
            )
            .filter(latest_paid_amount__isnull=False)
            .annotate(
                category_rank=Window(
                    expression=RowNumber(),
                    partition_by=[F("category_id")],
                    order_by=[
                        F("latest_paid_amount").desc(),
                        F("latest_paid_created_at").asc(),
                        F("id").asc(),
                    ],
                )
            )
            .filter(category_rank__lte=3)
            .order_by("category_id", "category_rank")
        )

        accounts_by_category = {category.id: [] for category in categories}
        for sundari in ranked_sundaris:
            accounts_by_category[sundari.category_id].append(
                {
                    "id": sundari.id,
                    "instagram_handle": sundari.instagram_handle,
                    "image": sundari.image,
                    "followers": sundari.followers,
                    "following": sundari.following,
                    "posts": sundari.posts,
                    "bio": sundari.bio,
                    "blue_tick": sundari.blue_tick,
                    "amount": float(sundari.latest_paid_amount),
                    "latest_payment_created_at": sundari.latest_paid_created_at.isoformat(),
                }
            )

        return Response(
            [
                {
                    "id": category.id,
                    "name": category.relation,
                    "accounts": accounts_by_category[category.id],
                }
                for category in categories
            ],
            status=status.HTTP_200_OK,
        )


class ActiveUsersView(APIView):
    active_window = timezone.timedelta(seconds=90)

    def get(self, request):
        return self._respond_with_count()

    def post(self, request):
        visitor_id = str(request.data.get("visitor_id", "")).strip()
        if not visitor_id or len(visitor_id) > 100:
            return Response(
                {"error": "A valid visitor_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if request.data.get("active", True) is False:
            ActiveVisitor.objects.filter(visitor_id=visitor_id).delete()
            return self._respond_with_count()

        ActiveVisitor.objects.update_or_create(
            visitor_id=visitor_id,
            defaults={"last_seen": timezone.now()},
        )
        return self._respond_with_count()

    def _respond_with_count(self):
        cutoff = timezone.now() - self.active_window
        ActiveVisitor.objects.filter(last_seen__lt=cutoff).delete()
        count = ActiveVisitor.objects.filter(last_seen__gte=cutoff).count()
        return Response({"active_users": count}, status=status.HTTP_200_OK)


class PaymentView(APIView):
    def post(self, request, instagram_handle):
        payment_serializer = PaymentCreateSerializer(data=request.data)
        if not payment_serializer.is_valid():
            return Response(payment_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        category_id = payment_serializer.validated_data["category"]
        amount = payment_serializer.validated_data["amount"]
        paid_by = payment_serializer.validated_data["paid_by"]
        profile = payment_serializer.validated_data["profile"]

        print("Razorpay Key ID:", settings.RAZORPAY_KEY_ID)

        try:
            category = Category.objects.get(id=category_id)
            normalized_username = (
                str(profile["username"]).strip().lstrip("@").lower()
            )
            sundari = Sundari.objects.filter(
                instagram_handle__iexact=normalized_username,
                category=category,
            ).first()
            if sundari is None:
                sundari = Sundari.objects.create(
                    instagram_handle=normalized_username,
                    category=category,
                )
            sundari.image = profile.get("image") or ""
            sundari.followers = profile.get("followers")
            sundari.following = profile.get("following")
            sundari.posts = profile.get("posts")
            sundari.bio = profile.get("bio") or ""
            sundari.blue_tick = profile.get("verified") is True
            sundari.save(
                update_fields=[
                    "category",
                    "image",
                    "followers",
                    "following",
                    "posts",
                    "bio",
                    "blue_tick",
                ]
            )

            client = razorpay.Client(
                auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
            )
            order = client.order.create(
                {
                    "amount": int((Decimal(str(amount)) * Decimal("100"))),
                    "currency": "INR",
                    "payment_capture": 1,
                    "receipt": f"sundari-{sundari.id}",
                }
            )

            payment_record = Payment.objects.create(
                sundari=sundari,
                paid_by=paid_by,
                amount=amount,
                order_id=order["id"],
            )
            payment_record.save()

            return Response(
                {
                    "order_id": payment_record.order_id,
                    "amount": str(payment_record.amount),
                    "currency": "INR",
                },
                status=status.HTTP_201_CREATED,
            )
        except Category.DoesNotExist:
            return Response(
                {"error": "Category not found."}, status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class VerifyPaymentView(APIView):
    def post(self, request, order_id):
        try:
            payment = Payment.objects.get(order_id=order_id)
            razorpay_order_id = request.data.get("razorpay_order_id")
            razorpay_payment_id = request.data.get("razorpay_payment_id")
            razorpay_signature = request.data.get("razorpay_signature")

            if not all((razorpay_order_id, razorpay_payment_id, razorpay_signature)):
                return Response(
                    {"error": "Payment verification data is incomplete."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if razorpay_order_id != payment.order_id:
                return Response(
                    {"error": "Payment order does not match."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            client = razorpay.Client(
                auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
            )
            client.utility.verify_payment_signature(
                {
                    "razorpay_order_id": razorpay_order_id,
                    "razorpay_payment_id": razorpay_payment_id,
                    "razorpay_signature": razorpay_signature,
                }
            )

            payment_details = client.payment.fetch(razorpay_payment_id)
            order_details = client.order.fetch(payment.order_id)

            expected_amount = int(payment.amount * Decimal("100"))
            if (
                payment_details.get("order_id") != payment.order_id
                or payment_details.get("amount") != expected_amount
                or payment_details.get("currency") != "INR"
                or payment_details.get("status") != "captured"
                or order_details.get("status") != "paid"
            ):
                return Response({"error": "Payment not completed."}, status=status.HTTP_400_BAD_REQUEST)

            payment.razorpay_payment_id = razorpay_payment_id
            payment.paid = True
            payment.save(update_fields=["razorpay_payment_id", "paid"])
            return Response({"message": "Payment verified successfully."}, status=status.HTTP_200_OK)
        except Payment.DoesNotExist:
            return Response({"error": "Payment not found."}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": "Payment verification failed."}, status=status.HTTP_400_BAD_REQUEST)


class SundariListView(APIView):
    def get(self, request):
        latest_payment = Payment.objects.filter(sundari=OuterRef("pk")).order_by(
            "-created_at"
        )

        sundaris = (
            Sundari.objects.select_related("category")
            .annotate(
                latest_payment_amount=Subquery(
                    latest_payment.values("amount")[:1],
                    output_field=DecimalField(max_digits=10, decimal_places=2),
                ),
                latest_payment_created_at=Subquery(
                    latest_payment.values("created_at")[:1],
                    output_field=DateTimeField(),
                ),
                latest_payment_paid=Subquery(
                    latest_payment.values("paid")[:1],
                    output_field=BooleanField(),
                ),
            )
            .filter(latest_payment_paid=True)
            .order_by("-latest_payment_amount", "latest_payment_created_at", "id")
        )

        category = request.query_params.get("category")
        if category and category != "All":
            sundaris = sundaris.filter(category__relation=category)

        if request.query_params.get("period") == "today":
            today = timezone.localdate()
            start = timezone.make_aware(
                timezone.datetime.combine(today, timezone.datetime.min.time())
            )
            end = start + timezone.timedelta(days=1)
            sundaris = sundaris.filter(
                latest_payment_created_at__gte=start,
                latest_payment_created_at__lt=end,
            )

        paginator = Paginator(sundaris, 50)
        try:
            page_number = int(request.query_params.get("page", 1))
        except (TypeError, ValueError):
            page_number = 1

        page = paginator.get_page(page_number)
        serializer = SundariSerializer(page.object_list, many=True)
        return Response(
            {
                "count": paginator.count,
                "page": page.number,
                "page_size": 50,
                "total_pages": paginator.num_pages,
                "has_next": page.has_next(),
                "has_previous": page.has_previous(),
                "results": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class InstagramHandleSearchView(APIView):
    def get(self, request):
        handle = request.query_params.get("instagram_handle", "").strip().lstrip("@").strip()
        if not handle:
            return Response(
                {"error": "instagram_handle is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        sundaris = Sundari.objects.select_related("category").filter(
            instagram_handle__icontains=handle
        ).order_by("instagram_handle")
        serializer = SundariSerializer(sundaris, many=True)
        return Response({"results": serializer.data}, status=status.HTTP_200_OK)


class DailyRankingsView(APIView):
    def get(self, request):
        payments = (
            Payment.objects.filter(paid=True)
            .select_related("sundari", "sundari__category")
            .order_by("-created_at", "-amount", "-id")
        )

        category = request.query_params.get("category")
        if category and category != "All":
            payments = payments.filter(sundari__category__relation=category)

        grouped = {}
        for payment in payments:
            day = timezone.localtime(payment.created_at).date().isoformat()
            grouped.setdefault(day, []).append(
                {
                    "id": payment.sundari_id,
                    "instagram_handle": payment.sundari.instagram_handle,
                    "image": payment.sundari.image,
                    "followers": payment.sundari.followers,
                    "following": payment.sundari.following,
                    "posts": payment.sundari.posts,
                    "bio": payment.sundari.bio,
                    "blue_tick": payment.sundari.blue_tick,
                    "category": {
                        "id": payment.sundari.category_id,
                        "relation": payment.sundari.category.relation,
                    },
                    "amount": float(payment.amount),
                    "latest_payment_created_at": payment.created_at.isoformat(),
                }
            )

        return Response(
            [
                {
                    "date": day,
                    "accounts": sorted(
                        accounts,
                        key=lambda account: (-account["amount"], -account["id"]),
                    ),
                }
                for day, accounts in grouped.items()
            ],
            status=status.HTTP_200_OK,
        )

class RetriveInstaUserData(APIView):

    def get(self, request, username):
        from .tasks import scrape_instagram_profile

        task = scrape_instagram_profile.delay(username)
        return Response(
            {"task_id": task.id, "status": "PENDING"},
            status=status.HTTP_202_ACCEPTED,
        )


class InstagramProfileTaskStatusView(APIView):
    def get(self, request, task_id):
        task = AsyncResult(task_id)

        if task.state in {"PENDING", "STARTED", "RETRY"}:
            return Response({"task_id": task_id, "status": task.state})

        if task.state == "SUCCESS":
            return Response(
                {"task_id": task_id, "status": task.state, "profile": task.result}
            )

        error = str(task.result or "Unable to fetch Instagram profile data.")
        return Response(
            {"task_id": task_id, "status": task.state, "error": error},
            status=status.HTTP_400_BAD_REQUEST,
        )