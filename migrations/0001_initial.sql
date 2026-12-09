-- F.J. Delivery App initial production schema.
-- Demo and real records are separated by the is_demo flag.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS drivers (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  house_no TEXT,
  street TEXT,
  city TEXT,
  state TEXT,
  zip TEXT,
  vehicle_type TEXT NOT NULL DEFAULT 'bike',
  is_online INTEGER NOT NULL DEFAULT 0 CHECK (is_online IN (0,1)),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SUSPENDED','DISABLED')),
  email_verified INTEGER NOT NULL DEFAULT 0 CHECK (email_verified IN (0,1)),
  verification_token TEXT,
  reset_token TEXT,
  reset_expires_at TEXT,
  outstanding_cod REAL NOT NULL DEFAULT 0,
  is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS deliveries (
  id TEXT PRIMARY KEY,
  reference_number TEXT NOT NULL UNIQUE,
  owner_name TEXT,
  recipient_name TEXT NOT NULL,
  recipient_phone TEXT,
  pickup_addr TEXT NOT NULL,
  drop_addr TEXT NOT NULL,
  parcel_type TEXT,
  payment_method TEXT NOT NULL DEFAULT 'COD',
  cod_amount REAL NOT NULL DEFAULT 0,
  cod_collected INTEGER NOT NULL DEFAULT 0 CHECK (cod_collected IN (0,1)),
  cod_collected_at TEXT,
  cod_remitted INTEGER NOT NULL DEFAULT 0 CHECK (cod_remitted IN (0,1)),
  status TEXT NOT NULL DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED','ACCEPTED','PICKED_UP','DELIVERED','CANCELLED')),
  driver_id TEXT REFERENCES drivers(id) ON DELETE SET NULL,
  requested_at TEXT NOT NULL DEFAULT (datetime('now')),
  accepted_at TEXT,
  picked_at TEXT,
  delivered_at TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0,1))
);

CREATE TABLE IF NOT EXISTS delivery_events (
  id TEXT PRIMARY KEY,
  delivery_id TEXT NOT NULL REFERENCES deliveries(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  lat REAL,
  lng REAL,
  photo_url TEXT,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS delivery_reports (
  id TEXT PRIMARY KEY,
  delivery_id TEXT NOT NULL REFERENCES deliveries(id) ON DELETE CASCADE,
  driver_id TEXT NOT NULL REFERENCES drivers(id),
  recipient_name TEXT,
  reference_number TEXT,
  delivery_date TEXT,
  delivery_time TEXT,
  status TEXT,
  other_reason TEXT,
  special_notes TEXT,
  special_instructions TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS delivery_items (
  id TEXT PRIMARY KEY,
  report_id TEXT NOT NULL REFERENCES delivery_reports(id) ON DELETE CASCADE,
  item_description TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0)
);

CREATE INDEX IF NOT EXISTS idx_drivers_email ON drivers(email);
CREATE INDEX IF NOT EXISTS idx_deliveries_driver_status ON deliveries(driver_id, status);
CREATE INDEX IF NOT EXISTS idx_deliveries_demo_status ON deliveries(is_demo, status);
CREATE INDEX IF NOT EXISTS idx_deliveries_requested ON deliveries(requested_at);
CREATE INDEX IF NOT EXISTS idx_delivery_events_delivery ON delivery_events(delivery_id, created_at);
CREATE INDEX IF NOT EXISTS idx_delivery_reports_driver ON delivery_reports(driver_id, created_at);
CREATE INDEX IF NOT EXISTS idx_delivery_items_report ON delivery_items(report_id);
