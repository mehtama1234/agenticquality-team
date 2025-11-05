import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { MetricCardProps } from '../../types/metricCard';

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

  const getTrendingIcon = () => {
    if (!trending) return null;

    switch (trending.direction) {
      case 'up':
        return <TrendingUp className="w-3 h-3 text-green-600" />;
      case 'down':
        return <TrendingDown className="w-3 h-3 text-red-600" />;
      default:
        return <Minus className="w-3 h-3 text-gray-600" />;
    }
  };

  const getTrendingColor = () => {
    if (!trending) return 'text-gray-600';

    switch (trending.direction) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const cardClasses = `
    bg-white rounded-lg border border-gray-200 p-6 transition-all duration-200
    ${onClick ? 'cursor-pointer hover:shadow-lg hover:border-purple-200' : ''}
    ${variant === 'compact' ? 'p-4' : ''}
    ${className}
  `;

  return (
    <div className={cardClasses} onClick={onClick}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              {icon}
            </div>
          )}
          <div>
            <h3 className="font-semibold text-gray-900">{title}</h3>
            {subtitle && (
              <p className="text-xs text-gray-500">{subtitle}</p>
            )}
          </div>
        </div>

        {status && (
          <div className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-white border-0 ${status.color}`}>
            {status.icon}
            <span>{status.label}</span>
          </div>
        )}
      </div>

      {/* Metrics */}
      {metrics.length > 0 && (
        <div className="space-y-3 mb-4">
          {metrics.map((metric, idx) => (
            <div key={idx} className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{metric.label}</span>
              <span className="text-sm font-semibold text-gray-900">
                {formatValue(metric.value, metric.format, metric.unit)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Progress Bar */}
      {progress && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500">Progress</span>
            {progress.showValue && (
              <span className="text-sm font-semibold text-gray-900">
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

      {/* Trending */}
      {trending && (
        <div className="flex items-center gap-1">
          {getTrendingIcon()}
          <span className={`text-xs ${getTrendingColor()}`}>
            {trending.value && `${trending.value} `}
            {trending.label}
          </span>
        </div>
      )}
    </div>
  );
};