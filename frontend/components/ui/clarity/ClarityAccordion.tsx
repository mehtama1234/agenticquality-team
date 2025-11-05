import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, ChevronDown, Circle } from 'lucide-react';

import { Button } from '../buttons/Button';
import { ClarityComponentProps } from './types';

interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
  icon?: React.ReactNode;
  status?: 'complete' | 'incomplete' | 'none';
  badge?: string;
}

interface ClarityAccordionProps extends ClarityComponentProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
  defaultOpen?: string[];
  showStatusIndicators?: boolean;
}

export const ClarityAccordion: React.FC<ClarityAccordionProps> = ({
  items,
  allowMultiple = false,
  defaultOpen = [],
  showStatusIndicators = true,
  animate = true,
}) => {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set(defaultOpen));

  const toggleItem = (itemId: string) => {
    setOpenItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        if (!allowMultiple) {
          newSet.clear();
        }
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const getStatusIcon = (status?: AccordionItem['status']) => {
    if (!showStatusIndicators || !status || status === 'none') return null;

    if (status === 'complete') {
      return <CheckCircle className="w-5 h-5 text-purple-600" />;
    }
    return <Circle className="w-5 h-5 text-gray-400" />;
  };

  return (
    <div className="space-y-2">
      {items.map((item, index) => {
        const isOpen = openItems.has(item.id);
        const ItemComponent = animate ? motion.div : 'div';
        const animationProps = animate
          ? {
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.3, delay: index * 0.05 },
            }
          : {};

        return (
          <ItemComponent
            key={item.id}
            className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm"
            {...animationProps}
          >
            {/* Header */}
            <Button
              onClick={() => toggleItem(item.id)}
              variant="ghost"
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors justify-start h-auto"
            >
              <div className="flex items-center gap-3">
                {/* Status indicator */}
                {getStatusIcon(item.status)}

                {/* Icon */}
                {item.icon && (
                  <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center flex-shrink-0">
                    {item.icon}
                  </div>
                )}

                {/* Title */}
                <span className="font-medium text-gray-900 text-left">{item.title}</span>

                {/* Badge */}
                {item.badge && (
                  <span className="px-2 py-0.5 text-xs font-medium bg-purple-100 text-purple-700 rounded-full">
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Chevron */}
              <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </motion.div>
            </Button>

            {/* Content */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 py-3 border-t border-gray-100">{item.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </ItemComponent>
        );
      })}
    </div>
  );
};

export default ClarityAccordion;
