/**
 * Demo Indicator Component
 * ========================
 *
 * Universal demo indicator that shows when demo mode is active.
 * Maintains exact same UI/UX as security-video implementation.
 */

import React from 'react';
import { useDemoData } from './DemoDataProvider';

interface DemoIndicatorProps {
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

export const DemoIndicator: React.FC<DemoIndicatorProps> = ({
  position = 'bottom-right'
}) => {
  const { isDemoMode } = useDemoData();

  if (!isDemoMode) {
    return null;
  }

  const positionClasses = {
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4'
  };

  return (
    <div className={`fixed ${positionClasses[position]} z-50`}>
      <div className="bg-green-100 border border-green-300 rounded-lg px-3 py-2 shadow-lg">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium text-green-800">
            Demo Mode Active
          </span>
        </div>
      </div>
    </div>
  );
};