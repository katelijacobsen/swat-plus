import {
  getDateKey,
  getWeekDays,
  getWeekNumber,
  HOURS,
  isSameDay,
  WEEKDAYS,
} from "../utils/calendar";

type WeekViewProps = {
  date: Date;
  today: Date;
};

export default function WeekView({ date, today }: WeekViewProps) {
  const days = getWeekDays(date);

  function dayBackground(day: Date, index: number) {
    if (isSameDay(day, today)) return "bg-blue-50";
    return index >= 5 ? "bg-zinc-50" : "bg-white";
  }

  return (
    <div role="region" aria-label="Ugekalender" tabIndex={0} className="overflow-x-auto rounded-b-md focus-visible:outline-2 focus-visible:outline-blue-700">
      <table className="w-full min-w-[40rem] table-fixed border-collapse text-sm">
        <caption className="sr-only">Uge {getWeekNumber(date)}, klokken 08 til 18</caption>
        <thead>
          <tr>
            <th scope="col" className="w-14 border-t border-r border-b border-zinc-300 py-3 sm:w-16">
              <span className="block font-normal text-zinc-600">Uge</span>
              <span className="block text-xl font-semibold">{getWeekNumber(date)}</span>
            </th>
            {days.map((day, index) => (
              <th
                key={getDateKey(day)}
                scope="col"
                className={`border-t border-r border-b border-zinc-300 py-2 last:border-r-0 ${dayBackground(day, index)}`}
              >
                <span className="block font-semibold">{WEEKDAYS[index]}</span>
                <time
                  dateTime={getDateKey(day)}
                  aria-current={isSameDay(day, today) ? "date" : undefined}
                  className={`mx-auto mt-1 flex size-8 items-center justify-center rounded-full text-lg font-normal ${
                    isSameDay(day, today) ? "bg-blue-700 text-white" : "text-zinc-950"
                  }`}
                >
                  {day.getDate()}
                </time>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HOURS.map((hour) => (
            <tr key={hour} className="h-12 border-b border-zinc-300 last:border-b-0">
              <th scope="row" className="border-r border-zinc-300 px-2 pt-2 text-right align-top font-normal tabular-nums">
                {String(hour).padStart(2, "0")}:00
              </th>
              {days.map((day, index) => (
                <td
                  key={getDateKey(day)}
                  className={`border-r border-zinc-300 last:border-r-0 ${dayBackground(day, index)}`}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
