'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { gsap } from 'gsap';
import { motion } from 'framer-motion';

interface SummaryData {
  totalPatients: number;
  totalBookingsThisMonth: number;
  revenueThisMonth: number;
  cancellationRate: number;
}

interface PopularityItem {
  name: string;
  count: number;
  color: string;
}

interface TrendItem {
  label: string;
  count: number;
  revenue: number;
}

export default function DashboardHome() {
  const { accessToken } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);

  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [popularity, setPopularity] = useState<PopularityItem[]>([]);
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch dashboard data
  useEffect(() => {
    if (!accessToken) return;

    const fetchData = async () => {
      try {
        const [sumRes, popRes, trendRes] = await Promise.all([
          fetch('http://localhost:3001/analytics/summary', { headers: { Authorization: `Bearer ${accessToken}` } }),
          fetch('http://localhost:3001/analytics/popularity', { headers: { Authorization: `Bearer ${accessToken}` } }),
          fetch('http://localhost:3001/analytics/trends', { headers: { Authorization: `Bearer ${accessToken}` } }),
        ]);

        if (sumRes.ok && popRes.ok && trendRes.ok) {
          setSummary(await sumRes.json());
          setPopularity(await popRes.json());
          setTrends(await trendRes.json());
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [accessToken]);

  // GSAP Counters and Slide-ups
  useEffect(() => {
    if (!isLoading && containerRef.current) {
      // Fade in grids
      gsap.fromTo(
        containerRef.current.querySelectorAll('.gsap-card'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out' }
      );

      // Animate numbers
      if (summary) {
        const counters = [
          { id: 'count-patients', value: summary.totalPatients },
          { id: 'count-bookings', value: summary.totalBookingsThisMonth },
          { id: 'count-revenue', value: summary.revenueThisMonth, prefix: '$' },
          { id: 'count-cancel', value: summary.cancellationRate, suffix: '%' },
        ];

        counters.forEach((c) => {
          const el = document.getElementById(c.id);
          if (el) {
            const obj = { val: 0 };
            gsap.to(obj, {
              val: c.value,
              duration: 1.2,
              ease: 'power2.out',
              onUpdate: () => {
                el.innerText = `${c.prefix || ''}${Math.floor(obj.val).toLocaleString('es-ES')}${c.suffix || ''}`;
              },
            });
          }
        });
      }
    }
  }, [isLoading, summary]);

  // Calculate SVG line points for the trend chart
  const getSvgPoints = () => {
    if (trends.length === 0) return '';
    const maxVal = Math.max(...trends.map((t) => t.count), 5); // avoid division by 0
    const width = 500;
    const height = 150;
    const padding = 20;

    return trends
      .map((t, index) => {
        const x = padding + (index * (width - padding * 2)) / (trends.length - 1);
        const y = height - padding - (t.count * (height - padding * 2)) / maxVal;
        return `${x},${y}`;
      })
      .join(' ');
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white">Panel de Analíticas</h2>
        <p className="text-slate-400 text-sm">Resumen del rendimiento clínico, ingresos y distribución de tratamientos</p>
      </div>

      {/* Stats Counters Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Card 1 */}
        <div className="gsap-card bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-24 w-24 bg-teal-500/5 rounded-full blur-2xl" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Pacientes</span>
          <span id="count-patients" className="text-3xl font-extrabold text-white mt-2">0</span>
          <span className="text-[10px] text-teal-400 font-medium mt-1">✓ Fichas clínicas activas</span>
        </div>

        {/* Card 2 */}
        <div className="gsap-card bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-24 w-24 bg-blue-500/5 rounded-full blur-2xl" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Citas Este Mes</span>
          <span id="count-bookings" className="text-3xl font-extrabold text-white mt-2">0</span>
          <span className="text-[10px] text-blue-400 font-medium mt-1">📅 Reservas en agenda</span>
        </div>

        {/* Card 3 */}
        <div className="gsap-card bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-500/5 rounded-full blur-2xl" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ingresos Estimados</span>
          <span id="count-revenue" className="text-3xl font-extrabold text-emerald-400 mt-2">$0</span>
          <span className="text-[10px] text-slate-500 mt-1">Basado en precios de tratamientos</span>
        </div>

        {/* Card 4 */}
        <div className="gsap-card bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-24 w-24 bg-red-500/5 rounded-full blur-2xl" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tasa Cancelación</span>
          <span id="count-cancel" className="text-3xl font-extrabold text-white mt-2">0%</span>
          <span className="text-[10px] text-red-400 font-medium mt-1">✘ Reservas no asistidas</span>
        </div>
      </div>

      {/* Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trend line chart (SVG based) */}
        <div className="gsap-card lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Tendencia de Consultas</h4>
            <p className="text-xs text-slate-500">Historial de reservas de los últimos 6 meses</p>
          </div>

          <div className="h-44 flex items-end">
            {trends.length > 0 ? (
              <div className="w-full relative">
                <svg className="w-full h-36 overflow-visible" viewBox="0 0 500 150">
                  {/* Fill Under Line */}
                  <path
                    d={`M 20,130 L ${getSvgPoints()} L 480,130 Z`}
                    fill="url(#gradient-teal)"
                    opacity="0.1"
                  />
                  {/* Line */}
                  <polyline
                    fill="none"
                    stroke="#0d9488"
                    strokeWidth="3"
                    points={getSvgPoints()}
                  />
                  {/* Dots */}
                  {trends.map((t, index) => {
                    const maxVal = Math.max(...trends.map((x) => x.count), 5);
                    const x = 20 + (index * 460) / (trends.length - 1);
                    const y = 130 - (t.count * 110) / maxVal;
                    return (
                      <g key={index} className="group cursor-pointer">
                        <circle cx={x} cy={y} r="5" fill="#0d9488" />
                        <circle cx={x} cy={y} r="10" fill="#0d9488" className="animate-ping" opacity="0.1" />
                        {/* Tooltip on hover */}
                        <text x={x} y={y - 12} fill="#fff" fontSize="9" textAnchor="middle" className="opacity-0 group-hover:opacity-100 transition duration-200 bg-slate-950 p-1">
                          {t.count} citas
                        </text>
                      </g>
                    );
                  })}
                  
                  {/* Gradients */}
                  <defs>
                    <linearGradient id="gradient-teal" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#0d9488" />
                      <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* X Axis Labels */}
                <div className="flex justify-between px-[12px] pt-2 text-[10px] text-slate-500 font-mono">
                  {trends.map((t, idx) => (
                    <span key={idx}>{t.label}</span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center w-full py-12 text-slate-600 text-xs">Sin datos para graficar</div>
            )}
          </div>
        </div>

        {/* Treatment popularity list */}
        <div className="gsap-card bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Tratamientos Populares</h4>
            <p className="text-xs text-slate-500">Distribución de reservas por especialidad</p>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[170px] pr-1">
            {popularity.map((p, index) => {
              const total = popularity.reduce((sum, item) => sum + item.count, 0);
              const percentage = total > 0 ? Math.round((p.count / total) * 100) : 0;
              return (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-350">{p.name}</span>
                    <span className="text-white">{p.count} citas ({percentage}%)</span>
                  </div>
                  {/* Custom Progress Bar */}
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: p.color || '#0d9488' }}
                    />
                  </div>
                </div>
              );
            })}

            {popularity.length === 0 && (
              <div className="text-center py-12 text-slate-600 text-xs">
                No hay datos de tratamientos registrados.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quicklinks and tips */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="gsap-card bg-gradient-to-br from-teal-950/20 to-emerald-950/20 border border-teal-900/30 p-6 rounded-2xl space-y-2">
          <span className="text-[10px] font-bold uppercase text-teal-400 tracking-wider">💡 Tip Operativo</span>
          <h5 className="font-bold text-white text-sm">Monitorea la escala de dolor EVA</h5>
          <p className="text-xs text-slate-400">Recuerda registrar la escala EVA al final de cada sesión. Esto te permitirá ver gráficos de evolución del dolor del paciente en su ficha clínica.</p>
        </div>

        <div className="gsap-card bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl space-y-2 flex flex-col justify-between">
          <div>
            <h5 className="font-bold text-white text-sm">Reserva de Turnos Web</h5>
            <p className="text-xs text-slate-400">Tus pacientes pueden agendar citas de forma directa y 100% online ingresando al portal público.</p>
          </div>
          <a href="/" target="_blank" className="text-xs text-teal-400 font-semibold hover:underline mt-2 inline-block">Ver Portal Público →</a>
        </div>

        <div className="gsap-card bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl space-y-2 flex flex-col justify-between">
          <div>
            <h5 className="font-bold text-white text-sm">Notificaciones de Telegram</h5>
            <p className="text-xs text-slate-400">Los terapeutas pueden recibir alertas de reservas y ver su agenda diaria interactuando con el bot del staff.</p>
          </div>
          <a href="/dashboard/professionals" className="text-xs text-blue-400 font-semibold hover:underline mt-2 inline-block">Vincular Cuentas Staff →</a>
        </div>
      </div>
    </div>
  );
}
