import { prisma } from '../utils/prisma.js';
import { AppError } from '../utils/AppError.js';
import { publicUser } from '../utils/publicUser.js';
import { emptyToNull } from '../utils/helpers.js';

const appointmentInclude = {
  service: true,
  pet: true,
  client: { include: { user: true } },
};

const sanitizeAppointment = (appointment) =>
  appointment?.client?.user
    ? { ...appointment, client: { ...appointment.client, user: publicUser(appointment.client.user) } }
    : appointment;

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

export const listAll = async ({ status } = {}) => {
  const appointments = await prisma.appointment.findMany({
    where: status ? { status } : undefined,
    include: appointmentInclude,
    orderBy: { preferredAt: 'asc' },
  });
  return appointments.map(sanitizeAppointment);
};

const transitions = {
  PENDIENTE: ['CONFIRMADA', 'CANCELADA'],
  CONFIRMADA: ['ATENDIDA', 'CANCELADA'],
  CANCELADA: [],
  ATENDIDA: [],
};

export const updateStatus = async (id, status) => {
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) throw new AppError('Cita no encontrada', 404);

  const allowed = transitions[appointment.status] || [];
  if (!allowed.includes(status)) {
    throw new AppError(
      `No se puede cambiar de ${appointment.status} a ${status}`,
      400,
    );
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: { status },
    include: appointmentInclude,
  });
  return sanitizeAppointment(updated);
};
