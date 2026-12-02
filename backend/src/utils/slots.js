export const SLOT_HOURS = [10, 11, 12, 13, 14, 16, 17, 18, 19];

export const SLOT_RULE_TEXT =
  'Solo lunes a viernes, en horarios de 10:00 a 15:00 y de 16:00 a 20:00 (cada hora)';

export const isWeekday = (date) => {
  const day = date.getDay();
  return day >= 1 && day <= 5;
};

export const isValidSlot = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return false;
  if (!isWeekday(date)) return false;
  if (date.getMinutes() !== 0 || date.getSeconds() !== 0 || date.getMilliseconds() !== 0) {
    return false;
  }
  return SLOT_HOURS.includes(date.getHours());
};

export const parseSlot = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const slotsForDate = (dateStr) => {
  const base = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(base.getTime()) || !isWeekday(base)) return [];
  return SLOT_HOURS.map((hour) => {
    const slot = new Date(base);
    slot.setHours(hour, 0, 0, 0);
    return slot;
  });
};

export const sameSlot = (a, b) => a.getTime() === b.getTime();
