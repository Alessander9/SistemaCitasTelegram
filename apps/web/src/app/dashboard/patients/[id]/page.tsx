'use client';

import React, { useEffect, useState, use } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface FileRecord {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  size: number;
}

interface ClinicalHistory {
  id: string;
  consultationReason: string;
  diagnosis: string;
  mainPain: string;
  evaScale: number;
  medicalBackground?: string;
  habits?: string;
  observedSigns?: string;
  initialEvaluation?: string;
  therapeuticGoals?: string;
  treatmentPlanDesc?: string;
  evolution?: string;
  observations?: string;
  createdAt: string;
  files?: FileRecord[];
}

interface Appointment {
  id: string;
  dateTime: string;
  duration: number;
  status: string;
  treatment: { name: string };
  professional: { firstName: string; lastName: string };
}

interface Patient {
  id: string;
  document: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthDate: string;
  sex: string;
  address?: string;
  contactPerson?: string;
  notes?: string;
  background?: string;
  allergies?: string;
  medications?: string;
  diseases?: string;
  contraindications?: string;
  history: ClinicalHistory[];
  files: FileRecord[];
  appointments: Appointment[];
}

export default function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const { accessToken } = useAuth();
  
  const [patient, setPatient] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New Consultation Form States
  const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);
  const [consultationReason, setConsultationReason] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [mainPain, setMainPain] = useState('');
  const [evaScale, setEvaScale] = useState(5);
  const [medicalBackground, setMedicalBackground] = useState('');
  const [habits, setHabits] = useState('');
  const [observedSigns, setObservedSigns] = useState('');
  const [initialEvaluation, setInitialEvaluation] = useState('');
  const [therapeuticGoals, setTherapeuticGoals] = useState('');
  const [treatmentPlanDesc, setTreatmentPlanDesc] = useState('');
  const [evolution, setEvolution] = useState('');
  const [observations, setObservations] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // File Upload states
  const [uploading, setUploading] = useState(false);

  const fetchPatientDetails = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`http://localhost:3001/patients/${id}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        setPatient(await res.json());
      } else {
        throw new Error('Error al cargar la ficha del paciente.');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken && id) {
      fetchPatientDetails();
    }
  }, [accessToken, id]);

  // Handle consultation submit
  const handleCreateConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const payload = {
      consultationReason,
      diagnosis,
      mainPain,
      evaScale,
      medicalBackground: medicalBackground || undefined,
      habits: habits || undefined,
      observedSigns: observedSigns || undefined,
      initialEvaluation: initialEvaluation || undefined,
      therapeuticGoals: therapeuticGoals || undefined,
      treatmentPlanDesc: treatmentPlanDesc || undefined,
      evolution: evolution || undefined,
      observations: observations || undefined,
    };

    try {
      const res = await fetch(`http://localhost:3001/patients/${id}/history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsConsultationModalOpen(false);
        resetConsultationForm();
        fetchPatientDetails();
      } else {
        const err = await res.json();
        throw new Error(err.message || 'Error al guardar la consulta');
      }
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`http://localhost:3001/files/upload?patientId=${id}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (res.ok) {
        fetchPatientDetails();
      } else {
        alert('Error al subir el archivo.');
      }
    } catch (err) {
      console.error(err);
      alert('Error en la carga.');
    } finally {
      setUploading(false);
    }
  };

  const resetConsultationForm = () => {
    setConsultationReason('');
    setDiagnosis('');
    setMainPain('');
    setEvaScale(5);
    setMedicalBackground('');
    setHabits('');
    setObservedSigns('');
    setInitialEvaluation('');
    setTherapeuticGoals('');
    setTreatmentPlanDesc('');
    setEvolution('');
    setObservations('');
    setFormError(null);
  };

  const getEvaColor = (scale: number) => {
    if (scale <= 3) return 'bg-emerald-500 text-emerald-950';
    if (scale <= 6) return 'bg-amber-500 text-amber-950';
    return 'bg-red-500 text-red-950';
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="bg-red-950/50 border border-red-800 p-6 rounded-xl text-red-400">
        {error || 'No se pudo encontrar la ficha del paciente.'}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Sidebar: Patient Profile & Health Background */}
      <div className="space-y-6">
        {/* Profile Card */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 font-bold text-2xl">
              {patient.firstName[0]}{patient.lastName[0]}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{patient.firstName} {patient.lastName}</h3>
              <p className="text-xs text-slate-500">DNI: {patient.document}</p>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-400 border-t border-slate-850 pt-4">
            <div className="flex justify-between">
              <span>F. Nacimiento:</span>
              <span className="text-white font-medium">{new Date(patient.birthDate).toLocaleDateString('es-ES')}</span>
            </div>
            <div className="flex justify-between">
              <span>Sexo:</span>
              <span className="text-white font-medium">{patient.sex === 'M' ? 'Masculino' : 'Femenino'}</span>
            </div>
            <div className="flex justify-between">
              <span>Celular:</span>
              <span className="text-white font-medium">{patient.phone}</span>
            </div>
            <div className="flex justify-between">
              <span>Email:</span>
              <span className="text-white font-medium">{patient.email}</span>
            </div>
            {patient.address && (
              <div className="flex justify-between">
                <span>Dirección:</span>
                <span className="text-white font-medium text-right">{patient.address}</span>
              </div>
            )}
            {patient.contactPerson && (
              <div className="flex justify-between">
                <span>Emergencia:</span>
                <span className="text-white font-medium text-right">{patient.contactPerson}</span>
              </div>
            )}
          </div>
        </div>

        {/* Health Background / Medical Warnings */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Alertas y Antecedentes</h4>
          
          {patient.allergies && (
            <div className="bg-red-950/40 border border-red-900/60 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-bold uppercase text-red-400 tracking-wider">⚠️ Alergias</span>
              <p className="text-xs text-red-200">{patient.allergies}</p>
            </div>
          )}

          {patient.contraindications && (
            <div className="bg-amber-950/40 border border-amber-900/60 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-bold uppercase text-amber-400 tracking-wider">⚡ Contraindicaciones</span>
              <p className="text-xs text-amber-200">{patient.contraindications}</p>
            </div>
          )}

          {patient.diseases && (
            <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">🩺 Patologías / Diagnósticos</span>
              <p className="text-xs text-slate-300">{patient.diseases}</p>
            </div>
          )}

          {patient.medications && (
            <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">💊 Medicación</span>
              <p className="text-xs text-slate-300">{patient.medications}</p>
            </div>
          )}

          {patient.background && (
            <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">📋 Antecedentes Médicos</span>
              <p className="text-xs text-slate-300">{patient.background}</p>
            </div>
          )}

          {!patient.allergies && !patient.contraindications && !patient.diseases && !patient.medications && !patient.background && (
            <div className="text-center py-6 text-slate-500 text-xs">
              No se han registrado antecedentes.
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area: History timeline & evolutions */}
      <div className="lg:col-span-2 space-y-6">
        {/* Actions panel */}
        <div className="flex justify-between items-center bg-slate-900 border border-slate-800 px-6 py-4 rounded-2xl">
          <h4 className="font-bold text-white text-base">Ficha de Evolución Médica</h4>
          <button
            onClick={() => setIsConsultationModalOpen(true)}
            className="bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition"
          >
            Registrar Consulta
          </button>
        </div>

        {/* Timeline */}
        <div className="space-y-6">
          {patient.history.map((record) => (
            <div key={record.id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
              <div className="flex justify-between items-start border-b border-slate-850 pb-3">
                <div>
                  <h5 className="font-bold text-white text-sm">Motivo: {record.consultationReason}</h5>
                  <span className="text-[10px] text-slate-500">{new Date(record.createdAt).toLocaleString('es-ES')}</span>
                </div>
                {/* EVA Scale Badge */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Dolor (EVA):</span>
                  <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${getEvaColor(record.evaScale)}`}>
                    {record.evaScale} / 10
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <div>
                    <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Diagnóstico:</span>
                    <p className="text-slate-200 font-semibold mt-0.5">{record.diagnosis}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Dolor Principal:</span>
                    <p className="text-slate-300 mt-0.5">{record.mainPain}</p>
                  </div>
                  {record.initialEvaluation && (
                    <div>
                      <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Evaluación Inicial / Pruebas:</span>
                      <p className="text-slate-300 mt-0.5">{record.initialEvaluation}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  {record.treatmentPlanDesc && (
                    <div>
                      <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Plan de Tratamiento:</span>
                      <p className="text-slate-300 mt-0.5">{record.treatmentPlanDesc}</p>
                    </div>
                  )}
                  {record.evolution && (
                    <div>
                      <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Evolución en sesión:</span>
                      <p className="text-emerald-400 mt-0.5">{record.evolution}</p>
                    </div>
                  )}
                  {record.observations && (
                    <div>
                      <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Observaciones / Indicaciones:</span>
                      <p className="text-slate-300 mt-0.5">{record.observations}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {patient.history.length === 0 && (
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl text-center text-slate-500 text-sm">
              No se han registrado consultas médicas en la historia clínica del paciente.
            </div>
          )}
        </div>

        {/* Gallery / Clinical Documents & Evolution Photos */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-white text-sm uppercase tracking-wider">Archivos y Fotos de Evolución</h4>
            <label className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-lg text-slate-200 transition cursor-pointer flex items-center gap-1 font-semibold">
              {uploading ? 'Cargando...' : 'Subir Archivo'}
              <input
                type="file"
                className="hidden"
                disabled={uploading}
                onChange={handleFileUpload}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {patient.files.map((file) => (
              <div key={file.id} className="bg-slate-950 border border-slate-850 p-3 rounded-xl flex flex-col justify-between space-y-2">
                <div className="truncate text-xs text-slate-200 font-medium" title={file.name}>
                  {file.name}
                </div>
                {file.mimeType.startsWith('image/') ? (
                  <a href={file.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg aspect-video border border-slate-800 bg-slate-900">
                    <img src={file.url} alt={file.name} className="object-cover h-full w-full hover:scale-105 transition" />
                  </a>
                ) : (
                  <div className="aspect-video flex items-center justify-center bg-slate-900 border border-slate-800 rounded-lg text-slate-600 font-mono text-[10px]">
                    DOCUMENTO
                  </div>
                )}
                <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1">
                  <span>{(file.size / 1024).toFixed(1)} KB</span>
                  <a href={file.url} target="_blank" rel="noreferrer" className="text-teal-400 hover:underline">
                    Ver
                  </a>
                </div>
              </div>
            ))}

            {patient.files.length === 0 && (
              <div className="col-span-full py-8 text-center text-slate-600 text-xs">
                No hay archivos ni fotos adjuntas en la ficha.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal - Registrar Consulta / Historia Clínica */}
      <AnimatePresence>
        {isConsultationModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6 flex flex-col max-h-[90vh]"
            >
              <div>
                <h3 className="text-xl font-bold text-white">Registrar Consulta Médica</h3>
                <p className="text-xs text-slate-400 mt-1">Registra la evaluación, diagnóstico y la evolución en la sesión</p>
              </div>

              {formError && (
                <div className="bg-red-950/50 border border-red-800 p-3 rounded-lg text-red-400 text-xs">
                  {formError}
                </div>
              )}

              <form onSubmit={handleCreateConsultation} className="flex-1 overflow-y-auto space-y-4 pr-1">
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase">Motivo de Consulta</label>
                  <input
                    type="text"
                    required
                    className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                    value={consultationReason}
                    onChange={(e) => setConsultationReason(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Diagnóstico Principal</label>
                    <input
                      type="text"
                      required
                      className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Dolor Principal (Ubicación)</label>
                    <input
                      type="text"
                      required
                      className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500"
                      value={mainPain}
                      onChange={(e) => setMainPain(e.target.value)}
                    />
                  </div>
                </div>

                {/* EVA Pain Scale Slider */}
                <div>
                  <div className="flex justify-between items-center text-[10px] font-medium text-slate-400 uppercase">
                    <span>Nivel de Dolor Escala EVA</span>
                    <span className={`px-2 py-0.5 rounded font-extrabold text-xs ${getEvaColor(evaScale)}`}>
                      {evaScale} / 10
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    className="mt-2 w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-teal-500"
                    value={evaScale}
                    onChange={(e) => setEvaScale(Number(e.target.value))}
                  />
                  <div className="flex justify-between text-[9px] text-slate-600 mt-1">
                    <span>0: Sin Dolor</span>
                    <span>5: Moderado</span>
                    <span>10: Dolor Insoportable</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase">Signos Observados (Lengua, Pulso, etc.)</label>
                  <textarea
                    className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-14"
                    value={observedSigns}
                    onChange={(e) => setObservedSigns(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase">Evaluación Inicial / Pruebas Físicas</label>
                  <textarea
                    className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-14"
                    value={initialEvaluation}
                    onChange={(e) => setInitialEvaluation(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Objetivos Terapéuticos</label>
                    <textarea
                      className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-16"
                      value={therapeuticGoals}
                      onChange={(e) => setTherapeuticGoals(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Plan de Tratamiento</label>
                    <textarea
                      className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-16"
                      value={treatmentPlanDesc}
                      onChange={(e) => setTreatmentPlanDesc(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase">Evolución en la sesión</label>
                  <textarea
                    className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-14 border-emerald-900/40 text-emerald-300 focus:border-emerald-600"
                    value={evolution}
                    onChange={(e) => setEvolution(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase">Observaciones y Recomendaciones</label>
                  <textarea
                    className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-14"
                    value={observations}
                    onChange={(e) => setObservations(e.target.value)}
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-850">
                  <button
                    type="button"
                    onClick={() => setIsConsultationModalOpen(false)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 py-2.5 rounded-lg text-xs font-semibold text-slate-300 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 py-2.5 rounded-lg text-xs font-semibold text-white transition"
                  >
                    Guardar Registro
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
