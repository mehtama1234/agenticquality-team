/**
 * Card Component
 *
 * A flexible card component with multiple variants and composition patterns.
 * Built with our design system tokens for consistent styling.
 */

import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../design-system/utils';

// ====================================================================
// CARD VARIANTS
// ====================================================================

const cardVariants = cva(
  "rounded-lg border transition-all duration-200",
  {
    variants: {
      variant: {
        default: "border-neutral-200 bg-white shadow-sm hover:shadow-md",
        elevated: "border-transparent bg-white shadow-lg hover:shadow-xl",
        outlined: "border-neutral-300 bg-white shadow-none hover:border-neutral-400",
        filled: "border-transparent bg-neutral-50 shadow-none hover:bg-neutral-100",
        gradient: "border-transparent bg-gradient-to-br from-primary-50 to-quality-purple-50 shadow-sm hover:shadow-md",
        glass: "border-white/20 bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl",
        // Status variants
        success: "border-success-200 bg-success-50 shadow-sm",
        warning: "border-warning-200 bg-warning-50 shadow-sm",
        error: "border-error-200 bg-error-50 shadow-sm",
        info: "border-info-200 bg-info-50 shadow-sm",
      },
      size: {
        sm: "p-4",
        md: "p-6",
        lg: "p-8",
        xl: "p-10",
      },
      interactive: {
        true: "cursor-pointer hover:scale-[1.02] active:scale-[0.98]",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      interactive: false,
    },
  }
);

const cardHeaderVariants = cva(
  "flex flex-col space-y-1.5",
  {
    variants: {
      size: {
        sm: "pb-3",
        md: "pb-4",
        lg: "pb-6",
        xl: "pb-8",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const cardTitleVariants = cva(
  "font-semibold leading-none tracking-tight",
  {
    variants: {
      size: {
        sm: "text-lg",
        md: "text-xl",
        lg: "text-2xl",
        xl: "text-3xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const cardDescriptionVariants = cva(
  "text-muted-foreground",
  {
    variants: {
      size: {
        sm: "text-sm",
        md: "text-base",
        lg: "text-lg",
        xl: "text-xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const cardContentVariants = cva(
  "",
  {
    variants: {
      size: {
        sm: "text-sm",
        md: "text-base",
        lg: "text-lg",
        xl: "text-xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const cardFooterVariants = cva(
  "flex items-center",
  {
    variants: {
      size: {
        sm: "pt-3",
        md: "pt-4",
        lg: "pt-6",
        xl: "pt-8",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

// ====================================================================
// CARD INTERFACES
// ====================================================================

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  asChild?: boolean;
}

export interface CardHeaderProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardHeaderVariants> {
  asChild?: boolean;
}

export interface CardTitleProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof cardTitleVariants> {
  asChild?: boolean;
}

export interface CardDescriptionProps
  extends React.HTMLAttributes<HTMLParagraphElement>,
    VariantProps<typeof cardDescriptionVariants> {
  asChild?: boolean;
}

export interface CardContentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardContentVariants> {
  asChild?: boolean;
}

export interface CardFooterProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardFooterVariants> {
  asChild?: boolean;
}

// ====================================================================
// CARD COMPONENTS
// ====================================================================

/**
 * Card - Main card container
 */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, size, interactive, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div';
    return (
      <Comp
        ref={ref}
        className={cn(cardVariants({ variant, size, interactive, className }))}
        {...props}
      />
    );
  }
);
Card.displayName = 'Card';

/**
 * CardHeader - Header section with title and description
 */
export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div';
    return (
      <Comp
        ref={ref}
        className={cn(cardHeaderVariants({ size, className }))}
        {...props}
      />
    );
  }
);
CardHeader.displayName = 'CardHeader';

/**
 * CardTitle - Main title of the card
 */
export const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'h3';
    return (
      <Comp
        ref={ref}
        className={cn(cardTitleVariants({ size, className }))}
        {...props}
      />
    );
  }
);
CardTitle.displayName = 'CardTitle';

/**
 * CardDescription - Subtitle or description text
 */
export const CardDescription = React.forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ className, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'p';
    return (
      <Comp
        ref={ref}
        className={cn(cardDescriptionVariants({ size, className }))}
        {...props}
      />
    );
  }
);
CardDescription.displayName = 'CardDescription';

/**
 * CardContent - Main content area
 */
export const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div';
    return (
      <Comp
        ref={ref}
        className={cn(cardContentVariants({ size, className }))}
        {...props}
      />
    );
  }
);
CardContent.displayName = 'CardContent';

/**
 * CardFooter - Footer section for actions
 */
export const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div';
    return (
      <Comp
        ref={ref}
        className={cn(cardFooterVariants({ size, className }))}
        {...props}
      />
    );
  }
);
CardFooter.displayName = 'CardFooter';

// ====================================================================
// SPECIALIZED CARD COMPONENTS
// ====================================================================

/**
 * StatsCard - Pre-styled card for displaying statistics
 */
export interface StatsCardProps extends Omit<CardProps, 'variant'> {
  title: string;
  value: string | number;
  description?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
}

export const StatsCard = React.forwardRef<HTMLDivElement, StatsCardProps>(
  ({ title, value, description, icon, trend, variant = 'default', className, ...props }, ref) => {
    return (
      <Card
        ref={ref}
        variant={variant}
        className={cn("relative overflow-hidden", className)}
        {...props}
      >
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <CardDescription className="text-sm font-medium mb-2">
                {title}
              </CardDescription>
              <div className="text-2xl font-bold">{value}</div>
              {description && (
                <CardDescription className="text-xs mt-1">
                  {description}
                </CardDescription>
              )}
              {trend && (
                <div className={cn(
                  "flex items-center mt-2 text-xs font-medium",
                  trend.isPositive ? "text-success-600" : "text-error-600"
                )}>
                  <span className="mr-1">
                    {trend.isPositive ? "↗" : "↘"}
                  </span>
                  {Math.abs(trend.value)}%
                </div>
              )}
            </div>
            {icon && (
              <div className="flex-shrink-0 ml-4">
                <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                  {icon}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }
);
StatsCard.displayName = 'StatsCard';

/**
 * FeatureCard - Pre-styled card for feature highlights
 */
export interface FeatureCardProps extends Omit<CardProps, 'variant'> {
  title: string;
  description: string;
  icon?: React.ReactNode;
  image?: string;
  badge?: string;
  href?: string;
}

export const FeatureCard = React.forwardRef<HTMLDivElement, FeatureCardProps>(
  ({ title, description, icon, image, badge, href, className, ...props }, ref) => {
    const isInteractive = Boolean(href);

    return (
      <Card
        ref={ref}
        variant="elevated"
        interactive={isInteractive}
        className={cn("h-full", className)}
        {...props}
      >
        {image && (
          <div className="aspect-video overflow-hidden rounded-t-lg">
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <CardContent className={cn("flex-1", image ? "p-6" : "p-6")}>
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              {icon && (
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                  {icon}
                </div>
              )}
              <div>
                <CardTitle className="text-lg">{title}</CardTitle>
                {badge && (
                  <span className="inline-block mt-1 px-2 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded-full">
                    {badge}
                  </span>
                )}
              </div>
            </div>
          </div>

          <CardDescription className="text-sm leading-relaxed">
            {description}
          </CardDescription>
        </CardContent>
      </Card>
    );
  }
);
FeatureCard.displayName = 'FeatureCard';

// ====================================================================
// EXPORTS
// ====================================================================

export {
  cardVariants,
  cardHeaderVariants,
  cardTitleVariants,
  cardDescriptionVariants,
  cardContentVariants,
  cardFooterVariants,
};