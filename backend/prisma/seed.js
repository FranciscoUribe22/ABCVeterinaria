import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const rounds = Number(process.env.BCRYPT_ROUNDS || 10);

async function upsertUser({ name, email, password, role, phone, address }) {
  const passwordHash = await bcrypt.hash(password, rounds);
  return prisma.user.upsert({
    where: { email },
    update: { name, role, phone, address, active: true },
    create: { name, email, passwordHash, role, phone, address },
  });
}

async function main() {
  const admin = await upsertUser({
    name: 'Administrador General',
    email: 'admin@abcveterinaria.com',
    password: 'admin123',
    role: 'ADMIN',
    phone: '555-100-0001',
    address: 'Av. Central 100, CDMX',
  });

  const employee = await upsertUser({
    name: 'Dr. Empleado Demo',
    email: 'empleado@abcveterinaria.com',
    password: 'empleado123',
    role: 'EMPLOYEE',
    phone: '555-100-0002',
    address: 'Calle Clínica 45, CDMX',
  });

  await prisma.employee.upsert({
    where: { userId: employee.id },
    update: { position: 'Veterinario' },
    create: { userId: employee.id, position: 'Veterinario' },
  });

  const client = await upsertUser({
    name: 'Cliente Demo',
    email: 'cliente@abcveterinaria.com',
    password: 'cliente123',
    role: 'CLIENT',
    phone: '555-100-0003',
    address: 'Calle Mascotas 22, CDMX',
  });

  await prisma.client.upsert({
    where: { userId: client.id },
    update: {},
    create: { userId: client.id, notes: 'Cliente de demostración' },
  });

  const products = [
    { sku: 'ALI-001', name: 'Alimento para perro 5kg', description: 'Croquetas premium', price: 450.0, stock: 30 },
    { sku: 'ALI-002', name: 'Alimento para gato 3kg', description: 'Croquetas de pollo', price: 320.0, stock: 25 },
    { sku: 'MED-001', name: 'Antipulgas', description: 'Tratamiento mensual', price: 180.0, stock: 40 },
    { sku: 'ACC-001', name: 'Collar ajustable', description: 'Collar de nylon', price: 95.0, stock: 15 },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: { name: p.name, description: p.description, price: p.price, stock: p.stock, active: true },
      create: { ...p },
    });
  }

  const services = [
    { name: 'Consulta general', description: 'Revisión clínica general', price: 350.0 },
    { name: 'Vacunación', description: 'Aplicación de vacunas', price: 250.0 },
    { name: 'Baño y estética', description: 'Baño y corte de uñas', price: 200.0 },
    { name: 'Desparasitación', description: 'Tratamiento antiparasitario', price: 300.0 },
  ];

  for (const s of services) {
    const existing = await prisma.service.findFirst({ where: { name: s.name } });
    if (existing) {
      await prisma.service.update({ where: { id: existing.id }, data: { ...s, active: true } });
    } else {
      await prisma.service.create({ data: { ...s } });
    }
  }

  console.log('Seed completado. Cuentas demo:');
  console.log(`  Admin:     ${admin.email} / admin123`);
  console.log(`  Empleado:  ${employee.email} / empleado123`);
  console.log(`  Cliente:   ${client.email} / cliente123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
