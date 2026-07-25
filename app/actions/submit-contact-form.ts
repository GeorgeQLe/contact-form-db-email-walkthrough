"use server";

import { getDb } from "@/db/client";
import { contactSubmissions } from "@/db/schema";
import {
  ContactFormValues,
  flattenContactFormErrors,
  parseContactFormData,
  parseContactFormValues,
  readContactFormValues,
  type ContactFormState,
} from "@/lib/contact-form-utils";
import { eq } from "drizzle-orm";
import { Resend } from "resend";

export type { ContactFormState } from "@/lib/contact-form-utils";

function readRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required to send contact notifications.`);
  }

  return value;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buildNotificationEmail(
  values: ContactFormValues,
  submissionId: string,
  submittedAt: Date,
) {
  const plainText = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    `Topic: ${values.topic}`,
    `Submission ID: ${submissionId}`,
    `Submitted: ${submittedAt.toISOString()}`,
    "",
    values.message,
  ].join("\n");

  const html = `
    <h1>New contact form submission</h1>
    <p><strong>Name:</strong> ${escapeHtml(values.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(values.email)}</p>
    <p><strong>Topic:</strong> ${escapeHtml(values.topic)}</p>
    <p><strong>Submission ID:</strong> ${escapeHtml(submissionId)}</p>
    <p><strong>Submitted:</strong> ${escapeHtml(submittedAt.toISOString())}</p>
    <hr />
    <p>${escapeHtml(values.message).replaceAll("\n", "<br />")}</p>
  `;

  return { html, plainText };
};

export async function submitContactForm(
  _previousState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const values = readContactFormValues(formData)
  const parsed = parseContactFormValues(values);
  const revisionState = {
    revision: true,
    values,
  };

  if (!parsed.success) {
    return {
      ...revisionState,
      ok: false,
      fieldErrors: flattenContactFormErrors(parsed.error),
      formError: "Fix the highlighted fields and try again.",
    };
  }

  const now = new Date();
  const submissionId = crypto.randomUUID();

  let db: ReturnType<typeof getDb>;

  try {
    db = getDb();

    await db.insert(contactSubmissions).values({
      id: submissionId,
      ...parsed.data,
      emailStatus: "pending",
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    console.error("Contact submission insert failed", {
      submissionId,
      error,
    });

    return {
      ...revisionState,
      ok: false,
      formError: "We could not save your message. Please try again.",
    };
  }

  const { html, plainText } = buildNotificationEmail(parsed.data, submissionId, now);

  const emailResult = await sendNotificationEmail({
    html,
    plainText,
    submissionId,
    values: parsed.data,
  });

  if (!emailResult.ok) {
    await db
      .update(contactSubmissions)
      .set({
        emailStatus: "failed",
        updatedAt: new Date(),
      })
      .where(eq(contactSubmissions.id, submissionId));

    console.error("Resend notification failed", {
      submissionId,
      error: emailResult.error,
    });

    return {
      ...revisionState,
      ok: true,
      submissionId,
      emailStatus: "failed",
      timestamp: now.toISOString(),
      message:
        "Your message was saved, but the notification email could not be sent.",
    };
  }

  console.info("Resend notification sent", {
    submissionId,
    emailProviderId: emailResult.emailProviderId,
  });

  await db
    .update(contactSubmissions)
    .set({
      emailStatus: "sent",
      emailProviderId: emailResult.emailProviderId,
      updatedAt: new Date(),
    })
    .where(eq(contactSubmissions.id, submissionId));

  return {
    ...revisionState,
    ok: true,
    submissionId,
    emailStatus: "sent",
    timestamp: now.toISOString(),
    message:
      "Your message was saved. The notification email is sent.",
  };
};

async function sendNotificationEmail({
  html, plainText, submissionId, values
}: {
  html: string;
  plainText: string;
  submissionId: string;
  values: ContactFormValues;
}): Promise<{
  ok: true,
  emailProviderId?: string;
} | {
  ok: false;
  error: unknown;
}> {
  try {
    const resend = new Resend(readRequiredEnv("RESEND_API_KEY"));
    const { data, error } = await resend.emails.send({
      from: readRequiredEnv("CONTACT_EMAIL_FROM"),
      to: readRequiredEnv("CONTACT_EMAIL_TO"),
      replyTo: values.email,
      subject: `[Contact Form] ${values.topic}`,
      html,
      text: plainText,
    });

    if(error) {
      return { ok: false, error };
    }
    return { ok: true, emailProviderId: data?.id };
  } catch (error) {
    return {
      ok: false,
      error: {
        submissionId,
        message: error instanceof Error ? error.message: String(error)
      }
    };
  };
};
