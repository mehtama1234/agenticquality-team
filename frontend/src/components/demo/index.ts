// Demo Control System - Lightweight + Theatrical Options
//
// Provides both compact and full-featured demo controls for feature toggling

// Lightweight Version (Recommended for most demos)
export { CompactDemoControls } from './CompactDemoControls'
export { LightweightDemoWrapper } from './LightweightDemoWrapper'

// Full Theatrical Version (For special presentations)
export { DirectorsConsole } from './DirectorsConsole'
export { FeaturePaintPalette } from './FeaturePaintPalette'
export { TheatricalPresets } from './TheatricalPresets'
export { TheatricalEffects } from './TheatricalEffects'
export { KeyboardHelpOverlay } from './KeyboardHelpOverlay'
export { TheatricalDemoWrapper } from './TheatricalDemoWrapper'

// Hooks
export { useFeatureToggle } from '../../hooks/useFeatureToggle'
export { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts'

// Types
export type { FeatureFlags } from '../../hooks/useFeatureToggle'

// Default export (lightweight for easy import)
export { LightweightDemoWrapper as DemoWrapper } from './LightweightDemoWrapper'