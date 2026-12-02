import { cn } from "@/lib/utils";

// Shared table styles for the CMS list pages.

export const head = "px-4 py-3 text-left text-xs font-semibold whitespace-nowrap text-cms-ink/50 first:pl-6 last:pr-6";
export const cell = "px-4 py-3.5 align-middle first:pl-6 last:pr-6";

export function Pill({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", on ? "bg-cms-blue-10 text-cms-blue" : "bg-cms-gray-25 text-cms-ink/65")}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {children}
    </span>
  );
}
