'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUser } from '@/lib/auth';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const user = getUser();
    if (!user) { router.replace('/login'); return; }
    if (user.role === 'doctor') router.replace('/doctor/prescriptions');
    if (user.role === 'patient') router.replace('/patient/prescriptions');
    if (user.role === 'admin') router.replace('/admin');
  }, []);

  return <div className="flex items-center justify-center h-screen">Redirigiendo...</div>;
}