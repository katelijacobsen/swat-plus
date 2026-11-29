import {
  getDateKey,
  getWeekDays,
  getWeekNumber,
  isSameDay,
  isWeekend,
  TIME_SLOTS,
  WEEKDAYS,
  WORK_END_HOUR,
  WORK_START_HOUR,
} from "../utils/calendar";
import CalendarDate from "./CalendarDate";

type WeekViewProps = {
  date: Date;
  today: Date;
};

export default function WeekView({ date, today }: WeekViewProps) {
  const days = getWeekDays(date);
  const weekNumber = getWeekNumber(date);

  function dayBackground(day: Date) {
    if (isWeekend(day)) return "bg-zinc-200 text-zinc-600";
    if (isSameDay(day, today)) return "bg-blue-50";
    return "bg-white";
  }

  return (
    <div role="region" aria-label="Ugekalender" tabIndex={0} className="overflow-x-auto rounded-b-md focus-visible:outline-2 focus-visible:outline-blue-700">
      <table className="w-full min-w-[40rem] table-fixed border-collapse text-sm">
        <caption className="sr-only">
          Uge {weekNumber}, klokken {WORK_START_HOUR} til {WORK_END_HOUR}. Lukket i weekenden.
        </caption>
        <thead>
          <tr>
            <th scope="col" className="w-14 border-t border-r border-b border-zinc-300 py-2 sm:w-16">
              <span className="font-normal text-zinc-600">Uge </span>
              <span className="font-semibold">{weekNumber}</span>
            </th>
            {days.map((day, index) => (
              <th
                key={getDateKey(day)}
                scope="col"
                className={`border-t border-r border-b border-zinc-300 py-2 last:border-r-0 ${dayBackground(day)}`}
              >
                <div className="flex items-center justify-center gap-1">
                  <span className="font-semibold">{WEEKDAYS[index]}</span>
                  <CalendarDate date={day} today={today} />
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TIME_SLOTS.map((time) => (
            <tr
              key={time}
              className={`h-7 border-b border-zinc-300 ${time.endsWith(":00") ? "border-dashed" : "border-solid"}`}
            >
              <th
                scope="row"
                className={`border-r border-zinc-300 px-2 py-0 text-right font-normal tabular-nums ${time.endsWith(":30") ? "text-zinc-600" : "text-zinc-950"}`}
              >
                {time}
              </th>
              {days.map((day) => (
                <td
                  key={getDateKey(day)}
                  className={`border-r border-zinc-300 last:border-r-0 ${dayBackground(day)}`}
                />
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="border-r border-zinc-300 px-2 py-1 text-right font-normal tabular-nums">
              {WORK_END_HOUR}:00
            </th>
            {days.map((day) => (
              <td
                key={getDateKey(day)}
                className={`border-r border-zinc-300 last:border-r-0 ${dayBackground(day)}`}
              />
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
