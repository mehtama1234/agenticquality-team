import React from 'react';
import { motion } from 'framer-motion';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { MetricCardProps } from '../../types/metricCard';

// EXACT copy from ClarityMetric in AI Agents dashboard
export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  subtitle,
  icon,
  status,
  metrics = [],
  progress,
  trending,
  onClick,
  className = '',
  variant = 'default'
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

  const size = variant === 'compact' ? 'sm' : 'md';
  const emphasis = status?.color.includes('purple') || false;
  const animate = true;

  const getChangeIcon = () => {
    if (!trending) return null;
    if (trending.direction === 'up') return <TrendingUp className="w-4 h-4" />;
    if (trending.direction === 'down') return <TrendingDown className="w-4 h-4" />;
    return <Minus className="w-4 h-4" />;
  };

  const getChangeColor = () => {
    if (!trending) return '';
    if (trending.direction === 'up') return 'text-purple-600';
    if (trending.direction === 'down') return 'text-orange-600';
    return 'text-gray-600';
  };

  const formatValue = (value: string | number, format?: string, unit?: string) => {
    let formattedValue = String(value);

    if (format === 'percentage') {
      formattedValue = `${value}%`;
    } else if (format === 'currency') {
      formattedValue = `$${Number(value).toLocaleString()}`;
    } else if (format === 'number') {
      formattedValue = Number(value).toLocaleString();
    }

    return unit ? `${formattedValue} ${unit}` : formattedValue;
  };

  // Get primary metric value to display as main value
  const primaryMetric = metrics.length > 0 ? metrics[0] : null;
  const displayValue = primaryMetric ? formatValue(primaryMetric.value, primaryMetric.format, primaryMetric.unit) : title;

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
        ${onClick ? 'cursor-pointer hover:shadow-lg hover:border-purple-200 transition-all duration-200' : ''}
        ${className}
      `}
      onClick={onClick}
      {...animationProps}
    >
      <div className="flex items-start justify-between">
        {/* Content */}
        <div className="flex-1">
          {/* Label with help */}
          <div className="flex items-center gap-2 mb-2">
            <span className={`font-medium text-gray-600 ${sizes[size].label}`}>{title}</span>
            {status && (
              <div className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-white border-0 ${status.color}`}>
                {status.icon}
                <span>{status.label}</span>
              </div>
            )}
          </div>

          {/* Subtitle */}
          {subtitle && (
            <p className="text-xs text-gray-500 mb-2">{subtitle}</p>
          )}

          {/* Value - EXACT copy from ClarityMetric */}
          <ValueComponent
            className={`font-bold text-gray-900 ${sizes[size].value}`}
            {...valueAnimationProps}
          >
            {displayValue}
          </ValueComponent>

          {/* Additional Metrics */}
          {metrics.length > 1 && (
            <div className="space-y-1 mt-3">
              {metrics.slice(1).map((metric, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-xs text-gray-600">{metric.label}</span>
                  <span className="text-xs font-semibold text-gray-900">
                    {formatValue(metric.value, metric.format, metric.unit)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Progress Bar */}
          {progress && (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">Progress</span>
                {progress.showValue && (
                  <span className="text-xs font-semibold text-gray-900">
                    {progress.value}{progress.max ? `/${progress.max}` : '%'}
                  </span>
                )}
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    progress.color || 'bg-purple-600'
                  }`}
                  style={{
                    width: progress.max
                      ? `${(progress.value / progress.max) * 100}%`
                      : `${progress.value}%`
                  }}
                />
              </div>
            </div>
          )}

          {/* Change indicator - EXACT copy from ClarityMetric */}
          {trending && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${getChangeColor()}`}>
              {getChangeIcon()}
              <span className="font-medium">
                {trending.value && `${trending.value} `}
                {trending.label}
              </span>
            </div>
          )}
        </div>

        {/* Icon - EXACT copy from ClarityMetric */}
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