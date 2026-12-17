import Link from "next/link";
import Card from "./global/components/Card";
import OnDuty from "./global/components/OnDuty";


export default function Home() {
  return (
<<<<<<< HEAD
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <Image
          className="dark:invert h-5 w-[100px]"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            To get started, edit the{" "}
            <code className="rounded bg-black/[.06] px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-white/[.08]">
              page.tsx
            </code>{" "}
            file.
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Loking for a starting point or more instructions? Head over to{" "}
            <a
              href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Templates
            </a>{" "}
            or the{" "}
            <a
              href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Learning
            </a>{" "}
            center.
          </p>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <a
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
            href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="dark:invert h-[14px] w-4"
              src="/vercel.svg"
              alt="Vercel logomark"
              width={16}
              height={14}
            />
            Deploy Now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
        </div>
      </main>
    </div>
=======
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

>>>>>>> From_DevMain_Docker_frontend
  );
}
