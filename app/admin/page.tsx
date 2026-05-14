'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

export default function AdminPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/metrics').then(({ data }) => {
      setMetrics(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="flex items-center justify-center h-screen">Cargando métricas...</div>;

  const pieData = [
    { name: 'Pendientes', value: metrics.byStatus.pending },
    { name: 'Consumidas', value: metrics.byStatus.consumed },
  ];
  const COLORS = ['#f59e0b', '#10b981'];

  return (
    <ProtectedRoute roles={['admin']}>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-6xl mx-auto p-6 space-y-6">
          <h2 className="text-2xl font-bold text-gray-800">Dashboard Admin</h2>

          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Médicos', value: metrics.totals.doctors, color: 'blue' },
              { label: 'Pacientes', value: metrics.totals.patients, color: 'green' },
              { label: 'Prescripciones', value: metrics.totals.prescriptions, color: 'purple' },
            ].map((card) => (
              <div key={card.label} className="bg-white rounded-xl shadow-sm p-6 text-center">
                <p className="text-4xl font-bold text-gray-800">{card.value}</p>
                <p className="text-gray-500 mt-1">{card.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-700 mb-4">Por estado</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                    {pieData.map((_, index) => <Cell key={index} fill={COLORS[index]} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-700 mb-4">Prescripciones por día</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={metrics.byDay.slice(-14)}>
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}