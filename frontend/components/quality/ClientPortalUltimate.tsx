import React, { useEffect, useState, useMemo } from 'react';
import { useLiveData } from '../../src/data/hooks/useLiveData';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Award,
  BarChart,
  BarChart3,
  Brain,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Gauge,
  Layers,
  LineChart,
  Mail,
  MessageSquare,
  Microscope,
  PieChart,
  Play,
  Search,
  Share2,
  Shield,
  Target,
  Timer,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { Button } from '../ui/buttons/Button';

// Types
interface ProjectMetrics {
  id: string;
  projectCode: string; // Anonymous project identifier
  status: 'active' | 'reviewing' | 'completed';
  progress: number;
  qualityScore: number;
  itemsCompleted: number;
  totalItems: number;
  estimatedCompletion: string;
  currentPhase: string;
  riskLevel: 'low' | 'medium' | 'high';
  expertLevel: string;
  complexity: string;
  lastActivity: string;
  velocityTrend: 'up' | 'stable' | 'down';
  qualityBreakdown: {
    accuracy: number;
    completeness: number;
    consistency: number;
    expertise: number;
  };
  processSteps: {
    annotation: number;
    review: number;
    validation: number;
    delivery: number;
  };
  teamMetrics: {
    experts: number;
    reviewers: number;
    validators: number;
  };
}

interface QualityInsight {
  category: 'performance' | 'risk' | 'opportunity' | 'prediction';
  insight: string;
  impact: string;
  confidence: number;
  urgency: 'low' | 'medium' | 'high';
}

interface LiveMetric {
  name: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'stable';
  prediction: string;
  icon: React.ReactNode;
}

  // Transform live data into project metrics
  const projectMetrics: ProjectMetrics[] = useMemo(() => {
    if (!metrics || !systemMetrics) {
      // Fallback to default project data when live data is not available
      return [
  {
    id: 'proj-001',
    projectCode: 'Project Alpha-7X',
    status: 'active',
    progress: 67,
    qualityScore: 94,
    itemsCompleted: 6700,
    totalItems: 10000,
    estimatedCompletion: 'Tomorrow 3:15 PM',
    currentPhase: 'Expert Review',
    riskLevel: 'low',
    expertLevel: 'Senior Domain Expert',
    complexity: 'High Complexity',
    lastActivity: '2 minutes ago',
    velocityTrend: 'up',
    qualityBreakdown: {
      accuracy: 96,
      completeness: 92,
      consistency: 95,
      expertise: 93,
    },
    processSteps: {
      annotation: 100,
      review: 85,
      validation: 45,
      delivery: 0,
    },
    teamMetrics: {
      experts: 3,
      reviewers: 2,
      validators: 1,
    },
  },
  {
    id: 'proj-002',
    projectCode: 'Project Beta-3M',
    status: 'reviewing',
    progress: 89,
    qualityScore: 97,
    itemsCompleted: 445,
    totalItems: 500,
    estimatedCompletion: 'Today 4:30 PM',
    currentPhase: 'Final Validation',
    riskLevel: 'low',
    expertLevel: 'Principal Expert',
    complexity: 'Medium Complexity',
    lastActivity: '15 minutes ago',
    velocityTrend: 'stable',
    qualityBreakdown: {
      accuracy: 98,
      completeness: 96,
      consistency: 97,
      expertise: 97,
    },
    processSteps: {
      annotation: 100,
      review: 100,
      validation: 90,
      delivery: 0,
    },
    teamMetrics: {
      experts: 2,
      reviewers: 1,
      validators: 2,
    },
  },
  {
    id: 'proj-003',
    projectCode: 'Project Gamma-9R',
    status: 'completed',
    progress: 100,
    qualityScore: 98,
    itemsCompleted: 1200,
    totalItems: 1200,
    estimatedCompletion: 'Delivered',
    currentPhase: 'Delivered',
    riskLevel: 'low',
    expertLevel: 'Senior Domain Expert',
    complexity: 'Standard Complexity',
    lastActivity: 'Yesterday 5:20 PM',
    velocityTrend: 'up',
    qualityBreakdown: {
      accuracy: 99,
      completeness: 97,
      consistency: 98,
      expertise: 98,
    },
    processSteps: {
      annotation: 100,
      review: 100,
      validation: 100,
      delivery: 100,
    },
    teamMetrics: {
      experts: 2,
      reviewers: 2,
      validators: 1,
    },
  },
      ];
    }

    // Transform live data into project metrics format
    const liveProjects = [
      {
        id: 'live-proj-001',
        projectCode: 'Live Project Alpha',
        status: 'active' as const,
        progress: Math.round(metrics.successRate),
        qualityScore: Math.round(metrics.confidence),
        itemsCompleted: Math.round(metrics.throughput * 10),
        totalItems: Math.round(metrics.throughput * 15),
        estimatedCompletion: 'Based on live metrics',
        currentPhase: metrics.avgProcessingTime < 3 ? 'Expert Review' : 'Processing',
        riskLevel: metrics.errorRate < 3 ? 'low' : metrics.errorRate < 6 ? 'medium' : 'high' as const,
        expertLevel: 'Senior Domain Expert',
        complexity: 'Live Data Complexity',
        lastActivity: 'Live updating',
        velocityTrend: metrics.throughput > 500 ? 'up' : 'stable' as const,
        qualityBreakdown: {
          accuracy: Math.round(metrics.successRate),
          completeness: Math.round(metrics.confidence * 0.95),
          consistency: Math.round(metrics.confidence * 0.98),
          expertise: Math.round(metrics.confidence),
        },
        processSteps: {
          annotation: Math.round(metrics.successRate),
          review: Math.round(metrics.successRate * 0.85),
          validation: Math.round(metrics.successRate * 0.65),
          delivery: Math.round(metrics.successRate * 0.45),
        },
        teamMetrics: {
          experts: Math.max(1, Math.floor(systemMetrics.cpuUsage / 30)),
          reviewers: Math.max(1, Math.floor(systemMetrics.memoryUsage / 40)),
          validators: Math.max(1, Math.floor(systemMetrics.networkLatency / 50)),
        },
      },
      {
        id: 'live-proj-002',
        projectCode: 'Live Project Beta',
        status: 'reviewing' as const,
        progress: Math.round(metrics.successRate * 0.9),
        qualityScore: Math.round(metrics.confidence * 0.95),
        itemsCompleted: Math.round(metrics.throughput * 8),
        totalItems: Math.round(metrics.throughput * 12),
        estimatedCompletion: 'Live estimation',
        currentPhase: 'Quality Review',
        riskLevel: 'medium' as const,
        expertLevel: 'Expert',
        complexity: 'Medium Complexity',
        lastActivity: 'Live updating',
        velocityTrend: 'stable' as const,
        qualityBreakdown: {
          accuracy: Math.round(metrics.successRate * 0.92),
          completeness: Math.round(metrics.confidence * 0.88),
          consistency: Math.round(metrics.confidence * 0.95),
          expertise: Math.round(metrics.confidence * 0.9),
        },
        processSteps: {
          annotation: 100,
          review: Math.round(metrics.successRate * 0.75),
          validation: Math.round(metrics.successRate * 0.45),
          delivery: 0,
        },
        teamMetrics: {
          experts: 2,
          reviewers: 1,
          validators: 1,
        },
      },
    ];

    return liveProjects;
  }, [metrics, systemMetrics]);

const qualityInsights: QualityInsight[] = [
  {
    category: 'prediction',
    insight: 'Project Alpha-7X will complete 2.5 hours ahead of schedule',
    impact: 'Early delivery with maintained quality standards',
    confidence: 94,
    urgency: 'low',
  },
  {
    category: 'performance',
    insight: 'Quality scores trending 12% above historical average',
    impact: 'Enhanced client satisfaction and reduced revision cycles',
    confidence: 98,
    urgency: 'low',
  },
  {
    category: 'opportunity',
    insight: 'Expert capacity available for additional workload',
    impact: 'Potential to accelerate parallel projects',
    confidence: 87,
    urgency: 'medium',
  },
];

const liveMetrics: LiveMetric[] = [
  {
    name: 'Quality Score',
    value: '95.7%',
    change: '+2.3%',
    trend: 'up',
    prediction: 'Trending to 96.2%',
    icon: <Shield className="w-5 h-5" />,
  },
  {
    name: 'Delivery Performance',
    value: '102%',
    change: '+8%',
    trend: 'up',
    prediction: 'Ahead of schedule',
    icon: <Timer className="w-5 h-5" />,
  },
  {
    name: 'Expert Utilization',
    value: '94%',
    change: '+5%',
    trend: 'up',
    prediction: 'Optimal efficiency',
    icon: <Brain className="w-5 h-5" />,
  },
  {
    name: 'Risk Index',
    value: '2.1',
    change: '-0.4',
    trend: 'down',
    prediction: 'Minimal risk',
    icon: <Gauge className="w-5 h-5" />,
  },
];

export const ClientPortalUltimate: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<ProjectMetrics | null>(null);
  const [selectedView, setSelectedView] = useState<'command-center' | 'projects' | 'insights'>(
    'command-center'
  );
  const [showSidePanel, setShowSidePanel] = useState(false);
  const [activePanelContent, setActivePanelContent] = useState<
    'project-deep-dive' | 'quality-analysis' | 'process-transparency' | 'export-options' | null
  >(null);
  const [liveTime, setLiveTime] = useState(new Date());

  // Live data integration
  const { metrics, systemMetrics, isConnected, error } = useLiveData();

  // Real-time clock
  useEffect(() => {
    const timer = setInterval(() => setLiveTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const openSidePanel = (
    content: 'project-deep-dive' | 'quality-analysis' | 'process-transparency' | 'export-options',
    project?: ProjectMetrics
  ) => {
    if (project) setSelectedProject(project);
    setActivePanelContent(content);
    setShowSidePanel(true);
  };

  const closeSidePanel = () => {
    setShowSidePanel(false);
    setActivePanelContent(null);
  };

  const getStatusIndicator = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-purple-100 text-purple-900 border-purple-200';
      case 'reviewing':
        return 'bg-gray-100 text-gray-900 border-gray-200';
      case 'completed':
        return 'bg-black text-white border-black';
      default:
        return 'bg-gray-100 text-gray-900 border-gray-200';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low':
        return 'text-purple-700';
      case 'medium':
        return 'text-gray-700';
      case 'high':
        return 'text-black';
      default:
        return 'text-gray-700';
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header with Live Status */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Quality Command Center</h1>
              <p className="text-sm text-gray-600">
                Real-time project intelligence & client communication
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-600">
                Live Update: {liveTime.toLocaleTimeString()}
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-purple-500 animate-pulse' : 'bg-purple-500'}`}></div>
                <span className={`text-sm font-medium ${isConnected ? 'text-purple-700' : 'text-purple-700'}`}>
                  {isConnected ? 'Live Data Connected' : 'Live Data Disconnected'}
                </span>
                {error && (
                  <span className="text-purple-600 text-xs">({error.message})</span>
                )}
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                onClick={() => openSidePanel('export-options')}
              >
                <Share2 className="w-4 h-4" />
                Share Intelligence
              </motion.button>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="bg-white border-b border-gray-200 px-6">
          <div className="flex space-x-8">
            {[
              { id: 'command-center', label: 'Command Center', icon: Activity },
              { id: 'projects', label: 'Project Intelligence', icon: Layers },
              { id: 'insights', label: 'AI Insights', icon: Brain },
            ].map((tab) => (
              <Button
                key={tab.id}
                onClick={() => setSelectedView(tab.id as any)}
                variant="ghost"
                className={`gap-2 py-3 px-1 border-b-2 font-medium text-sm transition-colors h-auto ${
                  selectedView === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {selectedView === 'command-center' && (
              <motion.div
                key="command-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Quality Intelligence Dashboard */}
                <div className="bg-white rounded-lg p-8 border border-gray-200 mb-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Quality Intelligence Overview
                    </h2>
                    <div className="flex items-center gap-2 text-sm text-purple-600">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                      Live Analysis
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-8">
                    {/* Central Quality Score */}
                    <div className="col-span-4 flex justify-center mb-8">
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="relative"
                      >
                        {/* Main Circle */}
                        <div className="w-32 h-32 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full flex items-center justify-center shadow-2xl">
                          <div className="text-center">
                            <motion.p
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: 0.5, duration: 0.5 }}
                              className="text-3xl font-bold text-white"
                            >
                              95.7%
                            </motion.p>
                            <p className="text-xs text-purple-200">Overall Quality</p>
                          </div>
                        </div>

                        {/* Pulsing Ring */}
                        <motion.div
                          className="absolute inset-0 w-32 h-32 rounded-full border-4 border-purple-300"
                          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] }}
                          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                        />

                        {/* Sparkle Effects */}
                        <motion.div
                          className="absolute -top-2 -right-2"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                        >
                          <div className="w-4 h-4 bg-purple-400 rounded-full"></div>
                        </motion.div>
                        <motion.div
                          className="absolute -bottom-2 -left-2"
                          animate={{ rotate: -360 }}
                          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                        >
                          <div className="w-3 h-3 bg-white border-2 border-purple-400 rounded-full"></div>
                        </motion.div>
                      </motion.div>
                    </div>

                    {/* Quality Metrics */}
                    {[
                      { label: 'Accuracy', value: '96%', icon: Target, color: 'black', delay: 0.2 },
                      {
                        label: 'Completeness',
                        value: '92%',
                        icon: CheckCircle2,
                        color: 'gray-700',
                        delay: 0.4,
                      },
                      {
                        label: 'Consistency',
                        value: '95%',
                        icon: Shield,
                        color: 'purple-600',
                        delay: 0.6,
                      },
                      {
                        label: 'Expertise',
                        value: '98%',
                        icon: Brain,
                        color: 'purple-700',
                        delay: 0.8,
                      },
                    ].map((metric, index) => (
                      <motion.div
                        key={metric.label}
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: metric.delay, duration: 0.6, ease: 'easeOut' }}
                        className="text-center"
                      >
                        <motion.div
                          className={`w-16 h-16 mx-auto mb-3 bg-${metric.color === 'black' ? 'black' : metric.color === 'gray-700' ? 'gray-100' : `${metric.color.split('-')[0]}-100`} rounded-lg flex items-center justify-center shadow-lg`}
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          transition={{ duration: 0.2 }}
                        >
                          <metric.icon
                            className={`w-8 h-8 ${
                              metric.color === 'black'
                                ? 'text-white'
                                : metric.color === 'gray-700'
                                  ? 'text-gray-700'
                                  : `text-${metric.color}`
                            }`}
                          />
                        </motion.div>

                        <motion.p
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: metric.delay + 0.3, duration: 0.3 }}
                          className="text-2xl font-bold text-gray-900 mb-1"
                        >
                          {metric.value}
                        </motion.p>
                        <p className="text-sm text-gray-600">{metric.label}</p>

                        {/* Progress Bar */}
                        <motion.div
                          className="w-full bg-gray-200 rounded-full h-2 mt-2"
                          initial={{ width: 0 }}
                          animate={{ width: '100%' }}
                          transition={{ delay: metric.delay + 0.5, duration: 0.8 }}
                        >
                          <motion.div
                            className={`bg-${metric.color === 'black' ? 'gray-800' : metric.color} h-2 rounded-full`}
                            initial={{ width: 0 }}
                            animate={{ width: metric.value }}
                            transition={{ delay: metric.delay + 0.7, duration: 1, ease: 'easeOut' }}
                          />
                        </motion.div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Bottom Metrics */}
                  <motion.div
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 1.2, duration: 0.6 }}
                    className="flex justify-center gap-12 mt-8 pt-6 border-t border-gray-200"
                  >
                    <div className="text-center">
                      <div className="flex items-center gap-2 justify-center mb-1">
                        <Timer className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-600">2.3hrs saved</span>
                      </div>
                      <p className="text-xs text-gray-500">Time Efficiency</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center gap-2 justify-center mb-1">
                        <TrendingUp className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-600">
                          +12% performance
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">Improvement</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center gap-2 justify-center mb-1">
                        <Zap className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-600">94% automation</span>
                      </div>
                      <p className="text-xs text-gray-500">AI Coverage</p>
                    </div>
                  </motion.div>
                </div>

                {/* Live Metrics Cards - Simplified */}
                <div className="grid grid-cols-4 gap-6">
                  {liveMetrics.map((metric, index) => (
                    <motion.div
                      key={metric.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 + 2 }}
                      className="bg-white rounded-lg p-6 border border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all duration-300 cursor-pointer"
                      onClick={() => openSidePanel('quality-analysis')}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-2 bg-purple-100 rounded-lg">{metric.icon}</div>
                        <div
                          className={`text-xs font-medium ${
                            metric.trend === 'up'
                              ? 'text-purple-600'
                              : metric.trend === 'down'
                                ? 'text-gray-600'
                                : 'text-gray-500'
                          }`}
                        >
                          {metric.change}
                        </div>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900 mb-1">{metric.value}</p>
                        <p className="text-sm text-gray-600 mb-2">{metric.name}</p>
                        <p className="text-xs text-purple-600 font-medium">{metric.prediction}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Elegant Progress Visualization */}
                <div className="bg-white rounded-lg p-8 border border-gray-200 mb-6">
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Project Progress Dashboard
                    </h2>
                    <div className="flex items-center gap-2 text-sm text-purple-600">
                      <Activity className="w-4 h-4" />
                      Live Progress
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-12">
                    {projectMetrics
                      .filter((p) => p.status === 'active' || p.status === 'reviewing')
                      .map((project, index) => (
                        <motion.div
                          key={project.id}
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.3, duration: 0.8, ease: 'easeOut' }}
                          className="cursor-pointer group"
                          onClick={() => openSidePanel('project-deep-dive', project)}
                        >
                          {/* Project Header */}
                          <div className="flex items-center justify-between mb-6">
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-1">
                                {project.projectCode}
                              </h3>
                              <p className="text-sm text-gray-600">{project.currentPhase}</p>
                            </div>
                            <motion.div
                              className={`px-3 py-1 rounded-full text-xs font-medium border ${
                                project.status === 'active'
                                  ? 'bg-purple-100 text-purple-700 border-purple-200'
                                  : 'bg-gray-100 text-gray-700 border-gray-200'
                              }`}
                              whileHover={{ scale: 1.05 }}
                            >
                              {project.status.toUpperCase()}
                            </motion.div>
                          </div>

                          {/* Main Progress Circle */}
                          <div className="relative flex justify-center mb-8">
                            <motion.div className="relative">
                              {/* Background Circle */}
                              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="45"
                                  stroke="rgb(229 231 235)"
                                  strokeWidth="8"
                                  fill="none"
                                />
                                {/* Animated Progress Circle */}
                                <motion.circle
                                  cx="50"
                                  cy="50"
                                  r="45"
                                  stroke="rgb(147 51 234)"
                                  strokeWidth="8"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeDasharray={`${2 * Math.PI * 45}`}
                                  initial={{ strokeDashoffset: 2 * Math.PI * 45 }}
                                  animate={{
                                    strokeDashoffset:
                                      2 * Math.PI * 45 * (1 - project.progress / 100),
                                  }}
                                  transition={{
                                    delay: index * 0.3 + 0.5,
                                    duration: 2,
                                    ease: 'easeOut',
                                  }}
                                />
                              </svg>

                              {/* Center Content */}
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center">
                                  <motion.p
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: index * 0.3 + 1, duration: 0.5 }}
                                    className="text-3xl font-bold text-gray-900"
                                  >
                                    {project.progress}%
                                  </motion.p>
                                  <p className="text-xs text-gray-500">Complete</p>
                                </div>
                              </div>

                              {/* Quality Badge */}
                              <motion.div
                                initial={{ scale: 0, rotate: -180 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ delay: index * 0.3 + 1.5, duration: 0.6 }}
                                className="absolute -top-2 -right-2 w-8 h-8 bg-black rounded-full flex items-center justify-center"
                              >
                                <span className="text-white text-xs font-bold">
                                  {project.qualityScore}
                                </span>
                              </motion.div>

                              {/* Floating Ring */}
                              <motion.div
                                className="absolute inset-0 w-32 h-32 border-2 border-purple-200 rounded-full"
                                animate={{
                                  scale: [1, 1.1, 1],
                                  opacity: [0.3, 0.1, 0.3],
                                }}
                                transition={{
                                  duration: 4,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                  delay: index * 0.5,
                                }}
                              />
                            </motion.div>
                          </div>

                          {/* Quality Breakdown */}
                          <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.3 + 1.8, duration: 0.6 }}
                            className="grid grid-cols-2 gap-4 mb-6"
                          >
                            {Object.entries(project.qualityBreakdown).map(([key, value], i) => (
                              <div key={key} className="text-center">
                                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                                  <motion.div
                                    className="bg-purple-600 h-2 rounded-full"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${value}%` }}
                                    transition={{
                                      delay: index * 0.3 + 2 + i * 0.1,
                                      duration: 1,
                                      ease: 'easeOut',
                                    }}
                                  />
                                </div>
                                <p className="text-xs text-gray-600 capitalize">{key}</p>
                                <p className="text-sm font-semibold text-gray-900">{value}%</p>
                              </div>
                            ))}
                          </motion.div>

                          {/* Project Stats */}
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: index * 0.3 + 2.5, duration: 0.6 }}
                            className="flex justify-between items-center pt-4 border-t border-gray-200 text-sm"
                          >
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-600">
                                {project.teamMetrics.experts + project.teamMetrics.reviewers}{' '}
                                members
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-600">{project.estimatedCompletion}</span>
                            </div>
                          </motion.div>

                          {/* Hover Effect Overlay */}
                          <motion.div
                            className="absolute inset-0 bg-purple-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                            style={{ zIndex: -1 }}
                          />
                        </motion.div>
                      ))}
                  </div>

                  {/* Bottom Performance Summary */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.5, duration: 0.6 }}
                    className="mt-8 pt-6 border-t border-gray-200"
                  >
                    <div className="grid grid-cols-3 gap-8 text-center">
                      <div>
                        <p className="text-2xl font-bold text-purple-600">94.5%</p>
                        <p className="text-sm text-gray-600">Avg Quality</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">78%</p>
                        <p className="text-sm text-gray-600">Avg Progress</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-purple-600">Tomorrow</p>
                        <p className="text-sm text-gray-600">Next Delivery</p>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Active Projects Overview */}
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Active Project Stream</h2>
                    <Button
                      onClick={() => setSelectedView('projects')}
                      variant="link"
                      size="sm"
                      rightIcon={<ChevronRight className="w-4 h-4" />}
                      className="text-purple-600 hover:text-purple-700 text-sm font-medium p-0 h-auto"
                    >
                      Full Intelligence
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {projectMetrics
                      .filter((p) => p.status === 'active' || p.status === 'reviewing')
                      .map((project, index) => (
                        <motion.div
                          key={project.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:shadow-md transition-all duration-300 cursor-pointer"
                          onClick={() => openSidePanel('project-deep-dive', project)}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-gray-900">{project.projectCode}</h3>
                              <span
                                className={`px-3 py-1 text-xs rounded-full border ${getStatusIndicator(project.status)}`}
                              >
                                {project.currentPhase}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-sm font-medium ${getRiskColor(project.riskLevel)}`}
                              >
                                Risk: {project.riskLevel.toUpperCase()}
                              </span>
                              <ChevronRight className="w-4 h-4 text-gray-400" />
                            </div>
                          </div>

                          <div className="grid grid-cols-5 gap-4 text-sm">
                            <div>
                              <p className="text-2xl font-bold text-purple-600">
                                {project.progress}%
                              </p>
                              <p className="text-gray-600">Progress</p>
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-gray-900">
                                {project.qualityScore}%
                              </p>
                              <p className="text-gray-600">Quality</p>
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-gray-900">
                                {project.itemsCompleted.toLocaleString()}
                              </p>
                              <p className="text-gray-600">Items Done</p>
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-gray-900">
                                {project.teamMetrics.experts + project.teamMetrics.reviewers}
                              </p>
                              <p className="text-gray-600">Team Size</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {project.estimatedCompletion}
                              </p>
                              <p className="text-gray-600">ETA</p>
                            </div>
                          </div>

                          <div className="mt-3 text-xs text-gray-500">
                            Last Activity: {project.lastActivity} | {project.expertLevel} |{' '}
                            {project.complexity}
                          </div>
                        </motion.div>
                      ))}
                  </div>
                </div>

                {/* Quality Confidence Hero Section */}
                <div className="bg-white rounded-lg p-8 border border-gray-200 mb-6">
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Quality Confidence System
                    </h2>
                    <p className="text-gray-600">
                      Real-time quality intelligence with predictive analytics
                    </p>
                  </div>

                  {/* Hero Quality Confidence Meter */}
                  <div className="flex justify-center mb-12">
                    <motion.div className="relative">
                      {/* Main Confidence Arc */}
                      <svg className="w-64 h-64" viewBox="0 0 200 200">
                        {/* Background Arc */}
                        <path
                          d="M 30 170 A 70 70 0 1 1 170 170"
                          stroke="rgb(229 231 235)"
                          strokeWidth="12"
                          fill="none"
                          strokeLinecap="round"
                        />
                        {/* Animated Confidence Arc */}
                        <motion.path
                          d="M 30 170 A 70 70 0 1 1 170 170"
                          stroke="rgb(147 51 234)"
                          strokeWidth="12"
                          fill="none"
                          strokeLinecap="round"
                          strokeDasharray="439.8"
                          initial={{ strokeDashoffset: 439.8 }}
                          animate={{ strokeDashoffset: 439.8 * (1 - 0.972) }}
                          transition={{ duration: 2, ease: 'easeOut' }}
                        />
                      </svg>

                      {/* Center Content */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <motion.p
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 1, duration: 0.6 }}
                            className="text-5xl font-bold text-gray-900 mb-2"
                          >
                            97.2%
                          </motion.p>
                          <p className="text-lg text-purple-600 font-medium">EXCELLENT</p>
                          <p className="text-sm text-gray-500">Confidence</p>
                        </div>
                      </div>

                      {/* Pulsing Ring */}
                      <motion.div
                        className="absolute inset-8 border-2 border-purple-300 rounded-full"
                        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.1, 0.3] }}
                        transition={{ duration: 3, repeat: Infinity }}
                      />

                      {/* Quality Badge */}
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 1.5, duration: 0.8 }}
                        className="absolute top-4 right-4 w-12 h-12 bg-black rounded-full flex items-center justify-center"
                      >
                        <Shield className="w-6 h-6 text-white" />
                      </motion.div>
                    </motion.div>
                  </div>

                  {/* Three Confidence Pillars */}
                  <div className="grid grid-cols-3 gap-8">
                    {[
                      { label: 'AI Validation', value: '94%', icon: Brain, color: 'purple-600' },
                      { label: 'Human QA', value: '98%', icon: Eye, color: 'black' },
                      { label: 'Benchmarks', value: '96%', icon: Target, color: 'purple-700' },
                    ].map((pillar, index) => (
                      <motion.div
                        key={pillar.label}
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: index * 0.2 + 0.5, duration: 0.6 }}
                        className="text-center"
                      >
                        <div
                          className={`w-16 h-16 mx-auto mb-4 ${
                            pillar.color === 'black'
                              ? 'bg-black'
                              : `bg-${pillar.color.split('-')[0]}-100`
                          } rounded-lg flex items-center justify-center`}
                        >
                          <pillar.icon
                            className={`w-8 h-8 ${
                              pillar.color === 'black' ? 'text-white' : `text-${pillar.color}`
                            }`}
                          />
                        </div>
                        <p className="text-2xl font-bold text-gray-900 mb-1">{pillar.value}</p>
                        <p className="text-sm text-gray-600">{pillar.label}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Intelligence Cards Grid */}
                <div className="grid grid-cols-3 gap-6">
                  {/* Risk Intelligence Heat Map */}
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.5, duration: 0.6 }}
                    className="bg-white rounded-lg p-6 border border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all duration-300 cursor-pointer"
                    onClick={() => openSidePanel('quality-analysis')}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-3 bg-purple-100 rounded-lg">
                        <AlertTriangle className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Risk Intelligence</h3>
                        <p className="text-sm text-gray-600">Project risk monitoring</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {projectMetrics.slice(0, 3).map((project, i) => (
                        <div key={project.id} className="flex items-center gap-3">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">
                              {project.projectCode}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <div
                                className={`w-3 h-3 rounded-full ${
                                  project.riskLevel === 'low'
                                    ? 'bg-purple-500'
                                    : project.riskLevel === 'medium'
                                      ? 'bg-gray-400'
                                      : 'bg-black'
                                }`}
                              ></div>
                              <span className="text-xs text-gray-500 capitalize">
                                {project.riskLevel} Risk
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Team Performance Constellation */}
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.7, duration: 0.6 }}
                    className="bg-white rounded-lg p-6 border border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all duration-300 cursor-pointer"
                    onClick={() => openSidePanel('quality-analysis')}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-3 bg-purple-100 rounded-lg">
                        <Users className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Team Performance</h3>
                        <p className="text-sm text-gray-600">Workforce analytics</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-purple-600">12</p>
                        <p className="text-xs text-gray-600">Active Members</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                          <p className="text-lg font-bold text-gray-900">94%</p>
                          <p className="text-xs text-gray-600">Efficiency</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-gray-900">8.2h</p>
                          <p className="text-xs text-gray-600">Avg/Day</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Predictive Delivery Timeline */}
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.9, duration: 0.6 }}
                    className="bg-white rounded-lg p-6 border border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all duration-300 cursor-pointer"
                    onClick={() => openSidePanel('quality-analysis')}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-3 bg-purple-100 rounded-lg">
                        <Clock className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Delivery Forecast</h3>
                        <p className="text-sm text-gray-600">Smart predictions</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="text-center">
                        <p className="text-lg font-bold text-purple-600">Tomorrow 3:15 PM</p>
                        <p className="text-xs text-gray-600">Next Delivery</p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Confidence</span>
                          <span className="font-medium">95%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <motion.div
                            className="bg-purple-600 h-2 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: '95%' }}
                            transition={{ delay: 2.2, duration: 1 }}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {selectedView === 'projects' && (
              <motion.div
                key="projects"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="grid gap-6">
                  {projectMetrics.map((project, index) => (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white rounded-lg p-6 border border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all duration-300 cursor-pointer"
                      onClick={() => openSidePanel('project-deep-dive', project)}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <h3 className="text-xl font-semibold text-gray-900">
                            {project.projectCode}
                          </h3>
                          <span
                            className={`px-3 py-1 text-sm rounded-full border ${getStatusIndicator(project.status)}`}
                          >
                            {project.currentPhase}
                          </span>
                          <span
                            className={`text-sm font-medium ${getRiskColor(project.riskLevel)}`}
                          >
                            {project.riskLevel.toUpperCase()} RISK
                          </span>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>

                      <div className="grid grid-cols-4 gap-6 mb-6">
                        <div className="text-center">
                          <p className="text-3xl font-bold text-purple-600">{project.progress}%</p>
                          <p className="text-sm text-gray-600">Progress</p>
                        </div>
                        <div className="text-center">
                          <p className="text-3xl font-bold text-gray-900">
                            {project.qualityScore}%
                          </p>
                          <p className="text-sm text-gray-600">Quality Score</p>
                        </div>
                        <div className="text-center">
                          <p className="text-3xl font-bold text-gray-900">
                            {project.itemsCompleted.toLocaleString()}
                          </p>
                          <p className="text-sm text-gray-600">Items Completed</p>
                        </div>
                        <div className="text-center">
                          <p className="text-3xl font-bold text-gray-900">
                            {project.teamMetrics.experts +
                              project.teamMetrics.reviewers +
                              project.teamMetrics.validators}
                          </p>
                          <p className="text-sm text-gray-600">Team Members</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Quality Breakdown</h4>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Accuracy:</span>
                              <span className="font-medium">
                                {project.qualityBreakdown.accuracy}%
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Completeness:</span>
                              <span className="font-medium">
                                {project.qualityBreakdown.completeness}%
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Consistency:</span>
                              <span className="font-medium">
                                {project.qualityBreakdown.consistency}%
                              </span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Process Status</h4>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Annotation:</span>
                              <span className="font-medium">
                                {project.processSteps.annotation}%
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Review:</span>
                              <span className="font-medium">{project.processSteps.review}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Validation:</span>
                              <span className="font-medium">
                                {project.processSteps.validation}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-200 text-sm text-gray-600">
                        <div className="flex justify-between">
                          <span>ETA: {project.estimatedCompletion}</span>
                          <span>Last Activity: {project.lastActivity}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {selectedView === 'insights' && (
              <motion.div
                key="insights"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900 mb-6">
                    AI-Powered Quality Intelligence
                  </h2>

                  <div className="space-y-4">
                    {qualityInsights.map((insight, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors"
                      >
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-purple-100 rounded-lg">
                            <Brain className="w-5 h-5 text-purple-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded uppercase font-medium">
                                {insight.category}
                              </span>
                              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded font-medium">
                                {insight.confidence}% confidence
                              </span>
                              <span
                                className={`text-xs px-2 py-1 rounded font-medium ${
                                  insight.urgency === 'high'
                                    ? 'bg-black text-white'
                                    : insight.urgency === 'medium'
                                      ? 'bg-gray-200 text-gray-800'
                                      : 'bg-purple-100 text-purple-700'
                                }`}
                              >
                                {insight.urgency.toUpperCase()}
                              </span>
                            </div>
                            <h4 className="font-semibold text-gray-900 mb-2">{insight.insight}</h4>
                            <p className="text-sm text-gray-700">{insight.impact}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Enhanced Side Panel */}
      <AnimatePresence>
        {showSidePanel && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="w-96 bg-white border-l border-gray-200 overflow-y-auto shadow-xl"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  {activePanelContent === 'project-deep-dive' && 'Project Deep Dive'}
                  {activePanelContent === 'quality-analysis' && 'Quality Analysis'}
                  {activePanelContent === 'process-transparency' && 'Process Transparency'}
                  {activePanelContent === 'export-options' && 'Export Intelligence'}
                </h3>
                <Button
                  onClick={closeSidePanel}
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-gray-100"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </Button>
              </div>

              {activePanelContent === 'project-deep-dive' && selectedProject && (
                <div className="space-y-6">
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <h4 className="font-semibold text-purple-900 mb-2">
                      {selectedProject.projectCode}
                    </h4>
                    <p className="text-sm text-purple-800">
                      {selectedProject.expertLevel} • {selectedProject.complexity}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold text-purple-600">
                        {selectedProject.progress}%
                      </p>
                      <p className="text-xs text-gray-600">Progress</p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold text-gray-900">
                        {selectedProject.qualityScore}%
                      </p>
                      <p className="text-xs text-gray-600">Quality</p>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Quality Breakdown</h5>
                    <div className="space-y-3">
                      {Object.entries(selectedProject.qualityBreakdown).map(([key, value]) => (
                        <div key={key} className="flex justify-between items-center">
                          <span className="text-sm text-gray-600 capitalize">{key}</span>
                          <span className="text-sm font-semibold text-gray-900">{value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Process Pipeline</h5>
                    <div className="space-y-3">
                      {Object.entries(selectedProject.processSteps).map(([key, value]) => (
                        <div key={key} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600 capitalize">{key}</span>
                            <span className="font-medium">{value}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${value}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Team Composition</h5>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Domain Experts</span>
                        <span className="font-medium">{selectedProject.teamMetrics.experts}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Quality Reviewers</span>
                        <span className="font-medium">{selectedProject.teamMetrics.reviewers}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Validators</span>
                        <span className="font-medium">
                          {selectedProject.teamMetrics.validators}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <h5 className="font-medium text-gray-900 mb-2">Intelligence Actions</h5>
                    <div className="space-y-2">
                      <Button
                        onClick={() => setActivePanelContent('quality-analysis')}
                        variant="outline"
                        className="w-full justify-start p-3 h-auto hover:border-purple-300"
                      >
                        <div className="flex items-center gap-3">
                          <Microscope className="w-4 h-4 text-gray-600" />
                          <span className="text-sm font-medium">Deep Quality Analysis</span>
                        </div>
                      </Button>
                      <Button
                        onClick={() => setActivePanelContent('process-transparency')}
                        variant="outline"
                        className="w-full justify-start p-3 h-auto hover:border-purple-300"
                      >
                        <div className="flex items-center gap-3">
                          <Layers className="w-4 h-4 text-gray-600" />
                          <span className="text-sm font-medium">Process Transparency</span>
                        </div>
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {activePanelContent === 'quality-analysis' && (
                <div className="space-y-6">
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <h4 className="font-semibold text-purple-900 mb-2">
                      Advanced Quality Intelligence
                    </h4>
                    <p className="text-sm text-purple-800">
                      Real-time quality metrics and predictions
                    </p>
                  </div>

                  <div className="space-y-4">
                    {liveMetrics.map((metric, index) => (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {metric.icon}
                            <span className="font-medium text-gray-900">{metric.name}</span>
                          </div>
                          <span
                            className={`text-sm font-medium ${
                              metric.trend === 'up' ? 'text-purple-600' : 'text-gray-600'
                            }`}
                          >
                            {metric.change}
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900 mb-1">{metric.value}</div>
                        <div className="text-xs text-purple-600 font-medium">
                          {metric.prediction}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Quality Trends</h5>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="text-center">
                        <BarChart className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Advanced analytics visualization</p>
                        <p className="text-xs text-gray-500">
                          Interactive charts available in full export
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activePanelContent === 'process-transparency' && (
                <div className="space-y-6">
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <h4 className="font-semibold text-purple-900 mb-2">Process Transparency</h4>
                    <p className="text-sm text-purple-800">
                      Complete workflow visibility and accountability
                    </p>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Quality Assurance Steps</h5>
                    <div className="space-y-3">
                      {[
                        { step: 'Initial Annotation', status: 'completed', time: '2.3 hours avg' },
                        { step: 'Expert Review', status: 'active', time: '1.1 hours avg' },
                        { step: 'Cross-Validation', status: 'pending', time: '0.8 hours avg' },
                        { step: 'Final Validation', status: 'pending', time: '0.5 hours avg' },
                      ].map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg"
                        >
                          <div
                            className={`w-3 h-3 rounded-full ${
                              item.status === 'completed'
                                ? 'bg-purple-600'
                                : item.status === 'active'
                                  ? 'bg-purple-300 animate-pulse'
                                  : 'bg-gray-300'
                            }`}
                          ></div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{item.step}</p>
                            <p className="text-xs text-gray-600">{item.time}</p>
                          </div>
                          <span
                            className={`text-xs px-2 py-1 rounded ${
                              item.status === 'completed'
                                ? 'bg-purple-100 text-purple-700'
                                : item.status === 'active'
                                  ? 'bg-gray-100 text-gray-700'
                                  : 'bg-gray-50 text-gray-500'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Expert Validation</h5>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="text-center">
                        <Award className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-900">Domain Expert Certified</p>
                        <p className="text-xs text-gray-600">
                          All annotations verified by certified domain experts
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activePanelContent === 'export-options' && (
                <div className="space-y-6">
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <h4 className="font-semibold text-purple-900 mb-2">Export Intelligence</h4>
                    <p className="text-sm text-purple-800">
                      Share professional reports and insights
                    </p>
                  </div>

                  <div className="space-y-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors"
                    >
                      <Mail className="w-5 h-5 text-gray-600" />
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Executive Summary</p>
                        <p className="text-sm text-gray-600">
                          High-level progress and quality overview
                        </p>
                      </div>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors"
                    >
                      <FileText className="w-5 h-5 text-gray-600" />
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Detailed Analytics</p>
                        <p className="text-sm text-gray-600">
                          Complete metrics and process transparency
                        </p>
                      </div>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors"
                    >
                      <ExternalLink className="w-5 h-5 text-gray-600" />
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Secure Dashboard Link</p>
                        <p className="text-sm text-gray-600">
                          Real-time access with authentication
                        </p>
                      </div>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors"
                    >
                      <Download className="w-5 h-5 text-gray-600" />
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Data Export Package</p>
                        <p className="text-sm text-gray-600">
                          Complete data and documentation bundle
                        </p>
                      </div>
                    </motion.button>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <h5 className="font-medium text-gray-900 mb-3">Communication Preferences</h5>
                    <div className="space-y-2 text-sm">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded border-gray-300" defaultChecked />
                        <span>Include quality breakdown</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded border-gray-300" defaultChecked />
                        <span>Include timeline predictions</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded border-gray-300" />
                        <span>Include team details</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded border-gray-300" />
                        <span>Include process transparency</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
