import { prisma } from '../utils/prisma.js';

export const publicProducts = async () =>
  prisma.product.findMany({ where: { active: true }, orderBy: { name: 'asc' } });

export const publicServices = async () =>
  prisma.service.findMany({ where: { active: true }, orderBy: { name: 'asc' } });
