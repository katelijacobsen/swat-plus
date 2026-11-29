export const WEEKDAYS = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];
export const WORK_START_HOUR = 9;
export const WORK_END_HOUR = 16;
export const TIME_SLOTS = Array.from(
  { length: (WORK_END_HOUR - WORK_START_HOUR) * 2 },
  (_, index) => {
    const hour = WORK_START_HOUR + Math.floor(index / 2);
    const minutes = index % 2 === 0 ? "00" : "30";
    return `${String(hour).padStart(2, "0")}:${minutes}`;
  },
);

export function getToday(now: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Copenhagen",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);

  return new Date(year, month - 1, day);
}

export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export function addMonths(date: Date, amount: number): Date {
  const targetMonth = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  const lastDay = new Date(
    targetMonth.getFullYear(),
    targetMonth.getMonth() + 1,
    0,
  ).getDate();

  return new Date(
    targetMonth.getFullYear(),
    targetMonth.getMonth(),
    Math.min(date.getDate(), lastDay),
  );
}

export function startOfWeek(date: Date): Date {
  // JavaScript starts with Sunday (0); this calendar starts with Monday (0).
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return addDays(date, -daysSinceMonday);
}

export function getWeekDays(date: Date): Date[] {
  const monday = startOfWeek(date);
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

export function getMonthDays(date: Date): Date[] {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  const firstMonday = startOfWeek(firstDay);
  const leadingDays = (firstDay.getDay() + 6) % 7;
  const totalDays = Math.ceil((leadingDays + lastDay.getDate()) / 7) * 7;

  return Array.from({ length: totalDays }, (_, index) =>
    addDays(firstMonday, index),
  );
}

export function isSameDay(first: Date, second: Date): boolean {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

export function isWeekend(date: Date): boolean {
  return date.getDay() === 0 || date.getDay() === 6;
}

export function getDateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function getWeekNumber(date: Date): number {
  // ISO weeks belong to the year of their Thursday. UTC avoids DST offsets.
  const thursday = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
  const weekday = thursday.getUTCDay() || 7;
  thursday.setUTCDate(thursday.getUTCDate() + 4 - weekday);

  const yearStart = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1));
  const daysSinceYearStart =
    (thursday.getTime() - yearStart.getTime()) / 86_400_000;

  return Math.ceil((daysSinceYearStart + 1) / 7);
}

export function formatWeekRange(date: Date): string {
  const firstDay = startOfWeek(date);
  const lastDay = addDays(firstDay, 6);
  const shortMonth = new Intl.DateTimeFormat("da-DK", { month: "short" });
  const firstMonth = shortMonth.format(firstDay);
  const lastMonth = shortMonth.format(lastDay);
  const firstYear = firstDay.getFullYear();
  const lastYear = lastDay.getFullYear();

  if (firstYear !== lastYear) {
    return `${firstDay.getDate()}. ${firstMonth} ${firstYear}–${lastDay.getDate()}. ${lastMonth} ${lastYear}`;
  }

  if (firstDay.getMonth() !== lastDay.getMonth()) {
    return `${firstDay.getDate()}. ${firstMonth}–${lastDay.getDate()}. ${lastMonth} ${lastYear}`;
  }

  return `${firstDay.getDate()}.–${lastDay.getDate()}. ${lastMonth} ${lastYear}`;
}

export function formatMonth(date: Date): string {
  return new Intl.DateTimeFormat("da-DK", {
    month: "long",
    year: "numeric",
  }).format(date);
}
