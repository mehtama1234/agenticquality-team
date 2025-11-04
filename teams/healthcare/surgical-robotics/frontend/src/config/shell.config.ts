/**
 * Security Video Shell Configuration
 * ==================================
 *
 * Configures the universal shell for the security-video use case.
 * This replaces the hardcoded SecuritySidebarNavigation with configuration.
 */

import {
  Shield,
  Video,
  BarChart3,
  Target,
  AlertTriangle,
  Users,
  Bot,
  Brain,
  Settings,
  Activity,
  Eye,
  TrendingUp,
  Bell,
  Monitor,
  FileSearch,
  Radar,
  Camera,
  Network,
  Server,
  Cpu,
  GitBranch,
  Layers
} from 'lucide-react';

import { ShellConfig } from '@agentic-ai/shared-ui/shell';

export const securityVideoShellConfig: ShellConfig = {
  // Branding
  branding: {
    name: "Security Video AI Platform",
    subtitle: "Intelligent surveillance and quality management",
    icon: Shield,
    primaryColor: "#3b82f6"
  },

  // Navigation configuration
  navigation: {
    categories: [
      'core-security',
      'quality-intelligence',
      'monitoring',
      'advanced-tools',
      'system-management'
    ],
    items: [
      // CORE SECURITY FEATURES
      {
        id: 'showcase',
        label: 'Demo Showcase',
        icon: Video,
        category: 'core-security',
        description: 'Interactive demonstrations of security video capabilities and features',
        badge: 'DEMO'
      },
      {
        id: 'dashboard',
        label: 'Live Dashboard',
        icon: BarChart3,
        category: 'core-security',
        description: 'Real-time security monitoring with live video feeds and threat detection',
        badge: 'LIVE'
      },
      {
        id: 'threat-detection',
        label: 'Threat Detection',
        icon: Radar,
        category: 'core-security',
        description: 'AI-powered threat identification and real-time security event processing',
        badge: 'AI'
      },
      {
        id: 'live-monitoring',
        label: 'Live Monitoring',
        icon: Monitor,
        category: 'core-security',
        description: 'Continuous surveillance with multi-camera feeds and automated alerts',
        badge: 'REAL-TIME'
      },

      // QUALITY INTELLIGENCE
      {
        id: 'quality',
        label: 'Quality Analysis',
        icon: Target,
        category: 'quality-intelligence',
        description: 'Video quality assessment, annotation accuracy, and performance metrics',
        badge: 'QUALITY'
      },
      {
        id: 'quality-agents',
        label: 'Quality Agents',
        icon: Bot,
        category: 'quality-intelligence',
        description: 'AI agents for automated quality control and security validation',
        badge: 'AGENTS'
      },
      {
        id: 'quality-analytics',
        label: 'Quality Analytics',
        icon: Brain,
        category: 'quality-intelligence',
        description: 'Advanced analytics and intelligence for quality optimization',
        badge: 'ANALYTICS'
      },
      {
        id: 'quality-builder',
        label: 'Quality Builder',
        icon: Settings,
        category: 'quality-intelligence',
        description: 'Build and configure quality control systems and workflows',
        badge: 'BUILDER'
      },

      // MONITORING & COMPLIANCE
      {
        id: 'risk',
        label: 'Risk & Compliance',
        icon: AlertTriangle,
        category: 'monitoring',
        description: 'Risk assessment and regulatory compliance monitoring',
        badge: 'RISK'
      },
      {
        id: 'alert-management',
        label: 'Alert Management',
        icon: Bell,
        category: 'monitoring',
        description: 'Centralized alert processing, escalation workflows, and incident tracking'
      },
      {
        id: 'incident-response',
        label: 'Incident Response',
        icon: Shield,
        category: 'monitoring',
        description: 'Automated incident detection, response protocols, and forensic analysis'
      },
      {
        id: 'compliance-tracking',
        label: 'Compliance Tracking',
        icon: FileSearch,
        category: 'monitoring',
        description: 'Regulatory compliance monitoring, audit trails, and policy enforcement'
      },

      // ADVANCED TOOLS
      {
        id: 'video-processing',
        label: 'Video Processing',
        icon: Camera,
        category: 'advanced-tools',
        description: 'Advanced video analytics, computer vision processing, and stream management'
      },
      {
        id: 'security-analytics',
        label: 'Security Analytics',
        icon: TrendingUp,
        category: 'advanced-tools',
        description: 'Deep security insights, behavioral analytics, and predictive modeling'
      },
      {
        id: 'human-agents',
        label: 'Human Agents',
        icon: Users,
        category: 'advanced-tools',
        description: 'Human agent workflows, collaboration tools, and performance tracking'
      },

      // SYSTEM MANAGEMENT
      {
        id: 'system-health',
        label: 'System Health',
        icon: Activity,
        category: 'system-management',
        description: 'Infrastructure monitoring, performance metrics, and system diagnostics'
      },
      {
        id: 'security-video-quality-agents',
        label: 'Video Quality Agents',
        icon: Cpu,
        category: 'system-management',
        description: 'Specialized agents for video quality processing and analysis'
      },
      {
        id: 'security-workflow-operations',
        label: 'Workflow Operations',
        icon: GitBranch,
        category: 'system-management',
        description: 'Live operational workflows and process management'
      },
      {
        id: 'security-timeline-studio',
        label: 'Timeline Studio',
        icon: Layers,
        category: 'system-management',
        description: 'Quality timeline management and workflow orchestration'
      },
      {
        id: 'security-stakeholder-review',
        label: 'Stakeholder Review',
        icon: Eye,
        category: 'system-management',
        description: 'Stakeholder review interfaces and approval workflows'
      },
      {
        id: 'security-workflow-builder',
        label: 'Workflow Builder',
        icon: Network,
        category: 'system-management',
        description: 'Build and configure security workflows and processes'
      },
      {
        id: 'security-progressive-interface',
        label: 'Progressive Interface',
        icon: Server,
        category: 'system-management',
        description: 'Smart progressive interface for advanced system management'
      }
    ],
    searchable: true,
    collapsible: true,
    defaultExpanded: true
  },

  // Header configuration
  header: {
    statusIcon: Eye,
    statusText: "Real-time monitoring active",
    showSearch: false,
    showNotifications: true,
    showUserMenu: true
  },

  // Menu controls configuration
  menuControls: {
    enabled: true,
    position: 'right',
    items: [
      // Core Security
      { id: 'showcase', name: 'Demo Showcase', icon: Video, category: 'Core Security' },
      { id: 'dashboard', name: 'Live Dashboard', icon: BarChart3, category: 'Core Security' },
      { id: 'threat-detection', name: 'Threat Detection', icon: Radar, category: 'Core Security' },
      { id: 'live-monitoring', name: 'Live Monitoring', icon: Monitor, category: 'Core Security' },

      // Quality Intelligence
      { id: 'quality', name: 'Quality Analysis', icon: Target, category: 'Quality Intelligence' },
      { id: 'quality-agents', name: 'Quality Agents', icon: Bot, category: 'Quality Intelligence' },
      { id: 'quality-analytics', name: 'Quality Analytics', icon: Brain, category: 'Quality Intelligence' },
      { id: 'quality-builder', name: 'Quality Builder', icon: Settings, category: 'Quality Intelligence' }
    ]
  },

  // Demo system configuration
  demo: {
    enabled: true,
    showIndicator: true,
    indicatorPosition: 'bottom-right',
    useCase: 'security-video',
    apiKeys: {
      anthropicApiKey: process.env.REACT_APP_ANTHROPIC_API_KEY,
      openaiApiKey: process.env.REACT_APP_OPENAI_API_KEY
    }
  },

  // Default view
  defaultView: 'showcase',

  // Routing configuration
  routing: {
    mode: 'hash',
    basePath: '/'
  }
};