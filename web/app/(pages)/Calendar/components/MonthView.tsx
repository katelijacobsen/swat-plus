import { formatMonth, getDateKey, getMonthDays, isSameDay, isWeekend, WEEKDAYS } from "../utils/calendar";
import CalendarDate from "./CalendarDate";

type MonthViewProps = {
  date: Date;
  today: Date;
};

export default function MonthView({ date, today }: MonthViewProps) {
  const days = getMonthDays(date);
  const weeks: Date[][] = [];

  for (let index = 0; index < days.length; index += 7) {
    weeks.push(days.slice(index, index + 7));
  }

  function dayBackground(day: Date) {
    if (isWeekend(day)) return "bg-zinc-200";
    if (isSameDay(day, today)) return "bg-blue-50";
    return day.getMonth() === date.getMonth() ? "bg-white" : "bg-zinc-100";
  }

  return (
    <div role="region" aria-label="Månedskalender" tabIndex={0} className="overflow-x-auto rounded-b-md focus-visible:outline-2 focus-visible:outline-blue-700">
      <table className="w-full min-w-[28rem] table-fixed border-collapse text-sm">
        <caption className="sr-only">{formatMonth(date)}</caption>
        <thead>
          <tr>
            {WEEKDAYS.map((weekday, index) => (
              <th
                key={weekday}
                scope="col"
                className={`border-t border-b border-zinc-300 py-2 font-semibold ${index >= 5 ? "bg-zinc-200 text-zinc-600" : "bg-white"}`}
              >
                {weekday}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={getDateKey(week[0])} className="border-b border-zinc-300 last:border-b-0">
              {week.map((day) => {
                const isCurrentMonth = day.getMonth() === date.getMonth();

                return (
                  <td
                    key={getDateKey(day)}
                    className={`h-14 border-r border-zinc-300 p-1.5 text-right align-top last:border-r-0 ${dayBackground(day)}`}
                  >
                    <CalendarDate date={day} today={today} muted={!isCurrentMonth} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
