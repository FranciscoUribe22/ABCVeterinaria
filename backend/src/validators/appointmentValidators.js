import { z } from 'zod';

export const createAppointmentSchema = z.object({
  petId: z.coerce.number().int().positive().optional().nullable(),
  serviceId: z.coerce.number().int().positive().optional().nullable(),
  preferredAt: z.string().min(1, 'Selecciona fecha y hora'),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
});

export const updateAppointmentStatusSchema = z.object({
  status: z.enum(['CONFIRMADA', 'ATENDIDA', 'CANCELADA'], {
    errorMap: () => ({ message: 'Estatus inválido' }),
  }),
});

export const proposeOptionsSchema = z.object({
  options: z.array(z.string().min(1, 'Fecha requerida')).length(3, 'Debes proponer exactamente 3 fechas'),
});

export const chooseOptionSchema = z.object({
  optionId: z.coerce.number().int().positive('Opción inválida'),
});
