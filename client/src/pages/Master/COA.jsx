import React, { useEffect, useState } from 'react';
import { fetchApi } from '../../lib/api';

export default function COA() {
  const [accounts, setAccounts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchApi('/coa_accounts?limit=200')
      .then((res) => setAccounts(res.data || []))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Chart of Accounts</h1>
        <p className="text-sm text-gray-500">Daftar akun keuangan utama yang dipakai ERP MBG.</p>
      </div>
      <div className="card overflow-x-auto">
        {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Kode</th>
              <th className="table-header">Nama Akun</th>
              <th className="table-header">Tipe</th>
              <th className="table-header">Saldo Normal</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => (
              <tr key={account.id} className="hover:bg-gray-50">
                <td className="table-cell font-mono text-xs text-blue-600">{account.code}</td>
                <td className="table-cell font-medium">{account.name}</td>
                <td className="table-cell">{account.type}</td>
                <td className="table-cell">{account.normal_balance}</td>
              </tr>
            ))}
            {accounts.length === 0 && <tr><td colSpan={4} className="table-cell py-8 text-center text-gray-400">Belum ada akun</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
