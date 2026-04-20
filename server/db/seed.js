import bcrypt from 'bcryptjs';
import db from './init.js';

const hash = (p) => bcrypt.hashSync(p, 10);

const dapurList = [
  { name: 'Dapur Pusat (Senayan)', location: 'Jakarta Selatan', pic: 'Chef Budi', phone: '08111222333' },
  { name: 'Dapur Cabang (Kelapa Gading)', location: 'Jakarta Utara', pic: 'Chef Andi', phone: '08222333444' },
];
const insertDapur = db.prepare('INSERT INTO dapur (name, location, pic, phone) VALUES (?, ?, ?, ?)');
const dapurIds = [];
for (const d of dapurList) dapurIds.push(insertDapur.run(d.name, d.location, d.pic, d.phone).lastInsertRowid);

const users = [
  { name: 'Super Admin', email: 'superadmin@mbg.id', password_hash: hash('admin123'), role: 'Super Admin', status: 'Aktif', dapur_id: null },
  { name: 'Admin Gudang', email: 'gudang@mbg.id', password_hash: hash('admin123'), role: 'Admin Gudang', status: 'Aktif', dapur_id: null },
  { name: 'Finance', email: 'finance@mbg.id', password_hash: hash('admin123'), role: 'Finance', status: 'Aktif', dapur_id: null },
  { name: 'Admin Dapur Pusat', email: 'dapur1@mbg.id', password_hash: hash('admin123'), role: 'Admin Dapur', status: 'Aktif', dapur_id: dapurIds[0] },
  { name: 'Admin Dapur Kelapa Gading', email: 'dapur2@mbg.id', password_hash: hash('admin123'), role: 'Admin Dapur', status: 'Aktif', dapur_id: dapurIds[1] },
];
const insertUser = db.prepare('INSERT OR IGNORE INTO users (name, email, password_hash, role, status, dapur_id) VALUES (?, ?, ?, ?, ?, ?)');
for (const u of users) insertUser.run(u.name, u.email, u.password_hash, u.role, u.status, u.dapur_id);

const warehouses = [
  { name: 'Gudang Utama (Pusat)', location: 'Jakarta Timur' },
];
const insertWh = db.prepare('INSERT INTO warehouses (name, location) VALUES (?, ?)');
const whIds = [];
for (const w of warehouses) whIds.push(insertWh.run(w.name, w.location).lastInsertRowid);

const vendors = [
  { name: 'PT Suplier Daging Sapi', contact_person: 'Pak Joko', email: 'joko@daging.com', phone: '08123456789', address: 'Pasar Induk' },
  { name: 'CV Sayur Segar', contact_person: 'Bu Siti', email: 'siti@sayur.com', phone: '08987654321', address: 'Cibitung' },
  { name: 'Agen Bumbu Dapur', contact_person: 'Koh Ahong', email: 'ahong@bumbu.com', phone: '08555666777', address: 'Glodok' },
];
const insertVen = db.prepare('INSERT INTO vendors (name, contact_person, email, phone, address) VALUES (?, ?, ?, ?, ?)');
const venIds = [];
for (const v of vendors) venIds.push(insertVen.run(v.name, v.contact_person, v.email, v.phone, v.address).lastInsertRowid);

const invItems = [
  { name: 'Daging Sapi Sirloin', sku: 'DGN-001', category: 'Daging', unit: 'kg', stock: 100, min_stock: 20, price: 120000, avg_cost: 115000, warehouse_id: whIds[0] },
  { name: 'Daging Ayam Fillet', sku: 'AYM-001', category: 'Daging', unit: 'kg', stock: 50, min_stock: 10, price: 45000, avg_cost: 42000, warehouse_id: whIds[0] },
  { name: 'Beras Premium', sku: 'BRS-001', category: 'Bahan Pokok', unit: 'kg', stock: 500, min_stock: 50, price: 15000, avg_cost: 14500, warehouse_id: whIds[0] },
  { name: 'Minyak Goreng', sku: 'MYK-001', category: 'Bahan Pokok', unit: 'liter', stock: 200, min_stock: 20, price: 18000, avg_cost: 17500, warehouse_id: whIds[0] },
  { name: 'Bawang Merah', sku: 'BWM-001', category: 'Bumbu', unit: 'kg', stock: 30, min_stock: 5, price: 35000, avg_cost: 32000, warehouse_id: whIds[0] },
  { name: 'Bawang Putih', sku: 'BWP-001', category: 'Bumbu', unit: 'kg', stock: 25, min_stock: 5, price: 40000, avg_cost: 38000, warehouse_id: whIds[0] },
];
const insertItem = db.prepare('INSERT INTO inventory_items (name, sku, category, unit, stock, min_stock, price, avg_cost, warehouse_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
const itemIds = [];
for (const i of invItems) itemIds.push(insertItem.run(i.name, i.sku, i.category, i.unit, i.stock, i.min_stock, i.price, i.avg_cost, i.warehouse_id).lastInsertRowid);

const dapurStock = [
  { dapur_id: dapurIds[0], item_id: itemIds[0], qty: 10, avg_cost: 115000 },
  { dapur_id: dapurIds[0], item_id: itemIds[2], qty: 50, avg_cost: 14500 },
  { dapur_id: dapurIds[1], item_id: itemIds[1], qty: 15, avg_cost: 42000 },
  { dapur_id: dapurIds[1], item_id: itemIds[2], qty: 30, avg_cost: 14500 },
];
const insertDS = db.prepare('INSERT INTO dapur_stock (dapur_id, item_id, qty, avg_cost) VALUES (?, ?, ?, ?)');
for (const ds of dapurStock) insertDS.run(ds.dapur_id, ds.item_id, ds.qty, ds.avg_cost);

const coaAccounts = [
  { code: '1-1000', name: 'Kas & Bank', type: 'Asset', normal_balance: 'Debit', parent_id: null },
  { code: '1-1100', name: 'BCA Operasional', type: 'Asset', normal_balance: 'Debit', parent_id: null },
  { code: '1-1400', name: 'Inventory Gudang', type: 'Asset', normal_balance: 'Debit', parent_id: null },
  { code: '1-1410', name: 'Inventory Dapur Pusat', type: 'Asset', normal_balance: 'Debit', parent_id: null },
  { code: '1-1420', name: 'Inventory Dapur Kelapa Gading', type: 'Asset', normal_balance: 'Debit', parent_id: null },
  { code: '2-1000', name: 'Hutang Vendor', type: 'Liability', normal_balance: 'Credit', parent_id: null },
  { code: '2-2000', name: 'Hutang Internal', type: 'Liability', normal_balance: 'Credit', parent_id: null },
  { code: '3-1000', name: 'Modal', type: 'Equity', normal_balance: 'Credit', parent_id: null },
  { code: '4-1000', name: 'Pendapatan Dapur Pusat', type: 'Income', normal_balance: 'Credit', parent_id: null },
  { code: '4-2000', name: 'Pendapatan Dapur Kelapa Gading', type: 'Income', normal_balance: 'Credit', parent_id: null },
  { code: '5-1000', name: 'COGS Dapur Pusat', type: 'Expense', normal_balance: 'Debit', parent_id: null },
  { code: '5-2000', name: 'COGS Dapur Kelapa Gading', type: 'Expense', normal_balance: 'Debit', parent_id: null },
  { code: '5-3000', name: 'Expense Waste', type: 'Expense', normal_balance: 'Debit', parent_id: null },
  { code: '5-4000', name: 'Biaya Operasional', type: 'Expense', normal_balance: 'Debit', parent_id: null },
];
const insertCOA = db.prepare('INSERT INTO coa_accounts (code, name, type, normal_balance, parent_id) VALUES (?, ?, ?, ?, ?)');
for (const c of coaAccounts) insertCOA.run(c.code, c.name, c.type, c.normal_balance, c.parent_id);

const menus = [
  { name: 'Steak Sirloin 200g', category: 'Main Course', selling_price: 250000, estimated_hpp: 40000 },
  { name: 'Nasi Goreng Ayam', category: 'Main Course', selling_price: 45000, estimated_hpp: 15000 },
];
const insertMenu = db.prepare('INSERT INTO menus (name, category, selling_price, estimated_hpp) VALUES (?, ?, ?, ?)');
const menuIds = [];
for (const m of menus) menuIds.push(insertMenu.run(m.name, m.category, m.selling_price, m.estimated_hpp).lastInsertRowid);

const bomItems = [
  { menu_id: menuIds[0], item_id: itemIds[0], qty: 0.2, unit: 'kg', estimated_cost: 23000 },
  { menu_id: menuIds[0], item_id: itemIds[5], qty: 0.01, unit: 'kg', estimated_cost: 400 },
  { menu_id: menuIds[1], item_id: itemIds[2], qty: 0.15, unit: 'kg', estimated_cost: 2175 },
  { menu_id: menuIds[1], item_id: itemIds[1], qty: 0.05, unit: 'kg', estimated_cost: 2100 },
  { menu_id: menuIds[1], item_id: itemIds[3], qty: 0.02, unit: 'liter', estimated_cost: 350 },
  { menu_id: menuIds[1], item_id: itemIds[4], qty: 0.01, unit: 'kg', estimated_cost: 320 },
  { menu_id: menuIds[1], item_id: itemIds[5], qty: 0.01, unit: 'kg', estimated_cost: 380 },
];
const insertBOM = db.prepare('INSERT INTO bom_items (menu_id, item_id, qty, unit, estimated_cost) VALUES (?, ?, ?, ?, ?)');
for (const b of bomItems) insertBOM.run(b.menu_id, b.item_id, b.qty, b.unit, b.estimated_cost);

const purchases = [
  { code: 'PO-MBG-001', vendor_id: venIds[0], warehouse_id: whIds[0], status: 'Received', order_date: '2026-04-01', total: 1200000, notes: 'Stok daging awal bulan' },
];
const insertPur = db.prepare('INSERT INTO purchase_orders (code, vendor_id, warehouse_id, status, order_date, total, notes) VALUES (?, ?, ?, ?, ?, ?, ?)');
const poId = insertPur.run(purchases[0].code, purchases[0].vendor_id, purchases[0].warehouse_id, purchases[0].status, purchases[0].order_date, purchases[0].total, purchases[0].notes).lastInsertRowid;

db.prepare('INSERT INTO purchase_order_items (po_id, item_id, qty, unit, unit_price, amount) VALUES (?, ?, ?, ?, ?, ?)').run(poId, itemIds[0], 10, 'kg', 120000, 1200000);

db.prepare('INSERT INTO inventory_receipts (po_id, item_id, warehouse_id, qty, unit_price, total_value, date, reference, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(poId, itemIds[0], whIds[0], 10, 120000, 1200000, '2026-04-02', 'PO-MBG-001', 'Penerimaan daging');

const internalRequests = [
  { code: 'REQ-DP-001', dapur_id: dapurIds[0], warehouse_id: whIds[0], requested_by: 4, status: 'Completed', notes: 'Request rutin' },
];
const insertIR = db.prepare('INSERT INTO internal_requests (code, dapur_id, warehouse_id, requested_by, status, notes) VALUES (?, ?, ?, ?, ?, ?)');
const irId = insertIR.run(internalRequests[0].code, internalRequests[0].dapur_id, internalRequests[0].warehouse_id, internalRequests[0].requested_by, internalRequests[0].status, internalRequests[0].notes).lastInsertRowid;

db.prepare('INSERT INTO internal_request_items (ir_id, item_id, qty_requested, qty_approved, unit, notes) VALUES (?, ?, ?, ?, ?, ?)').run(irId, itemIds[0], 5, 5, 'kg', '');

const doCode = 'DO-MBG-001';
const insertDO = db.prepare('INSERT INTO delivery_orders (code, ir_id, dapur_id, warehouse_id, status, delivery_date, total_cost) VALUES (?, ?, ?, ?, ?, ?, ?)');
const doId = insertDO.run(doCode, irId, dapurIds[0], whIds[0], 'Received', '2026-04-03', 575000).lastInsertRowid;

db.prepare('INSERT INTO delivery_order_items (do_id, item_id, qty, unit, unit_cost, total_cost) VALUES (?, ?, ?, ?, ?, ?)').run(doId, itemIds[0], 5, 'kg', 115000, 575000);

db.prepare('INSERT INTO kitchen_receivings (do_id, dapur_id, received_by, received_date, status) VALUES (?, ?, ?, ?, ?)').run(doId, dapurIds[0], 4, '2026-04-03', 'Completed');

const invCode = 'INV-INT-001';
const insertInv = db.prepare('INSERT INTO internal_invoices (code, do_id, dapur_id, date, total, status) VALUES (?, ?, ?, ?, ?, ?)');
const invId = insertInv.run(invCode, doId, dapurIds[0], '2026-04-03', 575000, 'Issued').lastInsertRowid;

db.prepare('INSERT INTO internal_invoice_items (inv_id, item_id, qty, unit_cost, total) VALUES (?, ?, ?, ?, ?)').run(invId, itemIds[0], 5, 115000, 575000);

db.prepare('INSERT INTO journal_entries (date, description, debit_account, credit_account, amount, reference_type, reference_id) VALUES (?, ?, ?, ?, ?, ?, ?)').run('2026-04-02', 'Penerimaan PO-MBG-001', 'Inventory Gudang', 'Hutang Vendor', 1200000, 'goods_receipt', 1);

db.prepare('INSERT INTO journal_entries (date, description, debit_account, credit_account, amount, dapur_id, reference_type, reference_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run('2026-04-03', 'Distribusi DO-MBG-001', 'Inventory Dapur Pusat', 'Inventory Gudang', 575000, dapurIds[0], 'delivery_order', doId);

db.prepare('INSERT INTO journal_entries (date, description, debit_account, credit_account, amount, dapur_id, reference_type, reference_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run('2026-04-03', 'Invoice Internal INV-INT-001', 'Inventory Dapur Pusat', 'Hutang Internal', 575000, dapurIds[0], 'internal_invoice', invId);

db.prepare(`INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`).run('company_name', 'ERP MBG');
db.prepare(`INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`).run('company_address', 'Jakarta, Indonesia');

console.log('✅ Seed data MBG inserted successfully');
