import React, { useEffect, useState } from 'react';
import { fetchApi, fmt } from '../../lib/api';
import { AlertTriangle } from 'lucide-react';

export function StockGudang() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  useEffect(() => { fetchApi(`/inventory_items?limit=300${search?`&search=${search}`:''}`).then(r=>setItems(r.data||[])); }, [search]);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Stok Gudang</h1>
      <div className="card">
        <input className="form-input max-w-xs mb-4" placeholder="Cari item..." value={search} onChange={e=>setSearch(e.target.value)} />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="table-header">SKU</th><th className="table-header">Nama</th><th className="table-header">Kategori</th><th className="table-header text-right">Stok</th><th className="table-header text-right">Min</th><th className="table-header text-right">Avg Cost</th><th className="table-header text-right">Nilai</th><th className="table-header">Status</th></tr></thead>
            <tbody>
              {items.map(i=>{const k=i.stock<=i.min_stock; return(<tr key={i.id} className={`hover:bg-gray-50 ${k?'bg-red-50':''}`}><td className="table-cell font-mono text-xs text-blue-600">{i.sku||'-'}</td><td className="table-cell font-medium">{i.name}</td><td className="table-cell text-gray-500">{i.category||'-'}</td><td className={`table-cell text-right font-semibold ${k?'text-red-600':''}`}>{i.stock?.toLocaleString('id-ID')} {i.unit}</td><td className="table-cell text-right text-gray-500">{i.min_stock}</td><td className="table-cell text-right">{fmt(i.avg_cost)}</td><td className="table-cell text-right font-medium">{fmt(i.stock*i.avg_cost)}</td><td className="table-cell">{k?<span className="flex items-center gap-1 text-red-600 text-xs font-medium"><AlertTriangle size={12}/>Kritis</span>:<span className="badge badge-green">Normal</span>}</td></tr>);})}
              {items.length===0&&<tr><td colSpan={8} className="table-cell text-center text-gray-400 py-8">Tidak ada data</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function StockDapur() {
  const [stocks, setStocks] = useState([]);
  const [dapur, setDapur] = useState([]);
  const [sel, setSel] = useState('');
  useEffect(() => { fetchApi('/dapur').then(r=>setDapur(r.data||[])); }, []);
  useEffect(() => { fetchApi(`/dapur_stock${sel?`?dapur_id=${sel}`:''}`).then(r=>setStocks(r.data||[])); }, [sel]);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Stok Dapur</h1>
      <div className="card">
        <select className="form-input max-w-xs mb-4" value={sel} onChange={e=>setSel(e.target.value)}>
          <option value="">Semua Dapur</option>{dapur.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="table-header">Dapur</th><th className="table-header">Item</th><th className="table-header">SKU</th><th className="table-header text-right">Qty</th><th className="table-header">Satuan</th><th className="table-header text-right">Avg Cost</th><th className="table-header text-right">Nilai</th></tr></thead>
            <tbody>
              {stocks.map(s=><tr key={s.id} className="hover:bg-gray-50"><td className="table-cell">{s.dapur_name}</td><td className="table-cell font-medium">{s.item_name}</td><td className="table-cell font-mono text-xs text-blue-600">{s.sku||'-'}</td><td className="table-cell text-right font-semibold">{s.qty?.toLocaleString('id-ID')}</td><td className="table-cell">{s.unit}</td><td className="table-cell text-right">{fmt(s.avg_cost)}</td><td className="table-cell text-right font-medium">{fmt(s.qty*s.avg_cost)}</td></tr>)}
              {stocks.length===0&&<tr><td colSpan={7} className="table-cell text-center text-gray-400 py-8">Tidak ada stok dapur</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
