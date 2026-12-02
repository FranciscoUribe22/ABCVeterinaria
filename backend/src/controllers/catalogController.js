import { asyncHandler } from '../utils/asyncHandler.js';
import * as catalogService from '../services/catalogService.js';

export const products = asyncHandler(async (req, res) => {
  res.json({ products: await catalogService.publicProducts() });
});

export const services = asyncHandler(async (req, res) => {
  res.json({ services: await catalogService.publicServices() });
});
