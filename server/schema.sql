-- On local startup, initialise a new SQLite database or reuse the existing one.
CREATE TABLE IF NOT EXISTS reservations (
    id TEXT PRIMARY KEY,
    owner TEXT,
    data TEXT,
    cancelled INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS reservations_by_owner ON reservations(owner);

CREATE TABLE IF NOT EXISTS stock (
    id TEXT,
    slot TEXT,
    qty INTEGER
);
CREATE INDEX IF NOT EXISTS slots ON stock(slot);
CREATE INDEX IF NOT EXISTS stock_by_reservation ON stock(id);
