import { asyncHandler } from '../utils/asyncHandler.js';
import { parseId } from '../utils/helpers.js';
import * as employeeService from '../services/employeeService.js';
import * as productService from '../services/productService.js';
import * as serviceService from '../services/serviceService.js';
import {
  createEmployeeSchema,
  updateEmployeeSchema,
  productSchema,
  productUpdateSchema,
  serviceSchema,
  serviceUpdateSchema,
} from '../validators/adminValidators.js';

const includeInactive = (req) => req.query.includeInactive === 'true';

// Empleados
export const listEmployees = asyncHandler(async (req, res) => {
  res.json({ employees: await employeeService.listEmployees() });
});

export const createEmployee = asyncHandler(async (req, res) => {
  const data = createEmployeeSchema.parse(req.body);
  const employee = await employeeService.createEmployee(data);
  res.status(201).json({ employee });
});

export const updateEmployee = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const data = updateEmployeeSchema.parse(req.body);
  const employee = await employeeService.updateEmployee(id, data);
  res.json({ employee });
});

export const deleteEmployee = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  res.json(await employeeService.deactivateEmployee(id));
});

// Productos
export const listProducts = asyncHandler(async (req, res) => {
  res.json({ products: await productService.listProducts({ includeInactive: includeInactive(req) }) });
});

export const createProduct = asyncHandler(async (req, res) => {
  const data = productSchema.parse(req.body);
  const product = await productService.createProduct(data);
  res.status(201).json({ product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const data = productUpdateSchema.parse(req.body);
  const product = await productService.updateProduct(id, data);
  res.json({ product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  res.json(await productService.deleteProduct(id));
});

// Servicios
export const listServices = asyncHandler(async (req, res) => {
  res.json({ services: await serviceService.listServices({ includeInactive: includeInactive(req) }) });
});

export const createService = asyncHandler(async (req, res) => {
  const data = serviceSchema.parse(req.body);
  const service = await serviceService.createService(data);
  res.status(201).json({ service });
});

export const updateService = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const data = serviceUpdateSchema.parse(req.body);
  const service = await serviceService.updateService(id, data);
  res.json({ service });
});

export const deleteService = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  res.json(await serviceService.deleteService(id));
});
