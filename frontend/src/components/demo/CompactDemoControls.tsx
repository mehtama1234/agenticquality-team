import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Settings,
  Palette,
  Zap,
  BarChart3,
  Activity,
  Workflow,
  TrendingUp,
  Crown,
  Wrench,
  Sparkles,
  Bug
} from 'lucide-react'
import { useFeatureToggle } from '../../hooks/useFeatureToggle'

interface CompactDemoControlsProps {
  className?: string
}

export function CompactDemoControls({ className = '' }: CompactDemoControlsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showDevTools, setShowDevTools] = useState(false) // DevTools off by default
  const { features, toggleFeature, applyPreset } = useFeatureToggle()

  // Quick presets for fast demo switching
  const quickPresets = [
    { id: 'all', name: 'All', icon: Palette, config: { liveMetrics: true, systemMonitoring: true, workflowVisualization: true, alertSystem: true, dataVisualization: true, interactiveElements: true } },
    { id: 'exec', name: 'Exec', icon: Crown, config: { liveMetrics: true, systemMonitoring: true, workflowVisualization: false, alertSystem: false, dataVisualization: true, interactiveElements: false } },
    { id: 'tech', name: 'Tech', icon: Wrench, config: { liveMetrics: true, systemMonitoring: true, workflowVisualization: true, alertSystem: true, dataVisualization: true, interactiveElements: true } },
    { id: 'clean', name: 'Clean', icon: Sparkles, config: { liveMetrics: true, systemMonitoring: false, workflowVisualization: false, alertSystem: false, dataVisualization: false, interactiveElements: false } }
  ]

  // Feature quick toggles
  const quickFeatures = [
    { id: 'liveMetrics', name: 'Live', icon: BarChart3, color: 'emerald' },
    { id: 'systemMonitoring', name: 'System', icon: Activity, color: 'blue' },
    { id: 'workflowVisualization', name: 'Flow', icon: Workflow, color: 'purple' },
    { id: 'dataVisualization', name: 'Charts', icon: TrendingUp, color: 'cyan' }
  ]

  const handlePresetClick = (preset: any) => {
    applyPreset(preset.config)
    // Add subtle feedback
    const button = document.querySelector(`[data-preset="${preset.id}"]`)
    if (button) {
      button.classList.add('animate-pulse')
      setTimeout(() => button.classList.remove('animate-pulse'), 600)
    }
  }

  // Handle DevTools toggle
  const handleDevToolsToggle = () => {
    const newState = !showDevTools
    setShowDevTools(newState)

    // Dispatch event to control DevTools visibility
    const event = new CustomEvent('toggle-devtools', {
      detail: { show: newState }
    })
    window.dispatchEvent(event)
  }

  const getColorClass = (color: string, active: boolean) => {
    const colors = {
      emerald: active ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200',
      blue: active ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200',
      purple: active ? 'bg-purple-500 text-white' : 'bg-purple-100 text-purple-700 hover:bg-purple-200',
      cyan: active ? 'bg-cyan-500 text-white' : 'bg-cyan-100 text-cyan-700 hover:bg-cyan-200'
    }
    return colors[color as keyof typeof colors] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className={`fixed bottom-4 right-20 z-50 ${className}`}>
      {/* Compact trigger button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title="Demo Controls"
      >
        <Settings size={20} />
      </motion.button>

      {/* Compact popup */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/10 backdrop-blur-sm -z-10"
              onClick={() => setIsOpen(false)}
            />

            {/* Compact panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="absolute bottom-16 right-0 w-72 bg-white rounded-xl shadow-2xl border border-gray-200 p-4"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Palette size={16} className="text-purple-600" />
                  <span className="font-medium text-gray-900">Demo Controls</span>
                </div>
                <span className="text-xs text-gray-500">
                  {Object.values(features).filter(Boolean).length}/6 active
                </span>
              </div>

              {/* Quick presets */}
              <div className="mb-4">
                <div className="text-xs font-medium text-gray-600 mb-2">Quick Presets</div>
                <div className="grid grid-cols-4 gap-2">
                  {quickPresets.map((preset) => {
                    const IconComponent = preset.icon
                    return (
                      <button
                        key={preset.id}
                        data-preset={preset.id}
                        onClick={() => handlePresetClick(preset)}
                        className="flex flex-col items-center space-y-1 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        <IconComponent size={16} className="text-gray-600" />
                        <span className="text-xs font-medium text-gray-700">{preset.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Feature toggles */}
              <div>
                <div className="text-xs font-medium text-gray-600 mb-2">Features</div>
                <div className="grid grid-cols-2 gap-2">
                  {quickFeatures.map((feature) => {
                    const isActive = features[feature.id as keyof typeof features]
                    const IconComponent = feature.icon
                    return (
                      <button
                        key={feature.id}
                        onClick={() => toggleFeature(feature.id as keyof typeof features)}
                        className={`flex items-center space-x-2 p-2 rounded-lg text-xs font-medium transition-all ${getColorClass(feature.color, isActive)}`}
                      >
                        <IconComponent size={14} />
                        <span>{feature.name}</span>
                        {isActive && <div className="w-2 h-2 bg-white rounded-full ml-auto" />}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* DevTools Toggle (Development only) */}
              {process.env.NODE_ENV === 'development' && (
                <div className="mt-4 pt-3 border-t border-gray-200">
                  <div className="text-xs font-medium text-gray-600 mb-2">Development</div>
                  <button
                    onClick={handleDevToolsToggle}
                    className={`flex items-center space-x-2 p-2 rounded-lg text-xs font-medium transition-all w-full ${
                      showDevTools
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Bug size={14} />
                    <span>TanStack DevTools</span>
                    {showDevTools && <div className="w-2 h-2 bg-white rounded-full ml-auto" />}
                  </button>
                </div>
              )}

              {/* Footer */}
              <div className="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
                <span>Press Esc to close</span>
                <div className="flex items-center space-x-1">
                  <Zap size={12} />
                  <span>Live</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}