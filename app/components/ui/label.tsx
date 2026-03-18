import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";

const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
  {
    variants: {
      // We can add variants if needed, but for now we keep it simple.
    },
    defaultVariants: {},
  }
);

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** Change the base styles of the label. */
  variant?: VariantProps<typeof labelVariants>;
}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, ...props }, ref) => (
    <label
      className={clsx(labelVariants(), className)}
      ref={ref}
      {...props}
    />
  )
);
Label.displayName = "Label";

export { Label, labelVariants };