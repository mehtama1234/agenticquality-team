import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Film,
  Zap,
  Shield,
  TrendingUp,
  Users,
  Settings,
  Play,
  Eye,
  Sparkles,
  Star,
  Crown,
  Award
} from 'lucide-react'
import { useFeatureToggle } from '../../hooks/useFeatureToggle'

interface TheatricalPresetsProps {
  isDemoMode: boolean
}

interface DemoPreset {
  id: string
  name: string
  description: string
  scenario: string
  features: Record<string, boolean>
  icon: React.ComponentType<{ size?: number; className?: string }>
  gradient: string
  duration: string
  audience: string
  dramatic: boolean
}

const demoPresets: DemoPreset[] = [
  {
    id: 'executive-overview',
    name: 'Executive Spotlight',
    description: 'High-level overview for C-suite presentations',
    scenario: 'Perfect for boardroom demos focusing on business impact and ROI',
    features: {
      liveMetrics: true,
      systemMonitoring: true,
      workflowVisualization: false,
      alertSystem: false,
      dataVisualization: true,
      interactiveElements: false
    },
    icon: Crown,
    gradient: 'from-amber-500 to-orange-600',
    duration: '5-10 min',
    audience: 'C-Suite, VPs',
    dramatic: true
  },
  {
    id: 'technical-deep-dive',
    name: 'Technical Theater',
    description: 'Full system demonstration for technical audiences',
    scenario: 'Complete feature showcase for developers and technical stakeholders',
    features: {
      liveMetrics: true,
      systemMonitoring: true,
      workflowVisualization: true,
      alertSystem: true,
      dataVisualization: true,
      interactiveElements: true
    },
    icon: Settings,
    gradient: 'from-blue-500 to-purple-600',
    duration: '15-20 min',
    audience: 'Developers, Engineers',
    dramatic: false
  },
  {
    id: 'sales-pitch',
    name: 'Sales Spectacle',
    description: 'Compelling demo designed to close deals',
    scenario: 'Highlight key differentiators and competitive advantages',
    features: {
      liveMetrics: true,
      systemMonitoring: false,
      workflowVisualization: true,
      alertSystem: true,
      dataVisualization: true,
      interactiveElements: true
    },
    icon: TrendingUp,
    gradient: 'from-green-500 to-emerald-600',
    duration: '10-15 min',
    audience: 'Prospects, Partners',
    dramatic: true
  },
  {
    id: 'operational-focus',
    name: 'Operations Command',
    description: 'Operational efficiency and monitoring showcase',
    scenario: 'Demonstrate system reliability and operational excellence',
    features: {
      liveMetrics: true,
      systemMonitoring: true,
      workflowVisualization: false,
      alertSystem: true,
      dataVisualization: false,
      interactiveElements: false
    },
    icon: Shield,
    gradient: 'from-red-500 to-pink-600',
    duration: '8-12 min',
    audience: 'Operations, DevOps',
    dramatic: false
  },
  {
    id: 'user-experience',
    name: 'UX Showcase',
    description: 'Interactive elements and user experience focus',
    scenario: 'Highlight intuitive design and user-friendly interactions',
    features: {
      liveMetrics: false,
      systemMonitoring: false,
      workflowVisualization: true,
      alertSystem: false,
      dataVisualization: true,
      interactiveElements: true
    },
    icon: Users,
    gradient: 'from-purple-500 to-pink-600',
    duration: '5-8 min',
    audience: 'UX Designers, Product',
    dramatic: true
  },
  {
    id: 'minimalist',
    name: 'Zen Mode',
    description: 'Clean, focused presentation without distractions',
    scenario: 'For audiences who prefer clean, minimal interfaces',
    features: {
      liveMetrics: true,
      systemMonitoring: false,
      workflowVisualization: false,
      alertSystem: false,
      dataVisualization: false,
      interactiveElements: false
    },
    icon: Eye,
    gradient: 'from-slate-500 to-slate-700',
    duration: '3-5 min',
    audience: 'Minimalists, Focus Groups',
    dramatic: false
  }
]

export function TheatricalPresets({ isDemoMode }: TheatricalPresetsProps) {
  const { features, applyPreset } = useFeatureToggle()
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const handlePresetApply = async (preset: DemoPreset) => {
    setIsTransitioning(true)
    setSelectedPreset(preset.id)

    // Dramatic transition effect
    await new Promise(resolve => setTimeout(resolve, 300))
    applyPreset(preset.features)

    // Reset transition state
    setTimeout(() => {
      setIsTransitioning(false)
      setSelectedPreset(null)
    }, 1000)
  }

  const presetVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        type: 'spring',
        damping: 20,
        stiffness: 300
      }
    },
    hover: {
      scale: 1.02,
      y: -4,
      transition: { duration: 0.2 }
    },
    tap: { scale: 0.98 }
  }

  const spotlightVariants = {
    idle: { opacity: 0, scale: 0.8 },
    active: {
      opacity: 1,
      scale: 1.2,
      transition: {
        duration: 0.5,
        ease: 'easeOut'
      }
    }
  }

  const getCurrentPresetName = () => {
    const currentFeatures = features
    const matchingPreset = demoPresets.find(preset =>
      Object.keys(preset.features).every(key =>
        preset.features[key] === currentFeatures[key as keyof typeof currentFeatures]
      )
    )
    return matchingPreset?.name || 'Custom Configuration'
  }

  return (
    <div className="space-y-6">
      {/* Theater Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Film className="text-purple-400" size={24} />
          <h3 className="text-lg font-bold text-white">Theatrical Scene Presets</h3>
        </div>
        <div className="flex items-center space-x-2 text-sm">
          <span className="text-slate-400">Current Scene:</span>
          <span className="text-purple-400 font-medium">{getCurrentPresetName()}</span>
        </div>
      </div>

      {/* Stage Description */}
      <p className="text-slate-400 text-sm leading-relaxed">
        Pre-configured demo scenarios designed for different audiences and purposes.
        Each preset optimizes feature visibility for maximum theatrical impact.
      </p>

      {/* Transition Overlay */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-full"
            >
              <Sparkles size={32} className="text-white" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preset Cards */}
      <motion.div
        variants={presetVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {demoPresets.map((preset) => {
          const Icon = preset.icon
          const isActive = selectedPreset === preset.id
          const isCurrentPreset = Object.keys(preset.features).every(key =>
            preset.features[key] === features[key as keyof typeof features]
          )

          return (
            <motion.div
              key={preset.id}
              variants={cardVariants}
              whileHover="hover"
              whileTap="tap"
              className="relative"
            >
              {/* Spotlight effect for dramatic presets */}
              {preset.dramatic && isDemoMode && (
                <motion.div
                  variants={spotlightVariants}
                  animate={isCurrentPreset ? 'active' : 'idle'}
                  className="absolute -inset-2 bg-gradient-to-r from-yellow-400/20 to-orange-400/20 rounded-xl blur-lg"
                />
              )}

              <div className={`
                relative p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer
                ${isCurrentPreset
                  ? `bg-gradient-to-br ${preset.gradient} border-white/30 text-white`
                  : 'bg-slate-800/50 border-slate-600/50 hover:border-slate-500 text-slate-300'
                }
                ${isActive ? 'ring-2 ring-purple-400 ring-opacity-50' : ''}
              `}>
                {/* Card Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`
                      p-2 rounded-lg transition-colors
                      ${isCurrentPreset ? 'bg-white/20' : 'bg-slate-700'}
                    `}>
                      <Icon
                        size={20}
                        className={isCurrentPreset ? 'text-white' : 'text-slate-400'}
                      />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{preset.name}</h4>
                      <p className="text-xs opacity-80">{preset.duration}</p>
                    </div>
                  </div>

                  {/* Dramatic indicator */}
                  {preset.dramatic && (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                      className="text-yellow-400"
                    >
                      <Star size={16} />
                    </motion.div>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs mb-3 opacity-90">{preset.description}</p>

                {/* Scenario */}
                <p className="text-xs mb-4 opacity-70 italic">{preset.scenario}</p>

                {/* Feature Pills */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {Object.entries(preset.features).map(([feature, enabled]) => (
                    enabled && (
                      <span
                        key={feature}
                        className={`
                          px-2 py-1 text-xs rounded-full transition-colors
                          ${isCurrentPreset
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-700 text-slate-400'
                          }
                        `}
                      >
                        {feature.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </span>
                    )
                  ))}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <span className="text-xs opacity-60">
                    👥 {preset.audience}
                  </span>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handlePresetApply(preset)}
                    disabled={isCurrentPreset || isTransitioning}
                    className={`
                      flex items-center space-x-1 px-3 py-1 rounded-lg text-xs font-medium transition-all
                      ${isCurrentPreset
                        ? 'bg-white/20 text-white cursor-default'
                        : 'bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-50 disabled:cursor-not-allowed'
                      }
                    `}
                  >
                    {isCurrentPreset ? (
                      <>
                        <Award size={12} />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <Play size={12} />
                        <span>Apply</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Theater Status */}
      <div className="mt-6 pt-4 border-t border-slate-600/50">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <Film size={14} />
            <span>Scenes Available: {demoPresets.length}</span>
          </div>
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-2 h-2 bg-red-400 rounded-full"
            />
            <span>{isDemoMode ? 'On Stage' : 'Ready for Performance'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}