import React from 'react'
import { motion } from 'framer-motion'
import {
  BarChart3,
  Activity,
  Workflow,
  Bell,
  Eye,
  Palette,
  Droplets,
  Paintbrush,
  Sparkles
} from 'lucide-react'
import { useFeatureToggle } from '../../hooks/useFeatureToggle'

interface FeaturePaintPaletteProps {
  isDemoMode: boolean
}

interface PaintColor {
  id: keyof ReturnType<typeof useFeatureToggle>['features']
  name: string
  description: string
  color: string
  glowColor: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  category: 'primary' | 'secondary' | 'accent'
}

const paintColors: PaintColor[] = [
  {
    id: 'liveMetrics',
    name: 'Metrics Canvas',
    description: 'Real-time performance metrics display',
    color: 'from-emerald-400 to-emerald-600',
    glowColor: 'emerald-400',
    icon: BarChart3,
    category: 'primary'
  },
  {
    id: 'systemMonitoring',
    name: 'System Pulse',
    description: 'System health and monitoring',
    color: 'from-blue-400 to-blue-600',
    glowColor: 'blue-400',
    icon: Activity,
    category: 'primary'
  },
  {
    id: 'workflowVisualization',
    name: 'Flow Diagram',
    description: 'Workflow and process visualization',
    color: 'from-purple-400 to-purple-600',
    glowColor: 'purple-400',
    icon: Workflow,
    category: 'primary'
  },
  {
    id: 'alertSystem',
    name: 'Alert Beacon',
    description: 'Notification and alert system',
    color: 'from-orange-400 to-orange-600',
    glowColor: 'orange-400',
    icon: Bell,
    category: 'secondary'
  },
  {
    id: 'dataVisualization',
    name: 'Visual Spectrum',
    description: 'Advanced data visualization',
    color: 'from-cyan-400 to-cyan-600',
    glowColor: 'cyan-400',
    icon: Eye,
    category: 'secondary'
  },
  {
    id: 'interactiveElements',
    name: 'Interactive Paint',
    description: 'Interactive UI components',
    color: 'from-pink-400 to-pink-600',
    glowColor: 'pink-400',
    icon: Sparkles,
    category: 'accent'
  }
]

export function FeaturePaintPalette({ isDemoMode }: FeaturePaintPaletteProps) {
  const { features, toggleFeature } = useFeatureToggle()

  const paletteVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const paintDropVariants = {
    hidden: { scale: 0, rotate: -180 },
    visible: {
      scale: 1,
      rotate: 0,
      transition: {
        type: 'spring',
        damping: 15,
        stiffness: 200
      }
    },
    hover: {
      scale: 1.1,
      y: -2,
      transition: { duration: 0.2 }
    },
    tap: { scale: 0.95 }
  }

  const brushStrokeVariants = {
    idle: { pathLength: 0, opacity: 0 },
    active: {
      pathLength: 1,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: 'easeInOut'
      }
    }
  }

  const groupByCategory = (colors: PaintColor[]) => {
    return colors.reduce((acc, color) => {
      if (!acc[color.category]) acc[color.category] = []
      acc[color.category].push(color)
      return acc
    }, {} as Record<string, PaintColor[]>)
  }

  const groupedColors = groupByCategory(paintColors)

  return (
    <div className="space-y-6">
      {/* Palette Header */}
      <div className="flex items-center space-x-3 mb-6">
        <div className="flex items-center space-x-2">
          <Palette className="text-purple-400" size={24} />
          <h3 className="text-lg font-bold text-white">Feature Paint Palette</h3>
        </div>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
          className="text-purple-400"
        >
          <Paintbrush size={20} />
        </motion.div>
      </div>

      {/* Palette Description */}
      <p className="text-slate-400 text-sm leading-relaxed">
        Select your feature colors for the perfect demo composition. Each paint drop represents a different
        system capability that can be mixed and matched for theatrical presentations.
      </p>

      {/* Color Categories */}
      {Object.entries(groupedColors).map(([category, colors]) => (
        <div key={category} className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider border-b border-slate-600/50 pb-2">
            {category === 'primary' && '🎨 Primary Colors'}
            {category === 'secondary' && '🖌️ Secondary Hues'}
            {category === 'accent' && '✨ Accent Touches'}
          </h4>

          <motion.div
            variants={paletteVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-3 gap-4"
          >
            {colors.map((paint) => {
              const isActive = features[paint.id]
              const Icon = paint.icon

              return (
                <motion.div
                  key={paint.id}
                  variants={paintDropVariants}
                  whileHover="hover"
                  whileTap="tap"
                  className="relative"
                >
                  {/* Paint Drop Button */}
                  <button
                    onClick={() => toggleFeature(paint.id)}
                    className={`
                      relative w-full p-4 rounded-xl border-2 transition-all duration-300
                      ${isActive
                        ? `bg-gradient-to-br ${paint.color} border-white/30 shadow-lg`
                        : 'bg-slate-800/50 border-slate-600/50 hover:border-slate-500'
                      }
                    `}
                  >
                    {/* Glow effect when active */}
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0.3, 0.6, 0.3] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className={`absolute inset-0 rounded-xl bg-${paint.glowColor}/20 blur-sm`}
                      />
                    )}

                    {/* Paint drop icon */}
                    <div className="relative z-10 flex flex-col items-center space-y-2">
                      <div className={`
                        p-2 rounded-full transition-colors
                        ${isActive ? 'bg-white/20' : 'bg-slate-700'}
                      `}>
                        <Icon
                          size={20}
                          className={isActive ? 'text-white' : 'text-slate-400'}
                        />
                      </div>

                      <div className="text-center">
                        <h5 className={`
                          text-sm font-medium transition-colors
                          ${isActive ? 'text-white' : 'text-slate-300'}
                        `}>
                          {paint.name}
                        </h5>
                        <p className={`
                          text-xs mt-1 transition-colors
                          ${isActive ? 'text-white/80' : 'text-slate-500'}
                        `}>
                          {paint.description}
                        </p>
                      </div>
                    </div>

                    {/* Paint brush stroke effect */}
                    {isActive && isDemoMode && (
                      <motion.svg
                        className="absolute inset-0 w-full h-full pointer-events-none"
                        viewBox="0 0 100 100"
                      >
                        <motion.path
                          d="M 20 20 Q 50 10 80 80"
                          stroke="rgba(255,255,255,0.4)"
                          strokeWidth="2"
                          fill="none"
                          strokeLinecap="round"
                          variants={brushStrokeVariants}
                          initial="idle"
                          animate="active"
                        />
                      </motion.svg>
                    )}

                    {/* Paint droplets animation */}
                    {isActive && (
                      <div className="absolute top-1 right-1">
                        <motion.div
                          animate={{
                            scale: [0, 1, 0],
                            opacity: [0, 1, 0],
                            y: [0, 10, 20]
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 2,
                            ease: 'easeOut'
                          }}
                          className="w-1 h-1 bg-white rounded-full"
                        />
                      </div>
                    )}
                  </button>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      ))}

      {/* Palette Footer - Artist's Tools */}
      <div className="mt-6 pt-4 border-t border-slate-600/50">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <Droplets size={14} />
            <span>Active Colors: {Object.values(features).filter(Boolean).length}/{paintColors.length}</span>
          </div>
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-2 h-2 bg-purple-400 rounded-full"
            />
            <span>{isDemoMode ? 'Painting Live' : 'Ready to Paint'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}