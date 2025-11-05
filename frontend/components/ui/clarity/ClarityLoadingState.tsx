import React from 'react';

import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

import { ClarityComponentProps } from './types';

interface ClarityLoadingStateProps extends ClarityComponentProps {
  variant?: 'spinner' | 'skeleton' | 'dots' | 'progress';
  message?: string;
  progress?: number;
  size?: 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
}

export const ClarityLoadingState: React.FC<ClarityLoadingStateProps> = ({
  variant = 'spinner',
  message,
  progress,
  size = 'md',
  fullScreen = false,
  animate = true,
}) => {
  const sizes = {
    sm: { spinner: 'w-6 h-6', text: 'text-sm', container: 'py-4' },
    md: { spinner: 'w-8 h-8', text: 'text-base', container: 'py-8' },
    lg: { spinner: 'w-12 h-12', text: 'text-lg', container: 'py-12' },
  };

  const renderLoader = () => {
    switch (variant) {
      case 'spinner':
        return (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <Loader2 className={`${sizes[size].spinner} text-purple-600`} />
          </motion.div>
        );

      case 'skeleton':
        return (
          <div className="space-y-3 w-full max-w-md">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-full" />
                {i === 2 && <div className="h-4 bg-gray-200 rounded w-3/4 mt-2" />}
              </div>
            ))}
          </div>
        );

      case 'dots':
        return (
          <div className="flex items-center gap-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className={`${size === 'sm' ? 'w-2 h-2' : size === 'lg' ? 'w-4 h-4' : 'w-3 h-3'} bg-purple-600 rounded-full`}
                animate={{
                  scale: [1, 1.5, 1],
                  opacity: [1, 0.5, 1],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
              />
            ))}
          </div>
        );

      case 'progress':
        return (
          <div className="w-full max-w-xs">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-purple-600"
                initial={{ width: 0 }}
                animate={{ width: `${progress || 0}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            {progress !== undefined && (
              <p className="text-sm text-gray-600 mt-2 text-center">{progress}% Complete</p>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const LoadingComponent = animate ? motion.div : 'div';
  const animationProps = animate
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.3 },
      }
    : {};

  const containerClasses = fullScreen
    ? 'fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50'
    : `flex flex-col items-center justify-center ${sizes[size].container}`;

  return (
    <LoadingComponent className={containerClasses} {...animationProps}>
      {renderLoader()}

      {message && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`mt-4 text-gray-600 ${sizes[size].text}`}
        >
          {message}
        </motion.p>
      )}

      {/* Helpful loading messages */}
      {!message && variant === 'spinner' && (
        <motion.div
          key={Math.floor(Date.now() / 3000)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="mt-4 text-center"
        >
          <p className="text-sm text-gray-500">
            {
              [
                'Getting things ready for you...',
                'Almost there...',
                'Just a moment more...',
                'Preparing your content...',
              ][Math.floor(Date.now() / 3000) % 4]
            }
          </p>
        </motion.div>
      )}
    </LoadingComponent>
  );
};

export default ClarityLoadingState;
