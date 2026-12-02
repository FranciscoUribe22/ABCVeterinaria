import { asyncHandler } from '../utils/asyncHandler.js';
import { parseId } from '../utils/helpers.js';
import * as invoiceService from '../services/invoiceService.js';
import { createInvoiceSchema } from '../validators/invoiceValidators.js';

export const create = asyncHandler(async (req, res) => {
  const data = createInvoiceSchema.parse(req.body);
  const invoice = await invoiceService.createInvoice(data, req.user.id);
  res.status(201).json({ invoice });
});

export const list = asyncHandler(async (req, res) => {
  const { clientId, expedienteId } = req.query;
  const invoices = await invoiceService.listInvoices({
    clientId: clientId ? Number(clientId) : undefined,
    expedienteId: expedienteId ? Number(expedienteId) : undefined,
  });
  res.json({ invoices });
});

export const get = asyncHandler(async (req, res) => {
  const invoice = await invoiceService.getInvoice(parseId(req.params.id));
  res.json({ invoice });
});
