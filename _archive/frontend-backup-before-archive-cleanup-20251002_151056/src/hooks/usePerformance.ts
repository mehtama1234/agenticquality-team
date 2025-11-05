import { useEffect, useRef, useState, useCallback } from 'react';

// Hook for monitoring component render performance
export function useRenderPerformance(componentName: string, logToConsole = false) {
  const renderStartTime = useRef<number>(0);
  const renderCount = useRef<number>(0);
  const totalRenderTime = useRef<number>(0);

  useEffect(() => {
    renderStartTime.current = performance.now();
    renderCount.current += 1;

    return () => {
      const renderTime = performance.now() - renderStartTime.current;
      totalRenderTime.current += renderTime;

      if (logToConsole && renderTime > 16.67) { // Longer than 1 frame at 60fps
        console.warn(`🐌 Slow render detected in ${componentName}: ${renderTime.toFixed(2)}ms`);
      }

      if (logToConsole && renderCount.current % 10 === 0) {
        console.log(`📊 ${componentName} performance:`, {
          renders: renderCount.current,
          averageRenderTime: (totalRenderTime.current / renderCount.current).toFixed(2) + 'ms',
          totalTime: totalRenderTime.current.toFixed(2) + 'ms'
        });
      }
    };
  });

  return {
    renderCount: renderCount.current,
    averageRenderTime: renderCount.current > 0 ? totalRenderTime.current / renderCount.current : 0
  };
}

// Hook for debouncing values to prevent excessive re-renders
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Hook for throttling function calls
export function useThrottle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): T {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastExecutedRef = useRef<number>(0);

  const throttledFunc = useCallback(
    (...args: Parameters<T>) => {
      const now = Date.now();

      if (now - lastExecutedRef.current >= delay) {
        lastExecutedRef.current = now;
        return func(...args);
      } else {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          lastExecutedRef.current = Date.now();
          func(...args);
        }, delay - (now - lastExecutedRef.current));
      }
    },
    [func, delay]
  ) as T;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return throttledFunc;
}

// Hook for tracking memory usage (development mode only)
export function useMemoryMonitor(logInterval = 30000) {
  const [memoryInfo, setMemoryInfo] = useState<any>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return;

    const updateMemoryInfo = () => {
      if ('memory' in performance) {
        const memory = (performance as any).memory;
        const info = {
          usedJSHeapSize: Math.round(memory.usedJSHeapSize / 1048576), // MB
          totalJSHeapSize: Math.round(memory.totalJSHeapSize / 1048576), // MB
          jsHeapSizeLimit: Math.round(memory.jsHeapSizeLimit / 1048576), // MB
          usagePercentage: Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100)
        };
        setMemoryInfo(info);

        if (info.usagePercentage > 80) {
          console.warn('🚨 High memory usage detected:', info);
        }
      }
    };

    updateMemoryInfo();
    const interval = setInterval(updateMemoryInfo, logInterval);

    return () => clearInterval(interval);
  }, [logInterval]);

  return memoryInfo;
}

// Hook for measuring Core Web Vitals
export function useWebVitals() {
  const [metrics, setMetrics] = useState<{
    LCP?: number;
    FID?: number;
    CLS?: number;
    FCP?: number;
    TTFB?: number;
  }>({});

  useEffect(() => {
    // Largest Contentful Paint
    const observeLCP = new PerformanceObserver((entryList) => {
      const entries = entryList.getEntries();
      const lcpEntry = entries[entries.length - 1] as PerformanceEntry;
      setMetrics(prev => ({ ...prev, LCP: lcpEntry.startTime }));
    });

    // First Contentful Paint
    const observeFCP = new PerformanceObserver((entryList) => {
      const entries = entryList.getEntries();
      const fcpEntry = entries[0] as PerformanceEntry;
      setMetrics(prev => ({ ...prev, FCP: fcpEntry.startTime }));
    });

    try {
      observeLCP.observe({ type: 'largest-contentful-paint', buffered: true });
      observeFCP.observe({ type: 'paint', buffered: true });
    } catch (error) {
      console.log('Performance Observer not supported');
    }

    // Time to First Byte
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navigation) {
      setMetrics(prev => ({
        ...prev,
        TTFB: navigation.responseStart - navigation.requestStart
      }));
    }

    return () => {
      observeLCP.disconnect();
      observeFCP.disconnect();
    };
  }, []);

  return metrics;
}

// Hook for lazy loading images
export function useLazyImage(src: string, options?: IntersectionObserverInit) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!src) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const img = new Image();
          img.onload = () => {
            setImageSrc(src);
            setIsLoaded(true);
            observer.disconnect();
          };
          img.onerror = () => {
            setIsError(true);
            observer.disconnect();
          };
          img.src = src;
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px',
        ...options
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [src]);

  return {
    imgRef,
    imageSrc,
    isLoaded,
    isError
  };
}