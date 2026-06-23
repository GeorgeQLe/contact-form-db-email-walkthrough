"use client";

import type { ReactNode } from "react";
import { useActionState } from "react";
import { CheckCircle2, Database, Loader2, MailCheck, Send } from "lucide-react";

import {
  submitContactForm,
  type ContactFormState,
} from "@/app/actions";
import { Button } from "@/components/ui/button";
import { initialContactFormState } from "@/lib/contact-form";

const inputClass =
  "min-h-14 w-full rounded-md border border-input bg-background px-4 py-3 text-lg shadow-xs outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/20";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-base font-medium text-red-700">{message}</p>;
}

function ProofItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-3 text-base font-semibold text-slate-900">
        {icon}
        <span>{label}</span>
      </div>
      <p className="mt-2 break-words font-mono text-base text-slate-600">
        {value}
      </p>
    </div>
  );
}

function ResultBanner({ state }: { state: ContactFormState }) {
  if (state.ok) {
    return (
      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-lg text-emerald-950">
        <p className="font-semibold">Message saved and notification queued.</p>
        <p className="mt-1 text-base">{state.message}</p>
      </div>
    );
  }

  if (state.formError) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-lg text-red-950">
        {state.formError}
      </div>
    );
  }

  return null;
}

export default function HomePage() {
  const [state, formAction, isPending] = useActionState(
    submitContactForm,
    initialContactFormState,
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="mx-auto grid min-h-screen w-full max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-10">
        <div className="space-y-7">
          <div className="space-y-4">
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

          <div className="grid gap-4 sm:grid-cols-3">
            <ProofItem
              icon={<CheckCircle2 className="size-5 text-emerald-700" />}
              label="Validation"
              value="Zod rules in Step 4"
            />
            <ProofItem
              icon={<Database className="size-5 text-blue-700" />}
              label="Database"
              value={state.submissionId ?? "Waiting for submit"}
            />
            <ProofItem
              icon={<MailCheck className="size-5 text-violet-700" />}
              label="Email"
              value={state.emailStatus ?? "Waiting for submit"}
            />
          </div>
        </div>

        <form
          action={formAction}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm md:p-6"
        >
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">Contact the team</h2>
            <p className="text-lg text-slate-600">
              Ask about a project, sponsorship, or tutorial request.
            </p>
          </div>

          <div className="mt-6 grid gap-5">
            <label className="grid gap-2 text-lg font-semibold">
              Name
              <input
                className={inputClass}
                name="name"
                placeholder="Ada Lovelace"
              />
              <FieldError message={state.fieldErrors?.name} />
            </label>

            <label className="grid gap-2 text-lg font-semibold">
              Email
              <input
                className={inputClass}
                name="email"
                placeholder="ada@example.com"
                type="email"
              />
              <FieldError message={state.fieldErrors?.email} />
            </label>

            <label className="grid gap-2 text-lg font-semibold">
              Topic
              <input
                className={inputClass}
                name="topic"
                placeholder="Project inquiry"
              />
              <FieldError message={state.fieldErrors?.topic} />
            </label>

            <label className="grid gap-2 text-lg font-semibold">
              Message
              <textarea
                className={`${inputClass} min-h-36 resize-y`}
                name="message"
                placeholder="Tell us what you want to build..."
              />
              <FieldError message={state.fieldErrors?.message} />
            </label>
          </div>

          <div className="mt-6 grid gap-4">
            <Button
              className="h-14 text-lg"
              disabled={isPending}
              size="lg"
              type="submit"
            >
              {isPending ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <Send className="size-5" />
              )}
              {isPending ? "Sending..." : "Send message"}
            </Button>
            <ResultBanner state={state} />
          </div>

          <div className="mt-6 rounded-md bg-slate-100 p-4 text-base text-slate-700">
            <p className="font-semibold text-slate-950">Last submission</p>
            <p className="mt-2">
              Row ID: {state.submissionId ?? "not submitted yet"}
            </p>
            <p>Email status: {state.emailStatus ?? "not sent yet"}</p>
            <p>
              Timestamp:{" "}
              {state.timestamp
                ? new Date(state.timestamp).toLocaleString()
                : "waiting"}
            </p>
          </div>
        </form>
      </section>
    </main>
  );
}
