import React from 'react';

import { motion } from 'framer-motion';
import { CheckCircle, Circle, Clock } from 'lucide-react';

import { ClarityComponentProps } from './types';

interface ProgressStep {
  id: string;
  label: string;
  status: 'complete' | 'current' | 'pending';
  description?: string;
  timeEstimate?: string;
}

interface ClarityProgressProps extends ClarityComponentProps {
  steps: ProgressStep[];
  orientation?: 'horizontal' | 'vertical';
  showDescriptions?: boolean;
  showTimeEstimates?: boolean;
  compact?: boolean;
}

export const ClarityProgress: React.FC<ClarityProgressProps> = ({
  steps,
  orientation = 'horizontal',
  showDescriptions = true,
  showTimeEstimates = true,
  compact = false,
  animate = true,
}) => {
  const currentStepIndex = steps.findIndex((s) => s.status === 'current');
  const progress = currentStepIndex === -1 ? 100 : (currentStepIndex / (steps.length - 1)) * 100;

  const getStepIcon = (status: ProgressStep['status']) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="w-5 h-5 text-purple-600" />;
      case 'current':
        return (
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Circle className="w-5 h-5 text-purple-600 fill-blue-600" />
          </motion.div>
        );
      case 'pending':
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  if (orientation === 'vertical') {
    return (
      <div className="relative">
        {/* Progress line */}
        <div className="absolute left-2.5 top-2.5 bottom-2.5 w-0.5 bg-gray-200">
          <motion.div
            className="absolute top-0 left-0 w-full bg-purple-600"
            initial={{ height: 0 }}
            animate={{ height: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        {/* Steps */}
        <div className="relative space-y-6">
          {steps.map((step, index) => {
            const StepComponent = animate ? motion.div : 'div';
            const animationProps = animate
              ? {
                  initial: { opacity: 0, x: -20 },
                  animate: { opacity: 1, x: 0 },
                  transition: { duration: 0.3, delay: index * 0.1 },
                }
              : {};

            return (
              <StepComponent key={step.id} className="flex items-start gap-4" {...animationProps}>
                {/* Icon */}
                <div className="relative z-10 bg-white">{getStepIcon(step.status)}</div>

                {/* Content */}
                <div className={`flex-1 ${step.status === 'pending' ? 'opacity-50' : ''}`}>
                  <h4
                    className={`font-medium ${step.status === 'current' ? 'text-purple-900' : 'text-gray-900'}`}
                  >
                    {step.label}
                  </h4>
                  {showDescriptions && step.description && (
                    <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                  )}
                  {showTimeEstimates && step.timeEstimate && (
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {step.timeEstimate}
                    </p>
                  )}
                </div>
              </StepComponent>
            );
          })}
        </div>
      </div>
    );
  }

  // Horizontal layout
  return (
    <div>
      {/* Progress bar */}
      <div className="relative mb-8">
        <div className="absolute left-0 right-0 top-2.5 h-0.5 bg-gray-200">
          <motion.div
            className="absolute left-0 top-0 h-full bg-purple-600"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        {/* Steps */}
        <div className="relative flex justify-between">
          {steps.map((step, index) => {
            const StepComponent = animate ? motion.div : 'div';
            const animationProps = animate
              ? {
                  initial: { opacity: 0, y: 20 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.3, delay: index * 0.1 },
                }
              : {};

            return (
              <StepComponent
                key={step.id}
                className="flex flex-col items-center"
                {...animationProps}
              >
                {/* Icon */}
                <div className="relative z-10 bg-white mb-2">{getStepIcon(step.status)}</div>

                {/* Label */}
                <h4
                  className={`text-sm font-medium text-center ${
                    step.status === 'current'
                      ? 'text-purple-900'
                      : step.status === 'pending'
                        ? 'text-gray-400'
                        : 'text-gray-900'
                  }`}
                >
                  {step.label}
                </h4>

                {/* Time estimate */}
                {!compact && showTimeEstimates && step.timeEstimate && (
                  <p className="text-xs text-gray-500 mt-1">{step.timeEstimate}</p>
                )}
              </StepComponent>
            );
          })}
        </div>
      </div>

      {/* Current step description */}
      {!compact && showDescriptions && steps[currentStepIndex]?.description && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200"
        >
          <p className="text-sm text-purple-800">{steps[currentStepIndex].description}</p>
        </motion.div>
      )}
    </div>
  );
};

export default ClarityProgress;
