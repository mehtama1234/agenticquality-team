/**
 * Universal Sidebar Navigation Component
 * =====================================
 *
 * Data-driven navigation component that works with any configuration.
 * This is the exact same UI/UX as SecuritySidebarNavigation but completely
 * data-independent - it consumes JSON configuration.
 */

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Activity,
  Heart,
  Brain,
  Target,
  Monitor,
  Stethoscope,
  BarChart3,
  Bot,
  Shield
} from 'lucide-react';
import { Button } from '../ui/Button';

interface UniversalSidebarNavigationProps {
  config: any; // JSON config object
  currentView: string;
  onNavigate: (viewId: string) => void;
  className?: string;
  visibilityOverrides?: Record<string, boolean>;
}

// Icon mapper - converts string names to React components
const iconMap: Record<string, React.ReactNode> = {
  Heart: <Heart className="w-5 h-5" />,
  Brain: <Brain className="w-5 h-5" />,
  Target: <Target className="w-5 h-5" />,
  Monitor: <Monitor className="w-5 h-5" />,
  Stethoscope: <Stethoscope className="w-5 h-5" />,
  BarChart3: <BarChart3 className="w-5 h-5" />,
  Bot: <Bot className="w-5 h-5" />,
  Activity: <Activity className="w-5 h-5" />,
  Shield: <Shield className="w-5 h-5" />
};

// Color mapper - converts color names to Tailwind classes (avoiding template literals)
const getStatusColorClass = (color: string): string => {
  switch (color) {
    case 'green': return 'bg-green-500';
    case 'blue': return 'bg-blue-500';
    case 'purple': return 'bg-purple-500';
    case 'orange': return 'bg-orange-500';
    case 'red': return 'bg-red-500';
    case 'yellow': return 'bg-yellow-500';
    default: return 'bg-gray-500';
  }
};

export const UniversalSidebarNavigation: React.FC<UniversalSidebarNavigationProps> = ({
  config,
  currentView,
  onNavigate,
  className = '',
  visibilityOverrides = {}
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [renderKey, setRenderKey] = useState(0);

  // Filter navigation items based on visibility overrides (for demo control)
  const visibleNavItems = React.useMemo(() => {
    return config.navigation.items.filter((item: any) => {
      return visibilityOverrides[item.id] ?? true;
    });
  }, [config.navigation.items, visibilityOverrides]);

  // Group items by category
  const groupedItems = React.useMemo(() => {
    return visibleNavItems.reduce((acc: any, item: any) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    }, {});
  }, [visibleNavItems]);

  // Get category configuration
  const getCategoryConfig = (categoryId: string) => {
    return config.navigation.categories.find((cat: any) => cat.id === categoryId);
  };

  return (
    <div
      className={`bg-white border-r border-gray-200 h-full flex flex-col ${
        isCollapsed ? 'w-16' : 'w-[300px]'
      } transition-all duration-300 ${className}`}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Shield className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {config.branding.title}
                </h2>
                <p className="text-xs text-gray-500">
                  {config.branding.subtitle}
                </p>
              </div>
            </div>
          )}
          <Button
            onClick={() => setIsCollapsed(!isCollapsed)}
            variant="ghost"
            size="icon"
            className="h-8 w-8"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4 text-gray-600" />
            ) : (
              <ChevronLeft className="h-4 w-4 text-gray-600" />
            )}
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4">
        {Object.entries(groupedItems)
          .filter(([categoryId, items]) => {
            // Only show categories that have visible items and exist in config
            return items.length > 0 && getCategoryConfig(categoryId);
          })
          .map(([categoryId, items]) => {
            const categoryConfig = getCategoryConfig(categoryId);
            if (!categoryConfig) return null;

            return (
              <div key={categoryId} className="mb-6">
                {!isCollapsed && (
                  <div className="px-4 mb-2">
                    <h3 className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-2 ${categoryConfig.color}`}>
                      {iconMap[categoryConfig.icon] || iconMap.Heart}
                      {categoryConfig.label}
                    </h3>
                  </div>
                )}
                <div className="space-y-1">
                  {items.map((item) => {
                    const isActive = currentView === item.id;
                    return (
                      <Button
                        key={`${item.id}-${renderKey}`}
                        data-testid={`nav-${item.id}`}
                        onClick={() => onNavigate(item.id)}
                        variant={isActive ? "outline" : "ghost"}
                        className={`w-full flex items-center px-3 py-2 mx-2 rounded-lg text-left transition-all duration-200 group justify-start h-auto ${
                          isActive
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                        title={isCollapsed ? item.label : undefined}
                      >
                        <div className={`flex-shrink-0 ${
                          isActive
                            ? 'text-purple-600'
                            : 'text-gray-400 group-hover:text-gray-600'
                        }`}>
                          {iconMap[item.icon] || iconMap.Heart}
                        </div>

                        {!isCollapsed && (
                          <div className="ml-3 flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium truncate">
                                {item.label}
                              </span>
                              {item.badge && (
                                <span className={`ml-2 px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0 ${
                                  isActive
                                    ? 'bg-purple-100 text-purple-700'
                                    : 'bg-gray-100 text-gray-600'
                                }`}>
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            {item.description && (
                              <p className="text-xs text-gray-500 mt-0.5 truncate">
                                {item.description}
                              </p>
                            )}
                          </div>
                        )}
                      </Button>
                    );
                  })}
                </div>
              </div>
            );
          })}
      </div>

      {/* Footer - Status Indicators */}
      <div className="border-t border-gray-200 p-4">
        {!isCollapsed ? (
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Activity className="h-4 w-4" />
              <span>System Status</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {config.statusIndicators.map((indicator, index) => (
                <div key={index} className="flex items-center space-x-1">
                  <div className={`w-2 h-2 ${getStatusColorClass(indicator.color)} rounded-full`}></div>
                  <span className="text-gray-600">{indicator.label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
          </div>
        )}
      </div>
    </div>
  );
};