'use client';

import React, { useEffect, useState, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { motion, AnimatePresence } from 'framer-motion';

// Register GSAP Plugin in client side
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface Clinic {
  id: string;
  name: string;
}

interface Treatment {
  id: string;
  name: string;
  duration: number;
  price: number;
  color: string;
  description?: string;
}

interface Professional {
  id: string;
  firstName: string;
  lastName: string;
  specialty: string;
}

interface TimeSlot {
  time: string;
  dateTime: string;
  available: boolean;
}

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const horizontalSectionRef = useRef<HTMLDivElement>(null);
  const horizontalTrackRef = useRef<HTMLDivElement>(null);
  const calendarSectionRef = useRef<HTMLDivElement>(null);

  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [selectedClinic, setSelectedClinic] = useState<string>('');
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [selectedTreatment, setSelectedTreatment] = useState<string>('');
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [selectedProfessional, setSelectedProfessional] = useState<string>('');
  
  // Calendar states
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  // Booking Form Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [document, setDocument] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState('M');
  const [notes, setNotes] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // OTP Autocomplete states
  const [isPatientExistCheck, setIsPatientExistCheck] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);

  // Fetch initial clinics
  useEffect(() => {
    fetch('http://localhost:3001/appointments/public/clinics')
      .then((res) => res.json())
      .then((data) => {
        setClinics(data);
        if (data.length > 0) {
          setSelectedClinic(data[0].id);
        }
      });
  }, []);

  // Fetch treatments and professionals when clinic is selected
  useEffect(() => {
    if (selectedClinic) {
      // Treatments
      fetch(`http://localhost:3001/appointments/public/treatments?clinicId=${selectedClinic}`)
        .then((res) => res.json())
        .then((data) => {
          setTreatments(data);
          if (data.length > 0) setSelectedTreatment(data[0].id);
        });

      // Professionals
      fetch(`http://localhost:3001/appointments/public/professionals?clinicId=${selectedClinic}`)
        .then((res) => res.json())
        .then((data) => {
          setProfessionals(data);
          if (data.length > 0) setSelectedProfessional(data[0].id);
        });
    }
  }, [selectedClinic]);

  // Load slots when selection changes
  const loadSlots = async (dateStr: string) => {
    if (!selectedClinic || !selectedProfessional || !selectedTreatment || !dateStr) return;
    setIsLoadingSlots(true);
    setAvailableSlots([]);
    try {
      const res = await fetch(
        `http://localhost:3001/appointments/public/availability?clinicId=${selectedClinic}&professionalId=${selectedProfessional}&date=${dateStr}&treatmentId=${selectedTreatment}`
      );
      if (res.ok) {
        const data = await res.json();
        setAvailableSlots(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingSlots(false);
    }
  };

  useEffect(() => {
    if (selectedDate) {
      loadSlots(selectedDate);
    }
  }, [selectedDate, selectedProfessional, selectedTreatment]);

  // GSAP Animations (ScrollTrigger and Context cleanup)
  useEffect(() => {
    // Only run if components and list items are loaded
    if (treatments.length === 0 || professionals.length === 0) return;

    const ctx = gsap.context(() => {
      // 1. Hero Reveal Parallax
      gsap.fromTo(
        '.gsap-hero-title',
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1.2, ease: 'power4.out' }
      );
      gsap.fromTo(
        '.gsap-hero-subtitle',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, delay: 0.3, ease: 'power3.out' }
      );
      gsap.fromTo(
        '.gsap-hero-btn',
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.8, delay: 0.5, ease: 'back.out(1.7)' }
      );

      // 2. Parallax background circles
      gsap.to('.gsap-bg-circle-1', {
        yPercent: -30,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // 3. Treatments cards reveal
      gsap.fromTo(
        '.gsap-treatment-card',
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.gsap-treatments-grid',
            start: 'top 80%',
          },
        }
      );

      // 4. Pinned Horizontal Scroll for Professional Staff
      if (horizontalSectionRef.current && horizontalTrackRef.current) {
        const cardsCount = professionals.length;
        const cardWidth = 320; // width + gap
        const totalScrollWidth = cardsCount * cardWidth - window.innerWidth + 120;

        if (totalScrollWidth > 0) {
          gsap.to(horizontalTrackRef.current, {
            x: -totalScrollWidth,
            ease: 'none',
            scrollTrigger: {
              trigger: horizontalSectionRef.current,
              start: 'top top',
              end: `+=${totalScrollWidth + 300}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
            },
          });
        }
      }

      // 5. Interactive Guide timeline reveals
      gsap.fromTo(
        '.gsap-step-item',
        { opacity: 0, x: -30 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          stagger: 0.3,
          scrollTrigger: {
            trigger: '.gsap-guide-timeline',
            start: 'top 75%',
          },
        }
      );
    }, containerRef);

    return () => ctx.revert(); // clean up GSAP ScrollTriggers when unmounting!
  }, [treatments, professionals]);

  // Handle slot click
  const handleSlotClick = (slot: TimeSlot) => {
    if (!slot.available) return;
    setSelectedSlot(slot);
    setFormError(null);
    setIsSuccess(false);
    setIsModalOpen(true);
  };

  // OTP send code
  const handleSendOtp = async () => {
    setFormError(null);
    setOtpMessage(null);
    if (!email || !document) {
      setFormError('Por favor ingresa correo y documento para verificar.');
      return;
    }
    try {
      const res = await fetch(`http://localhost:3001/appointments/public/otp/send?clinicId=${selectedClinic}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, document }),
      });
      if (res.ok) {
        setOtpSent(true);
        setOtpMessage('Código OTP simulado enviado al correo (ver logs del backend).');
      } else {
        const err = await res.json();
        throw new Error(err.message || 'El paciente no existe en el sistema.');
      }
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  // OTP verify code
  const handleVerifyOtp = async () => {
    setFormError(null);
    setOtpMessage(null);
    try {
      const res = await fetch('http://localhost:3001/appointments/public/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: otpCode }),
      });
      if (res.ok) {
        const patient = await res.json();
        setFirstName(patient.firstName);
        setLastName(patient.lastName);
        setPhone(patient.phone);
        setBirthDate(new Date(patient.birthDate).toISOString().split('T')[0]);
        setSex(patient.sex);
        setIsVerifyingOtp(false);
        setOtpSent(false);
        setOtpMessage('¡Datos autocompletados correctamente!');
      } else {
        throw new Error('Código OTP inválido.');
      }
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  // Submit Booking
  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedSlot) return;

    const payload = {
      professionalId: selectedProfessional,
      treatmentId: selectedTreatment,
      dateTime: selectedSlot.dateTime,
      patientDetails: {
        document,
        firstName,
        lastName,
        phone,
        email,
        birthDate: new Date(birthDate).toISOString(),
        sex,
        notes: notes || undefined,
      },
    };

    try {
      const res = await fetch(`http://localhost:3001/appointments/public/book?clinicId=${selectedClinic}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsSuccess(true);
        loadSlots(selectedDate);
        setTimeout(() => {
          setIsModalOpen(false);
          resetBookingForm();
        }, 3000);
      } else {
        const err = await res.json();
        throw new Error(err.message || 'Error al procesar reserva');
      }
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const resetBookingForm = () => {
    setSelectedSlot(null);
    setDocument('');
    setFirstName('');
    setLastName('');
    setPhone('');
    setEmail('');
    setBirthDate('');
    setSex('M');
    setNotes('');
    setIsPatientExistCheck(false);
    setIsVerifyingOtp(false);
    setOtpCode('');
    setOtpSent(false);
    setOtpMessage(null);
    setFormError(null);
  };

  const scrollToCalendar = () => {
    calendarSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans overflow-x-hidden relative">
      {/* Background Parallax elements */}
      <div className="gsap-bg-circle-1 absolute top-10 left-[-100px] w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-[800px] right-[-100px] w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Premium Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex items-center justify-between w-full">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-emerald-500">
            IntegraClinic
          </h1>
          <nav className="flex items-center gap-6">
            <button 
              onClick={scrollToCalendar}
              className="text-sm text-slate-350 hover:text-white transition font-medium"
            >
              Reservar Cita
            </button>
            <a 
              href="/login" 
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs px-4 py-2 rounded-lg font-semibold transition"
            >
              Portal Staff
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-32 text-center max-w-4xl mx-auto space-y-8 flex flex-col items-center justify-center min-h-[80vh] relative z-10">
        <span className="gsap-hero-subtitle px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/20 uppercase tracking-widest">
          Medicina Integrativa y Terapias Complementarias
        </span>
        <h2 className="gsap-hero-title text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-none">
          Tu bienestar total <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-emerald-500">
            en un solo lugar
          </span>
        </h2>
        <p className="gsap-hero-subtitle text-lg text-slate-400 max-w-2xl">
          Agenda tratamientos de Acupuntura, Auriculoterapia, Reflexología y masajes terapéuticos de manera rápida, segura y 100% en línea.
        </p>
        <button
          onClick={scrollToCalendar}
          className="gsap-hero-btn bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20"
        >
          Reserva en Línea Ahora
        </button>
      </section>

      {/* Treatments Section */}
      <section className="px-6 py-24 max-w-6xl mx-auto w-full space-y-16 relative z-10">
        <div className="text-center space-y-2">
          <h3 className="text-3xl md:text-4xl font-extrabold text-white">Nuestras Especialidades</h3>
          <p className="text-slate-400 text-sm max-w-md mx-auto">Terapias diseñadas para aliviar el dolor, reducir el estrés y restaurar la armonía corporal</p>
        </div>

        <div className="gsap-treatments-grid grid grid-cols-1 md:grid-cols-3 gap-8">
          {treatments.map((t) => (
            <div
              key={t.id}
              className="gsap-treatment-card bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-slate-700 transition flex flex-col justify-between h-64 relative group overflow-hidden"
            >
              <div 
                className="absolute top-0 left-0 w-1 h-full"
                style={{ backgroundColor: t.color || '#0d9488' }}
              />
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-white group-hover:text-teal-400 transition">{t.name}</h4>
                <p className="text-xs text-slate-400 leading-relaxed truncate-3-lines">
                  {t.description || 'Tratamiento integrativo especializado para balance de energía y salud corporal.'}
                </p>
              </div>
              <div className="flex justify-between items-center border-t border-slate-850 pt-4 text-xs font-semibold">
                <span className="text-slate-500">⏱ {t.duration} min</span>
                <span className="text-teal-400 text-sm">${t.price}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pinned Horizontal Scroll Section: Professional Staff */}
      {professionals.length > 0 && (
        <section ref={horizontalSectionRef} className="bg-slate-900/40 border-t border-b border-slate-900 py-24 flex flex-col justify-center h-screen overflow-hidden relative">
          <div className="px-12 max-w-7xl mx-auto w-full mb-10">
            <h3 className="text-3xl md:text-4xl font-extrabold text-white">Nuestros Terapeutas</h3>
            <p className="text-slate-400 text-sm mt-1">Conoce a los profesionales a cargo de tus terapias integrativas</p>
          </div>

          <div className="flex px-12 max-w-7xl mx-auto w-full relative">
            {/* The horizontal track moving left on vertical scroll */}
            <div ref={horizontalTrackRef} className="flex gap-8 pr-20">
              {professionals.map((p) => (
                <div
                  key={p.id}
                  className="w-72 bg-slate-900 border border-slate-800 p-8 rounded-2xl flex flex-col justify-between h-[360px] relative overflow-hidden group shrink-0"
                >
                  <div className="absolute top-0 right-0 h-32 w-32 bg-teal-500/5 rounded-full blur-2xl group-hover:bg-teal-500/10 transition" />
                  <div className="space-y-4">
                    <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-500 flex items-center justify-center text-white text-xl font-bold">
                      {p.firstName[0]}{p.lastName[0]}
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white">{p.firstName} {p.lastName}</h4>
                      <p className="text-xs text-teal-400 font-semibold mt-0.5">{p.specialty}</p>
                    </div>
                  </div>
                  <div className="border-t border-slate-850 pt-4 space-y-2">
                    <div className="text-[10px] text-slate-500 font-bold uppercase">Áreas de atención:</div>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-slate-950 text-[10px] px-2 py-0.5 rounded text-slate-400">Medicina Integrativa</span>
                      <span className="bg-slate-950 text-[10px] px-2 py-0.5 rounded text-slate-400">Salud Integral</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Guide steps */}
      <section className="px-6 py-24 max-w-4xl mx-auto w-full space-y-16 relative z-10">
        <div className="text-center space-y-2">
          <h3 className="text-3xl font-extrabold text-white">¿Cómo agendar tu turno?</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">Reserva tu cita en tres simples pasos sin complicaciones</p>
        </div>

        <div className="gsap-guide-timeline relative pl-8 border-l-2 border-slate-900 space-y-12 max-w-lg mx-auto">
          {/* Step 1 */}
          <div className="gsap-step-item relative space-y-2">
            <div className="absolute left-[-41px] top-0 h-6 w-6 rounded-full bg-teal-500 border-4 border-slate-950 flex items-center justify-center text-white text-[9px] font-bold" />
            <h4 className="font-bold text-white text-sm">1. Elige Servicio y Terapeuta</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Selecciona la terapia y profesional médico de tu preferencia en nuestro selector de reservas.</p>
          </div>

          {/* Step 2 */}
          <div className="gsap-step-item relative space-y-2">
            <div className="absolute left-[-41px] top-0 h-6 w-6 rounded-full bg-teal-500 border-4 border-slate-950 flex items-center justify-center text-white text-[9px] font-bold" />
            <h4 className="font-bold text-white text-sm">2. Selecciona Fecha y Bloque</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Haz clic en el calendario mensual para visualizar las horas de disponibilidad en tiempo real e ingresa tu información.</p>
          </div>

          {/* Step 3 */}
          <div className="gsap-step-item relative space-y-2">
            <div className="absolute left-[-41px] top-0 h-6 w-6 rounded-full bg-teal-500 border-4 border-slate-950 flex items-center justify-center text-white text-[9px] font-bold" />
            <h4 className="font-bold text-white text-sm">3. Confirmación Instantánea</h4>
            <p className="text-xs text-slate-400 leading-relaxed">¡Eso es todo! Tu cita queda agendada e inmediatamente se encolan las alertas de confirmación a los terapeutas.</p>
          </div>
        </div>
      </section>

      {/* Booking and Calendar Area */}
      <section ref={calendarSectionRef} className="px-6 py-24 max-w-6xl mx-auto w-full space-y-12 relative z-10">
        <div className="text-center space-y-2">
          <h3 className="text-3xl md:text-4xl font-extrabold text-white">Reserva tu Turno</h3>
          <p className="text-slate-400 text-sm">Selecciona tu terapia y consulta horarios disponibles en tiempo real</p>
        </div>

        {/* Configuration selectors */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Clínica</label>
            <select
              className="mt-2 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-teal-500"
              value={selectedClinic}
              onChange={(e) => setSelectedClinic(e.target.value)}
            >
              {clinics.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Tratamiento / Servicio</label>
            <select
              className="mt-2 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-teal-500"
              value={selectedTreatment}
              onChange={(e) => setSelectedTreatment(e.target.value)}
            >
              {treatments.map((t) => (
                <option key={t.id} value={t.id}>{t.name} ({t.duration} min - ${t.price})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Terapeuta / Profesional</label>
            <select
              className="mt-2 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-teal-500"
              value={selectedProfessional}
              onChange={(e) => setSelectedProfessional(e.target.value)}
            >
              {professionals.map((p) => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.specialty})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Calendar Interaction */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Day Selector (FullCalendar) */}
          <div className="md:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl overflow-hidden">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              locale="es"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: '',
              }}
              dateClick={(info) => setSelectedDate(info.dateStr)}
              selectable={true}
              height="auto"
            />
          </div>

          {/* Time Slots Area */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col">
            <h4 className="text-lg font-bold text-white mb-4">
              {selectedDate ? `Horarios para el ${new Date(selectedDate).toLocaleDateString('es-ES')}` : 'Selecciona una fecha'}
            </h4>

            {isLoadingSlots ? (
              <div className="flex-1 flex justify-center items-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[350px]">
                {availableSlots.map((slot, index) => (
                  <button
                    key={index}
                    disabled={!slot.available}
                    onClick={() => handleSlotClick(slot)}
                    className={`w-full py-3 px-4 rounded-xl text-sm font-semibold transition border flex justify-between items-center ${
                      slot.available
                        ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-400 hover:bg-emerald-950/40 hover:border-emerald-600'
                        : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    <span>{slot.time} hs</span>
                    <span className="text-xs uppercase">{slot.available ? 'Disponible' : 'Ocupado'}</span>
                  </button>
                ))}

                {selectedDate && availableSlots.length === 0 && (
                  <div className="text-center py-12 text-slate-500 text-sm">
                    No hay disponibilidad para el terapeuta seleccionado en este día.
                  </div>
                )}

                {!selectedDate && (
                  <div className="text-center py-12 text-slate-500 text-sm">
                    Haz clic en un día del calendario para ver la disponibilidad.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-500 px-6">
        <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row items-center justify-between gap-4">
          <span>&copy; {new Date().getFullYear()} IntegraClinic S.A.C. Todos los derechos reservados.</span>
          <span>Desarrollado para la gestión clínica multi-tenant interactiva.</span>
        </div>
      </footer>

      {/* Booking Form Modal */}
      {isModalOpen && selectedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6"
          >
            {isSuccess ? (
              <div className="text-center py-8 space-y-4">
                <div className="text-5xl text-emerald-400">✓</div>
                <h3 className="text-2xl font-bold text-white">¡Reserva Completada!</h3>
                <p className="text-slate-400 text-sm">Tu cita para el {new Date(selectedSlot.dateTime).toLocaleString('es-ES')} ha sido agendada con éxito.</p>
              </div>
            ) : (
              <>
                <div>
                  <h3 className="text-xl font-bold text-white">Confirmar tu Reserva</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Cita el {new Date(selectedSlot.dateTime).toLocaleString('es-ES')} ({treatments.find(t => t.id === selectedTreatment)?.name})
                  </p>
                </div>

                {formError && (
                  <div className="bg-red-950/50 border border-red-800 p-3 rounded-lg text-red-400 text-xs">
                    {formError}
                  </div>
                )}

                {otpMessage && (
                  <div className="bg-teal-950/50 border border-teal-800 p-3 rounded-lg text-teal-400 text-xs">
                    {otpMessage}
                  </div>
                )}

                {/* Validation OTP Trigger Option */}
                {!isVerifyingOtp && (
                  <div className="flex items-center gap-2 mb-4 bg-slate-950 border border-slate-800 p-3 rounded-xl">
                    <input
                      type="checkbox"
                      id="existCheck"
                      checked={isPatientExistCheck}
                      onChange={(e) => setIsPatientExistCheck(e.target.checked)}
                      className="rounded border-slate-800 text-teal-500 bg-transparent focus:ring-0"
                    />
                    <label htmlFor="existCheck" className="text-xs text-slate-300 cursor-pointer">Ya me he atendido antes en la clínica</label>
                  </div>
                )}

                {isPatientExistCheck && !isVerifyingOtp && (
                  <div className="space-y-4 border border-slate-800 p-4 rounded-xl bg-slate-950/30">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase">Verificación de Paciente</h4>
                    <div>
                      <input
                        type="text"
                        placeholder="Documento / DNI"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                        value={document}
                        onChange={(e) => setDocument(e.target.value)}
                      />
                    </div>
                    <div>
                      <input
                        type="email"
                        placeholder="Correo electrónico"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleSendOtp();
                        setIsVerifyingOtp(true);
                      }}
                      className="w-full bg-slate-800 hover:bg-slate-700 py-2 rounded-lg text-xs font-medium"
                    >
                      Enviar Código de Verificación
                    </button>
                  </div>
                )}

                {isVerifyingOtp && (
                  <div className="space-y-4 border border-teal-900/50 p-4 rounded-xl bg-teal-950/10">
                    <h4 className="text-xs font-semibold text-teal-400 uppercase">Ingresa el Código OTP</h4>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="Código de 6 dígitos"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs text-center tracking-widest font-mono"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        className="flex-1 bg-teal-600 hover:bg-teal-500 py-2 rounded-lg text-xs font-medium text-white"
                      >
                        Verificar Código
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsVerifyingOtp(false)}
                        className="bg-slate-800 hover:bg-slate-700 py-2 px-3 rounded-lg text-xs font-medium"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}

                {/* Form fields */}
                {!isVerifyingOtp && (
                  <form onSubmit={handleBook} className="space-y-4">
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
                          value={document}
                          onChange={(e) => setDocument(e.target.value)}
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

                    {!isPatientExistCheck && (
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
                    )}

                    <div>
                      <label className="block text-[10px] font-medium text-slate-400 uppercase">Observaciones</label>
                      <textarea
                        className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-teal-500 h-16"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={resetBookingForm}
                        className="flex-1 bg-slate-800 hover:bg-slate-700 py-2.5 rounded-lg text-xs font-semibold transition"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="flex-1 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 py-2.5 rounded-lg text-xs font-semibold text-white transition"
                      >
                        Confirmar Reserva
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
