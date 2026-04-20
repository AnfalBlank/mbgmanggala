import React from 'react';
const M = { Aktif:'badge-green', Received:'badge-green', Completed:'badge-green', Issued:'badge-blue', Paid:'badge-green', Shipped:'badge-blue', Draft:'badge-gray', Pending:'badge-yellow', Ordered:'badge-yellow', Partial:'badge-yellow', Nonaktif:'badge-red', Cancelled:'badge-red', Rejected:'badge-red', BOM:'badge-purple', Manual:'badge-yellow', Open:'badge-blue', Closed:'badge-green' };
export default function StatusBadge({ status }) { return <span className={`badge ${M[status]||'badge-gray'}`}>{status}</span>; }
