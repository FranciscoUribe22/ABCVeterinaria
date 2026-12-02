import { prisma } from '../utils/prisma.js';
import { AppError } from '../utils/AppError.js';
import { publicUser } from '../utils/publicUser.js';
import { emptyToNull } from '../utils/helpers.js';
import { isValidSlot, parseSlot, slotsForDate, SLOT_RULE_TEXT } from '../utils/slots.js';

const appointmentInclude = {
  service: true,
  pet: true,
  client: { include: { user: true } },
  options: { orderBy: { proposedAt: 'asc' } },
};

const sanitizeAppointment = (appointment) =>
  appointment?.client?.user
    ? { ...appointment, client: { ...appointment.client, user: publicUser(appointment.client.user) } }
    : appointment;

const parseAndValidateSlot = (value, { future = true } = {}) => {
  const slot = parseSlot(value);
  if (!slot) throw new AppError('Fecha inválida', 400);
  if (!isValidSlot(slot)) throw new AppError(`Horario inválido. ${SLOT_RULE_TEXT}`, 400);
  if (future && slot.getTime() < Date.now()) {
    throw new AppError('La fecha de la cita debe ser futura', 400);
  }
  return slot;
};

const ensureSlotFree = async (slot, { excludeId } = {}) => {
  const conflict = await prisma.appointment.findFirst({
    where: {
      status: 'CONFIRMADA',
      preferredAt: slot,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
  if (conflict) throw new AppError('El horario seleccionado ya está ocupado', 409);
};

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

  const preferredAt = parseAndValidateSlot(data.preferredAt);

  const appointment = await prisma.appointment.create({
    data: {
      clientId,
      petId: data.petId || null,
      serviceId: data.serviceId || null,
      preferredAt,
      notes: emptyToNull(data.notes),
      status: 'PENDIENTE',
    },
    include: appointmentInclude,
  });
  return sanitizeAppointment(appointment);
};

export const listForClient = async (clientId) =>
  prisma.appointment.findMany({
    where: { clientId },
    include: appointmentInclude,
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

export const chooseOption = async (clientId, id, optionId) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: { options: true },
  });
  if (!appointment || appointment.clientId !== clientId) {
    throw new AppError('Cita no encontrada', 404);
  }
  if (appointment.status !== 'PROPUESTA') {
    throw new AppError('La cita no tiene opciones por elegir', 400);
  }

  const option = appointment.options.find((item) => item.id === optionId);
  if (!option) throw new AppError('Opción inválida', 400);

  await ensureSlotFree(option.proposedAt, { excludeId: id });

  const updated = await prisma.$transaction(async (tx) => {
    await tx.appointmentOption.updateMany({
      where: { appointmentId: id },
      data: { selected: false },
    });
    await tx.appointmentOption.update({
      where: { id: option.id },
      data: { selected: true },
    });
    return tx.appointment.update({
      where: { id },
      data: { preferredAt: option.proposedAt, status: 'CONFIRMADA' },
      include: appointmentInclude,
    });
  });
  return sanitizeAppointment(updated);
};

export const listAll = async ({ status } = {}) => {
  const [appointments, confirmed] = await Promise.all([
    prisma.appointment.findMany({
      where: status ? { status } : undefined,
      include: appointmentInclude,
      orderBy: { preferredAt: 'asc' },
    }),
    prisma.appointment.findMany({
      where: { status: 'CONFIRMADA' },
      select: { id: true, preferredAt: true },
    }),
  ]);

  const busy = new Set(confirmed.map((a) => a.preferredAt.getTime()));

  return appointments.map((appointment) =>
    sanitizeAppointment({
      ...appointment,
      preferredAtBusy:
        appointment.status !== 'CONFIRMADA' && busy.has(appointment.preferredAt.getTime()),
    }),
  );
};

const transitions = {
  PENDIENTE: ['CONFIRMADA', 'CANCELADA'],
  PROPUESTA: ['CANCELADA'],
  CONFIRMADA: ['ATENDIDA', 'CANCELADA'],
  CANCELADA: [],
  ATENDIDA: [],
};

export const updateStatus = async (id, status) => {
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) throw new AppError('Cita no encontrada', 404);

  const allowed = transitions[appointment.status] || [];
  if (!allowed.includes(status)) {
    throw new AppError(`No se puede cambiar de ${appointment.status} a ${status}`, 400);
  }

  if (status === 'CONFIRMADA') {
    await ensureSlotFree(appointment.preferredAt, { excludeId: id });
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: { status },
    include: appointmentInclude,
  });
  return sanitizeAppointment(updated);
};

export const proposeOptions = async (id, values) => {
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) throw new AppError('Cita no encontrada', 404);
  if (appointment.status !== 'PENDIENTE') {
    throw new AppError('Solo se pueden proponer fechas a citas pendientes', 400);
  }

  const slots = values.map((value) => parseAndValidateSlot(value));

  const unique = new Set(slots.map((slot) => slot.getTime()));
  if (unique.size !== slots.length) {
    throw new AppError('Las 3 opciones deben ser fechas y horas distintas', 400);
  }

  const conflicts = await prisma.appointment.findMany({
    where: { status: 'CONFIRMADA', preferredAt: { in: slots } },
    select: { preferredAt: true },
  });
  if (conflicts.length > 0) {
    throw new AppError('Alguna de las opciones ya está ocupada', 409);
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.appointmentOption.deleteMany({ where: { appointmentId: id } });
    await tx.appointmentOption.createMany({
      data: slots.map((slot) => ({ appointmentId: id, proposedAt: slot })),
    });
    return tx.appointment.update({
      where: { id },
      data: { status: 'PROPUESTA' },
      include: appointmentInclude,
    });
  });
  return sanitizeAppointment(updated);
};

export const getAvailability = async (dateStr) => {
  const slots = slotsForDate(dateStr);
  if (slots.length === 0) {
    return { date: dateStr, slots: [], note: SLOT_RULE_TEXT };
  }

  const dayStart = new Date(`${dateStr}T00:00:00`);
  const dayEnd = new Date(`${dateStr}T23:59:59.999`);
  const confirmed = await prisma.appointment.findMany({
    where: { status: 'CONFIRMADA', preferredAt: { gte: dayStart, lte: dayEnd } },
    select: { preferredAt: true },
  });
  const busy = new Set(confirmed.map((a) => a.preferredAt.getTime()));

  return {
    date: dateStr,
    slots: slots.map((slot) => ({ at: slot, available: !busy.has(slot.getTime()) })),
    note: SLOT_RULE_TEXT,
  };
};
