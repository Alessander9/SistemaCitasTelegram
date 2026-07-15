'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

interface Patient {
  id: string;
  document: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  contactPerson?: string;
  allergies?: string;
  contraindications?: string;
}

export default function PatientsPage() {
  const { accessToken } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal registration states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'background'>('general');
  const [documentVal, setDocumentVal] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState('M');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [background, setBackground] = useState('');
  const [allergies, setAllergies] = useState('');
  const [medications, setMedications] = useState('');
  const [diseases, setDiseases] = useState('');
  const [contraindications, setContraindications] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const fetchPatients = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:3001/patients', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        setPatients(await res.json());
      } else {
        throw new Error('Error al cargar la lista de pacientes.');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchPatients();
    }
  }, [accessToken]);

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const payload = {
      document: documentVal,
      firstName,
      lastName,
      birthDate: new Date(birthDate).toISOString(),
      sex,
      phone,
      email,
      address: address || undefined,
      contactPerson: contactPerson || undefined,
      background: background || undefined,
      allergies: allergies || undefined,
      medications: medications || undefined,
      diseases: diseases || undefined,
      contraindications: contraindications || undefined,
    };

    try {
      const res = await fetch('http://localhost:3001/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsModalOpen(false);
        resetForm();
        fetchPatients();
      } else {
        const err = await res.json();
        throw new Error(err.message || 'Error al registrar paciente');
      }
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const resetForm = () => {
    setDocumentVal('');
    setFirstName('');
    setLastName('');
    setBirthDate('');
    setSex('M');
    setPhone('');
    setEmail('');
    setAddress('');
    setContactPerson('');
    setBackground('');
    setAllergies('');
    setMedications('');
    setDiseases('');
    setContraindications('');
    setActiveTab('general');
    setFormError(null);
  };

  const filteredPatients = patients.filter((p) => {
    const term = search.toLowerCase();
    return (
      p.firstName.toLowerCase().includes(term) ||
      p.lastName.toLowerCase().includes(term) ||
      p.document.toLowerCase().includes(term) ||
      p.email.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-white">Pacientes</h2>
          <p className="text-slate-400 text-sm">Gestiona la base de datos de pacientes y accede a sus fichas clínicas</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition"
        >
          Registrar Paciente
        </button>
      </div>

      {error && (
        <div className="bg-red-950/50 border border-red-800 p-4 rounded-xl text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <input
          type="text"
          placeholder="Buscar paciente por nombre, DNI o correo..."
          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table List */}
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/50 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <th className="px-6 py-4">Paciente</th>
                <th className="px-6 py-4">DNI / Documento</th>
                <th className="px-6 py-4">Contacto</th>
                <th className="px-6 py-4">Alertas Clínicas</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {filteredPatients.map((p) => (
                <tr key={p.id} className="hover:bg-slate-950/20 transition-colors">
                  <td className="px-6 py-4 font-semibold text-white">
                    {p.lastName}, {p.firstName}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">{p.document}</td>
                  <td className="px-6 py-4 space-y-0.5 text-xs text-slate-400">
                    <div>{p.phone}</div>
                    <div className="text-[10px] text-slate-500">{p.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {p.allergies && (
                        <span className="bg-red-500/10 text-red-400 text-[10px] font-semibold px-2 py-0.5 rounded border border-red-500/20">
                          Alergias
                        </span>
                      )}
                      {p.contraindications && (
                        <span className="bg-amber-500/10 text-amber-400 text-[10px] font-semibold px-2 py-0.5 rounded border border-amber-500/20">
                          Contraindicaciones
                        </span>
                      )}
                      {!p.allergies && !p.contraindications && (
                        <span className="text-slate-600 text-xs">Ninguna</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/dashboard/patients/${p.id}`}
                      className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-md font-medium text-slate-200 transition"
                    >
                      Ver Ficha
                    </Link>
                  </td>
                </tr>
              ))}

              {filteredPatients.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-500 text-sm">
                    No se encontraron pacientes registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal - Registrar Paciente */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6 flex flex-col max-h-[90vh]"
            >
              <div>
                <h3 className="text-xl font-bold text-white">Registrar Paciente</h3>
                <p className="text-xs text-slate-400 mt-1">Crea el perfil del paciente con sus antecedentes de salud</p>
              </div>

              {formError && (
                <div className="bg-red-950/50 border border-red-800 p-3 rounded-lg text-red-400 text-xs">
                  {formError}
                </div>
              )}

              {/* Tabs */}
              <div className="flex border-b border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveTab('general')}
                  className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition ${
                    activeTab === 'general' ? 'border-teal-500 text-teal-400' : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  Información General
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('background')}
                  className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition ${
                    activeTab === 'background' ? 'border-teal-500 text-teal-400' : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  Antecedentes y Alertas
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleCreatePatient} className="flex-1 overflow-y-auto space-y-4 pr-1">
                {activeTab === 'general' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase">Nombre</label>
                        <input
                          type="text"
                          required
                          className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase">Apellido</label>
                        <input
                          type="text"
                          required
                          className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase">DNI / Documento</label>
                        <input
                          type="text"
                          required
                          className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                          value={documentVal}
                          onChange={(e) => setDocumentVal(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase">Celular</label>
                        <input
                          type="text"
                          required
                          className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase">F. Nacimiento</label>
                        <input
                          type="date"
                          required
                          className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                          value={birthDate}
                          onChange={(e) => setBirthDate(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-slate-400 uppercase">Sexo</label>
                        <select
                          className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                          value={sex}
                          onChange={(e) => setSex(e.target.value)}
                        >
                          <option value="M">Masculino</option>
                          <option value="F">Femenino</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase">Correo electrónico</label>
                      <input
                        type="email"
                        required
                        className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase">Dirección</label>
                      <input
                        type="text"
                        className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase">Contacto de Emergencia</label>
                      <input
                        type="text"
                        placeholder="Nombre y Celular"
                        className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'background' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase">Antecedentes Médicos</label>
                      <textarea
                        placeholder="Cirugías previas, condiciones crónicas, etc."
                        className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-16"
                        value={background}
                        onChange={(e) => setBackground(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase">Alergias Conocidas</label>
                      <textarea
                        placeholder="Alergia a la moxa, metales (agujas), aceites corporales, medicamentos..."
                        className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-16 border-red-900/40 text-red-300 focus:border-red-600"
                        value={allergies}
                        onChange={(e) => setAllergies(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase">Medicamentos Actuales</label>
                      <textarea
                        placeholder="Fármacos que consume regularmente"
                        className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-16"
                        value={medications}
                        onChange={(e) => setMedications(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase">Patologías o Enfermedades</label>
                      <textarea
                        placeholder="Hipertensión, diabetes, marcapasos, cáncer, embarazo..."
                        className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-16"
                        value={diseases}
                        onChange={(e) => setDiseases(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase">Contraindicaciones Clínicas</label>
                      <textarea
                        placeholder="Restricciones específicas para tratamientos alternativos"
                        className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-16 border-amber-900/40 text-amber-300 focus:border-amber-600"
                        value={contraindications}
                        onChange={(e) => setContraindications(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 py-2.5 rounded-lg text-xs font-semibold text-slate-300 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 py-2.5 rounded-lg text-xs font-semibold text-white transition"
                  >
                    Registrar Paciente
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
