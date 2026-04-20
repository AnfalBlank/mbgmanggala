import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layout
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

// Master
import Items from './pages/Master/Items';
import { Vendors, Dapur, Warehouses } from './pages/Master/MasterPages';
import COA from './pages/Master/COA';

// Purchase
import PurchaseOrders from './pages/Purchase/PurchaseOrders';
import GoodsReceipt from './pages/Purchase/GoodsReceipt';

// Inventory
import { StockGudang, StockDapur } from './pages/Inventory/StockPages';

// Supply Chain
import { InternalRequest, DeliveryOrder, KitchenReceiving, InternalInvoice } from './pages/SupplyChain/SupplyPages';

// Menu & BOM
import { MenuList, BOM } from './pages/Menu/MenuPages';

// Consumption
import { UsageInput, Variance } from './pages/Consumption/ConsumptionPages';

// Finance
import { Journals, GeneralLedger, ProfitLoss, FixedAssets } from './pages/Finance/FinancePages';

// Admin
import { AdminUsers, Settings } from './pages/Admin/AdminPages';

const WIP = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-64 text-gray-400">
    <p className="text-xl font-medium">{title}</p>
    <p className="text-sm mt-2">Halaman ini sedang dalam pengembangan.</p>
  </div>
);

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center text-gray-400">Loading...</div>;

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />

      <Route path="/" element={user ? <Layout /> : <Navigate to="/login" replace />}>
        <Route index element={<Dashboard />} />

        {/* Master Data */}
        <Route path="master/items" element={<Items />} />
        <Route path="master/vendors" element={<Vendors />} />
        <Route path="master/dapur" element={<Dapur />} />
        <Route path="master/warehouses" element={<Warehouses />} />
        <Route path="master/coa" element={<COA />} />

        {/* Pembelian */}
        <Route path="purchase/orders" element={<PurchaseOrders />} />
        <Route path="purchase/receipts" element={<GoodsReceipt />} />

        {/* Inventaris */}
        <Route path="inventory/gudang" element={<StockGudang />} />
        <Route path="inventory/dapur" element={<StockDapur />} />

        {/* Internal Supply Chain */}
        <Route path="supply/requests" element={<InternalRequest />} />
        <Route path="supply/delivery" element={<DeliveryOrder />} />
        <Route path="supply/receiving" element={<KitchenReceiving />} />
        <Route path="supply/invoice" element={<InternalInvoice />} />

        {/* Menu & BOM */}
        <Route path="menu/list" element={<MenuList />} />
        <Route path="menu/bom" element={<BOM />} />

        {/* Konsumsi */}
        <Route path="consumption/usage" element={<UsageInput />} />
        <Route path="consumption/variance" element={<Variance />} />

        {/* Keuangan */}
        <Route path="finance/journals" element={<Journals />} />
        <Route path="finance/gl" element={<GeneralLedger />} />
        <Route path="finance/pl" element={<ProfitLoss />} />
        <Route path="finance/assets" element={<FixedAssets />} />

        {/* Admin */}
        <Route path="admin/users" element={<AdminUsers />} />
        <Route path="admin/settings" element={<Settings />} />

        <Route path="*" element={<WIP title="Halaman tidak ditemukan" />} />
      </Route>
    </Routes>
  );
}
