-- The Bitcoin Guide's database: the nine Base44 entities as tables, plus sign-in. Times are ISO strings in the columns
-- the pages read (created_date, updated_date, settled_date, ...) and milliseconds in the sign-in tables. Arrays and
-- objects the pages keep inside a row (a debate's arguments and votes, a weekly post's items) are JSON text.

-- Accounts. role: 'user' or 'admin' (set by hand, DEPLOY.md). verified_at: when the emailed code was typed.
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  salt TEXT NOT NULL,
  hash TEXT NOT NULL,
  iterations INTEGER NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  debate_name TEXT NOT NULL DEFAULT '',
  debate_avatar TEXT NOT NULL DEFAULT '',
  debate_hide_email INTEGER NOT NULL DEFAULT 0,
  debate_notify INTEGER NOT NULL DEFAULT 1,
  verified_at INTEGER,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  last_used_at INTEGER NOT NULL
);
CREATE INDEX sessions_user ON sessions(user_id);
-- Emailed codes: kind 'verify' (6 digits, typed on the Register page) or 'reset' (a link). Kept by SHA-256 only.
CREATE TABLE mail_codes (
  code_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('verify', 'reset')),
  tries INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER NOT NULL
);
CREATE INDEX mail_codes_user ON mail_codes(user_id, kind);
-- Counts and locks (worker/src/guard.js, from My Go-To): password tries, and every rate limit.
CREATE TABLE login_tries (
  login_id TEXT NOT NULL,
  scope TEXT NOT NULL,
  fails INTEGER NOT NULL DEFAULT 0,
  since INTEGER NOT NULL,
  last_at INTEGER NOT NULL,
  lock_level INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER,
  PRIMARY KEY (login_id, scope)
);

-- What can be bought with BTCPay (Paywall). price is in `currency` (fiat).
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  price REAL NOT NULL DEFAULT 5,
  currency TEXT NOT NULL DEFAULT 'USD',
  protected INTEGER NOT NULL DEFAULT 1,
  store_id TEXT NOT NULL DEFAULT '',
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);
CREATE TABLE invoices (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  btcpay_invoice_id TEXT NOT NULL DEFAULT '',
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL DEFAULT '',
  user_id TEXT NOT NULL,
  user_email TEXT NOT NULL DEFAULT '',
  amount REAL NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  btc_amount REAL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'paid', 'expired', 'failed')),
  payment_method TEXT NOT NULL DEFAULT '',
  checkout_url TEXT NOT NULL DEFAULT '',
  lightning_invoice TEXT NOT NULL DEFAULT '',
  bitcoin_address TEXT NOT NULL DEFAULT '',
  transaction_id TEXT NOT NULL DEFAULT '',
  settled_date TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);
CREATE INDEX invoices_btcpay ON invoices(btcpay_invoice_id);
CREATE INDEX invoices_user ON invoices(user_id);
-- expires: NULL for permanent access.
CREATE TABLE access (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  expires TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL,
  UNIQUE (user_id, product_id)
);
CREATE TABLE receipts (
  id TEXT PRIMARY KEY,
  invoice_id TEXT NOT NULL UNIQUE,
  receipt_number TEXT NOT NULL,
  product_id TEXT NOT NULL DEFAULT '',
  product_name TEXT NOT NULL,
  user_id TEXT NOT NULL DEFAULT '',
  user_email TEXT NOT NULL DEFAULT '',
  btc_amount REAL,
  fiat_amount REAL,
  currency TEXT NOT NULL DEFAULT 'USD',
  payment_method TEXT NOT NULL,
  transaction_id TEXT NOT NULL DEFAULT '',
  store_name TEXT NOT NULL DEFAULT '',
  btcpay_invoice_id TEXT NOT NULL DEFAULT '',
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);

-- The debate forum. arguments, votes: JSON arrays (base44/entities/Debate.jsonc).
CREATE TABLE debates (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  proposer_id TEXT,
  proposer_name TEXT,
  challenger_id TEXT,
  challenger_name TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'engaged', 'closed')),
  time_limit INTEGER NOT NULL DEFAULT 10,
  parent_debate_id TEXT NOT NULL DEFAULT '',
  arguments TEXT NOT NULL DEFAULT '[]',
  votes TEXT NOT NULL DEFAULT '[]',
  created_by TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);
-- A Lightning payment for a debate action (Speed checkout; btcpay_invoice_id keeps the checkout session's id, as before).
CREATE TABLE debate_payments (
  id TEXT PRIMARY KEY,
  btcpay_invoice_id TEXT NOT NULL DEFAULT '',
  order_id TEXT NOT NULL DEFAULT '',
  action_type TEXT NOT NULL CHECK (action_type IN ('membership', 'post', 'engage', 'fork', 'comment')),
  user_id TEXT NOT NULL,
  user_email TEXT NOT NULL DEFAULT '',
  user_name TEXT NOT NULL DEFAULT '',
  debate_id TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL DEFAULT '',
  comment_text TEXT NOT NULL DEFAULT '',
  amount_sats INTEGER NOT NULL DEFAULT 2100,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'paid', 'expired', 'failed')),
  payment_method TEXT NOT NULL DEFAULT '',
  checkout_url TEXT NOT NULL DEFAULT '',
  lightning_invoice TEXT NOT NULL DEFAULT '',
  bitcoin_address TEXT NOT NULL DEFAULT '',
  transaction_id TEXT NOT NULL DEFAULT '',
  receipt_id TEXT NOT NULL DEFAULT '',
  result_debate_id TEXT NOT NULL DEFAULT '',
  result_argument_id TEXT NOT NULL DEFAULT '',
  settled_date TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);
CREATE INDEX debate_payments_btcpay ON debate_payments(btcpay_invoice_id);
CREATE INDEX debate_payments_user ON debate_payments(user_id, action_type, status);

-- "This Week in Bitcoin". items: JSON array (base44/entities/WeeklyBitcoin.jsonc).
CREATE TABLE weekly_bitcoin (
  id TEXT PRIMARY KEY,
  week_of TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  items TEXT NOT NULL DEFAULT '[]',
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);
-- The latest BIP-110 signalling numbers (one row, refreshed twice a day).
CREATE TABLE bip110_status (
  id TEXT PRIMARY KEY,
  signalRate REAL NOT NULL DEFAULT 0,
  signalingBlocks REAL NOT NULL DEFAULT 0,
  periodBlocks REAL NOT NULL DEFAULT 0,
  blocksLeft REAL NOT NULL DEFAULT 0,
  daysLeft REAL NOT NULL DEFAULT 0,
  periodProgress REAL NOT NULL DEFAULT 0,
  signalsNeeded REAL NOT NULL DEFAULT 0,
  summary TEXT NOT NULL DEFAULT '',
  sourceUrl TEXT NOT NULL DEFAULT 'https://bip110.org/',
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);
