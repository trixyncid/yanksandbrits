"use client";

import { cn } from "@/lib/utils";
import { motion, useInView, useScroll, useSpring, useTransform } from "motion/react";
import { Plane } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";

// Every effect here stays still for visitors who ask for less motion, and pointer effects
// react to a mouse only: on touch screens a tilt or glow would jump around under the finger.

const ease = [0.22, 1, 0.36, 1] as const;

const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
/**
 * The visitor's "reduce motion" setting. The server cannot know it, so the first render assumes motion
 * and React re-renders right after hydration; reading it directly made the server and browser HTML differ.
 */
function useStill() {
  return useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);
}
const spring = { stiffness: 180, damping: 22, mass: 0.6 };

/** Leans toward the mouse like a card held in the hand, then settles back when the mouse leaves. */
export function Tilt({ children, className, max = 5 }: { children: ReactNode; className?: string; max?: number }) {
  const reduce = useStill();
  const rotateX = useSpring(0, spring);
  const rotateY = useSpring(0, spring);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    rotateY.set(((event.clientX - box.left) / box.width - 0.5) * 2 * max);
    rotateX.set(-((event.clientY - box.top) / box.height - 0.5) * 2 * max);
  }
  function leave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <motion.div className={className} style={{ rotateX, rotateY, transformPerspective: 900 }} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </motion.div>
  );
}

/** Fills a rounded, overflow-hidden frame and scrolls a little slower than the page. */
export function ParallaxFill({ children, distance = 36 }: { children: ReactNode; distance?: number }) {
  const frame = useRef<HTMLDivElement>(null);
  const reduce = useStill();
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance]);
  return (
    <div ref={frame} className="absolute inset-0">
      {/* Scaled up so the moving picture never shows a gap at the frame's edge. */}
      <motion.div className="absolute inset-0" style={{ y: reduce ? 0 : y, scale: reduce ? 1 : 1.14 }}>
        {children}
      </motion.div>
    </div>
  );
}

/** Drifts against the scroll, so a badge on a photo seems to float above it. */
export function Drift({ children, className, distance = 18 }: { children: ReactNode; className?: string; distance?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useStill();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  return (
    <motion.div ref={ref} className={className} style={{ y: reduce ? 0 : y }}>
      {children}
    </motion.div>
  );
}

/** The route between two places: the dashed line draws itself and the plane flies in to the middle. */
export function FlightPath({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduce = useStill();
  // Reduced motion still waits for the card to be seen, then shows the plane at once.
  const arrived = inView;

  return (
    <span ref={ref} className={cn("relative flex w-20 items-center justify-center sm:w-36", className)}>
      <motion.span
        className="absolute inset-x-0 top-1/2 origin-left border-t border-dashed border-brand/40"
        aria-hidden="true"
        initial={false}
        animate={{ scaleX: arrived ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 1, ease }}
      />
      <motion.span
        className="relative grid size-11 place-items-center rounded-full bg-brand text-white shadow-[0_8px_20px_rgb(37_60_161/0.35)]"
        aria-hidden="true"
        initial={false}
        animate={arrived ? { x: 0, opacity: 1, rotate: 0 } : { x: "-150%", opacity: 0, rotate: -14 }}
        transition={{ duration: reduce ? 0 : 1.2, ease, delay: reduce ? 0 : 0.15 }}
        whileHover={reduce ? undefined : { x: 6, rotate: 10, scale: 1.08 }}
      >
        <Plane className="size-5" />
      </motion.span>
    </span>
  );
}

/**
 * A soft glow that follows the mouse across its parent (which needs `relative isolate overflow-hidden`).
 * It rests in the bottom-right corner, where the static glow used to be, and returns there on leave.
 */
export function Spotlight({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useStill();
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  useEffect(() => {
    const glow = ref.current;
    const parent = glow?.parentElement;
    if (!glow || !parent) return;
    const rest = () => {
      x.jump(parent.clientWidth - glow.offsetWidth + 96);
      y.jump(parent.clientHeight - glow.offsetHeight + 160);
    };
    const restSoftly = () => {
      x.set(parent.clientWidth - glow.offsetWidth + 96);
      y.set(parent.clientHeight - glow.offsetHeight + 160);
    };
    rest();
    const observer = new ResizeObserver(rest);
    observer.observe(parent);
    if (reduce) return () => observer.disconnect();

    const move = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = parent.getBoundingClientRect();
      x.set(event.clientX - box.left - glow.offsetWidth / 2);
      y.set(event.clientY - box.top - glow.offsetHeight / 2);
    };
    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerleave", restSoftly);
    return () => {
      observer.disconnect();
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerleave", restSoftly);
    };
  }, [reduce, x, y]);

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none absolute top-0 left-0 -z-10 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgb(37_60_161/0.9),transparent)]", className)}
      style={{ x, y }}
    />
  );
}
