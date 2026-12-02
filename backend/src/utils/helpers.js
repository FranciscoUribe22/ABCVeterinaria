import { AppError } from './AppError.js';

export const parseId = (value) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Identificador inválido', 400);
  }
  return id;
};

export const emptyToNull = (value) =>
  value === undefined || value === '' ? null : value;
