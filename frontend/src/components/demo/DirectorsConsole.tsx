import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Settings,
  Palette,
  Play,
  Pause,
  RotateCcw,
  Gamepad2,
  Eye,
  EyeOff,
  Zap,
  Sparkles
} from 'lucide-react'
import { FeaturePaintPalette } from './FeaturePaintPalette'
import { TheatricalPresets } from './TheatricalPresets'
import { useFeatureToggle } from '../../hooks/useFeatureToggle'

interface DirectorsConsoleProps {
  className?: string
}

export function DirectorsConsole({ className = '' }: DirectorsConsoleProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'palette' | 'presets' | 'effects'>('palette')
  const [isDemoMode, setIsDemoMode] = useState(false)
  const { features, resetToDefault } = useFeatureToggle()

  // Keyboard shortcuts for theatrical control
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Only activate with special key combinations
      if (e.ctrlKey && e.shiftKey) {
        switch (e.key) {
          case 'D':
            e.preventDefault()
            setIsOpen(!isOpen)
            break
          case 'P':
            e.preventDefault()
            setIsDemoMode(!isDemoMode)
            break
          case 'R':
            e.preventDefault()
            resetToDefault()
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [isOpen, isDemoMode, resetToDefault])

  const consoleVariants = {
    hidden: {
      y: '100%',
      opacity: 0,
      scale: 0.9
    },
    visible: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        type: 'spring',
        damping: 25,
        stiffness: 300,
        duration: 0.6
      }
    },
    exit: {
      y: '100%',
      opacity: 0,
      scale: 0.9,
      transition: {
        duration: 0.3
      }
    }
  }

  const buttonVariants = {
    idle: { scale: 1, boxShadow: '0 0 0 rgba(59, 130, 246, 0)' },
    hover: {
      scale: 1.05,
      boxShadow: '0 0 20px rgba(59, 130, 246, 0.6)',
      transition: { duration: 0.2 }
    },
    tap: { scale: 0.95 }
  }

  const glowVariants = {
    idle: { opacity: 0.3 },
    active: {
      opacity: [0.3, 0.8, 0.3],
      transition: {
        repeat: Infinity,
        duration: 2,
        ease: 'easeInOut'
      }
    }
  }

  return (
    <>
      {/* Floating trigger button */}
      <motion.button
        className={`fixed bottom-6 right-6 z-50 p-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full shadow-2xl hover:shadow-purple-500/25 ${className}`}
        variants={buttonVariants}
        initial="idle"
        whileHover="hover"
        whileTap="tap"
        onClick={() => setIsOpen(!isOpen)}
      >
        <motion.div
          variants={glowVariants}
          animate={isDemoMode ? 'active' : 'idle'}
          className="absolute inset-0 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full opacity-30"
        />
        <Gamepad2 size={24} className="relative z-10" />
      </motion.button>

      {/* Director's Console Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
              onClick={() => setIsOpen(false)}
            />

            {/* Console Panel */}
            <motion.div
              variants={consoleVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-slate-900 via-slate-800 to-slate-700 border-t border-purple-500/30 shadow-2xl"
            >
              {/* Console Header - Gaming aesthetic */}
              <div className="flex items-center justify-between p-4 border-b border-slate-600/50">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="text-purple-400" size={20} />
                    <h2 className="text-xl font-bold text-white tracking-wider">
                      DIRECTOR'S CONSOLE
                    </h2>
                  </div>
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="px-2 py-1 bg-green-500/20 border border-green-500/50 rounded text-green-400 text-xs font-mono"
                  >
                    {isDemoMode ? 'LIVE DEMO' : 'STANDBY'}
                  </motion.div>
                </div>

                <div className="flex items-center space-x-2">
                  {/* Demo Mode Toggle */}
                  <motion.button
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                    onClick={() => setIsDemoMode(!isDemoMode)}
                    className={`p-2 rounded-lg border-2 transition-colors ${
                      isDemoMode
                        ? 'bg-red-500 border-red-400 text-white'
                        : 'bg-slate-700 border-slate-600 text-slate-300 hover:text-white'
                    }`}
                  >
                    {isDemoMode ? <Pause size={16} /> : <Play size={16} />}
                  </motion.button>

                  {/* Reset Button */}
                  <motion.button
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                    onClick={resetToDefault}
                    className="p-2 bg-slate-700 border-2 border-slate-600 text-slate-300 hover:text-white rounded-lg"
                  >
                    <RotateCcw size={16} />
                  </motion.button>

                  {/* Close Button */}
                  <motion.button
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                    onClick={() => setIsOpen(false)}
                    className="p-2 bg-slate-700 border-2 border-slate-600 text-slate-300 hover:text-white rounded-lg"
                  >
                    <EyeOff size={16} />
                  </motion.button>
                </div>
              </div>

              {/* Gaming Console Tabs */}
              <div className="flex border-b border-slate-600/50">
                {[
                  { id: 'palette', label: 'Paint Palette', icon: Palette },
                  { id: 'presets', label: 'Scene Presets', icon: Settings },
                  { id: 'effects', label: 'Special FX', icon: Zap }
                ].map(({ id, label, icon: Icon }) => (
                  <motion.button
                    key={id}
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                    onClick={() => setActiveTab(id as any)}
                    className={`flex-1 flex items-center justify-center space-x-2 p-4 transition-colors border-b-2 ${
                      activeTab === id
                        ? 'bg-slate-700 border-purple-400 text-purple-400'
                        : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon size={18} />
                    <span className="font-medium tracking-wide">{label}</span>
                  </motion.button>
                ))}
              </div>

              {/* Console Content */}
              <div className="p-6 max-h-96 overflow-y-auto">
                <AnimatePresence mode="wait">
                  {activeTab === 'palette' && (
                    <motion.div
                      key="palette"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <FeaturePaintPalette isDemoMode={isDemoMode} />
                    </motion.div>
                  )}

                  {activeTab === 'presets' && (
                    <motion.div
                      key="presets"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <TheatricalPresets isDemoMode={isDemoMode} />
                    </motion.div>
                  )}

                  {activeTab === 'effects' && (
                    <motion.div
                      key="effects"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                      className="text-center text-slate-400"
                    >
                      <Zap size={48} className="mx-auto mb-4 text-yellow-400" />
                      <p>Special effects coming soon...</p>
                      <p className="text-sm mt-2">Particle systems, transitions, and theatrical lighting effects</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Console Footer - Status bar */}
              <div className="flex items-center justify-between p-3 bg-slate-800/50 border-t border-slate-600/50 text-xs text-slate-400">
                <div className="flex items-center space-x-4">
                  <span>Features Active: {Object.values(features).filter(Boolean).length}</span>
                  <span>•</span>
                  <span>Keyboard: Ctrl+Shift+D (Toggle) | P (Demo) | R (Reset)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span>Ready for Demo</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}