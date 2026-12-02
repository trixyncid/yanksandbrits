import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** Editorial buttons: squared-off, solid blue for the one action that matters, outlined for the rest. */
export const buttonVariants = cva(
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-semibold transition-colors duration-200 disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-brand text-white hover:bg-brand-deep",
        secondary: "border border-ink/20 bg-transparent text-ink hover:border-ink/40 hover:bg-sand",
        outline: "border border-line bg-white text-brand hover:bg-accent-soft",
        inverse: "bg-white text-brand hover:bg-accent-soft",
        ghost: "border border-white/35 text-white hover:bg-white/10",
        link: "min-h-11 px-0 text-brand underline-offset-4 hover:underline",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;

export function Button({
  className,
  variant,
  asChild = false,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant }), className)} {...props} />;
}
