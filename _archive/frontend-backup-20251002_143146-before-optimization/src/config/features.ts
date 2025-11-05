/**
 * Feature Configuration
 * =====================
 *
 * Centralized feature flags and configuration for the migration from
 * static data to API calls. This allows for safe, gradual rollout.
 */

// Environment variable helpers
const getEnvBoolean = (key: string, defaultValue: boolean = false): boolean => {
  const value = import.meta.env[key];
  if (value === undefined) return defaultValue;
  return value.toLowerCase() === 'true';
};

const getEnvString = (key: string, defaultValue: string = ''): string => {
  return import.meta.env[key] || defaultValue;
};

// API Configuration
export const apiConfig = {
  baseUrl: getEnvString('REACT_APP_API_URL', 'http://localhost:8003'),
  timeout: 10000, // 10 seconds
  retryAttempts: 3,
  retryDelay: 1000, // 1 second
};

// Feature Flags for Migration
export const features = {
  // Core API Features
  useApiData: getEnvBoolean('REACT_APP_USE_API', false),
  fallbackToStatic: getEnvBoolean('REACT_APP_FALLBACK_TO_STATIC', true),
  enableApiCache: getEnvBoolean('REACT_APP_ENABLE_API_CACHE', true),

  // Debug and Development
  debug: getEnvBoolean('REACT_APP_DEBUG', false),
  showMigrationStatus: getEnvBoolean('REACT_APP_SHOW_MIGRATION_STATUS', false),

  // Migration Safety Features
  enableErrorBoundaries: true,
  enableLoadingStates: true,
  enableRetryMechanism: true,
  enableOfflineMode: false,
};

// Migration Status Tracking
export const migrationStatus = {
  phase: 'Phase 1: Preparation & Testing',
  componentsUsingApi: 0,
  totalComponents: 0,
  migrationProgress: 0,
};

// Helper functions
export const isApiEnabled = (): boolean => {
  return features.useApiData && !!apiConfig.baseUrl;
};

export const shouldFallbackToStatic = (): boolean => {
  return features.fallbackToStatic;
};

export const logMigrationEvent = (event: string, details?: any): void => {
  if (features.debug) {
    // console.log(`[MIGRATION] ${event}`, details);
  }
};

// Configuration validation
export const validateConfig = (): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (features.useApiData && !apiConfig.baseUrl) {
    errors.push('API URL is required when useApiData is enabled');
  }

  if (apiConfig.timeout < 1000) {
    errors.push('API timeout should be at least 1000ms');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

// Export for debugging
if (features.debug) {
  // console.log('[MIGRATION CONFIG]', {
  //   apiConfig,
  //   features,
  //   migrationStatus,
  //   validation: validateConfig(),
  // });
}
