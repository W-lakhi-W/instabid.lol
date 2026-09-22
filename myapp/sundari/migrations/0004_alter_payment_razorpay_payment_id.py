from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("sundari", "0003_sundari_profile_data"),
    ]

    operations = [
        migrations.AlterField(
            model_name="payment",
            name="razorpay_payment_id",
            field=models.CharField(blank=True, default="", max_length=100),
        ),
    ]