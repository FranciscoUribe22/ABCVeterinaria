import { prisma } from '../utils/prisma.js';
import { verifyPassword, hashPassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';
import { publicUser } from '../utils/publicUser.js';

export const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { employee: true, client: { include: { pets: true } } },
  });

  if (!user || !user.active) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    throw new AppError('Credenciales inválidas', 401);
  }

  return { token: signToken(user), user: publicUser(user) };
};

export const getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { employee: true, client: { include: { pets: true } } },
  });
  if (!user) throw new AppError('Usuario no encontrado', 404);
  return publicUser(user);
};

export const registerClient = async (data) => {
  const passwordHash = await hashPassword(data.password);
  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        role: 'CLIENT',
        name: data.name,
        email: data.email.toLowerCase(),
        passwordHash,
        phone: data.phone || null,
        address: data.address || null,
      },
    });
    await tx.client.create({ data: { userId: created.id } });
    return tx.user.findUnique({
      where: { id: created.id },
      include: { employee: true, client: { include: { pets: true } } },
    });
  });
  return { token: signToken(user), user: publicUser(user) };
};

export const changeOwnPassword = async (userId, { currentPassword, newPassword }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError('Usuario no encontrado', 404);

  const ok = await verifyPassword(currentPassword, user.passwordHash);
  if (!ok) throw new AppError('La contraseña actual es incorrecta', 400);

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  return { message: 'Contraseña actualizada' };
};

export const updateOwnProfile = async (userId, data) => {
  const allowed = ['name', 'email', 'phone', 'address'];
  const payload = {};
  for (const key of allowed) {
    if (data[key] !== undefined) payload[key] = data[key];
  }
  if (Object.keys(payload).length === 0) {
    throw new AppError('No hay campos para actualizar', 400);
  }
  if (payload.email) payload.email = payload.email.toLowerCase();

  const updated = await prisma.user.update({ where: { id: userId }, data: payload });
  return publicUser(updated);
};
