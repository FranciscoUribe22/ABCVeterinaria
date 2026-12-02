import { asyncHandler } from '../utils/asyncHandler.js';
import { parseId } from '../utils/helpers.js';
import * as appointmentService from '../services/appointmentService.js';
import {
  createAppointmentSchema,
  updateAppointmentStatusSchema,
  proposeOptionsSchema,
  chooseOptionSchema,
} from '../validators/appointmentValidators.js';

export const create = asyncHandler(async (req, res) => {
  const data = createAppointmentSchema.parse(req.body);
  const appointment = await appointmentService.createAppointment(req.user.id, data);
  res.status(201).json({ appointment });
});

export const listMine = asyncHandler(async (req, res) => {
  const appointments = await appointmentService.listForClient(req.user.id);
  res.json({ appointments });
});

export const cancel = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.cancelAppointment(req.user.id, parseId(req.params.id));
  res.json({ appointment, message: 'Cita cancelada' });
});

export const listAll = asyncHandler(async (req, res) => {
  const appointments = await appointmentService.listAll({ status: req.query.status });
  res.json({ appointments });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = updateAppointmentStatusSchema.parse(req.body);
  const appointment = await appointmentService.updateStatus(parseId(req.params.id), status);
  res.json({ appointment });
});

export const propose = asyncHandler(async (req, res) => {
  const { options } = proposeOptionsSchema.parse(req.body);
  const appointment = await appointmentService.proposeOptions(parseId(req.params.id), options);
  res.json({ appointment, message: 'Se propusieron 3 fechas al cliente' });
});

export const choose = asyncHandler(async (req, res) => {
  const { optionId } = chooseOptionSchema.parse(req.body);
  const appointment = await appointmentService.chooseOption(
    req.user.id,
    parseId(req.params.id),
    optionId,
  );
  res.json({ appointment, message: 'Cita confirmada' });
});

export const availability = asyncHandler(async (req, res) => {
  const data = await appointmentService.getAvailability(req.query.date || '');
  res.json(data);
});
