import React, { useEffect, useRef, useState, useCallback } from 'react';

// Hook for managing keyboard navigation
export function useKeyboardNavigation(
  items: Array<{ id: string; element?: HTMLElement }>,
  isActive = true
) {
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef<HTMLElement>(null);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!isActive || items.length === 0) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setFocusedIndex(prev => (prev + 1) % items.length);
        break;
      case 'ArrowUp':
        event.preventDefault();
        setFocusedIndex(prev => prev === 0 ? items.length - 1 : prev - 1);
        break;
      case 'Home':
        event.preventDefault();
        setFocusedIndex(0);
        break;
      case 'End':
        event.preventDefault();
        setFocusedIndex(items.length - 1);
        break;
      case 'Escape':
        setFocusedIndex(-1);
        break;
    }
  }, [items, isActive]);

  useEffect(() => {
    if (isActive) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [handleKeyDown, isActive]);

  useEffect(() => {
    if (focusedIndex >= 0 && items[focusedIndex]?.element) {
      items[focusedIndex].element?.focus();
    }
  }, [focusedIndex, items]);

  return {
    focusedIndex,
    setFocusedIndex,
    containerRef
  };
}

// Hook for managing focus trap (for modals, dropdowns)
export function useFocusTrap(isActive = true) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isActive) return;

    const container = containerRef.current;
    if (!container) return;

    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;

      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement?.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleTabKey);
    firstElement?.focus();

    return () => {
      document.removeEventListener('keydown', handleTabKey);
    };
  }, [isActive]);

  return containerRef;
}

// Hook for screen reader announcements
export function useScreenReader() {
  const [announcement, setAnnouncement] = useState('');
  const timeoutRef = useRef<NodeJS.Timeout>();

  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    setAnnouncement(''); // Clear first to ensure re-announcement

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setAnnouncement(message);
    }, 10);

    // Auto-clear announcement after 1 second
    setTimeout(() => {
      setAnnouncement('');
    }, 1000);
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const AriaLiveRegion = () => (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
      role="status"
    >
      {announcement}
    </div>
  );

  return { announce, AriaLiveRegion };
}

// Hook for reduced motion preference
export function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersReducedMotion;
}

// Hook for high contrast mode detection
export function useHighContrast() {
  const [prefersHighContrast, setPrefersHighContrast] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-contrast: high)');
    setPrefersHighContrast(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersHighContrast(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersHighContrast;
}

// Hook for managing ARIA attributes dynamically
export function useAriaAttributes(element: HTMLElement | null) {
  const setAriaLabel = useCallback((label: string) => {
    if (element) {
      element.setAttribute('aria-label', label);
    }
  }, [element]);

  const setAriaDescribedBy = useCallback((ids: string | string[]) => {
    if (element) {
      const idString = Array.isArray(ids) ? ids.join(' ') : ids;
      element.setAttribute('aria-describedby', idString);
    }
  }, [element]);

  const setAriaExpanded = useCallback((expanded: boolean) => {
    if (element) {
      element.setAttribute('aria-expanded', expanded.toString());
    }
  }, [element]);

  const setAriaSelected = useCallback((selected: boolean) => {
    if (element) {
      element.setAttribute('aria-selected', selected.toString());
    }
  }, [element]);

  const setAriaChecked = useCallback((checked: boolean | 'mixed') => {
    if (element) {
      element.setAttribute('aria-checked', checked.toString());
    }
  }, [element]);

  return {
    setAriaLabel,
    setAriaDescribedBy,
    setAriaExpanded,
    setAriaSelected,
    setAriaChecked
  };
}

// Hook for skip links functionality
export function useSkipLinks() {
  const skipToMain = useCallback(() => {
    const mainElement = document.querySelector('main, [role="main"], #main');
    if (mainElement) {
      (mainElement as HTMLElement).focus();
      (mainElement as HTMLElement).scrollIntoView();
    }
  }, []);

  const skipToNav = useCallback(() => {
    const navElement = document.querySelector('nav, [role="navigation"], #navigation');
    if (navElement) {
      (navElement as HTMLElement).focus();
      (navElement as HTMLElement).scrollIntoView();
    }
  }, []);

  const SkipLinks = () => (
    <div className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:top-4 focus-within:left-4 focus-within:z-50">
      <button
        onClick={skipToMain}
        className="bg-blue-600 text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        Skip to main content
      </button>
      <button
        onClick={skipToNav}
        className="bg-blue-600 text-white px-4 py-2 rounded ml-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        Skip to navigation
      </button>
    </div>
  );

  return { skipToMain, skipToNav, SkipLinks };
}