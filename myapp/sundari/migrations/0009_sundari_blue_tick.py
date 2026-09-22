from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("sundari", "0008_alter_sundari_followers_alter_sundari_following_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="sundari",
            name="blue_tick",
            field=models.BooleanField(default=False),
        ),
    ]