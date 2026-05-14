'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';

export default function DoctorPrescriptionDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [prescription, setPrescription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/prescriptions/${id}`).then(({ data }) => {
      setPrescription(data);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-screen">Cargando...</div>;
  if (!prescription) return <div className="flex items-center justify-center h-screen">No encontrada</div>;

  return (
    <ProtectedRoute roles={['doctor']}>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-3xl mx-auto p-6">
          <button onClick={() => router.back()} className="text-blue-600 hover:underline text-sm mb-4 block">
            ← Volver
          </button>
          <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">Detalle de Prescripción</h2>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${prescription.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                {prescription.status === 'pending' ? 'Pendiente' : 'Consumida'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Paciente</p>
                <p className="font-medium">{prescription.patient.user.name}</p>
                <p className="text-sm text-gray-500">{prescription.patient.user.email}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Fecha</p>
                <p className="font-medium">{new Date(prescription.createdAt).toLocaleDateString('es-CO', { dateStyle: 'long' })}</p>
              </div>
            </div>

            {prescription.notes && (
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm font-semibold text-blue-700 mb-1">Notas</p>
                <p className="text-sm text-blue-600">{prescription.notes}</p>
              </div>
            )}

            <div>
              <h3 className="font-semibold text-gray-700 mb-3">Medicamentos</h3>
              <div className="space-y-3">
                {prescription.items.map((item: any) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <div className="grid grid-cols-3 gap-2 mt-2 text-sm text-gray-500">
                      {item.dosage && <p>Dosis: {item.dosage}</p>}
                      {item.quantity && <p>Cantidad: {item.quantity}</p>}
                      {item.instructions && <p>Indicaciones: {item.instructions}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
