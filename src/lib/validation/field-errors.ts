import type { z } from 'zod';

export type FieldErrors<TField extends string> = Partial<Record<TField, string>>;

/** First message per top-level field, for inline form errors. */
export function fieldErrors<TField extends string>(error: z.ZodError): FieldErrors<TField> {
  const errors: Partial<Record<string, string>> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? 'form');
    errors[field] ??= issue.message;
  }
  // Issue paths come from the schema that produced `error`, whose top-level keys are `TField`.
  return errors as FieldErrors<TField>;
}

/** First message of a failed parse, for forms that show a single error line. */
export function firstIssueMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'Please check the form';
}
