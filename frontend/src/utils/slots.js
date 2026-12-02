export const SLOT_HOURS = [10, 11, 12, 13, 14, 16, 17, 18, 19];

export const SLOT_RULE_TEXT =
  'Solo lunes a viernes, de 10:00 a 15:00 y de 16:00 a 20:00 (cada hora)';

export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
};

export const isWeekdayStr = (dateStr) => {
  if (!dateStr) return false;
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return false;
  const day = d.getDay();
  return day >= 1 && day <= 5;
};

export const slotValue = (dateStr, hour) =>
  `${dateStr}T${String(Number(hour)).padStart(2, '0')}:00:00`;

export const hourLabel = (hour) => `${String(hour).padStart(2, '0')}:00`;
