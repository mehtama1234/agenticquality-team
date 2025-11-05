/**
 * Design System Primitives
 *
 * Base component primitives that serve as the foundation for all UI components.
 * These components provide consistent styling and behavior patterns.
 */

import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './utils';

// ====================================================================
// BOX PRIMITIVE
// ====================================================================

interface BoxProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean;
}

/**
 * Box - The most fundamental building block
 * A simple wrapper that can be any HTML element
 */
export const Box = React.forwardRef<HTMLDivElement, BoxProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div';
    return <Comp className={cn(className)} ref={ref} {...props} />;
  }
);
Box.displayName = 'Box';

// ====================================================================
// FLEX PRIMITIVE
// ====================================================================

const flexVariants = cva('flex', {
  variants: {
    direction: {
      row: 'flex-row',
      column: 'flex-col',
      'row-reverse': 'flex-row-reverse',
      'column-reverse': 'flex-col-reverse',
    },
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      stretch: 'items-stretch',
      baseline: 'items-baseline',
    },
    justify: {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between',
      around: 'justify-around',
      evenly: 'justify-evenly',
    },
    wrap: {
      nowrap: 'flex-nowrap',
      wrap: 'flex-wrap',
      'wrap-reverse': 'flex-wrap-reverse',
    },
    gap: {
      0: 'gap-0',
      1: 'gap-1',
      2: 'gap-2',
      3: 'gap-3',
      4: 'gap-4',
      5: 'gap-5',
      6: 'gap-6',
      8: 'gap-8',
    },
  },
  defaultVariants: {
    direction: 'row',
    align: 'stretch',
    justify: 'start',
    wrap: 'nowrap',
    gap: 0,
  },
});

interface FlexProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof flexVariants> {
  asChild?: boolean;
}

/**
 * Flex - Flexbox container with convenient variant props
 */
export const Flex = React.forwardRef<HTMLDivElement, FlexProps>(
  ({ className, direction, align, justify, wrap, gap, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div';
    return (
      <Comp
        className={cn(flexVariants({ direction, align, justify, wrap, gap, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Flex.displayName = 'Flex';

// ====================================================================
// GRID PRIMITIVE
// ====================================================================

const gridVariants = cva('grid', {
  variants: {
    cols: {
      1: 'grid-cols-1',
      2: 'grid-cols-2',
      3: 'grid-cols-3',
      4: 'grid-cols-4',
      5: 'grid-cols-5',
      6: 'grid-cols-6',
      12: 'grid-cols-12',
    },
    rows: {
      1: 'grid-rows-1',
      2: 'grid-rows-2',
      3: 'grid-rows-3',
      4: 'grid-rows-4',
      5: 'grid-rows-5',
      6: 'grid-rows-6',
    },
    gap: {
      0: 'gap-0',
      1: 'gap-1',
      2: 'gap-2',
      3: 'gap-3',
      4: 'gap-4',
      5: 'gap-5',
      6: 'gap-6',
      8: 'gap-8',
    },
  },
  defaultVariants: {
    cols: 1,
    gap: 0,
  },
});

interface GridProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof gridVariants> {
  asChild?: boolean;
}

/**
 * Grid - CSS Grid container with convenient variant props
 */
export const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  ({ className, cols, rows, gap, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div';
    return (
      <Comp
        className={cn(gridVariants({ cols, rows, gap, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Grid.displayName = 'Grid';

// ====================================================================
// STACK PRIMITIVE
// ====================================================================

const stackVariants = cva('flex flex-col', {
  variants: {
    gap: {
      0: 'gap-0',
      1: 'gap-1',
      2: 'gap-2',
      3: 'gap-3',
      4: 'gap-4',
      5: 'gap-5',
      6: 'gap-6',
      8: 'gap-8',
    },
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      stretch: 'items-stretch',
    },
  },
  defaultVariants: {
    gap: 4,
    align: 'stretch',
  },
});

interface StackProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof stackVariants> {
  asChild?: boolean;
}

/**
 * Stack - Vertical layout component
 */
export const Stack = React.forwardRef<HTMLDivElement, StackProps>(
  ({ className, gap, align, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div';
    return (
      <Comp
        className={cn(stackVariants({ gap, align, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Stack.displayName = 'Stack';

// ====================================================================
// TEXT PRIMITIVE
// ====================================================================

const textVariants = cva('', {
  variants: {
    size: {
      xs: 'text-xs',
      sm: 'text-sm',
      base: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
      '2xl': 'text-2xl',
      '3xl': 'text-3xl',
      '4xl': 'text-4xl',
    },
    weight: {
      normal: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
    },
    align: {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right',
      justify: 'text-justify',
    },
    color: {
      primary: 'text-neutral-900',
      secondary: 'text-neutral-700',
      muted: 'text-neutral-500',
      accent: 'text-primary-600',
      success: 'text-success-700',
      warning: 'text-warning-700',
      error: 'text-error-700',
      info: 'text-info-700',
    },
    leading: {
      none: 'leading-none',
      tight: 'leading-tight',
      snug: 'leading-snug',
      normal: 'leading-normal',
      relaxed: 'leading-relaxed',
      loose: 'leading-loose',
    },
  },
  defaultVariants: {
    size: 'base',
    weight: 'normal',
    align: 'left',
    color: 'primary',
    leading: 'normal',
  },
});

interface TextProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof textVariants> {
  asChild?: boolean;
  as?: 'p' | 'span' | 'div' | 'label' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

/**
 * Text - Typography component with semantic variants
 */
export const Text = React.forwardRef<HTMLElement, TextProps>(
  ({ className, size, weight, align, color, leading, asChild = false, as = 'p', ...props }, ref) => {
    const Comp = asChild ? Slot : as;
    return (
      <Comp
        className={cn(textVariants({ size, weight, align, color, leading, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Text.displayName = 'Text';

// ====================================================================
// HEADING PRIMITIVE
// ====================================================================

const headingVariants = cva('font-semibold tracking-tight', {
  variants: {
    level: {
      1: 'text-4xl lg:text-5xl',
      2: 'text-3xl lg:text-4xl',
      3: 'text-2xl lg:text-3xl',
      4: 'text-xl lg:text-2xl',
      5: 'text-lg lg:text-xl',
      6: 'text-base lg:text-lg',
    },
    color: {
      primary: 'text-neutral-900',
      secondary: 'text-neutral-700',
      accent: 'text-primary-600',
      muted: 'text-neutral-600',
    },
  },
  defaultVariants: {
    level: 2,
    color: 'primary',
  },
});

interface HeadingProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof headingVariants> {
  asChild?: boolean;
}

/**
 * Heading - Semantic heading component
 */
export const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ className, level, color, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : (`h${level}` as const);
    return (
      <Comp
        className={cn(headingVariants({ level, color, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Heading.displayName = 'Heading';

// ====================================================================
// CONTAINER PRIMITIVE
// ====================================================================

const containerVariants = cva('mx-auto w-full', {
  variants: {
    size: {
      sm: 'max-w-screen-sm',
      md: 'max-w-screen-md',
      lg: 'max-w-screen-lg',
      xl: 'max-w-screen-xl',
      '2xl': 'max-w-screen-2xl',
      full: 'max-w-none',
    },
    padding: {
      none: '',
      sm: 'px-4',
      md: 'px-6',
      lg: 'px-8',
    },
  },
  defaultVariants: {
    size: 'lg',
    padding: 'md',
  },
});

interface ContainerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof containerVariants> {
  asChild?: boolean;
}

/**
 * Container - Responsive container with max-width constraints
 */
export const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, size, padding, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div';
    return (
      <Comp
        className={cn(containerVariants({ size, padding, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Container.displayName = 'Container';

// ====================================================================
// SEPARATOR PRIMITIVE
// ====================================================================

const separatorVariants = cva('border-neutral-200', {
  variants: {
    orientation: {
      horizontal: 'border-t w-full',
      vertical: 'border-l h-full',
    },
    size: {
      sm: 'border-1',
      md: 'border-2',
      lg: 'border-4',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
    size: 'sm',
  },
});

interface SeparatorProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof separatorVariants> {
  asChild?: boolean;
}

/**
 * Separator - Visual divider component
 */
export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  ({ className, orientation, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div';
    return (
      <Comp
        className={cn(separatorVariants({ orientation, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Separator.displayName = 'Separator';

// ====================================================================
// ASPECT RATIO PRIMITIVE
// ====================================================================

const aspectRatioVariants = cva('relative overflow-hidden', {
  variants: {
    ratio: {
      square: 'aspect-square',
      video: 'aspect-video',
      '3/4': 'aspect-[3/4]',
      '4/3': 'aspect-[4/3]',
      '16/9': 'aspect-[16/9]',
      '21/9': 'aspect-[21/9]',
    },
  },
  defaultVariants: {
    ratio: 'square',
  },
});

interface AspectRatioProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof aspectRatioVariants> {
  asChild?: boolean;
}

/**
 * AspectRatio - Maintain consistent aspect ratios
 */
export const AspectRatio = React.forwardRef<HTMLDivElement, AspectRatioProps>(
  ({ className, ratio, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div';
    return (
      <Comp
        className={cn(aspectRatioVariants({ ratio, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
AspectRatio.displayName = 'AspectRatio';

// ====================================================================
// EXPORTS
// ====================================================================

export {
  flexVariants,
  gridVariants,
  stackVariants,
  textVariants,
  headingVariants,
  containerVariants,
  separatorVariants,
  aspectRatioVariants,
};

export type {
  BoxProps,
  FlexProps,
  GridProps,
  StackProps,
  TextProps,
  HeadingProps,
  ContainerProps,
  SeparatorProps,
  AspectRatioProps,
};