from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("inventory", "0006_supplierproduct_image"),
    ]

    operations = [
        migrations.AddField(
            model_name="supplierproduct",
            name="image_url",
            field=models.URLField(blank=True, default="", max_length=2000),
        ),
    ]
