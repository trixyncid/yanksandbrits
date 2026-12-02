// Removes sample and placeholder content that earlier seeds put in the CMS database.
//
//   bun run content:clean-samples            # shows what would change
//   bun run content:clean-samples --apply    # changes it
//
// Safe to run more than once, and on any environment (it reads DATABASE_URL):
// - clears the invented duration and timetable from programs;
// - rewrites FAQ answers that quote sample figures (they stay hidden until an editor publishes them).
import { db } from "../src/lib/db";
import { getBundledFaqs } from "../src/lib/content";

const apply = process.argv.includes("--apply");
const sampleDuration = /^(12 weeks|12 minggu)$/i;
const sampleSchedule = /^(tue & thu, 16:00|selasa & kamis, 16\.00)$/i;
// The sentence that names a sample timetable, in either language.
const sampleTimetable = /\s*(sample timetable|contoh jadwal)[^.]*\.?/gi;

const changes: string[] = [];

const programs = await db.program.findMany({ select: { id: true, locale: true, slug: true, duration: true, schedule: true, formatLabel: true } });
for (const program of programs) {
  const data: { duration?: string; schedule?: string; formatLabel?: string } = {};
  if (sampleDuration.test(program.duration.trim())) data.duration = "";
  if (sampleSchedule.test(program.schedule.trim())) data.schedule = "";
  const label = program.formatLabel.replace(sampleTimetable, "").trim();
  if (label !== program.formatLabel) data.formatLabel = label;
  if (Object.keys(data).length) {
    changes.push(`program ${program.locale}/${program.slug}: clear ${Object.keys(data).join(", ")}`);
    if (apply) await db.program.update({ where: { id: program.id }, data });
  }
}

const answers = new Map(getBundledFaqs("en").map((faq) => [faq.question, faq.answer]));
const faqs = await db.faq.findMany({ select: { id: true, question: true, answer: true } });
for (const faq of faqs.filter((row) => /\bsample\b/i.test(row.answer))) {
  const answer = answers.get(faq.question);
  if (!answer || /\bsample\b/i.test(answer)) {
    changes.push(`FAQ "${faq.question}": quotes sample figures, no replacement found; edit it in the CMS`);
    continue;
  }
  changes.push(`FAQ "${faq.question}": replace sample answer`);
  if (apply) await db.faq.update({ where: { id: faq.id }, data: { answer } });
}

console.log(changes.length ? changes.map((line) => `- ${line}`).join("\n") : "Nothing to clean.");
console.log(apply ? `\nApplied ${changes.length} change(s).` : `\nDry run. Run again with --apply to make ${changes.length} change(s).`);
await db.$disconnect();
