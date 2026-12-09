PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS drivers (
 id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,first_name TEXT NOT NULL,last_name TEXT NOT NULL,mobile TEXT NOT NULL,
 house_no TEXT,street TEXT,city TEXT,state TEXT,zip TEXT,vehicle_type TEXT DEFAULT 'bike',is_online INTEGER DEFAULT 0,status TEXT DEFAULT 'ACTIVE',
 email_verified INTEGER DEFAULT 0,is_demo INTEGER NOT NULL DEFAULT 0,verification_token TEXT,reset_token TEXT,reset_expires_at TEXT,
 outstanding_cod REAL DEFAULT 0,created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS deliveries (
 id TEXT PRIMARY KEY,reference_number TEXT UNIQUE NOT NULL,owner_name TEXT,recipient_name TEXT NOT NULL,recipient_phone TEXT,
 pickup_addr TEXT NOT NULL,drop_addr TEXT NOT NULL,parcel_type TEXT,payment_method TEXT DEFAULT 'COD',cod_amount REAL DEFAULT 0,
 cod_collected INTEGER DEFAULT 0,cod_collected_at TEXT,cod_remitted INTEGER DEFAULT 0,status TEXT DEFAULT 'REQUESTED',driver_id TEXT,
 is_demo INTEGER NOT NULL DEFAULT 0,requested_at TEXT DEFAULT (datetime('now')),accepted_at TEXT,picked_at TEXT,delivered_at TEXT,
 FOREIGN KEY(driver_id) REFERENCES drivers(id)
);
CREATE TABLE IF NOT EXISTS delivery_events (
 id TEXT PRIMARY KEY,delivery_id TEXT NOT NULL,status TEXT NOT NULL,lat REAL,lng REAL,photo_url TEXT,note TEXT,
 created_at TEXT DEFAULT (datetime('now')),FOREIGN KEY(delivery_id) REFERENCES deliveries(id)
);
CREATE TABLE IF NOT EXISTS delivery_reports (
 id TEXT PRIMARY KEY,delivery_id TEXT NOT NULL,driver_id TEXT NOT NULL,recipient_name TEXT,reference_number TEXT,
 delivery_date TEXT,delivery_time TEXT,status TEXT,other_reason TEXT,special_notes TEXT,special_instructions TEXT,created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS delivery_items (
 id TEXT PRIMARY KEY,report_id TEXT NOT NULL,item_description TEXT,quantity INTEGER DEFAULT 1,FOREIGN KEY(report_id) REFERENCES delivery_reports(id)
);
CREATE INDEX IF NOT EXISTS idx_deliveries_driver_status ON deliveries(driver_id,status);
CREATE INDEX IF NOT EXISTS idx_delivery_events_delivery ON delivery_events(delivery_id);
