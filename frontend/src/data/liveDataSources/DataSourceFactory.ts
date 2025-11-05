/**
 * Data Source Factory
 *
 * Creates appropriate data source instances based on configuration.
 * Supports seamless switching between mock, WebSocket, and other data sources.
 */

import { LiveDataSource, DataSourceConfig, LiveDataConfig } from '../types/liveDataSources';
import { MockLiveDataSource } from './MockLiveDataSource';
import { WebSocketLiveDataSource } from './WebSocketLiveDataSource';

export class DataSourceFactory {
  private static instance: DataSourceFactory;
  private currentDataSource: LiveDataSource | null = null;
  private config: LiveDataConfig | null = null;

  private constructor() {}

  static getInstance(): DataSourceFactory {
    if (!DataSourceFactory.instance) {
      DataSourceFactory.instance = new DataSourceFactory();
    }
    return DataSourceFactory.instance;
  }

  async createDataSource(config: LiveDataConfig): Promise<LiveDataSource> {
    this.config = config;

    // Disconnect existing source if any
    if (this.currentDataSource) {
      await this.currentDataSource.disconnect();
    }

    switch (config.dataSource.type) {
      case 'mock':
        this.currentDataSource = new MockLiveDataSource(config.mockConfig);
        break;

      case 'websocket':
        this.currentDataSource = new WebSocketLiveDataSource(config.dataSource);
        break;

      case 'kafka':
        // Future implementation for Kafka consumer
        throw new Error('Kafka data source not yet implemented');

      case 'sse':
        // Future implementation for Server-Sent Events
        throw new Error('SSE data source not yet implemented');

      case 'grpc':
        // Future implementation for gRPC streams
        throw new Error('gRPC data source not yet implemented');

      default:
        throw new Error(`Unknown data source type: ${config.dataSource.type}`);
    }

    return this.currentDataSource;
  }

  getCurrentDataSource(): LiveDataSource | null {
    return this.currentDataSource;
  }

  async switchDataSource(newType: DataSourceConfig['type']): Promise<LiveDataSource> {
    if (!this.config) {
      throw new Error('No configuration available for data source switching');
    }

    const newConfig: LiveDataConfig = {
      ...this.config,
      dataSource: {
        ...this.config.dataSource,
        type: newType
      }
    };

    return this.createDataSource(newConfig);
  }

  async cleanup(): Promise<void> {
    if (this.currentDataSource) {
      await this.currentDataSource.disconnect();
      this.currentDataSource = null;
    }
  }
}