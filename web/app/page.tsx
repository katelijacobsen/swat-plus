import Link from "next/link";
import Card from "./global/components/Card";
import OnDuty from "./global/components/OnDuty";


export default function Home() {
  // api test
  const api = fetch('https://api.swat-plus.dk/health').then(r => r.json()).then(console.log)
  return (
    <section className="max-h-full pt-6">
      <div className="h-fit grid self-end items-end">
        {/* <p className="uppercase text-sm pb-3.5"> Fredag 27. November</p> */}
      </div>
      <div className="max-h-full grid grid-cols-[2fr_1fr] grid-rows-[4fr_1fr] gap-4 ">
        <section className="h-full grid grid-cols-2 grid-rows-2 gap-9">
          <Card></Card>
          <Card></Card>
          <Card></Card>
          <Card></Card>
        </section>
        <section className=" col-start-2 row-start-1 row-end-2 bg-amber-50 rounded-md p-6">
          <h2>Tutorer og fagområder</h2>
          <p>på vagt i lektiecaféen</p>
          <div className="py-7 grid gap-6">
            <OnDuty></OnDuty>
            <OnDuty></OnDuty>
          </div>
        </section>
        <section className="bg-amber-50 col-span-full grid grid-cols-[2fr_1fr] grid-rows-2 p-6 rounded-md">
          <h2>Digital hjælpe kø</h2>
          <p>2 studerende i kø</p>
          <Link href="/Queue" className="w-fit px-7 py-1.5 col-end-3 row-start-1 row-end-3 self-center justify-self-end bg-blue-700 rounded-md">Stil dig i kø her</Link>
        </section>
      </div>
    </section>

  );
}
