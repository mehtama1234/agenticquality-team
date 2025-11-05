import React, { useEffect } from 'react'
import { IndividualMenuControls } from './IndividualMenuControls'
import { useMenuItemToggle } from '../../hooks/useMenuItemToggle'

interface LightweightDemoWrapperProps {
  children: React.ReactNode
  className?: string
}

export function LightweightDemoWrapper({ children, className = '' }: LightweightDemoWrapperProps) {
  const { visibleCount, totalCount } = useMenuItemToggle()

  // Minimal initialization
  useEffect(() => {
    // Add keyboard shortcut for quick access (Escape to close any open panels)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Close any open demo controls
        const event = new CustomEvent('close-demo-controls')
        window.dispatchEvent(event)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Add subtle visual feedback when menu visibility changes (minimal effect)
  useEffect(() => {
    // Update document title to show visible menu items (for debugging)
    if (process.env.NODE_ENV === 'development') {
      document.title = `${visibleCount}/${totalCount} menu items - Agentic Quality`
    }
  }, [visibleCount, totalCount])

  return (
    <div className={className}>
      {/* Main application content - unchanged */}
      {children}

      {/* Individual menu controls - minimal footprint */}
      <IndividualMenuControls />

      {/* Optional: Tiny status indicator in development */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed top-2 left-2 z-40 bg-black/70 text-white px-2 py-1 rounded text-xs font-mono opacity-30 hover:opacity-100 transition-opacity">
          {visibleCount}/{totalCount}
        </div>
      )}
    </div>
  )
}