# Prompt de Generación: Plataforma SaaS para Clínica de Medicina Integrativa (IntegraClinic)

Actúa como un Software Architect, Tech Lead y Senior Full Stack Developer experto en TypeScript, Next.js y NestJS.

Diseña y genera una plataforma empresarial llamada **IntegraClinic**, destinada a clínicas que brindan terapias complementarias y medicina integrativa.

La plataforma debe permitir administrar completamente una clínica especializada en:

- Acupuntura
- Auriculoterapia
- Reflexología
- Moxibustión
- Ventosas
- Masajes terapéuticos
- Stretching terapéutico
- Rehabilitación física
- Terapias manuales
- Medicina alternativa
- Terapias complementarias

El sistema debe ser moderno, escalable, seguro y preparado para funcionar como SaaS para múltiples clínicas.

---

# STACK TECNOLÓGICO

## Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui
- TanStack Query
- React Hook Form
- Zod
- FullCalendar
- Framer Motion
- GSAP

## Backend

- NestJS 12
- TypeScript
- Prisma ORM
- PostgreSQL 17
- JWT + Refresh Tokens
- Passport
- Swagger
- BullMQ
- Redis
- Telegram Bot API
- @nestjs/schedule

## Infraestructura

- Docker
- Docker Compose
- Nginx
- GitHub Actions
- VPS Ubuntu

---

# OBJETIVO

Construir una plataforma integral para administrar una clínica de terapias.

El sistema debe controlar:

- Pacientes
- Agenda
- Tratamientos
- Sesiones
- Evolución clínica
- Pagos
- Reportes
- Profesionales
- Historia clínica
- Telegram
- Correos
- Dashboard

---

# PÁGINA PRINCIPAL

La página principal será pública, no requerirá iniciar sesión y presentará un diseño premium con efectos de scrolling avanzados (utilizando GSAP ScrollTrigger para animaciones de revelación, parallax y transformaciones dinámicas).

Mostrará un calendario moderno utilizando FullCalendar.

Permitirá visualizar:

- Día
- Semana
- Mes

Horario configurable.

Inicialmente:

09:00 AM

hasta

09:00 PM

El visitante únicamente visualizará:

Disponible

Ocupado

Nunca visualizará datos personales de pacientes.

---

# RESERVA ONLINE

El visitante podrá reservar una cita seleccionando:

- Fecha
- Hora
- Tipo de tratamiento
- Profesional

Posteriormente completará:

- Nombre
- Apellidos
- Documento
- Celular
- Correo electrónico
- Observaciones

Si ya posee una cuenta:

Los datos se cargarán automáticamente.

Si no existe:

El sistema creará automáticamente su perfil de paciente.

---

# PACIENTES

Cada paciente tendrá:

Datos personales

Documento

Fecha de nacimiento

Sexo

Teléfono

Correo

Dirección

Persona de contacto

Fotografía

Observaciones

Antecedentes

Alergias

Medicamentos

Enfermedades

Contraindicaciones

Archivos adjuntos

---

# HISTORIA CLÍNICA

Cada paciente tendrá una historia clínica completa.

Debe permitir registrar:

Motivo de consulta

Diagnóstico

Dolor principal

Escala EVA

Antecedentes médicos

Hábitos

Signos observados

Evaluación inicial

Objetivos terapéuticos

Plan de tratamiento

Evolución

Observaciones

Archivos

Fotografías

---

# TRATAMIENTOS

Administrar tratamientos como:

Acupuntura

Auriculoterapia

Reflexología

Moxibustión

Ventosas

Masaje terapéutico

Stretching

Electroacupuntura

Cada tratamiento tendrá:

Duración

Precio

Descripción

Color del calendario

Sesiones recomendadas

Activo

---

# PLANES DE TRATAMIENTO

Un paciente podrá tener uno o varios planes.

Ejemplo:

Plan:

Dolor lumbar

Sesiones:

10

Frecuencia:

2 por semana

Estado:

En proceso

Finalizado

Suspendido

Cada sesión deberá registrar:

Fecha

Hora

Profesional

Tratamiento aplicado

Observaciones

Evolución

Escala de dolor

Recomendaciones

---

# PROFESIONALES

Registrar:

Nombre

Especialidad

Tratamientos autorizados

Agenda

Horarios

Vacaciones

Telegram Chat ID

Estado

---

# CALENDARIO

Implementar FullCalendar.

Debe permitir:

Vista Día

Vista Semana

Vista Mes

Drag & Drop

Reprogramar

Cancelar

Bloquear horarios

Cambiar duración

Visualizar disponibilidad en tiempo real.

---

# TELEGRAM

Cada profesional tendrá asociado un Chat ID.

El sistema enviará automáticamente:

Nueva cita

Cancelación

Reprogramación

Cambio de horario

---

# RECORDATORIO AUTOMÁTICO

Todos los días a las 22:00 horas ejecutar automáticamente un Cron Job.

Debe consultar todas las citas del día siguiente.

Enviar al profesional un mensaje como:

━━━━━━━━━━━━━━━━━━━━

📅 Agenda para mañana

Dr. Carlos Medina

09:00

Juan Pérez

Acupuntura

━━━━━━━━━━━━━━━━━━━━

10:30

María López

Auriculoterapia

━━━━━━━━━━━━━━━━━━━━

15:00

Luis Torres

Masaje terapéutico

━━━━━━━━━━━━━━━━━━━━

Total de pacientes:

3

Si no existen citas:

"No tienes pacientes agendados para mañana."

---

# DASHBOARD

Mostrar:

Pacientes atendidos

Pacientes nuevos

Tratamientos más solicitados

Ingresos diarios

Ingresos mensuales

Profesionales con mayor carga

Horas ocupadas

Porcentaje de ocupación

Próximas citas

Cancelaciones

---

# PAGOS

Permitir:

Pago total

Pago parcial

Anticipo

Registrar efectivo

Tarjeta

Transferencia

Yape

Plin

Stripe

---

# REPORTES

Generar:

Agenda diaria

Agenda semanal

Pacientes atendidos

Ingresos

Tratamientos realizados

Profesional más solicitado

Pacientes por tratamiento

Sesiones pendientes

---

# NOTIFICACIONES

Enviar automáticamente:

Confirmación de reserva

Recordatorio 24 horas antes

Recordatorio 2 horas antes

Cancelación

Cambio de horario

Finalización de tratamiento

---

# ROLES

Super Administrador

Administrador

Recepcionista

Profesional

Paciente

---

# BASE DE DATOS

Modelar utilizando Prisma.

Modelos principales:

Clinic

User

Role

Patient

Professional

Treatment

TreatmentPlan

TreatmentSession

ClinicalHistory

Appointment

ProfessionalSchedule

Holiday

BlockedHour

Payment

AuditLog

Notification

TelegramUser

RefreshToken

File

---

# SEGURIDAD

JWT

Refresh Token

Rate Limit

Helmet

CORS restringido

Variables de entorno

Nunca almacenar secretos en el código.

---

# CÓDIGO A GENERAR

Generar:

- Arquitectura completa
- Backend NestJS
- Frontend Next.js
- Prisma Schema
- Docker Compose
- JWT
- CRUD completo de pacientes
- CRUD de profesionales
- CRUD de tratamientos
- Historia clínica
- Planes de tratamiento
- Sesiones
- Calendario FullCalendar
- Agenda pública
- Agenda privada
- Telegram Bot
- Cron Jobs
- BullMQ
- Redis
- Swagger
- Seed inicial
- CI/CD con GitHub Actions

El código debe seguir Clean Architecture, SOLID, principios DRY, buenas prácticas de seguridad y quedar listo para producción.
