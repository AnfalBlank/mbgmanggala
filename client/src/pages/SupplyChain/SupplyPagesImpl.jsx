import React, { useEffect, useState } from 'react';
import { fetchApi, fmt, fmtDate } from '../../lib/api';

export function InternalRequest() {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchApi('/internal_requests').then((res) => setRequests(res.data || [])).catch(console.error);
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Internal Request</h1>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Kode</th>
              <th className="table-header">Dapur</th>
              <th className="table-header">Gudang</th>
              <th className="table-header">Status</th>
              <th className="table-header">Catatan</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id} className="hover:bg-gray-50">
                <td className="table-cell font-medium text-blue-600">{request.code}</td>
                <td className="table-cell">{request.dapur_name}</td>
                <td className="table-cell">{request.warehouse_name || '-'}</td>
                <td className="table-cell">{request.status}</td>
                <td className="table-cell">{request.notes || '-'}</td>
              </tr>
            ))}
            {requests.length === 0 && <tr><td colSpan={5} className="table-cell py-8 text-center text-gray-400">Belum ada internal request</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function DeliveryOrder() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchApi('/delivery_orders').then((res) => setOrders(res.data || [])).catch(() => setOrders([]));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Delivery Order</h1>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Kode</th>
              <th className="table-header">Tanggal</th>
              <th className="table-header">Status</th>
              <th className="table-header text-right">Total Cost</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="table-cell font-medium text-blue-600">{order.code}</td>
                <td className="table-cell">{fmtDate(order.delivery_date)}</td>
                <td className="table-cell">{order.status}</td>
                <td className="table-cell text-right">{fmt(order.total_cost)}</td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={4} className="table-cell py-8 text-center text-gray-400">Belum ada delivery order</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function KitchenReceiving() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetchApi('/kitchen_receivings').then((res) => setData(res.data || [])).catch(() => setData([]));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Kitchen Receiving</h1>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">DO ID</th>
              <th className="table-header">Dapur</th>
              <th className="table-header">Tanggal Terima</th>
              <th className="table-header">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="table-cell">#{item.do_id}</td>
                <td className="table-cell">{item.dapur_id}</td>
                <td className="table-cell">{fmtDate(item.received_date)}</td>
                <td className="table-cell">{item.status}</td>
              </tr>
            ))}
            {data.length === 0 && <tr><td colSpan={4} className="table-cell py-8 text-center text-gray-400">Belum ada receiving</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function InternalInvoice() {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    fetchApi('/internal_invoices').then((res) => setInvoices(res.data || [])).catch(() => setInvoices([]));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Internal Invoice</h1>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Kode</th>
              <th className="table-header">Tanggal</th>
              <th className="table-header">Status</th>
              <th className="table-header text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-gray-50">
                <td className="table-cell font-medium text-blue-600">{invoice.code}</td>
                <td className="table-cell">{fmtDate(invoice.date)}</td>
                <td className="table-cell">{invoice.status}</td>
                <td className="table-cell text-right">{fmt(invoice.total)}</td>
              </tr>
            ))}
            {invoices.length === 0 && <tr><td colSpan={4} className="table-cell py-8 text-center text-gray-400">Belum ada invoice internal</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
