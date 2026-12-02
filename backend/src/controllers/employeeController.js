import { asyncHandler } from '../utils/asyncHandler.js';
import { parseId } from '../utils/helpers.js';
import * as employeeService from '../services/employeeService.js';
import {
  createOwnerPetSchema,
  addPetSchema,
  expedienteSchema,
  orderSchema,
} from '../validators/employeeValidators.js';

export const listClients = asyncHandler(async (req, res) => {
  res.json({ clients: await employeeService.listClients() });
});

export const getClient = asyncHandler(async (req, res) => {
  const client = await employeeService.getClient(parseId(req.params.id));
  res.json({ client });
});

export const createOwnerPet = asyncHandler(async (req, res) => {
  const data = createOwnerPetSchema.parse(req.body);
  const client = await employeeService.createOwnerWithPet(data);
  res.status(201).json({ client });
});

export const addPet = asyncHandler(async (req, res) => {
  const data = addPetSchema.parse(req.body);
  const pet = await employeeService.addPet(data);
  res.status(201).json({ pet });
});

export const getPet = asyncHandler(async (req, res) => {
  const pet = await employeeService.getPet(parseId(req.params.id));
  res.json({ pet });
});

export const listExpedientes = asyncHandler(async (req, res) => {
  const { status, petId } = req.query;
  const expedientes = await employeeService.listExpedientes({
    status,
    petId: petId ? Number(petId) : undefined,
  });
  res.json({ expedientes });
});

export const getExpediente = asyncHandler(async (req, res) => {
  const expediente = await employeeService.getExpediente(parseId(req.params.id));
  res.json({ expediente });
});

export const openExpediente = asyncHandler(async (req, res) => {
  const data = expedienteSchema.parse(req.body);
  const expediente = await employeeService.openExpediente(data);
  res.status(201).json({ expediente });
});

export const createOrder = asyncHandler(async (req, res) => {
  const expedienteId = parseId(req.params.id);
  const data = orderSchema.parse(req.body);
  const order = await employeeService.createOrder(expedienteId, req.user.id, data);
  res.status(201).json({ order });
});

export const listOrders = asyncHandler(async (req, res) => {
  const { expedienteId } = req.query;
  const orders = await employeeService.listOrders({
    expedienteId: expedienteId ? Number(expedienteId) : undefined,
  });
  res.json({ orders });
});

export const closeOrder = asyncHandler(async (req, res) => {
  const order = await employeeService.closeOrder(parseId(req.params.id));
  res.json({ order, message: 'Orden cerrada; expediente marcado como atendido' });
});
