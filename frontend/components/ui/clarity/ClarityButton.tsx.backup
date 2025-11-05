import React from 'react';

import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

import { ClarityComponentProps } from './types';

interface ClarityButtonProps extends ClarityComponentProps {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  tooltip?: string;
}

export const ClarityButton: React.FC<ClarityButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  onClick,
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  tooltip,
  animate = true,
}) => {
  const variants = {
    primary: 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600',
    secondary: 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300',
    success: 'bg-purple-500 hover:bg-purple-600 text-white border-purple-500',
    warning: 'bg-orange-500 hover:bg-orange-600 text-white border-orange-500',
    ghost: 'bg-transparent hover:bg-purple-50 text-gray-700 border-transparent',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const ButtonComponent = animate ? motion.button : 'button';
  const animationProps = animate
    ? {
        whileHover: { scale: 1.02 },
        whileTap: { scale: 0.98 },
        transition: { duration: 0.1 },
      }
    : {};

  return (
    <div className={`relative ${fullWidth ? 'w-full' : 'inline-block'}`}>
      <ButtonComponent
        onClick={onClick}
        disabled={disabled || loading}
        className={`
          relative flex items-center justify-center gap-2 font-medium
          rounded-lg border transition-colors
          ${variants[variant]}
          ${sizes[size]}
          ${fullWidth ? 'w-full' : ''}
          ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        {...animationProps}
      >
        {/* Loading spinner */}
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}

        {/* Icon and text */}
        {!loading && icon && iconPosition === 'left' && icon}
        {children}
        {!loading && icon && iconPosition === 'right' && icon}
      </ButtonComponent>

      {/* Tooltip */}
      {tooltip && !disabled && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-sm rounded-lg opacity-0 hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
          {tooltip}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
            <div className="border-4 border-transparent border-t-gray-900" />
          </div>
        </div>
      )}
    </div>
  );
};

export default ClarityButton;
