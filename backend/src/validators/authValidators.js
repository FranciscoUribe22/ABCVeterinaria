import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Correo inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'El nombre es demasiado corto').optional(),
  email: z.string().trim().email('Correo inválido').optional(),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(255).optional(),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'El nombre es obligatorio'),
  email: z.string().trim().email('Correo inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  address: z.string().trim().max(255).optional().or(z.literal('')),
});
