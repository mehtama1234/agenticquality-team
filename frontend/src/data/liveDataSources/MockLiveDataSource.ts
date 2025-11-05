/**
 * Mock Live Data Source
 *
 * Implements the LiveDataSource interface using mock data generation.
 * Abstracts the current random generation logic for development and testing.
 */

import {
  LiveDataSource,
  QualityMetrics,
  SystemMetrics,
  WorkflowNodeMetrics,
  LiveEvent,
  MetricData,
  MockDataConfig,
  LiveDataConfig
} from '../types/liveDataSources';

export class MockLiveDataSource implements LiveDataSource {
  private connected = false;
  private config: MockDataConfig;
  private intervals: NodeJS.Timeout[] = [];
  private subscribers: {
    metrics: ((metrics: QualityMetrics) => void)[];
    systemMetrics: ((metrics: SystemMetrics) => void)[];
    workflowMetrics: ((metrics: WorkflowNodeMetrics[]) => void)[];
    events: ((event: LiveEvent) => void)[];
    connectionChange: ((connected: boolean) => void)[];
    error: ((error: Error) => void)[];
  } = {
    metrics: [],
    systemMetrics: [],
    workflowMetrics: [],
    events: [],
    connectionChange: [],
    error: []
  };

  // Current state for smooth transitions
  private currentMetrics: QualityMetrics = {
    accuracy: 95.0,
    throughput: 480,
    queueDepth: 15,
    avgProcessingTime: 2.5,
    successRate: 98.5,
    errorRate: 1.5,
    totalProcessed: 1250,
    confidence: 95.0
  };

  private currentSystemMetrics: SystemMetrics = {
    systemLoad: 70,
    networkLatency: 45,
    memoryUsage: 75,
    cpuUsage: 65
  };

  private currentWorkflowMetrics: WorkflowNodeMetrics[] = [
    {
      nodeId: 'intake',
      throughput: 120,
      queueDepth: 5,
      avgTime: 1.2,
      confidence: 98,
      successRate: 99,
      status: 'active'
    },
    {
      nodeId: 'processing',
      throughput: 85,
      queueDepth: 12,
      avgTime: 3.8,
      confidence: 94,
      successRate: 97,
      status: 'active'
    },
    {
      nodeId: 'quality-check',
      throughput: 95,
      queueDepth: 8,
      avgTime: 2.1,
      confidence: 96,
      successRate: 98,
      status: 'active'
    }
  ];

  constructor(config: MockDataConfig) {
    this.config = config;
  }

  async connect(): Promise<void> {
    if (this.connected) return;

    this.connected = true;
    this.notifyConnectionChange(true);
    this.startDataGeneration();
  }

  async disconnect(): Promise<void> {
    if (!this.connected) return;

    this.connected = false;
    this.stopDataGeneration();
    this.notifyConnectionChange(false);
  }

  isConnected(): boolean {
    return this.connected;
  }

  // Subscription methods
  subscribeToMetrics(callback: (metrics: QualityMetrics) => void): () => void {
    this.subscribers.metrics.push(callback);
    return () => {
      this.subscribers.metrics = this.subscribers.metrics.filter(cb => cb !== callback);
    };
  }

  subscribeToSystemMetrics(callback: (metrics: SystemMetrics) => void): () => void {
    this.subscribers.systemMetrics.push(callback);
    return () => {
      this.subscribers.systemMetrics = this.subscribers.systemMetrics.filter(cb => cb !== callback);
    };
  }

  subscribeToWorkflowMetrics(callback: (metrics: WorkflowNodeMetrics[]) => void): () => void {
    this.subscribers.workflowMetrics.push(callback);
    return () => {
      this.subscribers.workflowMetrics = this.subscribers.workflowMetrics.filter(cb => cb !== callback);
    };
  }

  subscribeToEvents(callback: (event: LiveEvent) => void): () => void {
    this.subscribers.events.push(callback);
    return () => {
      this.subscribers.events = this.subscribers.events.filter(cb => cb !== callback);
    };
  }

  onConnectionChange(callback: (connected: boolean) => void): () => void {
    this.subscribers.connectionChange.push(callback);
    return () => {
      this.subscribers.connectionChange = this.subscribers.connectionChange.filter(cb => cb !== callback);
    };
  }

  onError(callback: (error: Error) => void): () => void {
    this.subscribers.error.push(callback);
    return () => {
      this.subscribers.error = this.subscribers.error.filter(cb => cb !== callback);
    };
  }

  // Historical data simulation (for time series DB integration)
  async getHistoricalMetrics(
    metricType: string,
    startTime: Date,
    endTime: Date,
    resolution = '1m'
  ): Promise<MetricData[]> {
    const data: MetricData[] = [];
    const interval = this.getResolutionInterval(resolution);
    const config = this.config.metrics[metricType];

    if (!config) {
      throw new Error(`Unknown metric type: ${metricType}`);
    }

    let currentTime = new Date(startTime);
    while (currentTime <= endTime) {
      data.push({
        timestamp: currentTime.toISOString(),
        value: this.generateHistoricalValue(config, currentTime),
        metadata: { metricType, resolution }
      });
      currentTime = new Date(currentTime.getTime() + interval);
    }

    return data;
  }

  // Private methods
  private startDataGeneration(): void {
    // Generate metrics updates
    const metricsInterval = setInterval(() => {
      this.updateMetrics();
      this.notifyMetricsSubscribers();
    }, this.config.updateInterval);

    // Generate system metrics updates
    const systemInterval = setInterval(() => {
      this.updateSystemMetrics();
      this.notifySystemMetricsSubscribers();
    }, this.config.updateInterval);

    // Generate workflow metrics updates
    const workflowInterval = setInterval(() => {
      this.updateWorkflowMetrics();
      this.notifyWorkflowMetricsSubscribers();
    }, this.config.updateInterval);

    // Generate random events
    const eventsInterval = setInterval(() => {
      if (Math.random() < 0.3) { // 30% chance of event per interval
        this.generateRandomEvent();
      }
    }, this.config.updateInterval * 2);

    this.intervals.push(metricsInterval, systemInterval, workflowInterval, eventsInterval);
  }

  private stopDataGeneration(): void {
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals = [];
  }

  private updateMetrics(): void {
    const { metrics } = this.config;

    this.currentMetrics = {
      accuracy: this.updateValue(this.currentMetrics.accuracy, metrics.confidence || metrics.successRate),
      throughput: Math.max(400, this.updateValue(this.currentMetrics.throughput, metrics.throughput)),
      queueDepth: Math.max(0, this.updateValue(this.currentMetrics.queueDepth, metrics.queueDepth)),
      avgProcessingTime: Math.max(1, this.updateValue(this.currentMetrics.avgProcessingTime, metrics.avgProcessingTime)),
      successRate: this.clamp(this.updateValue(this.currentMetrics.successRate, metrics.successRate), 95, 100),
      errorRate: this.clamp(this.updateValue(this.currentMetrics.errorRate, metrics.errorRate), 0, 5),
      totalProcessed: this.currentMetrics.totalProcessed + Math.floor(Math.random() * 10),
      confidence: this.clamp(this.updateValue(this.currentMetrics.confidence, metrics.confidence), 90, 100)
    };
  }

  private updateSystemMetrics(): void {
    const { metrics } = this.config;

    this.currentSystemMetrics = {
      systemLoad: this.clamp(this.updateValue(this.currentSystemMetrics.systemLoad, metrics.systemLoad), 50, 90),
      networkLatency: Math.max(20, this.updateValue(this.currentSystemMetrics.networkLatency, metrics.networkLatency)),
      memoryUsage: this.clamp(this.updateValue(this.currentSystemMetrics.memoryUsage, metrics.memoryUsage), 60, 95),
      cpuUsage: this.clamp(this.updateValue(this.currentSystemMetrics.cpuUsage, metrics.cpuUsage), 40, 85)
    };
  }

  private updateWorkflowMetrics(): void {
    this.currentWorkflowMetrics = this.currentWorkflowMetrics.map(node => ({
      ...node,
      throughput: Math.max(0, node.throughput + Math.floor(Math.random() * 8 - 4)),
      queueDepth: Math.max(0, node.queueDepth + Math.floor(Math.random() * 4 - 2)),
      avgTime: Math.max(0.5, node.avgTime + (Math.random() * 0.8 - 0.4)),
      confidence: this.clamp(node.confidence + (Math.random() * 2 - 1), 85, 100),
      successRate: this.clamp(node.successRate + (Math.random() * 1 - 0.5), 92, 100)
    }));
  }

  private updateValue(current: number, config: { baseline: number; volatility: number }): number {
    const trend = this.config.trends.enabled ? this.getTrendMultiplier() : 1;
    const randomChange = (Math.random() * 2 - 1) * config.volatility * trend;
    return current + randomChange;
  }

  private getTrendMultiplier(): number {
    if (!this.config.trends.enabled) return 1;
    const cyclePosition = (Date.now() % this.config.trends.cycleDuration) / this.config.trends.cycleDuration;
    return 0.8 + 0.4 * Math.sin(cyclePosition * 2 * Math.PI); // Oscillate between 0.8 and 1.2
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  private generateRandomEvent(): void {
    const eventTypes = ['quality-alert', 'system-update', 'workflow-completion', 'agent-status'];
    const priorities: ('high' | 'medium' | 'low')[] = ['high', 'medium', 'low'];
    const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];

    const event: LiveEvent = {
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      type,
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      title: this.generateEventTitle(type),
      description: this.generateEventDescription(type),
      metadata: { source: 'mock', generatedAt: Date.now() }
    };

    this.notifyEventSubscribers(event);
  }

  private generateEventTitle(type: string): string {
    const titles = {
      'quality-alert': ['Quality threshold breach', 'Accuracy below minimum', 'Critical quality issue'],
      'system-update': ['System performance update', 'Workflow optimization', 'Resource allocation'],
      'workflow-completion': ['Workflow batch completed', 'Processing milestone', 'Annotation batch finished'],
      'agent-status': ['Agent performance update', 'AI agent optimization', 'Processing capacity changed']
    };
    const typeTitle = titles[type as keyof typeof titles] || ['System notification'];
    return typeTitle[Math.floor(Math.random() * typeTitle.length)];
  }

  private generateEventDescription(type: string): string {
    const value = Math.floor(Math.random() * 100);
    const descriptions = {
      'quality-alert': `Accuracy dropped to ${value}% for agent processing`,
      'system-update': `Throughput increased by ${value}% after optimization`,
      'workflow-completion': `Processed ${value} annotations successfully`,
      'agent-status': `Agent throughput: ${value}/min with improved confidence`
    };
    return descriptions[type as keyof typeof descriptions] || 'System status update';
  }

  private generateHistoricalValue(config: { baseline: number; volatility: number }, timestamp: Date): number {
    const noise = (Math.random() * 2 - 1) * config.volatility;
    const timeBasedVariation = Math.sin((timestamp.getTime() / 3600000) * 0.1) * config.volatility * 0.5;
    return config.baseline + noise + timeBasedVariation;
  }

  private getResolutionInterval(resolution: string): number {
    const intervals = {
      '1s': 1000,
      '1m': 60000,
      '5m': 300000,
      '1h': 3600000,
      '1d': 86400000
    };
    return intervals[resolution as keyof typeof intervals] || 60000;
  }

  // Notification methods
  private notifyMetricsSubscribers(): void {
    this.subscribers.metrics.forEach(callback => {
      try {
        callback(this.currentMetrics);
      } catch (error) {
        this.notifyErrorSubscribers(error as Error);
      }
    });
  }

  private notifySystemMetricsSubscribers(): void {
    this.subscribers.systemMetrics.forEach(callback => {
      try {
        callback(this.currentSystemMetrics);
      } catch (error) {
        this.notifyErrorSubscribers(error as Error);
      }
    });
  }

  private notifyWorkflowMetricsSubscribers(): void {
    this.subscribers.workflowMetrics.forEach(callback => {
      try {
        callback([...this.currentWorkflowMetrics]);
      } catch (error) {
        this.notifyErrorSubscribers(error as Error);
      }
    });
  }

  private notifyEventSubscribers(event: LiveEvent): void {
    this.subscribers.events.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        this.notifyErrorSubscribers(error as Error);
      }
    });
  }

  private notifyConnectionChange(connected: boolean): void {
    this.subscribers.connectionChange.forEach(callback => {
      try {
        callback(connected);
      } catch (error) {
        this.notifyErrorSubscribers(error as Error);
      }
    });
  }

  private notifyErrorSubscribers(error: Error): void {
    this.subscribers.error.forEach(callback => {
      try {
        callback(error);
      } catch (err) {
        console.error('Error in error callback:', err);
      }
    });
  }
}