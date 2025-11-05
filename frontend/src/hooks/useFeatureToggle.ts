import { useState, useEffect, useCallback } from 'react'

export interface FeatureFlags {
  liveMetrics: boolean
  systemMonitoring: boolean
  workflowVisualization: boolean
  alertSystem: boolean
  dataVisualization: boolean
  interactiveElements: boolean
}

const DEFAULT_FEATURES: FeatureFlags = {
  liveMetrics: true,
  systemMonitoring: true,
  workflowVisualization: true,
  alertSystem: true,
  dataVisualization: true,
  interactiveElements: true
}

const STORAGE_KEY = 'agenticquality-feature-flags'

export function useFeatureToggle() {
  const [features, setFeatures] = useState<FeatureFlags>(() => {
    // Load from localStorage on initialization
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        return stored ? { ...DEFAULT_FEATURES, ...JSON.parse(stored) } : DEFAULT_FEATURES
      } catch (error) {
        console.warn('Failed to load feature flags from localStorage:', error)
        return DEFAULT_FEATURES
      }
    }
    return DEFAULT_FEATURES
  })

  // Save to localStorage whenever features change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(features))
      } catch (error) {
        console.warn('Failed to save feature flags to localStorage:', error)
      }
    }
  }, [features])

  // Toggle a specific feature
  const toggleFeature = useCallback((featureKey: keyof FeatureFlags) => {
    setFeatures(prev => ({
      ...prev,
      [featureKey]: !prev[featureKey]
    }))
  }, [])

  // Enable a specific feature
  const enableFeature = useCallback((featureKey: keyof FeatureFlags) => {
    setFeatures(prev => ({
      ...prev,
      [featureKey]: true
    }))
  }, [])

  // Disable a specific feature
  const disableFeature = useCallback((featureKey: keyof FeatureFlags) => {
    setFeatures(prev => ({
      ...prev,
      [featureKey]: false
    }))
  }, [])

  // Apply a preset configuration
  const applyPreset = useCallback((preset: Partial<FeatureFlags>) => {
    setFeatures(prev => ({
      ...prev,
      ...preset
    }))
  }, [])

  // Reset to default configuration
  const resetToDefault = useCallback(() => {
    setFeatures(DEFAULT_FEATURES)
  }, [])

  // Enable all features
  const enableAll = useCallback(() => {
    setFeatures(Object.keys(DEFAULT_FEATURES).reduce((acc, key) => ({
      ...acc,
      [key]: true
    }), {} as FeatureFlags))
  }, [])

  // Disable all features
  const disableAll = useCallback(() => {
    setFeatures(Object.keys(DEFAULT_FEATURES).reduce((acc, key) => ({
      ...acc,
      [key]: false
    }), {} as FeatureFlags))
  }, [])

  // Get feature status
  const isFeatureEnabled = useCallback((featureKey: keyof FeatureFlags): boolean => {
    return features[featureKey]
  }, [features])

  // Get count of enabled features
  const enabledCount = Object.values(features).filter(Boolean).length
  const totalCount = Object.keys(features).length

  // Get dramatic effect features (for special animations)
  const getDramaticFeatures = useCallback(() => {
    return Object.entries(features)
      .filter(([_, enabled]) => enabled)
      .map(([key, _]) => key as keyof FeatureFlags)
  }, [features])

  // Check if this is a "minimal" configuration
  const isMinimalMode = enabledCount <= 2

  // Check if this is a "full" configuration
  const isFullMode = enabledCount === totalCount

  // Export the current configuration as JSON (for backup/sharing)
  const exportConfiguration = useCallback(() => {
    return JSON.stringify(features, null, 2)
  }, [features])

  // Import a configuration from JSON
  const importConfiguration = useCallback((configJson: string) => {
    try {
      const config = JSON.parse(configJson)
      // Validate that all required keys exist
      const validKeys = Object.keys(DEFAULT_FEATURES)
      const hasAllKeys = validKeys.every(key => key in config)

      if (hasAllKeys) {
        setFeatures(config)
        return true
      } else {
        console.warn('Invalid configuration: missing required keys')
        return false
      }
    } catch (error) {
      console.warn('Failed to import configuration:', error)
      return false
    }
  }, [])

  return {
    // State
    features,
    enabledCount,
    totalCount,
    isMinimalMode,
    isFullMode,

    // Single feature operations
    toggleFeature,
    enableFeature,
    disableFeature,
    isFeatureEnabled,

    // Bulk operations
    applyPreset,
    resetToDefault,
    enableAll,
    disableAll,

    // Utility functions
    getDramaticFeatures,
    exportConfiguration,
    importConfiguration
  }
}