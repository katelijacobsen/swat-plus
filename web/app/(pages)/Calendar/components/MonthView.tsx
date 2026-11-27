import { formatMonth, getDateKey, getMonthDays, isSameDay, WEEKDAYS } from "../utils/calendar";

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

  return (
    <div role="region" aria-label="Månedskalender" tabIndex={0} className="overflow-x-auto rounded-b-md focus-visible:outline-2 focus-visible:outline-blue-700">
      <table className="w-full min-w-[28rem] table-fixed border-collapse text-sm">
        <caption className="sr-only">{formatMonth(date)}</caption>
        <thead>
          <tr>
            {WEEKDAYS.map((weekday) => (
              <th key={weekday} scope="col" className="border-t border-b border-zinc-300 py-3 font-semibold">
                {weekday}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={getDateKey(week[0])} className="border-b border-zinc-300 last:border-b-0">
              {week.map((day) => {
                const isToday = isSameDay(day, today);
                const isCurrentMonth = day.getMonth() === date.getMonth();

                return (
                  <td
                    key={getDateKey(day)}
                    className={`h-24 border-r border-zinc-300 p-2 align-top last:border-r-0 sm:h-28 ${
                      isToday ? "bg-blue-50" : isCurrentMonth ? "bg-white" : "bg-zinc-100"
                    }`}
                  >
                    <time
                      dateTime={getDateKey(day)}
                      aria-current={isToday ? "date" : undefined}
                      className={`ml-auto flex size-8 items-center justify-center rounded-full text-base ${
                        isToday
                          ? "bg-blue-700 text-white"
                          : isCurrentMonth ? "text-zinc-950" : "text-zinc-500"
                      }`}
                    >
                      {day.getDate()}
                    </time>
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
