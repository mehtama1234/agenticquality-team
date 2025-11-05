/**
 * Language-Aware Text Components
 *
 * Components that automatically use the global language system for consistent,
 * user-friendly terminology throughout the application.
 */

import React from 'react';
import { useLanguage, useLanguageText, useLanguageConfig } from '../../../contexts/LanguageContext';
import { languageTokens } from '../../../design-system/language-tokens';
import { HelpCircle, Info } from 'lucide-react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { motion } from 'framer-motion';
import { cn } from '../../../../lib/utils';

// ====================================================================
// LANGUAGE-AWARE HEADING
// ====================================================================

interface LanguageHeadingProps {
  tokenCategory: keyof typeof languageTokens;
  tokenKey: string;
  level?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  showTooltip?: boolean;
  showIcon?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const LanguageHeading: React.FC<LanguageHeadingProps> = ({
  tokenCategory,
  tokenKey,
  level = 'h2',
  showTooltip = true,
  showIcon = true,
  className,
  children
}) => {
  const { getText, getIcon, getColor, getDescription, getExample } = useLanguage();

  const text = getText(tokenCategory, tokenKey);
  const Icon = getIcon(tokenCategory, tokenKey);
  const color = getColor(tokenCategory, tokenKey);
  const description = getDescription(tokenCategory, tokenKey);
  const example = getExample(tokenCategory, tokenKey);

  const Component = level;

  const colorClasses = {
    purple: 'text-purple-600',
    blue: 'text-blue-600',
    green: 'text-green-600',
    orange: 'text-orange-600',
    pink: 'text-pink-600',
    red: 'text-red-600',
    gray: 'text-gray-600'
  };

  const content = (
    <Component className={cn(
      'flex items-center gap-2 font-semibold',
      level === 'h1' && 'text-2xl',
      level === 'h2' && 'text-xl',
      level === 'h3' && 'text-lg',
      level === 'h4' && 'text-base',
      level === 'h5' && 'text-sm',
      level === 'h6' && 'text-xs',
      className
    )}>
      {showIcon && Icon && (
        <Icon className={cn(
          'flex-shrink-0',
          level === 'h1' && 'w-6 h-6',
          level === 'h2' && 'w-5 h-5',
          level === 'h3' && 'w-5 h-5',
          level === 'h4' && 'w-4 h-4',
          level === 'h5' && 'w-4 h-4',
          level === 'h6' && 'w-3 h-3',
          colorClasses[color as keyof typeof colorClasses] || 'text-gray-600'
        )} />
      )}
      <span>{text}</span>
      {children}
      {showTooltip && (description || example) && (
        <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
      )}
    </Component>
  );

  if (showTooltip && (description || example)) {
    return (
      <Tooltip.Provider>
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            {content}
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content
              className="max-w-xs bg-gray-900 text-white text-sm rounded-lg p-3 shadow-lg z-50"
              sideOffset={5}
            >
              {description && <p className="font-medium mb-1">{description}</p>}
              {example && (
                <p className="text-gray-300 text-xs">
                  <strong>Example:</strong> {example}
                </p>
              )}
              <Tooltip.Arrow className="fill-gray-900" />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </Tooltip.Provider>
    );
  }

  return content;
};

// ====================================================================
// LANGUAGE-AWARE METRIC DISPLAY
// ====================================================================

interface LanguageMetricProps {
  tokenKey: keyof typeof languageTokens.metrics;
  value: number | string;
  trend?: 'up' | 'down' | 'stable';
  showTooltip?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LanguageMetric: React.FC<LanguageMetricProps> = ({
  tokenKey,
  value,
  trend,
  showTooltip = true,
  size = 'md',
  className
}) => {
  const { getText, getIcon, getDescription, getExample } = useLanguage();
  const metricToken = languageTokens.metrics[tokenKey];

  const text = getText('metrics', tokenKey);
  const Icon = getIcon('metrics', tokenKey);
  const description = getDescription('metrics', tokenKey);
  const example = getExample('metrics', tokenKey);

  const unit = metricToken?.unit || '';
  const threshold = metricToken?.goodThreshold;
  const numericValue = typeof value === 'number' ? value : parseFloat(value.toString());
  const isGood = threshold ? numericValue >= threshold : true;

  const sizeClasses = {
    sm: {
      container: 'p-3',
      icon: 'w-4 h-4',
      value: 'text-lg',
      label: 'text-xs'
    },
    md: {
      container: 'p-4',
      icon: 'w-5 h-5',
      value: 'text-2xl',
      label: 'text-sm'
    },
    lg: {
      container: 'p-6',
      icon: 'w-6 h-6',
      value: 'text-3xl',
      label: 'text-base'
    }
  };

  const currentSize = sizeClasses[size];

  const content = (
    <div className={cn(
      'bg-white rounded-lg border border-gray-200 flex items-center gap-3',
      currentSize.container,
      className
    )}>
      {Icon && (
        <div className={cn(
          'flex-shrink-0 rounded-full p-2',
          isGood ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
        )}>
          <Icon className={currentSize.icon} />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className={cn('font-bold text-gray-900', currentSize.value)}>
          {value}{unit}
        </div>
        <div className={cn('text-gray-600 truncate', currentSize.label)}>
          {text}
        </div>
      </div>

      {showTooltip && (
        <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help flex-shrink-0" />
      )}
    </div>
  );

  if (showTooltip && (description || example)) {
    return (
      <Tooltip.Provider>
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            {content}
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content
              className="max-w-xs bg-gray-900 text-white text-sm rounded-lg p-3 shadow-lg z-50"
              sideOffset={5}
            >
              {description && <p className="font-medium mb-1">{description}</p>}
              {example && (
                <p className="text-gray-300 text-xs">
                  <strong>Example:</strong> {example}
                </p>
              )}
              {threshold && (
                <p className="text-gray-300 text-xs mt-1">
                  <strong>Good when:</strong> {threshold}{unit} or higher
                </p>
              )}
              <Tooltip.Arrow className="fill-gray-900" />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </Tooltip.Provider>
    );
  }

  return content;
};

// ====================================================================
// LANGUAGE-AWARE BADGE
// ====================================================================

interface LanguageBadgeProps {
  tokenCategory: keyof typeof languageTokens;
  tokenKey: string;
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md';
  showIcon?: boolean;
  className?: string;
}

export const LanguageBadge: React.FC<LanguageBadgeProps> = ({
  tokenCategory,
  tokenKey,
  variant = 'default',
  size = 'md',
  showIcon = true,
  className
}) => {
  const { getText, getIcon, getColor } = useLanguage();

  const text = getText(tokenCategory, tokenKey);
  const Icon = getIcon(tokenCategory, tokenKey);
  const tokenColor = getColor(tokenCategory, tokenKey);

  const variantClasses = {
    default: 'bg-gray-100 text-gray-700',
    secondary: 'bg-blue-100 text-blue-700',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-orange-100 text-orange-700',
    error: 'bg-red-100 text-red-700'
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm'
  };

  // Use token color if variant is default
  const colorClass = variant === 'default' ? {
    purple: 'bg-purple-100 text-purple-700',
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-green-100 text-green-700',
    orange: 'bg-orange-100 text-orange-700',
    pink: 'bg-pink-100 text-pink-700',
    red: 'bg-red-100 text-red-700',
    gray: 'bg-gray-100 text-gray-700'
  }[tokenColor] || variantClasses[variant] : variantClasses[variant];

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full font-medium',
      colorClass,
      sizeClasses[size],
      className
    )}>
      {showIcon && Icon && (
        <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />
      )}
      {text}
    </span>
  );
};

// ====================================================================
// LANGUAGE-AWARE STATUS INDICATOR
// ====================================================================

interface LanguageStatusProps {
  tokenKey: keyof typeof languageTokens.statuses;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LanguageStatus: React.FC<LanguageStatusProps> = ({
  tokenKey,
  showText = true,
  size = 'md',
  className
}) => {
  const { getText, getIcon, getColor } = useLanguage();

  const text = getText('statuses', tokenKey);
  const Icon = getIcon('statuses', tokenKey);
  const color = getColor('statuses', tokenKey);

  const colorClasses = {
    green: 'text-green-600 bg-green-100',
    blue: 'text-blue-600 bg-blue-100',
    yellow: 'text-yellow-600 bg-yellow-100',
    red: 'text-red-600 bg-red-100',
    gray: 'text-gray-600 bg-gray-100'
  };

  const sizeClasses = {
    sm: { icon: 'w-3 h-3', text: 'text-xs', padding: 'px-2 py-1' },
    md: { icon: 'w-4 h-4', text: 'text-sm', padding: 'px-3 py-1' },
    lg: { icon: 'w-5 h-5', text: 'text-base', padding: 'px-4 py-2' }
  };

  const currentSize = sizeClasses[size];
  const colorClass = colorClasses[color as keyof typeof colorClasses] || colorClasses.gray;

  return (
    <div className={cn(
      'inline-flex items-center gap-2 rounded-full font-medium',
      colorClass,
      currentSize.padding,
      className
    )}>
      {Icon && (
        <Icon className={currentSize.icon} />
      )}
      {showText && (
        <span className={currentSize.text}>{text}</span>
      )}
    </div>
  );
};

export default LanguageHeading;