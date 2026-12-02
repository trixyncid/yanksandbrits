import { describe, expect, test } from "bun:test";
import { docText, readingMinutes, sanitizeDoc, slugify, type DocNode } from "../../src/lib/cms/document";
import { articleState } from "../../src/lib/cms/status";
import { articleInputSchema } from "../../src/lib/cms/validation";

const doc = (content: DocNode[]): DocNode => ({ type: "doc", content });

describe("cms document", () => {
  test("drops unsafe links and images but keeps the text", () => {
    const clean = sanitizeDoc(
      doc([
        {
          type: "paragraph",
          content: [
            { type: "text", text: "bad", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }, { type: "bold" }] },
            { type: "text", text: "good", marks: [{ type: "link", attrs: { href: "https://example.com" } }] },
          ],
        },
        { type: "image", attrs: { src: "data:image/svg+xml,<svg/>" } },
        { type: "image", attrs: { src: "/images/a.jpg" } },
      ]),
    );
    const [paragraph, image] = clean?.content ?? [];
    expect(paragraph.content?.[0]).toEqual({ type: "text", text: "bad", marks: [{ type: "bold" }] });
    expect(paragraph.content?.[1].marks?.[0].attrs?.href).toBe("https://example.com");
    expect(clean?.content).toHaveLength(2);
    expect(image.attrs?.src).toBe("/images/a.jpg");
  });

  test("slugifies Indonesian and English titles", () => {
    expect(slugify("Persiapan IELTS: Band 7.0 dalam 3 Bulan!")).toBe("persiapan-ielts-band-7-0-dalam-3-bulan");
    expect(slugify("  Études à l'étranger  ")).toBe("etudes-a-l-etranger");
    expect(slugify("---")).toBe("");
  });

  test("counts reading time from the document text", () => {
    const words = Array.from({ length: 450 }, () => "kata").join(" ");
    const text = docText(doc([{ type: "paragraph", content: [{ type: "text", text: words }] }]));
    expect(readingMinutes(text.split(/\s+/).filter(Boolean).length)).toBe(2);
    expect(readingMinutes(0)).toBe(1);
  });

  test("treats a future publish date as scheduled", () => {
    const now = new Date("2026-10-13T00:00:00Z");
    expect(articleState({ status: "draft", publishedAt: null }, now)).toBe("draft");
    expect(articleState({ status: "published", publishedAt: new Date("2026-10-12T00:00:00Z") }, now)).toBe("published");
    expect(articleState({ status: "published", publishedAt: new Date("2026-10-14T00:00:00Z") }, now)).toBe("scheduled");
  });
});

describe("cms validation", () => {
  const valid = {
    id: null,
    locale: "en",
    title: "Judul",
    slug: "judul",
    excerpt: "",
    content: doc([{ type: "paragraph" }]),
    coverImage: "",
    coverAlt: "",
    category: "",
    tags: [],
    status: "draft",
    publishedAt: null,
    seoTitle: "",
    seoDescription: "",
    noindex: false,
  } as const;

  test("accepts a minimal draft and turns empty optional text into null", () => {
    const parsed = articleInputSchema.parse(valid);
    expect(parsed.coverImage).toBeNull();
    expect(parsed.seoTitle).toBeNull();
  });

  test("rejects bad slugs, script cover URLs, and long SEO fields", () => {
    expect(articleInputSchema.safeParse({ ...valid, slug: "Bad Slug" }).success).toBe(false);
    expect(articleInputSchema.safeParse({ ...valid, coverImage: "javascript:alert(1)" }).success).toBe(false);
    expect(articleInputSchema.safeParse({ ...valid, seoDescription: "x".repeat(156) }).success).toBe(false);
    expect(articleInputSchema.safeParse({ ...valid, content: { type: "paragraph" } }).success).toBe(false);
  });
});

describe("programs", () => {
  test("seed data covers every program with modules and an image", async () => {
    const { bundledPrograms } = await import("../../src/lib/programs/fallback");
    const programs = bundledPrograms("en");
    expect(programs.map((program) => program.slug)).toEqual(["ielts", "toefl", "computer-science", "hsk"]);
    for (const program of programs) {
      expect(program.syllabus.length).toBeGreaterThan(0);
      expect(program.image.startsWith("/images/")).toBe(true);
    }
  });

  test("program input keeps images on this site and SEO titles short", async () => {
    const { programInputSchema } = await import("../../src/lib/cms/validation");
    const base = {
      id: null, locale: "en", slug: "sat-prep", published: true, category: "academic", name: "SAT", tag: "", headline: "",
      summary: "Prep.", targetAudience: "", format: "hybrid", formatLabel: "", duration: "", schedule: "", level: "",
      outcomes: [], syllabus: [], image: "/images/class.jpg", imageAlt: "", seoTitle: "", seoDescription: "",
    };
    expect(programInputSchema.safeParse(base).success).toBe(true);
    expect(programInputSchema.safeParse({ ...base, image: "https://evil.example/x.jpg" }).success).toBe(false);
    expect(programInputSchema.safeParse({ ...base, seoTitle: "x".repeat(35) }).success).toBe(false);
    expect(programInputSchema.safeParse({ ...base, syllabus: [{ title: "", body: "x" }] }).success).toBe(false);
  });
});

describe("temporary passwords", () => {
  test("are long, readable, and different each time", async () => {
    const { mock } = await import("bun:test");
    mock.module("server-only", () => ({}));
    const { temporaryPassword } = await import("../../src/lib/cms/users");
    const passwords = new Set(Array.from({ length: 200 }, () => temporaryPassword()));
    expect(passwords.size).toBe(200);
    for (const password of passwords) {
      expect(password).toMatch(/^[A-HJ-NP-Za-km-z2-9]{4}(-[A-HJ-NP-Za-km-z2-9]{4}){3}$/);
      expect(password).not.toMatch(/[01OlI]/);
    }
  });
});

describe("homepage content", () => {
  test("the starting content passes the editor's rules, so the seed never stores something the editor rejects", async () => {
    const { defaultHomeContent } = await import("../../src/lib/home/defaults");
    const { homeContentSchema } = await import("../../src/lib/home/schema");
    const result = homeContentSchema.safeParse(defaultHomeContent());
    expect(result.success ? [] : result.error.issues.map((issue) => issue.path.join("."))).toEqual([]);
  });

  test("a homepage stored before the about, services, and closing sections is rejected until the seed fills them", async () => {
    const { defaultHomeContent } = await import("../../src/lib/home/defaults");
    const { homeContentSchema } = await import("../../src/lib/home/schema");
    const { about, services, close, promises, ...older } = defaultHomeContent();
    expect([about, services, close, promises].every(Boolean)).toBe(true);
    expect(homeContentSchema.safeParse(older).success).toBe(false);
  });
});

describe("friendly field errors", () => {
  test("replaces zod's built-in wording and keeps custom messages", async () => {
    const { z } = await import("zod");
    const { fieldErrors } = await import("@/lib/cms/validation");
    const schema = z.object({ title: z.string().max(5), name: z.string().min(1, "Name is required"), tags: z.array(z.string()).max(1) });
    const result = schema.safeParse({ title: "too long", name: "", tags: ["a", "b"] });
    expect(result.success).toBe(false);
    expect(fieldErrors(result.error!.issues)).toEqual({ title: "Keep it to 5 characters or fewer", name: "Name is required", tags: "Add no more than 1" });
  });
});
