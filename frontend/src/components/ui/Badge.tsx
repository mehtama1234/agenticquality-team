/**
 * Badge Component
 *
 * A flexible badge component for status indicators, labels, and notifications.
 * Supports various styles, sizes, and semantic variants.
 */

import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../design-system/utils';

// ====================================================================
// BADGE VARIANTS
// ====================================================================

const badgeVariants = cva(
  "inline-flex items-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1",
  {
    variants: {
      variant: {
        // Filled variants
        default: "border-transparent bg-primary-100 text-primary-800 hover:bg-primary-200",
        secondary: "border-transparent bg-neutral-100 text-neutral-800 hover:bg-neutral-200",
        success: "border-transparent bg-success-100 text-success-800 hover:bg-success-200",
        warning: "border-transparent bg-warning-100 text-warning-800 hover:bg-warning-200",
        error: "border-transparent bg-error-100 text-error-800 hover:bg-error-200",
        info: "border-transparent bg-info-100 text-info-800 hover:bg-info-200",

        // Outlined variants
        "outline-default": "border border-primary-300 bg-transparent text-primary-700 hover:bg-primary-50",
        "outline-secondary": "border border-neutral-300 bg-transparent text-neutral-700 hover:bg-neutral-50",
        "outline-success": "border border-success-300 bg-transparent text-success-700 hover:bg-success-50",
        "outline-warning": "border border-warning-300 bg-transparent text-warning-700 hover:bg-warning-50",
        "outline-error": "border border-error-300 bg-transparent text-error-700 hover:bg-error-50",
        "outline-info": "border border-info-300 bg-transparent text-info-700 hover:bg-info-50",

        // Solid variants
        "solid-default": "border-transparent bg-primary-600 text-white hover:bg-primary-700",
        "solid-secondary": "border-transparent bg-neutral-600 text-white hover:bg-neutral-700",
        "solid-success": "border-transparent bg-success-600 text-white hover:bg-success-700",
        "solid-warning": "border-transparent bg-warning-600 text-white hover:bg-warning-700",
        "solid-error": "border-transparent bg-error-600 text-white hover:bg-error-700",
        "solid-info": "border-transparent bg-info-600 text-white hover:bg-info-700",

        // Soft variants
        "soft-default": "border-transparent bg-primary-50 text-primary-600 hover:bg-primary-100",
        "soft-secondary": "border-transparent bg-neutral-50 text-neutral-600 hover:bg-neutral-100",
        "soft-success": "border-transparent bg-success-50 text-success-600 hover:bg-success-100",
        "soft-warning": "border-transparent bg-warning-50 text-warning-600 hover:bg-warning-100",
        "soft-error": "border-transparent bg-error-50 text-error-600 hover:bg-error-100",
        "soft-info": "border-transparent bg-info-50 text-info-600 hover:bg-info-100",

        // Quality Intelligence theme variants
        "quality": "border-transparent bg-quality-purple-100 text-quality-purple-800 hover:bg-quality-purple-200",
        "teal": "border-transparent bg-quality-teal-100 text-quality-teal-800 hover:bg-quality-teal-200",
      },
      size: {
        xs: "px-1.5 py-0.5 text-xs rounded",
        sm: "px-2 py-0.5 text-xs rounded-md",
        md: "px-2.5 py-0.5 text-sm rounded-md",
        lg: "px-3 py-1 text-sm rounded-lg",
        xl: "px-4 py-1.5 text-base rounded-lg",
      },
      dot: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      // Add dot spacing for badges with dots
      {
        dot: true,
        size: "xs",
        className: "pl-1.5",
      },
      {
        dot: true,
        size: "sm",
        className: "pl-2",
      },
      {
        dot: true,
        size: "md",
        className: "pl-2.5",
      },
      {
        dot: true,
        size: "lg",
        className: "pl-3",
      },
      {
        dot: true,
        size: "xl",
        className: "pl-4",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "md",
      dot: false,
    },
  }
);

// ====================================================================
// BADGE INTERFACE
// ====================================================================

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRemove?: () => void;
  removable?: boolean;
  dot?: boolean;
  dotColor?: string;
}

// ====================================================================
// BADGE COMPONENT
// ====================================================================

export const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  (
    {
      className,
      variant,
      size,
      dot,
      dotColor,
      leftIcon,
      rightIcon,
      onRemove,
      removable = false,
      children,
      asChild = false,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'div';

    // Determine dot color based on variant
    const getDotColor = () => {
      if (dotColor) return dotColor;

      if (variant?.includes('success')) return 'bg-success-500';
      if (variant?.includes('warning')) return 'bg-warning-500';
      if (variant?.includes('error')) return 'bg-error-500';
      if (variant?.includes('info')) return 'bg-info-500';
      if (variant?.includes('secondary')) return 'bg-neutral-500';
      if (variant?.includes('quality')) return 'bg-quality-purple-500';
      if (variant?.includes('teal')) return 'bg-quality-teal-500';
      return 'bg-primary-500';
    };

    const dotSize = size === 'xs' ? 'w-1.5 h-1.5' :
                   size === 'sm' ? 'w-2 h-2' :
                   size === 'lg' ? 'w-2.5 h-2.5' :
                   size === 'xl' ? 'w-3 h-3' : 'w-2 h-2';

    const iconSize = size === 'xs' ? 'w-3 h-3' :
                    size === 'sm' ? 'w-3.5 h-3.5' :
                    size === 'lg' ? 'w-4 h-4' :
                    size === 'xl' ? 'w-5 h-5' : 'w-3.5 h-3.5';

    return (
      <Comp
        ref={ref}
        className={cn(badgeVariants({ variant, size, dot, className }))}
        {...props}
      >
        {/* Status Dot */}
        {dot && (
          <span
            className={cn(
              "rounded-full mr-1.5",
              dotSize,
              getDotColor()
            )}
          />
        )}

        {/* Left Icon */}
        {leftIcon && (
          <span className={cn("mr-1", iconSize)}>
            {leftIcon}
          </span>
        )}

        {/* Content */}
        {children}

        {/* Right Icon */}
        {rightIcon && !removable && (
          <span className={cn("ml-1", iconSize)}>
            {rightIcon}
          </span>
        )}

        {/* Remove Button */}
        {(removable || onRemove) && (
          <button
            type="button"
            onClick={onRemove}
            className={cn(
              "ml-1 rounded-full focus:outline-none focus:ring-1 focus:ring-offset-1 transition-colors",
              iconSize,
              "hover:bg-black/10 focus:bg-black/10"
            )}
          >
            <svg
              className="w-full h-full"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            <span className="sr-only">Remove</span>
          </button>
        )}
      </Comp>
    );
  }
);

Badge.displayName = 'Badge';

// ====================================================================
// NOTIFICATION BADGE COMPONENT
// ====================================================================

export interface NotificationBadgeProps extends Omit<BadgeProps, 'children'> {
  count?: number;
  showZero?: boolean;
  max?: number;
  showDot?: boolean;
}

export const NotificationBadge = React.forwardRef<HTMLDivElement, NotificationBadgeProps>(
  ({ count = 0, showZero = false, max = 99, showDot = false, ...props }, ref) => {
    if (!showZero && count === 0 && !showDot) {
      return null;
    }

    if (showDot && count === 0) {
      return (
        <Badge
          ref={ref}
          variant="solid-error"
          size="xs"
          className="w-2 h-2 p-0 rounded-full"
          {...props}
        />
      );
    }

    const displayCount = count > max ? `${max}+` : count.toString();

    return (
      <Badge
        ref={ref}
        variant="solid-error"
        size="xs"
        className="min-w-[1.25rem] h-5 px-1 flex items-center justify-center text-xs font-bold rounded-full"
        {...props}
      >
        {displayCount}
      </Badge>
    );
  }
);

NotificationBadge.displayName = 'NotificationBadge';

// ====================================================================
// STATUS BADGE COMPONENT
// ====================================================================

export interface StatusBadgeProps extends Omit<BadgeProps, 'variant' | 'dot'> {
  status: 'online' | 'offline' | 'away' | 'busy' | 'idle';
  showText?: boolean;
}

export const StatusBadge = React.forwardRef<HTMLDivElement, StatusBadgeProps>(
  ({ status, showText = false, className, ...props }, ref) => {
    const statusConfig = {
      online: {
        variant: 'soft-success' as const,
        dotColor: 'bg-success-500',
        text: 'Online',
      },
      offline: {
        variant: 'soft-secondary' as const,
        dotColor: 'bg-neutral-400',
        text: 'Offline',
      },
      away: {
        variant: 'soft-warning' as const,
        dotColor: 'bg-warning-500',
        text: 'Away',
      },
      busy: {
        variant: 'soft-error' as const,
        dotColor: 'bg-error-500',
        text: 'Busy',
      },
      idle: {
        variant: 'soft-info' as const,
        dotColor: 'bg-info-500',
        text: 'Idle',
      },
    };

    const config = statusConfig[status];

    return (
      <Badge
        ref={ref}
        variant={config.variant}
        dot={true}
        dotColor={config.dotColor}
        className={cn("font-medium", className)}
        {...props}
      >
        {showText && config.text}
      </Badge>
    );
  }
);

StatusBadge.displayName = 'StatusBadge';

// ====================================================================
// EXPORTS
// ====================================================================

export { badgeVariants };