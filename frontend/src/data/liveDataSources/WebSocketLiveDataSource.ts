/**
 * WebSocket Live Data Source
 *
 * Implements real-time data streaming via WebSocket connections.
 * Supports automatic reconnection, buffering, and message queue integration.
 */

import {
  LiveDataSource,
  QualityMetrics,
  SystemMetrics,
  WorkflowNodeMetrics,
  LiveEvent,
  MetricData,
  DataSourceConfig,
  QualityMessage,
  WorkflowMessage,
  SystemMessage
} from '../types/liveDataSources';

interface WebSocketMessage {
  type: 'metrics' | 'system' | 'workflow' | 'event' | 'historical';
  topic: string;
  data: any;
  timestamp: string;
}

export class WebSocketLiveDataSource implements LiveDataSource {
  private ws: WebSocket | null = null;
  private connected = false;
  private reconnectAttempts = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private messageBuffer: WebSocketMessage[] = [];
  private config: DataSourceConfig;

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

  constructor(config: DataSourceConfig) {
    this.config = config;
  }

  async connect(): Promise<void> {
    if (this.connected || this.ws?.readyState === WebSocket.CONNECTING) {
      return;
    }

    return new Promise((resolve, reject) => {
      try {
        const wsUrl = this.buildWebSocketUrl();
        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          console.log('WebSocket connected');
          this.connected = true;
          this.reconnectAttempts = 0;
          this.subscribeToTopics();
          this.processBufferedMessages();
          this.notifyConnectionChange(true);
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onclose = (event) => {
          console.log('WebSocket closed:', event.code, event.reason);
          this.connected = false;
          this.notifyConnectionChange(false);
          this.attemptReconnect();
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.notifyErrorSubscribers(new Error('WebSocket connection error'));
          reject(error);
        };

        // Timeout for connection
        setTimeout(() => {
          if (this.ws?.readyState !== WebSocket.OPEN) {
            reject(new Error('WebSocket connection timeout'));
          }
        }, 10000);

      } catch (error) {
        reject(error);
      }
    });
  }

  async disconnect(): Promise<void> {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }

    this.connected = false;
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

  // Historical data via REST API
  async getHistoricalMetrics(
    metricType: string,
    startTime: Date,
    endTime: Date,
    resolution = '1m'
  ): Promise<MetricData[]> {
    const baseUrl = this.config.endpoint?.replace('ws://', 'http://').replace('wss://', 'https://');
    const url = `${baseUrl}/api/historical/${metricType}?start=${startTime.toISOString()}&end=${endTime.toISOString()}&resolution=${resolution}`;

    const headers: HeadersInit = {
      'Content-Type': 'application/json'
    };

    if (this.config.authToken) {
      headers.Authorization = `Bearer ${this.config.authToken}`;
    }

    try {
      const response = await fetch(url, { headers });

      if (!response.ok) {
        throw new Error(`Historical data fetch failed: ${response.statusText}`);
      }

      const data = await response.json();
      return data.metrics || [];
    } catch (error) {
      console.error('Error fetching historical data:', error);
      throw error;
    }
  }

  // Private methods
  private buildWebSocketUrl(): string {
    if (!this.config.endpoint) {
      throw new Error('WebSocket endpoint not configured');
    }

    const url = new URL(this.config.endpoint);

    if (this.config.authToken) {
      url.searchParams.set('token', this.config.authToken);
    }

    return url.toString();
  }

  private subscribeToTopics(): void {
    if (!this.config.topics || !this.ws) return;

    const subscribeMessage = {
      type: 'subscribe',
      topics: this.config.topics,
      timestamp: new Date().toISOString()
    };

    this.ws.send(JSON.stringify(subscribeMessage));
  }

  private handleMessage(data: string): void {
    try {
      const message: WebSocketMessage = JSON.parse(data);

      if (!this.connected) {
        // Buffer messages if not properly connected yet
        this.bufferMessage(message);
        return;
      }

      this.processMessage(message);
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
      this.notifyErrorSubscribers(new Error('Invalid message format'));
    }
  }

  private processMessage(message: WebSocketMessage): void {
    switch (message.type) {
      case 'metrics':
        this.handleQualityMessage(message.data);
        break;
      case 'system':
        this.handleSystemMessage(message.data);
        break;
      case 'workflow':
        this.handleWorkflowMessage(message.data);
        break;
      case 'event':
        this.handleEventMessage(message.data);
        break;
      default:
        console.warn('Unknown message type:', message.type);
    }
  }

  private handleQualityMessage(data: QualityMessage): void {
    this.subscribers.metrics.forEach(callback => {
      try {
        callback(data.metrics);
      } catch (error) {
        this.notifyErrorSubscribers(error as Error);
      }
    });

    // Handle events if present
    if (data.events) {
      data.events.forEach(event => this.handleEventMessage(event));
    }
  }

  private handleSystemMessage(data: SystemMessage): void {
    this.subscribers.systemMetrics.forEach(callback => {
      try {
        callback(data.metrics);
      } catch (error) {
        this.notifyErrorSubscribers(error as Error);
      }
    });

    // Handle alerts if present
    if (data.alerts) {
      data.alerts.forEach(alert => this.handleEventMessage(alert));
    }
  }

  private handleWorkflowMessage(data: WorkflowMessage): void {
    this.subscribers.workflowMetrics.forEach(callback => {
      try {
        callback(data.nodeMetrics);
      } catch (error) {
        this.notifyErrorSubscribers(error as Error);
      }
    });

    // Also update system metrics
    this.subscribers.systemMetrics.forEach(callback => {
      try {
        callback(data.systemMetrics);
      } catch (error) {
        this.notifyErrorSubscribers(error as Error);
      }
    });
  }

  private handleEventMessage(event: LiveEvent): void {
    this.subscribers.events.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        this.notifyErrorSubscribers(error as Error);
      }
    });
  }

  private bufferMessage(message: WebSocketMessage): void {
    if (this.messageBuffer.length >= (this.config.bufferSize || 100)) {
      this.messageBuffer.shift(); // Remove oldest message
    }
    this.messageBuffer.push(message);
  }

  private processBufferedMessages(): void {
    const bufferedMessages = [...this.messageBuffer];
    this.messageBuffer = [];

    bufferedMessages.forEach(message => {
      this.processMessage(message);
    });
  }

  private attemptReconnect(): void {
    const maxRetries = 5;
    const baseDelay = this.config.reconnectInterval || 5000;

    if (this.reconnectAttempts >= maxRetries) {
      console.error('Max reconnection attempts reached');
      this.notifyErrorSubscribers(new Error('Connection failed after maximum retries'));
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(baseDelay * Math.pow(2, this.reconnectAttempts - 1), 30000); // Exponential backoff, max 30s

    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${maxRetries})`);

    this.reconnectTimer = setTimeout(() => {
      this.connect().catch(error => {
        console.error('Reconnection failed:', error);
        this.attemptReconnect(); // Try again
      });
    }, delay);
  }

  private notifyConnectionChange(connected: boolean): void {
    this.subscribers.connectionChange.forEach(callback => {
      try {
        callback(connected);
      } catch (error) {
        console.error('Error in connection change callback:', error);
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