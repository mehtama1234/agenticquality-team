import React from 'react';

import { motion } from 'framer-motion';
import { AlertCircle, FileX, Inbox, Search } from 'lucide-react';

import { ClarityComponentProps } from './types';

interface ClarityEmptyStateProps extends ClarityComponentProps {
  variant?: 'no-data' | 'no-results' | 'empty' | 'error';
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  icon?: React.ReactNode;
  compact?: boolean;
}

export const ClarityEmptyState: React.FC<ClarityEmptyStateProps> = ({
  variant = 'empty',
  title,
  description,
  action,
  icon,
  compact = false,
  animate = true,
}) => {
  const defaultIcons = {
    'no-data': <FileX className="w-12 h-12 text-gray-400" />,
    'no-results': <Search className="w-12 h-12 text-gray-400" />,
    empty: <Inbox className="w-12 h-12 text-gray-400" />,
    error: <AlertCircle className="w-12 h-12 text-purple-400" />,
  };

  const EmptyStateComponent = animate ? motion.div : 'div';
  const animationProps = animate
    ? {
        initial: { opacity: 0, scale: 0.95 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration: 0.3 },
      }
    : {};

  const IconComponent = animate ? motion.div : 'div';
  const iconAnimationProps = animate
    ? {
        initial: { rotate: -10 },
        animate: { rotate: 0 },
        transition: { type: 'spring', stiffness: 200, damping: 20 },
      }
    : {};

  return (
    <EmptyStateComponent
      className={`
        flex flex-col items-center justify-center text-center
        ${compact ? 'py-8' : 'py-16'}
      `}
      {...animationProps}
    >
      {/* Icon */}
      <IconComponent
        className={`
          ${compact ? 'mb-3' : 'mb-6'}
          ${variant === 'error' ? 'text-purple-100' : 'text-gray-100'}
        `}
        {...iconAnimationProps}
      >
        <div
          className={`
          ${compact ? 'w-16 h-16' : 'w-24 h-24'}
          rounded-full flex items-center justify-center
          ${variant === 'error' ? 'bg-purple-100' : 'bg-gray-100'}
        `}
        >
          {icon || defaultIcons[variant]}
        </div>
      </IconComponent>

      {/* Title */}
      <h3
        className={`
        font-semibold text-gray-900
        ${compact ? 'text-base mb-1' : 'text-lg mb-2'}
      `}
      >
        {title}
      </h3>

      {/* Description */}
      {description && (
        <p
          className={`
          text-gray-600 max-w-sm mx-auto
          ${compact ? 'text-sm' : 'text-base'}
        `}
        >
          {description}
        </p>
      )}

      {/* Action button */}
      {action && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={action.onClick}
          className={`
            ${compact ? 'mt-4' : 'mt-6'}
            px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white
            font-medium rounded-lg transition-colors
          `}
        >
          {action.label}
        </motion.button>
      )}
    </EmptyStateComponent>
  );
};

export default ClarityEmptyState;
