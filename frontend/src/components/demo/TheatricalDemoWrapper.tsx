import React, { useEffect } from 'react'
import { DirectorsConsole } from './DirectorsConsole'
import { TheatricalEffects } from './TheatricalEffects'
import { KeyboardHelpOverlay } from './KeyboardHelpOverlay'
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts'
import { useFeatureToggle } from '../../hooks/useFeatureToggle'

interface TheatricalDemoWrapperProps {
  children: React.ReactNode
  className?: string
}

export function TheatricalDemoWrapper({ children, className = '' }: TheatricalDemoWrapperProps) {
  const { features } = useFeatureToggle()
  useKeyboardShortcuts() // Initialize keyboard shortcuts

  // Initialize the theatrical demo system
  useEffect(() => {
    console.log('🎭 Theatrical Demo System initialized')
    console.log('🎮 Gaming console controls active')
    console.log('🎨 Paint palette ready for feature mixing')
    console.log('⌨️  Keyboard shortcuts enabled')

    // Show initial help hint
    const showHint = () => {
      const hint = document.createElement('div')
      hint.className = `
        fixed bottom-20 right-6 z-40 bg-purple-600 text-white px-4 py-2 rounded-lg shadow-lg
        transform transition-all duration-300 border border-purple-400/30
      `
      hint.innerHTML = `
        <div class="text-sm">
          Press <kbd class="bg-white/20 px-1 rounded">Shift+?</kbd> for keyboard shortcuts
        </div>
      `

      document.body.appendChild(hint)

      // Auto-hide after 5 seconds
      setTimeout(() => {
        hint.style.opacity = '0'
        hint.style.transform = 'translateY(20px) scale(0.9)'
        setTimeout(() => {
          if (document.body.contains(hint)) {
            document.body.removeChild(hint)
          }
        }, 300)
      }, 5000)
    }

    // Show hint after a short delay
    const hintTimer = setTimeout(showHint, 2000)

    return () => clearTimeout(hintTimer)
  }, [])

  // Log feature changes for debugging
  useEffect(() => {
    const enabledFeatures = Object.entries(features)
      .filter(([_, enabled]) => enabled)
      .map(([feature, _]) => feature)

    console.log('🎨 Active paint colors:', enabledFeatures)
  }, [features])

  return (
    <TheatricalEffects className={className}>
      {/* Main application content */}
      {children}

      {/* Director's Console - Gaming console interface */}
      <DirectorsConsole />

      {/* Keyboard help overlay */}
      <KeyboardHelpOverlay />

      {/* Hidden debug panel for development */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed top-4 left-4 z-30 bg-slate-800/90 text-white p-3 rounded-lg text-xs font-mono opacity-50 hover:opacity-100 transition-opacity">
          <div>🎭 Theatrical Mode: Active</div>
          <div>🎮 Features: {Object.values(features).filter(Boolean).length}/6</div>
          <div>⌨️ Shortcuts: Ready</div>
        </div>
      )}
    </TheatricalEffects>
  )
}