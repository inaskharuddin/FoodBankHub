from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("inventory", "0007_supplierproduct_image_url"),
    ]

    operations = [
        migrations.RemoveField(
            model_name="inventory",
            name="threshold_level",
        ),
    ]
