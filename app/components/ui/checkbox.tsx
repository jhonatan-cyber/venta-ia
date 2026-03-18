import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";

const checkboxVariants = cva(
  "h-4 w-4 shrink-0 border border-input rounded bg-background hover:bg-primary hover:border-primary/50 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:border-primary/60 data-[state=unchecked]:focus:ring-ring",
  {
    variants: {
      variant: {},
    },
    defaultVariants: {},
  }
);

export type CheckboxVariant = VariantProps<typeof checkboxVariants>;

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: NonNullable<CheckboxVariant["variant"]>;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, variant, ...props }, ref) => (
    <input
      type="checkbox"
      ref={ref}
      className={clsx(checkboxVariants({ variant }), className)}
      {...props}
    />
  )
);
Checkbox.displayName = "Checkbox";

export { Checkbox, checkboxVariants };
