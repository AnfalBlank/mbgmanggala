import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingCart, Warehouse, UtensilsCrossed,
  ArrowLeftRight, ChefHat, BarChart3, DollarSign, Users, Settings,
  LogOut, Menu, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { label: null, items: [{ label: 'Dashboard', href: '/', icon: LayoutDashboard }] },
  { label: 'Master Data', items: [
    { label: 'Item Barang', href: '/master/items', icon: Package },
    { label: 'Vendor', href: '/master/vendors', icon: Users },
    { label: 'Dapur', href: '/master/dapur', icon: ChefHat },
    { label: 'Gudang', href: '/master/warehouses', icon: Warehouse },
    { label: 'Chart of Accounts', href: '/master/coa', icon: BarChart3 },
  ]},
  { label: 'Pembelian', items: [
    { label: 'Purchase Order', href: '/purchase/orders', icon: ShoppingCart },
    { label: 'Goods Receipt', href: '/purchase/receipts', icon: Package },
  ]},
  { label: 'Inventaris', items: [
    { label: 'Stok Gudang', href: '/inventory/gudang', icon: Warehouse },
    { label: 'Stok Dapur', href: '/inventory/dapur', icon: ChefHat },
  ]},
  { label: 'Internal Supply Chain', items: [
    { label: 'Internal Request', href: '/supply/requests', icon: ArrowLeftRight },
    { label: 'Delivery Order', href: '/supply/delivery', icon: ShoppingCart },
    { label: 'Kitchen Receiving', href: '/supply/receiving', icon: ChefHat },
    { label: 'Internal Invoice', href: '/supply/invoice', icon: DollarSign },
  ]},
  { label: 'Menu & BOM', items: [
    { label: 'Master Menu', href: '/menu/list', icon: UtensilsCrossed },
    { label: 'Bill of Materials', href: '/menu/bom', icon: BarChart3 },
  ]},
  { label: 'Konsumsi', items: [
    { label: 'Input Pemakaian', href: '/consumption/usage', icon: UtensilsCrossed },
    { label: 'Laporan Variance', href: '/consumption/variance', icon: BarChart3 },
  ]},
  { label: 'Keuangan', items: [
    { label: 'Jurnal Umum', href: '/finance/journals', icon: DollarSign },
    { label: 'General Ledger', href: '/finance/gl', icon: BarChart3 },
    { label: 'Laba Rugi Dapur', href: '/finance/pl', icon: BarChart3 },
    { label: 'Aset Tetap', href: '/finance/assets', icon: Package },
  ]},
  { label: 'Admin', items: [
    { label: 'Manajemen User', href: '/admin/users', icon: Users },
    { label: 'Pengaturan', href: '/admin/settings', icon: Settings },
  ]},
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#f1f5f9' }}>
      {/* Sidebar */}
      <aside className={`flex-shrink-0 flex flex-col z-30 transition-all duration-300 ${open ? 'w-60' : 'w-0 overflow-hidden'}`}
        style={{ background: '#0f172a' }}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center"><ChefHat size={16} className="text-white" /></div>
            <span className="text-white font-bold text-lg">ERP MBG</span>
          </div>
          <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-white p-1"><X size={16} /></button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-4">
          {NAV.map((group, gi) => (
            <div key={gi}>
              {group.label && <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 mb-1">{group.label}</p>}
              {group.items.map(item => (
                <NavLink key={item.href} to={item.href} end={item.href === '/'}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                  <item.icon size={15} className="mr-2.5 flex-shrink-0" />
                  <span className="truncate text-xs">{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2 px-2 py-2">
            <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-200 truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.role}</p>
            </div>
            <button onClick={handleLogout} className="text-slate-500 hover:text-red-400 p-1"><LogOut size={14} /></button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-4 gap-4 shadow-sm flex-shrink-0">
          {!open && <button onClick={() => setOpen(true)} className="text-gray-500 hover:text-gray-800"><Menu size={20} /></button>}
          <div className="flex-1" />
          {user?.dapur_id && <span className="text-xs bg-orange-100 text-orange-700 px-3 py-1 rounded-full font-medium border border-orange-200">🍳 Dapur Mode</span>}
          <span className="text-xs text-gray-400 hidden md:block">{new Date().toLocaleDateString('id-ID', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</span>
        </header>
        <main className="flex-1 overflow-auto p-6 bg-gray-50"><Outlet /></main>
      </div>
    </div>
  );
}
