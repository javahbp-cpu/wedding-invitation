CREATE TABLE IF NOT EXISTS receipts (
    guest_key TEXT PRIMARY KEY,
    guest TEXT NOT NULL,
    side TEXT NOT NULL CHECK (side IN ('groom','bride','both')),
    count INTEGER NOT NULL CHECK (count BETWEEN 1 AND 99),
    updated TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);