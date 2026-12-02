import { prisma } from '../utils/prisma.js';
import { AppError } from '../utils/AppError.js';
import { publicUser } from '../utils/publicUser.js';
import { env } from '../config/env.js';

const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const sanitizeInvoice = (invoice) => ({
  ...invoice,
  employee: invoice.employee ? publicUser(invoice.employee) : undefined,
  client: invoice.client
    ? { ...invoice.client, user: publicUser(invoice.client.user) }
    : undefined,
});

export const createInvoice = async (data, employeeId) => {
  const client = await prisma.client.findUnique({ where: { userId: data.clientId } });
  if (!client) throw new AppError('Propietario no encontrado', 404);

  if (data.expedienteId) {
    const expediente = await prisma.expediente.findUnique({
      where: { id: data.expedienteId },
      include: { pet: true },
    });
    if (!expediente) throw new AppError('Expediente no encontrado', 404);
    if (expediente.pet.clientId !== data.clientId) {
      throw new AppError('El expediente no pertenece al propietario', 400);
    }
  }

  const invoice = await prisma.$transaction(async (tx) => {
    const items = [];
    const stockUpdates = [];

    for (const raw of data.items) {
      if (raw.itemType === 'PRODUCT') {
        const product = await tx.product.findUnique({ where: { id: raw.productId } });
        if (!product || !product.active) throw new AppError('Producto no disponible', 400);
        if (product.stock < raw.quantity) {
          throw new AppError(`Stock insuficiente de "${product.name}" (disponible: ${product.stock})`, 400);
        }
        const unitPrice = Number(product.price);
        items.push({
          itemType: 'PRODUCT',
          productId: product.id,
          description: raw.description || product.name,
          quantity: raw.quantity,
          unitPrice,
          lineTotal: round2(unitPrice * raw.quantity),
        });
        stockUpdates.push({ id: product.id, quantity: raw.quantity });
      } else {
        const service = await tx.service.findUnique({ where: { id: raw.serviceId } });
        if (!service || !service.active) throw new AppError('Servicio no disponible', 400);
        const unitPrice = Number(service.price);
        items.push({
          itemType: 'SERVICE',
          serviceId: service.id,
          description: raw.description || service.name,
          quantity: raw.quantity,
          unitPrice,
          lineTotal: round2(unitPrice * raw.quantity),
        });
      }
    }

    const subtotal = round2(items.reduce((acc, item) => acc + item.lineTotal, 0));
    const ivaRate = env.ivaRate;
    const ivaAmount = round2(subtotal * ivaRate);
    const total = round2(subtotal + ivaAmount);

    const created = await tx.invoice.create({
      data: {
        clientId: data.clientId,
        employeeId,
        expedienteId: data.expedienteId || null,
        subtotal,
        ivaRate,
        ivaAmount,
        total,
        paymentMethod: data.paymentMethod,
        status: 'EMITIDA',
        items: { create: items },
      },
    });

    for (const update of stockUpdates) {
      await tx.product.update({
        where: { id: update.id },
        data: { stock: { decrement: update.quantity } },
      });
    }

    return tx.invoice.findUnique({
      where: { id: created.id },
      include: {
        items: { include: { product: true, service: true } },
        client: { include: { user: true } },
        employee: true,
      },
    });
  });

  return sanitizeInvoice(invoice);
};

export const listInvoices = async ({ clientId, expedienteId } = {}) => {
  const where = {};
  if (clientId) where.clientId = clientId;
  if (expedienteId) where.expedienteId = expedienteId;

  const invoices = await prisma.invoice.findMany({
    where,
    include: {
      items: true,
      client: { include: { user: true } },
      employee: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  return invoices.map(sanitizeInvoice);
};

export const getInvoice = async (id) => {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      items: { include: { product: true, service: true } },
      client: { include: { user: true } },
      employee: true,
      expediente: { include: { pet: true } },
    },
  });
  if (!invoice) throw new AppError('Factura no encontrada', 404);
  return sanitizeInvoice(invoice);
};
