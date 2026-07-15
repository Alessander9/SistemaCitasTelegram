'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface Treatment {
  id: string;
  name: string;
}

interface Schedule {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

interface Holiday {
  id: string;
  date: string;
  description?: string;
}

interface Professional {
  id: string;
  firstName: string;
  lastName: string;
  specialty: string;
  telegramChatId?: string;
  isActive: boolean;
  treatments: Treatment[];
  schedules: Schedule[];
  holidays: Holiday[];
}

const DAYS_OF_WEEK = [
  { value: 0, label: 'Domingo' },
  { value: 1, label: 'Lunes' },
  { value: 2, label: 'Martes' },
  { value: 3, label: 'Miércoles' },
  { value: 4, label: 'Jueves' },
  { value: 5, label: 'Viernes' },
  { value: 6, label: 'Sábado' },
];

export default function ProfessionalsPage() {
  const { accessToken } = useAuth();
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states (Professional)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [selectedTreatments, setSelectedTreatments] = useState<string[]>([]);

  // Schedule Management states
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [scheduleProfId, setScheduleProfId] = useState<string | null>(null);
  const [scheduleItems, setScheduleItems] = useState<{ dayOfWeek: number; startTime: string; endTime: string }[]>([]);

  // Holiday Management states
  const [isHolidayOpen, setIsHolidayOpen] = useState(false);
  const [holidayProfId, setHolidayProfId] = useState<string | null>(null);
  const [holidayDate, setHolidayDate] = useState('');
  const [holidayDesc, setHolidayDesc] = useState('');

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const [profRes, treatRes] = await Promise.all([
        fetch('http://localhost:3001/professionals', { headers: { Authorization: `Bearer ${accessToken}` } }),
        fetch('http://localhost:3001/treatments', { headers: { Authorization: `Bearer ${accessToken}` } }),
      ]);

      if (profRes.ok && treatRes.ok) {
        const profs = await profRes.json();
        const treats = await treatRes.json();
        setProfessionals(profs);
        setTreatments(treats);
      } else {
        throw new Error('Error al cargar datos del servidor');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchInitialData();
    }
  }, [accessToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload = {
      firstName,
      lastName,
      specialty,
      telegramChatId: telegramChatId || null,
      treatmentIds: selectedTreatments,
    };

    try {
      const url = editingId 
        ? `http://localhost:3001/professionals/${editingId}`
        : 'http://localhost:3001/professionals';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Error al guardar profesional');
      }

      setIsFormOpen(false);
      resetForm();
      fetchInitialData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEdit = (prof: Professional) => {
    setEditingId(prof.id);
    setFirstName(prof.firstName);
    setLastName(prof.lastName);
    setSpecialty(prof.specialty);
    setTelegramChatId(prof.telegramChatId || '');
    setSelectedTreatments(prof.treatments.map((t) => t.id));
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este profesional?')) return;
    try {
      const res = await fetch(`http://localhost:3001/professionals/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        fetchInitialData();
      } else {
        throw new Error('Error al eliminar profesional');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFirstName('');
    setLastName('');
    setSpecialty('');
    setTelegramChatId('');
    setSelectedTreatments([]);
  };

  // --- Schedule Logic ---
  const handleOpenSchedule = (prof: Professional) => {
    setScheduleProfId(prof.id);
    setScheduleItems(
      prof.schedules.map((s) => ({
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
      }))
    );
    setIsScheduleOpen(true);
  };

  const handleAddScheduleItem = () => {
    setScheduleItems([...scheduleItems, { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' }]);
  };

  const handleRemoveScheduleItem = (index: number) => {
    setScheduleItems(scheduleItems.filter((_, i) => i !== index));
  };

  const handleScheduleChange = (index: number, key: string, value: any) => {
    const updated = [...scheduleItems];
    updated[index] = { ...updated[index], [key]: value };
    setScheduleItems(updated);
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:3001/professionals/${scheduleProfId}/schedule`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(scheduleItems),
      });

      if (!res.ok) throw new Error('Error al configurar agenda');
      setIsScheduleOpen(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // --- Holiday Logic ---
  const handleOpenHoliday = (prof: Professional) => {
    setHolidayProfId(prof.id);
    setHolidayDate('');
    setHolidayDesc('');
    setIsHolidayOpen(true);
  };

  const handleAddHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:3001/professionals/${holidayProfId}/holidays`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          date: new Date(holidayDate).toISOString(),
          description: holidayDesc || undefined,
        }),
      });

      if (!res.ok) throw new Error('Error al registrar vacación');
      setIsHolidayOpen(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteHoliday = async (profId: string, holidayId: string) => {
    if (!confirm('¿Estás seguro de eliminar esta vacación?')) return;
    try {
      const res = await fetch(`http://localhost:3001/professionals/${profId}/holidays/${holidayId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error('Error al eliminar vacación');
      fetchInitialData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-white">Staff de Profesionales</h2>
          <p className="text-slate-400 text-sm">Administra el personal, sus tratamientos autorizados, agendas y vacaciones</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsFormOpen(true);
          }}
          className="bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 px-4 py-2 rounded-lg font-medium text-sm transition"
        >
          Nuevo Profesional
        </button>
      </div>

      {error && (
        <div className="bg-red-950/50 border border-red-800 p-4 rounded-xl text-red-400 text-sm">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AnimatePresence>
            {professionals.map((prof) => (
              <motion.div
                key={prof.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between hover:border-slate-700 transition"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-white">{prof.firstName} {prof.lastName}</h3>
                      <p className="text-teal-400 text-sm font-medium mt-1">{prof.specialty}</p>
                    </div>
                    {prof.telegramChatId ? (
                      <span className="bg-indigo-950/50 border border-indigo-800 text-indigo-400 px-2 py-0.5 rounded-full text-xs">
                        Bot Activo
                      </span>
                    ) : (
                      <span className="bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full text-xs">
                        Sin Telegram
                      </span>
                    )}
                  </div>

                  <div className="mt-4">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase">Tratamientos autorizados</h4>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {prof.treatments.map((t) => (
                        <span key={t.id} className="bg-slate-950 text-slate-300 text-xs px-2.5 py-1 rounded-md">
                          {t.name}
                        </span>
                      ))}
                      {prof.treatments.length === 0 && (
                        <span className="text-xs text-slate-600">Ningún tratamiento asignado</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-800/50 pt-4">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase">Agenda semanal</h4>
                      <p className="text-xs text-slate-400 mt-1">{prof.schedules.length} días configurados</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase">Vacaciones/Feriados</h4>
                      <p className="text-xs text-slate-400 mt-1">{prof.holidays.length} fechas registradas</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <button
                    onClick={() => handleOpenSchedule(prof)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-xs py-2 rounded-lg font-medium transition"
                  >
                    Horarios
                  </button>
                  <button
                    onClick={() => handleOpenHoliday(prof)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-xs py-2 rounded-lg font-medium transition"
                  >
                    Vacaciones
                  </button>
                  <button
                    onClick={() => handleEdit(prof)}
                    className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-2 rounded-lg font-medium transition"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(prof.id)}
                    className="bg-slate-800 hover:bg-red-950/50 text-red-400 hover:text-red-300 text-xs px-3 py-2 rounded-lg font-medium transition"
                  >
                    Eliminar
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Professional Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6"
          >
            <h3 className="text-xl font-bold text-white">
              {editingId ? 'Editar Profesional' : 'Nuevo Profesional'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase">Nombre</label>
                  <input
                    type="text"
                    required
                    className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-500 text-sm"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase">Apellido</label>
                  <input
                    type="text"
                    required
                    className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-500 text-sm"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase">Especialidad</label>
                <input
                  type="text"
                  required
                  className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-500 text-sm"
                  value={specialty}
                  placeholder="Ej. Acupuntura y Auriculoterapia"
                  onChange={(e) => setSpecialty(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase">Telegram Chat ID (Opcional)</label>
                <input
                  type="text"
                  className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-500 text-sm"
                  value={telegramChatId}
                  placeholder="Ej. 987654321"
                  onChange={(e) => setTelegramChatId(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase mb-2">Tratamientos Autorizados</label>
                <div className="max-h-36 overflow-y-auto border border-slate-800 rounded-lg bg-slate-950 p-2 space-y-1">
                  {treatments.map((t) => (
                    <label key={t.id} className="flex items-center gap-2 px-2 py-1 hover:bg-slate-900 rounded cursor-pointer text-sm text-slate-300">
                      <input
                        type="checkbox"
                        checked={selectedTreatments.includes(t.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedTreatments([...selectedTreatments, t.id]);
                          } else {
                            setSelectedTreatments(selectedTreatments.filter(id => id !== t.id));
                          }
                        }}
                        className="rounded border-slate-800 text-teal-500 bg-transparent focus:ring-0"
                      />
                      {t.name}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 py-2 rounded-lg text-sm font-medium transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 py-2 rounded-lg text-sm font-medium text-white transition"
                >
                  Guardar
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Schedule Settings Modal */}
      {isScheduleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">Configurar Agenda Semanal</h3>
              <button 
                type="button" 
                onClick={handleAddScheduleItem}
                className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-lg text-teal-400 transition"
              >
                + Agregar Día
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-4">
              <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                {scheduleItems.map((item, index) => (
                  <div key={index} className="flex gap-2 items-center bg-slate-950 border border-slate-800 p-3 rounded-xl">
                    <select
                      className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white text-xs"
                      value={item.dayOfWeek}
                      onChange={(e) => handleScheduleChange(index, 'dayOfWeek', Number(e.target.value))}
                    >
                      {DAYS_OF_WEEK.map((d) => (
                        <option key={d.value} value={d.value}>{d.label}</option>
                      ))}
                    </select>

                    <input
                      type="text"
                      className="w-20 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white text-xs text-center"
                      value={item.startTime}
                      placeholder="09:00"
                      onChange={(e) => handleScheduleChange(index, 'startTime', e.target.value)}
                    />
                    <span className="text-slate-500 text-xs">a</span>
                    <input
                      type="text"
                      className="w-20 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white text-xs text-center"
                      value={item.endTime}
                      placeholder="18:00"
                      onChange={(e) => handleScheduleChange(index, 'endTime', e.target.value)}
                    />

                    <button
                      type="button"
                      onClick={() => handleRemoveScheduleItem(index)}
                      className="text-red-400 hover:text-red-300 text-xs px-2.5 py-1.5 rounded hover:bg-red-950/20 ml-auto transition"
                    >
                      Eliminar
                    </button>
                  </div>
                ))}

                {scheduleItems.length === 0 && (
                  <div className="text-center py-6 text-sm text-slate-500">
                    No hay horarios configurados. Este profesional aparecerá no disponible.
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsScheduleOpen(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 py-2 rounded-lg text-sm font-medium transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 py-2 rounded-lg text-sm font-medium text-white transition"
                >
                  Guardar Agenda
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Holiday / Vacation Modal */}
      {isHolidayOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6"
          >
            <h3 className="text-xl font-bold text-white">Gestionar Vacaciones / Feriados</h3>

            <form onSubmit={handleAddHoliday} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase">Fecha</label>
                <input
                  type="date"
                  required
                  className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-500 text-sm"
                  value={holidayDate}
                  onChange={(e) => setHolidayDate(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase">Motivo / Descripción</label>
                <input
                  type="text"
                  className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-500 text-sm"
                  value={holidayDesc}
                  placeholder="Ej. Vacaciones de verano o Feriado local"
                  onChange={(e) => setHolidayDesc(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 py-2 rounded-lg text-sm font-medium text-white transition"
              >
                Agregar Fecha
              </button>
            </form>

            {/* List of existing holidays for this professional */}
            <div className="border-t border-slate-800 pt-4">
              <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Fechas registradas</h4>
              <div className="max-h-32 overflow-y-auto space-y-2 pr-1">
                {professionals
                  .find((p) => p.id === holidayProfId)
                  ?.holidays.map((h) => (
                    <div key={h.id} className="flex justify-between items-center bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-xs">
                      <div>
                        <strong className="text-slate-300">{new Date(h.date).toLocaleDateString('es-ES')}</strong>
                        {h.description && <span className="text-slate-500 ml-2">- {h.description}</span>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteHoliday(holidayProfId!, h.id)}
                        className="text-red-400 hover:text-red-300 transition"
                      >
                        Eliminar
                      </button>
                    </div>
                  ))}
                {(!professionals.find((p) => p.id === holidayProfId)?.holidays ||
                  professionals.find((p) => p.id === holidayProfId)!.holidays.length === 0) && (
                  <div className="text-center py-4 text-xs text-slate-600">No hay fechas festivas o vacaciones registradas.</div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsHolidayOpen(false)}
                className="bg-slate-800 hover:bg-slate-700 px-5 py-2 rounded-lg text-sm font-medium transition"
              >
                Cerrar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
