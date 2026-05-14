'use client';
import { getUser, logout } from '@/lib/auth';

export default function Navbar() {
  const user = getUser();

  const roleLabel: Record<string, string> = {
    doctor: 'Médico',
    patient: 'Paciente',
    admin: 'Administrador',
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <h1 className="text-xl font-bold text-blue-600">MedScript</h1>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-gray-800">{user?.name}</p>
          <p className="text-xs text-gray-500">{roleLabel[user?.role] || user?.role}</p>
        </div>
        <button
          onClick={logout}
          className="text-sm text-red-500 hover:text-red-700 font-medium transition"
        >
          Cerrar sesión
        </button>
      </div>
    </nav>
  );
}