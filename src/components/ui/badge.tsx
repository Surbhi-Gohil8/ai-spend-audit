import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-wide transition",
  {
    variants: {
      variant: {
        default: "border-white/10 bg-white/5 text-[var(--foreground)]",
        accent: "border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[var(--accent-foreground)]",
        success: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
        muted: "border-transparent bg-white/5 text-[var(--muted)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
