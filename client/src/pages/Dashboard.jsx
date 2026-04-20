import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Package, Utensils, ArrowRightLeft, TrendingDown } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  
  const stats = [
    { title: 'Total Item Gudang', value: '145', icon: Package, color: 'bg-blue-500' },
    { title: 'Menu Aktif', value: '42', icon: Utensils, color: 'bg-green-500' },
    { title: 'DO Hari Ini', value: '12', icon: ArrowRightLeft, color: 'bg-purple-500' },
    { title: 'Variance Cost', value: 'Rp 450.000', icon: TrendingDown, color: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 flex items-center">
            <div className={`p-3 rounded-full ${stat.color} bg-opacity-10 text-${stat.color.split('-')[1]}-600 mr-4`}>
              <stat.icon size={24} className={`text-${stat.color.split('-')[1]}-500`} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold mb-4">Selamat datang, {user?.name}</h2>
        <p className="text-gray-600">
          Anda login sebagai <span className="font-medium text-primary-600">{user?.role}</span>.
          Gunakan menu di sebelah kiri untuk navigasi modul ERP MBG.
        </p>
      </div>
    </div>
  );
}
