import { prisma } from '../utils/prisma.js';
import { AppError } from '../utils/AppError.js';
import { emptyToNull } from '../utils/helpers.js';

export const listServices = async ({ includeInactive = false } = {}) =>
  prisma.service.findMany({
    where: includeInactive ? undefined : { active: true },
    orderBy: { name: 'asc' },
  });

export const createService = async (data) =>
  prisma.service.create({
    data: {
      name: data.name,
      description: emptyToNull(data.description),
      price: data.price,
      active: data.active ?? true,
    },
  });

export const updateService = async (id, data) => {
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) throw new AppError('Servicio no encontrado', 404);

  return prisma.service.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: emptyToNull(data.description) }),
      ...(data.price !== undefined && { price: data.price }),
      ...(data.active !== undefined && { active: data.active }),
    },
  });
};

export const deleteService = async (id) => {
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) throw new AppError('Servicio no encontrado', 404);

  try {
    await prisma.service.delete({ where: { id } });
    return { message: 'Servicio eliminado', deleted: true };
  } catch (err) {
    if (err.code === 'P2003') {
      await prisma.service.update({ where: { id }, data: { active: false } });
      return { message: 'Servicio desactivado (tiene registros asociados)', deleted: false, active: false };
    }
    throw err;
  }
};
