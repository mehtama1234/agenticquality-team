import React from 'react';

export interface SlidePanelSection {
  title: string;
  content: React.ReactNode;
  icon?: React.ReactNode;
}

export interface SlidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  sections?: SlidePanelSection[];
  children?: React.ReactNode;
  width?: number;
  className?: string;
}

export interface UseSlidePanelReturn {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}