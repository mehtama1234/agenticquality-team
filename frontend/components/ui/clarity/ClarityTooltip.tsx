import React, { useState } from 'react';

import { HelpCircle, Info, Lightbulb } from 'lucide-react';

import { Button } from '../buttons/Button';
import { ClarityComponentProps } from './types';

interface ClarityTooltipProps extends ClarityComponentProps {
  content: string | React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  trigger?: 'hover' | 'click';
  icon?: 'help' | 'info' | 'lightbulb' | 'none';
  variant?: 'default' | 'success' | 'warning' | 'info';
}

export const ClarityTooltip: React.FC<ClarityTooltipProps> = ({
  content,
  children,
  position = 'top',
  trigger = 'hover',
  icon = 'help',
  variant = 'default',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const iconMap = {
    help: <HelpCircle className="w-4 h-4" />,
    info: <Info className="w-4 h-4" />,
    lightbulb: <Lightbulb className="w-4 h-4" />,
    none: null,
  };

  const variantStyles = {
    default: 'bg-gray-900 text-white',
    success: 'bg-purple-900 text-purple-50',
    warning: 'bg-purple-900 text-purple-400',
    info: 'bg-purple-900 text-purple-50',
  };

  const positionStyles = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2',
  };

  const arrowStyles = {
    top: 'top-full left-1/2 transform -translate-x-1/2 -mt-1 border-t-current',
    bottom: 'bottom-full left-1/2 transform -translate-x-1/2 -mb-1 border-b-current',
    left: 'left-full top-1/2 transform -translate-y-1/2 -ml-1 border-l-current',
    right: 'right-full top-1/2 transform -translate-y-1/2 -mr-1 border-r-current',
  };

  const handleMouseEnter = () => {
    if (trigger === 'hover') setIsOpen(true);
  };

  const handleMouseLeave = () => {
    if (trigger === 'hover') setIsOpen(false);
  };

  const handleClick = () => {
    if (trigger === 'click') setIsOpen(!isOpen);
  };

  return (
    <div
      className="relative inline-flex items-center gap-1"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}

      {icon !== 'none' && (
        <Button
          onClick={handleClick}
          variant="ghost"
          size="icon"
          className="text-gray-400 hover:text-gray-600 h-6 w-6"
          type="button"
        >
          {iconMap[icon]}
        </Button>
      )}

      {isOpen && (
        <div className={`absolute z-50 ${positionStyles[position]}`}>
          <div
            className={`
            px-3 py-2 text-sm rounded-lg shadow-lg max-w-xs
            ${variantStyles[variant]}
          `}
          >
            {content}
            <div className={`absolute ${arrowStyles[position]}`}>
              <div className="border-4 border-transparent" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClarityTooltip;
