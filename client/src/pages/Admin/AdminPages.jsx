import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { fetchApi } from '../../lib/api';

export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [dapur, setDapur] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: 'admin123', role: 'Admin Gudang', status: 'Aktif', dapur_id: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = () => fetchApi('/users').then(r => setUsers(r.data || []));
  useEffect(() => { load(); fetchApi('/dapur').then(r => setDapur(r.data || [])); }, []);

  const handleSave = async () => {
    if (!form.name || !form.email) return setError('Nama dan email wajib diisi');
    setLoading(true); setError('');
    try {
      await fetchApi('/users', { method: 'POST', body: JSON.stringify(form) });
      setModal(false); load();
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  const ROLES = ['Super Admin', 'Admin Gudang', 'Admin Dapur', 'Finance'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen User</h1>
        <button className="btn-primary" onClick={() => { setForm({ name:'', email:'', password:'admin123', role:'Admin Gudang', status:'Aktif', dapur_id:'' }); setError(''); setModal(true); }}><Plus size={16} /> Tambah User</button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead><tr><th className="table-header">Nama</th><th className="table-header">Email</th><th className="table-header">Role</th><th className="table-header">Status</th><th className="table-header">Aksi</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="table-cell font-medium">{u.name}</td>
                <td className="table-cell text-gray-500">{u.email}</td>
                <td className="table-cell"><span className="badge badge-blue">{u.role}</span></td>
                <td className="table-cell"><span className={`badge ${u.status === 'Aktif' ? 'badge-green' : 'badge-gray'}`}>{u.status}</span></td>
                <td className="table-cell">
                  <button onClick={async () => { if (!confirm('Hapus user ini?')) return; await fetchApi(`/users/${u.id}`, {method:'DELETE'}); load(); }} className="text-red-400 hover:text-red-600 p-1"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">Tambah User</h2>
              <button onClick={() => setModal(false)}><X size={20} /></button>
            </div>
            {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
            <div className="space-y-4">
              <div><label className="form-label">Nama *</label><input className="form-input" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} /></div>
              <div><label className="form-label">Email *</label><input type="email" className="form-input" value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} /></div>
              <div><label className="form-label">Password (default: admin123)</label><input type="password" className="form-input" value={form.password} onChange={e => setForm(p => ({...p, password: e.target.value}))} /></div>
              <div>
                <label className="form-label">Role</label>
                <select className="form-input" value={form.role} onChange={e => setForm(p => ({...p, role: e.target.value}))}>
                  {ROLES.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              {form.role === 'Admin Dapur' && (
                <div>
                  <label className="form-label">Assign Dapur</label>
                  <select className="form-input" value={form.dapur_id} onChange={e => setForm(p => ({...p, dapur_id: e.target.value}))}>
                    <option value="">Pilih Dapur</option>
                    {dapur.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="form-label">Status</label>
                <select className="form-input" value={form.status} onChange={e => setForm(p => ({...p, status: e.target.value}))}>
                  <option>Aktif</option><option>Nonaktif</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button className="btn-secondary" onClick={() => setModal(false)}>Batal</button>
              <button className="btn-primary" onClick={handleSave} disabled={loading}>{loading ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Settings() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Pengaturan Sistem</h1>
      <div className="card">
        <div className="space-y-4 max-w-md">
          <div>
            <label className="form-label">Nama Perusahaan</label>
            <input className="form-input" defaultValue="ERP MBG" />
          </div>
          <div>
            <label className="form-label">Alamat</label>
            <input className="form-input" defaultValue="Jakarta, Indonesia" />
          </div>
          <div>
            <label className="form-label">API Server</label>
            <input className="form-input" defaultValue="http://localhost:3005" readOnly />
          </div>
          <button className="btn-primary">Simpan Pengaturan</button>
        </div>
      </div>
    </div>
  );
}
