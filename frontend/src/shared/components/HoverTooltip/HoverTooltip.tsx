import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { HoverTooltipProps } from '../../types/tooltip';

export const HoverTooltip: React.FC<HoverTooltipProps> = ({
  isVisible,
  mousePosition,
  content,
  className = ''
}) => {
  const {
    title,
    description,
    icon,
    details = [],
    metrics = [],
    qualityControls = [],
    duration,
    automation,
    targetScore = 95
  } = content;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          style={{
            position: 'fixed',
            top: Math.min(mousePosition.y + 10, window.innerHeight - 350),
            left: Math.min(mousePosition.x + 10, window.innerWidth - 320),
            zIndex: 9999,
          }}
          transition={{
            type: 'spring',
            stiffness: 500,
            damping: 30,
          }}
          className={`w-80 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden pointer-events-none ${className}`}
        >
          {/* Card background animation */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-white opacity-50" />

          {/* Card content */}
          <div className="relative p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                {icon || <Shield className="w-5 h-5 text-purple-600" />}
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{title}</h4>
                <p className="text-sm text-gray-600">{description}</p>
              </div>
            </div>

            <div className="space-y-3">
              {/* Details Section */}
              {details.length > 0 && (
                <div>
                  <h5 className="text-xs font-medium text-gray-700 mb-1">Activities:</h5>
                  <ul className="text-xs text-gray-600 space-y-0.5">
                    {details.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-1">
                        <span className="text-purple-600 mt-0.5">•</span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Quality Controls Section */}
              {qualityControls.length > 0 && (
                <div className="bg-purple-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-purple-600" />
                    <h5 className="text-sm font-semibold text-purple-900">
                      Quality Controls ({qualityControls.length})
                    </h5>
                  </div>
                  <div className="space-y-1.5">
                    {qualityControls.map((control, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                          control.status === 'passed' ? 'bg-green-600' :
                          control.status === 'warning' ? 'bg-yellow-600' :
                          control.status === 'failed' ? 'bg-red-600' : 'bg-purple-600'
                        }`} />
                        <span className="text-xs text-purple-800 leading-relaxed">{control.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Metrics Section */}
              {metrics.length > 0 && (
                <div className="space-y-2">
                  {metrics.map((metric, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{metric.label}:</span>
                      <span className="text-xs font-medium">{metric.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Footer with Duration and Automation */}
              <div className="pt-2 border-t space-y-2">
                <div className="flex items-center justify-between">
                  {duration && (
                    <div className="text-xs">
                      <span className="text-gray-500">Duration:</span>
                      <span className="ml-1 font-medium">{duration}</span>
                    </div>
                  )}
                  {automation !== undefined && (
                    <div className="text-xs">
                      <span className="text-gray-500">Automation:</span>
                      <span className="ml-1 font-medium">{Math.round(automation * 100)}%</span>
                    </div>
                  )}
                </div>
                <div className="bg-gray-50 rounded p-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600 font-medium">Quality Score Target:</span>
                    <span className="text-purple-600 font-semibold">{targetScore}%+</span>
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-100">
                <motion.div
                  className="h-full bg-purple-600"
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};