from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("sundari", "0002_alter_category_id_alter_sundari_id"),
    ]

    operations = [
        migrations.AddField(
            model_name="sundari",
            name="bio",
            field=models.TextField(blank=True, default=""),
        ),
        migrations.AddField(
            model_name="sundari",
            name="followers",
            field=models.PositiveBigIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="sundari",
            name="following",
            field=models.PositiveBigIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="sundari",
            name="image",
            field=models.URLField(blank=True, default="", max_length=500),
        ),
        migrations.AddField(
            model_name="sundari",
            name="posts",
            field=models.PositiveBigIntegerField(blank=True, null=True),
        ),
    ]