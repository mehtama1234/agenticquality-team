import React, { useState } from 'react';

import { motion } from 'framer-motion';
import { ChevronDown, ChevronRight, Info } from 'lucide-react';

import { ClarityComponentProps } from './types';

interface ClaritySectionProps extends ClarityComponentProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  helpText?: string;
}

export const ClaritySection: React.FC<ClaritySectionProps> = ({
  title,
  description,
  children,
  collapsible = false,
  defaultExpanded = true,
  icon,
  badge,
  action,
  helpText,
  animate = true,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const SectionComponent = animate ? motion.section : 'section';
  const animationProps = animate
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.3 },
      }
    : {};

  return (
    <SectionComponent
      className="bg-white rounded-xl border border-gray-200 shadow-sm"
      {...animationProps}
    >
      {/* Header */}
      <div
        className={`
          px-6 py-4 border-b border-gray-200
          ${collapsible ? 'cursor-pointer hover:bg-gray-50' : ''}
        `}
        onClick={collapsible ? () => setIsExpanded(!isExpanded) : undefined}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            {/* Collapse indicator */}
            {collapsible && (
              <motion.div animate={{ rotate: isExpanded ? 0 : -90 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </motion.div>
            )}

            {/* Icon */}
            {icon && (
              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                {icon}
              </div>
            )}

            {/* Title and description */}
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                {title}
                {badge}
              </h2>
              {description && <p className="text-sm text-gray-600 mt-0.5">{description}</p>}
            </div>

            {/* Help icon */}
            {helpText && (
              <div className="group relative">
                <Info className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                <div className="absolute right-0 top-6 w-64 p-3 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  {helpText}
                  <div className="absolute top-0 right-4 transform -translate-y-1/2 rotate-45 w-2 h-2 bg-gray-900" />
                </div>
              </div>
            )}

            {/* Action button */}
            {action && <div onClick={(e) => e.stopPropagation()}>{action}</div>}
          </div>
        </div>
      </div>

      {/* Content */}
      {(!collapsible || isExpanded) && (
        <motion.div
          initial={animate && collapsible ? { height: 0 } : undefined}
          animate={{ height: 'auto' }}
          exit={{ height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="p-6">{children}</div>
        </motion.div>
      )}
    </SectionComponent>
  );
};

export default ClaritySection;
