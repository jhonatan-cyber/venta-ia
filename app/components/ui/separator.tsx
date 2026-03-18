import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";

const separatorVariants = cva(
  "h-px w-full bg-muted",
  {
    variants: {
      variant: {},
    },
    defaultVariants: {},
  }
);

export type SeparatorVariant = VariantProps<typeof separatorVariants>;

interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: NonNullable<SeparatorVariant["variant"]>;
}

const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  ({ className, variant, ...props }, ref) => (
    <div
      ref={ref}
      className={clsx(separatorVariants({ variant }), className)}
      {...props}
    />
  )
);
Separator.displayName = "Separator";

export { Separator, separatorVariants };
