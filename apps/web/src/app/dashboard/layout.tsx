'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthContext';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', enabled: true },
    { name: 'Agenda', path: '/dashboard/agenda', enabled: true },
    { name: 'Tratamientos', path: '/dashboard/treatments', enabled: true },
    { name: 'Profesionales', path: '/dashboard/professionals', enabled: true },
    { name: 'Pacientes (Fase 4)', path: '#', enabled: false },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-emerald-500">
          IntegraClinic Dashboard
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-400">{user.email} ({user.role})</span>
          <button
            onClick={logout}
            className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded text-red-400 transition"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>
      <div className="flex-1 flex">
        <aside className="w-64 bg-slate-900/50 border-r border-slate-800 p-6 space-y-4">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Módulos</div>
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => {
              if (item.enabled) {
                const isActive = pathname === item.path;
                return (
                  <Link 
                    key={item.name}
                    href={item.path}
                    className={`px-3 py-2 rounded text-sm font-medium transition ${
                      isActive 
                        ? 'bg-slate-800 text-teal-400' 
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              } else {
                return (
                  <span 
                    key={item.name}
                    className="px-3 py-2 rounded text-slate-600 text-sm cursor-not-allowed select-none"
                  >
                    {item.name}
                  </span>
                );
              }
            })}
          </nav>
        </aside>
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
