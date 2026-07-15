# Plan de Implementación - IntegraClinic

## Visión

Construir una plataforma SaaS empresarial para clínicas de medicina
integrativa (acupuntura, auriculoterapia, reflexología, moxibustión,
masajes terapéuticos, stretching y terapias complementarias).

## Principios de Arquitectura

-   Clean Architecture
-   Clean Code
-   SOLID
-   DRY
-   KISS
-   Domain Driven Design (DDD Lite)
-   Feature First
-   Modular Monolith
-   Event Driven
-   API First
-   Component Driven Development
-   Type Safe End-to-End
-   Multi-Tenant Ready

------------------------------------------------------------------------

# Stack Tecnológico

## Frontend

-   Next.js (v15.x estable o v16.x RC según compatibilidad con React 19)
-   React 19
-   TypeScript
-   Tailwind CSS 4
-   shadcn/ui
-   TanStack Query
-   React Hook Form
-   Zod
-   FullCalendar
-   Framer Motion
-   GSAP

## Backend

-   NestJS 12
-   Prisma ORM
-   PostgreSQL 17
-   BullMQ
-   Redis
-   JWT + Refresh Tokens
-   Passport
-   Swagger
-   Telegram Bot API
-   @nestjs/schedule

## Infraestructura

-   Docker
-   Docker Compose
-   Nginx
-   GitHub Actions
-   VPS Ubuntu
-   Cloudflare

------------------------------------------------------------------------

# Arquitectura General

    Internet
        │
    Cloudflare
        │
     Nginx
        │
     ┌───────────────┐
     │               │
    Next.js      NestJS API
     │               │
     │         BullMQ Workers
     └───────┬───────┘
             │
        PostgreSQL
             │
          Prisma ORM
             │
            Redis
             │
    Telegram / Email / Stripe

------------------------------------------------------------------------

# Arquitectura del Proyecto

## Monorepo

    integra-clinic/

    apps/
        web/
        api/

    packages/
        ui/
        sdk/
        types/
        validation/
        utils/
        config/
        eslint-config/
        tsconfig/

    tooling/
    infrastructure/
    docs/
    scripts/

------------------------------------------------------------------------

# Organización Backend

Cada dominio contiene todo lo necesario.

    appointments/
    patients/
    professionals/
    treatments/
    calendar/
    payments/
    telegram/
    notifications/
    reports/
    settings/

Cada módulo sigue una estructura similar:

    application/
    domain/
    infrastructure/
    presentation/

    controllers/
    services/
    repositories/
    dto/
    entities/
    validators/
    mappers/
    events/
    jobs/
    tests/

------------------------------------------------------------------------

# Organización Frontend

    features/

    auth/
    dashboard/
    calendar/
    appointments/
    patients/
    professionals/
    treatments/
    payments/
    reports/
    settings/

Cada feature incluye:

    components/
    hooks/
    services/
    schemas/
    types/
    utils/

------------------------------------------------------------------------

# Packages Compartidos

## ui

Componentes reutilizables: - Button - Input - Modal - Table - Calendar -
Card - Sidebar - Navbar - Badge - Dialog - Toast - Avatar

## sdk

Acceso centralizado a la API: - AppointmentAPI - PatientAPI -
ProfessionalAPI - PaymentAPI - DashboardAPI - TelegramAPI

## validation

Esquemas Zod compartidos.

## types

Tipos compartidos entre frontend y backend.

## utils

Funciones reutilizables.

------------------------------------------------------------------------

# Flujo de Eventos

Cuando ocurre un evento (por ejemplo, creación de una cita):

-   Registrar auditoría
-   Enviar Telegram
-   Enviar correo
-   Actualizar dashboard
-   Ejecutar procesos en segundo plano

Todo mediante BullMQ + Redis.

------------------------------------------------------------------------

# Seguridad

-   JWT
-   Refresh Tokens
-   Helmet
-   Rate Limiting
-   CORS restringido
-   Variables de entorno
-   Validación con Zod
-   Nunca almacenar secretos en el código

------------------------------------------------------------------------

# Roadmap de Implementación

## Fase 0 --- Arquitectura y Base

-   Monorepo con Turborepo
-   Configuración Next.js
-   Configuración NestJS
-   PostgreSQL
-   Redis
-   Docker Compose
-   ESLint
-   Prettier
-   Husky
-   GitHub Actions
-   Swagger
-   Packages compartidos

**Resultado:** infraestructura lista.

------------------------------------------------------------------------

## Fase 1 --- Identidad y Seguridad

-   Usuarios
-   Roles
-   Login
-   JWT
-   Refresh Token
-   Recuperación de contraseña
-   Guards
-   Middleware
-   Protección de rutas

------------------------------------------------------------------------

## Fase 2 --- Configuración de la Clínica

-   Clínica
-   Profesionales
-   Especialidades
-   Tratamientos
-   Horarios
-   Feriados
-   Bloqueos

------------------------------------------------------------------------

## Fase 3 --- Agenda

-   FullCalendar
-   Agenda pública (Index con efectos de scroll interactivos avanzados utilizando GSAP ScrollTrigger)
-   Agenda privada
-   Disponibilidad
-   Reservas (Autenticación / OTP para proteger el autocompletado de pacientes existentes)
-   Reprogramación
-   Cancelaciones
-   Validación de conflictos

------------------------------------------------------------------------

## Fase 4 --- Pacientes

-   CRUD
-   Historia clínica
-   Antecedentes
-   Alergias
-   Medicación
-   Archivos
-   Fotografías

------------------------------------------------------------------------

## Fase 5 --- Planes de Tratamiento

-   Planes
-   Sesiones
-   Evolución
-   Escala EVA
-   Técnicas aplicadas
-   Recomendaciones

------------------------------------------------------------------------

## Fase 6 --- Automatizaciones

-   Telegram Bot (Rate limit en BullMQ de máx 30 msg/seg para evitar HTTP 429)
-   Chat ID
-   Comandos (/hoy, /manana, /semana, /agenda)
-   Cron diario 22:00
-   BullMQ (Configuración de colas limitadas por tasa y reintentos)
-   Correos con Resend

------------------------------------------------------------------------

## Fase 7 --- Pagos

-   Efectivo
-   Tarjeta
-   Transferencia
-   Yape
-   Plin
-   Stripe

------------------------------------------------------------------------

## Fase 8 --- Dashboard y Reportes

-   KPIs
-   Ingresos
-   Ocupación
-   Reportes PDF
-   Reportes Excel

------------------------------------------------------------------------

## Fase 9 --- Producción

-   Logs
-   Auditoría
-   Backups
-   Optimización
-   Caché
-   Pruebas E2E
-   Deploy VPS

------------------------------------------------------------------------

# Evolución Futura

-   Multi-tenant completo
-   App móvil React Native
-   Portal del paciente
-   Videoconsultas
-   WhatsApp Business
-   SMS
-   Firma digital
-   IA para asistencia clínica

------------------------------------------------------------------------

# Objetivo Final

Construir una plataforma SaaS moderna, escalable y mantenible utilizando
una arquitectura modular, reutilización máxima de código, componentes
compartidos, validaciones unificadas y un enfoque preparado para crecer
sin necesidad de reescribir la aplicación.
