import React, { useEffect, useState } from 'react';
import { fetchApi, fmt, fmtDate } from '../../lib/api';
import StatusBadge from '../../components/StatusBadge';

export function Journals() {
  const [journals, setJournals] = useState([]);
  const [dapur, setDapur] = useState([]);
  const [filterDapur, setFilterDapur] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  useEffect(() => { fetchApi('/dapur').then(r => setDapur(r.data || [])); }, []);
  useEffect(() => {
    let qs = '?limit=100';
    if (filterDapur) qs += `&dapur_id=${filterDapur}`;
    if (from) qs += `&from=${from}`;
    if (to) qs += `&to=${to}`;
    fetchApi(`/journals${qs}`).then(r => setJournals(r.data || []));
  }, [filterDapur, from, to]);

  const total = journals.reduce((s, j) => s + j.amount, 0);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Jurnal Umum</h1>
      <div className="card">
        <div className="flex gap-3 mb-4 flex-wrap">
          <select className="form-input max-w-xs" value={filterDapur} onChange={e => setFilterDapur(e.target.value)}>
            <option value="">Semua Dapur</option>
            {dapur.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <input type="date" className="form-input max-w-xs" value={from} onChange={e => setFrom(e.target.value)} />
          <input type="date" className="form-input max-w-xs" value={to} onChange={e => setTo(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Tanggal</th>
                <th className="table-header">Deskripsi</th>
                <th className="table-header">Debit</th>
                <th className="table-header">Kredit</th>
                <th className="table-header">Dapur</th>
                <th className="table-header">Ref</th>
                <th className="table-header text-right">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              {journals.map(j => (
                <tr key={j.id} className="hover:bg-gray-50">
                  <td className="table-cell text-gray-500 whitespace-nowrap">{j.date}</td>
                  <td className="table-cell">{j.description}</td>
                  <td className="table-cell text-blue-600 font-medium">{j.debit_account}</td>
                  <td className="table-cell text-green-600">{j.credit_account}</td>
                  <td className="table-cell text-gray-500 text-xs">{j.dapur_name || '-'}</td>
                  <td className="table-cell text-gray-400 text-xs">{j.reference_type}</td>
                  <td className="table-cell text-right font-semibold">{fmt(j.amount)}</td>
                </tr>
              ))}
              {journals.length === 0 && <tr><td colSpan={7} className="table-cell text-center text-gray-400 py-8">Tidak ada jurnal</td></tr>}
            </tbody>
            {journals.length > 0 && (
              <tfoot>
                <tr className="bg-gray-50">
                  <td colSpan={6} className="table-cell font-semibold text-right">Total</td>
                  <td className="table-cell text-right font-bold text-blue-600">{fmt(total)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}

export function GeneralLedger() {
  const [journals, setJournals] = useState([]);
  const [dapur, setDapur] = useState([]);
  const [sel, setSel] = useState('');
  const [month, setMonth] = useState('');

  useEffect(() => { fetchApi('/dapur').then(r => setDapur(r.data || [])); }, []);
  useEffect(() => {
    let qs = '?limit=200';
    if (sel) qs += `&dapur_id=${sel}`;
    fetchApi(`/journals${qs}`).then(r => setJournals(r.data || []));
  }, [sel]);

  // Group by account
  const accounts = {};
  journals.forEach(j => {
    if (!accounts[j.debit_account]) accounts[j.debit_account] = { debit: 0, credit: 0, entries: [] };
    accounts[j.debit_account].debit += j.amount;
    accounts[j.debit_account].entries.push(j);
    if (!accounts[j.credit_account]) accounts[j.credit_account] = { debit: 0, credit: 0, entries: [] };
    accounts[j.credit_account].credit += j.amount;
    accounts[j.credit_account].entries.push(j);
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">General Ledger</h1>
      <div className="flex gap-3 mb-2">
        <select className="form-input max-w-xs" value={sel} onChange={e => setSel(e.target.value)}>
          <option value="">Semua Dapur</option>
          {dapur.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      <div className="space-y-4">
        {Object.entries(accounts).map(([acc, data]) => (
          <div key={acc} className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900">{acc}</h3>
              <div className="flex gap-4 text-sm">
                <span className="text-blue-600">Debit: <strong>{fmt(data.debit)}</strong></span>
                <span className="text-green-600">Kredit: <strong>{fmt(data.credit)}</strong></span>
                <span className="text-gray-700">Saldo: <strong>{fmt(Math.abs(data.debit - data.credit))}</strong></span>
              </div>
            </div>
          </div>
        ))}
        {Object.keys(accounts).length === 0 && <div className="card text-center text-gray-400 py-8">Tidak ada data jurnal</div>}
      </div>
    </div>
  );
}

export function ProfitLoss() {
  const [dapur, setDapur] = useState([]);
  const [sel, setSel] = useState('');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchApi('/dapur').then(r => setDapur(r.data || [])); }, []);

  const load = async () => {
    setLoading(true);
    try {
      let qs = '?';
      if (sel) qs += `&dapur_id=${sel}`;
      if (month) qs += `&month=${month}`;
      const r = await fetchApi(`/reports/profit_loss${qs}`);
      setData(r);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Laba Rugi per Dapur</h1>
      <div className="card">
        <div className="flex gap-3 mb-4 flex-wrap">
          <select className="form-input max-w-xs" value={sel} onChange={e => setSel(e.target.value)}>
            <option value="">Semua Dapur (Konsolidasi)</option>
            {dapur.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <input type="month" className="form-input max-w-xs" value={month} onChange={e => setMonth(e.target.value)} />
          <button className="btn-primary" onClick={load} disabled={loading}>{loading ? 'Loading...' : 'Tampilkan'}</button>
        </div>

        {data && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-sm text-blue-600">Total Pendapatan</p>
              <p className="text-2xl font-bold text-blue-800">{fmt(data.income)}</p>
            </div>
            <div className="bg-red-50 rounded-lg p-4 border border-red-200">
              <p className="text-sm text-red-600">COGS (HPP)</p>
              <p className="text-2xl font-bold text-red-800">{fmt(data.cogs)}</p>
            </div>
            <div className={`rounded-lg p-4 border ${data.gross_profit >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <p className={`text-sm ${data.gross_profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>Laba Kotor</p>
              <p className={`text-2xl font-bold ${data.gross_profit >= 0 ? 'text-green-800' : 'text-red-800'}`}>{fmt(data.gross_profit)}</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <p className="text-sm text-yellow-600">Biaya Operasional</p>
              <p className="text-2xl font-bold text-yellow-800">{fmt(data.expense)}</p>
            </div>
            <div className={`rounded-lg p-4 border col-span-2 ${data.net_profit >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
              <p className={`text-sm ${data.net_profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>Laba Bersih</p>
              <p className={`text-3xl font-bold ${data.net_profit >= 0 ? 'text-emerald-800' : 'text-red-800'}`}>{fmt(data.net_profit)}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function FixedAssets() {
  const [assets, setAssets] = useState([]);
  useEffect(() => { fetchApi('/fixed_assets?limit=100').then(r => setAssets(r.data || [])).catch(console.error); }, []);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Aset Tetap</h1>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead><tr><th className="table-header">Nama</th><th className="table-header">Kategori</th><th className="table-header">Tgl Beli</th><th className="table-header text-right">Harga Beli</th><th className="table-header text-right">Nilai Sekarang</th><th className="table-header">Status</th></tr></thead>
          <tbody>
            {assets.map(a => <tr key={a.id} className="hover:bg-gray-50"><td className="table-cell font-medium">{a.name}</td><td className="table-cell">{a.category}</td><td className="table-cell">{fmtDate(a.purchase_date)}</td><td className="table-cell text-right">{fmt(a.purchase_price)}</td><td className="table-cell text-right">{fmt(a.current_value)}</td><td className="table-cell"><StatusBadge status={a.status} /></td></tr>)}
            {assets.length === 0 && <tr><td colSpan={6} className="table-cell text-center text-gray-400 py-8">Belum ada aset tetap</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
