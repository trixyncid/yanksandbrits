"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import type { FacetOption } from "@/lib/cms/leads";
import type { FacetKey, LeadFilters } from "@/lib/leads/filters";
import { cn } from "@/lib/utils";
import { head, cell } from "../people-list";
import { ColumnFilter } from "./column-filter";

export type LeadRow = {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  programs: string;
  channel: string;
  campaign: string | null;
  form: string;
  received: string;
  receivedAt: string;
  submissions: number;
};

export function LeadsTable({ rows, filters, facets }: { rows: LeadRow[]; filters: LeadFilters; facets: Record<FacetKey, FacetOption[]> }) {
  return (
    // Scrolls sideways on narrow screens; filter menus render in a portal, so they are never clipped.
    <div className="relative overflow-x-auto pb-2">
      <table className="w-full min-w-[54rem] border-separate border-spacing-0">
        <thead>
          <tr className="[&>th]:border-b [&>th]:border-cms-gray-25">
            <th scope="col" className={head}>
              <ColumnFilter label="Received" filters={filters} sorts={[{ value: "newest", label: "Newest first", descending: true }, { value: "oldest", label: "Oldest first" }]} />
            </th>
            <th scope="col" className={head}>
              <ColumnFilter label="Name" filters={filters} sorts={[{ value: "name", label: "Sort A to Z" }, { value: "name-desc", label: "Sort Z to A", descending: true }]} />
            </th>
            <th scope="col" className={head}>
              <ColumnFilter label="Programs" filters={filters} facet="program" options={facets.program} />
            </th>
            <th scope="col" className={head}>
              <ColumnFilter label="Channel" filters={filters} facet="channel" options={facets.channel} />
            </th>
            <th scope="col" className={head}>
              <ColumnFilter label="Form" filters={filters} facet="origin" options={facets.origin} align="end" />
            </th>
            <th scope="col" className={cn(head, "w-14 text-right")}>
              <span className="sr-only">WhatsApp</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((lead) => (
            <tr key={lead.id} className="transition-colors hover:bg-cms-field/70 [&:not(:last-child)>td]:border-b [&:not(:last-child)>td]:border-cms-gray-25/70">
              <td className={cn(cell, "whitespace-nowrap")}>
                <span className="block text-sm font-semibold">{lead.received}</span>
                <span className="block text-xs text-cms-ink/55">{lead.receivedAt}</span>
              </td>
              <td className={cn(cell, "max-w-[15rem]")}>
                <Link href={`/admin/leads/${lead.id}`} className="block truncate text-sm font-semibold hover:text-cms-blue">
                  {lead.name}
                </Link>
                <span className="block text-xs text-cms-ink/55 tabular-nums">
                  {lead.phone}
                  {lead.submissions > 1 ? <span className="ml-1.5 font-semibold text-cms-blue">· sent {lead.submissions}×</span> : null}
                </span>
              </td>
              <td className={cn(cell, "max-w-[14rem] truncate text-sm text-cms-ink/75")}>{lead.programs}</td>
              <td className={cn(cell, "max-w-[13rem]")}>
                <span className="block truncate text-sm">{lead.channel}</span>
                {lead.campaign ? <span className="block truncate text-xs text-cms-ink/55">{lead.campaign}</span> : null}
              </td>
              <td className={cn(cell, "text-sm whitespace-nowrap text-cms-ink/70")}>{lead.form}</td>
              <td className={cn(cell, "text-right")}>
                <a
                  href={`https://wa.me/${lead.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Chat with ${lead.name} on WhatsApp`}
                  title="Open WhatsApp chat"
                  className="inline-grid size-9 place-items-center rounded-xl text-cms-ink/50 transition-colors hover:bg-cms-blue-10 hover:text-cms-blue"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
