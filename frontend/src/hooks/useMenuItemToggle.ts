import { useState, useEffect, useCallback } from 'react'

export interface MenuItemVisibility {
  'live-operations': boolean
  'data-driven-command': boolean
  'quality-system-builder': boolean
  'quality-automation-agents': boolean
  'agent-library': boolean
  'intelligence-systems-showcase': boolean
  'guideline-intelligence-center': boolean
  'smart-progressive-interface': boolean
  'workflow-architecture': boolean
  'client-portal': boolean
  'workflow-builder': boolean
  'prior-projects': boolean
}

const DEFAULT_VISIBILITY: MenuItemVisibility = {
  'live-operations': true,
  'data-driven-command': true,
  'quality-system-builder': true,
  'quality-automation-agents': true,
  'agent-library': true,
  'intelligence-systems-showcase': true,
  'guideline-intelligence-center': true,
  'smart-progressive-interface': true,
  'workflow-architecture': true,
  'client-portal': true,
  'workflow-builder': true,
  'prior-projects': true
}

const STORAGE_KEY = 'agenticquality-menu-visibility'

export function useMenuItemToggle() {
  const [visibility, setVisibility] = useState<MenuItemVisibility>(() => {
    // Load from localStorage on initialization
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        return stored ? { ...DEFAULT_VISIBILITY, ...JSON.parse(stored) } : DEFAULT_VISIBILITY
      } catch (error) {
        console.warn('Failed to load menu visibility from localStorage:', error)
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
        console.warn('Failed to save menu visibility to localStorage:', error)
      }
    }
  }, [visibility])

  // Toggle a specific menu item
  const toggleMenuItem = useCallback((itemId: keyof MenuItemVisibility) => {
    console.log(`🎭 HOOK: Toggling ${itemId}`);
    setVisibility(prev => {
      const newVisibility = {
        ...prev,
        [itemId]: !prev[itemId]
      };
      console.log(`🎭 HOOK: New visibility state:`, newVisibility);
      return newVisibility;
    });
  }, [])

  // Show a specific menu item
  const showMenuItem = useCallback((itemId: keyof MenuItemVisibility) => {
    setVisibility(prev => ({
      ...prev,
      [itemId]: true
    }))
  }, [])

  // Hide a specific menu item
  const hideMenuItem = useCallback((itemId: keyof MenuItemVisibility) => {
    setVisibility(prev => ({
      ...prev,
      [itemId]: false
    }))
  }, [])

  // Apply a preset configuration
  const applyPreset = useCallback((preset: Partial<MenuItemVisibility>) => {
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
    }), {} as MenuItemVisibility))
  }, [])

  // Hide all menu items
  const hideAll = useCallback(() => {
    setVisibility(Object.keys(DEFAULT_VISIBILITY).reduce((acc, key) => ({
      ...acc,
      [key]: false
    }), {} as MenuItemVisibility))
  }, [])

  // Check if a menu item is visible
  const isMenuItemVisible = useCallback((itemId: keyof MenuItemVisibility): boolean => {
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