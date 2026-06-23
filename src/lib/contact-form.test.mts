import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  contactFormSchema,
  flattenContactFormErrors,
  parseContactFormData,
} from "./contact-form.ts";

function makeFormData(
  overrides: Partial<Record<"name" | "email" | "topic" | "message", string>> = {},
) {
  const formData = new FormData();
  const values = {
    name: "Ada Lovelace",
    email: "ADA@EXAMPLE.COM ",
    topic: "Project inquiry",
    message:
      "I would like to talk about a production contact form implementation.",
    ...overrides,
  };

  for (const [key, value] of Object.entries(values)) {
    formData.set(key, value);
  }

  return formData;
}

describe("contact form validation", () => {
  it("parses valid form data and normalizes email", () => {
    const result = parseContactFormData(makeFormData());

    assert.equal(result.success, true);
    if (!result.success) {
      return;
    }

    assert.deepEqual(result.data, {
      name: "Ada Lovelace",
      email: "ada@example.com",
      topic: "Project inquiry",
      message:
        "I would like to talk about a production contact form implementation.",
    });
  });

  it("serializes empty and invalid field errors for server actions", () => {
    const result = parseContactFormData(
      makeFormData({
        name: "",
        email: "not-an-email",
        topic: "",
        message: "Too short",
      }),
    );

    assert.equal(result.success, false);
    if (result.success) {
      return;
    }

    assert.deepEqual(flattenContactFormErrors(result.error), {
      name: "Enter at least 2 characters.",
      email: "Enter a valid email address.",
      topic: "Choose a topic for the message.",
      message: "Enter at least 20 characters.",
    });
  });

  it("accepts message length boundaries", () => {
    const minLength = contactFormSchema.safeParse({
      name: "Ada Lovelace",
      email: "ada@example.com",
      topic: "Project inquiry",
      message: "x".repeat(20),
    });
    const maxLength = contactFormSchema.safeParse({
      name: "Ada Lovelace",
      email: "ada@example.com",
      topic: "Project inquiry",
      message: "x".repeat(2000),
    });

    assert.equal(minLength.success, true);
    assert.equal(maxLength.success, true);
  });

  it("rejects messages outside length boundaries", () => {
    const tooShort = contactFormSchema.safeParse({
      name: "Ada Lovelace",
      email: "ada@example.com",
      topic: "Project inquiry",
      message: "x".repeat(19),
    });
    const tooLong = contactFormSchema.safeParse({
      name: "Ada Lovelace",
      email: "ada@example.com",
      topic: "Project inquiry",
      message: "x".repeat(2001),
    });

    assert.equal(tooShort.success, false);
    assert.equal(tooLong.success, false);
  });

  it("keeps serialized errors limited to user-safe validation messages", () => {
    const result = parseContactFormData(
      makeFormData({
        email: "RESEND_API_KEY=re_secret DATABASE_URL=postgres://secret",
      }),
    );

    assert.equal(result.success, false);
    if (result.success) {
      return;
    }

    const serialized = JSON.stringify(flattenContactFormErrors(result.error));

    assert.equal(serialized.includes("re_secret"), false);
    assert.equal(serialized.includes("postgres://secret"), false);
    assert.equal(serialized.includes("DATABASE_URL"), false);
    assert.equal(serialized.includes("RESEND_API_KEY"), false);
  });
});
