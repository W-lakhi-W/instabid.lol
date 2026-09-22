from rest_framework import serializers
from .models import Category, Payment, Sundari


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "relation"]


class SundariSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    paid = serializers.SerializerMethodField()
    amount = serializers.SerializerMethodField()
    latest_payment_created_at = serializers.SerializerMethodField()

    class Meta:
        model = Sundari
        fields = [
            "id",
            "instagram_handle",
            "image",
            "followers",
            "following",
            "posts",
            "bio",
            "blue_tick",
            "category",
            "paid",
            "amount",
            "latest_payment_created_at",
        ]

    def get_paid(self, obj):
        latest_payment = obj.payment_set.order_by("-created_at").first()
        return bool(latest_payment and latest_payment.paid)

    def get_amount(self, obj):
        latest_payment = obj.payment_set.order_by("-created_at").first()
        if latest_payment is None:
            return 0
        return float(latest_payment.amount)

    def get_latest_payment_created_at(self, obj):
        latest_payment = obj.payment_set.order_by("-created_at").first()
        if latest_payment is None:
            return None
        return latest_payment.created_at.isoformat()


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            "id",
            "sundari",
            "razorpay_payment_id",
            "paid_by",
            "amount",
            "created_at",
            "order_id",
            "paid",
        ]


class PaymentCreateSerializer(serializers.Serializer):
    category = serializers.IntegerField()
    amount = serializers.DecimalField(max_digits=10, decimal_places=2)
    paid_by = serializers.CharField(max_length=100)
    profile = serializers.DictField()

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Amount must be greater than zero.")
        return value

    def validate_profile(self, value):
        if not value.get("username"):
            raise serializers.ValidationError("Verified Instagram profile is required.")
        return value