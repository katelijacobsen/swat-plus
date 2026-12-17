import { getDateKey, isSameDay, isWeekend } from "../utils/calendar";

type CalendarDateProps = {
  date: Date;
  today: Date;
  muted?: boolean;
};

export default function CalendarDate({ date, today, muted = false }: CalendarDateProps) {
  const isToday = isSameDay(date, today);
  const color = isToday
    ? "bg-blue-700 text-white"
    : muted || isWeekend(date) ? "text-zinc-600" : "text-zinc-950";

  return (
    <time
      dateTime={getDateKey(date)}
      aria-current={isToday ? "date" : undefined}
      className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-normal ${color}`}
    >
      {date.getDate()}
    </time>
  );
}
