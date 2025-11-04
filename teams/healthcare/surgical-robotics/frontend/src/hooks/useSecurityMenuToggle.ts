import { useState, useEffect, useCallback } from 'react'

export interface SecurityMenuItemVisibility {
  'showcase': boolean
  'dashboard': boolean
  'quality': boolean
  'risk': boolean
  'human-agents': boolean
  'quality-agents': boolean
  'quality-analytics': boolean
  'quality-builder': boolean
  'live-monitoring': boolean
  'threat-detection': boolean
  'compliance-tracking': boolean
  'incident-response': boolean
  'security-analytics': boolean
  'video-processing': boolean
  'alert-management': boolean
  'system-health': boolean
  'security-video-quality-agents': boolean
  'security-workflow-operations': boolean
  'security-timeline-studio': boolean
  'security-stakeholder-review': boolean
  'security-workflow-builder': boolean
  'security-progressive-interface': boolean
}

const DEFAULT_VISIBILITY: SecurityMenuItemVisibility = {
  'showcase': true,
  'dashboard': true,
  'quality': true,
  'risk': true,
  'human-agents': true,
  'quality-agents': true,
  'quality-analytics': true,
  'quality-builder': true,
  'live-monitoring': true,
  'threat-detection': true,
  'compliance-tracking': true,
  'incident-response': true,
  'security-analytics': true,
  'video-processing': true,
  'alert-management': true,
  'system-health': true,
  'security-video-quality-agents': true,
  'security-workflow-operations': true,
  'security-timeline-studio': true,
  'security-stakeholder-review': true,
  'security-workflow-builder': true,
  'security-progressive-interface': true
}

const STORAGE_KEY = 'security-video-menu-visibility'

export function useSecurityMenuToggle() {
  const [visibility, setVisibility] = useState<SecurityMenuItemVisibility>(() => {
    // Load from localStorage on initialization
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        return stored ? { ...DEFAULT_VISIBILITY, ...JSON.parse(stored) } : DEFAULT_VISIBILITY
      } catch (error) {
        console.warn('Failed to load security menu visibility from localStorage:', error)
        return DEFAULT_VISIBILITY
      }
    }
    return DEFAULT_VISIBILITY
  })

  // Save to localStorage whenever visibility changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(visibility))
      } catch (error) {
        console.warn('Failed to save security menu visibility to localStorage:', error)
      }
    }
  }, [visibility])

  // Toggle a specific menu item
  const toggleMenuItem = useCallback((itemId: keyof SecurityMenuItemVisibility) => {
    console.log(`🛡️ SECURITY HOOK: Toggling ${itemId}`);
    setVisibility(prev => {
      const newVisibility = {
        ...prev,
        [itemId]: !prev[itemId]
      };
      console.log(`🛡️ SECURITY HOOK: New visibility state:`, newVisibility);
      return newVisibility;
    });
  }, [])

  // Show a specific menu item
  const showMenuItem = useCallback((itemId: keyof SecurityMenuItemVisibility) => {
    setVisibility(prev => ({
      ...prev,
      [itemId]: true
    }))
  }, [])

  // Hide a specific menu item
  const hideMenuItem = useCallback((itemId: keyof SecurityMenuItemVisibility) => {
    setVisibility(prev => ({
      ...prev,
      [itemId]: false
    }))
  }, [])

  // Apply a preset configuration
  const applyPreset = useCallback((preset: Partial<SecurityMenuItemVisibility>) => {
    setVisibility(prev => ({
      ...prev,
      ...preset
    }))
  }, [])

  // Reset to default visibility
  const resetToDefault = useCallback(() => {
    setVisibility(DEFAULT_VISIBILITY)
  }, [])

  // Show all menu items
  const showAll = useCallback(() => {
    setVisibility(Object.keys(DEFAULT_VISIBILITY).reduce((acc, key) => ({
      ...acc,
      [key]: true
    }), {} as SecurityMenuItemVisibility))
  }, [])

  // Hide all menu items
  const hideAll = useCallback(() => {
    setVisibility(Object.keys(DEFAULT_VISIBILITY).reduce((acc, key) => ({
      ...acc,
      [key]: false
    }), {} as SecurityMenuItemVisibility))
  }, [])

  // Check if a menu item is visible
  const isMenuItemVisible = useCallback((itemId: keyof SecurityMenuItemVisibility): boolean => {
    return visibility[itemId]
  }, [visibility])

  // Get count of visible menu items
  const visibleCount = Object.values(visibility).filter(Boolean).length
  const totalCount = Object.keys(visibility).length

  // Export the current configuration as JSON (for backup/sharing)
  const exportConfiguration = useCallback(() => {
    return JSON.stringify(visibility, null, 2)
  }, [visibility])

  // Import a configuration from JSON
  const importConfiguration = useCallback((configJson: string) => {
    try {
      const config = JSON.parse(configJson)
      // Validate that all required keys exist
      const validKeys = Object.keys(DEFAULT_VISIBILITY)
      const hasAllKeys = validKeys.every(key => key in config)

      if (hasAllKeys) {
        setVisibility(config)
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
    visibility,
    visibleCount,
    totalCount,

    // Single item operations
    toggleMenuItem,
    showMenuItem,
    hideMenuItem,
    isMenuItemVisible,

    // Bulk operations
    applyPreset,
    resetToDefault,
    showAll,
    hideAll,

    // Utility functions
    exportConfiguration,
    importConfiguration
  }
}