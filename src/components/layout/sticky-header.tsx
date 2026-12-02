"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState, type ReactNode } from "react";

/**
 * On phones: a frosted bar with a hairline. On desktop it starts see-through over the page's top band
 * and the frosted bar fades in once the page scrolls (styles in globals.css, under `.site-header`).
 */
export function StickyHeader({ children, className }: { children: ReactNode; className?: string }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      data-scrolled={scrolled || undefined}
      className={cn(
        "site-header group/header sticky top-0 z-[var(--z-header)] border-b border-line/70 bg-white/85 text-ink backdrop-blur-md transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300",
        scrolled && "shadow-[0_8px_24px_rgb(25_27_34/0.06)]",
        className,
      )}
    >
      {children}
    </header>
  );
}
