from django.db import models

# Create your models here.

class Category(models.Model):
    id = models.AutoField(primary_key=True)
    relation = models.CharField(max_length=100)

    def __str__(self):
        return self.relation

class Sundari(models.Model):
    id = models.AutoField(primary_key=True)
    instagram_handle = models.CharField(max_length=100)
    category = models.ForeignKey(Category, on_delete=models.CASCADE)
    image = models.URLField(max_length=2048, blank=True, default="")
    followers = models.CharField(max_length=50, null=True, blank=True)
    following = models.CharField(max_length=50, null=True, blank=True)
    posts = models.CharField(max_length=50, null=True, blank=True)
    bio = models.TextField(blank=True, default="")
    blue_tick = models.BooleanField(default=False)

    def __str__(self):
        return self.instagram_handle

    class Meta:
        unique_together = ('instagram_handle', 'category')

class Payment(models.Model):
    sundari = models.ForeignKey(Sundari, on_delete=models.CASCADE)
    razorpay_payment_id = models.CharField(max_length=100, blank=True, default="")
    paid_by = models.CharField(max_length=100)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    order_id = models.CharField(max_length=100, blank=True)
    paid = models.BooleanField(default=False)

    def __str__(self):
        return f"Payment for {self.sundari.instagram_handle} - {self.amount} - {'Paid' if self.paid else 'Pending'} - {self.order_id}"


class ActiveVisitor(models.Model):
    visitor_id = models.CharField(max_length=100, unique=True)
    last_seen = models.DateTimeField()

    class Meta:
        indexes = [models.Index(fields=["last_seen"])]