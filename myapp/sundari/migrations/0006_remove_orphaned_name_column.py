from django.db import migrations


def remove_orphaned_name_column(apps, schema_editor):
    connection = schema_editor.connection
    table_name = schema_editor.quote_name("sundari_sundari")
    columns = {
        column.name
        for column in connection.introspection.get_table_description(
            connection.cursor(), "sundari_sundari"
        )
    }

    if "name" in columns:
        schema_editor.execute(f"ALTER TABLE {table_name} DROP COLUMN name")


def restore_name_column(apps, schema_editor):
    connection = schema_editor.connection
    columns = {
        column.name
        for column in connection.introspection.get_table_description(
            connection.cursor(), "sundari_sundari"
        )
    }

    if "name" not in columns:
        table_name = schema_editor.quote_name("sundari_sundari")
        schema_editor.execute(
            f"ALTER TABLE {table_name} "
            "ADD COLUMN name varchar(200) NOT NULL DEFAULT ''"
        )


class Migration(migrations.Migration):
    dependencies = [
        ("sundari", "0005_activevisitor"),
    ]

    operations = [
        migrations.RunPython(
            remove_orphaned_name_column,
            reverse_code=restore_name_column,
        ),
    ]
