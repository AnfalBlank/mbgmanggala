# ERP MBG — Food Supply Chain Management System

## 🚀 Cara Menjalankan

### 1. Install Dependencies — Server
```bash
cd /Users/administrator/Documents/erpreneonew/erpmbg/server
npm install
```

### 2. Init & Seed Database
```bash
node db/init.js
node db/seed.js
```

### 3. Jalankan Server (port 3005)
```bash
node index.js
```

### 4. Install Dependencies — Client (di terminal baru)
```bash
cd /Users/administrator/Documents/erpreneonew/erpmbg/client
npm install
npm run dev
```

Buka browser: **http://localhost:5174**

---

## 👤 Demo Accounts

| Role           | Email              | Password  |
|----------------|--------------------|-----------|
| Super Admin    | superadmin@mbg.id  | admin123  |
| Admin Gudang   | gudang@mbg.id      | admin123  |
| Admin Dapur    | dapur1@mbg.id      | admin123  |
| Finance        | finance@mbg.id     | admin123  |

---

## 📦 Modul Sistem

| Modul | Deskripsi |
|-------|-----------|
| Master Data | Item, Vendor, Dapur, Gudang, COA |
| Pembelian | PO + Goods Receipt (auto stok + jurnal) |
| Inventaris | Stok Gudang & Stok Dapur real-time |
| Internal Supply Chain | Request → DO → Kitchen Receive → Internal Invoice |
| Menu & BOM | Master menu + komposisi bahan |
| Konsumsi | Input pemakaian → COGS otomatis |
| Keuangan | Jurnal, GL, Laba Rugi per Dapur |

---

## ⚡ Auto Journal Events

| Event | Debit | Kredit |
|-------|-------|--------|
| Goods Receipt (PO) | Inventory Gudang | Hutang Vendor |
| Delivery ke Dapur | Inventory Dapur | Inventory Gudang |
| Internal Invoice | Inventory Dapur | Hutang Internal |
| Consumption | COGS Dapur | Inventory Dapur |

---

## 🏗️ Tech Stack

- **Backend**: Node.js + Express.js + better-sqlite3
- **Frontend**: React 19 + Vite + Tailwind CSS v4 + lucide-react
- **Auth**: JWT Bearer Token
- **Port**: Server 3005, Client 5174
