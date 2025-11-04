import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Settings,
  Shield,
  Video,
  BarChart3,
  Target,
  AlertTriangle,
  Users,
  Bot,
  Brain,
  Activity,
  Eye,
  TrendingUp,
  Bell,
  Monitor,
  FileSearch,
  Radar,
  Camera,
  Server,
  Bug,
  X
} from 'lucide-react'
import { useSecurityMenuToggle } from '../../hooks/useSecurityMenuToggle'

interface SecurityMenuControlsProps {
  className?: string
}

const securityMenuItems = [
  // Core Security
  { id: 'showcase', name: 'Demo Showcase', icon: Video, category: 'Core Security' },
  { id: 'dashboard', name: 'Live Dashboard', icon: BarChart3, category: 'Core Security' },
  { id: 'threat-detection', name: 'Threat Detection', icon: Radar, category: 'Core Security' },
  { id: 'live-monitoring', name: 'Live Monitoring', icon: Monitor, category: 'Core Security' },

  // Quality Intelligence
  { id: 'quality', name: 'Quality Analysis', icon: Target, category: 'Quality Intelligence' },
  { id: 'quality-agents', name: 'Quality Agents', icon: Bot, category: 'Quality Intelligence' },
  { id: 'quality-analytics', name: 'Quality Analytics', icon: Brain, category: 'Quality Intelligence' },
  { id: 'quality-builder', name: 'Quality Builder', icon: Settings, category: 'Quality Intelligence' },

  // Monitoring & Compliance
  { id: 'risk', name: 'Risk & Compliance', icon: AlertTriangle, category: 'Monitoring & Compliance' },
  { id: 'alert-management', name: 'Alert Management', icon: Bell, category: 'Monitoring & Compliance' },
  { id: 'incident-response', name: 'Incident Response', icon: Shield, category: 'Monitoring & Compliance' },
  { id: 'compliance-tracking', name: 'Compliance Tracking', icon: FileSearch, category: 'Monitoring & Compliance' },

  // Advanced Tools
  { id: 'human-agents', name: 'Human Agents', icon: Users, category: 'Advanced Tools' },
  { id: 'video-processing', name: 'Video Processing', icon: Camera, category: 'Advanced Tools' },
  { id: 'security-analytics', name: 'Security Analytics', icon: TrendingUp, category: 'Advanced Tools' },
  { id: 'security-video-quality-agents', name: 'Security Video Quality Agents', icon: Bot, category: 'Advanced Tools' },
  { id: 'security-workflow-operations', name: 'Security Workflow Operations', icon: Activity, category: 'Advanced Tools' },
  { id: 'security-timeline-studio', name: 'Security Timeline Studio', icon: BarChart3, category: 'Advanced Tools' },
  { id: 'security-stakeholder-review', name: 'Security Stakeholder Review', icon: Users, category: 'Advanced Tools' },
  { id: 'security-workflow-builder', name: 'Security Workflow Builder', icon: Activity, category: 'Advanced Tools' },
  { id: 'security-progressive-interface', name: 'Security Progressive Interface', icon: TrendingUp, category: 'Advanced Tools' },

  // System Management
  { id: 'system-health', name: 'System Health', icon: Activity, category: 'System Management' }
] as const

export function SecurityMenuControls({ className = '' }: SecurityMenuControlsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showDevTools, setShowDevTools] = useState(false)
  const {
    visibility,
    toggleMenuItem,
    showAll,
    hideAll,
    visibleCount,
    totalCount
  } = useSecurityMenuToggle()

  // Handle DevTools toggle
  const handleDevToolsToggle = () => {
    const newState = !showDevTools
    setShowDevTools(newState)

    // Dispatch event to control DevTools visibility
    const event = new CustomEvent('toggle-devtools', {
      detail: { show: newState }
    })
    window.dispatchEvent(event)
  }

  // Group items by category
  const groupedItems = securityMenuItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = []
    }
    acc[item.category].push(item)
    return acc
  }, {} as Record<string, typeof securityMenuItems[number][]>)

  return (
    <div className={`fixed bottom-4 right-20 z-50 ${className}`}>
      {/* Compact trigger button with security theme */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title="Security Menu Controls"
      >
        <Settings size={20} />
      </motion.button>

      {/* Enhanced popup for individual menu item controls */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/10 backdrop-blur-sm -z-10"
              onClick={() => setIsOpen(false)}
            />

            {/* Compact panel with security styling */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="absolute bottom-16 right-0 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 max-h-[80vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Shield size={16} className="text-purple-600" />
                  <span className="font-medium text-gray-900">Security Menu Controls</span>
                </div>
                <span className="text-xs text-gray-500">
                  {visibleCount}/{totalCount}
                </span>
              </div>

              {/* Quick actions */}
              <div className="mb-4">
                <div className="text-xs font-medium text-purple-700 mb-2">Quick Actions</div>
                <div className="flex space-x-1">
                  <button
                    onClick={showAll}
                    className="flex-1 px-2 py-1.5 bg-purple-50 text-purple-700 rounded text-xs font-medium hover:bg-purple-100 transition-colors border border-purple-200"
                  >
                    Show All
                  </button>
                  <button
                    onClick={hideAll}
                    className="flex-1 px-2 py-1.5 bg-gray-50 text-gray-700 rounded text-xs font-medium hover:bg-gray-100 transition-colors border border-gray-200"
                  >
                    Hide All
                  </button>
                </div>
              </div>

              {/* Individual menu item toggles by category */}
              <div className="space-y-4">
                {Object.entries(groupedItems).map(([category, items]) => (
                  <div key={category}>
                    <div className="text-xs font-medium text-purple-700 mb-2 flex items-center justify-between">
                      <span>{category}</span>
                      <span className="text-xs text-purple-500 bg-purple-50 px-1.5 py-0.5 rounded-full">
                        {items.filter(item => visibility[item.id as keyof typeof visibility]).length}/{items.length}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {items.map((item) => {
                        const IconComponent = item.icon
                        const isVisible = visibility[item.id as keyof typeof visibility]

                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              console.log('🛡️ SecurityMenuControls: Toggling', item.id, 'from', isVisible, 'to', !isVisible);
                              toggleMenuItem(item.id as keyof typeof visibility);
                            }}
                            className={`w-full flex items-center justify-between p-2 rounded border transition-all duration-200 group hover:shadow-sm ${
                              isVisible
                                ? 'bg-purple-50 border-purple-200 text-purple-700'
                                : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <IconComponent
                                size={14}
                                className={isVisible ? 'text-purple-600' : 'text-gray-400 group-hover:text-gray-600'}
                              />
                              <span className="text-xs font-medium text-left">
                                {item.name}
                              </span>
                            </div>
                            <div className={`w-8 h-4 rounded-full transition-all relative ${
                              isVisible
                                ? 'bg-purple-500'
                                : 'bg-gray-300 group-hover:bg-gray-400'
                            }`}>
                              <div className={`w-3 h-3 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm ${
                                isVisible ? 'translate-x-4' : 'translate-x-0.5'
                              }`} />
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* DevTools Toggle (Development only) */}
              {process.env.NODE_ENV === 'development' && (
                <div className="mt-4 pt-3 border-t border-gray-200">
                  <div className="text-xs font-medium text-purple-700 mb-2">Development</div>
                  <button
                    onClick={handleDevToolsToggle}
                    className={`w-full flex items-center justify-between p-2 rounded border transition-all duration-200 hover:shadow-sm ${
                      showDevTools
                        ? 'bg-purple-50 border-purple-200 text-purple-700'
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Bug size={14} className={showDevTools ? 'text-purple-600' : 'text-gray-400'} />
                      <span className="text-xs font-medium">
                        Security DevTools
                      </span>
                    </div>
                    <div className={`w-8 h-4 rounded-full transition-all relative ${
                      showDevTools
                        ? 'bg-purple-500'
                        : 'bg-gray-300'
                    }`}>
                      <div className={`w-3 h-3 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm ${
                        showDevTools ? 'translate-x-4' : 'translate-x-0.5'
                      }`} />
                    </div>
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}