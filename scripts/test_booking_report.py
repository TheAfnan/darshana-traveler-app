import json
import sqlite3
import tempfile
import unittest
from contextlib import closing
from datetime import date
from pathlib import Path

from booking_report import report, ROOT


class ReportTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.db = Path(tmp.name) / "demo.sqlite"
        with closing(sqlite3.connect(self.db)) as db:
            db.executescript((ROOT / "server" / "schema.sql").read_text())
            for i, (kind, day, cancelled) in enumerate([
                ("Hotels", "2027-01-01", 0), ("Hotels", "2027-01-03", 1),
                ("Buses", "2027-01-04", 0),
            ]):
                item = {"traveller": "Private name", "total": 3300,
                        "q": {"kind": kind, "date": day, "count": 2}}
                db.execute("INSERT INTO reservations VALUES(?,?,?,?)",
                           (str(i), "private-owner", json.dumps(item), cancelled))
            db.commit()

    def test_inclusive_dates_and_cancellations(self):
        _, rows = report(self.db, date(2027, 1, 1), date(2027, 1, 3))
        self.assertEqual(rows, [{"category":"Hotels", "bookings":2, "cancelled":1,
                                 "active_travellers":2, "reserved_value_inr":3300}])
        self.assertEqual(len(report(self.db)[1]), 2)
        self.assertEqual(report(self.db, date(2027, 2, 1))[1], [])

    def test_invalid_range_and_missing_database(self):
        with self.assertRaises(ValueError):
            report(self.db, date(2027, 1, 3), date(2027, 1, 1))
        missing = self.db.with_name("missing.sqlite")
        with self.assertRaises(sqlite3.OperationalError):
            report(missing)
        self.assertFalse(missing.exists())
