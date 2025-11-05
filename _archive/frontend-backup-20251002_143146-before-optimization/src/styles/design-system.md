# Agentic Quality Design System

_"Less, but better" - Typography-first minimalism_

## Philosophy

Our design system follows modern minimalist principles, prioritizing typography, spacing, and micro-interactions over color. We use a monochromatic palette with a single accent color, creating timeless, accessible, and professional interfaces.

## Core Principles

### 1. Typography-First Hierarchy

Typography weight and size create visual hierarchy, not color.

- **Primary:** `font-semibold text-gray-900`
- **Secondary:** `font-medium text-gray-700`
- **Tertiary:** `font-normal text-gray-500`
- **Disabled:** `font-normal text-gray-400`

### 2. Monochromatic + Single Purple Accent

- **Base Palette:** Grays only (`gray-50` to `gray-900`)
- **Single Accent:** Purple family (`purple-50`, `purple-200`, `purple-600`, `purple-700`) for active states only
- **No other colors** except for critical warnings (minimal orange usage)

### 3. Elevation Over Color

Use shadows and borders for hierarchy, not background colors.

### 4. Micro-Interactions

Subtle hover effects, scale changes, and transitions create engagement.

---

## Color Palette

### Base Colors (Primary Usage)

```css
/* Backgrounds */
--bg-primary: #ffffff; /* bg-white */
--bg-secondary: #fafafa; /* bg-gray-50 */
--bg-elevated: #f5f5f5; /* bg-gray-100 */

/* Text */
--text-primary: #111827; /* text-gray-900 */
--text-secondary: #374151; /* text-gray-700 */
--text-tertiary: #6b7280; /* text-gray-500 */
--text-muted: #9ca3af; /* text-gray-400 */
--text-disabled: #d1d5db; /* text-gray-300 */

/* Borders */
--border-light: #f3f4f6; /* border-gray-100 */
--border-default: #e5e7eb; /* border-gray-200 */
--border-medium: #d1d5db; /* border-gray-300 */
```

### Purple Accent Family (Only Non-Grey Colors)

```css
--accent-bg-light: #faf5ff; /* purple-50 - Active backgrounds */
--accent-border-light: #e9d5ff; /* purple-200 - Active borders */
--accent-border: #c4b5fd; /* purple-300 - Medium borders */
--accent-primary: #7c3aed; /* purple-600 - Primary accent */
--accent-text: #6b21a8; /* purple-700 - Active text/icons */
```

### System States (Critical Only)

```css
--state-warning-bg: #fef3cd; /* orange-50 */
--state-warning-text: #92400e; /* orange-800 */
```

---

## Typography Scale

### Headings

```css
.heading-xl {
  @apply text-3xl font-light text-gray-900;
}
.heading-lg {
  @apply text-2xl font-light text-gray-900;
}
.heading-md {
  @apply text-xl font-medium text-gray-900;
}
.heading-sm {
  @apply text-lg font-medium text-gray-800;
}
.heading-xs {
  @apply text-base font-semibold text-gray-800;
}
```

### Body Text

```css
.text-primary {
  @apply text-base font-normal text-gray-700;
}
.text-secondary {
  @apply text-sm font-normal text-gray-600;
}
.text-muted {
  @apply text-sm font-normal text-gray-500;
}
.text-caption {
  @apply text-xs font-normal text-gray-500;
}
```

### Interactive Elements

```css
.text-interactive {
  @apply font-medium text-gray-700 hover:text-gray-900;
}
.text-active {
  @apply font-semibold text-gray-900;
}
```

---

## Component Patterns

### Cards & Containers

```css
/* Default Card */
.card-default {
  @apply bg-white border border-gray-200 shadow-sm rounded-lg;
}

/* Important Card */
.card-important {
  @apply bg-white border border-gray-300 shadow-md rounded-lg;
}

/* Active Card */
.card-active {
  @apply bg-gray-50 border border-gray-300 shadow-md rounded-lg border-l-4 border-l-purple-600;
}

/* Hover States */
.card-hover {
  @apply hover:shadow-md hover:border-gray-300 transition-all duration-200;
}
```

### Status Indicators

```css
/* Instead of colored badges, use typography */
.status-complete {
  @apply text-gray-700 font-medium;
}
.status-active {
  @apply text-gray-900 font-semibold border-l-2 border-purple-600 pl-3;
}
.status-pending {
  @apply text-gray-500 font-normal;
}
.status-warning {
  @apply text-gray-700 font-medium border border-gray-300 px-2 py-1 rounded;
}
```

### Icons

```css
/* All icons start grey, size/darkness for hierarchy */
.icon-default {
  @apply w-5 h-5 text-gray-400;
}
.icon-active {
  @apply w-6 h-6 text-gray-700;
}
.icon-important {
  @apply w-5 h-5 text-gray-600;
}
.icon-interactive {
  @apply transition-all hover:text-gray-600 hover:scale-105;
}
```

### Buttons

```css
.btn-primary {
  @apply px-4 py-2 font-medium text-gray-900 bg-white border border-gray-300 rounded-lg 
         hover:bg-gray-50 hover:shadow-sm active:bg-gray-100 transition-all;
}

.btn-accent {
  @apply px-4 py-2 font-medium text-white bg-purple-600 rounded-lg 
         hover:bg-purple-700 active:bg-purple-800 transition-colors;
}

.btn-ghost {
  @apply px-3 py-2 font-medium text-gray-700 hover:text-gray-900 
         hover:bg-gray-50 rounded-lg transition-all;
}
```

---

## Layout & Spacing

### Spacing Scale

```css
/* Use consistent spacing based on 4px grid */
.space-xs {
  margin/padding: 0.25rem;
} /* 4px */
.space-sm {
  margin/padding: 0.5rem;
} /* 8px */
.space-md {
  margin/padding: 1rem;
} /* 16px */
.space-lg {
  margin/padding: 1.5rem;
} /* 24px */
.space-xl {
  margin/padding: 2rem;
} /* 32px */
.space-2xl {
  margin/padding: 3rem;
} /* 48px */
```

### Container Patterns

```css
.container-page {
  @apply max-w-7xl mx-auto px-6 py-8;
}
.container-card {
  @apply max-w-4xl mx-auto;
}
.container-narrow {
  @apply max-w-2xl mx-auto;
}
```

---

## Animation & Transitions

### Standard Transitions

```css
.transition-default {
  @apply transition-all duration-200 ease-out;
}
.transition-slow {
  @apply transition-all duration-300 ease-out;
}
```

### Hover Effects

```css
.hover-lift {
  @apply hover:scale-105 hover:shadow-lg transition-all;
}
.hover-subtle {
  @apply hover:bg-gray-50 transition-colors;
}
```

---

## Usage Guidelines

### DO ✅

- Use typography weight for hierarchy
- Employ subtle shadows for elevation
- Use single purple accent sparingly
- Apply micro-interactions for engagement
- Maintain generous white space
- Use opacity for disabled states

### DON'T ❌

- Add multiple accent colors
- Use bright colored backgrounds
- Rely on color alone for meaning
- Create complex gradients
- Use heavy borders or outlines
- Ignore hover/focus states

---

## Implementation Checklist

When creating new components:

1. **Start with grey** - All text `text-gray-500` or `text-gray-400`
2. **Add typography weight** - Use `font-medium` or `font-semibold` for importance
3. **Single accent** - Only `purple-600` for truly active states
4. **Subtle elevation** - `shadow-sm` to `shadow-lg` for depth hierarchy
5. **Micro-interactions** - Add `hover:` states for all interactive elements
6. **Consistent spacing** - Use spacing scale (4px grid)
7. **Accessibility** - Ensure sufficient contrast ratios

---

## File Organization

```
/src/styles/
├── design-system.md          # This file
├── components.css           # Component utility classes
└── globals.css             # Global styles + design system classes
```

This design system ensures consistency, accessibility, and longevity across all interface elements.
