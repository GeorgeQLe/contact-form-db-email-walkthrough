"use client";
import { CheckCircle2, Database, MailCheck, Send } from "lucide-react";
import { useActionState } from "react";

import { emptyContactFormValues, initialContactFormState } from "@/lib/contact-form-utils";
import { Button } from "@/components/ui/button";

import { FieldError } from "./form-error";
import { ResultBanner } from "./result-banner";
import { submitContactForm } from "../actions/submit-contact-form";
import { ProofItem } from "./proof-item";

const inputClass =
  "min-h-14 w-full rounded-md border border-input bg-background px-4 py-3 text-lg shadow-xs outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/20";

const fieldClass = (error?: string, extraClass = "") =>
  [
    inputClass,
    extraClass,
    error
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
      : "",
  ]
    .filter(Boolean)
    .join(" ");

export const ContactForm = () => {
  const [state, formAction, isPending] = useActionState(
    submitContactForm,
    initialContactFormState,
  );
  const defaultValues = state.revision ? state.values: emptyContactFormValues;

  return (
    <div className="flex flex-col gap-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <ProofItem
          icon={<CheckCircle2 className="size-5 text-emerald-700" />}
          label="Validation"
          value="Zod rules in step 4"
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
      <form action={formAction} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold">Contact the team</h2>
          <p className="text-lg text-slate-600">
            Ask about a project, sponsorship, or tutorial request.
          </p>
        </div>

        <div className="mt-6 grid gap-5">
          <div className="grid gap-2">
            <label className="text-lg font-semibold" htmlFor="name">
              Name
            </label>
            <input
              aria-describedby={state.fieldErrors?.name? "name-error": undefined}
              aria-invalid={state.fieldErrors?.name ? true: undefined}
              className={fieldClass(state.fieldErrors?.name)}
              defaultValue={defaultValues.name}
              id="name"
              name="name"
              placeholder="Ada Lovelace"
            />
            <FieldError id="name-error" message={state.fieldErrors?.name}/>
          </div>

          <div className="grid gap-2">
            <label className="text-lg font-semibold" htmlFor="email">
              Email
            </label>
            <input
              aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
              aria-invalid={state.fieldErrors?.email ? true : undefined}
              className={fieldClass(state.fieldErrors?.email)}
              defaultValue={defaultValues.email}
              id="email"
              name="email"
              placeholder="ada@example.com"
              type="email"
            />
            <FieldError id="email-error" message={state.fieldErrors?.email} />
          </div>

          <div className="grid gap-2">
            <label className="text-lg font-semibold" htmlFor="topic">
              Topic
            </label>
            <input
              aria-describedby={state.fieldErrors?.topic ? "topic-error" : undefined}
              aria-invalid={state.fieldErrors?.topic ? true : undefined}
              className={fieldClass(state.fieldErrors?.topic)}
              defaultValue={defaultValues.topic}
              id="topic"
              name="topic"
              placeholder="Project inquiry"
            />
            <FieldError id="topic-error" message={state.fieldErrors?.topic} />
          </div>

          <div className="grid gap-2">
            <label className="text-lg font-semibold" htmlFor="message">
              Message
            </label>
            <textarea
              aria-describedby={state.fieldErrors?.message ? "message-error" : undefined}
              aria-invalid={state.fieldErrors?.message ? true : undefined}
              className={fieldClass(
                state.fieldErrors?.message,
                "min-h-36 resize-y",
              )}
              defaultValue={defaultValues.message}
              id="message"
              name="message"
              placeholder="Tell us what you want to build..."
            />
            <FieldError id="message-error" message={state.fieldErrors?.message} />
          </div>
        </div>

        <div className="mt-6 grid gap-4">
          <Button className="h-14 text-lg" disabled={isPending} size="lg" type="submit">
            <Send className="size-5" />
            {isPending? "Sending": "Send message"}
          </Button>
          <ResultBanner state={state}/>
        </div>

        <div className="mt-6 rounded-md bg-slate-100 p-4 text-base text-slate-700">
          <p className="font-semibold text-slate-950">Last submission</p>
          <p className="mt-2">Row ID: {state.submissionId ?? "not submitted yet"}</p>
          <p>Email status: {state.emailStatus ?? "not sent yet"}</p>
          <p>Timestamp: {" "}
            {
              state.timestamp ? new Date(state.timestamp).toLocaleString(): "waiting"
            }
          </p>
        </div>
      </form>
    </div>
  );
};