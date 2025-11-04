import React from 'react';

import { motion } from 'framer-motion';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';

import { ClarityComponentProps } from './types';

interface ClarityMetricProps extends ClarityComponentProps {
  label: string;
  value: string | number;
  unit?: string;
  change?: {
    value: number;
    label?: string;
  };
  icon?: React.ReactNode;
  helpText?: string;
  size?: 'sm' | 'md' | 'lg';
  emphasis?: boolean;
}

export const ClarityMetric: React.FC<ClarityMetricProps> = ({
  label,
  value,
  unit,
  change,
  icon,
  helpText,
  size = 'md',
  emphasis = false,
  animate = true,
}) => {
  const sizes = {
    sm: {
      container: 'p-3',
      value: 'text-lg',
      label: 'text-xs',
      icon: 'w-8 h-8',
    },
    md: {
      container: 'p-4',
      value: 'text-2xl',
      label: 'text-sm',
      icon: 'w-10 h-10',
    },
    lg: {
      container: 'p-6',
      value: 'text-3xl',
      label: 'text-base',
      icon: 'w-12 h-12',
    },
  };

  const getChangeIcon = () => {
    if (!change) return null;
    if (change.value > 0) return <TrendingUp className="w-4 h-4" />;
    if (change.value < 0) return <TrendingDown className="w-4 h-4" />;
    return <Minus className="w-4 h-4" />;
  };

  const getChangeColor = () => {
    if (!change) return '';
    if (change.value > 0) return 'text-purple-600';
    if (change.value < 0) return 'text-orange-600';
    return 'text-gray-600';
  };

  const MetricComponent = animate ? motion.div : 'div';
  const animationProps = animate
    ? {
        initial: { opacity: 0, scale: 0.95 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration: 0.3 },
      }
    : {};

  const ValueComponent = animate ? motion.div : 'div';
  const valueAnimationProps = animate
    ? {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, delay: 0.1 },
      }
    : {};

  return (
    <MetricComponent
      className={`
        bg-white rounded-xl border shadow-sm
        ${sizes[size].container}
        ${emphasis ? 'border-purple-200 bg-gradient-to-br from-purple-50 to-white' : 'border-gray-200'}
      `}
      {...animationProps}
    >
      <div className="flex items-start justify-between">
        {/* Content */}
        <div className="flex-1">
          {/* Label with help */}
          <div className="flex items-center gap-2 mb-2">
            <span className={`font-medium text-gray-600 ${sizes[size].label}`}>{label}</span>
            {helpText && (
              <div className="group relative">
                <span className="text-gray-400 cursor-help text-xs">(?)</span>
                <div className="absolute left-0 bottom-6 w-48 p-2 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  {helpText}
                </div>
              </div>
            )}
          </div>

          {/* Value */}
          <ValueComponent
            className={`font-bold text-gray-900 ${sizes[size].value}`}
            {...valueAnimationProps}
          >
            {value}
            {unit && <span className="text-gray-500 font-normal ml-1">{unit}</span>}
          </ValueComponent>

          {/* Change indicator */}
          {change && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${getChangeColor()}`}>
              {getChangeIcon()}
              <span className="font-medium">
                {change.value > 0 ? '+' : ''}
                {change.value}%
              </span>
              {change.label && <span className="text-gray-500">{change.label}</span>}
            </div>
          )}
        </div>

        {/* Icon */}
        {icon && (
          <div
            className={`
            ${sizes[size].icon} rounded-lg bg-gray-100 
            flex items-center justify-center flex-shrink-0 ml-4
            ${emphasis ? 'bg-purple-100' : ''}
          `}
          >
            {icon}
          </div>
        )}
      </div>
    </MetricComponent>
  );
};

export default ClarityMetric;
