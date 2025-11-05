import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFeatureToggle } from '../../hooks/useFeatureToggle'

interface ParticleProps {
  id: number
  color: string
  startX: number
  startY: number
}

interface TheatricalEffectsProps {
  children: React.ReactNode
  className?: string
}

const Particle: React.FC<ParticleProps> = ({ id, color, startX, startY }) => {
  return (
    <motion.div
      key={id}
      initial={{
        x: startX,
        y: startY,
        scale: 0,
        opacity: 1
      }}
      animate={{
        x: startX + (Math.random() - 0.5) * 200,
        y: startY - Math.random() * 100,
        scale: [0, 1, 0],
        opacity: [1, 0.8, 0]
      }}
      transition={{
        duration: 1.5,
        ease: 'easeOut'
      }}
      className={`absolute w-2 h-2 rounded-full ${color} pointer-events-none z-50`}
    />
  )
}

export function TheatricalEffects({ children, className = '' }: TheatricalEffectsProps) {
  const { features, enabledCount, getDramaticFeatures } = useFeatureToggle()
  const [particles, setParticles] = useState<ParticleProps[]>()
  const [lastEnabledCount, setLastEnabledCount] = useState(enabledCount)
  const [showSpotlight, setShowSpotlight] = useState(false)

  // Particle colors for different features
  const featureColors = {
    liveMetrics: 'bg-emerald-400',
    systemMonitoring: 'bg-blue-400',
    workflowVisualization: 'bg-purple-400',
    alertSystem: 'bg-orange-400',
    dataVisualization: 'bg-cyan-400',
    interactiveElements: 'bg-pink-400'
  }

  // Create celebration particles when features are enabled
  useEffect(() => {
    if (enabledCount > lastEnabledCount) {
      const newParticles: ParticleProps[] = []
      const particleCount = (enabledCount - lastEnabledCount) * 8

      for (let i = 0; i < particleCount; i++) {
        const dramaticFeatures = getDramaticFeatures()
        const randomFeature = dramaticFeatures[Math.floor(Math.random() * dramaticFeatures.length)]
        const color = featureColors[randomFeature] || 'bg-white'

        newParticles.push({
          id: Date.now() + i,
          color,
          startX: Math.random() * window.innerWidth,
          startY: Math.random() * window.innerHeight
        })
      }

      setParticles(newParticles)

      // Clear particles after animation
      setTimeout(() => setParticles([]), 2000)

      // Show spotlight effect for dramatic features
      setShowSpotlight(true)
      setTimeout(() => setShowSpotlight(false), 1000)
    }

    setLastEnabledCount(enabledCount)
  }, [enabledCount, lastEnabledCount, getDramaticFeatures])

  // Stage lighting effect
  const stageLightingVariants = {
    idle: {
      background: 'transparent'
    },
    dramatic: {
      background: [
        'radial-gradient(circle at 50% 50%, rgba(139, 69, 19, 0.1) 0%, transparent 50%)',
        'radial-gradient(circle at 30% 30%, rgba(255, 215, 0, 0.15) 0%, transparent 40%)',
        'radial-gradient(circle at 70% 70%, rgba(147, 51, 234, 0.1) 0%, transparent 50%)',
        'transparent'
      ],
      transition: {
        duration: 2,
        repeat: 1,
        ease: 'easeInOut'
      }
    }
  }

  // Curtain effect for scene transitions
  const curtainVariants = {
    closed: {
      scaleY: 1,
      opacity: 0.9
    },
    open: {
      scaleY: 0,
      opacity: 0,
      transition: {
        duration: 0.8,
        ease: 'easeInOut'
      }
    }
  }

  // Feature glow effects
  const glowVariants = {
    idle: {
      boxShadow: 'none'
    },
    active: {
      boxShadow: [
        '0 0 20px rgba(139, 69, 19, 0.3)',
        '0 0 40px rgba(255, 215, 0, 0.4)',
        '0 0 60px rgba(147, 51, 234, 0.3)',
        '0 0 20px rgba(139, 69, 19, 0.3)'
      ],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: 'easeInOut'
      }
    }
  }

  return (
    <div className={`relative ${className}`}>
      {/* Stage Lighting Overlay */}
      <motion.div
        variants={stageLightingVariants}
        animate={showSpotlight ? 'dramatic' : 'idle'}
        className="fixed inset-0 pointer-events-none z-30"
      />

      {/* Spotlight Effect */}
      <AnimatePresence>
        {showSpotlight && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.6, scale: 2 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="fixed inset-0 pointer-events-none z-20"
            style={{
              background: 'radial-gradient(circle at center, transparent 20%, rgba(0,0,0,0.4) 80%)'
            }}
          />
        )}
      </AnimatePresence>

      {/* Main Content with Glow Effect */}
      <motion.div
        variants={glowVariants}
        animate={enabledCount > 3 ? 'active' : 'idle'}
        className="relative z-10"
      >
        {children}
      </motion.div>

      {/* Celebration Particles */}
      <AnimatePresence>
        {particles?.map((particle) => (
          <Particle
            key={particle.id}
            id={particle.id}
            color={particle.color}
            startX={particle.startX}
            startY={particle.startY}
          />
        ))}
      </AnimatePresence>

      {/* Confetti burst effect */}
      <AnimatePresence>
        {enabledCount === Object.keys(features).length && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-40"
          >
            {Array.from({ length: 50 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  x: '50%',
                  y: '50%',
                  scale: 0,
                  rotate: 0
                }}
                animate={{
                  x: `${50 + (Math.random() - 0.5) * 100}%`,
                  y: `${50 + (Math.random() - 0.5) * 100}%`,
                  scale: [0, 1, 0],
                  rotate: 360
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.02,
                  ease: 'easeOut'
                }}
                className={`absolute w-3 h-3 ${
                  Object.values(featureColors)[i % Object.values(featureColors).length]
                } transform -translate-x-1/2 -translate-y-1/2`}
                style={{
                  clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)'
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feature transition ripples */}
      <AnimatePresence>
        {showSpotlight && (
          <motion.div
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-2 border-purple-400 rounded-full pointer-events-none z-30"
          />
        )}
      </AnimatePresence>

      {/* Floating sparkles for active features */}
      {enabledCount > 0 && (
        <div className="fixed inset-0 pointer-events-none z-10">
          {Array.from({ length: Math.min(enabledCount * 2, 10) }).map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -20, 0],
                x: [0, Math.sin(i) * 10, 0],
                opacity: [0.3, 0.8, 0.3],
                scale: [0.8, 1.2, 0.8]
              }}
              transition={{
                duration: 3 + i * 0.5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.5
              }}
              className="absolute w-1 h-1 bg-yellow-400 rounded-full"
              style={{
                left: `${10 + (i * 80) / 10}%`,
                top: `${20 + (i % 3) * 20}%`
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}