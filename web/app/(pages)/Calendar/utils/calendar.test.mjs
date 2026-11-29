import assert from "node:assert/strict";
import test from "node:test";
import {
  addDays,
  addMonths,
  formatMonth,
  formatWeekRange,
  getDateKey,
  getMonthDays,
  getToday,
  getWeekDays,
  getWeekNumber,
  isSameDay,
  isWeekend,
  parseDateKey,
  startOfWeek,
  TIME_SLOTS,
  WORK_END_HOUR,
  WORK_START_HOUR,
} from "./calendar.ts";

test("half-hour slots cover 09:00 to 16:00 without extending past closing", () => {
  assert.equal(WORK_START_HOUR, 9);
  assert.equal(WORK_END_HOUR, 16);
  assert.deepEqual(TIME_SLOTS, [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00",
    "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  ]);
  assert.equal(TIME_SLOTS.includes("16:00"), false);
});

test("Saturday and Sunday are weekends, including Sunday November 29", () => {
  const week = getWeekDays(new Date(2026, 10, 29));
  assert.deepEqual(week.map(isWeekend), [
    false,
    false,
    false,
    false,
    false,
    true,
    true,
  ]);
});

test("today follows Copenhagen's date in winter and summer", () => {
  assert.equal(
    getDateKey(getToday(new Date("2026-11-26T23:30:00Z"))),
    "2026-11-27",
  );
  assert.equal(
    getDateKey(getToday(new Date("2026-06-01T22:30:00Z"))),
    "2026-06-02",
  );
  assert.equal(
    getDateKey(getToday(new Date("2026-12-31T23:30:00Z"))),
    "2027-01-01",
  );
});

test("date keys parse into local calendar dates without a timezone shift", () => {
  const date = parseDateKey("2026-01-05");
  assert.equal(date.getFullYear(), 2026);
  assert.equal(date.getMonth(), 0);
  assert.equal(date.getDate(), 5);
  assert.equal(date.getHours(), 0);
  assert.equal(getDateKey(date), "2026-01-05");
});

test("Monday and Sunday belong to the same Monday-first week", () => {
  assert.equal(getDateKey(startOfWeek(new Date(2026, 10, 23))), "2026-11-23");
  assert.equal(getDateKey(startOfWeek(new Date(2026, 10, 29))), "2026-11-23");
  assert.deepEqual(getWeekDays(new Date(2026, 10, 27)).map(getDateKey), [
    "2026-11-23",
    "2026-11-24",
    "2026-11-25",
    "2026-11-26",
    "2026-11-27",
    "2026-11-28",
    "2026-11-29",
  ]);
});

test("weeks continue across December and January", () => {
  const days = getWeekDays(new Date(2027, 0, 1));
  assert.equal(getDateKey(days[0]), "2026-12-28");
  assert.equal(getDateKey(days[6]), "2027-01-03");
});

test("February in a leap year includes the 29th with complete week padding", () => {
  const days = getMonthDays(new Date(2024, 1, 15));
  assert.equal(days.length, 35);
  assert.equal(getDateKey(days[0]), "2024-01-29");
  assert.equal(getDateKey(days.at(-1)), "2024-03-03");
  assert.equal(days.filter((day) => day.getMonth() === 1).length, 29);
});

test("month grids support four and six weeks without unnecessary empty rows", () => {
  const february = getMonthDays(new Date(2021, 1, 10));
  assert.equal(february.length, 28);
  assert.equal(getDateKey(february[0]), "2021-02-01");
  assert.equal(getDateKey(february.at(-1)), "2021-02-28");

  const august = getMonthDays(new Date(2026, 7, 10));
  assert.equal(august.length, 42);
  assert.equal(getDateKey(august[0]), "2026-07-27");
  assert.equal(getDateKey(august.at(-1)), "2026-09-06");
});

test("month navigation clamps the day instead of skipping short months", () => {
  assert.equal(getDateKey(addMonths(new Date(2026, 0, 31), 1)), "2026-02-28");
  assert.equal(getDateKey(addMonths(new Date(2024, 0, 31), 1)), "2024-02-29");
  assert.equal(getDateKey(addMonths(new Date(2026, 2, 31), -1)), "2026-02-28");
  assert.equal(getDateKey(addMonths(new Date(2026, 11, 15), 1)), "2027-01-15");
});

test("day navigation crosses year and daylight-saving boundaries", () => {
  assert.equal(getDateKey(addDays(new Date(2026, 11, 31), 1)), "2027-01-01");
  assert.equal(getDateKey(addDays(new Date(2027, 0, 1), -1)), "2026-12-31");
  assert.equal(getDateKey(addDays(new Date(2026, 2, 29), 1)), "2026-03-30");
  assert.equal(getDateKey(addDays(new Date(2026, 9, 25), 1)), "2026-10-26");
});

test("ISO week numbers handle week-years and daylight saving", () => {
  assert.equal(getWeekNumber(new Date(2021, 0, 1)), 53);
  assert.equal(getWeekNumber(new Date(2021, 0, 4)), 1);
  assert.equal(getWeekNumber(new Date(2024, 11, 30)), 1);
  assert.equal(getWeekNumber(new Date(2026, 10, 27)), 48);
  assert.equal(getWeekNumber(new Date(2026, 2, 29)), 13);
  assert.equal(getWeekNumber(new Date(2026, 2, 30)), 14);
  assert.equal(getWeekNumber(new Date(2026, 9, 25)), 43);
  assert.equal(getWeekNumber(new Date(2026, 9, 26)), 44);
});

test("Danish labels include both months or years when a week crosses them", () => {
  assert.equal(formatWeekRange(new Date(2026, 10, 27)), "23.–29. nov. 2026");
  assert.equal(formatWeekRange(new Date(2026, 10, 30)), "30. nov.–6. dec. 2026");
  assert.equal(
    formatWeekRange(new Date(2027, 0, 1)),
    "28. dec. 2026–3. jan. 2027",
  );
  assert.equal(formatMonth(new Date(2026, 10, 27)), "november 2026");
});

test("same-day comparison ignores time but includes month and year", () => {
  assert.equal(
    isSameDay(new Date(2026, 10, 27, 8), new Date(2026, 10, 27, 17)),
    true,
  );
  assert.equal(isSameDay(new Date(2026, 10, 27), new Date(2026, 11, 27)), false);
  assert.equal(isSameDay(new Date(2026, 10, 27), new Date(2027, 10, 27)), false);
});

test("calendar calculations do not mutate their input", () => {
  const original = new Date(2026, 10, 27, 14, 30);
  const originalTime = original.getTime();

  for (const calculate of [
    (date) => addDays(date, 7),
    (date) => addMonths(date, 1),
    startOfWeek,
    getWeekDays,
    getMonthDays,
    getWeekNumber,
    formatWeekRange,
  ]) {
    calculate(original);
    assert.equal(original.getTime(), originalTime);
  }
});
