import React, { useEffect, useState } from 'react';
import { fetchApi, fmt } from '../../lib/api';

export function MenuList() {
  const [menus, setMenus] = useState([]);

  useEffect(() => {
    fetchApi('/menus?limit=100').then((res) => setMenus(res.data || [])).catch(console.error);
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Master Menu</h1>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Nama Menu</th>
              <th className="table-header">Kategori</th>
              <th className="table-header text-right">Selling Price</th>
              <th className="table-header text-right">Estimated HPP</th>
              <th className="table-header">Status</th>
            </tr>
          </thead>
          <tbody>
            {menus.map((menu) => (
              <tr key={menu.id} className="hover:bg-gray-50">
                <td className="table-cell font-medium">{menu.name}</td>
                <td className="table-cell">{menu.category || '-'}</td>
                <td className="table-cell text-right">{fmt(menu.selling_price)}</td>
                <td className="table-cell text-right">{fmt(menu.estimated_hpp)}</td>
                <td className="table-cell">{menu.status || 'Aktif'}</td>
              </tr>
            ))}
            {menus.length === 0 && <tr><td colSpan={5} className="table-cell py-8 text-center text-gray-400">Belum ada menu</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function BOM() {
  const [menus, setMenus] = useState([]);
  const [selectedMenu, setSelectedMenu] = useState('');
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetchApi('/menus?limit=100').then((res) => {
      const data = res.data || [];
      setMenus(data);
      if (data[0]) setSelectedMenu(String(data[0].id));
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedMenu) return;
    fetchApi(`/menus/${selectedMenu}/bom`).then((res) => setItems(res.data || [])).catch(console.error);
  }, [selectedMenu]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bill of Materials</h1>
          <p className="text-sm text-gray-500">Komposisi bahan per menu untuk kontrol HPP.</p>
        </div>
        <select className="form-input max-w-sm" value={selectedMenu} onChange={(e) => setSelectedMenu(e.target.value)}>
          {menus.map((menu) => <option key={menu.id} value={menu.id}>{menu.name}</option>)}
        </select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Item</th>
              <th className="table-header text-right">Qty</th>
              <th className="table-header">Unit</th>
              <th className="table-header text-right">Estimated Cost</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="table-cell font-medium">{item.item_name}</td>
                <td className="table-cell text-right">{item.qty}</td>
                <td className="table-cell">{item.unit || item.inv_unit}</td>
                <td className="table-cell text-right">{fmt(item.estimated_cost)}</td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={4} className="table-cell py-8 text-center text-gray-400">Pilih menu untuk melihat BOM</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
