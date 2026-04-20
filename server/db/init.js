import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(__dirname, 'erpmbg.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'Admin Dapur',
    status TEXT NOT NULL DEFAULT 'Aktif',
    dapur_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS vendors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact_person TEXT,
    email TEXT,
    phone TEXT,
    address TEXT,
    npwp TEXT,
    status TEXT DEFAULT 'Aktif',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS warehouses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    location TEXT,
    status TEXT DEFAULT 'Aktif',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS dapur (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    location TEXT,
    pic TEXT,
    phone TEXT,
    status TEXT DEFAULT 'Aktif',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS inventory_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sku TEXT,
    category TEXT,
    unit TEXT DEFAULT 'kg',
    stock REAL DEFAULT 0,
    min_stock REAL DEFAULT 0,
    price REAL DEFAULT 0,
    avg_cost REAL DEFAULT 0,
    warehouse_id INTEGER REFERENCES warehouses(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS dapur_stock (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dapur_id INTEGER NOT NULL REFERENCES dapur(id),
    item_id INTEGER NOT NULL REFERENCES inventory_items(id),
    qty REAL DEFAULT 0,
    avg_cost REAL DEFAULT 0,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(dapur_id, item_id)
  );

  CREATE TABLE IF NOT EXISTS coa_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    normal_balance TEXT DEFAULT 'Debit',
    parent_id INTEGER REFERENCES coa_accounts(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS taxes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    rate REAL NOT NULL,
    type TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS fixed_assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT,
    purchase_date TEXT,
    purchase_price REAL DEFAULT 0,
    useful_life INTEGER DEFAULT 5,
    accumulated_depreciation REAL DEFAULT 0,
    current_value REAL DEFAULT 0,
    status TEXT DEFAULT 'Aktif',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS purchase_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL,
    requested_by INTEGER REFERENCES users(id),
    warehouse_id INTEGER REFERENCES warehouses(id),
    status TEXT DEFAULT 'Draft',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS purchase_request_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pr_id INTEGER REFERENCES purchase_requests(id),
    item_id INTEGER REFERENCES inventory_items(id),
    description TEXT,
    qty REAL DEFAULT 0,
    unit TEXT,
    estimated_price REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL,
    pr_id INTEGER REFERENCES purchase_requests(id),
    vendor_id INTEGER REFERENCES vendors(id),
    warehouse_id INTEGER REFERENCES warehouses(id),
    status TEXT DEFAULT 'Draft',
    order_date TEXT,
    expected_date TEXT,
    total REAL DEFAULT 0,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS purchase_order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    po_id INTEGER REFERENCES purchase_orders(id),
    item_id INTEGER REFERENCES inventory_items(id),
    description TEXT,
    qty REAL DEFAULT 0,
    unit TEXT,
    unit_price REAL DEFAULT 0,
    amount REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS inventory_receipts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    po_id INTEGER REFERENCES purchase_orders(id),
    item_id INTEGER REFERENCES inventory_items(id),
    warehouse_id INTEGER REFERENCES warehouses(id),
    qty REAL NOT NULL,
    unit_price REAL DEFAULT 0,
    total_value REAL DEFAULT 0,
    date TEXT,
    reference TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS internal_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL,
    dapur_id INTEGER NOT NULL REFERENCES dapur(id),
    warehouse_id INTEGER REFERENCES warehouses(id),
    requested_by INTEGER REFERENCES users(id),
    status TEXT DEFAULT 'Draft',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS internal_request_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ir_id INTEGER REFERENCES internal_requests(id),
    item_id INTEGER REFERENCES inventory_items(id),
    qty_requested REAL DEFAULT 0,
    qty_approved REAL DEFAULT 0,
    unit TEXT,
    notes TEXT
  );

  CREATE TABLE IF NOT EXISTS delivery_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL,
    ir_id INTEGER REFERENCES internal_requests(id),
    dapur_id INTEGER NOT NULL REFERENCES dapur(id),
    warehouse_id INTEGER REFERENCES warehouses(id),
    status TEXT DEFAULT 'Draft',
    delivery_date TEXT,
    notes TEXT,
    total_cost REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS delivery_order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    do_id INTEGER REFERENCES delivery_orders(id),
    item_id INTEGER REFERENCES inventory_items(id),
    qty REAL DEFAULT 0,
    unit TEXT,
    unit_cost REAL DEFAULT 0,
    total_cost REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS kitchen_receivings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    do_id INTEGER REFERENCES delivery_orders(id),
    dapur_id INTEGER NOT NULL REFERENCES dapur(id),
    received_by INTEGER REFERENCES users(id),
    received_date TEXT,
    status TEXT DEFAULT 'Pending',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS internal_invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL,
    do_id INTEGER REFERENCES delivery_orders(id),
    dapur_id INTEGER NOT NULL REFERENCES dapur(id),
    date TEXT,
    total REAL DEFAULT 0,
    status TEXT DEFAULT 'Issued',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS internal_invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    inv_id INTEGER REFERENCES internal_invoices(id),
    item_id INTEGER REFERENCES inventory_items(id),
    qty REAL DEFAULT 0,
    unit_cost REAL DEFAULT 0,
    total REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS menus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT,
    selling_price REAL DEFAULT 0,
    estimated_hpp REAL DEFAULT 0,
    status TEXT DEFAULT 'Aktif',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS bom_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    menu_id INTEGER NOT NULL REFERENCES menus(id),
    item_id INTEGER NOT NULL REFERENCES inventory_items(id),
    qty REAL DEFAULT 0,
    unit TEXT,
    estimated_cost REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS consumption_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dapur_id INTEGER NOT NULL REFERENCES dapur(id),
    item_id INTEGER NOT NULL REFERENCES inventory_items(id),
    menu_id INTEGER REFERENCES menus(id),
    qty REAL NOT NULL,
    unit_cost REAL DEFAULT 0,
    total_cost REAL DEFAULT 0,
    date TEXT,
    reference TEXT,
    notes TEXT,
    type TEXT DEFAULT 'BOM',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS variance_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dapur_id INTEGER NOT NULL REFERENCES dapur(id),
    item_id INTEGER NOT NULL REFERENCES inventory_items(id),
    date TEXT,
    expected_qty REAL DEFAULT 0,
    actual_qty REAL DEFAULT 0,
    variance_qty REAL DEFAULT 0,
    variance_cost REAL DEFAULT 0,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS bank_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    bank TEXT,
    account_number TEXT,
    balance REAL DEFAULT 0,
    initial_balance REAL DEFAULT 0,
    coa_id INTEGER,
    status TEXT DEFAULT 'Aktif',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    account_id INTEGER REFERENCES bank_accounts(id),
    amount REAL NOT NULL,
    date TEXT,
    description TEXT,
    reference TEXT,
    category TEXT,
    dapur_id INTEGER,
    reconciled INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS journal_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    description TEXT,
    debit_account TEXT,
    credit_account TEXT,
    amount REAL DEFAULT 0,
    dapur_id INTEGER,
    reference_type TEXT,
    reference_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS expense_approvals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    amount REAL DEFAULT 0,
    category TEXT,
    dapur_id INTEGER,
    requested_by INTEGER REFERENCES users(id),
    status TEXT DEFAULT 'Pending',
    approved_by INTEGER,
    notes TEXT,
    date TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS period_closings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    period TEXT NOT NULL,
    closed_by INTEGER REFERENCES users(id),
    closed_at DATETIME,
    status TEXT DEFAULT 'Open',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    user_name TEXT,
    action TEXT NOT NULL,
    table_name TEXT NOT NULL,
    record_id INTEGER,
    old_data TEXT,
    new_data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT,
    read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    value TEXT
  );
`);

export default db;
