/**
 * Design System Index
 *
 * Central export point for all design system components, tokens, and utilities.
 * This provides a clean API for consuming the design system throughout the application.
 */

// ====================================================================
// DESIGN TOKENS
// ====================================================================

export { tokens, colors, typography, spacing, sizing, borders, shadows, animation, breakpoints, zIndex, semantic, components } from './tokens';

// ====================================================================
// UTILITIES
// ====================================================================

export {
  cn,
  getColor,
  getSpacing,
  getFontSize,
  getBorderRadius,
  getShadow,
  generateCSSVariables,
  createMediaQuery,
  getButtonStyles,
  getInputStyles,
  getCardStyles,
  hasValidContrast,
  getContrastingTextColor,
  createAnimation,
  createTransition,
  type ClassValue,
} from './utils';

// ====================================================================
// PRIMITIVE COMPONENTS
// ====================================================================

export {
  Box,
  Flex,
  Grid,
  Stack,
  Text,
  Heading,
  Container,
  Separator,
  AspectRatio,
  // Variant exports for custom components
  flexVariants,
  gridVariants,
  stackVariants,
  textVariants,
  headingVariants,
  containerVariants,
  separatorVariants,
  aspectRatioVariants,
} from './primitives';

// ====================================================================
// COMPONENT TYPES
// ====================================================================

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
} from './primitives';

// ====================================================================
// RE-EXPORTS
// ====================================================================

// Re-export commonly used external dependencies
export { cva, type VariantProps } from 'class-variance-authority';
export { Slot } from '@radix-ui/react-slot';

// ====================================================================
// VERSION INFO
// ====================================================================

export const DESIGN_SYSTEM_VERSION = '1.0.0';

// ====================================================================
// DESIGN SYSTEM CONFIG
// ====================================================================

export const designSystemConfig = {
  version: DESIGN_SYSTEM_VERSION,
  name: 'Lumina Design System',
  description: 'Modern design system for Quality Intelligence applications',
  tokens: {
    count: Object.keys(tokens).length,
    version: '1.0.0',
  },
  components: {
    primitives: ['Box', 'Flex', 'Grid', 'Stack', 'Text', 'Heading', 'Container', 'Separator', 'AspectRatio'],
    version: '1.0.0',
  },
  utilities: {
    version: '1.0.0',
  },
} as const;