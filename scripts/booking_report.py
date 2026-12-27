"""Summarise local Darshana demo reservations without exporting traveller data."""

import argparse
import csv
import json
import os
import sqlite3
import sys
from contextlib import closing
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
QUERY = (ROOT / "server" / "booking_summary.sql").read_text(encoding="utf-8")
DEFAULT_DB = Path(os.environ.get("DARSHANA_DATA", ROOT.parent / ".darshana")) / "reservations.sqlite"


def report(database, start=None, end=None):
    if start and end and start > end:
        raise ValueError("The start date must be on or before the end date.")
    filters = {"start": start and start.isoformat(), "end": end and end.isoformat()}
    with closing(sqlite3.connect(database.resolve().as_uri() + "?mode=ro", uri=True)) as db:
        db.row_factory = sqlite3.Row
        cursor = db.execute(QUERY, filters)
        columns = [column[0] for column in cursor.description]
        return columns, [dict(row) for row in cursor]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--db", type=Path, default=DEFAULT_DB)
    parser.add_argument("--start", type=date.fromisoformat, help="First trip date, YYYY-MM-DD")
    parser.add_argument("--end", type=date.fromisoformat, help="Last trip date, YYYY-MM-DD")
    parser.add_argument("--format", choices=["csv", "json"], default="csv")
    args = parser.parse_args()
    try:
        columns, rows = report(args.db, args.start, args.end)
    except (sqlite3.Error, ValueError) as exc:
        parser.error(f"{exc} (database {args.db})")
    if args.format == "json":
        print(json.dumps(rows, indent=2))
    else:
        writer = csv.DictWriter(sys.stdout, fieldnames=columns)
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    main()
