import { prisma } from '../utils/prisma.js';
import { AppError } from '../utils/AppError.js';

const parseRange = ({ from, to }) => {
  const now = new Date();
  const start = from ? new Date(`${from}T00:00:00`) : new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const end = to ? new Date(`${to}T23:59:59.999`) : now;

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new AppError('Rango de fechas inválido', 400);
  }
  if (start > end) throw new AppError('La fecha inicial no puede ser mayor que la final', 400);
  return { start, end };
};

const dateKey = (date) => new Date(date).toISOString().slice(0, 10);

export const getStats = async (query) => {
  const { start, end } = parseRange(query);
  const range = { gte: start, lte: end };

  const [totals, invoices, paymentGroups] = await Promise.all([
    prisma.invoice.aggregate({
      where: { createdAt: range, status: { not: 'CANCELADA' } },
      _sum: { subtotal: true, ivaAmount: true, total: true },
      _count: { _all: true },
    }),
    prisma.invoice.findMany({
      where: { createdAt: range, status: { not: 'CANCELADA' } },
      select: { id: true, total: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.invoice.groupBy({
      by: ['paymentMethod'],
      where: { createdAt: range, status: { not: 'CANCELADA' } },
      _sum: { total: true },
      _count: { _all: true },
    }),
  ]);

  const byDay = new Map();
  for (const invoice of invoices) {
    const key = dateKey(invoice.createdAt);
    const entry = byDay.get(key) || { date: key, count: 0, total: 0 };
    entry.count += 1;
    entry.total += Number(invoice.total);
    byDay.set(key, entry);
  }
  const salesByDay = [...byDay.values()].map((d) => ({ ...d, total: Math.round(d.total * 100) / 100 }));

  const invoiceRangeFilter = { createdAt: range, status: { not: 'CANCELADA' } };

  const [productGroups, serviceGroups, orderTotals, serviceOrderGroups] = await Promise.all([
    prisma.invoiceItem.groupBy({
      by: ['productId'],
      where: { itemType: 'PRODUCT', productId: { not: null }, invoice: invoiceRangeFilter },
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { lineTotal: 'desc' } },
      take: 5,
    }),
    prisma.invoiceItem.groupBy({
      by: ['serviceId'],
      where: { itemType: 'SERVICE', serviceId: { not: null }, invoice: invoiceRangeFilter },
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { lineTotal: 'desc' } },
      take: 5,
    }),
    prisma.serviceOrder.groupBy({
      by: ['status'],
      where: { createdAt: range },
      _count: { _all: true },
    }),
    prisma.serviceOrder.groupBy({
      by: ['serviceId'],
      where: { createdAt: range },
      _count: { _all: true },
    }),
  ]);

  const productIds = productGroups.map((g) => g.productId).filter(Boolean);
  const serviceIds = [
    ...new Set([
      ...serviceGroups.map((g) => g.serviceId).filter(Boolean),
      ...serviceOrderGroups.map((g) => g.serviceId).filter(Boolean),
    ]),
  ];

  const [products, services] = await Promise.all([
    prisma.product.findMany({ where: { id: { in: productIds } } }),
    prisma.service.findMany({ where: { id: { in: serviceIds } } }),
  ]);
  const productById = new Map(products.map((p) => [p.id, p.name]));
  const serviceById = new Map(services.map((s) => [s.id, s.name]));

  const topProducts = productGroups.map((g) => ({
    productId: g.productId,
    name: productById.get(g.productId) || `Producto #${g.productId}`,
    quantity: g._sum.quantity || 0,
    revenue: Number(g._sum.lineTotal || 0),
  }));

  const topServices = serviceGroups.map((g) => ({
    serviceId: g.serviceId,
    name: serviceById.get(g.serviceId) || `Servicio #${g.serviceId}`,
    quantity: g._sum.quantity || 0,
    revenue: Number(g._sum.lineTotal || 0),
  }));

  const ordersByStatus = { ABIERTA: 0, CERRADA: 0 };
  for (const group of orderTotals) ordersByStatus[group.status] = group._count._all;

  const servicesOffered = serviceOrderGroups
    .map((g) => ({
      serviceId: g.serviceId,
      name: g.serviceId ? serviceById.get(g.serviceId) || `Servicio #${g.serviceId}` : 'Sin servicio',
      count: g._count._all,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    range: { from: dateKey(start), to: dateKey(end) },
    totals: {
      revenue: Number(totals._sum.total || 0),
      subtotal: Number(totals._sum.subtotal || 0),
      iva: Number(totals._sum.ivaAmount || 0),
      invoiceCount: totals._count._all,
      ordersOpened: ordersByStatus.ABIERTA,
      ordersClosed: ordersByStatus.CERRADA,
    },
    salesByDay,
    topProducts,
    topServices,
    servicesOffered,
    paymentMethods: paymentGroups.map((g) => ({
      method: g.paymentMethod,
      count: g._count._all,
      total: Number(g._sum.total || 0),
    })),
  };
};
