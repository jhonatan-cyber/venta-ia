import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";

const cardVariants = cva(
  "rounded-lg border bg-background shadow-sm",
  {
    variants: {
      variant: {},
    },
    defaultVariants: {},
  }
);

export type CardVariant = VariantProps<typeof cardVariants>;

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: NonNullable<CardVariant["variant"]>;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, ...props }, ref) => (
    <div
      ref={ref}
      className={clsx(cardVariants({ variant }), className)}
      {...props}
    />
  )
);
Card.displayName = "Card";

export { Card, cardVariants };
