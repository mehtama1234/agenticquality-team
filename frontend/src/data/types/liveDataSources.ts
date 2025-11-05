/**
 * Live Data Sources Types
 *
 * TypeScript definitions for real-time data sources, message queue integration,
 * and time series data management for live operations and quality timeline.
 */

// Core data structures
export interface MetricData {
  timestamp: string;
  value: number;
  metadata?: Record<string, any>;
}

export interface LiveEvent {
  id: string;
  timestamp: string;
  type: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  metadata?: Record<string, any>;
}

export interface QualityMetrics {
  accuracy: number;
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
  memoryUsage: number;
  cpuUsage: number;
}

export interface WorkflowNodeMetrics {
  nodeId: string;
  throughput: number;
  queueDepth: number;
  avgTime: number;
  confidence: number;
  successRate: number;
  status: 'active' | 'idle' | 'error' | 'maintenance';
}

// Data source configuration
export interface DataSourceConfig {
  type: 'mock' | 'websocket' | 'kafka' | 'sse' | 'grpc';
  endpoint?: string;
  topics?: string[];
  reconnectInterval?: number;
  bufferSize?: number;
  compressionEnabled?: boolean;
  authToken?: string;
}

export interface MockDataConfig {
  updateInterval: number;
  volatility: number;
  trends: {
    enabled: boolean;
    cycleDuration: number;
  };
  metrics: {
    [key: string]: {
      min: number;
      max: number;
      baseline: number;
      volatility: number;
    };
  };
}

export interface LiveDataConfig {
  dataSource: DataSourceConfig;
  mockConfig: MockDataConfig;
  realTimeConfig: {
    reconnectInterval: number;
    bufferSize: number;
    compressionEnabled: boolean;
    maxRetries: number;
  };
  eventTemplates: Array<{
    type: string;
    priority: 'high' | 'medium' | 'low';
    frequency: number;
    titleTemplates: string[];
    descriptionTemplates: string[];
  }>;
}

// Data source interface
export interface LiveDataSource {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;

  // Metrics subscriptions
  subscribeToMetrics(callback: (metrics: QualityMetrics) => void): () => void;
  subscribeToSystemMetrics(callback: (metrics: SystemMetrics) => void): () => void;
  subscribeToWorkflowMetrics(callback: (metrics: WorkflowNodeMetrics[]) => void): () => void;

  // Event subscriptions
  subscribeToEvents(callback: (event: LiveEvent) => void): () => void;

  // Historical data (from time series DB)
  getHistoricalMetrics(
    metricType: string,
    startTime: Date,
    endTime: Date,
    resolution?: string
  ): Promise<MetricData[]>;

  // Connection status
  onConnectionChange(callback: (connected: boolean) => void): () => void;
  onError(callback: (error: Error) => void): () => void;
}

// Message queue message types
export interface QualityMessage {
  timestamp: string;
  agentId: string;
  metrics: QualityMetrics;
  events?: LiveEvent[];
}

export interface WorkflowMessage {
  timestamp: string;
  workflowId: string;
  nodeMetrics: WorkflowNodeMetrics[];
  systemMetrics: SystemMetrics;
}

export interface SystemMessage {
  timestamp: string;
  source: string;
  metrics: SystemMetrics;
  alerts?: LiveEvent[];
}

// Data provider props for components
export interface LiveDataProviderProps {
  children: React.ReactNode;
  config?: Partial<LiveDataConfig>;
}

export interface UseLiveDataResult {
  metrics: QualityMetrics | null;
  systemMetrics: SystemMetrics | null;
  workflowMetrics: WorkflowNodeMetrics[];
  events: LiveEvent[];
  isConnected: boolean;
  error: Error | null;
  reconnect: () => void;
}