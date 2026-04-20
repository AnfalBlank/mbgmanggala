import React, { useEffect, useState } from 'react';
import { fetchApi, fmt, fmtDate } from '../../lib/api';

export default function GoodsReceipt() {
  const [receipts, setReceipts] = useState([]);

  useEffect(() => {
    fetchApi('/inventory_receipts?limit=100').then((res) => setReceipts(res.data || [])).catch(() => setReceipts([]));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Goods Receipt</h1>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Tanggal</th>
              <th className="table-header">Reference</th>
              <th className="table-header">Item ID</th>
              <th className="table-header text-right">Qty</th>
              <th className="table-header text-right">Nilai</th>
            </tr>
          </thead>
          <tbody>
            {receipts.map((receipt) => (
              <tr key={receipt.id} className="hover:bg-gray-50">
                <td className="table-cell">{fmtDate(receipt.date)}</td>
                <td className="table-cell font-medium text-blue-600">{receipt.reference || '-'}</td>
                <td className="table-cell">#{receipt.item_id}</td>
                <td className="table-cell text-right">{receipt.qty}</td>
                <td className="table-cell text-right">{fmt(receipt.total_value)}</td>
              </tr>
            ))}
            {receipts.length === 0 && <tr><td colSpan={5} className="table-cell py-8 text-center text-gray-400">Belum ada goods receipt</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
