import { prisma } from '../utils/prisma.js';
import { AppError } from '../utils/AppError.js';
import { publicUser } from '../utils/publicUser.js';
import { hashPassword } from '../utils/password.js';
import { emptyToNull } from '../utils/helpers.js';

const toDate = (value) => (value ? new Date(value) : null);

const petData = (data) => ({
  name: data.name,
  species: data.species,
  breed: emptyToNull(data.breed),
  sex: emptyToNull(data.sex),
  birthDate: toDate(data.birthDate),
  notes: emptyToNull(data.notes),
});

const sanitizeClient = (client) => ({
  userId: client.userId,
  notes: client.notes,
  user: publicUser(client.user),
  pets: client.pets,
});

export const listClients = async () => {
  const clients = await prisma.client.findMany({
    include: { user: true, pets: true },
    orderBy: { userId: 'asc' },
  });
  return clients.map(sanitizeClient);
};

export const getClient = async (userId) => {
  const client = await prisma.client.findUnique({
    where: { userId },
    include: {
      user: true,
      pets: { include: { expedientes: true } },
    },
  });
  if (!client) throw new AppError('Propietario no encontrado', 404);
  return sanitizeClient(client);
};

export const createOwnerWithPet = async ({ owner, pet }) => {
  const passwordHash = await hashPassword(owner.password);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        role: 'CLIENT',
        name: owner.name,
        email: owner.email.toLowerCase(),
        passwordHash,
        phone: emptyToNull(owner.phone),
        address: emptyToNull(owner.address),
      },
    });
    await tx.client.create({
      data: { userId: user.id, notes: emptyToNull(owner.notes) },
    });
    const petRow = await tx.pet.create({
      data: { clientId: user.id, ...petData(pet) },
    });
    await tx.expediente.create({
      data: { petId: petRow.id, status: 'ABIERTO' },
    });
    return tx.client.findUnique({
      where: { userId: user.id },
      include: { user: true, pets: { include: { expedientes: true } } },
    });
  });

  return sanitizeClient(result);
};

export const addPet = async (data) => {
  const client = await prisma.client.findUnique({ where: { userId: data.clientId } });
  if (!client) throw new AppError('Propietario no encontrado', 404);

  return prisma.$transaction(async (tx) => {
    const petRow = await tx.pet.create({ data: { clientId: data.clientId, ...petData(data) } });
    await tx.expediente.create({ data: { petId: petRow.id, status: 'ABIERTO' } });
    return tx.pet.findUnique({ where: { id: petRow.id }, include: { expedientes: true } });
  });
};

export const getPet = async (id) => {
  const pet = await prisma.pet.findUnique({
    where: { id },
    include: {
      client: { include: { user: true } },
      expedientes: {
        include: { serviceOrders: { include: { service: true } } },
        orderBy: { openedAt: 'desc' },
      },
    },
  });
  if (!pet) throw new AppError('Mascota no encontrada', 404);
  return { ...pet, client: sanitizeClient({ ...pet.client, pets: [] }) };
};

export const listExpedientes = async ({ status, petId } = {}) => {
  const where = {};
  if (status) where.status = status;
  if (petId) where.petId = petId;

  return prisma.expediente.findMany({
    where,
    include: {
      pet: { include: { client: { include: { user: true } } } },
      serviceOrders: { orderBy: { createdAt: 'desc' } },
    },
    orderBy: { openedAt: 'desc' },
  });
};

export const getExpediente = async (id) => {
  const expediente = await prisma.expediente.findUnique({
    where: { id },
    include: {
      pet: { include: { client: { include: { user: true } } } },
      serviceOrders: { include: { service: true }, orderBy: { createdAt: 'desc' } },
      invoices: { include: { items: true }, orderBy: { createdAt: 'desc' } },
    },
  });
  if (!expediente) throw new AppError('Expediente no encontrado', 404);
  return {
    ...expediente,
    pet: {
      ...expediente.pet,
      client: sanitizeClient({ ...expediente.pet.client, pets: [] }),
    },
  };
};

export const openExpediente = async ({ petId, notes }) => {
  const pet = await prisma.pet.findUnique({ where: { id: petId } });
  if (!pet) throw new AppError('Mascota no encontrada', 404);

  return prisma.expediente.create({
    data: { petId, notes: emptyToNull(notes), status: 'ABIERTO' },
  });
};

export const createOrder = async (expedienteId, employeeId, { serviceId, description }) => {
  const expediente = await prisma.expediente.findUnique({ where: { id: expedienteId } });
  if (!expediente) throw new AppError('Expediente no encontrado', 404);
  if (expediente.status === 'CERRADO') {
    throw new AppError('El expediente está cerrado', 400);
  }

  let finalServiceId = null;
  if (serviceId) {
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service || !service.active) throw new AppError('Servicio no disponible', 400);
    finalServiceId = serviceId;
  }

  return prisma.serviceOrder.create({
    data: {
      expedienteId,
      employeeId,
      serviceId: finalServiceId,
      description,
      status: 'ABIERTA',
    },
    include: { service: true },
  });
};

export const listOrders = async ({ expedienteId } = {}) => {
  const orders = await prisma.serviceOrder.findMany({
    where: expedienteId ? { expedienteId } : undefined,
    include: {
      service: true,
      employee: true,
      expediente: { include: { pet: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  return orders.map((order) => ({ ...order, employee: publicUser(order.employee) }));
};

export const closeOrder = async (id) => {
  const order = await prisma.serviceOrder.findUnique({ where: { id } });
  if (!order) throw new AppError('Orden de servicio no encontrada', 404);
  if (order.status === 'CERRADA') throw new AppError('La orden ya está cerrada', 400);

  return prisma.$transaction(async (tx) => {
    const updated = await tx.serviceOrder.update({
      where: { id },
      data: { status: 'CERRADA', closedAt: new Date() },
    });
    await tx.expediente.update({
      where: { id: order.expedienteId },
      data: { status: 'ATENDIDO' },
    });
    return updated;
  });
};
