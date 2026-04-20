import React, { useEffect, useState } from 'react';
import { fetchApi, fmtDate, fmt } from '../../lib/api';

export default function PurchaseOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchApi('/purchase_orders').then((res) => setOrders(res.data || [])).catch(console.error);
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Purchase Order</h1>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Kode</th>
              <th className="table-header">Vendor</th>
              <th className="table-header">Gudang</th>
              <th className="table-header">Tanggal Order</th>
              <th className="table-header">Status</th>
              <th className="table-header text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="table-cell font-medium text-blue-600">{order.code}</td>
                <td className="table-cell">{order.vendor_name}</td>
                <td className="table-cell">{order.warehouse_name}</td>
                <td className="table-cell">{fmtDate(order.order_date)}</td>
                <td className="table-cell">{order.status}</td>
                <td className="table-cell text-right">{fmt(order.total)}</td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={6} className="table-cell py-8 text-center text-gray-400">Belum ada purchase order</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
