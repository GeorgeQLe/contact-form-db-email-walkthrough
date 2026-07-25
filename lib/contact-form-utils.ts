import { z } from "zod";

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(80, "Keep the name under 80 characters."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(
      z
        .email("Enter a valid email address.")
        .max(254, "Keep the email under 254 characters."),
    ),
  topic: z
    .string()
    .trim()
    .min(2, "Choose a topic for the message.")
    .max(120, "Keep the topic under 120 characters."),
  message: z
    .string()
    .trim()
    .min(20, "Enter at least 20 characters.")
    .max(2000, "Keep the message under 2000 characters."),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
export type ContactFormField = keyof ContactFormValues;
export type ContactFormFieldErrors = Partial<Record<ContactFormField, string>>;

export type ContactFormState = {
  ok: boolean;
  submissionId?: string;
  emailStatus?: "sent" | "failed";
  timestamp?: string;
  fieldErrors?: ContactFormFieldErrors;
  formError?: string;
  message?: string;
  revision: boolean;
  values: ContactFormValues;
};

export const emptyContactFormValues: ContactFormValues = {
  name: "",
  email: "",
  topic: "",
  message: "",
};

export const initialContactFormState: ContactFormState = {
  ok: false,
  revision: false,
  values: emptyContactFormValues,
};

export function readContactFormValues(formData: FormData): ContactFormValues {
  const readTextField = (field: ContactFormField) => {
    const value = formData.get(field);
    return typeof value === "string" ? value: "";
  };

  return {
    name: readTextField("name"),
    email: readTextField("email"),
    topic: readTextField("topic"),
    message: readTextField("message"),
  };
};

export function parseContactFormValues(values: ContactFormValues) {
  return contactFormSchema.safeParse(values);
};

export function parseContactFormData(formData: FormData) {
  return parseContactFormValues(readContactFormValues(formData));
};

export function flattenContactFormErrors(
  error: z.ZodError<ContactFormValues>,
): ContactFormFieldErrors {
  const fieldErrors: ContactFormFieldErrors = {};

  for (const issue of error.issues) {
    const field = issue.path[0];

    if (
      field === "name" ||
      field === "email" ||
      field === "topic" ||
      field === "message"
    ) {
      fieldErrors[field] ??= issue.message;
    }
  }

  return fieldErrors;
};