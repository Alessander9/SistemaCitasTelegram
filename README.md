# 🍃 IntegraClinic - Sistema de Citas y Evolución Clínica

![IntegraClinic Hero Banner](hero_banner.png)

IntegraClinic es una plataforma web moderna, segura y multi-tenant diseñada para clínicas de medicina integrativa y terapias alternativas (acupuntura, reflexología, auriculoterapia, etc.). Permite gestionar turnos, profesionales, historias clínicas detalladas (con registro de dolor EVA y archivos de evolución) e interactuar a través de bots de Telegram.

---

## 🛠️ Arquitectura y Tecnologías

El proyecto está estructurado como un **Monorepo** administrado por **Turborepo** y **npm Workspaces**:

* **Frontend (`apps/web`)**: Next.js (App Router), Tailwind CSS, Framer Motion, GSAP, y FullCalendar.
* **Backend (`apps/api`)**: NestJS, Prisma ORM, Passport, JWT y Multer.
* **Base de Datos**: PostgreSQL 17 + Redis (para colas/mensajería con BullMQ).
* **Paquetes Compartidos (`packages/`)**:
  * `@integra/types`: Definiciones de interfaces y modelos TypeScript comunes.
  * `@integra/validation`: Esquemas de validación Zod reutilizables en cliente y servidor.

---

## 📐 Flujo de Reserva y Validación de Conflictos (Fase 3)

El siguiente diagrama detalla cómo el sistema calcula los horarios disponibles para reservas públicas evitando colisiones con agendas y bloqueos:

```mermaid
sequenceDiagram
    actor Paciente
    participant Web as Apps/Web (Public Landing)
    participant API as Apps/API (NestJS)
    participant DB as PostgreSQL (Prisma)

    Paciente->>Web: Selecciona Servicio, Terapeuta y Día
    Web->>API: GET /appointments/public/availability
    API->>DB: Consultar horario semanal del Profesional
    API->>DB: Consultar feriados/vacaciones del Profesional
    API->>DB: Consultar bloqueos de la clínica
    API->>DB: Consultar citas ya reservadas
    API-->>Web: Retorna bloques de tiempo con estado (Disponible/Ocupado)
    Paciente->>Web: Selecciona bloque disponible e ingresa DNI/Email
    opt Si ya es paciente recurrente (OTP)
        Web->>API: POST /appointments/public/otp/send
        API-->>Paciente: Simulación de Email con Código (Log en Consola)
        Paciente->>Web: Introduce código OTP
        Web->>API: POST /appointments/public/otp/verify
        API-->>Web: Retorna ficha del paciente para Autocompletar
    end
    Paciente->>Web: Confirma la Reserva
    Web->>API: POST /appointments/public/book
    API->>API: Validar nuevamente conflictos (Double Booking prevention)
    API->>DB: Registrar cita y paciente (si es nuevo)
    API-->>Web: Confirmación Exitosa (HTTP 201)
```

---

## 📁 Estructura del Monorepo

```
SistemaCitasTelegram/
├── apps/
│   ├── api/                   # Backend NestJS
│   │   ├── src/
│   │   │   ├── appointments/  # Lógica de citas y OTP
│   │   │   ├── auth/          # Seguridad multi-tenant
│   │   │   ├── files/         # Subida de fotos de evolución (Multer)
│   │   │   ├── patients/      # Fichas clínicas e Historia Clínica (EVA)
│   │   │   ├── professionals/ # Profesionales y disponibilidad
│   │   │   └── treatments/    # Tratamientos de la clínica
│   └── web/                   # Frontend Next.js (Dashboard y Reserva)
├── packages/
│   ├── types/                 # Tipos compartidos
│   └── validation/            # Validaciones Zod compartidas
├── docker-compose.yml         # Contenedores PostgreSQL 17 + Redis
├── schema.prisma              # Definición de Base de Datos
└── README.md                  # Documentación del Proyecto
```

---

## 🚀 Guía de Inicio Rápido

### Prerrequisitos
* Node.js v20+
* Docker y Docker Compose

### Instalación y Configuración

1. **Instalar Dependencias**:
   ```bash
   npm install
   ```

2. **Levantar Base de Datos y Redis**:
   ```bash
   docker compose up -d
   ```

3. **Configurar Prisma (Migraciones y Semillado)**:
   ```bash
   npx prisma migrate dev --name init
   npx prisma db seed
   ```

4. **Compilar e Iniciar Servidores de Desarrollo**:
   ```bash
   npx turbo run dev
   ```

---

## 🔑 Credenciales de Prueba (Semilladas)

Para ingresar al **Portal de Staff** (`http://localhost:3000/login`):

* **Administrador**:
  * **Email**: `admin@integraclinic.com`
  * **Contraseña**: `Admin123!`
* **Profesional de Muestra**:
  * **Email**: `professional@integraclinic.com`
  * **Contraseña**: `Professional123!`
