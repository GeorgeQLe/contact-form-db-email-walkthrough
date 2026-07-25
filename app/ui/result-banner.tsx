import { ContactFormState } from "@/lib/contact-form-utils";

export function ResultBanner({ state }: { state: ContactFormState }) {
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
};