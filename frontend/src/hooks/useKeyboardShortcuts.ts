import { useEffect, useCallback } from 'react'
import { useFeatureToggle } from './useFeatureToggle'

interface KeyboardShortcut {
  key: string
  description: string
  modifiers: string[]
  action: () => void
  category: 'navigation' | 'features' | 'presets' | 'effects'
}

export function useKeyboardShortcuts() {
  const {
    toggleFeature,
    applyPreset,
    resetToDefault,
    enableAll,
    disableAll,
    features
  } = useFeatureToggle()

  // Preset configurations for quick access
  const presets = {
    executive: {
      liveMetrics: true,
      systemMonitoring: true,
      workflowVisualization: false,
      alertSystem: false,
      dataVisualization: true,
      interactiveElements: false
    },
    technical: {
      liveMetrics: true,
      systemMonitoring: true,
      workflowVisualization: true,
      alertSystem: true,
      dataVisualization: true,
      interactiveElements: true
    },
    sales: {
      liveMetrics: true,
      systemMonitoring: false,
      workflowVisualization: true,
      alertSystem: true,
      dataVisualization: true,
      interactiveElements: true
    },
    minimal: {
      liveMetrics: true,
      systemMonitoring: false,
      workflowVisualization: false,
      alertSystem: false,
      dataVisualization: false,
      interactiveElements: false
    }
  }

  // Define all keyboard shortcuts
  const shortcuts: KeyboardShortcut[] = [
    // Navigation shortcuts
    {
      key: 'D',
      description: 'Toggle Director\'s Console',
      modifiers: ['Ctrl', 'Shift'],
      action: () => {
        // This will be handled by the DirectorsConsole component
        const event = new CustomEvent('toggle-directors-console')
        window.dispatchEvent(event)
      },
      category: 'navigation'
    },

    // Feature toggle shortcuts
    {
      key: '1',
      description: 'Toggle Live Metrics',
      modifiers: ['Ctrl', 'Shift'],
      action: () => toggleFeature('liveMetrics'),
      category: 'features'
    },
    {
      key: '2',
      description: 'Toggle System Monitoring',
      modifiers: ['Ctrl', 'Shift'],
      action: () => toggleFeature('systemMonitoring'),
      category: 'features'
    },
    {
      key: '3',
      description: 'Toggle Workflow Visualization',
      modifiers: ['Ctrl', 'Shift'],
      action: () => toggleFeature('workflowVisualization'),
      category: 'features'
    },
    {
      key: '4',
      description: 'Toggle Alert System',
      modifiers: ['Ctrl', 'Shift'],
      action: () => toggleFeature('alertSystem'),
      category: 'features'
    },
    {
      key: '5',
      description: 'Toggle Data Visualization',
      modifiers: ['Ctrl', 'Shift'],
      action: () => toggleFeature('dataVisualization'),
      category: 'features'
    },
    {
      key: '6',
      description: 'Toggle Interactive Elements',
      modifiers: ['Ctrl', 'Shift'],
      action: () => toggleFeature('interactiveElements'),
      category: 'features'
    },

    // Preset shortcuts
    {
      key: 'E',
      description: 'Apply Executive Preset',
      modifiers: ['Ctrl', 'Shift'],
      action: () => applyPreset(presets.executive),
      category: 'presets'
    },
    {
      key: 'T',
      description: 'Apply Technical Preset',
      modifiers: ['Ctrl', 'Shift'],
      action: () => applyPreset(presets.technical),
      category: 'presets'
    },
    {
      key: 'S',
      description: 'Apply Sales Preset',
      modifiers: ['Ctrl', 'Shift'],
      action: () => applyPreset(presets.sales),
      category: 'presets'
    },
    {
      key: 'M',
      description: 'Apply Minimal Preset',
      modifiers: ['Ctrl', 'Shift'],
      action: () => applyPreset(presets.minimal),
      category: 'presets'
    },

    // Quick actions
    {
      key: 'R',
      description: 'Reset to Default',
      modifiers: ['Ctrl', 'Shift'],
      action: () => resetToDefault(),
      category: 'effects'
    },
    {
      key: 'A',
      description: 'Enable All Features',
      modifiers: ['Ctrl', 'Shift'],
      action: () => enableAll(),
      category: 'effects'
    },
    {
      key: 'X',
      description: 'Disable All Features',
      modifiers: ['Ctrl', 'Shift'],
      action: () => disableAll(),
      category: 'effects'
    },

    // Demo mode control
    {
      key: 'P',
      description: 'Toggle Demo Mode',
      modifiers: ['Ctrl', 'Shift'],
      action: () => {
        const event = new CustomEvent('toggle-demo-mode')
        window.dispatchEvent(event)
      },
      category: 'effects'
    },

    // Special effects
    {
      key: 'F',
      description: 'Trigger Celebration Effect',
      modifiers: ['Ctrl', 'Shift'],
      action: () => {
        const event = new CustomEvent('trigger-celebration')
        window.dispatchEvent(event)
      },
      category: 'effects'
    }
  ]

  // Handle keyboard events
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Check if the active element is an input or textarea to avoid interfering with typing
    const activeElement = document.activeElement
    if (activeElement && (
      activeElement.tagName === 'INPUT' ||
      activeElement.tagName === 'TEXTAREA' ||
      activeElement.getAttribute('contenteditable') === 'true'
    )) {
      return
    }

    // Find matching shortcut
    const shortcut = shortcuts.find(s => {
      const keyMatch = s.key.toLowerCase() === event.key.toLowerCase()
      const modifiersMatch = s.modifiers.every(mod => {
        switch (mod) {
          case 'Ctrl':
            return event.ctrlKey
          case 'Shift':
            return event.shiftKey
          case 'Alt':
            return event.altKey
          case 'Meta':
            return event.metaKey
          default:
            return false
        }
      })
      return keyMatch && modifiersMatch
    })

    if (shortcut) {
      event.preventDefault()
      event.stopPropagation()

      // Add visual feedback
      showShortcutFeedback(shortcut)

      // Execute the action
      shortcut.action()
    }
  }, [shortcuts])

  // Show visual feedback when a shortcut is used
  const showShortcutFeedback = (shortcut: KeyboardShortcut) => {
    const feedback = document.createElement('div')
    feedback.className = `
      fixed top-4 right-4 z-50 bg-slate-800 text-white px-4 py-2 rounded-lg shadow-lg
      border border-purple-400/30 transform transition-all duration-300
    `
    feedback.innerHTML = `
      <div class="flex items-center space-x-2">
        <span class="text-purple-400 font-mono text-sm">
          ${shortcut.modifiers.join('+')}+${shortcut.key}
        </span>
        <span class="text-slate-300">${shortcut.description}</span>
      </div>
    `

    document.body.appendChild(feedback)

    // Animate in
    requestAnimationFrame(() => {
      feedback.style.transform = 'translateX(0) scale(1)'
      feedback.style.opacity = '1'
    })

    // Remove after delay
    setTimeout(() => {
      feedback.style.transform = 'translateX(100%) scale(0.9)'
      feedback.style.opacity = '0'
      setTimeout(() => {
        document.body.removeChild(feedback)
      }, 300)
    }, 2000)
  }

  // Register keyboard listeners
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  // Get shortcuts by category for help display
  const getShortcutsByCategory = useCallback(() => {
    return shortcuts.reduce((acc, shortcut) => {
      if (!acc[shortcut.category]) {
        acc[shortcut.category] = []
      }
      acc[shortcut.category].push(shortcut)
      return acc
    }, {} as Record<string, KeyboardShortcut[]>)
  }, [shortcuts])

  // Show help overlay
  const showHelpOverlay = useCallback(() => {
    const helpEvent = new CustomEvent('show-keyboard-help', {
      detail: { shortcuts: getShortcutsByCategory() }
    })
    window.dispatchEvent(helpEvent)
  }, [getShortcutsByCategory])

  // Format shortcut display
  const formatShortcut = useCallback((shortcut: KeyboardShortcut): string => {
    return `${shortcut.modifiers.join('+')}+${shortcut.key}`
  }, [])

  return {
    shortcuts,
    getShortcutsByCategory,
    showHelpOverlay,
    formatShortcut
  }
}