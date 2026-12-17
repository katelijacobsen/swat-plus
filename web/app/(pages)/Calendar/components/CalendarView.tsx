"use client";

import { useState } from "react";
import {
  addDays,
  addMonths,
  formatMonth,
  formatWeekRange,
  getToday,
  parseDateKey,
} from "../utils/calendar";
import MonthView from "./MonthView";
import WeekView from "./WeekView";

type CalendarViewProps = {
  initialDate: string;
};

type View = "week" | "month";

const views = [
  { value: "week", label: "Uge" },
  { value: "month", label: "Måned" },
] as const;

const buttonClassName =
  "inline-flex h-9 shrink-0 items-center justify-center rounded border border-zinc-400 bg-white text-sm text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";

export default function CalendarView({ initialDate }: CalendarViewProps) {
  const [view, setView] = useState<View>("week");
  const [selectedDate, setSelectedDate] = useState(() => parseDateKey(initialDate));
  const [today, setToday] = useState(() => parseDateKey(initialDate));

  const title = view === "week" ? formatWeekRange(selectedDate) : formatMonth(selectedDate);
  const periodName = view === "week" ? "uge" : "måned";

  function changePeriod(direction: number) {
    setSelectedDate((date) =>
      view === "week" ? addDays(date, direction * 7) : addMonths(date, direction),
    );
  }

  function goToToday() {
    const currentDate = getToday();
    setToday(currentDate);
    setSelectedDate(currentDate);
  }

  return (
    <section
      aria-labelledby="calendar-title"
      className="min-w-0 rounded-md border border-zinc-400 bg-white text-zinc-950"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label={`Forrige ${periodName}`}
            onClick={() => changePeriod(-1)}
            className={`${buttonClassName} w-9`}
          >
            <span aria-hidden="true" className="text-2xl leading-none">‹</span>
          </button>

          <h2 id="calendar-title" aria-live="polite" aria-atomic="true" className="min-w-0 text-center">
            <span className="text-base font-semibold sm:text-xl">{title}</span>
          </h2>

          <button
            type="button"
            aria-label={`Næste ${periodName}`}
            onClick={() => changePeriod(1)}
            className={`${buttonClassName} w-9`}
          >
            <span aria-hidden="true" className="text-2xl leading-none">›</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-3 sm:gap-x-12">
          <button type="button" onClick={goToToday} className={`${buttonClassName} px-4`}>
            I dag
          </button>

          <div role="group" aria-label="Kalendervisning" className="inline-flex rounded border border-zinc-400">
            {views.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={view === option.value}
                onClick={() => setView(option.value)}
                className={`min-w-18 px-4 py-2 text-sm first:rounded-l last:rounded-r focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  view === option.value
                    ? "bg-blue-700 text-white hover:bg-blue-800"
                    : "bg-white text-zinc-950 hover:bg-zinc-100"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {view === "week" ? (
        <WeekView date={selectedDate} today={today} />
      ) : (
        <MonthView date={selectedDate} today={today} />
      )}
    </section>
  );
}
