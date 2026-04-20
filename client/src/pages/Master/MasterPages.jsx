import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import { fetchApi } from '../../lib/api';

function CrudPage({ title, endpoint, fields }) {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({});
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const empty = Object.fromEntries(fields.map(f => [f.key, f.default || '']));
  const load = () => fetchApi(`/${endpoint}?limit=100${search?`&search=${search}`:''}`).then(r => setData(r.data || []));
  useEffect(() => { load(); }, [search]);
  const openAdd = () => { setForm(empty); setEditId(null); setError(''); setModal(true); };
  const openEdit = r => { setForm(Object.fromEntries(fields.map(f => [f.key, r[f.key]??'']))); setEditId(r.id); setError(''); setModal(true); };
  const handleSave = async () => {
    if (!form.name) return setError('Nama wajib diisi');
    setLoading(true); setError('');
    try {
      if (editId) await fetchApi(`/${endpoint}/${editId}`, { method:'PUT', body:JSON.stringify(form) });
      else await fetchApi(`/${endpoint}`, { method:'POST', body:JSON.stringify(form) });
      setModal(false); load();
    } catch(e){ setError(e.message); } finally { setLoading(false); }
  };
  const del = async id => { if(!confirm('Hapus?')) return; await fetchApi(`/${endpoint}/${id}`,{method:'DELETE'}); load(); };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <button className="btn-primary" onClick={openAdd}><Plus size={16}/> Tambah</button>
      </div>
      <div className="card">
        <div className="mb-4 relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/><input className="form-input pl-9 max-w-xs" placeholder="Cari..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr>{fields.filter(f=>f.show!==false).map(f=><th key={f.key} className="table-header">{f.label}</th>)}<th className="table-header">Aksi</th></tr></thead>
            <tbody>
              {data.map(row=>(
                <tr key={row.id} className="hover:bg-gray-50">
                  {fields.filter(f=>f.show!==false).map(f=><td key={f.key} className="table-cell">{row[f.key]||'-'}</td>)}
                  <td className="table-cell"><div className="flex gap-2"><button onClick={()=>openEdit(row)} className="text-blue-500 hover:text-blue-700 p-1"><Pencil size={14}/></button><button onClick={()=>del(row.id)} className="text-red-400 hover:text-red-600 p-1"><Trash2 size={14}/></button></div></td>
                </tr>
              ))}
              {data.length===0&&<tr><td colSpan={fields.length+1} className="table-cell text-center text-gray-400 py-8">Tidak ada data</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {modal&&(
        <div className="modal-overlay" onClick={()=>setModal(false)}>
          <div className="modal-box p-6" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5"><h2 className="text-lg font-semibold">{editId?'Edit':'Tambah'} {title}</h2><button onClick={()=>setModal(false)}><X size={20}/></button></div>
            {error&&<div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
            <div className="grid grid-cols-2 gap-4">
              {fields.filter(f=>f.editable!==false).map(f=>(
                <div key={f.key} className={f.full?'col-span-2':''}>
                  <label className="form-label">{f.label}</label>
                  {f.options?<select className="form-input" value={form[f.key]||''} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))}>{f.options.map(o=><option key={o} value={o}>{o}</option>)}</select>:<input type={f.type||'text'} className="form-input" value={form[f.key]||''} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))} placeholder={f.placeholder||''}/>}
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-6"><button className="btn-secondary" onClick={()=>setModal(false)}>Batal</button><button className="btn-primary" onClick={handleSave} disabled={loading}>{loading?'Menyimpan...':'Simpan'}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Vendors() { return <CrudPage title="Vendor" endpoint="vendors" fields={[{key:'name',label:'Nama Vendor',full:true},{key:'contact_person',label:'Contact Person'},{key:'email',label:'Email',type:'email'},{key:'phone',label:'Telepon'},{key:'address',label:'Alamat',full:true},{key:'npwp',label:'NPWP'},{key:'status',label:'Status',default:'Aktif',options:['Aktif','Nonaktif']}]}/>; }
export function Dapur() { return <CrudPage title="Dapur" endpoint="dapur" fields={[{key:'name',label:'Nama Dapur',full:true,placeholder:'Dapur Pusat (Senayan)'},{key:'location',label:'Lokasi',full:true},{key:'pic',label:'PIC / Chef'},{key:'phone',label:'Telepon'},{key:'status',label:'Status',default:'Aktif',options:['Aktif','Nonaktif']}]}/>; }
export function Warehouses() { return <CrudPage title="Gudang" endpoint="warehouses" fields={[{key:'name',label:'Nama Gudang',full:true},{key:'location',label:'Lokasi',full:true},{key:'status',label:'Status',default:'Aktif',options:['Aktif','Nonaktif']}]}/>; }
