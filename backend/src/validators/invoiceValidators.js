import { z } from 'zod';

const itemSchema = z
  .object({
    itemType: z.enum(['PRODUCT', 'SERVICE']),
    productId: z.coerce.number().int().positive().optional().nullable(),
    serviceId: z.coerce.number().int().positive().optional().nullable(),
    quantity: z.coerce.number().int('La cantidad debe ser entera').positive('La cantidad debe ser mayor a 0'),
    description: z.string().trim().max(200).optional().or(z.literal('')),
  })
  .superRefine((item, ctx) => {
    if (item.itemType === 'PRODUCT' && !item.productId) {
      ctx.addIssue({ code: 'custom', message: 'Falta el producto', path: ['productId'] });
    }
    if (item.itemType === 'SERVICE' && !item.serviceId) {
      ctx.addIssue({ code: 'custom', message: 'Falta el servicio', path: ['serviceId'] });
    }
  });

export const createInvoiceSchema = z.object({
  clientId: z.coerce.number().int().positive(),
  expedienteId: z.coerce.number().int().positive().optional().nullable(),
  paymentMethod: z.enum(['EFECTIVO', 'TARJETA', 'TRANSFERENCIA']),
  items: z.array(itemSchema).min(1, 'Agrega al menos un concepto'),
});
