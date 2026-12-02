import { afterAll, beforeEach, describe, expect, mock, setSystemTime, test } from "bun:test";

// Server modules import `server-only` and the Prisma client; stand-ins let their logic run here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- loose stand-in rows for the fake database
type Row = Record<string, any>;
let leads: Row[] = [];
const touched: string[] = [];
const fakeDb = {
  lead: {
    findFirst: async ({ where }: Row) =>
      leads.filter((lead) => lead.whatsapp === where.whatsapp && lead.createdAt >= where.createdAt.gte).sort((a, b) => b.createdAt - a.createdAt)[0] ?? null,
    count: async ({ where }: Row) => leads.filter((lead) => lead.ipHash === where.ipHash && lead.updatedAt >= where.updatedAt.gte).length,
    create: async ({ data }: Row) => {
      const lead = { ...data, id: `lead-${leads.length + 1}`, submissions: 1, createdAt: new Date(), updatedAt: new Date() };
      leads.push(lead);
      return lead;
    },
    update: async ({ where, data }: Row) => {
      const lead = leads.find((row) => row.id === where.id)!;
      Object.assign(lead, { ...data, submissions: lead.submissions + data.submissions.increment, updatedAt: new Date() });
      return lead;
    },
  },
};
// Any other table touched means a permission check let an editor through.
const db = new Proxy(fakeDb as Row, {
  get: (target, table: string) => target[table] ?? new Proxy({}, { get: (_, method: string) => async () => touched.push(`${table}.${method}`) }),
});
mock.module("server-only", () => ({}));
mock.module("@/lib/db", () => ({ db }));
mock.module("@/lib/auth", () => ({ auth: { $context: new Proxy({}, { get: () => touched.push("auth") }) } }));

const { recordLead } = await import("../../src/lib/leads/store");
const { deleteLead } = await import("../../src/lib/cms/leads");
const { deleteProgram } = await import("../../src/lib/cms/programs");
const { deleteAd } = await import("../../src/lib/cms/ads");
const { deleteExpo } = await import("../../src/lib/cms/expos");
const { removeUser, resetUserPassword } = await import("../../src/lib/cms/users");
const { passesTurnstile } = await import("../../src/lib/validation/turnstile");

const attribution = { utmSource: "", utmMedium: "", utmCampaign: "", utmTerm: "", utmContent: "", firstUtmSource: "", firstUtmMedium: "", firstUtmCampaign: "", referrer: "", landingPage: "", device: "mobile" };
const submission = (whatsapp: string, programs: string[] = []) => ({ locale: "en" as const, origin: "contact" as const, name: "Ayu", whatsapp, programs, attribution });

describe("recording leads", () => {
  afterAll(() => setSystemTime());
  beforeEach(() => {
    leads = [];
    setSystemTime(new Date("2026-12-03T03:00:00Z"));
  });

  test("a repeat from the same number merges into one lead, and a double click records nothing", async () => {
    const first = await recordLead(submission("6281234567890", ["ielts"]), "ip-a");
    expect(first).toMatchObject({ ok: true, fresh: true });

    const doubleClick = await recordLead(submission("6281234567890", ["toefl"]), "ip-a");
    expect(doubleClick).toMatchObject({ ok: true, fresh: false });
    expect(leads[0].programs).toEqual(["ielts"]);

    setSystemTime(new Date("2026-12-04T03:00:00Z"));
    const later = await recordLead(submission("6281234567890", ["toefl", "ielts"]), "ip-a");
    expect(later).toMatchObject({ ok: true, fresh: false });
    expect(leads).toHaveLength(1);
    expect(leads[0].programs).toEqual(["ielts", "toefl"]);
    expect(leads[0].submissions).toBe(2);
  });

  test("one connection can create at most 8 new leads an hour", async () => {
    for (let index = 0; index < 8; index++) expect((await recordLead(submission(`62812000000${index}`), "ip-b")).ok).toBe(true);
    expect(await recordLead(submission("6281200000099"), "ip-b")).toEqual({ ok: false, error: "limited" });
    expect((await recordLead(submission("6281200000099"), "ip-c")).ok).toBe(true);
  });
});

describe("admin-only actions refuse editors", () => {
  const editor = { id: "u-editor", name: "Ed", email: "ed@example.com", role: "editor" as const };

  test("before touching the database", async () => {
    touched.length = 0;
    for (const attempt of [deleteLead(editor, "x"), deleteProgram(editor, "x"), deleteAd(editor, "x"), deleteExpo(editor, "x"), resetUserPassword(editor, "x")]) {
      expect((await attempt).ok).toBe(false);
    }
    expect(touched).toEqual([]);
  });

  test("nobody can remove their own account", async () => {
    const admin = { ...editor, id: "u-admin", role: "admin" as const };
    expect(await removeUser(admin, "u-admin")).toMatchObject({ ok: false });
  });
});

describe("Turnstile check", () => {
  const ok = (success: boolean) => (async () => Response.json({ success })) as unknown as typeof fetch;

  test("is off until both keys are set", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    expect(await passesTurnstile(undefined, "1.2.3.4", ok(false))).toBe(true);
  });

  test("when on, needs a token Cloudflare accepts", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "site";
    expect(await passesTurnstile(undefined, "1.2.3.4", ok(true))).toBe(false);
    expect(await passesTurnstile("token", "1.2.3.4", ok(false))).toBe(false);
    expect(await passesTurnstile("token", "1.2.3.4", ok(true))).toBe(true);
    const down = (async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    expect(await passesTurnstile("token", "1.2.3.4", down)).toBe(true);
    delete process.env.TURNSTILE_SECRET_KEY;
    delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  });
});
