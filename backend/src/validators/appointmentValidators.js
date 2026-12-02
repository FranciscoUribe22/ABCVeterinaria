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
