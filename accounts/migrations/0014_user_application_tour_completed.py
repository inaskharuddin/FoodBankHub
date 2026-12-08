from django.db import migrations, models


def preserve_existing_tour_completions(apps, schema_editor):
    User = apps.get_model("accounts", "User")
    User.objects.filter(provider_tour_completed=True).update(application_tour_completed=True)
    User.objects.filter(supplier_tour_completed=True).update(application_tour_completed=True)


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0013_user_supplier_tour_completed"),
    ]

    operations = [
        migrations.AddField(
            model_name="user",
            name="application_tour_completed",
            field=models.BooleanField(default=False),
        ),
        migrations.RunPython(preserve_existing_tour_completions, migrations.RunPython.noop),
    ]
