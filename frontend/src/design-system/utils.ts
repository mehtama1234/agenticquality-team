/**
 * Design System Utilities
 *
 * Helper functions for working with design tokens and creating consistent styles.
 * Includes the cn() utility for merging class names and token helpers.
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { tokens } from './tokens';

// ====================================================================
// CLASS NAME UTILITIES
// ====================================================================

/**
 * Utility function to merge class names with proper Tailwind CSS conflict resolution
 *
 * @param inputs - Array of class values to merge
 * @returns Merged class string
 *
 * @example
 * cn('px-2 py-1', 'px-4') // -> 'py-1 px-4' (px-4 overrides px-2)
 * cn('text-red-500', condition && 'text-blue-500') // -> conditional class merging
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ====================================================================
// TOKEN ACCESS UTILITIES
// ====================================================================

/**
 * Get a color value from the design tokens
 *
 * @param path - Dot-separated path to the color (e.g., 'primary.500')
 * @returns CSS color value
 */
export function getColor(path: string): string {
  const keys = path.split('.');
  let value: any = tokens.colors;

  for (const key of keys) {
    value = value?.[key];
  }

  if (typeof value !== 'string') {
    console.warn(`Color not found at path: ${path}`);
    return tokens.colors.neutral[500]; // fallback
  }

  return value;
}

/**
 * Get a spacing value from the design tokens
 *
 * @param key - Spacing key (e.g., '4', '8', 'lg')
 * @returns CSS spacing value
 */
export function getSpacing(key: string): string {
  const value = tokens.spacing[key as keyof typeof tokens.spacing];
  if (!value) {
    console.warn(`Spacing not found for key: ${key}`);
    return tokens.spacing[4]; // fallback to 1rem
  }
  return value;
}

/**
 * Get a font size configuration from the design tokens
 *
 * @param key - Font size key (e.g., 'sm', 'lg', '2xl')
 * @returns Font size value or array with line-height
 */
export function getFontSize(key: string) {
  const value = tokens.typography.fontSize[key as keyof typeof tokens.typography.fontSize];
  if (!value) {
    console.warn(`Font size not found for key: ${key}`);
    return tokens.typography.fontSize.base; // fallback
  }
  return value;
}

/**
 * Get a border radius value from the design tokens
 *
 * @param key - Border radius key (e.g., 'sm', 'lg', 'full')
 * @returns CSS border-radius value
 */
export function getBorderRadius(key: string): string {
  const value = tokens.borders.radius[key as keyof typeof tokens.borders.radius];
  if (!value) {
    console.warn(`Border radius not found for key: ${key}`);
    return tokens.borders.radius.DEFAULT; // fallback
  }
  return value;
}

/**
 * Get a shadow value from the design tokens
 *
 * @param key - Shadow key (e.g., 'sm', 'lg', '2xl')
 * @returns CSS box-shadow value
 */
export function getShadow(key: string): string {
  const value = tokens.shadows[key as keyof typeof tokens.shadows];
  if (!value) {
    console.warn(`Shadow not found for key: ${key}`);
    return tokens.shadows.DEFAULT; // fallback
  }
  return value;
}

// ====================================================================
// STYLE GENERATION UTILITIES
// ====================================================================

/**
 * Generate CSS variables from design tokens for runtime theme switching
 *
 * @param prefix - Optional prefix for CSS variables (default: '--')
 * @returns Object with CSS custom properties
 */
export function generateCSSVariables(prefix: string = '--'): Record<string, string> {
  const variables: Record<string, string> = {};

  // Generate color variables
  Object.entries(tokens.colors).forEach(([colorName, colorPalette]) => {
    if (typeof colorPalette === 'object') {
      Object.entries(colorPalette).forEach(([shade, value]) => {
        variables[`${prefix}color-${colorName}-${shade}`] = value;
      });
    }
  });

  // Generate spacing variables
  Object.entries(tokens.spacing).forEach(([key, value]) => {
    variables[`${prefix}spacing-${key}`] = value;
  });

  // Generate other token categories as needed
  Object.entries(tokens.borders.radius).forEach(([key, value]) => {
    variables[`${prefix}radius-${key}`] = value;
  });

  return variables;
}

/**
 * Create a media query string for responsive design
 *
 * @param breakpoint - Breakpoint key (e.g., 'sm', 'md', 'lg')
 * @param type - Media query type ('min' or 'max')
 * @returns Media query string
 */
export function createMediaQuery(
  breakpoint: keyof typeof tokens.breakpoints,
  type: 'min' | 'max' = 'min'
): string {
  const value = tokens.breakpoints[breakpoint];
  const operator = type === 'min' ? 'min-width' : 'max-width';
  return `(${operator}: ${value})`;
}

// ====================================================================
// COMPONENT STYLE HELPERS
// ====================================================================

/**
 * Generate button styles based on variant and size
 *
 * @param variant - Button variant
 * @param size - Button size
 * @returns Object with style properties
 */
export function getButtonStyles(variant: string, size: string) {
  const sizeKey = size as keyof typeof tokens.components.button.height;
  const fontSizeKey = size as keyof typeof tokens.components.button.fontSize;

  return {
    height: tokens.components.button.height[sizeKey] || tokens.components.button.height.md,
    padding: tokens.components.button.padding[sizeKey] || tokens.components.button.padding.md,
    fontSize: tokens.components.button.fontSize[fontSizeKey] || tokens.components.button.fontSize.md,
    borderRadius: tokens.borders.radius.md,
  };
}

/**
 * Generate input styles based on size
 *
 * @param size - Input size
 * @returns Object with style properties
 */
export function getInputStyles(size: string) {
  const sizeKey = size as keyof typeof tokens.components.input.height;

  return {
    height: tokens.components.input.height[sizeKey] || tokens.components.input.height.md,
    padding: tokens.components.input.padding[sizeKey] || tokens.components.input.padding.md,
    borderRadius: tokens.borders.radius.md,
    borderWidth: tokens.borders.width.DEFAULT,
  };
}

/**
 * Generate card styles based on variant
 *
 * @param variant - Card variant ('default', 'elevated', 'outlined')
 * @returns Object with style properties
 */
export function getCardStyles(variant: string = 'default') {
  const baseStyles = {
    padding: tokens.components.card.padding.md,
    borderRadius: tokens.components.card.radius,
  };

  switch (variant) {
    case 'elevated':
      return {
        ...baseStyles,
        boxShadow: tokens.shadows.lg,
        border: 'none',
      };
    case 'outlined':
      return {
        ...baseStyles,
        boxShadow: 'none',
        borderWidth: tokens.borders.width.DEFAULT,
        borderColor: tokens.semantic.border.primary,
      };
    default:
      return {
        ...baseStyles,
        boxShadow: tokens.shadows.sm,
        borderWidth: tokens.borders.width.DEFAULT,
        borderColor: tokens.semantic.border.muted,
      };
  }
}

// ====================================================================
// ACCESSIBILITY UTILITIES
// ====================================================================

/**
 * Check if a color has sufficient contrast ratio
 *
 * @param foreground - Foreground color (hex)
 * @param background - Background color (hex)
 * @param level - WCAG level ('AA' or 'AAA')
 * @returns Whether the contrast ratio meets the requirement
 */
export function hasValidContrast(
  foreground: string,
  background: string,
  level: 'AA' | 'AAA' = 'AA'
): boolean {
  // Simplified contrast checking - in a real implementation,
  // you'd use a proper color contrast calculation library
  const ratio = calculateContrastRatio(foreground, background);
  const threshold = level === 'AAA' ? 7 : 4.5;
  return ratio >= threshold;
}

/**
 * Calculate the contrast ratio between two colors
 * This is a simplified implementation - use a proper library for production
 */
function calculateContrastRatio(color1: string, color2: string): number {
  // Simplified calculation - implement proper WCAG formula
  // For now, return a mock value
  return 4.5;
}

/**
 * Get the appropriate text color for a given background
 *
 * @param backgroundColor - Background color
 * @returns Appropriate text color (dark or light)
 */
export function getContrastingTextColor(backgroundColor: string): string {
  // Simplified logic - in practice, calculate luminance
  const isDark = backgroundColor.includes('900') || backgroundColor.includes('800');
  return isDark ? tokens.semantic.text.inverse : tokens.semantic.text.primary;
}

// ====================================================================
// ANIMATION UTILITIES
// ====================================================================

/**
 * Create a CSS animation string
 *
 * @param keyframes - Keyframe name
 * @param duration - Animation duration
 * @param timing - Timing function
 * @param iteration - Iteration count
 * @returns CSS animation value
 */
export function createAnimation(
  keyframes: keyof typeof tokens.animation.keyframes,
  duration: keyof typeof tokens.animation.duration = '300',
  timing: keyof typeof tokens.animation.timing = 'ease-out',
  iteration: string | number = 1
): string {
  return `${keyframes} ${tokens.animation.duration[duration]} ${tokens.animation.timing[timing]} ${iteration}`;
}

/**
 * Create a CSS transition string
 *
 * @param properties - CSS properties to transition
 * @param duration - Transition duration
 * @param timing - Timing function
 * @returns CSS transition value
 */
export function createTransition(
  properties: string[] = ['all'],
  duration: keyof typeof tokens.animation.duration = '200',
  timing: keyof typeof tokens.animation.timing = 'ease-out'
): string {
  return properties
    .map(property => `${property} ${tokens.animation.duration[duration]} ${tokens.animation.timing[timing]}`)
    .join(', ');
}

// ====================================================================
// EXPORTS
// ====================================================================

export {
  tokens,
  type ClassValue,
};