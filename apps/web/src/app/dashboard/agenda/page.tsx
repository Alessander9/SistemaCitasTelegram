'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { motion, AnimatePresence } from 'framer-motion';

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  document: string;
  phone: string;
}

interface Professional {
  id: string;
  firstName: string;
  lastName: string;
}

interface Treatment {
  id: string;
  name: string;
  duration: number;
}

interface Appointment {
  id: string;
  patientId: string;
  patient: Patient;
  professionalId: string;
  professional: Professional;
  treatmentId: string;
  treatment: Treatment;
  dateTime: string;
  duration: number;
  status: string;
}

export default function PrivateAgendaPage() {
  const { accessToken } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal Detail states
  const [selectedApp, setSelectedApp] = useState<Appointment | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const fetchAgendaData = async () => {
    setIsLoading(true);
    try {
      const [appRes, profRes, treatRes] = await Promise.all([
        fetch('http://localhost:3001/appointments', { headers: { Authorization: `Bearer ${accessToken}` } }),
        fetch('http://localhost:3001/professionals', { headers: { Authorization: `Bearer ${accessToken}` } }),
        fetch('http://localhost:3001/treatments', { headers: { Authorization: `Bearer ${accessToken}` } }),
      ]);

      if (appRes.ok && profRes.ok && treatRes.ok) {
        setAppointments(await appRes.json());
        setProfessionals(await profRes.json());
        setTreatments(await treatRes.json());
      } else {
        throw new Error('Error al cargar datos de la agenda');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchAgendaData();
    }
  }, [accessToken]);

  // Convert appointments into FullCalendar events format
  const getCalendarEvents = () => {
    return appointments
      .filter((app) => app.status !== 'CANCELADO')
      .map((app) => {
        const start = new Date(app.dateTime);
        const end = new Date(start.getTime() + app.duration * 60 * 1000);
        return {
          id: app.id,
          title: `${app.patient.firstName} ${app.patient.lastName} - ${app.treatment.name}`,
          start: start.toISOString(),
          end: end.toISOString(),
          backgroundColor: app.status === 'CONFIRMADO' ? '#10b981' : '#3b82f6',
          borderColor: 'transparent',
          extendedProps: { appointment: app },
        };
      });
  };

  // Drag & Drop callback for rescheduling
  const handleEventDrop = async (info: any) => {
    const { id } = info.event;
    const newStart = info.event.start.toISOString();

    try {
      const res = await fetch(`http://localhost:3001/appointments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ dateTime: newStart }),
      });

      if (!res.ok) {
        const err = await res.json();
        info.revert();
        throw new Error(err.message || 'Error al reprogramar cita');
      }

      fetchAgendaData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleEventClick = (info: any) => {
    setSelectedApp(info.event.extendedProps.appointment);
    setIsDetailOpen(true);
  };

  const handleCancelAppointment = async (id: string) => {
    if (!confirm('¿Estás seguro de cancelar esta cita?')) return;
    try {
      const res = await fetch(`http://localhost:3001/appointments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        setIsDetailOpen(false);
        fetchAgendaData();
      } else {
        throw new Error('Error al cancelar la cita');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white">Agenda General</h2>
        <p className="text-slate-400 text-sm">Visualiza las citas programadas y arrastra bloques para reprogramar horarios en tiempo real</p>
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
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="timeGridWeek"
            locale="es"
            slotMinTime="08:00:00"
            slotMaxTime="21:00:00"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            events={getCalendarEvents()}
            editable={true}
            selectable={true}
            eventDrop={handleEventDrop}
            eventClick={handleEventClick}
            height="auto"
          />
        </div>
      )}

      {/* Appointment Detail Modal */}
      {isDetailOpen && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6"
          >
            <div>
              <h3 className="text-xl font-bold text-white">Detalle de la Cita</h3>
              <p className="text-xs text-slate-500 mt-1">ID: {selectedApp.id}</p>
            </div>

            <div className="space-y-4 border-t border-b border-slate-850 py-4 text-sm">
              <div className="grid grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium">Paciente:</span>
                <span className="col-span-2 text-white font-bold">{selectedApp.patient.firstName} {selectedApp.patient.lastName}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium">Documento:</span>
                <span className="col-span-2 text-slate-300">{selectedApp.patient.document}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium">Celular:</span>
                <span className="col-span-2 text-slate-300">{selectedApp.patient.phone}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium">Tratamiento:</span>
                <span className="col-span-2 text-teal-400 font-bold">{selectedApp.treatment.name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium">Terapeuta:</span>
                <span className="col-span-2 text-emerald-400">{selectedApp.professional.firstName} {selectedApp.professional.lastName}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium">Fecha y Hora:</span>
                <span className="col-span-2 text-white font-bold">{new Date(selectedApp.dateTime).toLocaleString('es-ES')}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium">Estado:</span>
                <span className="col-span-2 text-indigo-400 font-semibold">{selectedApp.status}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 py-2 rounded-lg text-xs font-semibold transition"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => handleCancelAppointment(selectedApp.id)}
                className="flex-1 bg-red-950/40 hover:bg-red-900 border border-red-800/60 hover:border-red-600 text-red-400 hover:text-red-200 py-2 rounded-lg text-xs font-semibold transition"
              >
                Cancelar Cita
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
