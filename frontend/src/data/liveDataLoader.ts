/**
 * Live Data Configuration Loader
 *
 * Provides async loading functionality for live data configuration from JSON files.
 */

import { LiveDataConfig } from './types/liveDataSources';

/**
 * Load live data configuration from JSON file
 */
export const loadLiveDataConfig = async (): Promise<LiveDataConfig> => {
  try {
    const response = await fetch('/data/live-data-config.json');
    if (!response.ok) {
      throw new Error(`Failed to load live data config: ${response.statusText}`);
    }

    const config = await response.json();

    // Process environment variables in config
    if (config.dataSource?.authToken) {
      config.dataSource.authToken = processEnvVar(config.dataSource.authToken);
    }

    return config;
  } catch (error) {
    console.error('Error loading live data config:', error);
    throw error;
  }
};

/**
 * Process environment variable placeholders in config values
 */
function processEnvVar(value: string): string {
  if (typeof value !== 'string') return value;

  // Replace ${VAR_NAME} with actual environment variable or empty string
  return value.replace(/\$\{([^}]+)\}/g, (match, varName) => {
    // In Vite, environment variables are accessed via import.meta.env
    // They must be prefixed with VITE_ to be exposed to the client
    const envKey = `VITE_${varName}`;
    return (import.meta.env && import.meta.env[envKey]) || '';
  });
}

/**
 * Get default live data configuration
 */
export const getDefaultLiveDataConfig = (): LiveDataConfig => {
  return {
    dataSource: {
      type: 'mock',
      reconnectInterval: 5000,
      bufferSize: 100,
      compressionEnabled: false
    },
    mockConfig: {
      updateInterval: 2000,
      volatility: 0.1,
      trends: {
        enabled: true,
        cycleDuration: 300000
      },
      metrics: {
        throughput: { min: 400, max: 600, baseline: 480, volatility: 10 },
        queueDepth: { min: 0, max: 50, baseline: 15, volatility: 3 },
        avgProcessingTime: { min: 1.0, max: 5.0, baseline: 2.5, volatility: 0.2 },
        successRate: { min: 95.0, max: 100.0, baseline: 98.5, volatility: 0.5 },
        errorRate: { min: 0.0, max: 5.0, baseline: 1.5, volatility: 0.25 },
        confidence: { min: 90.0, max: 100.0, baseline: 95.0, volatility: 1.0 },
        systemLoad: { min: 50, max: 90, baseline: 70, volatility: 5 },
        networkLatency: { min: 20, max: 100, baseline: 45, volatility: 5 },
        memoryUsage: { min: 60, max: 95, baseline: 75, volatility: 3 },
        cpuUsage: { min: 40, max: 85, baseline: 65, volatility: 4 }
      }
    },
    realTimeConfig: {
      reconnectInterval: 5000,
      bufferSize: 100,
      compressionEnabled: true,
      maxRetries: 5
    },
    eventTemplates: []
  };
};