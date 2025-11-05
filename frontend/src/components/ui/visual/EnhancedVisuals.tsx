/**
 * Enhanced Visual Components
 *
 * Advanced visual components for creating engaging, interactive displays
 * including floating cards, morphing progress bars, and network visualizations.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useSpring, useTransform } from 'framer-motion';
import { useReducedMotion } from '../../../hooks/useAccessibility';
import { cn } from '../../../../lib/utils';

// ====================================================================
// FLOATING CARD WRAPPER
// ====================================================================

interface FloatingCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  intensity?: 'subtle' | 'medium' | 'strong';
  enableHover?: boolean;
}

export const FloatingCard: React.FC<FloatingCardProps> = ({
  children,
  className,
  delay = 0,
  intensity = 'medium',
  enableHover = true
}) => {
  const prefersReducedMotion = useReducedMotion();

  const intensityConfig = {
    subtle: { y: [-2, 2], duration: 4 },
    medium: { y: [-5, 5], duration: 6 },
    strong: { y: [-8, 8], duration: 8 }
  };

  const config = intensityConfig[intensity];

  const floatingAnimation = prefersReducedMotion ? {} : {
    y: config.y,
    transition: {
      duration: config.duration,
      repeat: Infinity,
      repeatType: "reverse" as const,
      ease: "easeInOut",
      delay
    }
  };

  const hoverAnimation = prefersReducedMotion ? {} : {
    scale: 1.02,
    y: -4,
    transition: {
      duration: 0.2,
      ease: "easeOut"
    }
  };

  return (
    <motion.div
      animate={floatingAnimation}
      whileHover={enableHover ? hoverAnimation : {}}
      className={cn(
        "transform-gpu", // Optimize for GPU acceleration
        className
      )}
    >
      {children}
    </motion.div>
  );
};

// ====================================================================
// MORPHING PROGRESS BAR
// ====================================================================

interface MorphingProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  backgroundColor?: string;
  height?: number;
  showValue?: boolean;
  label?: string;
  className?: string;
  morphingSpeed?: 'slow' | 'medium' | 'fast';
}

export const MorphingProgressBar: React.FC<MorphingProgressBarProps> = ({
  value,
  max = 100,
  color = '#8b5cf6',
  backgroundColor = '#e5e7eb',
  height = 8,
  showValue = false,
  label,
  className,
  morphingSpeed = 'medium'
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(0);

  const speedConfig = {
    slow: 2.0,
    medium: 1.2,
    fast: 0.8
  };

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(value);
      return;
    }

    const duration = speedConfig[morphingSpeed] * 1000;
    const startTime = Date.now();
    const startValue = displayValue;
    const targetValue = value;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const easeProgress = 1 - Math.pow(1 - progress, 3);

      const currentValue = startValue + (targetValue - startValue) * easeProgress;
      setDisplayValue(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value, morphingSpeed, prefersReducedMotion]);

  const percentage = Math.min((displayValue / max) * 100, 100);

  return (
    <div className={cn("space-y-2", className)}>
      {(label || showValue) && (
        <div className="flex justify-between items-center text-sm">
          {label && <span className="text-gray-600">{label}</span>}
          {showValue && (
            <span className="font-medium text-gray-900">
              {Math.round(displayValue)}{max === 100 ? '%' : `/${max}`}
            </span>
          )}
        </div>
      )}
      <div
        className="w-full rounded-full overflow-hidden"
        style={{ height, backgroundColor }}
        role="progressbar"
        aria-valuenow={Math.round(displayValue)}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || `Progress: ${Math.round(displayValue)} of ${max}`}
      >
        <motion.div
          className="h-full rounded-full relative overflow-hidden"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={prefersReducedMotion ? { duration: 0 } : {
            duration: speedConfig[morphingSpeed],
            ease: "easeOut"
          }}
        >
          {/* Shimmer effect */}
          {!prefersReducedMotion && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30"
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "linear",
                delay: 1
              }}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};

// ====================================================================
// PULSING DOT INDICATOR
// ====================================================================

interface PulsingDotProps {
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  intensity?: 'subtle' | 'medium' | 'strong';
  className?: string;
}

export const PulsingDot: React.FC<PulsingDotProps> = ({
  color = '#10b981',
  size = 'md',
  intensity = 'medium',
  className
}) => {
  const prefersReducedMotion = useReducedMotion();

  const sizeConfig = {
    sm: { base: 'w-2 h-2', ring: 'w-4 h-4' },
    md: { base: 'w-3 h-3', ring: 'w-6 h-6' },
    lg: { base: 'w-4 h-4', ring: 'w-8 h-8' }
  };

  const intensityConfig = {
    subtle: { scale: [1, 1.2], opacity: [0.5, 0.8] },
    medium: { scale: [1, 1.5], opacity: [0.3, 0.7] },
    strong: { scale: [1, 2], opacity: [0.2, 0.9] }
  };

  const sizeClasses = sizeConfig[size];
  const intensitySettings = intensityConfig[intensity];

  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <div
        className={cn("rounded-full", sizeClasses.base)}
        style={{ backgroundColor: color }}
      />
      {!prefersReducedMotion && (
        <motion.div
          className={cn(
            "absolute rounded-full border-2",
            sizeClasses.ring
          )}
          style={{ borderColor: color }}
          animate={{
            scale: intensitySettings.scale,
            opacity: intensitySettings.opacity
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      )}
    </div>
  );
};

// ====================================================================
// NETWORK CONNECTION LINES
// ====================================================================

interface NetworkConnectionProps {
  connections: Array<{
    from: { x: number; y: number };
    to: { x: number; y: number };
    strength?: number;
    color?: string;
  }>;
  className?: string;
}

export const NetworkConnections: React.FC<NetworkConnectionProps> = ({
  connections,
  className
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      className={cn("absolute inset-0 pointer-events-none", className)}
      style={{ zIndex: 1 }}
    >
      {connections.map((connection, index) => {
        const { from, to, strength = 0.5, color = '#8b5cf6' } = connection;
        const distance = Math.sqrt(
          Math.pow(to.x - from.x, 2) + Math.pow(to.y - from.y, 2)
        );

        return (
          <motion.line
            key={index}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke={color}
            strokeWidth={Math.max(1, strength * 3)}
            strokeOpacity={strength * 0.6}
            strokeDasharray={prefersReducedMotion ? "none" : "5,5"}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: strength * 0.6 }}
            transition={prefersReducedMotion ? { duration: 0 } : {
              duration: 1.5,
              ease: "easeInOut",
              delay: index * 0.1
            }}
          />
        );
      })}

      {/* Animated pulse along connections */}
      {!prefersReducedMotion && connections.map((connection, index) => (
        <motion.circle
          key={`pulse-${index}`}
          r={2}
          fill={connection.color || '#8b5cf6'}
          initial={{
            x: connection.from.x,
            y: connection.from.y,
            opacity: 0
          }}
          animate={{
            x: connection.to.x,
            y: connection.to.y,
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear",
            delay: index * 0.5
          }}
        />
      ))}
    </svg>
  );
};

// ====================================================================
// HOLOGRAPHIC CARD EFFECT
// ====================================================================

interface HolographicCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: 'subtle' | 'medium' | 'strong';
}

export const HolographicCard: React.FC<HolographicCardProps> = ({
  children,
  className,
  intensity = 'medium'
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const intensityConfig = {
    subtle: { rotation: 2, scale: 1.01 },
    medium: { rotation: 5, scale: 1.02 },
    strong: { rotation: 10, scale: 1.05 }
  };

  const config = intensityConfig[intensity];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setMousePosition({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePosition({ x: 0.5, y: 0.5 });
  };

  const rotateX = prefersReducedMotion ? 0 : (mousePosition.y - 0.5) * config.rotation;
  const rotateY = prefersReducedMotion ? 0 : (mousePosition.x - 0.5) * -config.rotation;

  return (
    <motion.div
      className={cn(
        "relative transform-gpu",
        "before:absolute before:inset-0 before:rounded-lg before:bg-gradient-to-br before:from-purple-400/20 before:to-blue-400/20 before:blur-sm before:opacity-0 before:transition-opacity before:duration-300",
        "hover:before:opacity-100",
        className
      )}
      style={{
        transformStyle: 'preserve-3d',
        perspective: 1000
      }}
      animate={prefersReducedMotion ? {} : {
        rotateX,
        rotateY,
        scale: mousePosition.x !== 0.5 || mousePosition.y !== 0.5 ? config.scale : 1
      }}
      transition={{ duration: 0.1, ease: "easeOut" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.div>
  );
};

export default {
  FloatingCard,
  MorphingProgressBar,
  PulsingDot,
  NetworkConnections,
  HolographicCard
};