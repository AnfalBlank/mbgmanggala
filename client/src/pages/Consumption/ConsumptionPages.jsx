import React, { useEffect, useMemo, useState } from 'react';
import { fetchApi, fmt } from '../../lib/api';

export function UsageInput() {
  const [dapur, setDapur] = useState([]);
  const [menus, setMenus] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [form, setForm] = useState({ dapur_id: '', menu_id: '', item_id: '', qty: 1, date: new Date().toISOString().slice(0, 10), reference: '', notes: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetchApi('/dapur'),
      fetchApi('/menus?limit=100'),
      fetchApi('/dapur_stock'),
    ]).then(([dapurRes, menuRes, stockRes]) => {
      setDapur(dapurRes.data || []);
      setMenus(menuRes.data || []);
      setStocks(stockRes.data || []);
      if (dapurRes.data?.[0]) setForm((prev) => ({ ...prev, dapur_id: String(dapurRes.data[0].id) }));
    }).catch((e) => setError(e.message));
  }, []);

  const filteredStocks = useMemo(() => stocks.filter((stock) => !form.dapur_id || String(stock.dapur_id) === String(form.dapur_id)), [stocks, form.dapur_id]);

  const submit = async () => {
    setMessage('');
    setError('');
    if (!form.dapur_id || !form.item_id || !form.qty) return setError('Dapur, item, dan qty wajib diisi');
    try {
      const selectedItem = filteredStocks.find((stock) => String(stock.item_id) === String(form.item_id));
      const res = await fetchApi('/consumption', {
        method: 'POST',
        body: JSON.stringify({
          dapur_id: Number(form.dapur_id),
          menu_id: form.menu_id ? Number(form.menu_id) : null,
          date: form.date,
          reference: form.reference,
          notes: form.notes,
          items: [{ item_id: Number(form.item_id), qty: Number(form.qty), unit: selectedItem?.unit || 'pcs' }],
        }),
      });
      setMessage(`Pemakaian tersimpan. Total COGS: ${fmt(res.total_cogs)}`);
      setForm((prev) => ({ ...prev, menu_id: '', item_id: '', qty: 1, reference: '', notes: '' }));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Input Pemakaian</h1>
      <div className="card max-w-2xl space-y-4">
        {message && <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{message}</div>}
        {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="form-label">Dapur</label>
            <select className="form-input" value={form.dapur_id} onChange={(e) => setForm((prev) => ({ ...prev, dapur_id: e.target.value, item_id: '' }))}>
              <option value="">Pilih Dapur</option>
              {dapur.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Menu (opsional)</label>
            <select className="form-input" value={form.menu_id} onChange={(e) => setForm((prev) => ({ ...prev, menu_id: e.target.value }))}>
              <option value="">Manual</option>
              {menus.map((menu) => <option key={menu.id} value={menu.id}>{menu.name}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Item Bahan</label>
            <select className="form-input" value={form.item_id} onChange={(e) => setForm((prev) => ({ ...prev, item_id: e.target.value }))}>
              <option value="">Pilih Item</option>
              {filteredStocks.map((stock) => <option key={`${stock.dapur_id}-${stock.item_id}`} value={stock.item_id}>{stock.item_name} ({stock.qty} {stock.unit})</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Qty</label>
            <input type="number" min="0" step="0.01" className="form-input" value={form.qty} onChange={(e) => setForm((prev) => ({ ...prev, qty: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Tanggal</label>
            <input type="date" className="form-input" value={form.date} onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Reference</label>
            <input className="form-input" value={form.reference} onChange={(e) => setForm((prev) => ({ ...prev, reference: e.target.value }))} placeholder="Contoh: SHIFT-1" />
          </div>
          <div className="col-span-2">
            <label className="form-label">Catatan</label>
            <textarea className="form-input min-h-24" value={form.notes} onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))} />
          </div>
        </div>
        <div className="flex justify-end">
          <button className="btn-primary" onClick={submit}>Simpan Pemakaian</button>
        </div>
      </div>
    </div>
  );
}

export function Variance() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Laporan Variance</h1>
      <div className="card text-sm text-gray-600">
        Modul variance belum diaktifkan penuh. Sementara, gunakan menu stok dapur dan jurnal konsumsi untuk monitoring selisih bahan.
      </div>
    </div>
  );
}
