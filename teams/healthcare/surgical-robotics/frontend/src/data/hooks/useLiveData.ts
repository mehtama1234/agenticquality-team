/**
 * Live Data React Hook - Simplified Security Version
 *
 * Provides a React hook for consuming live data streams in components.
 * This is a simplified version that returns mock data for security components.
 */

import { useState, useEffect } from 'react';

// Simplified interfaces for security use case
export interface QualityMetrics {
  throughput: number;
  queueDepth: number;
  avgProcessingTime: number;
  successRate: number;
  errorRate: number;
  totalProcessed: number;
  confidence: number;
}

export interface SystemMetrics {
  systemLoad: number;
  networkLatency: number;
}

export interface WorkflowNodeMetrics {
  throughput: number;
  queueDepth: number;
  avgTime: number;
  confidence: number;
  successRate: number;
  status: 'processing' | 'waiting' | 'complete' | 'error';
}

export interface LiveEvent {
  id: string;
  timestamp: string;
  type: string;
  description: string;
}

export interface UseLiveDataResult {
  metrics: QualityMetrics | null;
  systemMetrics: SystemMetrics | null;
  workflowMetrics: WorkflowNodeMetrics[];
  events: LiveEvent[];
  isConnected: boolean;
  error: Error | null;
}

export function useLiveData(config?: any): UseLiveDataResult {
  const [metrics, setMetrics] = useState<QualityMetrics | null>({
    throughput: 234,
    queueDepth: 8,
    avgProcessingTime: 1.8,
    successRate: 98.9,
    errorRate: 1.1,
    totalProcessed: 12456,
    confidence: 96.7,
  });

  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>({
    systemLoad: 54,
    networkLatency: 32,
  });

  const [workflowMetrics, setWorkflowMetrics] = useState<WorkflowNodeMetrics[]>([
    {
      throughput: 78,
      queueDepth: 2,
      avgTime: 1.4,
      confidence: 97.8,
      successRate: 98.5,
      status: 'processing',
    },
    {
      throughput: 65,
      queueDepth: 3,
      avgTime: 2.1,
      confidence: 95.2,
      successRate: 97.1,
      status: 'processing',
    },
    {
      throughput: 54,
      queueDepth: 1,
      avgTime: 1.2,
      confidence: 98.9,
      successRate: 99.2,
      status: 'processing',
    },
    {
      throughput: 12,
      queueDepth: 4,
      avgTime: 8.5,
      confidence: 99.1,
      successRate: 98.8,
      status: 'processing',
    },
    {
      throughput: 45,
      queueDepth: 1,
      avgTime: 0.6,
      confidence: 99.8,
      successRate: 99.4,
      status: 'processing',
    },
    {
      throughput: 38,
      queueDepth: 0,
      avgTime: 0.9,
      confidence: 100,
      successRate: 99.9,
      status: 'complete',
    },
  ]);

  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [isConnected, setIsConnected] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Simulate live data updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate small variations in metrics
      setMetrics(prev => prev ? {
        ...prev,
        throughput: prev.throughput + (Math.random() - 0.5) * 10,
        queueDepth: Math.max(0, prev.queueDepth + (Math.random() - 0.5) * 2),
        avgProcessingTime: Math.max(0.1, prev.avgProcessingTime + (Math.random() - 0.5) * 0.2),
        successRate: Math.min(100, Math.max(90, prev.successRate + (Math.random() - 0.5) * 1)),
        totalProcessed: prev.totalProcessed + Math.floor(Math.random() * 5),
      } : null);

      setSystemMetrics(prev => prev ? {
        ...prev,
        systemLoad: Math.min(100, Math.max(0, prev.systemLoad + (Math.random() - 0.5) * 5)),
        networkLatency: Math.max(10, prev.networkLatency + (Math.random() - 0.5) * 10),
      } : null);

      // Simulate workflow metrics updates
      setWorkflowMetrics(prev => prev.map(metric => ({
        ...metric,
        throughput: Math.max(0, metric.throughput + (Math.random() - 0.5) * 5),
        queueDepth: Math.max(0, metric.queueDepth + (Math.random() - 0.5) * 1),
        avgTime: Math.max(0.1, metric.avgTime + (Math.random() - 0.5) * 0.3),
        confidence: Math.min(100, Math.max(80, metric.confidence + (Math.random() - 0.5) * 2)),
        successRate: Math.min(100, Math.max(85, metric.successRate + (Math.random() - 0.5) * 1)),
      })));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return {
    metrics,
    systemMetrics,
    workflowMetrics,
    events,
    isConnected,
    error,
  };
}