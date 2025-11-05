import React from 'react';

import { motion } from 'framer-motion';
import { ChevronRight, HelpCircle, Sparkles } from 'lucide-react';

import { ClarityComponentProps } from './types';

interface ClarityCardProps extends ClarityComponentProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  status?: 'active' | 'complete' | 'pending' | 'error';
  onClick?: () => void;
  helpText?: string;
  badge?: string;
  highlight?: boolean;
}

export const ClarityCard: React.FC<ClarityCardProps> = ({
  title,
  description,
  icon,
  children,
  status = 'active',
  onClick,
  helpText,
  badge,
  highlight = false,
  showHelp = true,
  animate = true,
}) => {
  const statusColors = {
    active: 'border-purple-300 bg-purple-50',
    complete: 'border-purple-200 bg-purple-50/50',
    pending: 'border-gray-200 bg-gray-50',
    error: 'border-purple-200 bg-purple-50',
  };

  const CardComponent = animate ? motion.div : 'div';
  const animationProps = animate
    ? {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.3 },
      }
    : {};

  return (
    <CardComponent
      className={`
        relative rounded-xl border-2 p-6 transition-all
        ${statusColors[status]}
        ${onClick ? 'cursor-pointer hover:shadow-lg' : ''}
        ${highlight ? 'ring-2 ring-purple-400 ring-offset-2' : ''}
      `}
      onClick={onClick}
      {...animationProps}
    >
      {/* Badge */}
      {badge && (
        <div className="absolute -top-3 right-6 px-3 py-1 bg-purple-600 text-white text-xs font-medium rounded-full">
          {badge}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          {icon && (
            <div className="w-10 h-10 rounded-lg bg-white shadow-sm flex items-center justify-center flex-shrink-0">
              {icon}
            </div>
          )}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              {title}
              {highlight && <Sparkles className="w-4 h-4 text-purple-500" />}
            </h3>
            {description && <p className="text-sm text-gray-600 mt-1">{description}</p>}
          </div>
        </div>

        {/* Help Icon */}
        {showHelp && helpText && (
          <div className="group relative">
            <HelpCircle className="w-5 h-5 text-gray-400 hover:text-gray-600 cursor-help" />
            <div className="absolute right-0 top-8 w-64 p-3 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              {helpText}
              <div className="absolute top-0 right-4 transform -translate-y-1/2 rotate-45 w-2 h-2 bg-gray-900" />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="relative">{children}</div>

      {/* Clickable indicator */}
      {onClick && (
        <div className="absolute bottom-4 right-4 text-gray-400">
          <ChevronRight className="w-5 h-5" />
        </div>
      )}
    </CardComponent>
  );
};

export default ClarityCard;
