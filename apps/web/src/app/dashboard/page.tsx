'use client';

import React from 'react';
import { useAuth } from '@/features/auth/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <h2 className="text-2xl font-bold text-white">¡Bienvenido de nuevo!</h2>
        <p className="mt-1 text-slate-400">
          Has iniciado sesión como <strong className="text-teal-400">{user?.email}</strong> con rol de <strong className="text-emerald-400">{user?.role}</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-sm font-semibold text-slate-400 uppercase">Clínica (Tenant ID)</h3>
          <p className="mt-2 text-2xl font-bold text-teal-400 truncate">{user?.clinicId}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-sm font-semibold text-slate-400 uppercase">Seguridad Activa</h3>
          <p className="mt-2 text-2xl font-bold text-emerald-400">JWT + Refresh</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-sm font-semibold text-slate-400 uppercase">Módulos Próximos</h3>
          <p className="mt-2 text-2xl font-bold text-indigo-400">Fase 2 & 3</p>
        </div>
      </div>
    </div>
  );
}
