PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS branches (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY, customer_name TEXT NOT NULL, segment TEXT NOT NULL CHECK(segment IN ('Retail','SME')),
  home_branch_id INTEGER NOT NULL REFERENCES branches(id)
);
CREATE TABLE IF NOT EXISTS onboarding_applications (
  id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id),
  branch_id INTEGER NOT NULL REFERENCES branches(id), segment TEXT NOT NULL CHECK(segment IN ('Retail','SME')),
  status TEXT NOT NULL CHECK(status IN ('Approved','Rejected','Pending')),
  rejection_reason TEXT, submitted_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id),
  branch_id INTEGER NOT NULL REFERENCES branches(id), segment TEXT NOT NULL CHECK(segment IN ('Retail','SME')),
  amount REAL NOT NULL CHECK(amount >= 0), transaction_date TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_onboarding_date ON onboarding_applications(submitted_at);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date);
