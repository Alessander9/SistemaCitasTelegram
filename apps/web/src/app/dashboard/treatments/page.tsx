'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface Treatment {
  id: string;
  name: string;
  description?: string;
  duration: number;
  price: number;
  color: string;
  recommendedSessions: number;
  isActive: boolean;
}

export default function TreatmentsPage() {
  const { accessToken } = useAuth();
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(60);
  const [price, setPrice] = useState(50);
  const [color, setColor] = useState('#3b82f6');
  const [recommendedSessions, setRecommendedSessions] = useState(1);

  const fetchTreatments = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:3001/treatments', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTreatments(data);
      } else {
        throw new Error('Error al cargar tratamientos');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchTreatments();
    }
  }, [accessToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload = {
      name,
      description: description || undefined,
      duration: Number(duration),
      price: Number(price),
      color,
      recommendedSessions: Number(recommendedSessions),
    };

    try {
      const url = editingId 
        ? `http://localhost:3001/treatments/${editingId}`
        : 'http://localhost:3001/treatments';
      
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
        throw new Error(errData.message || 'Error al guardar tratamiento');
      }

      setIsFormOpen(false);
      resetForm();
      fetchTreatments();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEdit = (treatment: Treatment) => {
    setEditingId(treatment.id);
    setName(treatment.name);
    setDescription(treatment.description || '');
    setDuration(treatment.duration);
    setPrice(Number(treatment.price));
    setColor(treatment.color);
    setRecommendedSessions(treatment.recommendedSessions);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este tratamiento?')) return;
    try {
      const res = await fetch(`http://localhost:3001/treatments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        fetchTreatments();
      } else {
        throw new Error('No se pudo eliminar el tratamiento');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setDuration(60);
    setPrice(50);
    setColor('#3b82f6');
    setRecommendedSessions(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-white">Catálogo de Tratamientos</h2>
          <p className="text-slate-400 text-sm">Administra los servicios de medicina integrativa ofrecidos en la clínica</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsFormOpen(true);
          }}
          className="bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 px-4 py-2 rounded-lg font-medium text-sm transition"
        >
          Nuevo Tratamiento
        </button>
      </div>

      {error && (
        <div className="bg-red-950/50 border border-red-800 p-4 rounded-xl text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Grid of Treatments */}
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <AnimatePresence>
            {treatments.map((treatment) => (
              <motion.div
                key={treatment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between hover:border-slate-700 transition"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span 
                      className="px-2.5 py-0.5 rounded-full text-xs font-semibold text-white"
                      style={{ backgroundColor: treatment.color }}
                    >
                      {treatment.duration} min
                    </span>
                    <span className="text-emerald-400 font-bold text-lg">${Number(treatment.price).toFixed(2)}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-white">{treatment.name}</h3>
                  <p className="mt-2 text-sm text-slate-400 line-clamp-2">{treatment.description || 'Sin descripción.'}</p>
                  
                  <div className="mt-4 text-xs text-slate-500">
                    Sesiones recomendadas: <strong>{treatment.recommendedSessions}</strong>
                  </div>
                </div>

                <div className="mt-6 flex gap-2">
                  <button
                    onClick={() => handleEdit(treatment)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-xs py-2 rounded-lg font-medium transition"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(treatment.id)}
                    className="bg-slate-800 hover:bg-red-900/50 text-red-400 hover:text-red-300 text-xs px-3 py-2 rounded-lg font-medium transition"
                  >
                    Eliminar
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Slide-over or Modal Form */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6"
          >
            <h3 className="text-xl font-bold text-white">
              {editingId ? 'Editar Tratamiento' : 'Nuevo Tratamiento'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase">Nombre</label>
                <input
                  type="text"
                  required
                  className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-500 text-sm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase">Descripción</label>
                <textarea
                  className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-500 text-sm h-20"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase">Duración (min)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-500 text-sm"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase">Precio ($)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    step="any"
                    className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-500 text-sm"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase">Color Calendario</label>
                  <div className="mt-1 flex gap-2 items-center">
                    <input
                      type="color"
                      className="w-10 h-8 rounded border border-slate-800 bg-transparent cursor-pointer"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                    />
                    <input
                      type="text"
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-white text-xs"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase">Sesiones Rec.</label>
                  <input
                    type="number"
                    required
                    min={1}
                    className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-500 text-sm"
                    value={recommendedSessions}
                    onChange={(e) => setRecommendedSessions(Number(e.target.value))}
                  />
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
    </div>
  );
}
