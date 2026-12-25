import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-red-600 text-white shadow hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500",
        warm:
          "bg-gradient-to-r from-red-600 to-orange-600 text-white shadow hover:from-red-700 hover:to-orange-700",
        outline:
          "border border-orange-200 bg-white hover:bg-orange-50 text-stone-800 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800",
        ghost:
          "hover:bg-orange-100 hover:text-stone-900 dark:hover:bg-stone-800 dark:hover:text-stone-50",
        secondary:
          "bg-orange-100 text-stone-800 hover:bg-orange-200 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700",
        destructive:
          "bg-red-600 text-white shadow-sm hover:bg-red-700",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

const Button = React.forwardRef(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";

export { Button, buttonVariants };
