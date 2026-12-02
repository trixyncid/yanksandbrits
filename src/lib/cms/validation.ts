import { z } from "zod";
import { isSiteImage } from "@/lib/media/types";
import { docNodeSchema } from "./document";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null);

export const articleInputSchema = z.object({
  id: z.string().min(1).nullable(),
  locale: z.enum(["id", "en"]),
  title: z.string().trim().min(1, "Title is required").max(160),
  slug: z
    .string()
    .trim()
    .min(1, "Add a web address")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use only small letters, numbers, and dashes (e.g. ielts-tips)"),
  excerpt: z.string().trim().max(300),
  content: docNodeSchema.refine((node) => node.type === "doc", "The article text could not be read. Try again"),
  coverImage: optionalText(500).refine(
    (value) => value === null || /^(https?:\/\/|\/)/i.test(value),
    "Upload a cover photo or pick one from the library",
  ),
  coverAlt: optionalText(200),
  category: z.string().trim().max(60),
  tags: z.array(z.string().trim().min(1).max(40)).max(12),
  status: z.enum(["draft", "published"]),
  publishedAt: z.iso.datetime({ offset: true }).nullable(),
  seoTitle: optionalText(60),
  seoDescription: optionalText(155),
  noindex: z.boolean(),
});

export type ArticleInput = z.input<typeof articleInputSchema>;

export const newUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(10, "Use at least 10 characters").max(128),
  role: z.enum(["admin", "editor"]),
});

const text = (max: number) => z.string().trim().max(max);

export const programInputSchema = z.object({
  id: z.string().min(1).nullable(),
  locale: z.enum(["id", "en"]),
  slug: z
    .string()
    .trim()
    .min(1, "Add a web address")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use only small letters, numbers, and dashes (e.g. ielts-tips)"),
  published: z.boolean(),
  category: z.enum(["language", "academic"]),
  name: z.string().trim().min(1, "Name is required").max(60),
  tag: text(30),
  headline: text(120),
  summary: z.string().trim().min(1, "A summary is required").max(300),
  targetAudience: text(300),
  format: z.enum(["online", "offline", "hybrid"]),
  formatLabel: text(160),
  duration: text(60),
  schedule: text(80),
  level: text(160),
  outcomes: z.array(z.string().trim().min(1).max(200)).max(8),
  syllabus: z.array(z.object({ title: z.string().trim().min(1, "Each module needs a title").max(80), body: text(240) })).max(16),
  // Site paths only: the public CSP serves images from this origin.
  image: optionalText(300).refine((value) => value === null || isSiteImage(value), "Upload an image or pick one from the library"),
  imageAlt: optionalText(160),
  seoTitle: optionalText(34),
  seoDescription: optionalText(155),
});

export type ProgramInput = z.input<typeof programInputSchema>;

/** Flattens zod issues to one message per field, keyed by the full path (e.g. "content.en.role"). */
export function fieldErrors(issues: z.core.$ZodIssue[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) errors[issue.path.join(".") || "form"] ??= friendlyMessage(issue);
  return errors;
}

// Zod's built-in messages ("Too big: expected string to have <=160 characters") read like code; custom ones pass through.
export function friendlyMessage(issue: z.core.$ZodIssue) {
  const builtIn = /^(Too big|Too small|Invalid)/.test(issue.message);
  if (!builtIn) return issue.message;
  if (issue.code === "too_big") return issue.origin === "array" ? `Add no more than ${issue.maximum}` : `Keep it to ${issue.maximum} characters or fewer`;
  if (issue.code === "too_small") {
    if (Number(issue.minimum) <= 1) return issue.origin === "array" ? "Add at least one" : "This can't be empty";
    return issue.origin === "array" ? `Add at least ${issue.minimum}` : `Use at least ${issue.minimum} characters`;
  }
  if (issue.code === "invalid_format") return issue.format === "email" ? "Enter a valid email address" : issue.format === "url" ? "Enter a full link starting with https://" : "Check the format";
  if (issue.code === "invalid_value") return "Pick one of the options";
  return "Check this field";
}
