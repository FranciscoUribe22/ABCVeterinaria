import { prisma } from '../utils/prisma.js';
import { AppError } from '../utils/AppError.js';
import { emptyToNull } from '../utils/helpers.js';

export const listProducts = async ({ includeInactive = false } = {}) =>
  prisma.product.findMany({
    where: includeInactive ? undefined : { active: true },
    orderBy: { name: 'asc' },
  });

export const createProduct = async (data) =>
  prisma.product.create({
    data: {
      sku: data.sku,
      name: data.name,
      description: emptyToNull(data.description),
      price: data.price,
      stock: data.stock,
      active: data.active ?? true,
    },
  });

export const updateProduct = async (id, data) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Producto no encontrado', 404);

  return prisma.product.update({
    where: { id },
    data: {
      ...(data.sku !== undefined && { sku: data.sku }),
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: emptyToNull(data.description) }),
      ...(data.price !== undefined && { price: data.price }),
      ...(data.stock !== undefined && { stock: data.stock }),
      ...(data.active !== undefined && { active: data.active }),
    },
  });
};

export const deleteProduct = async (id) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Producto no encontrado', 404);

  try {
    await prisma.product.delete({ where: { id } });
    return { message: 'Producto eliminado', deleted: true };
  } catch (err) {
    if (err.code === 'P2003') {
      await prisma.product.update({ where: { id }, data: { active: false } });
      return { message: 'Producto desactivado (tiene facturas asociadas)', deleted: false, active: false };
    }
    throw err;
  }
};
