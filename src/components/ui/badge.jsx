import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-red-600 text-white",
        warm:
          "border-transparent bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200",
        outline:
          "border-orange-200 text-stone-700 dark:border-stone-700 dark:text-stone-300",
        success:
          "border-transparent bg-emerald-600 text-white",
        warning:
          "border-transparent bg-amber-500 text-white",
        muted:
          "border-transparent bg-stone-200 text-stone-700 dark:bg-stone-700 dark:text-stone-200",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Badge({ className, variant, ...props }) {
  return (
    <span
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
