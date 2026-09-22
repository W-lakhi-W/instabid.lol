from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("sundari", "0004_alter_payment_razorpay_payment_id"),
    ]

    operations = [
        migrations.CreateModel(
            name="ActiveVisitor",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("visitor_id", models.CharField(max_length=100, unique=True)),
                ("last_seen", models.DateTimeField()),
            ],
        ),
        migrations.AddIndex(
            model_name="activevisitor",
            index=models.Index(fields=["last_seen"], name="sundari_act_last_se_cface9_idx"),
        ),
    ]