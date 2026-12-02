import { prisma } from '../utils/prisma.js';
import { hashPassword } from '../utils/password.js';
import { publicUser } from '../utils/publicUser.js';
import { AppError } from '../utils/AppError.js';
import { emptyToNull } from '../utils/helpers.js';

const employeeInclude = { employee: true };

export const listEmployees = async () => {
  const users = await prisma.user.findMany({
    where: { role: 'EMPLOYEE' },
    include: employeeInclude,
    orderBy: { id: 'asc' },
  });
  return users.map(publicUser);
};

const findEmployee = async (id) => {
  const user = await prisma.user.findUnique({ where: { id }, include: employeeInclude });
  if (!user || user.role !== 'EMPLOYEE') throw new AppError('Empleado no encontrado', 404);
  return user;
};

export const createEmployee = async (data) => {
  const passwordHash = await hashPassword(data.password);
  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        role: 'EMPLOYEE',
        name: data.name,
        email: data.email.toLowerCase(),
        passwordHash,
        phone: emptyToNull(data.phone),
        address: emptyToNull(data.address),
      },
    });
    await tx.employee.create({
      data: { userId: user.id, position: data.position },
    });
    return tx.user.findUnique({ where: { id: user.id }, include: employeeInclude });
  });
  return publicUser(created);
};

export const updateEmployee = async (id, data) => {
  await findEmployee(id);

  const userData = {};
  if (data.name !== undefined) userData.name = data.name;
  if (data.email !== undefined) userData.email = data.email.toLowerCase();
  if (data.phone !== undefined) userData.phone = emptyToNull(data.phone);
  if (data.address !== undefined) userData.address = emptyToNull(data.address);
  if (data.active !== undefined) userData.active = data.active;
  if (data.password) userData.passwordHash = await hashPassword(data.password);

  const updated = await prisma.$transaction(async (tx) => {
    if (Object.keys(userData).length > 0) {
      await tx.user.update({ where: { id }, data: userData });
    }
    if (data.position !== undefined) {
      await tx.employee.upsert({
        where: { userId: id },
        update: { position: data.position },
        create: { userId: id, position: data.position },
      });
    }
    return tx.user.findUnique({ where: { id }, include: employeeInclude });
  });

  return publicUser(updated);
};

export const deactivateEmployee = async (id) => {
  await findEmployee(id);
  await prisma.user.update({ where: { id }, data: { active: false } });
  return { message: 'Empleado dado de baja', active: false };
};
