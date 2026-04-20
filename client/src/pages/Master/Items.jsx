import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import { fetchApi, fmt } from '../../lib/api';

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: '',
  unit: 'kg',
  stock: 0,
  min_stock: 0,
  price: 0,
  avg_cost: 0,
  warehouse_id: '',
};

export default function Items() {
  const [items, setItems] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    const query = search ? `?limit=200&search=${encodeURIComponent(search)}` : '?limit=200';
    const [itemRes, warehouseRes] = await Promise.all([
      fetchApi(`/inventory_items${query}`),
      fetchApi('/warehouses?limit=100'),
    ]);
    setItems(itemRes.data || []);
    setWarehouses(warehouseRes.data || []);
  };

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [search]);

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
  };

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditing(null);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name || '',
      sku: item.sku || '',
      category: item.category || '',
      unit: item.unit || 'kg',
      stock: item.stock ?? 0,
      min_stock: item.min_stock ?? 0,
      price: item.price ?? 0,
      avg_cost: item.avg_cost ?? 0,
      warehouse_id: item.warehouse_id || '',
    });
    setError('');
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.name) return setError('Nama item wajib diisi');
    setLoading(true);
    setError('');
    const payload = {
      ...form,
      stock: Number(form.stock) || 0,
      min_stock: Number(form.min_stock) || 0,
      price: Number(form.price) || 0,
      avg_cost: Number(form.avg_cost || form.price) || 0,
      warehouse_id: form.warehouse_id ? Number(form.warehouse_id) : null,
    };
    try {
      if (editing) await fetchApi(`/inventory_items/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await fetchApi('/inventory_items', { method: 'POST', body: JSON.stringify(payload) });
      closeModal();
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Hapus item ini?')) return;
    await fetchApi(`/inventory_items/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Master Item</h1>
          <p className="text-sm text-gray-500">Kelola stok barang gudang dan costing dasar.</p>
        </div>
        <button className="btn-primary" onClick={openAdd}><Plus size={16} /> Tambah Item</button>
      </div>

      <div className="card">
        <div className="relative mb-4 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="form-input pl-9" placeholder="Cari nama atau SKU..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {error && !modalOpen && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">SKU</th>
                <th className="table-header">Nama</th>
                <th className="table-header">Kategori</th>
                <th className="table-header">Gudang</th>
                <th className="table-header text-right">Stok</th>
                <th className="table-header text-right">Min</th>
                <th className="table-header text-right">Harga</th>
                <th className="table-header text-right">Avg Cost</th>
                <th className="table-header text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="table-cell font-mono text-xs text-blue-600">{item.sku || '-'}</td>
                  <td className="table-cell font-medium">{item.name}</td>
                  <td className="table-cell">{item.category || '-'}</td>
                  <td className="table-cell">{item.warehouse_name || '-'}</td>
                  <td className="table-cell text-right">{item.stock} {item.unit}</td>
                  <td className="table-cell text-right">{item.min_stock}</td>
                  <td className="table-cell text-right">{fmt(item.price)}</td>
                  <td className="table-cell text-right">{fmt(item.avg_cost)}</td>
                  <td className="table-cell">
                    <div className="flex justify-end gap-2">
                      <button className="p-1 text-blue-500 hover:text-blue-700" onClick={() => openEdit(item)}><Pencil size={14} /></button>
                      <button className="p-1 text-red-400 hover:text-red-600" onClick={() => remove(item.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && <tr><td colSpan={9} className="table-cell py-8 text-center text-gray-400">Belum ada item</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{editing ? 'Edit Item' : 'Tambah Item'}</h2>
              <button onClick={closeModal}><X size={20} /></button>
            </div>
            {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="form-label">Nama Item *</label>
                <input className="form-input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">SKU</label>
                <input className="form-input" value={form.sku} onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Kategori</label>
                <input className="form-input" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Satuan</label>
                <input className="form-input" value={form.unit} onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Gudang</label>
                <select className="form-input" value={form.warehouse_id} onChange={(e) => setForm((p) => ({ ...p, warehouse_id: e.target.value }))}>
                  <option value="">Pilih Gudang</option>
                  {warehouses.map((warehouse) => <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Stok</label>
                <input type="number" className="form-input" value={form.stock} onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Min Stock</label>
                <input type="number" className="form-input" value={form.min_stock} onChange={(e) => setForm((p) => ({ ...p, min_stock: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Harga</label>
                <input type="number" className="form-input" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Avg Cost</label>
                <input type="number" className="form-input" value={form.avg_cost} onChange={(e) => setForm((p) => ({ ...p, avg_cost: e.target.value }))} />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button className="btn-secondary" onClick={closeModal}>Batal</button>
              <button className="btn-primary" onClick={save} disabled={loading}>{loading ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
