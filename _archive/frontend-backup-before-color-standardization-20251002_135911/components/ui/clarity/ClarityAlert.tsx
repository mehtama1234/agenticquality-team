import React from 'react';

import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle, Info, X, XCircle } from 'lucide-react';

import { Button } from '../buttons/Button';
import { ClarityComponentProps } from './types';

interface ClarityAlertProps extends ClarityComponentProps {
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  onClose?: () => void;
  showIcon?: boolean;
}

export const ClarityAlert: React.FC<ClarityAlertProps> = ({
  type,
  title,
  message,
  action,
  onClose,
  showIcon = true,
  animate = true,
}) => {
  const styles = {
    info: {
      container: 'bg-purple-50 border-purple-200',
      icon: <Info className="w-5 h-5 text-purple-600" />,
      title: 'text-purple-900',
      message: 'text-purple-800',
      action: 'text-purple-700 hover:text-purple-900 hover:bg-purple-100',
    },
    success: {
      container: 'bg-purple-50 border-purple-200',
      icon: <CheckCircle className="w-5 h-5 text-purple-600" />,
      title: 'text-purple-900',
      message: 'text-purple-800',
      action: 'text-purple-700 hover:text-purple-900 hover:bg-purple-100',
    },
    warning: {
      container: 'bg-gray-50 border-gray-200',
      icon: <AlertCircle className="w-5 h-5 text-gray-600" />,
      title: 'text-gray-900',
      message: 'text-gray-800',
      action: 'text-gray-700 hover:text-gray-900 hover:bg-gray-100',
    },
    error: {
      container: 'bg-gray-100 border-gray-300',
      icon: <XCircle className="w-5 h-5 text-gray-700" />,
      title: 'text-gray-900',
      message: 'text-gray-800',
      action: 'text-gray-700 hover:text-gray-900 hover:bg-gray-200',
    },
  };

  const style = styles[type] || styles.info; // Default to info if invalid type
  const AlertComponent = animate ? motion.div : 'div';
  const animationProps = animate
    ? {
        initial: { opacity: 0, y: -10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 },
        transition: { duration: 0.2 },
      }
    : {};

  return (
    <AlertComponent
      className={`
        relative rounded-lg border p-4
        ${style.container}
      `}
      {...animationProps}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        {showIcon && <div className="flex-shrink-0">{style.icon}</div>}

        {/* Content */}
        <div className="flex-1">
          <h3 className={`font-medium ${style.title}`}>{title}</h3>
          {message && <p className={`text-sm mt-1 ${style.message}`}>{message}</p>}
          {action && (
            <Button
              onClick={action.onClick}
              variant="ghost"
              size="sm"
              className={`
                mt-3 ${style.action}
              `}
            >
              {action.label}
            </Button>
          )}
        </div>

        {/* Close button */}
        {onClose && (
          <Button
            onClick={onClose}
            variant="ghost"
            size="icon"
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 h-8 w-8"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>
    </AlertComponent>
  );
};

export default ClarityAlert;
