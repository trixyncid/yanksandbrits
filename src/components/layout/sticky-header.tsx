"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState, type ReactNode } from "react";

/** Solid paper header with a hairline; a soft shadow appears once the page scrolls. */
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
      className={cn(
        "group/header sticky top-0 z-[var(--z-header)] border-b border-line/70 bg-white/85 text-ink backdrop-blur-md transition-shadow duration-300",
        scrolled && "shadow-[0_8px_24px_rgb(25_27_34/0.06)]",
        className,
      )}
    >
      {children}
    </header>
  );
}
