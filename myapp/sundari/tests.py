import asyncio
import os
from decimal import Decimal
from unittest.mock import AsyncMock, Mock, patch

from django.test import TestCase
from rest_framework.test import APIClient

from .models import Category, Payment, Sundari
from .views import InstagramScraper


class PaymentFlowTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.category = Category.objects.create(relation="Premium")

    def test_scraped_profile_image_url_can_exceed_500_characters(self):
        image_url = "https://cdn.instagram.com/profile?" + "token=" + ("a" * 520)
        sundari = Sundari(instagram_handle="testuser", category=self.category)

        cleaned_image_url = Sundari._meta.get_field("image").clean(image_url, sundari)

        self.assertEqual(cleaned_image_url, image_url)

    @patch("sundari.views.razorpay.Client")
    @patch.dict(os.environ, {"RAZORPAY_KEY_ID": "test_key_id", "RAZORPAY_KEY_SECRET": "test_key_secret"}, clear=False)
    def test_creates_razorpay_order_and_stores_payment_details(self, mock_client_class):
        mock_client = mock_client_class.return_value
        mock_client.order.create.return_value = {"id": "order_123"}

        response = self.client.post(
            "/api/sundari/testuser/",
            {
                "category": self.category.id,
                "amount": "299.00",
                "paid_by": "john",
                "profile": {
                    "username": "testuser",
                    "image": "https://example.com/profile.jpg",
                    "followers": 1200,
                    "following": 300,
                    "posts": 45,
                    "bio": "Test profile",
                    "verified": True,
                },
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["order_id"], "order_123")
        self.assertEqual(response.data["amount"], "299.00")

        sundari = Sundari.objects.get(instagram_handle="testuser", category=self.category)
        self.assertEqual(sundari.image, "https://example.com/profile.jpg")
        self.assertEqual(sundari.followers, "1200")
        self.assertEqual(sundari.following, "300")
        self.assertEqual(sundari.posts, "45")
        self.assertEqual(sundari.bio, "Test profile")
        self.assertTrue(sundari.blue_tick)
        self.assertTrue(
            Payment.objects.filter(
                sundari=sundari,
                paid_by="john",
                amount="299.00",
                order_id="order_123",
                paid=False,
            ).exists()
        )

    def test_rejects_non_positive_amounts(self):
        for amount in ("0", "-1"):
            with self.subTest(amount=amount):
                response = self.client.post(
                    "/api/sundari/testuser/",
                    {
                        "category": self.category.id,
                        "amount": amount,
                        "paid_by": "john",
                        "profile": {"username": "testuser"},
                    },
                    format="json",
                )

                self.assertEqual(response.status_code, 400)
                self.assertIn("amount", response.data)

    @patch("sundari.views.razorpay.Client")
    def test_repeat_claim_reuses_existing_handle_in_same_category(self, mock_client_class):
        mock_client = mock_client_class.return_value
        mock_client.order.create.side_effect = [
            {"id": "order_first"},
            {"id": "order_second"},
        ]

        payload = {
            "category": self.category.id,
            "amount": "299.00",
            "paid_by": "john",
            "profile": {"username": "TestUser", "bio": "First profile"},
        }
        first_response = self.client.post(
            "/api/sundari/testuser/", payload, format="json"
        )
        payload["profile"] = {
            "username": "@testuser",
            "bio": "Same category profile",
        }
        second_response = self.client.post(
            "/api/sundari/testuser/", payload, format="json"
        )

        self.assertEqual(first_response.status_code, 201)
        self.assertEqual(second_response.status_code, 201)
        self.assertEqual(
            Sundari.objects.filter(instagram_handle__iexact="testuser").count(), 1
        )
        sundari = Sundari.objects.get(instagram_handle="testuser")
        self.assertEqual(sundari.category, self.category)
        self.assertFalse(sundari.blue_tick)
        self.assertEqual(Payment.objects.filter(sundari=sundari).count(), 2)

    @patch("sundari.views.razorpay.Client")
    def test_same_handle_can_claim_multiple_categories(self, mock_client_class):
        second_category = Category.objects.create(relation="Secondary")
        mock_client = mock_client_class.return_value
        mock_client.order.create.side_effect = [
            {"id": "order_primary"},
            {"id": "order_secondary"},
        ]
        base_payload = {
            "amount": "299.00",
            "paid_by": "john",
            "profile": {"username": "TestUser"},
        }

        first_response = self.client.post(
            "/api/sundari/testuser/",
            {**base_payload, "category": self.category.id},
            format="json",
        )
        second_response = self.client.post(
            "/api/sundari/testuser/",
            {**base_payload, "category": second_category.id},
            format="json",
        )

        self.assertEqual(first_response.status_code, 201)
        self.assertEqual(second_response.status_code, 201)
        self.assertEqual(
            Sundari.objects.filter(instagram_handle__iexact="testuser").count(), 2
        )
        self.assertEqual(
            set(
                Sundari.objects.filter(instagram_handle="testuser").values_list(
                    "category_id", flat=True
                )
            ),
            {self.category.id, second_category.id},
        )

    @patch("sundari.views.razorpay.Client")
    def test_verifies_signed_captured_payment(self, mock_client_class):
        sundari = Sundari.objects.create(
            instagram_handle="testuser", category=self.category
        )
        Payment.objects.create(
            sundari=sundari,
            paid_by="john",
            amount=Decimal("299.00"),
            order_id="order_123",
        )
        mock_client = mock_client_class.return_value
        mock_client.payment.fetch.return_value = {
            "order_id": "order_123",
            "amount": 29900,
            "currency": "INR",
            "status": "captured",
        }
        mock_client.order.fetch.return_value = {"status": "paid"}

        response = self.client.post(
            "/api/verify-payment/order_123/",
            {
                "razorpay_order_id": "order_123",
                "razorpay_payment_id": "pay_123",
                "razorpay_signature": "signature",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        mock_client.utility.verify_payment_signature.assert_called_once()
        payment = Payment.objects.get(order_id="order_123")
        self.assertTrue(payment.paid)
        self.assertEqual(payment.razorpay_payment_id, "pay_123")

    @patch("sundari.tasks.scrape_instagram_profile.delay")
    def test_instagram_user_endpoint_starts_profile_task(self, mock_scraper):
        mock_scraper.return_value.id = "task-123"

        response = self.client.get("/api/insta_user/testuser/")

        self.assertEqual(response.status_code, 202)
        self.assertEqual(response.data["task_id"], "task-123")
        self.assertEqual(response.data["status"], "PENDING")
        mock_scraper.assert_called_once_with("testuser")

    @patch("sundari.views.AsyncResult")
    def test_instagram_user_status_returns_profile(self, mock_result):
        mock_result.return_value.state = "SUCCESS"
        mock_result.return_value.result = {
            "username": "testuser",
            "name": "Test User",
        }

        response = self.client.get("/api/insta_user/status/task-123/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "SUCCESS")
        self.assertEqual(response.data["profile"]["username"], "testuser")

    def test_sundari_list_is_paginated(self):
        for index in range(51):
            sundari = Sundari.objects.create(
                instagram_handle=f"user{index}", category=self.category
            )
            Payment.objects.create(
                sundari=sundari,
                paid_by="john",
                amount=Decimal(index + 1),
                order_id=f"order_{index}",
                paid=True,
            )

        first_page = self.client.get("/api/sundaris/?page=1")
        second_page = self.client.get("/api/sundaris/?page=2")

        self.assertEqual(first_page.status_code, 200)
        self.assertEqual(first_page.data["count"], 51)
        self.assertEqual(first_page.data["total_pages"], 2)
        self.assertEqual(len(first_page.data["results"]), 50)
        self.assertEqual(len(second_page.data["results"]), 1)

    def test_category_rankings_returns_top_three_paid_accounts_per_category(self):
        empty_category = Category.objects.create(relation="Empty")
        for index in range(4):
            sundari = Sundari.objects.create(
                instagram_handle=f"ranked{index}", category=self.category
            )
            Payment.objects.create(
                sundari=sundari,
                paid_by="john",
                amount=Decimal(index + 1),
                order_id=f"ranked_order_{index}",
                paid=True,
            )

        unpaid_sundari = Sundari.objects.create(
            instagram_handle="unpaid", category=self.category
        )
        Payment.objects.create(
            sundari=unpaid_sundari,
            paid_by="john",
            amount=Decimal("999"),
            order_id="unpaid_order",
            paid=False,
        )

        response = self.client.get("/api/category-rankings/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["name"] for item in response.data], ["Premium", "Empty"])
        self.assertEqual(len(response.data[0]["accounts"]), 3)
        self.assertEqual(
            [account["instagram_handle"] for account in response.data[0]["accounts"]],
            ["ranked3", "ranked2", "ranked1"],
        )
        self.assertEqual(response.data[1]["accounts"], [])

    def test_search_finds_instagram_handle_case_insensitively(self):
        Sundari.objects.create(
            instagram_handle="AccountRanker", category=self.category
        )

        response = self.client.get(
            "/api/search/", {"instagram_handle": "@ranker"}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(
            response.data["results"][0]["instagram_handle"], "AccountRanker"
        )

    def test_search_requires_instagram_handle(self):
        response = self.client.get("/api/search/")

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["error"], "instagram_handle is required.")


class InstagramScraperTests(TestCase):
    def test_scrape_waits_for_profile_metadata(self):
        page = Mock()
        page.route = AsyncMock()
        page.goto = AsyncMock(return_value=Mock(status=200))
        page.wait_for_function = AsyncMock()
        page.evaluate = AsyncMock(
            return_value={
                "title": "Test User (@testuser) - Instagram photos and videos",
                "description": "1,200 followers, 300 following, 45 posts",
                "image": "https://example.com/profile.jpg",
            }
        )
        page.content = AsyncMock(return_value="")

        context = Mock()
        context.new_page = AsyncMock(return_value=page)
        context.close = AsyncMock()
        browser = Mock()
        browser.new_context = AsyncMock(return_value=context)

        scraper = InstagramScraper()
        scraper.browser = browser

        profile = asyncio.run(scraper.scrape("testuser"))

        self.assertEqual(profile["username"], "testuser")
        self.assertEqual(profile["name"], "Test User")
        page.wait_for_function.assert_awaited_once()
        wait_args = page.wait_for_function.await_args
        self.assertEqual(wait_args.kwargs["arg"], "testuser")
        self.assertEqual(wait_args.kwargs["timeout"], 8_000)

    def test_missing_page_metadata_is_not_reported_as_missing_account(self):
        with self.assertRaisesRegex(RuntimeError, "did not provide profile metadata"):
            InstagramScraper._parse_profile(
                username="testuser",
                url="https://www.instagram.com/testuser/",
                data={
                    "title": None,
                    "document_title": "Instagram",
                    "description": None,
                    "image": None,
                },
                html="",
            )

    def test_extracts_profile_name_from_matching_embedded_html_data(self):
        profile = InstagramScraper._parse_profile(
            username="testuser",
            url="https://www.instagram.com/testuser/",
            data={
                "title": None,
                "document_title": "Instagram",
                "description": None,
                "image": None,
            },
            html='{"username":"testuser","full_name":"Test User",'
            '"follower_count":1200,"following_count":300,'
            '"all_media_count":45,"is_verified":true}',
        )

        self.assertEqual(profile["name"], "Test User")
        self.assertEqual(profile["followers"], "1200")
        self.assertTrue(profile["verified"])

    def test_does_not_use_name_from_an_unrelated_profile(self):
        with self.assertRaisesRegex(RuntimeError, "did not provide profile metadata"):
            InstagramScraper._parse_profile(
                username="testuser",
                url="https://www.instagram.com/testuser/",
                data={"title": None, "document_title": "Instagram"},
                html='{"username":"otheruser","full_name":"Other User"}',
            )
