import { z } from 'zod';

const email = z.string().trim().email('Correo inválido');

export const createEmployeeSchema = z.object({
  name: z.string().trim().min(2, 'El nombre es demasiado corto'),
  email,
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  address: z.string().trim().max(255).optional().or(z.literal('')),
  position: z.string().trim().min(2, 'El puesto es obligatorio'),
});

export const updateEmployeeSchema = z.object({
  name: z.string().trim().min(2).optional(),
  email: email.optional(),
  password: z.string().min(6).optional().or(z.literal('')),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  address: z.string().trim().max(255).optional().or(z.literal('')),
  position: z.string().trim().min(2).optional(),
  active: z.boolean().optional(),
});

export const productSchema = z.object({
  sku: z.string().trim().min(1, 'El SKU es obligatorio').max(60),
  name: z.string().trim().min(2, 'El nombre es obligatorio').max(160),
  description: z.string().trim().optional().or(z.literal('')),
  price: z.coerce.number().min(0, 'El precio no puede ser negativo'),
  stock: z.coerce.number().int('El stock debe ser entero').min(0, 'El stock no puede ser negativo'),
  active: z.boolean().optional(),
});

export const productUpdateSchema = productSchema.partial();

export const serviceSchema = z.object({
  name: z.string().trim().min(2, 'El nombre es obligatorio').max(160),
  description: z.string().trim().optional().or(z.literal('')),
  price: z.coerce.number().min(0, 'El precio no puede ser negativo'),
  active: z.boolean().optional(),
});

export const serviceUpdateSchema = serviceSchema.partial();
