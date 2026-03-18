import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";

const toastVariants = cva(
  "pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-4 pb-3 shadow-lg",
  {
    variants: {
      variant: {
        default: "border-primary bg-primary text-primary-foreground",
        destructive: "border-destructive bg-destructive text-destructive-foreground",
        success: "border-green-500 bg-green-500 text-white",
        warning: "border-yellow-500 bg-yellow-500 text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export type ToastVariant = VariantProps<typeof toastVariants>;

interface ToastProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: NonNullable<ToastVariant["variant"]>;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  swipeDirection?: "right" | "left";
}

const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  ({ className, variant, title, description, action, ...props }, ref) => (
    <div
      ref={ref}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className={clsx(toastVariants({ variant }), className)}
      {...props}
    >
      <div className="flex-1 space-y-2 text-sm">
        {title && <div className="font-medium">{title}</div>}
        {description && <div className="text-xs opacity-80">{description}</div>}
      </div>
      <div className="flex items-center space-x-2">
        {action}
      </div>
    </div>
  )
);
Toast.displayName = "Toast";

export { Toast, toastVariants };
