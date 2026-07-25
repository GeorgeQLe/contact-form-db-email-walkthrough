import Image from "next/image";

import { ContactForm } from "./ui/contact-form";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="mx-auto grid min-h-screen w-full max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-10">
        <div className="space-y-7">
          <div className="space-y-4">
            <ul
              aria-label="Technologies used in this tutorial"
              className="flex flex-wrap items-center gap-2"
            >
              <li className="flex h-20 items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 shadow-sm">
                <Image
                  src="/logos/neon.svg"
                  alt=""
                  width={48}
                  height={48}
                />
                <span className="text-lg font-semibold text-slate-700">Neon</span>
              </li>
              <li className="flex h-20 items-center rounded-xl border border-slate-200 bg-white px-5 shadow-sm">
                <Image
                  src="/next.svg"
                  alt="Next.js"
                  width={144}
                  height={30}
                />
              </li>
              <li className="flex h-20 items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 shadow-sm">
                <Image
                  src="/logos/drizzle.svg"
                  alt=""
                  width={50}
                  height={50}
                />
                <span className="text-lg font-semibold text-slate-700">
                  Drizzle
                </span>
              </li>
              <li className="flex h-20 items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 shadow-sm">
                <Image
                  src="/logos/resend.svg"
                  alt=""
                  width={48}
                  height={48}
                />
                <span className="text-lg font-semibold text-slate-700">
                  Resend
                </span>
              </li>
            </ul>
            <p className="text-lg font-semibold uppercase tracking-normal text-slate-600">
              Next.js contact form tutorial
            </p>
            <h1 className="max-w-3xl text-5xl font-bold leading-tight text-slate-950 md:text-6xl">
              Send email from Next.js and save every message.
            </h1>
            <p className="max-w-2xl text-xl leading-8 text-slate-700">
              This finished preview shows the form, validation feedback, and the
              local proof panel that will later reflect Drizzle, Neon, and
              Resend results.
            </p>
          </div>
        </div>

        <ContactForm />
      </section>
    </main>
  );
}
