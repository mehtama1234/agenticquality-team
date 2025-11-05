import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Keyboard, Gamepad2, Palette, Settings, Zap } from 'lucide-react'

interface KeyboardShortcut {
  key: string
  description: string
  modifiers: string[]
  category: 'navigation' | 'features' | 'presets' | 'effects'
}

interface ShortcutsByCategory {
  [key: string]: KeyboardShortcut[]
}

export function KeyboardHelpOverlay() {
  const [isVisible, setIsVisible] = useState(false)
  const [shortcuts, setShortcuts] = useState<ShortcutsByCategory>({})

  useEffect(() => {
    const handleShowHelp = (event: CustomEvent) => {
      setShortcuts(event.detail.shortcuts)
      setIsVisible(true)
    }

    const handleHideHelp = () => {
      setIsVisible(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isVisible) {
        setIsVisible(false)
      }
      if (event.key === '?' && event.shiftKey) {
        setIsVisible(!isVisible)
      }
    }

    window.addEventListener('show-keyboard-help', handleShowHelp as EventListener)
    window.addEventListener('hide-keyboard-help', handleHideHelp)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('show-keyboard-help', handleShowHelp as EventListener)
      window.removeEventListener('hide-keyboard-help', handleHideHelp)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isVisible])

  const overlayVariants = {
    hidden: {
      opacity: 0,
      scale: 0.9,
      y: 20
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: 'spring',
        damping: 25,
        stiffness: 300,
        staggerChildren: 0.1
      }
    },
    exit: {
      opacity: 0,
      scale: 0.9,
      y: 20,
      transition: {
        duration: 0.2
      }
    }
  }

  const sectionVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        staggerChildren: 0.05
      }
    }
  }

  const shortcutVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 }
  }

  const categoryIcons = {
    navigation: Gamepad2,
    features: Palette,
    presets: Settings,
    effects: Zap
  }

  const categoryColors = {
    navigation: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
    features: 'text-green-400 bg-green-400/10 border-green-400/30',
    presets: 'text-purple-400 bg-purple-400/10 border-purple-400/30',
    effects: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30'
  }

  const categoryTitles = {
    navigation: 'Navigation',
    features: 'Feature Toggles',
    presets: 'Quick Presets',
    effects: 'Special Effects'
  }

  const formatModifiers = (modifiers: string[]) => {
    return modifiers.map(mod => {
      switch (mod) {
        case 'Ctrl':
          return '⌃'
        case 'Shift':
          return '⇧'
        case 'Alt':
          return '⌥'
        case 'Meta':
          return '⌘'
        default:
          return mod
      }
    }).join('')
  }

  if (!isVisible) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={() => setIsVisible(false)}
      >
        <motion.div
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-700">
            <div className="flex items-center space-x-3">
              <Keyboard className="text-purple-400" size={24} />
              <h2 className="text-xl font-bold text-white">Director's Keyboard</h2>
              <span className="text-sm text-slate-400">Theatrical Demo Controls</span>
            </div>
            <button
              onClick={() => setIsVisible(false)}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(shortcuts).map(([category, categoryShortcuts]) => {
                const Icon = categoryIcons[category as keyof typeof categoryIcons]
                const colorClasses = categoryColors[category as keyof typeof categoryColors]
                const title = categoryTitles[category as keyof typeof categoryTitles]

                return (
                  <motion.div
                    key={category}
                    variants={sectionVariants}
                    className="space-y-4"
                  >
                    {/* Category Header */}
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg border ${colorClasses}`}>
                        <Icon size={18} />
                      </div>
                      <h3 className="text-lg font-semibold text-white">{title}</h3>
                    </div>

                    {/* Shortcuts List */}
                    <div className="space-y-2">
                      {categoryShortcuts.map((shortcut, index) => (
                        <motion.div
                          key={index}
                          variants={shortcutVariants}
                          className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-slate-600 transition-colors"
                        >
                          <span className="text-slate-300 text-sm">
                            {shortcut.description}
                          </span>
                          <div className="flex items-center space-x-1">
                            {shortcut.modifiers.map((modifier, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs font-mono"
                              >
                                {formatModifiers([modifier])}
                              </span>
                            ))}
                            <span className="text-slate-400">+</span>
                            <span className="px-2 py-1 bg-purple-600 text-white rounded text-xs font-mono font-bold">
                              {shortcut.key}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )
              })}
            </div>

            {/* Additional Tips */}
            <motion.div
              variants={sectionVariants}
              className="mt-8 p-4 bg-slate-800/30 rounded-lg border border-slate-700/50"
            >
              <h4 className="text-white font-medium mb-2">💡 Pro Tips</h4>
              <ul className="text-sm text-slate-400 space-y-1">
                <li>• Press <kbd className="px-1 py-0.5 bg-slate-700 rounded text-xs">Shift</kbd> + <kbd className="px-1 py-0.5 bg-slate-700 rounded text-xs">?</kbd> to toggle this help overlay</li>
                <li>• Use <kbd className="px-1 py-0.5 bg-slate-700 rounded text-xs">Esc</kbd> to close any overlay</li>
                <li>• Shortcuts work only when not typing in input fields</li>
                <li>• Visual feedback appears in top-right corner when shortcuts are triggered</li>
                <li>• Demo mode enables enhanced visual effects and animations</li>
              </ul>
            </motion.div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-4 bg-slate-800/50 border-t border-slate-700">
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span>Keyboard shortcuts active</span>
            </div>
            <div className="text-xs text-slate-400">
              Press <kbd className="px-1 py-0.5 bg-slate-700 rounded">Esc</kbd> to close
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}