import { useState, useCallback } from 'react';
import { UseSlidePanelReturn } from '../types/slidePanel';

export function useSlidePanel(initialState: boolean = false): UseSlidePanelReturn {
  const [isOpen, setIsOpen] = useState(initialState);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen(prev => !prev), []);

  return {
    isOpen,
    open,
    close,
    toggle
  };
}