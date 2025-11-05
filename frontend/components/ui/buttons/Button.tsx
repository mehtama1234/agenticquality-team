import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../../lib/utils';

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        // Updated to use design tokens
        primary: "bg-primary-600 text-white hover:bg-primary-700 shadow-sm hover:shadow-md",
        secondary: "border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 hover:border-neutral-400",
        outline: "border border-primary-600 text-primary-600 hover:bg-primary-50 hover:border-primary-700",
        ghost: "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900",
        link: "text-primary-600 underline-offset-4 hover:underline hover:text-primary-700",
        destructive: "bg-error-600 text-white hover:bg-error-700 shadow-sm hover:shadow-md",
        // New design system variants
        success: "bg-success-600 text-white hover:bg-success-700 shadow-sm hover:shadow-md",
        warning: "bg-warning-600 text-white hover:bg-warning-700 shadow-sm hover:shadow-md",
        info: "bg-info-600 text-white hover:bg-info-700 shadow-sm hover:shadow-md",
        // Quality Intelligence theme variants
        quality: "bg-quality-purple-600 text-white hover:bg-quality-purple-700 shadow-sm hover:shadow-md",
        teal: "bg-quality-teal-600 text-white hover:bg-quality-teal-700 shadow-sm hover:shadow-md"
      },
      size: {
        xs: "h-7 px-2.5 text-xs",
        sm: "h-8 px-3 text-sm",
        default: "h-10 px-4 py-2 text-base",
        lg: "h-11 px-6 text-lg",
        xl: "h-12 px-8 text-xl",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
        "icon-lg": "h-12 w-12"
      },
      fullWidth: {
        true: "w-full",
        false: ""
      },
      loading: {
        true: "cursor-wait",
        false: ""
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
      fullWidth: false,
      loading: false
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loadingText?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      loading = false,
      leftIcon,
      rightIcon,
      loadingText,
      children,
      disabled,
      asChild = false,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'button';

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, fullWidth, loading, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg
            className={cn(
              "animate-spin",
              size === 'xs' ? "h-3 w-3" :
              size === 'sm' ? "h-3.5 w-3.5" :
              size === 'lg' || size === 'xl' ? "h-5 w-5" :
              "h-4 w-4",
              children || loadingText ? "mr-2" : ""
            )}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {!loading && leftIcon && (
          <span className={cn(
            children ? "mr-2" : "",
            size === 'xs' ? "text-xs" :
            size === 'sm' ? "text-sm" :
            size === 'lg' || size === 'xl' ? "text-lg" :
            "text-base"
          )}>
            {leftIcon}
          </span>
        )}
        {loading && loadingText ? loadingText : children}
        {!loading && rightIcon && (
          <span className={cn(
            children ? "ml-2" : "",
            size === 'xs' ? "text-xs" :
            size === 'sm' ? "text-sm" :
            size === 'lg' || size === 'xl' ? "text-lg" :
            "text-base"
          )}>
            {rightIcon}
          </span>
        )}
      </Comp>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };