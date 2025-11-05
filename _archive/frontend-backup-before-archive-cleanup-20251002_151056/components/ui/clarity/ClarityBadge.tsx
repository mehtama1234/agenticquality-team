import React from 'react';

import { motion } from 'framer-motion';

import { ClarityComponentProps } from './types';

interface ClarityBadgeProps extends ClarityComponentProps {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  icon?: React.ReactNode;
  pulse?: boolean;
  count?: number;
}

export const ClarityBadge: React.FC<ClarityBadgeProps> = ({
  variant = 'default',
  size = 'md',
  children,
  icon,
  pulse = false,
  count,
  animate = true,
}) => {
  const variants = {
    default: 'bg-gray-100 text-gray-700 border-gray-200',
    primary: 'bg-purple-100 text-purple-700 border-purple-200',
    success: 'bg-purple-50 text-purple-600 border-purple-100',
    warning: 'bg-gray-100 text-gray-600 border-gray-200',
    error: 'bg-gray-200 text-gray-800 border-gray-300',
    info: 'bg-purple-100 text-purple-700 border-purple-200',
  };

  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  const BadgeComponent = animate ? motion.span : 'span';
  const animationProps = animate
    ? {
        initial: { scale: 0 },
        animate: { scale: 1 },
        transition: { type: 'spring', stiffness: 500, damping: 30 },
      }
    : {};

  return (
    <BadgeComponent
      className={`
        inline-flex items-center gap-1.5 font-medium
        rounded-full border
        ${variants[variant]}
        ${sizes[size]}
        ${pulse ? 'animate-pulse' : ''}
      `}
      {...animationProps}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
      {count !== undefined && <span className="ml-1 font-bold">{count}</span>}
    </BadgeComponent>
  );
};

export default ClarityBadge;
