import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const CreateTreatmentSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  description: z.string().optional(),
  duration: z.number().min(1, 'La duración debe ser al menos de 1 minuto'),
  price: z.number().positive('El precio debe ser un número positivo'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color hexadecimal inválido (ej. #3b82f6)'),
  recommendedSessions: z.number().min(1, 'Las sesiones recomendadas deben ser al menos 1').default(1),
  isActive: z.boolean().optional().default(true),
});

export const UpdateTreatmentSchema = CreateTreatmentSchema.partial();

export type CreateTreatmentInput = z.infer<typeof CreateTreatmentSchema>;
export type UpdateTreatmentInput = z.infer<typeof UpdateTreatmentSchema>;

export const CreateProfessionalSchema = z.object({
  firstName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  lastName: z.string().min(2, 'El apellido debe tener al menos 2 caracteres'),
  specialty: z.string().min(2, 'La especialidad debe tener al menos 2 caracteres'),
  telegramChatId: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
  userId: z.string().optional().nullable(),
  treatmentIds: z.array(z.string()).optional().default([]),
});

export const UpdateProfessionalSchema = CreateProfessionalSchema.partial();

export const ScheduleItemSchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato de hora inválido (HH:MM)'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato de hora inválido (HH:MM)'),
});

export const SetScheduleSchema = z.array(ScheduleItemSchema);

export const CreateHolidaySchema = z.object({
  date: z.string().datetime('Fecha ISO inválida'),
  description: z.string().optional(),
});

export type CreateProfessionalInput = z.infer<typeof CreateProfessionalSchema>;
export type UpdateProfessionalInput = z.infer<typeof UpdateProfessionalSchema>;
export type ScheduleItemInput = z.infer<typeof ScheduleItemSchema>;
export type CreateHolidayInput = z.infer<typeof CreateHolidaySchema>;

export const CreateAppointmentSchema = z.object({
  professionalId: z.string().uuid(),
  treatmentId: z.string().uuid(),
  dateTime: z.string().datetime('Fecha y hora ISO inválida'),
  patientDetails: z.object({
    document: z.string().min(5, 'Documento inválido'),
    firstName: z.string().min(2, 'Nombre inválido'),
    lastName: z.string().min(2, 'Apellido inválido'),
    phone: z.string().min(7, 'Celular inválido'),
    email: z.string().email('Correo inválido'),
    birthDate: z.string().datetime('Fecha de nacimiento ISO inválida'),
    sex: z.string().min(1, 'Sexo requerido'),
    notes: z.string().optional(),
  }).optional(),
  patientId: z.string().uuid().optional(), // For private bookings where patient is already selected
});

export const RescheduleAppointmentSchema = z.object({
  dateTime: z.string().datetime('Fecha y hora ISO inválida'),
});

export const SendOtpSchema = z.object({
  email: z.string().email('Correo inválido'),
  document: z.string().min(5, 'Documento inválido'),
});

export const VerifyOtpSchema = z.object({
  email: z.string().email('Correo inválido'),
  code: z.string().length(6, 'El código debe tener 6 dígitos'),
});

export type CreateAppointmentInput = z.infer<typeof CreateAppointmentSchema>;
export type RescheduleAppointmentInput = z.infer<typeof RescheduleAppointmentSchema>;
export type SendOtpInput = z.infer<typeof SendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof VerifyOtpSchema>;

export const CreatePatientSchema = z.object({
  document: z.string().min(5, 'Documento inválido'),
  firstName: z.string().min(2, 'Nombre inválido'),
  lastName: z.string().min(2, 'Apellido inválido'),
  birthDate: z.string().datetime('Fecha de nacimiento ISO inválida'),
  sex: z.string().min(1, 'Sexo requerido'),
  phone: z.string().min(7, 'Celular inválido'),
  email: z.string().email('Correo electrónico inválido'),
  address: z.string().optional().nullable(),
  contactPerson: z.string().optional().nullable(),
  photoUrl: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  background: z.string().optional().nullable(),
  allergies: z.string().optional().nullable(),
  medications: z.string().optional().nullable(),
  diseases: z.string().optional().nullable(),
  contraindications: z.string().optional().nullable(),
});

export const UpdatePatientSchema = CreatePatientSchema.partial();

export const CreateClinicalHistorySchema = z.object({
  consultationReason: z.string().min(2, 'Motivo requerido'),
  diagnosis: z.string().min(2, 'Diagnóstico requerido'),
  mainPain: z.string().min(2, 'Dolor principal requerido'),
  evaScale: z.number().min(0).max(10),
  medicalBackground: z.string().optional().nullable(),
  habits: z.string().optional().nullable(),
  observedSigns: z.string().optional().nullable(),
  initialEvaluation: z.string().optional().nullable(),
  therapeuticGoals: z.string().optional().nullable(),
  treatmentPlanDesc: z.string().optional().nullable(),
  evolution: z.string().optional().nullable(),
  observations: z.string().optional().nullable(),
});

export const UpdateClinicalHistorySchema = CreateClinicalHistorySchema.partial();

export type CreatePatientInput = z.infer<typeof CreatePatientSchema>;
export type UpdatePatientInput = z.infer<typeof UpdatePatientSchema>;
export type CreateClinicalHistoryInput = z.infer<typeof CreateClinicalHistorySchema>;
export type UpdateClinicalHistoryInput = z.infer<typeof UpdateClinicalHistorySchema>;
