import { prisma } from '../utils/prisma.js';
import { AppError } from '../utils/AppError.js';
import { emptyToNull } from '../utils/helpers.js';

export const createAppointment = async (clientId, data) => {
  if (data.petId) {
    const pet = await prisma.pet.findUnique({ where: { id: data.petId } });
    if (!pet || pet.clientId !== clientId) {
      throw new AppError('La mascota no pertenece al cliente', 400);
    }
  }

  if (data.serviceId) {
    const service = await prisma.service.findUnique({ where: { id: data.serviceId } });
    if (!service || !service.active) throw new AppError('Servicio no disponible', 400);
  }

  const preferredAt = new Date(data.preferredAt);
  if (Number.isNaN(preferredAt.getTime())) throw new AppError('Fecha inválida', 400);
  if (preferredAt.getTime() < Date.now()) {
    throw new AppError('La fecha de la cita debe ser futura', 400);
  }

  return prisma.appointment.create({
    data: {
      clientId,
      petId: data.petId || null,
      serviceId: data.serviceId || null,
      preferredAt,
      notes: emptyToNull(data.notes),
      status: 'PENDIENTE',
    },
    include: { service: true, pet: true },
  });
};

export const listForClient = async (clientId) =>
  prisma.appointment.findMany({
    where: { clientId },
    include: { service: true, pet: true },
    orderBy: { preferredAt: 'desc' },
  });

export const cancelAppointment = async (clientId, id) => {
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment || appointment.clientId !== clientId) {
    throw new AppError('Cita no encontrada', 404);
  }
  if (appointment.status === 'ATENDIDA') {
    throw new AppError('La cita ya fue atendida', 400);
  }
  if (appointment.status === 'CANCELADA') {
    return appointment;
  }
  return prisma.appointment.update({ where: { id }, data: { status: 'CANCELADA' } });
};
