"""Export the current MySQL table definitions (DDL only) to docs/database_schema.sql."""
import os
import re
import sys
from pathlib import Path

project_root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(project_root))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
import django
django.setup()

from django.db import connection

if connection.vendor != "mysql":
    raise SystemExit(f"Expected MySQL, connected to {connection.vendor!r}.")

tables = connection.introspection.table_names()
definitions = {}
references = {}
with connection.cursor() as cursor:
    for table in tables:
        safe_name = table.replace("`", "``")
        cursor.execute(f"SHOW CREATE TABLE `{safe_name}`")
        row = cursor.fetchone()
        create_sql = row[1].rstrip().rstrip(";")
        # Auto-increment counters depend on data, so keep the generated schema clean.
        create_sql = re.sub(r"\sAUTO_INCREMENT=\d+", "", create_sql)
        definitions[table] = create_sql
        references[table] = set(re.findall(r"REFERENCES\s+`([^`]+)`", create_sql, re.IGNORECASE)) - {table}

# Put referenced tables before the tables that need them.
ordered = []
remaining = set(tables)
while remaining:
    ready = sorted(table for table in remaining if references[table].issubset(set(ordered)))
    if not ready:
        # Keep the export complete even if a database contains a cyclic FK relationship.
        ready = [sorted(remaining)[0]]
    ordered.extend(ready)
    remaining.difference_update(ready)

lines = [
    "-- FoodBankHub MySQL schema (DDL only; no application data).",
    "-- Generated from the project's current database structure.",
    "-- Primary keys and foreign keys are included in each CREATE TABLE statement.",
    "-- Select the target database with USE your_database_name; before running this file.",
    "",
    "SET FOREIGN_KEY_CHECKS=0;",
    "",
]
for table in ordered:
    lines.extend([f"-- Table: {table}", definitions[table] + ";", ""])
lines.extend(["SET FOREIGN_KEY_CHECKS=1;", ""])

output = project_root / "docs" / "database_schema.sql"
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text("\n".join(lines), encoding="utf-8")
print(f"Wrote {len(tables)} table definitions to {output}")
