import React, { useState } from 'react';
import {
  Sparkles,
  FileText,
  Workflow,
  Users,
  Target,
  Eye,
  Edit,
  BarChart3,
  MessageSquare,
  Brain,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Activity,
  Zap,
  Network,
  Shield,
  Factory,
  Cpu,
  Database,
  Settings,
  MonitorSpeaker,
  Radar,
  Calendar,
  Music,
  GitBranch,
  FolderOpen
} from 'lucide-react';

import { Button } from '../ui/buttons/Button';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
  description?: string;
  category: 'enhanced' | 'learning' | 'intelligence' | 'collaboration' | 'advanced-visualizations' | 'prior-projects' | 'quality-center' | 'agents' | 'amazing';
}

interface SidebarNavigationProps {
  currentView: string;
  onNavigate: (viewId: string) => void;
  className?: string;
}

const navItems: NavItem[] = [
  // LIVE OPERATIONS - MAIN COMMAND CENTER
  {
    id: 'live-operations',
    label: 'Live Operations',
    icon: <Radar className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Real-time mission control with agent performance, pipeline flow, and live events',
  },
  {
    id: 'data-driven-command',
    label: 'Quality Timeline Studio',
    icon: <TrendingUp className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Professional quality analysis with rich event visualization, heatmap navigation, and temporal insights',
  },
  {
    id: 'quality-system-builder',
    label: 'Quality System Builder',
    icon: <Shield className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Complete project-centric quality management from guidelines to deployment',
  },

  // AGENTS - DEDICATED SECTION
  {
    id: 'quality-automation-agents',
    label: 'Quality Agents',
    icon: <Cpu className="w-5 h-5" />,
    category: 'agents',
    description: 'Advanced AI agents for accuracy monitoring and quality validation',
  },
  {
    id: 'agent-library',
    label: 'AI Agents',
    icon: <Database className="w-5 h-5" />,
    category: 'agents',
    description: 'Enhanced AI agent performance monitoring with human-centered descriptions and download metrics',
  },

  // AMAZING COMPONENTS FROM FRONTEND-MAIN-NEW
  {
    id: 'guideline-intelligence-center',
    label: 'Guideline Intelligence Center',
    icon: <Brain className="w-5 h-5" />,
    category: 'amazing',
    description: 'Transform guidelines into intelligent quality workflows with comprehensive analytics',
  },
  {
    id: 'workflow-architecture',
    label: 'Workflow Architecture',
    icon: <Factory className="w-5 h-5" />,
    category: 'amazing',
    description: 'Explore processing pipeline vs quality management system architecture',
  },

  // NEW COMPONENTS ADDED FOR SARAH'S WORKFLOW
  {
    id: 'client-portal',
    label: 'Client Portal',
    icon: <Eye className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Unified client portal with dashboard and comprehensive reports',
    badge: 'UPDATED'
  },
  // Updated navigation items for amazing components
  {
    id: 'workflow-builder',
    label: 'Advanced Workflow Builder',
    icon: <Workflow className="w-5 h-5" />,
    category: 'amazing',
    description: 'Visual workflow builder with magnetic snap, test mode, and spring animations',
  },

  // PRIOR PROJECTS SECTION
  {
    id: 'prior-projects',
    label: 'Prior Projects',
    icon: <FolderOpen className="w-5 h-5" />,
    category: 'prior-projects',
    description: 'Browse and test different client projects with enhanced data separation',
  }
];

const categoryLabels = {
  'quality-center': 'Quality Intelligence',
  'agents': 'Agents',
  amazing: 'Power Tools',
  'prior-projects': 'Prior Projects'
};

const categoryColors = {
  'quality-center': 'text-purple-700',
  'agents': 'text-blue-600',
  amazing: 'text-gray-600',
  'prior-projects': 'text-purple-600'
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'quality-center':
      return <Sparkles className="w-3 h-3" />;
    case 'agents':
      return <Brain className="w-3 h-3" />;
    case 'amazing':
      return <Zap className="w-3 h-3" />;
    case 'prior-projects':
      return <FolderOpen className="w-3 h-3" />;
    default:
      return null;
  }
};

export const SidebarNavigation: React.FC<SidebarNavigationProps> = ({
  currentView,
  onNavigate,
  className = ''
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const groupedItems = navItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, NavItem[]>);

  return (
    <div className={`bg-white border-r border-gray-200 h-full flex flex-col ${isCollapsed ? 'w-16' : 'w-[280px]'} transition-all duration-300 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Zap className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Lumina</h2>
                <p className="text-xs text-gray-500">Illuminating Quality Insights</p>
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
        {Object.entries(groupedItems).map(([category, items]) => (
          <div key={category} className="mb-6">
            {!isCollapsed && (
              <div className="px-4 mb-2">
                <h3 className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-2 ${categoryColors[category as keyof typeof categoryColors]}`}>
                  {getCategoryIcon(category)}
                  {categoryLabels[category as keyof typeof categoryLabels]}
                </h3>
              </div>
            )}
            <div className="space-y-1">
              {items.map((item) => {
                const isActive = currentView === item.id;
                return (
                  <Button
                    key={item.id}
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
                    <div className={`flex-shrink-0 ${isActive ? 'text-purple-600' : 'text-gray-400 group-hover:text-gray-600'}`}>
                      {item.icon}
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
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 p-4">
        {!isCollapsed ? (
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Activity className="h-4 w-4" />
              <span>System Status</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-gray-600">Learning: Active</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-gray-600">AI: Operational</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-gray-600">Patterns: 12 Active</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <span className="text-gray-600">Feedback: Live</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          </div>
        )}
      </div>
    </div>
  );
};