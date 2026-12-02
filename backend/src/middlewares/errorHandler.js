import { AppError } from '../utils/AppError.js';

export const notFound = (req, res, next) => {
  next(new AppError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404));
};

export const errorHandler = (err, req, res, _next) => {
  if (err?.name === 'ZodError') {
    return res.status(422).json({
      error: 'Datos inválidos',
      details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }

  if (err?.code === 'P2002') {
    const fields = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : err.meta?.target;
    return res.status(409).json({ error: `Valor duplicado${fields ? `: ${fields}` : ''}` });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({ error: 'Registro no encontrado' });
  }

  if (err?.code === 'P2003') {
    return res.status(409).json({ error: 'No se puede completar: existen registros relacionados' });
  }

  const statusCode = err.statusCode || 500;
  const payload = {
    error: err.message || 'Error interno del servidor',
  };

  if (err.details) payload.details = err.details;
  if (process.env.NODE_ENV !== 'production' && statusCode >= 500) {
    payload.stack = err.stack;
  }

  if (statusCode >= 500) {
    console.error('[error]', err);
  }

  res.status(statusCode).json(payload);
};
