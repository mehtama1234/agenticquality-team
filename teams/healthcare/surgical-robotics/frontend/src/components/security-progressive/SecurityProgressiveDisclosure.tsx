import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Eye, EyeOff, Info, Layers } from 'lucide-react';

import { Button } from '../ui/Button';

// Security-focused types
export type SecurityLevel = 'basic' | 'intermediate' | 'expert';

export interface SecurityComponentProps {
  securityLevel?: SecurityLevel;
  showHelp?: boolean;
  animate?: boolean;
}

interface DisclosureLevel {
  id: string;
  label: string;
  content: React.ReactNode;
  icon?: React.ReactNode;
  requiredLevel?: 'basic' | 'intermediate' | 'expert';
}

interface SecurityProgressiveDisclosureProps extends SecurityComponentProps {
  title: string;
  description?: string;
  levels: DisclosureLevel[];
  defaultLevel?: number;
  showLevelIndicator?: boolean;
  compact?: boolean;
}

export const SecurityProgressiveDisclosure: React.FC<SecurityProgressiveDisclosureProps> = ({
  title,
  description,
  levels,
  defaultLevel = 0,
  showLevelIndicator = true,
  compact = false,
  securityLevel = 'basic',
  animate = true,
}) => {
  const [currentLevel, setCurrentLevel] = useState(defaultLevel);
  const [isExpanded, setIsExpanded] = useState(true);

  // Filter levels based on user security level
  const accessibleLevels = levels.filter((level) => {
    if (!level.requiredLevel) return true;
    const levelOrder = { basic: 0, intermediate: 1, expert: 2 };
    return levelOrder[securityLevel] >= levelOrder[level.requiredLevel];
  });

  const canGoDeeper = currentLevel < accessibleLevels.length - 1;
  const canGoBack = currentLevel > 0;

  const DisclosureComponent = animate ? motion.div : 'div';
  const animationProps = animate
    ? {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.3 },
      }
    : {};

  return (
    <DisclosureComponent
      className="bg-white rounded-xl border border-gray-200 overflow-hidden"
      {...animationProps}
    >
      {/* Header */}
      <div
        className={`${compact ? 'px-4 py-3' : 'px-6 py-4'} border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div animate={{ rotate: isExpanded ? 90 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </motion.div>

            <div>
              <h3 className="font-semibold text-gray-900">{title}</h3>
              {description && <p className="text-sm text-gray-600 mt-0.5">{description}</p>}
            </div>
          </div>

          {showLevelIndicator && isExpanded && (
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">
                Level {currentLevel + 1} of {accessibleLevels.length}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className={compact ? 'p-4' : 'p-6'}>
              {/* Current Level Content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentLevel}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {accessibleLevels[currentLevel] && (
                    <>
                      {/* Level Header */}
                      <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        {accessibleLevels[currentLevel].icon}
                        <span>{accessibleLevels[currentLevel].label}</span>
                      </div>

                      {/* Level Content */}
                      <div className="text-gray-600">{accessibleLevels[currentLevel].content}</div>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Navigation Controls */}
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  {canGoBack && (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentLevel(currentLevel - 1);
                      }}
                      variant="outline"
                      size="sm"
                      className="text-gray-600 hover:text-gray-900"
                    >
                      ← Less detail
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  {/* Level indicators */}
                  <div className="flex items-center gap-1">
                    {accessibleLevels.map((_, index) => (
                      <Button
                        key={index}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentLevel(index);
                        }}
                        variant="outline"
                        size="sm"
                        className={`w-2 h-2 rounded-full transition-all p-0 ${
                          index === currentLevel
                            ? 'bg-purple-600 w-6'
                            : index < currentLevel
                              ? 'bg-purple-300'
                              : 'bg-gray-300'
                        }`}
                      />
                    ))}
                  </div>

                  {canGoDeeper && (
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentLevel(currentLevel + 1);
                        }}
                        className="bg-purple-600 hover:bg-purple-700"
                        size="sm"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Show more detail
                      </Button>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Security Level Notice */}
              {accessibleLevels.length < levels.length && (
                <div className="mt-4 p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-purple-600 mt-0.5" />
                    <p className="text-sm text-purple-800">
                      {levels.length - accessibleLevels.length} more advanced security level
                      {levels.length - accessibleLevels.length > 1 ? 's' : ''} available for{' '}
                      {securityLevel === 'basic' ? 'intermediate and expert' : 'expert'} security users
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </DisclosureComponent>
  );
};

export default SecurityProgressiveDisclosure;