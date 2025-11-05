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
  FolderOpen,
  Video,
  PlayCircle,
  Clapperboard,
  VideoIcon,
  Stethoscope,
  Bot,
  Store,
  Globe,
  Languages,
  MapPin,
  AlertTriangle,
  HardDrive,
  CheckCircle
} from 'lucide-react';

import { Button } from '../ui/buttons/Button';
import { useMenuItemToggle } from '../../src/hooks/useMenuItemToggle';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
  description?: string;
  category: 'enhanced' | 'learning' | 'intelligence' | 'collaboration' | 'advanced-visualizations' | 'prior-projects' | 'quality-center' | 'agent-marketplace' | 'amazing' | 'consolidated';
}

interface SidebarNavigationProps {
  currentView: string;
  onNavigate: (viewId: string) => void;
  className?: string;
}

const navItems: NavItem[] = [
  // CONSOLIDATED QUALITY INTELLIGENCE - PRIORITY DASHBOARDS
  {
    id: 'consolidated-quality-intelligence-center',
    label: 'Quality Command Center',
    icon: <Sparkles className="w-5 h-5" />,
    category: 'consolidated',
    description: 'Central command center: real-time quality operations, alerts, cross-system monitoring, and executive oversight',
    badge: 'CONSOLIDATED'
  },
  {
    id: 'consolidated-ai-quality-agents-hub',
    label: 'AI Quality Agents Hub',
    icon: <Brain className="w-5 h-5" />,
    category: 'consolidated',
    description: 'AI-powered quality control: agent performance, human-AI collaboration, automation ROI, error detection rates',
    badge: 'CONSOLIDATED'
  },
  {
    id: 'consolidated-error-pattern-intelligence-center',
    label: 'Pattern Intelligence Center',
    icon: <Network className="w-5 h-5" />,
    category: 'consolidated',
    description: 'Advanced pattern recognition: error analysis, predictive insights, anomaly detection, root cause analysis',
    badge: 'CONSOLIDATED'
  },
  {
    id: 'consolidated-quality-system-builder',
    label: 'Quality System Builder',
    icon: <Settings className="w-5 h-5" />,
    category: 'consolidated',
    description: 'End-to-end quality system design: workflow builder, component library, deployment tracker, system integration',
    badge: 'CONSOLIDATED'
  },
  {
    id: 'consolidated-advanced-quality-rubrics',
    label: 'Advanced Quality Rubrics',
    icon: <Target className="w-5 h-5" />,
    category: 'consolidated',
    description: 'Enhanced rubrics system: scoring matrices, compliance tracking, version control, standardization management',
    badge: 'CONSOLIDATED'
  },
  {
    id: 'consolidated-quality-control-center',
    label: 'Quality Control Center',
    icon: <Shield className="w-5 h-5" />,
    category: 'consolidated',
    description: 'Centralized quality monitoring: metrics dashboard, issue resolution, process tracking, compliance oversight',
    badge: 'CONSOLIDATED'
  },
  {
    id: 'consolidated-compliance-monitoring-hub',
    label: 'Compliance Monitoring Hub',
    icon: <CheckCircle className="w-5 h-5" />,
    category: 'consolidated',
    description: 'Regulatory compliance: framework tracking, audit management, violation monitoring, remediation planning',
    badge: 'CONSOLIDATED'
  },
  {
    id: 'consolidated-performance-analytics-explorer',
    label: 'Performance Analytics Explorer',
    icon: <BarChart3 className="w-5 h-5" />,
    category: 'consolidated',
    description: 'Advanced analytics: performance trends, benchmark comparisons, optimization insights, predictive modeling',
    badge: 'CONSOLIDATED'
  },
  {
    id: 'consolidated-project-workflow-dashboard',
    label: 'Project Workflow Dashboard',
    icon: <Workflow className="w-5 h-5" />,
    category: 'consolidated',
    description: 'Client-neutral workflow visualization: use-case patterns, quality rubrics, AI-human collaboration across domains',
    badge: 'CONSOLIDATED'
  },

  // UNIFIED QUALITY INTELLIGENCE CENTER - NEW DASHBOARD
  {
    id: 'unified-quality-intelligence-center',
    label: 'Quality Intelligence Center',
    icon: <Sparkles className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Unified quality dashboard: live operations, rules engine, agents performance, and incident tracking',
    badge: 'LIVE'
  },
  // COMPREHENSIVE DASHBOARD - PRIMARY INTERFACE
  {
    id: 'comprehensive-dashboard',
    label: 'Comprehensive Dashboard',
    icon: <Sparkles className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Complete quality intelligence overview with real-time metrics, alerts, and system status',
    badge: 'NEW'
  },
  // VIDEO QUERY INTELLIGENCE DASHBOARD
  {
    id: 'video-query-intelligence',
    label: 'Video Query Intelligence',
    icon: <Video className="w-5 h-5" />,
    category: 'quality-center',
    description: 'VQI task monitoring: query rewriting, field extraction, and QA performance',
    badge: 'VQI'
  },
  // IMPROVED VQI DASHBOARD WITH REAL DATA
  {
    id: 'improved-vqi-dashboard',
    label: 'Enhanced VQI Analytics',
    icon: <Target className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Real project data: 161 queries, actual field taxonomy, and quality issues',
    badge: 'REAL'
  },
  // QUALITY AGENTS DASHBOARD
  {
    id: 'quality-agents-dashboard',
    label: 'Quality Agents Dashboard',
    icon: <Bot className="w-5 h-5" />,
    category: 'quality-center',
    description: 'AI-powered quality control: error detection rates, cost savings, and human-AI collaboration metrics',
    badge: 'AI'
  },
  // AQUAMARINE WORKFLOW DASHBOARD
  {
    id: 'aquamarine-workflow-dashboard',
    label: 'Aquamarine Workflow',
    icon: <Store className="w-5 h-5" />,
    category: 'quality-center',
    description: 'App store annotation workflow: 3-step process, dual platform rewriting, and category classification',
    badge: 'APP'
  },
  // EMERALD TOOL USE WORKFLOW DASHBOARD
  {
    id: 'emerald-tool-use-workflow-dashboard',
    label: 'Emerald Tool Use Workflow',
    icon: <Cpu className="w-5 h-5" />,
    category: 'quality-center',
    description: 'LLM tool use fine-tuning workflow: 4-step process, 35 domain categories, penalty-based quality scoring',
    badge: 'LLM'
  },
  // EMERALD TEMPORAL ANALYTICS DASHBOARD
  {
    id: 'emerald-temporal-analytics-dashboard',
    label: 'Emerald Temporal Analytics',
    icon: <Calendar className="w-5 h-5" />,
    category: 'quality-center',
    description: '15-week project timeline: quality trends, error patterns, performance metrics, tool complexity evolution',
    badge: 'TIMELINE'
  },
  // EMERALD ANNOTATOR CERTIFICATION DASHBOARD
  {
    id: 'emerald-annotator-certification-dashboard',
    label: 'Emerald Annotator Certification',
    icon: <Users className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Annotator certification tracking: 162 annotators, training progression, skill development, performance leaderboard',
    badge: 'TRAINING'
  },
  // EMERALD QUALITY CONTROL DASHBOARD
  {
    id: 'emerald-quality-control-dashboard',
    label: 'Emerald Quality Control',
    icon: <Shield className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Quality control validation: automated checks, validation scripts, QA reviewer consistency, error detection accuracy',
    badge: 'QC'
  },
  // EMERALD CROSS-DOMAIN PERFORMANCE DASHBOARD
  {
    id: 'emerald-cross-domain-performance-dashboard',
    label: 'Emerald Cross-Domain Performance',
    icon: <Globe className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Cross-domain performance comparison: 11 domains, 518 tasks, performance rankings, best practices analysis',
    badge: 'DOMAINS'
  },
  // EMERALD DELIVERABLES TRACKING DASHBOARD
  {
    id: 'emerald-deliverables-tracking-dashboard',
    label: 'Emerald Deliverables Tracking',
    icon: <FolderOpen className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Deliverables tracking with error analysis: 583 deliverables, systematic error patterns, rework analysis, root cause tracking',
    badge: 'TRACKING'
  },
  // RUBY WORKER LIFECYCLE DASHBOARD
  {
    id: 'ruby-worker-lifecycle-dashboard',
    label: 'RUBY Worker Lifecycle',
    icon: <Users className="w-5 h-5" />,
    category: 'quality-center',
    description: 'RLHF worker journey tracking: 432 signups, 7 domains, certification progression, Apple Connect integration',
    badge: 'RLHF'
  },
  // RUBY RLHF QUALITY DASHBOARD
  {
    id: 'ruby-rlhf-quality-dashboard',
    label: 'RUBY RLHF Quality',
    icon: <Target className="w-5 h-5" />,
    category: 'quality-center',
    description: 'LLM evaluation metrics and RLHF quality management: 298 analysts, domain quality scores, guidelines compliance',
    badge: 'LLM'
  },
  // RUBY DOMAIN EXPERTISE DASHBOARD
  {
    id: 'ruby-domain-expertise-dashboard',
    label: 'RUBY Domain Expertise',
    icon: <Brain className="w-5 h-5" />,
    category: 'quality-center',
    description: '7 specialized domains: skill development, cross-domain transfer, mentorship programs, certification tracking',
    badge: 'EXPERTISE'
  },
  // RUBY TRAINING EFFECTIVENESS DASHBOARD
  {
    id: 'ruby-training-effectiveness-dashboard',
    label: 'RUBY Training Effectiveness',
    icon: <TrendingUp className="w-5 h-5" />,
    category: 'quality-center',
    description: 'ROI tracking: 156.4% ROI, $487.5K invested, $1.25M savings, performance analysis, skills development',
    badge: 'ROI'
  },
  // ANNOTATOR WORKFLOW DASHBOARD
  {
    id: 'annotator-workflow-dashboard',
    label: 'Annotator Workflow',
    icon: <Workflow className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Complete 5-step human annotator workflow: rewriting, labeling, highlighting, QC, corrections',
    badge: 'WORKFLOW'
  },
  // LIVE OPERATIONS - MAIN COMMAND CENTER
  {
    id: 'workflow-live-operations',
    label: 'Workflow Live Operations',
    icon: <Activity className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Human-AI workflow monitoring: team formation, quality assessment, and manager approvals'
  },
  {
    id: 'data-driven-command',
    label: 'Quality Timeline Studio',
    icon: <TrendingUp className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Professional quality analysis with rich event visualization, heatmap navigation, and temporal insights'
  },
  {
    id: 'enhanced-quality-timeline-studio',
    label: 'Enhanced Quality Timeline Studio',
    icon: <Activity className="w-5 h-5" />,
    category: 'quality-center',
    description: 'MoE framework integrated timeline: WHO/HOW/DID IT WORK events, cross-dashboard insights, penalty evolution',
    badge: 'MOE'
  },
  {
    id: 'error-pattern-intelligence-center',
    label: 'Error Pattern Intelligence Center',
    icon: <AlertTriangle className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Advanced error pattern detection, analysis, and resolution across all quality domains and agents',
    badge: 'PATTERNS'
  },
  {
    id: 'quality-system-builder',
    label: 'Quality System Builder',
    icon: <Shield className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Complete project-centric quality management from guidelines to deployment'
  },
  // NEW ADVANCED DASHBOARDS
  {
    id: 'quality-process-optimization-dashboard',
    label: 'Process Optimization',
    icon: <Workflow className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Workflow bottleneck analysis, automation opportunities, and process standardization tracking',
    badge: 'NEW'
  },
  {
    id: 'quality-risk-management-dashboard',
    label: 'Risk Management',
    icon: <AlertTriangle className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Proactive risk identification, mitigation tracking, and incident response management',
    badge: 'NEW'
  },
  {
    id: 'video-processing-intelligence-center',
    label: 'Video Processing Intelligence',
    icon: <Video className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Advanced video analytics, computer vision performance, and real-time processing monitoring',
    badge: 'NEW'
  },
  {
    id: 'multi-language-quality-intelligence-dashboard',
    label: 'Multi-Language Quality',
    icon: <Languages className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Language-specific quality management, code-switching analysis, and cultural context validation',
    badge: 'NEW'
  },
  {
    id: 'mangotea-video-annotation-dashboard',
    label: 'MangoTeA Video Annotation',
    icon: <Video className="w-5 h-5" />,
    category: 'quality-center',
    description: 'MangoTeA project tracking with batch processing, keypoint analysis, and public safety compliance',
    badge: 'NEW'
  },
  {
    id: 'amazon-q-meeting-summarization-dashboard',
    label: 'Amazon Q Meeting Summarization',
    icon: <MessageSquare className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Q Business Zoom connector: 26 meetings, 130 Q&A pairs, transcription data generation, 91.2% quality',
    badge: 'AMAZON'
  },
  {
    id: 'escalation-issues-dashboard',
    label: 'Escalation & Issues Management',
    icon: <AlertTriangle className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Complex task management: 387 issues, 91.2% SLA compliance, escalation workflow, prevention tracking',
    badge: 'CRITICAL'
  },
  {
    id: 'error-categories-quality-workflows-dashboard',
    label: 'Error Categories & QA Workflows',
    icon: <Target className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Comprehensive error classification, quality assurance workflows, and advanced rubrics processing',
    badge: 'NEW'
  },
  {
    id: 'botanix-audio-video-transcription-dashboard',
    label: 'Botanix Audio Video Transcription',
    icon: <MonitorSpeaker className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Multi-language transcription: 3,892 hours, Spanglish expertise, 94.7% accuracy, code-switching analysis',
    badge: 'AUDIO'
  },
  {
    id: 'milton-sft-pilot-quality-dashboard',
    label: 'Milton SFT Pilot Quality',
    icon: <Brain className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Supervised Fine-Tuning: 4,892 prompts, ES-MX focus, 87.3% quality, multilingual prompt engineering',
    badge: 'SFT'
  },
  {
    id: 'crystal-2-data-pipeline-dashboard',
    label: 'Crystal 2.0 Data Pipeline',
    icon: <Database className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Advanced data workflow: 47 pipelines, 98.7% uptime, SOP compliance, lean process optimization',
    badge: 'PIPELINE'
  },
  {
    id: 'bedrock-synthetic-pii-dashboard',
    label: 'Bedrock Synthetic PII Generation',
    icon: <Shield className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Privacy-compliant synthetic data: 284K records, 97.8% compliance, 12 PII types, security monitoring',
    badge: 'PRIVACY'
  },

  // AGENT MARKETPLACE - DEDICATED SECTION
  {
    id: 'quality-automation-agents',
    label: 'Quality Agents',
    icon: <Cpu className="w-5 h-5" />,
    category: 'agent-marketplace',
    description: 'Advanced AI agents for accuracy monitoring and quality validation'
  },
  {
    id: 'agent-library',
    label: 'AI Agents',
    icon: <Database className="w-5 h-5" />,
    category: 'agent-marketplace',
    description: 'Enhanced AI agent performance monitoring with human-centered descriptions and download metrics'
  },

  // INTELLIGENCE SYSTEMS SHOWCASE
  {
    id: 'intelligence-systems-showcase',
    label: 'Intelligence Systems',
    icon: <Brain className="w-5 h-5" />,
    category: 'amazing',
    description: 'Router, Aggregator & Evaluation systems showcase with real-time decision intelligence',
    badge: 'NEW'
  },
  {
    id: 'agentquality-system-showcase',
    label: 'AgentQuality Systems',
    icon: <Sparkles className="w-5 h-5" />,
    category: 'amazing',
    description: 'Production-ready AI agent systems, DsPy pipeline, and quality framework from agentquality folder',
    badge: 'LIVE'
  },
  {
    id: 'projectintelligence-showcase',
    label: 'ProjectIntelligence',
    icon: <Brain className="w-5 h-5" />,
    category: 'amazing',
    description: '7-phase AI analysis system with explainability, validation, and progressive disclosure',
    badge: 'NEW'
  },
  {
    id: 'operational-intelligence-showcase',
    label: 'Operational Intelligence',
    icon: <Shield className="w-5 h-5" />,
    category: 'amazing',
    description: 'Live monitoring, alert management, compliance tracking, incident response, and threat detection',
    badge: 'LIVE'
  },

  // AMAZING COMPONENTS FROM FRONTEND-MAIN-NEW
  {
    id: 'guideline-intelligence-center',
    label: 'Guideline Intelligence Center',
    icon: <Brain className="w-5 h-5" />,
    category: 'amazing',
    description: 'Transform guidelines into intelligent quality workflows with comprehensive analytics'
  },
  {
    id: 'smart-progressive-interface',
    label: 'Smart Progressive Interface',
    icon: <Activity className="w-5 h-5" />,
    category: 'amazing',
    description: 'Medical annotation workflows with 4-stage progression and DICOM compliance',
    badge: 'NEW'
  },
  {
    id: 'projectintelligence-smart-interface',
    label: 'ProjectIntelligence Smart Interface',
    icon: <Brain className="w-5 h-5" />,
    category: 'amazing',
    description: 'Entertainment video annotation project intelligence with AI agents, workflows, and quality requirements',
    badge: 'NEW'
  },
  {
    id: 'projectintelligence-stages',
    label: 'ProjectIntelligence Stages',
    icon: <CheckCircle className="w-5 h-5" />,
    category: 'amazing',
    description: 'Stage-by-stage extraction process showing what gets pulled from documents with clear examples',
    badge: 'CLEAR'
  },
  {
    id: 'projectintelligence-pipeline',
    label: 'ProjectIntelligence Pipeline',
    icon: <Settings className="w-5 h-5" />,
    category: 'amazing',
    description: 'Interactive pipeline interface with sidebar navigation showing AI reasoning and concrete outputs',
    badge: 'INTERACTIVE'
  },
  {
    id: 'clean-pipeline',
    label: 'Clean Pipeline Interface',
    icon: <Sparkles className="w-5 h-5" />,
    category: 'amazing',
    description: 'Clean, standalone interface showing 7 pipeline stages with Amazon examples and AI reasoning',
    badge: 'CLEAN'
  },
  {
    id: 'stakeholder-review-interface',
    label: 'Stakeholder Review Interface',
    icon: <Eye className="w-5 h-5" />,
    category: 'amazing',
    description: 'Review and validate extracted requirements from GuidelineAnalyzer pipeline with stakeholder-specific views',
    badge: 'PIPELINE'
  },
  {
    id: 'workflow-architecture',
    label: 'Workflow Architecture',
    icon: <Factory className="w-5 h-5" />,
    category: 'amazing',
    description: 'Explore processing pipeline vs quality management system architecture'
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

  // VIDEO ANNOTATION QUALITY AGENTS
  {
    id: 'video-quality-processing',
    label: 'Live Video Processing',
    icon: <PlayCircle className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Real-time video annotation quality monitoring and intelligent task routing'
  },
  {
    id: 'video-quality-agents',
    label: 'Video Quality Agents',
    icon: <Video className="w-5 h-5" />,
    category: 'agent-marketplace',
    description: 'AI agents checking video annotations for accuracy, completeness, and client requirements'
  },
  {
    id: 'video-expert-collaboration',
    label: 'Expert-Agent Teams',
    icon: <Clapperboard className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Human experts and AI agents working together on video annotation quality'
  },
  {
    id: 'video-project-status',
    label: 'Video Project Status',
    icon: <Video className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Track video annotation projects against client requirements and deadlines'
  },

  // HEALTHCARE ANNOTATION QUALITY CENTER
  {
    id: 'healthcare-annotation-quality',
    label: 'Healthcare Quality Center',
    icon: <Stethoscope className="w-5 h-5" />,
    category: 'quality-center',
    description: 'DICOM/X-ray image annotation and medical speech processing with FDA compliance',
    badge: 'MEDICAL'
  },

  // QUALITY RUBRICS DASHBOARD
  {
    id: 'quality-rubrics-dashboard',
    label: 'Quality Rubrics Dashboard',
    icon: <BarChart3 className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Dynamic quality scoring, violation tracking, and context-aware penalties for all use-cases',
    badge: 'DYNAMIC'
  },
  // NEW QUALITY RUBRICS - ENHANCED UX
  {
    id: 'quality-rubrics-new',
    label: 'Quality Rubrics Enhanced',
    icon: <Target className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Brand new enhanced UX for quality rubrics with smart penalties and visual improvements',
    badge: 'NEW'
  },
  // AMAZON Q CONNECTORS QUALITY TRACKING
  {
    id: 'amazon-q-connectors-quality',
    label: 'Amazon Q Connectors Quality',
    icon: <Brain className="w-5 h-5" />,
    category: 'quality-center',
    description: 'Quality tracking for Amazon Q Connectors Pilot: 1,150 Q&A pairs, error patterns, correction cycles',
    badge: 'PROJECT'
  },
  // Updated navigation items for amazing components
  {
    id: 'workflow-builder',
    label: 'Advanced Workflow Builder',
    icon: <Workflow className="w-5 h-5" />,
    category: 'amazing',
    description: 'Visual workflow builder with magnetic snap, test mode, and spring animations'
  },

  // PRIOR PROJECTS SECTION
  {
    id: 'prior-projects',
    label: 'Prior Projects',
    icon: <FolderOpen className="w-5 h-5" />,
    category: 'prior-projects',
    description: 'Browse and test different client projects with enhanced data separation'
  }
];

const categoryLabels = {
  'consolidated': 'CONSOLIDATED Quality Intelligence',
  'quality-center': 'Quality Intelligence',
  'agent-marketplace': 'Agent Marketplace',
  amazing: 'Power Tools',
  'prior-projects': 'Prior Projects'
};

const categoryColors = {
  'consolidated': 'text-purple-700',
  'quality-center': 'text-purple-700',
  'agent-marketplace': 'text-purple-600',
  amazing: 'text-purple-600',
  'prior-projects': 'text-purple-600'
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'consolidated':
      return <Target className="w-3 h-3" />;
    case 'quality-center':
      return <Sparkles className="w-3 h-3" />;
    case 'agent-marketplace':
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
  const { isMenuItemVisible, visibility } = useMenuItemToggle();
  const [renderKey, setRenderKey] = useState(0);

  // Debug: Log visibility state changes
  React.useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('🎭 Sidebar visibility state changed:', visibility);
    }
    // Force re-render when visibility changes
    setRenderKey(prev => prev + 1);
  }, [visibility]);

  // Filter navigation items based on individual visibility settings - use direct state access
  const visibleNavItems = React.useMemo(() => {
    const filtered = navItems.filter(item => {
      const isVisible = visibility[item.id as keyof typeof visibility] ?? true;
      if (process.env.NODE_ENV === 'development') {
        console.log(`🎭 Filtering ${item.id}: ${isVisible}`);
      }
      return isVisible;
    });

    if (process.env.NODE_ENV === 'development') {
      console.log(`🎭 SidebarNavigation render - visible items: ${filtered.length}/${navItems.length}`, filtered.map(i => i.id));
    }

    return filtered;
  }, [visibility]);

  const groupedItems = React.useMemo(() => {
    return visibleNavItems.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    }, {} as Record<string, NavItem[]>);
  }, [visibleNavItems]);

  return (
    <div
      className={`bg-white border-r border-gray-200 h-full flex flex-col ${isCollapsed ? 'w-16' : 'w-[280px]'} transition-all duration-300 ${className}`}
    >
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
        {Object.entries(groupedItems)
          .filter(([_, items]) => items.length > 0) // Only show categories with visible items
          .map(([category, items]) => (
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
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-gray-600">Learning: Active</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                <span className="text-gray-600">AI: Operational</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-gray-600">Patterns: 12 Active</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                <span className="text-gray-600">Feedback: Live</span>
              </div>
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