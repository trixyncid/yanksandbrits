import { Eyebrow, Lead } from "@/components/layout/section";
import { buttonVariants } from "@/components/ui/button";
import { getBundle } from "@/lib/content";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  const copy = getBundle("en");
  return (
    <section className="relative isolate overflow-hidden bg-accent-soft/60">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-5 py-24 text-center md:py-32">
        <Eyebrow>404</Eyebrow>
        <h1 className="mt-3 max-w-[18ch] text-[clamp(2.5rem,1.4rem+3.2vw,4.5rem)] leading-[1.03] text-balance">{copy.notFound.title}</h1>
        <Lead className="mx-auto">{copy.notFound.body}</Lead>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/contact" className={buttonVariants()}>
            {copy.nav.cta}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link href="/" className={buttonVariants({ variant: "secondary" })}>
            {copy.notFound.home}
          </Link>
        </div>
      </div>
    </section>
  );
}
