import OnDuty from "@/app/global/components/OnDuty";
import { connection } from "next/server";
import { Suspense } from "react";
import CalendarView from "./components/CalendarView";
import { getDateKey, getToday } from "./utils/calendar";

async function CurrentCalendar() {
  // Read today's date on each request, rather than freezing it during the build.
  await connection();

  return <CalendarView initialDate={getDateKey(getToday())} />;
}

export default function Calendar() {
  return (
    <section lang="da" className="min-w-0 py-6 text-zinc-950">
      <h1 className="mb-6">Kalender</h1>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Suspense
          fallback={
            <div role="status" className="min-h-150 rounded-md border border-zinc-300 bg-white p-6">
              Indlæser kalender…
            </div>
          }
        >
          <CurrentCalendar />
        </Suspense>

        <aside aria-labelledby="tutors-heading" className="min-w-0 lg:px-2">
          <h2 id="tutors-heading">Swat oversigt:</h2>
          <div className="grid gap-8 pt-6">
            {Array.from({ length: 5 }, (_, index) => (
              <OnDuty key={index} />
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
