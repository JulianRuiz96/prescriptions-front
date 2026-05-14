'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import toast, { Toaster } from 'react-hot-toast';

export default function NewPrescriptionPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<any[]>([]);
  const [patientId, setPatientId] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ name: '', dosage: '', quantity: '', instructions: '' }]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/patients').then(({ data }) => setPatients(data.data || data));
  }, []);

  const addItem = () => setItems([...items, { name: '', dosage: '', quantity: '', instructions: '' }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: string, value: string) => {
    const updated = [...items];
    updated[i] = { ...updated[i], [field]: value };
    setItems(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId) return toast.error('Selecciona un paciente');
    if (items.some((it) => !it.name)) return toast.error('Todos los ítems deben tener nombre');
    setLoading(true);
    try {
      await api.post('/prescriptions', {
        patientId,
        notes,
        items: items.map((it) => ({
          name: it.name,
          dosage: it.dosage || undefined,
          quantity: it.quantity ? parseInt(it.quantity) : undefined,
          instructions: it.instructions || undefined,
        })),
      });
      toast.success('Prescripción creada');
      setTimeout(() => router.push('/doctor/prescriptions'), 1000);
    } catch {
      toast.error('Error creando prescripción');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute roles={['doctor']}>
      <Toaster />
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-3xl mx-auto p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Nueva Prescripción</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
              <h3 className="font-semibold text-gray-700">Datos generales</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Paciente</label>
                <select
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Seleccionar paciente...</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.user?.name} — {p.user?.email}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notas (opcional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Indicaciones generales..."
                />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-700">Medicamentos</h3>
                <button type="button" onClick={addItem} className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  + Agregar ítem
                </button>
              </div>

              {items.map((item, i) => (
                <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Ítem {i + 1}</span>
                    {items.length > 1 && (
                      <button type="button" onClick={() => removeItem(i)} className="text-red-500 hover:text-red-700 text-sm">
                        Eliminar
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <input
                        placeholder="Nombre del medicamento *"
                        value={item.name}
                        onChange={(e) => updateItem(i, 'name', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <input
                      placeholder="Dosis (ej: 1 c/8h)"
                      value={item.dosage}
                      onChange={(e) => updateItem(i, 'dosage', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      placeholder="Cantidad"
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateItem(i, 'quantity', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="col-span-2">
                      <input
                        placeholder="Indicaciones"
                        value={item.instructions}
                        onChange={(e) => updateItem(i, 'instructions', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium transition disabled:opacity-50"
              >
                {loading ? 'Creando...' : 'Crear Prescripción'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}