/**
 * Input Component
 *
 * A comprehensive input component built with our design system tokens.
 * Supports various types, sizes, states, and validation patterns.
 */

import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../design-system/utils';
import { Flex, Text } from '../../design-system/primitives';

// ====================================================================
// INPUT VARIANTS
// ====================================================================

const inputVariants = cva(
  "w-full rounded-md border font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 placeholder:text-neutral-400",
  {
    variants: {
      variant: {
        default: "border-neutral-300 bg-white text-neutral-900 focus:border-primary-500 focus:ring-primary-500/20",
        filled: "border-transparent bg-neutral-100 text-neutral-900 focus:border-primary-500 focus:ring-primary-500/20 focus:bg-white",
        ghost: "border-transparent bg-transparent text-neutral-900 focus:border-primary-500 focus:ring-primary-500/20 focus:bg-neutral-50",
        error: "border-error-500 bg-error-50 text-error-900 focus:border-error-600 focus:ring-error-500/20 placeholder:text-error-400",
        success: "border-success-500 bg-success-50 text-success-900 focus:border-success-600 focus:ring-success-500/20 placeholder:text-success-400",
        warning: "border-warning-500 bg-warning-50 text-warning-900 focus:border-warning-600 focus:ring-warning-500/20 placeholder:text-warning-400",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-base",
        lg: "h-12 px-4 text-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

const labelVariants = cva(
  "block font-medium",
  {
    variants: {
      size: {
        sm: "text-sm mb-1",
        md: "text-base mb-2",
        lg: "text-lg mb-2",
      },
      variant: {
        default: "text-neutral-700",
        error: "text-error-700",
        success: "text-success-700",
        warning: "text-warning-700",
      },
    },
    defaultVariants: {
      size: "md",
      variant: "default",
    },
  }
);

const helperTextVariants = cva(
  "mt-1 text-sm",
  {
    variants: {
      variant: {
        default: "text-neutral-600",
        error: "text-error-600",
        success: "text-success-600",
        warning: "text-warning-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

// ====================================================================
// INPUT TYPES
// ====================================================================

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {
  label?: string;
  helperText?: string;
  error?: string;
  success?: string;
  warning?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  leftAddon?: React.ReactNode;
  rightAddon?: React.ReactNode;
  containerClassName?: string;
  labelClassName?: string;
  helperTextClassName?: string;
}

// ====================================================================
// INPUT COMPONENT
// ====================================================================

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      containerClassName,
      labelClassName,
      helperTextClassName,
      variant,
      size,
      label,
      helperText,
      error,
      success,
      warning,
      leftIcon,
      rightIcon,
      leftAddon,
      rightAddon,
      id,
      ...props
    },
    ref
  ) => {
    // Generate unique ID if not provided
    const inputId = id || React.useId();

    // Determine the actual variant based on state
    const actualVariant = error ? 'error' : success ? 'success' : warning ? 'warning' : variant;

    // Get status message
    const statusMessage = error || success || warning || helperText;
    const statusVariant = error ? 'error' : success ? 'success' : warning ? 'warning' : 'default';

    return (
      <div className={cn("w-full", containerClassName)}>
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className={cn(labelVariants({ size, variant: statusVariant }), labelClassName)}
          >
            {label}
          </label>
        )}

        {/* Input Container */}
        <div className="relative">
          {/* Left Addon */}
          {leftAddon && (
            <div className="absolute inset-y-0 left-0 flex items-center">
              <div className={cn(
                "px-3 border-r border-neutral-300 bg-neutral-50 text-neutral-500 text-sm",
                size === 'sm' ? "h-8" : size === 'lg' ? "h-12" : "h-10",
                "rounded-l-md border-l border-t border-b",
                actualVariant === 'error' && "border-error-500 bg-error-50 text-error-600",
                actualVariant === 'success' && "border-success-500 bg-success-50 text-success-600",
                actualVariant === 'warning' && "border-warning-500 bg-warning-50 text-warning-600"
              )}>
                {leftAddon}
              </div>
            </div>
          )}

          {/* Left Icon */}
          {leftIcon && !leftAddon && (
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <div className={cn(
                "text-neutral-400",
                size === 'sm' ? "text-sm" : size === 'lg' ? "text-lg" : "text-base",
                actualVariant === 'error' && "text-error-400",
                actualVariant === 'success' && "text-success-400",
                actualVariant === 'warning' && "text-warning-400"
              )}>
                {leftIcon}
              </div>
            </div>
          )}

          {/* Input Field */}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              inputVariants({ variant: actualVariant, size }),
              leftIcon && !leftAddon && "pl-10",
              leftAddon && "pl-20",
              rightIcon && !rightAddon && "pr-10",
              rightAddon && "pr-20",
              className
            )}
            {...props}
          />

          {/* Right Icon */}
          {rightIcon && !rightAddon && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <div className={cn(
                "text-neutral-400",
                size === 'sm' ? "text-sm" : size === 'lg' ? "text-lg" : "text-base",
                actualVariant === 'error' && "text-error-400",
                actualVariant === 'success' && "text-success-400",
                actualVariant === 'warning' && "text-warning-400"
              )}>
                {rightIcon}
              </div>
            </div>
          )}

          {/* Right Addon */}
          {rightAddon && (
            <div className="absolute inset-y-0 right-0 flex items-center">
              <div className={cn(
                "px-3 border-l border-neutral-300 bg-neutral-50 text-neutral-500 text-sm",
                size === 'sm' ? "h-8" : size === 'lg' ? "h-12" : "h-10",
                "rounded-r-md border-r border-t border-b",
                actualVariant === 'error' && "border-error-500 bg-error-50 text-error-600",
                actualVariant === 'success' && "border-success-500 bg-success-50 text-success-600",
                actualVariant === 'warning' && "border-warning-500 bg-warning-50 text-warning-600"
              )}>
                {rightAddon}
              </div>
            </div>
          )}
        </div>

        {/* Helper Text / Status Message */}
        {statusMessage && (
          <Text
            className={cn(helperTextVariants({ variant: statusVariant }), helperTextClassName)}
          >
            {statusMessage}
          </Text>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

// ====================================================================
// TEXTAREA COMPONENT
// ====================================================================

const textareaVariants = cva(
  "w-full rounded-md border font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 placeholder:text-neutral-400 resize-vertical",
  {
    variants: {
      variant: {
        default: "border-neutral-300 bg-white text-neutral-900 focus:border-primary-500 focus:ring-primary-500/20",
        filled: "border-transparent bg-neutral-100 text-neutral-900 focus:border-primary-500 focus:ring-primary-500/20 focus:bg-white",
        ghost: "border-transparent bg-transparent text-neutral-900 focus:border-primary-500 focus:ring-primary-500/20 focus:bg-neutral-50",
        error: "border-error-500 bg-error-50 text-error-900 focus:border-error-600 focus:ring-error-500/20 placeholder:text-error-400",
        success: "border-success-500 bg-success-50 text-success-900 focus:border-success-600 focus:ring-success-500/20 placeholder:text-success-400",
        warning: "border-warning-500 bg-warning-50 text-warning-900 focus:border-warning-600 focus:ring-warning-500/20 placeholder:text-warning-400",
      },
      size: {
        sm: "min-h-[80px] px-3 py-2 text-sm",
        md: "min-h-[100px] px-4 py-3 text-base",
        lg: "min-h-[120px] px-4 py-3 text-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'>,
    VariantProps<typeof textareaVariants> {
  label?: string;
  helperText?: string;
  error?: string;
  success?: string;
  warning?: string;
  containerClassName?: string;
  labelClassName?: string;
  helperTextClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      containerClassName,
      labelClassName,
      helperTextClassName,
      variant,
      size,
      label,
      helperText,
      error,
      success,
      warning,
      id,
      ...props
    },
    ref
  ) => {
    const textareaId = id || React.useId();
    const actualVariant = error ? 'error' : success ? 'success' : warning ? 'warning' : variant;
    const statusMessage = error || success || warning || helperText;
    const statusVariant = error ? 'error' : success ? 'success' : warning ? 'warning' : 'default';

    return (
      <div className={cn("w-full", containerClassName)}>
        {label && (
          <label
            htmlFor={textareaId}
            className={cn(labelVariants({ size, variant: statusVariant }), labelClassName)}
          >
            {label}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          className={cn(textareaVariants({ variant: actualVariant, size }), className)}
          {...props}
        />

        {statusMessage && (
          <Text
            className={cn(helperTextVariants({ variant: statusVariant }), helperTextClassName)}
          >
            {statusMessage}
          </Text>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

// ====================================================================
// EXPORTS
// ====================================================================

export { inputVariants, textareaVariants, labelVariants, helperTextVariants };