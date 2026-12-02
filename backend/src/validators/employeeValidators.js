import { z } from 'zod';

const optionalText = (max) => z.string().trim().max(max).optional().or(z.literal(''));

const petFields = {
  name: z.string().trim().min(2, 'El nombre de la mascota es obligatorio').max(120),
  species: z.string().trim().min(2, 'La especie es obligatoria').max(80),
  breed: optionalText(80),
  sex: optionalText(20),
  birthDate: z.string().trim().optional().or(z.literal('')),
  notes: z.string().trim().optional().or(z.literal('')),
};

export const createOwnerPetSchema = z.object({
  owner: z.object({
    name: z.string().trim().min(2, 'El nombre del propietario es obligatorio'),
    email: z.string().trim().email('Correo inválido'),
    password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
    phone: optionalText(30),
    address: optionalText(255),
    notes: z.string().trim().optional().or(z.literal('')),
  }),
  pet: z.object(petFields),
});

export const addPetSchema = z.object({
  clientId: z.coerce.number().int().positive(),
  ...petFields,
});

export const expedienteSchema = z.object({
  petId: z.coerce.number().int().positive(),
  notes: z.string().trim().optional().or(z.literal('')),
});

export const orderSchema = z.object({
  serviceId: z.coerce.number().int().positive().optional().nullable(),
  description: z.string().trim().min(3, 'Describe el motivo de la orden'),
});
