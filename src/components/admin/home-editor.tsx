"use client";

import { ExternalLink, LoaderCircle, Save } from "lucide-react";
import { useToast } from "./toast";
import Link from "next/link";
import { useState, useTransition, type KeyboardEvent, type ReactNode } from "react";
import { saveHomeAction } from "@/actions/cms";
import type { HomeContent } from "@/lib/home/schema";
import { describedBy, Field, Input, Textarea } from "./field";
import { Card, ListEditor, SaveBar, useUnsavedWarning } from "./form-parts";
import { MediaPicker } from "./media-picker";
import { primaryAction, secondaryAction } from "./page-header";

type Errors = Record<string, string>;

const sections = [
  { id: "banner", label: "Banner" },
  { id: "cards", label: "Cards under the banner" },
  { id: "programs", label: "Programs" },
  { id: "why", label: "Why us" },
  { id: "about", label: "About card" },
  { id: "figures", label: "Key figures" },
  { id: "services", label: "Services" },
  { id: "process", label: "Process" },
  { id: "testimonials", label: "Testimonials" },
  { id: "previews", label: "Expo" },
  { id: "articles", label: "Articles" },
  { id: "close", label: "Closing panel" },
] as const;

/** One text input with a live character count. */
function Text({ id, label, value, max, onChange, errors, hint, multiline, placeholder }: { id: string; label: string; value: string; max: number; onChange: (value: string) => void; errors: Errors; hint?: string; multiline?: boolean; placeholder?: string }) {
  const error = errors[id];
  const count = `${value.length}/${max}`;
  return (
    <Field id={id} label={label} hint={hint ? `${hint} ${count}` : count} error={error}>
      {multiline ? (
        <Textarea id={id} rows={3} maxLength={max} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={describedBy(id, error, true)} />
      ) : (
        <Input id={id} maxLength={max} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={describedBy(id, error, true)} />
      )}
    </Field>
  );
}

function Anchor({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-28">
      {children}
    </div>
  );
}

// Lists are edited as text with one item per line; blank lines are dropped on save.
const toLines = (items: string[]) => items.join("\n");
const fromLines = (value: string) => value.split("\n");
const clean = (items: string[]) => items.map((item) => item.trim()).filter(Boolean);

function tidy(content: HomeContent): HomeContent {
  return {
    ...content,
    why: { ...content.why, highlights: clean(content.why.highlights) },
    promises: clean(content.promises),
    about: {
      ...content.about,
      bookChecks: clean(content.about.bookChecks),
      steps: content.about.steps.filter((step) => step.heading.trim() || step.body.trim()),
    },
    services: { ...content.services, items: content.services.items.filter((item) => item.heading.trim() || item.body.trim()) },
    figures: { ...content.figures, items: content.figures.items.filter((item) => item.value.trim() || item.label.trim()) },
    journey: {
      ...content.journey,
      columns: content.journey.columns.map((column) => ({ ...column, groups: column.groups.map((group) => ({ ...group, items: clean(group.items) })) })),
    },
  };
}

export function HomeEditor({ initial, updatedAt: savedAt, images }: { initial: HomeContent; updatedAt: string | null; images: string[] }) {
  const [content, setContent] = useState(initial);
  const [updatedAt, setUpdatedAt] = useState(savedAt);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  useUnsavedWarning(dirty);

  const set = <K extends keyof HomeContent>(section: K, next: Partial<HomeContent[K]>) => {
    setContent((current) => ({ ...current, [section]: { ...current[section], ...next } }));
    setDirty(true);
  };

  const save = () => {
    const next = tidy(content);
    startTransition(async () => {
      const result = await saveHomeAction(next);
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        toast({ tone: "error", text: result.message });
        // Bring the first problem into view.
        const first = Object.keys(result.fieldErrors ?? {})[0];
        if (first) document.getElementById(first)?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      setContent(next);
      setErrors({});
      setDirty(false);
      setUpdatedAt(result.updatedAt);
      toast({ tone: "success", text: "Saved. The home page shows these changes now." });
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (!pending) save();
    }
  };

  const { hero, features, programs, why, figures, journey, testimonials, previews, articles, about, services, close } = content;

  return (
    <div onKeyDown={onKeyDown} className="mx-auto max-w-[100rem]">
      <SaveBar status={{ label: "Homepage", tone: "brand" }} pending={pending} dirty={dirty} saved={Boolean(updatedAt)}>
        <a href="/" target="_blank" rel="noreferrer" className={secondaryAction}>
          <ExternalLink className="size-4" aria-hidden="true" />
          View home page
        </a>
        <button type="button" disabled={pending} onClick={save} className={primaryAction}>
          {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          Publish changes
        </button>
      </SaveBar>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[13rem_minmax(0,1fr)]">
        {/* Section index: the page is long, so editors can jump straight to a part of it. */}
        <nav aria-label="Homepage sections" className="hidden xl:block">
          <ol className="sticky top-[calc(var(--cms-top)+5.5rem)] grid grid-cols-1 gap-0.5">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-cms-ink/70 transition-colors hover:bg-white hover:text-cms-ink">
                  <span className="font-mono text-xs text-cms-gray">{String(index + 1).padStart(2, "0")}</span>
                  {section.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="grid grid-cols-1 min-w-0 content-start gap-6">
          <Anchor id="banner">
            <Card title="Banner" description="The first thing visitors see. Sponsored slides from Ads rotate after this one.">
              <Text id="hero.eyebrow" label="Label above the headline" hint="Optional. Also shown on the about card, e.g. your city." value={hero.eyebrow} max={60} errors={errors} onChange={(eyebrow) => set("hero", { eyebrow })} />
              <Text id="hero.title" label="Headline" value={hero.title} max={120} errors={errors} onChange={(title) => set("hero", { title })} />
              <Text id="hero.highlight" label="Underlined words" hint="Optional. Words from the headline that get the hand-drawn underline." value={hero.highlight} max={60} errors={errors} onChange={(highlight) => set("hero", { highlight })} />
              <Text id="hero.body" label="Text" multiline value={hero.body} max={320} errors={errors} onChange={(body) => set("hero", { body })} />
              <Text id="hero.cta" label="Button text" hint="Opens the consultation form." value={hero.cta} max={40} errors={errors} onChange={(cta) => set("hero", { cta })} />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <MediaPicker id="hero.image" label="Photo" spec="16:9, at least 1920 wide. Keep the left side calm: the text sits there." ratio={16 / 9} minWidth={1920} value={hero.image} onChange={(image) => set("hero", { image })} siteImages={images} error={errors["hero.image"]} />
                <Text id="hero.imageAlt" label="Photo description" hint="For screen readers. Leave empty if the photo is decoration." multiline value={hero.imageAlt} max={160} errors={errors} onChange={(imageAlt) => set("hero", { imageAlt })} />
              </div>
              <Field id="promises" label="Promises" hint="Short reassurances. The first two sit under the banner button, the second under the booking card, and all of them close the page. Up to 3." error={errors.promises}>
                <ListEditor
                  items={content.promises}
                  max={3}
                  addLabel="Add a promise"
                  empty=""
                  onChange={(promises) => {
                    setContent((current) => ({ ...current, promises }));
                    setDirty(true);
                  }}
                  render={(value, onValue, index) => <Input aria-label={`Promise ${index + 1}`} maxLength={60} value={value} onChange={(event) => onValue(event.target.value)} aria-invalid={Boolean(errors[`promises.${index}`])} />}
                />
              </Field>
            </Card>
          </Anchor>

          <Anchor id="cards">
            <Card title="Cards under the banner" description="Short cards under the banner, each linking to its page. The row shows only when the Study abroad card is switched on, since a lone Programs card would repeat the Programs section below it.">
              <div className="grid gap-4 rounded-2xl border border-cms-gray-25 p-4">
                <Text id="features.programs.title" label="Programs card title" value={features.programs.title} max={60} errors={errors} onChange={(title) => set("features", { programs: { ...features.programs, title } })} />
                <Text id="features.programs.body" label="Programs card text" multiline value={features.programs.body} max={220} errors={errors} onChange={(body) => set("features", { programs: { ...features.programs, body } })} />
              </div>
              <details className="rounded-2xl border border-cms-gray-25 p-4">
                <summary className="cursor-pointer text-sm font-semibold">Study abroad card (hidden on the site for now)</summary>
                <div className="mt-4 grid gap-4">
                  <Text id="features.studyAbroad.title" label="Title" value={features.studyAbroad.title} max={60} errors={errors} onChange={(title) => set("features", { studyAbroad: { ...features.studyAbroad, title } })} />
                  <Text id="features.studyAbroad.body" label="Text" multiline value={features.studyAbroad.body} max={220} errors={errors} onChange={(body) => set("features", { studyAbroad: { ...features.studyAbroad, body } })} />
                </div>
              </details>
              <Text id="features.more" label="Link text on each card" value={features.more} max={30} errors={errors} onChange={(more) => set("features", { more })} />
            </Card>
          </Anchor>

          <Anchor id="programs">
            <Card title="Programs" description="The heading above the program cards, here and at the top of the Programs page. The cards themselves come from Programs.">
              <Text id="programs.eyebrow" label="Label" value={programs.eyebrow} max={40} errors={errors} onChange={(eyebrow) => set("programs", { eyebrow })} />
              <Text id="programs.title" label="Title" value={programs.title} max={120} errors={errors} onChange={(title) => set("programs", { title })} />
              <Text id="programs.body" label="Text" multiline value={programs.body} max={320} errors={errors} onChange={(body) => set("programs", { body })} />
              <Text id="programs.see" label="Card button label" hint="Read by screen readers on each card's arrow button." value={programs.see} max={40} errors={errors} onChange={(see) => set("programs", { see })} />
              <Link href="/admin/programs" className="inline-flex min-h-6 items-center py-1 text-sm font-semibold text-cms-blue hover:underline">
                Edit the programs →
              </Link>
            </Card>
          </Anchor>

          <Anchor id="why">
            <Card title="Why us" description="Two photos beside the reasons students choose the school.">
              <Text id="why.eyebrow" label="Label" value={why.eyebrow} max={40} errors={errors} onChange={(eyebrow) => set("why", { eyebrow })} />
              <Text id="why.title" label="Title" value={why.title} max={120} errors={errors} onChange={(title) => set("why", { title })} />
              <Text id="why.body" label="Text" multiline value={why.body} max={400} errors={errors} onChange={(body) => set("why", { body })} />
              <Field id="why.highlights" label="Highlights" hint="Short points beside an icon. Up to 4." error={errors["why.highlights"]}>
                <ListEditor
                  items={why.highlights}
                  max={4}
                  addLabel="Add a highlight"
                  empty=""
                  onChange={(highlights) => set("why", { highlights })}
                  render={(value, onValue, index) => <Input aria-label={`Highlight ${index + 1}`} maxLength={40} value={value} onChange={(event) => onValue(event.target.value)} />}
                />
              </Field>
              <Text id="why.cta" label="Button text" hint="Opens the consultation form." value={why.cta} max={40} errors={errors} onChange={(cta) => set("why", { cta })} />
              <div className="grid gap-4 md:grid-cols-2">
                <MediaPicker id="why.imageMain" label="Main photo" spec="Portrait, at least 900 wide" ratio={4 / 5} minWidth={900} aspectClass="aspect-[4/5]" value={why.imageMain} onChange={(imageMain) => set("why", { imageMain })} siteImages={images} error={errors["why.imageMain"]} />
                <MediaPicker id="why.imageInset" label="Small photo" spec="Landscape, at least 600 wide" ratio={3 / 2} minWidth={600} aspectClass="aspect-[3/2]" value={why.imageInset} onChange={(imageInset) => set("why", { imageInset })} siteImages={images} error={errors["why.imageInset"]} />
              </div>
              <div className="grid gap-4 rounded-2xl border border-cms-gray-25 p-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
                <Text id="why.badgeValue" label="Badge number" hint="Optional." placeholder="11+" value={why.badgeValue} max={12} errors={errors} onChange={(badgeValue) => set("why", { badgeValue })} />
                <Text id="why.badgeLabel" label="Badge label" hint="Shown on the photo with the number. Only use checked facts." placeholder="Years in Medan" value={why.badgeLabel} max={40} errors={errors} onChange={(badgeLabel) => set("why", { badgeLabel })} />
              </div>
            </Card>
          </Anchor>

          <Anchor id="about">
            <Card title="About card" description="Under Why us: a here-to-there card, the tilted booking card beside it, and up to three steps below.">
              <div className="grid gap-4 rounded-2xl border border-cms-gray-25 p-4 sm:grid-cols-2">
                <Text id="about.from" label="From" value={about.from} max={20} errors={errors} onChange={(from) => set("about", { from })} />
                <Text id="about.to" label="To" value={about.to} max={20} errors={errors} onChange={(to) => set("about", { to })} />
                <Text id="about.fromLabel" label="Under “From”" value={about.fromLabel} max={40} errors={errors} onChange={(fromLabel) => set("about", { fromLabel })} />
                <Text id="about.toLabel" label="Under “To”" value={about.toLabel} max={40} errors={errors} onChange={(toLabel) => set("about", { toLabel })} />
                <div className="sm:col-span-2">
                  <Text id="about.via" label="Under the plane" hint="Hidden on phones." value={about.via} max={40} errors={errors} onChange={(via) => set("about", { via })} />
                </div>
              </div>
              <div className="grid gap-4 rounded-2xl border border-cms-gray-25 p-4">
                <Text id="about.bookTitle" label="Booking card title" value={about.bookTitle} max={60} errors={errors} onChange={(bookTitle) => set("about", { bookTitle })} />
                <Field id="about.bookChecks" label="Checklist" hint="Up to 5." error={errors["about.bookChecks"]}>
                  <ListEditor
                    items={about.bookChecks}
                    max={5}
                    addLabel="Add a point"
                    empty=""
                    onChange={(bookChecks) => set("about", { bookChecks })}
                    render={(value, onValue, index) => <Input aria-label={`Checklist point ${index + 1}`} maxLength={60} value={value} onChange={(event) => onValue(event.target.value)} />}
                  />
                </Field>
                <Text id="about.bookCta" label="Booking button text" hint="Opens the consultation form." value={about.bookCta} max={40} errors={errors} onChange={(bookCta) => set("about", { bookCta })} />
              </div>
              <Field id="about.steps" label="Steps" hint="What happens after someone books. Up to 3; hidden when empty." error={errors["about.steps"]}>
                <ListEditor
                  items={about.steps}
                  max={3}
                  numbered
                  addLabel="Add a step"
                  empty={{ heading: "", body: "" }}
                  onChange={(steps) => set("about", { steps })}
                  render={(value, onValue, index) => (
                    <div className="grid gap-2">
                      <Input aria-label={`Step ${index + 1} heading`} placeholder="Free consultation" maxLength={60} value={value.heading} onChange={(event) => onValue({ ...value, heading: event.target.value })} aria-invalid={Boolean(errors[`about.steps.${index}.heading`])} />
                      <Textarea aria-label={`Step ${index + 1} text`} rows={2} maxLength={220} value={value.body} onChange={(event) => onValue({ ...value, body: event.target.value })} aria-invalid={Boolean(errors[`about.steps.${index}.body`])} />
                    </div>
                  )}
                />
              </Field>
            </Card>
          </Anchor>

          <Anchor id="figures">
            <Card title="Key figures" description="The blue band of numbers. Hidden until you add one. Only publish figures you can back up.">
              <ListEditor
                items={figures.items}
                max={4}
                addLabel="Add a figure"
                empty={{ value: "", label: "" }}
                onChange={(items) => set("figures", { items })}
                render={(value, onValue, index) => (
                  <div className="grid gap-2 sm:grid-cols-[9rem_minmax(0,1fr)]">
                    <Input aria-label={`Figure ${index + 1} number`} placeholder="1,200" maxLength={12} value={value.value} onChange={(event) => onValue({ ...value, value: event.target.value })} aria-invalid={Boolean(errors[`figures.items.${index}.value`])} />
                    <Input aria-label={`Figure ${index + 1} label`} placeholder="Students taught" maxLength={60} value={value.label} onChange={(event) => onValue({ ...value, label: event.target.value })} aria-invalid={Boolean(errors[`figures.items.${index}.label`])} />
                  </div>
                )}
              />
              <Text id="figures.note" label="Note under the figures" hint="Optional. E.g. where the numbers come from and when they were checked." multiline value={figures.note} max={240} errors={errors} onChange={(note) => set("figures", { note })} />
            </Card>
          </Anchor>

          <Anchor id="services">
            <Card title="Services" description="The checklist of what you help with, beside a photo.">
              <Text id="services.eyebrow" label="Label" value={services.eyebrow} max={40} errors={errors} onChange={(eyebrow) => set("services", { eyebrow })} />
              <Text id="services.title" label="Title" value={services.title} max={120} errors={errors} onChange={(title) => set("services", { title })} />
              <Text id="services.body" label="Text" multiline value={services.body} max={400} errors={errors} onChange={(body) => set("services", { body })} />
              <Field id="services.items" label="Services" hint="Up to 8." error={errors["services.items"]}>
                <ListEditor
                  items={services.items}
                  max={8}
                  addLabel="Add a service"
                  empty={{ heading: "", body: "" }}
                  onChange={(items) => set("services", { items })}
                  render={(value, onValue, index) => (
                    <div className="grid gap-2">
                      <Input aria-label={`Service ${index + 1} name`} placeholder="Visas" maxLength={60} value={value.heading} onChange={(event) => onValue({ ...value, heading: event.target.value })} aria-invalid={Boolean(errors[`services.items.${index}.heading`])} />
                      <Textarea aria-label={`Service ${index + 1} text`} rows={2} maxLength={220} value={value.body} onChange={(event) => onValue({ ...value, body: event.target.value })} aria-invalid={Boolean(errors[`services.items.${index}.body`])} />
                    </div>
                  )}
                />
              </Field>
            </Card>
          </Anchor>

          <Anchor id="process">
            <Card title="Process" description="The steps from first consultation to departure, in two columns.">
              <Text id="journey.eyebrow" label="Label" value={journey.eyebrow} max={40} errors={errors} onChange={(eyebrow) => set("journey", { eyebrow })} />
              <Text id="journey.title" label="Title" value={journey.title} max={120} errors={errors} onChange={(title) => set("journey", { title })} />
              <Text id="journey.body" label="Text" multiline value={journey.body} max={400} errors={errors} onChange={(body) => set("journey", { body })} />
              <Text id="journey.cta" label="Button text" hint="Opens the consultation form." value={journey.cta} max={40} errors={errors} onChange={(cta) => set("journey", { cta })} />
              <div className="grid gap-4 lg:grid-cols-2">
                {journey.columns.map((column, columnIndex) => {
                  const setColumn = (next: Partial<typeof column>) => set("journey", { columns: journey.columns.map((current, i) => (i === columnIndex ? { ...current, ...next } : current)) });
                  return (
                    <div key={columnIndex} className="grid content-start gap-4 rounded-2xl border border-cms-gray-25 p-4">
                      <Text id={`journey.columns.${columnIndex}.title`} label={`Column ${columnIndex + 1} title`} value={column.title} max={60} errors={errors} onChange={(title) => setColumn({ title })} />
                      <ListEditor
                        items={column.groups}
                        max={4}
                        addLabel="Add a group"
                        empty={{ heading: "", items: [] }}
                        onChange={(groups) => setColumn({ groups })}
                        render={(group, onGroup, groupIndex) => (
                          <div className="grid gap-2 rounded-xl border border-cms-gray-25 p-3">
                            <Input aria-label={`Column ${columnIndex + 1}, group ${groupIndex + 1} heading`} placeholder="Heading" maxLength={60} value={group.heading} onChange={(event) => onGroup({ ...group, heading: event.target.value })} aria-invalid={Boolean(errors[`journey.columns.${columnIndex}.groups.${groupIndex}.heading`])} />
                            <Textarea aria-label={`Column ${columnIndex + 1}, group ${groupIndex + 1} steps, one per line`} rows={3} placeholder="One step per line" value={toLines(group.items)} onChange={(event) => onGroup({ ...group, items: fromLines(event.target.value) })} />
                          </div>
                        )}
                      />
                    </div>
                  );
                })}
              </div>
            </Card>
          </Anchor>

          <Anchor id="testimonials">
            <Card title="Testimonials" description="The heading above the quotes. The quotes come from Testimonials; the section is hidden until one is live.">
              <Text id="testimonials.eyebrow" label="Label" value={testimonials.eyebrow} max={40} errors={errors} onChange={(eyebrow) => set("testimonials", { eyebrow })} />
              <Text id="testimonials.title" label="Title" value={testimonials.title} max={120} errors={errors} onChange={(title) => set("testimonials", { title })} />
              <Link href="/admin/testimonials" className="inline-flex min-h-6 items-center py-1 text-sm font-semibold text-cms-blue hover:underline">
                Edit the testimonials →
              </Link>
            </Card>
          </Anchor>

          <Anchor id="previews">
            <Card title="Expo" description="A card near the end of the page that links to the Expo page. Shown only while an expo is published.">
              <div className="grid gap-4">
                {(["expo"] as const).map((key) => {
                  const block = previews[key];
                  const setBlock = (next: Partial<typeof block>) => set("previews", { [key]: { ...block, ...next } } as Partial<HomeContent["previews"]>);
                  const name = "Expo";
                  return (
                    <div key={key} className="grid content-start gap-4 rounded-2xl border border-cms-gray-25 p-4">
                      <MediaPicker id={`previews.${key}.image`} label={`${name} photo`} spec="Landscape, at least 1200 wide" ratio={16 / 9} minWidth={1200} value={block.image} onChange={(image) => setBlock({ image })} siteImages={images} error={errors[`previews.${key}.image`]} />
                      <Text id={`previews.${key}.title`} label={`${name} title`} value={block.title} max={80} errors={errors} onChange={(title) => setBlock({ title })} />
                      <Text id={`previews.${key}.body`} label={`${name} text`} multiline value={block.body} max={320} errors={errors} onChange={(body) => setBlock({ body })} />
                      <Text id={`previews.${key}.link`} label="Link text" value={block.link} max={40} errors={errors} onChange={(link) => setBlock({ link })} />
                    </div>
                  );
                })}
              </div>
            </Card>
          </Anchor>

          <Anchor id="articles">
            <Card title="Articles" description="The heading above the three newest articles. The section is hidden until an article is published.">
              <Text id="articles.eyebrow" label="Label" value={articles.eyebrow} max={40} errors={errors} onChange={(eyebrow) => set("articles", { eyebrow })} />
              <Text id="articles.title" label="Title" value={articles.title} max={120} errors={errors} onChange={(title) => set("articles", { title })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Text id="articles.more" label="Link text on each card" value={articles.more} max={30} errors={errors} onChange={(more) => set("articles", { more })} />
                <Text id="articles.viewAll" label="Button text" hint="Goes to the Articles page." value={articles.viewAll} max={40} errors={errors} onChange={(viewAll) => set("articles", { viewAll })} />
              </div>
              <Link href="/admin/articles" className="inline-flex min-h-6 items-center py-1 text-sm font-semibold text-cms-blue hover:underline">
                Edit the articles →
              </Link>
            </Card>
          </Anchor>

          <Anchor id="close">
            <Card title="Closing panel" description="The dark panel at the end of the page, with the consultation and WhatsApp buttons and the promises.">
              <Text id="close.title" label="Title" value={close.title} max={120} errors={errors} onChange={(title) => set("close", { title })} />
              <Text id="close.body" label="Text" multiline value={close.body} max={320} errors={errors} onChange={(body) => set("close", { body })} />
            </Card>
          </Anchor>
        </div>
      </div>
    </div>
  );
}
