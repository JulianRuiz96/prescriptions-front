'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';

export default function DoctorPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit };
      if (status) params.status = status;
      const { data } = await api.get('/prescriptions', { params });
      setPrescriptions(data.data);
      setTotal(data.total);
    } catch {
      toast.error('Error cargando prescripciones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPrescriptions(); }, [page, status]);

  return (
    <ProtectedRoute roles={['doctor']}>
      <Toaster />
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-6xl mx-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Mis Prescripciones</h2>
            <Link
              href="/doctor/prescriptions/new"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition"
            >
              + Nueva Prescripción
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex gap-4">
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos los estados</option>
              <option value="pending">Pendiente</option>
              <option value="consumed">Consumida</option>
            </select>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-500">Cargando...</div>
          ) : prescriptions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No hay prescripciones</div>
          ) : (
            <div className="space-y-4">
              {prescriptions.map((p) => (
                <div key={p.id} className="bg-white rounded-xl shadow-sm p-5 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-800">{p.patient.user.name}</p>
                    <p className="text-sm text-gray-500">{p.patient.user.email}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(p.createdAt).toLocaleDateString('es-CO')}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${p.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                      {p.status === 'pending' ? 'Pendiente' : 'Consumida'}
                    </span>
                    <Link href={`/doctor/prescriptions/${p.id}`} className="text-blue-600 hover:underline text-sm font-medium">
                      Ver detalle
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-center gap-2 mt-6">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50 hover:bg-gray-100"
            >
              Anterior
            </button>
            <span className="px-4 py-2 text-sm text-gray-600">
              Página {page} de {Math.ceil(total / limit) || 1}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= Math.ceil(total / limit)}
              className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50 hover:bg-gray-100"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}