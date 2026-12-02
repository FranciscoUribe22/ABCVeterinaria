export const formatMoney = (value) => {
  const number = Number(value ?? 0);
  return number.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
};

export const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
