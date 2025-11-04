import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle, Shield } from 'lucide-react';
import { SlidePanelProps } from '../../types/slidePanel';

export const SlidePanel: React.FC<SlidePanelProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  sections = [],
  children,
  width = 384, // w-96 equivalent
  className = ''
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-40"
            onClick={onClose}
          />

          {/* Panel - EXACT copy from WorkflowShowcase */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-96 bg-white shadow-xl z-50 overflow-hidden"
          >
            {/* Animated background pattern - EXACT copy */}
            <div className="absolute inset-0 opacity-5">
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: `radial-gradient(circle at 2px 2px, #9333ea 1px, transparent 1px)`,
                  backgroundSize: '32px 32px',
                }}
              />
            </div>

            <div className="relative h-full overflow-y-auto">
              <div className="p-6">
                {/* Header - EXACT copy */}
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                  <button
                    onClick={onClose}
                    className="h-8 w-8 hover:bg-gray-100 rounded-lg flex items-center justify-center transition-colors"
                    aria-label="Close panel"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Content - EXACT structure from WorkflowShowcase */}
                <div className="space-y-6">
                  {/* Header section with icon */}
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-lg bg-purple-100 flex items-center justify-center">
                      {icon || <Shield className="w-7 h-7 text-purple-600" />}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                      <p className="text-gray-600">{subtitle}</p>
                    </div>
                  </div>

                  {/* Key Activities Section - EXACT from WorkflowShowcase */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Key Activities</h4>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                        Video frame extraction and preprocessing
                      </li>
                      <li className="flex items-start gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                        AI-powered threat detection analysis
                      </li>
                      <li className="flex items-start gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                        Quality assurance validation
                      </li>
                      <li className="flex items-start gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                        Compliance checking and reporting
                      </li>
                    </ul>
                  </div>

                  {/* Quality Controls Section - EXACT purple box style from WorkflowShowcase */}
                  <div className="bg-purple-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Shield className="w-5 h-5 text-purple-600" />
                      <h4 className="font-semibold text-purple-900">Quality Controls</h4>
                      <span className="text-xs bg-purple-200 text-purple-800 px-2 py-0.5 rounded-full">
                        4 checks
                      </span>
                    </div>
                    <div className="space-y-2">
                      {[
                        'Accuracy threshold validation',
                        'Performance metrics monitoring',
                        'Security compliance verification',
                        'Real-time quality assessment'
                      ].map((control, idx) => (
                        <div
                          key={idx}
                          className="bg-white rounded-lg p-3 border border-purple-200"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                              <span className="text-sm font-semibold text-purple-700">
                                {idx + 1}
                              </span>
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{control}</p>
                              <div className="mt-1 flex items-center gap-4 text-xs">
                                <span className="text-purple-600">
                                  ✓ Automated
                                </span>
                                <span className="text-gray-500">
                                  {idx === 0 ? 'Primary Check' : 'Secondary Check'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sections with EXACT styling from WorkflowShowcase */}
                  {sections.map((section, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">{section.title}</h4>
                        {section.content}
                      </div>
                    </motion.div>
                  ))}

                  {/* Custom children content */}
                  {children && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: sections.length * 0.1 }}
                    >
                      {children}
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};