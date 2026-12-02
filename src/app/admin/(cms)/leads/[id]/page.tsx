import { ArrowLeft, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { DeleteLeadButton } from "@/components/admin/delete-lead-button";
import { PageHeader, panel, primaryAction } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/cms/format";
import { getLead } from "@/lib/cms/leads";
import { getPrograms } from "@/lib/programs";
import { cn } from "@/lib/utils";
import { formatWhatsapp } from "@/lib/validation/phone";

export const metadata: Metadata = { title: "Lead" };

// Per-user and behind sign-in: allowed to block (see the CMS layout).
export const instant = false;


export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  const { id } = await params;
  // Ids are UUIDs; anything else cannot be a lead.
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [lead, programs] = await Promise.all([getLead(id), getPrograms("en")]);
  if (!lead) notFound();
  const programName = new Map(programs.map((program) => [program.slug, program.name]));
  const firstDifferent = lead.firstUtmCampaign && lead.firstUtmCampaign !== lead.utmCampaign;

  return (
    <div className="mx-auto max-w-[100rem]">
      <Link href="/admin/leads" className="mb-4 inline-flex min-h-6 items-center gap-1.5 py-1 text-sm font-semibold text-cms-ink/60 hover:text-cms-blue">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All leads
      </Link>
      <PageHeader
        eyebrow={`Lead · ${lead.id.slice(0, 8).toUpperCase()}`}
        title={lead.name}
        description={`Received ${formatDateTime(lead.createdAt)} (Medan time) from the ${lead.origin === "whatsapp" ? "WhatsApp pop-up" : "Contact page"}.${lead.submissions > 1 ? ` Sent ${lead.submissions} times; the latest on ${formatDateTime(lead.updatedAt)}.` : ""}`}
        actions={
          <a href={`https://wa.me/${lead.whatsapp}`} target="_blank" rel="noopener noreferrer" className={primaryAction}>
            <MessageCircle className="size-4" aria-hidden="true" />
            Chat on WhatsApp
          </a>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid grid-cols-1 content-start gap-5">
          <Card title="Request">
            <Row label="WhatsApp">
              <a href={`https://wa.me/${lead.whatsapp}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-cms-blue tabular-nums hover:underline">
                {formatWhatsapp(lead.whatsapp)}
              </a>
            </Row>
            <Row label="Programs">
              <span className="flex flex-wrap gap-1.5">
                {lead.programs.map((slug) => (
                  <span key={slug} className="rounded-full bg-cms-blue-10 px-2.5 py-0.5 text-xs font-semibold text-cms-blue">
                    {programName.get(slug) ?? slug}
                  </span>
                ))}
              </span>
            </Row>
            <Row label="Language">{lead.locale === "id" ? "Indonesian" : "English"}</Row>
          </Card>
        </div>

        <div className="grid grid-cols-1 content-start gap-5">
          <Card title="Where they came from">
            <Row label="Channel">
              <span className="font-semibold">{lead.channel}</span>
            </Row>
            <Row label="Came from">{lead.utmSource || lead.utmMedium ? `${lead.utmSource ?? "—"} / ${lead.utmMedium ?? "—"}` : <Empty />}</Row>
            <Row label="Ad campaign">{lead.utmCampaign ?? <Empty />}</Row>
            {lead.utmContent ? <Row label="Ad content">{lead.utmContent}</Row> : null}
            {lead.utmTerm ? <Row label="Search keyword">{lead.utmTerm}</Row> : null}
            {firstDifferent ? <Row label="First ad campaign seen">{lead.firstUtmCampaign}</Row> : null}
            <Row label="First page visited">{lead.landingPage ? <span className="break-all">{lead.landingPage}</span> : <Empty />}</Row>
            <Row label="Referred by website">{lead.referrer ? <span className="break-all">{lead.referrer}</span> : <Empty text="Direct or unknown" />}</Row>
            <Row label="Device">{lead.device ? lead.device[0].toUpperCase() + lead.device.slice(1) : <Empty />}</Row>
          </Card>

          {user.role === "admin" ? (
            <section className={cn(panel, "p-5")}>
              <h2 className="text-sm font-semibold">Delete this person&rsquo;s details</h2>
              <p className="mt-1 mb-4 text-sm leading-6 text-cms-ink/60">Use this when someone asks you to erase their data, as Indonesia&rsquo;s data protection law (UU PDP) requires. Only admins can do this.</p>
              <DeleteLeadButton id={lead.id} name={lead.name} />
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={cn(panel, "p-5 sm:p-6")}>
      <h2 className="mb-3 text-base font-semibold">{title}</h2>
      <dl className="divide-y divide-cms-gray-25/70">{children}</dl>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-2.5 sm:grid-cols-[9rem_1fr] sm:gap-4">
      <dt className="text-sm text-cms-ink/55">{label}</dt>
      <dd className="min-w-0 text-sm">{children}</dd>
    </div>
  );
}

function Empty({ text = "Not given" }: { text?: string }) {
  return <span className="text-cms-ink/40">{text}</span>;
}
