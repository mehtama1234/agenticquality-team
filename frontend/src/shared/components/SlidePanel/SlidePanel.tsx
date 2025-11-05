import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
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

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`fixed right-0 top-0 h-full bg-white shadow-xl z-50 overflow-hidden ${className}`}
            style={{ width }}
          >
            {/* Animated background pattern */}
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
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-start gap-4">
                    {icon && (
                      <div className="w-14 h-14 rounded-lg bg-purple-100 flex items-center justify-center">
                        {icon}
                      </div>
                    )}
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                      {subtitle && (
                        <p className="text-gray-600 mt-1">{subtitle}</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="h-8 w-8 hover:bg-gray-100 rounded-lg flex items-center justify-center transition-colors"
                    aria-label="Close panel"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Content */}
                <div className="space-y-6">
                  {/* Sections */}
                  {sections.map((section, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="space-y-3"
                    >
                      {section.icon || section.title ? (
                        <div className="flex items-center gap-2">
                          {section.icon}
                          <h4 className="font-medium text-gray-900">{section.title}</h4>
                        </div>
                      ) : null}
                      <div>{section.content}</div>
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