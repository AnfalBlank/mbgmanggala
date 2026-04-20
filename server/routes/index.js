import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import db from '../db/init.js';

const router = Router();
router.use(authMiddleware);

// ── Helpers ──
function auditLog(req, action, tableName, recordId, oldData, newData) {
  try {
    db.prepare('INSERT INTO audit_logs (user_id, user_name, action, table_name, record_id, old_data, new_data) VALUES (?,?,?,?,?,?,?)')
      .run(req.user?.id || null, req.user?.name || 'System', action, tableName, recordId, oldData ? JSON.stringify(oldData) : null, newData ? JSON.stringify(newData) : null);
  } catch (e) { console.error('Audit log error:', e.message); }
}

function createJournal(date, description, debitAccount, creditAccount, amount, dapurId = null, refType = null, refId = null) {
  try {
    db.prepare('INSERT INTO journal_entries (date, description, debit_account, credit_account, amount, dapur_id, reference_type, reference_id) VALUES (?,?,?,?,?,?,?,?)')
      .run(date, description, debitAccount, creditAccount, amount, dapurId, refType, refId);
  } catch (e) { console.error('Journal error:', e.message); }
}

const maybeRole = (...roles) => roles.length ? roleMiddleware(...roles) : (req, res, next) => next();

const crud = (table, opts = {}) => {
  const { readRoles, writeRoles } = opts;
  router.get(`/${table}`, maybeRole(...(readRoles || [])), (req, res) => {
    const { search, page = 1, limit = 50, status } = req.query;
    let sql = `SELECT * FROM ${table} WHERE 1=1`;
    const params = [];
    // Basic search on name if exists
    try {
        const testCol = db.prepare(`SELECT name FROM ${table} LIMIT 1`);
        if (search) { sql += ` AND name LIKE ?`; params.push(`%${search}%`); }
    } catch(e) {}
    
    if (status) { sql += ` AND status = ?`; params.push(status); }
    sql += ` ORDER BY id DESC LIMIT ? OFFSET ?`;
    params.push(Number(limit), (Number(page) - 1) * Number(limit));
    const rows = db.prepare(sql).all(...params);
    res.json({ data: rows, page: Number(page), limit: Number(limit) });
  });

  router.get(`/${table}/:id`, maybeRole(...(readRoles || [])), (req, res) => {
    const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  });

  router.post(`/${table}`, maybeRole(...(writeRoles || [])), (req, res) => {
    const keys = Object.keys(req.body);
    const values = Object.values(req.body);
    const placeholders = keys.map(() => '?').join(',');
    const result = db.prepare(`INSERT INTO ${table} (${keys.join(',')}) VALUES (${placeholders})`).run(...values);
    const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(result.lastInsertRowid);
    res.json(row);
  });

  router.put(`/${table}/:id`, maybeRole(...(writeRoles || [])), (req, res) => {
    const keys = Object.keys(req.body);
    const values = Object.values(req.body);
    const setClause = keys.map(k => `${k} = ?`).join(',');
    db.prepare(`UPDATE ${table} SET ${setClause} WHERE id = ?`).run(...values, req.params.id);
    const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(req.params.id);
    res.json(row);
  });

  router.delete(`/${table}/:id`, maybeRole(...(writeRoles || [])), (req, res) => {
    db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(req.params.id);
    res.json({ success: true });
  });
};

// ── Master Data ──
crud('vendors', { writeRoles: ['Super Admin', 'Admin Gudang'] });
crud('warehouses', { writeRoles: ['Super Admin', 'Admin Gudang'] });
crud('dapur', { writeRoles: ['Super Admin'] });

router.get('/inventory_items', (req, res) => {
  const { search, category, page = 1, limit = 50 } = req.query;
  let sql = `SELECT i.*, w.name as warehouse_name FROM inventory_items i LEFT JOIN warehouses w ON i.warehouse_id = w.id WHERE 1=1`;
  const params = [];
  if (search) { sql += ` AND (i.name LIKE ? OR i.sku LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
  if (category) { sql += ` AND i.category = ?`; params.push(category); }
  sql += ` ORDER BY i.id DESC LIMIT ? OFFSET ?`;
  params.push(Number(limit), (Number(page) - 1) * Number(limit));
  const data = db.prepare(sql).all(...params);
  res.json({ data, page: Number(page), limit: Number(limit) });
});
router.get('/inventory_items/:id', (req, res) => res.json(db.prepare('SELECT * FROM inventory_items WHERE id=?').get(req.params.id)));
router.post('/inventory_items', roleMiddleware('Super Admin', 'Admin Gudang'), (req, res) => {
  const r = db.prepare('INSERT INTO inventory_items (name,sku,category,unit,stock,min_stock,price,avg_cost,warehouse_id) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(req.body.name, req.body.sku, req.body.category, req.body.unit, req.body.stock||0, req.body.min_stock||0, req.body.price||0, req.body.avg_cost||req.body.price||0, req.body.warehouse_id||null);
  res.json(db.prepare('SELECT * FROM inventory_items WHERE id=?').get(r.lastInsertRowid));
});
router.put('/inventory_items/:id', roleMiddleware('Super Admin', 'Admin Gudang'), (req, res) => {
  db.prepare('UPDATE inventory_items SET name=?,sku=?,category=?,unit=?,stock=?,min_stock=?,price=?,avg_cost=?,warehouse_id=? WHERE id=?')
    .run(req.body.name, req.body.sku, req.body.category, req.body.unit, req.body.stock, req.body.min_stock, req.body.price, req.body.avg_cost||req.body.price, req.body.warehouse_id, req.params.id);
  res.json(db.prepare('SELECT * FROM inventory_items WHERE id=?').get(req.params.id));
});
router.delete('/inventory_items/:id', roleMiddleware('Super Admin', 'Admin Gudang'), (req, res) => {
  db.prepare('DELETE FROM inventory_items WHERE id=?').run(req.params.id);
  res.json({success:true});
});

// ── Stok Dapur ──
router.get('/dapur_stock', (req, res) => {
    const { dapur_id } = req.query;
    let sql = `SELECT ds.*, i.name as item_name, i.sku, i.unit, d.name as dapur_name FROM dapur_stock ds JOIN inventory_items i ON ds.item_id = i.id JOIN dapur d ON ds.dapur_id = d.id WHERE 1=1`;
    const params = [];
    if (dapur_id) { sql += ` AND ds.dapur_id = ?`; params.push(dapur_id); }
    if (req.user.role === 'Admin Dapur' && req.user.dapur_id) {
        sql += ` AND ds.dapur_id = ?`; params.push(req.user.dapur_id);
    }
    const data = db.prepare(sql).all(...params);
    res.json({ data });
});

// ── Pembelian (Vendor -> Gudang) ──
router.get('/purchase_orders', roleMiddleware('Super Admin', 'Admin Gudang', 'Finance'), (req, res) => {
  const data = db.prepare(`SELECT po.*, v.name as vendor_name, w.name as warehouse_name FROM purchase_orders po LEFT JOIN vendors v ON po.vendor_id = v.id LEFT JOIN warehouses w ON po.warehouse_id = w.id ORDER BY po.id DESC`).all();
  for (const po of data) {
    po.items = db.prepare('SELECT poi.*, i.name as item_name FROM purchase_order_items poi LEFT JOIN inventory_items i ON poi.item_id = i.id WHERE poi.po_id = ?').all(po.id);
  }
  res.json({ data });
});

router.post('/purchase_orders', roleMiddleware('Super Admin', 'Admin Gudang'), (req, res) => {
  const { code, vendor_id, warehouse_id, notes, items, order_date, expected_date } = req.body;
  let total = 0;
  for (const item of (items || [])) total += (item.amount || (item.qty * item.unit_price) || 0);
  const r = db.prepare('INSERT INTO purchase_orders (code, vendor_id, warehouse_id, status, order_date, expected_date, total, notes) VALUES (?,?,?,?,?,?,?,?)')
    .run(code, vendor_id, warehouse_id, 'Draft', order_date, expected_date, total, notes || '');
  if (items) {
    for (const item of items) {
      db.prepare('INSERT INTO purchase_order_items (po_id,item_id,qty,unit,unit_price,amount) VALUES (?,?,?,?,?,?)')
        .run(r.lastInsertRowid, item.item_id, item.qty, item.unit, item.unit_price, item.qty * item.unit_price);
    }
  }
  res.json(db.prepare('SELECT * FROM purchase_orders WHERE id=?').get(r.lastInsertRowid));
});

// Receive PO (Goods Receipt) -> Update Stok Gudang & Jurnal
router.post('/purchase_orders/:id/receive', roleMiddleware('Super Admin', 'Admin Gudang'), (req, res) => {
    const po = db.prepare('SELECT * FROM purchase_orders WHERE id = ?').get(req.params.id);
    if (!po) return res.status(404).json({ error: 'PO not found' });
    if (po.status === 'Received') return res.status(400).json({ error: 'PO already received' });

    const items = db.prepare('SELECT * FROM purchase_order_items WHERE po_id = ?').all(req.params.id);
    const date = req.body.date || new Date().toISOString().slice(0,10);
    const warehouse_id = po.warehouse_id;

    for (const item of items) {
        const qty = item.qty;
        const up = item.unit_price;

        db.prepare('INSERT INTO inventory_receipts (po_id, item_id, warehouse_id, qty, unit_price, total_value, date, reference, notes) VALUES (?,?,?,?,?,?,?,?,?)')
            .run(po.id, item.item_id, warehouse_id, qty, up, qty * up, date, po.code, `Receive PO ${po.code}`);

        // Update Gudang Stock
        db.prepare('UPDATE inventory_items SET stock = stock + ? WHERE id = ?').run(qty, item.item_id);

        // Update Gudang Avg Cost
        if (up > 0) {
            const invItem = db.prepare('SELECT stock, avg_cost FROM inventory_items WHERE id = ?').get(item.item_id);
            if (invItem) {
                const oldStock = invItem.stock - qty; // stock before receive
                const newAvgCost = oldStock > 0 ? ((oldStock * invItem.avg_cost) + (qty * up)) / (oldStock + qty) : up;
                db.prepare('UPDATE inventory_items SET avg_cost = ? WHERE id = ?').run(Math.round(newAvgCost), item.item_id);
            }
        }
    }

    // Auto Journal: Dr. Inventory Gudang / Cr. Hutang Vendor
    createJournal(date, `Penerimaan Barang PO ${po.code}`, 'Inventory Gudang', 'Hutang Vendor', po.total, null, 'goods_receipt', po.id);

    db.prepare("UPDATE purchase_orders SET status = 'Received' WHERE id = ?").run(po.id);
    res.json({ success: true });
});

// ── Internal Supply Chain (Gudang -> Dapur) ──

// 1. Internal Request (Dapur Minta)
router.get('/internal_requests', (req, res) => {
    let sql = `SELECT ir.*, d.name as dapur_name, w.name as warehouse_name FROM internal_requests ir JOIN dapur d ON ir.dapur_id = d.id LEFT JOIN warehouses w ON ir.warehouse_id = w.id WHERE 1=1`;
    const params = [];
    if (req.user.role === 'Admin Dapur' && req.user.dapur_id) {
        sql += ` AND ir.dapur_id = ?`; params.push(req.user.dapur_id);
    }
    sql += ` ORDER BY ir.id DESC`;
    const data = db.prepare(sql).all(...params);
    res.json({ data });
});

router.post('/internal_requests', roleMiddleware('Super Admin', 'Admin Dapur'), (req, res) => {
    const { code, warehouse_id, notes, items } = req.body;
    const dapur_id = req.user.dapur_id || req.body.dapur_id;
    if (!dapur_id) return res.status(400).json({ error: 'Dapur ID required' });

    const r = db.prepare('INSERT INTO internal_requests (code, dapur_id, warehouse_id, requested_by, status, notes) VALUES (?,?,?,?,?,?)')
        .run(code, dapur_id, warehouse_id, req.user.id, 'Draft', notes || '');
    
    if (items) {
        for (const item of items) {
            db.prepare('INSERT INTO internal_request_items (ir_id, item_id, qty_requested, unit, notes) VALUES (?,?,?,?,?)')
                .run(r.lastInsertRowid, item.item_id, item.qty, item.unit, item.notes || '');
        }
    }
    res.json({ success: true, id: r.lastInsertRowid });
});

// 2. Delivery Order (Gudang Kirim) & Auto Internal Invoice
router.post('/delivery_orders', roleMiddleware('Super Admin', 'Admin Gudang'), (req, res) => {
    const { code, ir_id, dapur_id, warehouse_id, delivery_date, notes, items } = req.body;
    
    // Check stock gudang
    for(const item of items) {
        const stockGudang = db.prepare('SELECT stock, avg_cost FROM inventory_items WHERE id=?').get(item.item_id);
        if(stockGudang.stock < item.qty) {
            return res.status(400).json({ error: `Stok gudang tidak cukup untuk item ID ${item.item_id}`});
        }
    }

    let total_cost = 0;
    const items_with_cost = [];
    
    for(const item of items) {
        const itemData = db.prepare('SELECT avg_cost FROM inventory_items WHERE id=?').get(item.item_id);
        const cost = itemData.avg_cost;
        const line_total = item.qty * cost;
        total_cost += line_total;
        items_with_cost.push({...item, unit_cost: cost, total_cost: line_total});
    }

    const r = db.prepare('INSERT INTO delivery_orders (code, ir_id, dapur_id, warehouse_id, status, delivery_date, notes, total_cost) VALUES (?,?,?,?,?,?,?,?)')
        .run(code, ir_id, dapur_id, warehouse_id, 'Shipped', delivery_date, notes, total_cost);
    
    const doId = r.lastInsertRowid;

    for(const item of items_with_cost) {
        db.prepare('INSERT INTO delivery_order_items (do_id, item_id, qty, unit, unit_cost, total_cost) VALUES (?,?,?,?,?,?)')
            .run(doId, item.item_id, item.qty, item.unit, item.unit_cost, item.total_cost);
        
        // Kurangi stok gudang
        db.prepare('UPDATE inventory_items SET stock = stock - ? WHERE id=?').run(item.qty, item.item_id);
    }

    if(ir_id) {
        db.prepare("UPDATE internal_requests SET status = 'Shipped' WHERE id=?").run(ir_id);
    }

    // CREATE INTERNAL INVOICE
    const invCode = `INV-${code}`;
    const inv = db.prepare('INSERT INTO internal_invoices (code, do_id, dapur_id, date, total, status) VALUES (?,?,?,?,?,?)')
        .run(invCode, doId, dapur_id, delivery_date, total_cost, 'Issued');
    
    for(const item of items_with_cost) {
        db.prepare('INSERT INTO internal_invoice_items (inv_id, item_id, qty, unit_cost, total) VALUES (?,?,?,?,?)')
            .run(inv.lastInsertRowid, item.item_id, item.qty, item.unit_cost, item.total_cost);
    }

    // Auto Journal: Dr. Inventory Dapur / Cr. Inventory Gudang
    const dapurName = db.prepare('SELECT name FROM dapur WHERE id=?').get(dapur_id).name;
    createJournal(delivery_date, `Distribusi Barang DO ${code}`, `Inventory ${dapurName}`, 'Inventory Gudang', total_cost, dapur_id, 'delivery_order', doId);
    
    // Auto Journal: Dr. Inventory Dapur / Cr. Hutang Internal (Berdasarkan Invoice Internal)
    createJournal(delivery_date, `Internal Invoice ${invCode}`, `Inventory ${dapurName}`, 'Hutang Internal', total_cost, dapur_id, 'internal_invoice', inv.lastInsertRowid);

    res.json({ success: true, do_id: doId, inv_id: inv.lastInsertRowid });
});

// 3. Kitchen Receiving (Dapur Terima)
router.post('/kitchen_receivings', roleMiddleware('Super Admin', 'Admin Dapur'), (req, res) => {
    const { do_id, received_date, notes } = req.body;
    const DO = db.prepare('SELECT * FROM delivery_orders WHERE id=?').get(do_id);
    if(!DO) return res.status(404).json({error: 'DO not found'});
    
    if (req.user.role === 'Admin Dapur' && req.user.dapur_id !== DO.dapur_id) {
        return res.status(403).json({error: 'Bukan DO untuk dapur anda'});
    }

    const items = db.prepare('SELECT * FROM delivery_order_items WHERE do_id=?').all(do_id);

    // Update Dapur Stock
    for(const item of items) {
        const existing = db.prepare('SELECT * FROM dapur_stock WHERE dapur_id=? AND item_id=?').get(DO.dapur_id, item.item_id);
        if(existing) {
            const oldQty = existing.qty;
            const newAvgCost = oldQty > 0 ? ((oldQty * existing.avg_cost) + (item.qty * item.unit_cost)) / (oldQty + item.qty) : item.unit_cost;
            db.prepare('UPDATE dapur_stock SET qty = qty + ?, avg_cost = ? WHERE id=?').run(item.qty, newAvgCost, existing.id);
        } else {
            db.prepare('INSERT INTO dapur_stock (dapur_id, item_id, qty, avg_cost) VALUES (?,?,?,?)').run(DO.dapur_id, item.item_id, item.qty, item.unit_cost);
        }
    }

    db.prepare('INSERT INTO kitchen_receivings (do_id, dapur_id, received_by, received_date, status, notes) VALUES (?,?,?,?,?,?)')
        .run(do_id, DO.dapur_id, req.user.id, received_date, 'Completed', notes);
    
    db.prepare("UPDATE delivery_orders SET status = 'Received' WHERE id=?").run(do_id);
    
    if(DO.ir_id) {
        db.prepare("UPDATE internal_requests SET status = 'Completed' WHERE id=?").run(DO.ir_id);
    }

    res.json({ success: true });
});

// ── Consumption & Jurnal (Dapur Pakai) ──
router.post('/consumption', roleMiddleware('Super Admin', 'Admin Dapur'), (req, res) => {
    const { menu_id, items, date, reference, notes } = req.body;
    const dapur_id = req.user.dapur_id || req.body.dapur_id;
    if(!dapur_id) return res.status(400).json({error: 'Dapur ID required'});

    let total_cogs = 0;
    const dapurName = db.prepare('SELECT name FROM dapur WHERE id=?').get(dapur_id).name;

    for(const item of items) {
        const stockDapur = db.prepare('SELECT qty, avg_cost FROM dapur_stock WHERE dapur_id=? AND item_id=?').get(dapur_id, item.item_id);
        if(!stockDapur || stockDapur.qty < item.qty) {
            return res.status(400).json({ error: `Stok dapur tidak cukup untuk item ID ${item.item_id}`});
        }
        
        const cost = stockDapur.avg_cost;
        const line_cost = item.qty * cost;
        total_cogs += line_cost;

        // Kurangi stok dapur
        db.prepare('UPDATE dapur_stock SET qty = qty - ? WHERE dapur_id=? AND item_id=?').run(item.qty, dapur_id, item.item_id);

        db.prepare('INSERT INTO consumption_logs (dapur_id, item_id, menu_id, qty, unit_cost, total_cost, date, reference, notes, type) VALUES (?,?,?,?,?,?,?,?,?,?)')
            .run(dapur_id, item.item_id, menu_id || null, item.qty, cost, line_cost, date, reference, notes, menu_id ? 'BOM' : 'Manual');
    }

    // Auto Journal: Dr. COGS / Cr. Inventory Dapur
    if(total_cogs > 0) {
        createJournal(date, `Consumption ${reference||''}`, `COGS ${dapurName}`, `Inventory ${dapurName}`, total_cogs, dapur_id, 'consumption', null);
    }

    res.json({ success: true, total_cogs });
});

// ── Master Menu & BOM ──
crud('menus', { writeRoles: ['Super Admin'] });

router.get('/menus/:id/bom', (req, res) => {
    const data = db.prepare('SELECT b.*, i.name as item_name, i.unit as inv_unit FROM bom_items b JOIN inventory_items i ON b.item_id = i.id WHERE b.menu_id = ?').all(req.params.id);
    res.json({ data });
});

router.post('/menus/:id/bom', roleMiddleware('Super Admin'), (req, res) => {
    const { items } = req.body;
    db.prepare('DELETE FROM bom_items WHERE menu_id=?').run(req.params.id);
    let total_hpp = 0;
    if(items) {
        for(const item of items) {
            const invItem = db.prepare('SELECT avg_cost FROM inventory_items WHERE id=?').get(item.item_id);
            const cost = invItem ? invItem.avg_cost * item.qty : 0;
            total_hpp += cost;
            db.prepare('INSERT INTO bom_items (menu_id, item_id, qty, unit, estimated_cost) VALUES (?,?,?,?,?)')
                .run(req.params.id, item.item_id, item.qty, item.unit, cost);
        }
    }
    db.prepare('UPDATE menus SET estimated_hpp = ? WHERE id=?').run(total_hpp, req.params.id);
    res.json({ success: true });
});

// ── Finance (GL & COA) ──
crud('coa_accounts', { writeRoles: ['Super Admin', 'Finance'] });
crud('bank_accounts', { writeRoles: ['Super Admin', 'Finance'] });

router.get('/journals', roleMiddleware('Super Admin', 'Finance'), (req, res) => {
    const { dapur_id, from, to } = req.query;
    let sql = `SELECT j.*, d.name as dapur_name FROM journal_entries j LEFT JOIN dapur d ON j.dapur_id = d.id WHERE 1=1`;
    const params = [];
    if(dapur_id) { sql += ` AND j.dapur_id=?`; params.push(dapur_id); }
    if(from) { sql += ` AND j.date >= ?`; params.push(from); }
    if(to) { sql += ` AND j.date <= ?`; params.push(to); }
    sql += ` ORDER BY j.date DESC, j.id DESC LIMIT 100`;
    const data = db.prepare(sql).all(...params);
    res.json({ data });
});

router.get('/reports/profit_loss', roleMiddleware('Super Admin', 'Finance'), (req, res) => {
    const { dapur_id, month } = req.query; // format month: 'YYYY-MM'
    
    let sqlIncome = `SELECT SUM(amount) as total FROM journal_entries WHERE credit_account LIKE 'Pendapatan%'`;
    let sqlCOGS = `SELECT SUM(amount) as total FROM journal_entries WHERE debit_account LIKE 'COGS%'`;
    let sqlExpense = `SELECT SUM(amount) as total FROM journal_entries WHERE debit_account LIKE 'Biaya%' OR debit_account LIKE 'Expense%'`;
    
    const params = [];
    if(dapur_id) {
        const condition = ` AND dapur_id=?`;
        sqlIncome += condition; sqlCOGS += condition; sqlExpense += condition;
        params.push(dapur_id);
    }
    if(month) {
        const condition = ` AND date LIKE ?`;
        const mParam = `${month}-%`;
        sqlIncome += condition; sqlCOGS += condition; sqlExpense += condition;
        params.push(mParam);
    }

    const income = db.prepare(sqlIncome).get(...params).total || 0;
    const cogs = db.prepare(sqlCOGS).get(...params).total || 0;
    const gross_profit = income - cogs;
    const expense = db.prepare(sqlExpense).get(...params).total || 0;
    const net_profit = gross_profit - expense;

    res.json({ income, cogs, gross_profit, expense, net_profit });
});

// Admin Users
router.get('/users', roleMiddleware('Super Admin'), (req, res) => {
  const data = db.prepare('SELECT id,name,email,role,status,dapur_id,created_at FROM users ORDER BY id').all();
  res.json({ data });
});
router.post('/users', roleMiddleware('Super Admin'), (req, res) => {
  const hash = bcrypt.hashSync(req.body.password || 'admin123', 10);
  const r = db.prepare('INSERT INTO users (name,email,password_hash,role,status,dapur_id) VALUES (?,?,?,?,?,?)').run(req.body.name,req.body.email,hash,req.body.role,req.body.status,req.body.dapur_id||null);
  res.json({ id: r.lastInsertRowid, name: req.body.name, email: req.body.email, role: req.body.role });
});
router.delete('/users/:id', roleMiddleware('Super Admin'), (req, res) => { db.prepare('DELETE FROM users WHERE id=?').run(req.params.id); res.json({success:true}); });


export default router;
