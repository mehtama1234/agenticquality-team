import React, { useEffect, useRef, useState } from 'react';

interface AnimatedMetricCounterProps {
  value: number;
  previousValue?: number;
  unit?: string;
  decimals?: number;
  duration?: number;
  size?: 'small' | 'medium' | 'large' | 'xl';
  color?: string;
  highlightChange?: boolean;
  prefix?: string;
  suffix?: string;
  className?: string;
  startDelay?: number;
  countFromZero?: boolean;
  type?: 'percentage' | 'currency' | 'count' | 'multiplier';
  enableProgressBar?: boolean;
  progressTarget?: number;
  flashOnChange?: boolean;
  bounceOnComplete?: boolean;
  threshold?: {
    warning: number;
    critical: number;
  };
}

const AnimatedMetricCounter: React.FC<AnimatedMetricCounterProps> = ({
  value,
  previousValue = value,
  unit = '',
  decimals = 1,
  duration = 800,
  size = 'large',
  color,
  highlightChange = true,
  prefix = '',
  suffix = '',
  className = '',
  startDelay = 200,
  countFromZero = true,
  type = 'count',
  enableProgressBar = false,
  progressTarget,
  flashOnChange = true,
  bounceOnComplete = true,
  threshold,
}) => {
  const [displayValue, setDisplayValue] = useState(countFromZero ? 0 : previousValue);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [changeDirection, setChangeDirection] = useState<'up' | 'down' | 'neutral'>('neutral');
  const [shouldFlash, setShouldFlash] = useState(false);
  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>();

  // Determine status color based on thresholds
  const getStatusColor = (val: number): string => {
    if (threshold) {
      if (val <= threshold.critical) return 'var(--destructive)';
      if (val <= threshold.warning) return 'var(--warning)';
      return 'var(--confidence-high)';
    }
    return color || 'var(--foreground)';
  };

  // Get dynamic duration based on type
  const getTypeDuration = () => {
    switch (type) {
      case 'percentage':
        return 2000;
      case 'currency':
        return 1800;
      case 'count':
        return 1500;
      case 'multiplier':
        return 1200;
      default:
        return duration;
    }
  };

  const animationDuration = getTypeDuration();

  // Size configurations
  const sizeConfig = {
    small: { fontSize: '1.5rem', lineHeight: 1.2 },
    medium: { fontSize: '2rem', lineHeight: 1.1 },
    large: { fontSize: '3rem', lineHeight: 1 },
    xl: { fontSize: '4rem', lineHeight: 1 },
  };

  // Enhanced animation function with easing
  const animateValue = (start: number, end: number, startTime: number) => {
    console.log(
      `🎯 AnimatedMetricCounter: Starting animation from ${start} to ${end}, duration: ${animationDuration}ms`
    );

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / animationDuration, 1);

      // Easing function (cubic-bezier-like)
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      const currentValue = start + (end - start) * easedProgress;
      setDisplayValue(currentValue);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        console.log(`✅ AnimatedMetricCounter: Animation completed, final value: ${end}`);
        setDisplayValue(end);
        setIsAnimating(false);
        setChangeDirection('neutral');

        // Flash effect on complete
        if (flashOnChange && start !== end) {
          setShouldFlash(true);
          setTimeout(() => setShouldFlash(false), 300);
        }
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);
  };

  // Initial mount animation with delay
  useEffect(() => {
    console.log(
      `🎬 AnimatedMetricCounter: Initial mount check - hasStarted: ${hasStarted}, countFromZero: ${countFromZero}, value: ${value}`
    );

    if (!hasStarted && countFromZero && value !== 0) {
      console.log(
        `🚀 AnimatedMetricCounter: Starting animation from 0 to ${value} with ${startDelay}ms delay`
      );
      const timer = setTimeout(() => {
        setHasStarted(true);
        setIsAnimating(true);
        setChangeDirection('up');

        startTimeRef.current = performance.now();
        animateValue(0, value, startTimeRef.current);
      }, startDelay);

      return () => clearTimeout(timer);
    } else if (!countFromZero && !hasStarted) {
      console.log(`📊 AnimatedMetricCounter: Direct value set (no animation) to ${value}`);
      setHasStarted(true);
      setDisplayValue(value);
    } else if (!hasStarted && value === 0) {
      console.log(`⏳ AnimatedMetricCounter: Waiting for non-zero value, current value: ${value}`);
    }
  }, [value, countFromZero, startDelay, hasStarted]);

  // Value change animation
  useEffect(() => {
    if (hasStarted && value !== previousValue) {
      setIsAnimating(true);

      // Determine change direction
      if (value > previousValue) {
        setChangeDirection('up');
      } else if (value < previousValue) {
        setChangeDirection('down');
      }

      // Cancel any existing animation
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      startTimeRef.current = performance.now();
      animateValue(displayValue, value, startTimeRef.current);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [value, previousValue, hasStarted]);

  const formattedValue =
    typeof displayValue === 'number'
      ? Number(displayValue).toFixed(decimals)
      : String(displayValue || '0');

  const currentColor = getStatusColor(typeof value === 'number' ? value : 0);

  // Safety check for invalid values
  if (typeof value !== 'number' || isNaN(value)) {
    return (
      <div className={`animated-metric-counter ${className}`}>
        <span className="metric-text" style={{ color: currentColor }}>
          {prefix}0{unit}
          {suffix}
        </span>
      </div>
    );
  }

  return (
    <div className={`animated-metric-counter ${className}`}>
      <div
        className={`metric-value-container relative inline-block transition-all duration-200 ${
          isAnimating ? 'scale-105' : 'scale-100'
        } ${
          shouldFlash
            ? changeDirection === 'up'
              ? 'brightness-120 drop-shadow-sm'
              : 'brightness-120 drop-shadow-sm'
            : isAnimating
              ? 'brightness-110'
              : 'brightness-100'
        }`}
        style={{
          fontSize: sizeConfig[size].fontSize,
          lineHeight: sizeConfig[size].lineHeight,
          color: currentColor,
          fontWeight: 700,
        }}
      >
        {/* Change indicator */}
        {highlightChange && isAnimating && changeDirection !== 'neutral' && (
          <div
            className={`change-indicator absolute top-1/2 right-[-2rem] transform -translate-y-1/2 font-semibold transition-all duration-300 ${
              changeDirection === 'up' ? 'text-purple-600' : 'text-purple-600'
            }`}
            style={{
              fontSize: size === 'xl' ? '1.5rem' : size === 'large' ? '1.25rem' : '1rem',
            }}
            aria-label={`Value ${changeDirection === 'up' ? 'increased' : 'decreased'}`}
          >
            {changeDirection === 'up' ? '↗' : '↘'}
          </div>
        )}

        {/* Main counter display */}
        <span className="metric-text">
          {prefix}
          {formattedValue}
          {unit}
          {suffix}
        </span>

        {/* Threshold warning overlay */}
        {threshold && value <= threshold.warning && (
          <div
            className={`threshold-warning absolute -top-1 -right-1 w-3 h-3 rounded-full shadow-lg ${
              value <= threshold.critical ? 'bg-purple-600' : 'bg-purple-500'
            }`}
            aria-label={`${value <= threshold.critical ? 'Critical' : 'Warning'} threshold reached`}
          />
        )}
      </div>

      {/* Enhanced Progress Bar */}
      {(enableProgressBar || threshold) && (
        <div className="performance-bar w-full h-1 bg-gray-200 rounded-sm mt-2 overflow-hidden relative">
          <div
            className={`progress-fill h-full rounded-sm transition-all duration-300 ${
              threshold ? 'bg-gradient-to-r from-red-500 via-amber-500 to-green-500' : ''
            }`}
            style={{
              background: threshold ? undefined : currentColor,
              width: threshold
                ? `${Math.min(100, (displayValue / (threshold.warning * 1.2)) * 100)}%`
                : progressTarget
                  ? `${Math.min(100, (displayValue / progressTarget) * 100)}%`
                  : `${Math.min(100, displayValue)}%`,
            }}
            role="progressbar"
            aria-valuenow={displayValue}
            aria-valuemin={0}
            aria-valuemax={progressTarget || (threshold ? threshold.warning * 1.2 : 100)}
            aria-label={`Progress: ${Math.round(displayValue)}${unit}`}
          />
        </div>
      )}
    </div>
  );
};

export default AnimatedMetricCounter;
export { AnimatedMetricCounter };
