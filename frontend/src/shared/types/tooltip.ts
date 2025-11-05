import React from 'react';

export interface TooltipContent {
  title: string;
  description: string;
  icon?: React.ReactNode;
  details?: string[];
  metrics?: Array<{
    label: string;
    value: string | number;
  }>;
  qualityControls?: Array<{
    name: string;
    status?: 'passed' | 'warning' | 'failed';
  }>;
  duration?: string;
  automation?: number;
  targetScore?: number;
}

export interface HoverTooltipProps {
  isVisible: boolean;
  mousePosition: { x: number; y: number };
  content: TooltipContent;
  className?: string;
}