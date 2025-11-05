import React, { useState } from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Bell,
  Bot,
  Brain,
  CheckCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code,
  Copy,
  Cpu,
  Database,
  DollarSign,
  Download,
  Eye,
  FileCheck,
  Filter,
  Gauge,
  GitBranch,
  HardDrive,
  Info,
  Layers,
  LineChart,
  MemoryStick,
  Monitor,
  MoreVertical,
  PieChart,
  Play,
  Plus,
  Power,
  Radio,
  Search,
  Server,
  Settings,
  Shield,
  Signal,
  Sparkles,
  Star,
  Target,
  Timer,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
  Wifi,
  XCircle,
  Zap,
} from 'lucide-react';

interface ProcessingCapability {
  name: string;
  description: string;
  icon: React.ElementType;
  performance: {
    speed: number; // items/minute
    accuracy: number; // percentage
  };
}

interface PerformanceMetric {
  timestamp: string;
  value: number;
}

interface ResourceUsage {
  cpu: number; // percentage
  memory: number; // percentage
  storage: number; // percentage
  bandwidth: number; // MB/s
}

interface SLAMetrics {
  availability: number; // percentage
  responseTime: number; // milliseconds
  errorRate: number; // percentage
  throughput: number; // requests per minute
  compliance: 'green' | 'yellow' | 'red';
}

interface AIAgent {
  id: string;
  name: string;
  type: 'processing' | 'quality' | 'orchestrator';
  description: string;
  icon: React.ElementType;
  status: 'active' | 'idle' | 'training';
  featured?: boolean;
  rating?: number;
  uses?: number;
  downloads?: number;
  capabilities: ProcessingCapability[];
  integrations: {
    inputs: string[];
    outputs: string[];
    linkedRubrics: string[];
  };
  performance: {
    uptime: number;
    processedToday: number;
    avgProcessingTime: number;
    successRate: number;
    trend?: 'up' | 'down' | 'neutral';
    // Enhanced performance data
    last24Hours: PerformanceMetric[];
    last7Days: PerformanceMetric[];
    resourceUsage: ResourceUsage;
    sla: SLAMetrics;
    alerts: number;
    warningsCount: number;
  };
  configuration: {
    model: string;
    threshold: number;
    batchSize: number;
  };
  roi?: string;
  costSavings?: string;

  // Selection reasoning for explanations
  selectionReasoning?: {
    sourceRequirements: string[];
    capabilityMatch: number;
    confidence: number;
    qualityImpact: string;
    alternatives: {
      agent: string;
      matchScore: number;
      tradeoffs: string[];
    }[];
  };

  // Enhanced marketplace metrics
  learningMetrics?: {
    learningVelocity: number; // how quickly it improves
    adaptability: number; // how well it adapts to new patterns
    knowledgeTransfer: number; // how well it transfers learning between projects
    errorReduction: number; // error reduction achieved
    humanFeedbackIncorporation: number; // how well it learns from human feedback
  };

  crossProjectPerformance?: {
    projectsUsed: number;
    averageImpact: number;
    successRate: number;
    commonUseCase: string;
  };

  collaboration?: {
    worksWellWith: string[]; // agent names that collaborate well
    conflictsWith: string[]; // agent names that don't collaborate well
    handoffEfficiency: number; // how efficiently it hands off to humans/other agents
    teamImpact: number; // impact on overall team performance
  };

  explainability?: {
    decisionTransparency: number; // how explainable its decisions are
    assumptionClarity: number; // how clear its assumptions are
    confidenceCalibration: number; // how well-calibrated its confidence is
    humanInterpretability: number; // how easily humans understand its outputs
  };
}

interface QualityAgent {
  id: string;
  name: string;
  validationFunction: string;
  description: string;
  triggeredBy: string[];
  qualityChecks: {
    name: string;
    type: 'automated' | 'manual' | 'hybrid';
    frequency: string;
  }[];
}

// Performance Dashboard Components
const PerformanceMetricCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  color?: string;
  subtitle?: string;
}> = ({ title, value, icon, trend, color = 'purple', subtitle }) => {
  const getTrendIcon = () => {
    if (trend === 'up') return <TrendingUp className="w-3 h-3 text-purple-600" />;
    if (trend === 'down') return <TrendingDown className="w-3 h-3 text-purple-500" />;
    return null;
  };

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className={`p-2 rounded-lg bg-${color}-50`}>{icon}</div>
        {getTrendIcon()}
      </div>
      <div className="space-y-1">
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        <div className="text-sm text-gray-600">{title}</div>
        {subtitle && <div className="text-xs text-gray-500">{subtitle}</div>}
      </div>
    </div>
  );
};

const ResourceUsageChart: React.FC<{ usage: ResourceUsage; agentName: string }> = ({
  usage,
  agentName,
}) => {
  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
      <h4 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
        <Server className="w-4 h-4 text-purple-600" />
        Resource Usage - {agentName}
      </h4>
      <div className="space-y-3">
        {Object.entries(usage).map(([key, value]) => (
          <div key={key} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="capitalize text-gray-600">{key}</span>
              <span className="font-medium">
                {value}
                {key === 'bandwidth' ? ' MB/s' : '%'}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  value > 80 ? 'bg-purple-500' : value > 60 ? 'bg-purple-500' : 'bg-purple-500'
                }`}
                style={{ width: `${key === 'bandwidth' ? (value / 100) * 100 : value}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const SLAComplianceIndicator: React.FC<{ sla: SLAMetrics; agentName: string }> = ({
  sla,
  agentName,
}) => {
  const getComplianceColor = (compliance: string) => {
    switch (compliance) {
      case 'green':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'yellow':
        return 'bg-purple-100 text-purple-400 border-purple-200';
      case 'red':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-medium text-gray-900 flex items-center gap-2">
          <Shield className="w-4 h-4 text-purple-600" />
          SLA Compliance - {agentName}
        </h4>
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium border ${getComplianceColor(sla.compliance)}`}
        >
          {sla.compliance.toUpperCase()}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <div className="text-xs text-gray-600">Availability</div>
          <div className="text-lg font-semibold">{sla.availability}%</div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-gray-600">Response Time</div>
          <div className="text-lg font-semibold">{sla.responseTime}ms</div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-gray-600">Error Rate</div>
          <div className="text-lg font-semibold">{sla.errorRate}%</div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-gray-600">Throughput</div>
          <div className="text-lg font-semibold">{sla.throughput} rpm</div>
        </div>
      </div>
    </div>
  );
};

const LearningMetricsCard: React.FC<{ metrics: any; agentName: string }> = ({
  metrics,
  agentName,
}) => {
  const getMetricColor = (value: number) => {
    if (value >= 0.8) return 'text-purple-600';
    if (value >= 0.6) return 'text-purple-400';
    return 'text-purple-600';
  };

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
      <h4 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
        <Brain className="w-4 h-4 text-purple-600" />
        Learning Intelligence - {agentName}
      </h4>
      <div className="grid grid-cols-1 gap-3">
        {Object.entries(metrics).map(([key, value]) => (
          <div key={key} className="flex justify-between items-center">
            <span className="text-sm text-gray-600 capitalize">
              {key.replace(/([A-Z])/g, ' $1').trim()}
            </span>
            <div className="flex items-center gap-2">
              <span className={`font-semibold ${getMetricColor(value as number)}`}>
                {Math.round((value as number) * 100)}%
              </span>
              <div className="w-16 bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    (value as number) >= 0.8
                      ? 'bg-purple-500'
                      : (value as number) >= 0.6
                        ? 'bg-purple-500'
                        : 'bg-purple-500'
                  }`}
                  style={{ width: `${(value as number) * 100}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CollaborationMetricsCard: React.FC<{ collaboration: any; agentName: string }> = ({
  collaboration,
  agentName,
}) => {
  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
      <h4 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
        <Users className="w-4 h-4 text-purple-600" />
        Team Collaboration - {agentName}
      </h4>
      <div className="space-y-4">
        <div>
          <div className="text-sm text-gray-600 mb-2">Works Well With</div>
          <div className="flex flex-wrap gap-1">
            {collaboration.worksWellWith.map((agent: string) => (
              <span
                key={agent}
                className="px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded-full"
              >
                {agent}
              </span>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-gray-600">Handoff Efficiency</div>
            <div className="text-lg font-semibold text-purple-600">
              {Math.round(collaboration.handoffEfficiency * 100)}%
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-600">Team Impact</div>
            <div className="text-lg font-semibold text-purple-600">
              {Math.round(collaboration.teamImpact * 100)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CrossProjectPerformanceCard: React.FC<{ performance: any; agentName: string }> = ({
  performance,
  agentName,
}) => {
  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
      <h4 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
        <BarChart3 className="w-4 h-4 text-purple-600" />
        Cross-Project Impact - {agentName}
      </h4>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-gray-600">Projects Used</div>
            <div className="text-lg font-semibold">{performance.projectsUsed}</div>
          </div>
          <div>
            <div className="text-xs text-gray-600">Success Rate</div>
            <div className="text-lg font-semibold text-purple-600">
              {Math.round(performance.successRate * 100)}%
            </div>
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-600 mb-1">Average Impact</div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-purple-500 h-2 rounded-full"
              style={{ width: `${performance.averageImpact * 100}%` }}
            />
          </div>
          <div className="text-sm text-purple-600 font-medium mt-1">
            {Math.round(performance.averageImpact * 100)}% improvement
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-600">Common Use Case</div>
          <div className="text-sm text-gray-900">{performance.commonUseCase}</div>
        </div>
      </div>
    </div>
  );
};

// Enhanced Agent Card Component
const EnhancedAgentCard: React.FC<{
  agent: AIAgent;
  isSelected: boolean;
  onSelect: () => void;
  onDeploy: () => void;
  onPreview: () => void;
  isFeatured?: boolean;
}> = ({ agent, isSelected, onSelect, onDeploy, onPreview, isFeatured = false }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showReasoning, setShowReasoning] = useState(false);

  const getStatusColor = (status: AIAgent['status']) => {
    switch (status) {
      case 'active':
        return 'bg-purple-50 text-purple-700 border-purple-300';
      case 'idle':
        return 'bg-gray-50 text-gray-700 border-gray-300';
      case 'training':
        return 'bg-purple-100 text-purple-800 border-purple-400';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-300';
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 95) return 'text-purple-700 bg-purple-50';
    if (accuracy >= 85) return 'text-purple-600 bg-purple-100';
    return 'text-purple-500 bg-purple-200';
  };

  const renderStars = (rating: number = 4.5) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < Math.floor(rating)
            ? 'fill-purple-500 text-purple-500'
            : i < rating
              ? 'fill-purple-500/50 text-purple-500'
              : 'text-gray-300'
        }`}
      />
    ));
  };

  const getTrendIcon = () => {
    if (agent.performance.trend === 'up') {
      return <TrendingUp className="w-3 h-3 text-purple-600" />;
    } else if (agent.performance.trend === 'down') {
      return <TrendingDown className="w-3 h-3 text-purple-400" />;
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      onClick={onPreview}
      className={`relative bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 overflow-hidden border cursor-pointer ${
        isSelected ? 'border-purple-500 bg-purple-50/30' : 'border-gray-200'
      } ${isFeatured ? 'ring-2 ring-purple-500/20' : ''}`}
    >

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <div
            className={`w-16 h-16 rounded-xl flex items-center justify-center ${
              agent.type === 'processing'
                ? 'bg-purple-100'
                : agent.type === 'quality'
                  ? 'bg-purple-200'
                  : 'bg-purple-150'
            }`}
          >
            <agent.icon
              className={`w-8 h-8 ${
                agent.type === 'processing'
                  ? 'text-purple-600'
                  : agent.type === 'quality'
                    ? 'text-purple-700'
                    : 'text-purple-800'
              }`}
            />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-semibold text-gray-900">{agent.name}</h3>
              {agent.featured && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Featured
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 line-clamp-2">{agent.description}</p>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">Accuracy</span>
              <div
                className={`px-2 py-0.5 rounded text-xs font-medium ${getAccuracyColor(agent.performance.successRate)}`}
              >
                {agent.performance.successRate}%
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">Speed</span>
              <div className="flex items-center gap-1">
                <span className="text-xs font-medium">{agent.performance.avgProcessingTime}s</span>
                {getTrendIcon()}
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">Processed</span>
              <span className="text-xs font-medium">
                {agent.performance.processedToday > 1000
                  ? `${(agent.performance.processedToday / 1000).toFixed(1)}K`
                  : agent.performance.processedToday}
                /day
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">Uptime</span>
              <span className="text-xs font-medium text-purple-600">
                {agent.performance.uptime}%
              </span>
            </div>
          </div>
        </div>

        {/* Progress bar for processing capacity */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-600">Processing Capacity</span>
            <span className="text-xs text-gray-600">
              {Math.round((agent.performance.processedToday / 20000) * 100)}%
            </span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${Math.min((agent.performance.processedToday / 20000) * 100, 100)}%`,
              }}
              className="h-full bg-gradient-to-r from-purple-500 to-purple-600"
            />
          </div>
        </div>

        {/* Marketplace Metrics */}
        {agent.learningMetrics && (
          <div className="mb-4 py-3 border-t border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-gray-900">Learning Intelligence</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-600">Learning Velocity</span>
                <span className="font-medium text-purple-600">
                  {Math.round(agent.learningMetrics.learningVelocity * 100)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Adaptability</span>
                <span className="font-medium text-purple-600">
                  {Math.round(agent.learningMetrics.adaptability * 100)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Knowledge Transfer</span>
                <span className="font-medium text-purple-600">
                  {Math.round(agent.learningMetrics.knowledgeTransfer * 100)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Error Reduction</span>
                <span className="font-medium text-purple-600">
                  {Math.round(agent.learningMetrics.errorReduction * 100)}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Cross-Project Performance */}
        {agent.crossProjectPerformance && (
          <div className="mb-4 py-3 border-t border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-gray-900">Cross-Project Impact</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-600">Projects Used</span>
                <span className="font-medium">{agent.crossProjectPerformance.projectsUsed}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Success Rate</span>
                <span className="font-medium text-purple-600">
                  {Math.round(agent.crossProjectPerformance.successRate * 100)}%
                </span>
              </div>
              <div className="col-span-2">
                <div className="flex justify-between mb-1">
                  <span className="text-gray-600">Average Impact</span>
                  <span className="font-medium text-purple-600">
                    {Math.round(agent.crossProjectPerformance.averageImpact * 100)}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-gray-200 rounded-full">
                  <div
                    className="h-1.5 bg-purple-500 rounded-full"
                    style={{ width: `${agent.crossProjectPerformance.averageImpact * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Rating and Usage */}
        {(agent.rating || agent.uses) && (
          <div className="flex items-center justify-between mb-4 py-3 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <div className="flex items-center">{renderStars(agent.rating || 4.5)}</div>
              <span className="text-sm font-medium text-gray-700">{agent.rating || 4.5}/5</span>
            </div>
            <div className="flex items-center gap-4">
              {agent.uses && (
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  <span>{agent.uses.toLocaleString()} uses</span>
                </div>
              )}
              {agent.downloads && (
                <div className="flex items-center gap-1 text-sm text-purple-600">
                  <Download className="w-4 h-4" />
                  <span className="font-medium">{agent.downloads.toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Capabilities Preview */}
        {agent.capabilities && Array.isArray(agent.capabilities) && agent.capabilities.length > 0 && (
          <div className="mb-4">
            <h4 className="text-xs font-medium text-gray-700 mb-2">Key Capabilities</h4>
            <div className="flex flex-wrap gap-2">
              {agent.capabilities.slice(0, 3).map((cap, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                >
                  <Brain className="w-3 h-3 mr-1" />
                  {typeof cap === 'string' ? cap : cap.name}
                </span>
              ))}
              {agent.capabilities.length > 3 && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-500">
                  +{agent.capabilities.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Selection Reasoning Section */}
        {agent.selectionReasoning && (
          <div className="mb-4 border-t border-gray-100 pt-4">
            <button
              onClick={() => setShowReasoning(!showReasoning)}
              className="flex items-center justify-between w-full text-left hover:bg-gray-50 -mx-2 px-2 py-1 rounded transition-colors"
            >
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-gray-900">Why this agent?</span>
              </div>
              <motion.div
                animate={{ rotate: showReasoning ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </motion.div>
            </button>

            <AnimatePresence>
              {showReasoning && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-3 space-y-3"
                >
                  <div className="bg-purple-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="w-4 h-4 text-purple-600" />
                      <h5 className="text-sm font-medium text-purple-900">Match Score</h5>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="text-xs text-purple-700">Capability Match</div>
                        <div className="text-lg font-bold text-purple-900">{agent.selectionReasoning.capabilityMatch}%</div>
                      </div>
                      <div>
                        <div className="text-xs text-purple-700">Confidence</div>
                        <div className="text-lg font-bold text-purple-900">{agent.selectionReasoning.confidence}%</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-purple-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-4 h-4 text-purple-600" />
                      <h5 className="text-sm font-medium text-purple-900">Quality Impact</h5>
                    </div>
                    <p className="text-sm text-purple-800 leading-relaxed">{agent.selectionReasoning.qualityImpact}</p>
                  </div>

                  {agent.selectionReasoning.alternatives.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertCircle className="w-4 h-4 text-gray-600" />
                        <h5 className="text-sm font-medium text-gray-700">Alternative Considered</h5>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">{agent.selectionReasoning.alternatives[0].agent}</span>
                          <span className="text-sm font-medium text-gray-600">{agent.selectionReasoning.alternatives[0].matchScore}% match</span>
                        </div>
                        <div className="text-xs text-gray-600">
                          {agent.selectionReasoning.alternatives[0].tradeoffs.join(', ')}
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* ROI Information */}
        {agent.roi && (
          <div className="flex items-center justify-between py-2 px-3 bg-purple-50 rounded-lg mb-4">
            <span className="text-xs text-gray-600">Estimated ROI</span>
            <span className="text-sm font-semibold text-purple-700">{agent.roi}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDeploy();
            }}
            className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4" />
            {agent.status === 'active' ? 'Redeploy' : 'Deploy'}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPreview();
            }}
            className="px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Preview
          </button>
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowDropdown(!showDropdown);
              }}
              className="p-2 border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {showDropdown && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  Configure
                </button>
                <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2">
                  <Copy className="w-4 h-4" />
                  Clone
                </button>
                <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-purple-600">
                  <Trash2 className="w-4 h-4" />
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Selection indicator */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className={`absolute top-4 left-4 w-6 h-6 rounded-full border-2 transition-all ${
            isSelected
              ? 'bg-purple-600 border-purple-600'
              : 'bg-white border-gray-300 hover:border-purple-400'
          }`}
        >
          {isSelected && <CheckCircle className="w-3 h-3 text-white mx-auto" />}
        </button>
      </div>

      {/* Quick action overlay on hover */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white/95 to-transparent opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
        <div className="flex items-center justify-end gap-2 pointer-events-auto">
          <button className="p-1.5 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <BarChart3 className="w-4 h-4 text-gray-600" />
          </button>
          <button className="p-1.5 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <Code className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// Mock data with enhanced information
const enhancedMockAgents: AIAgent[] = [
  {
    id: 'category-classifier',
    name: 'Smart Product Categorizer',
    type: 'processing',
    description:
      'I help e-commerce teams organize products 4x faster by automatically categorizing items with 96.8% accuracy, reducing manual catalog management from hours to minutes.',
    icon: Target,
    status: 'active',
    featured: true,
    rating: 4.9,
    uses: 14000,
    downloads: 12543,
    capabilities: [
      {
        name: 'Category Assignment',
        description: 'Assigns products to specific marketplace categories',
        icon: Target,
        performance: { speed: 180, accuracy: 96.8 },
      },
      {
        name: 'Multi-Category Resolution',
        description: 'Handles products that fit multiple categories',
        icon: GitBranch,
        performance: { speed: 120, accuracy: 94.2 },
      },
      {
        name: 'Category Confidence Scoring',
        description: 'Provides confidence scores for classifications',
        icon: BarChart3,
        performance: { speed: 250, accuracy: 98.1 },
      },
    ],
    integrations: {
      inputs: ['Product Data', 'Images', 'Descriptions'],
      outputs: ['Browse Nodes', 'Confidence Scores', 'Alternative Categories'],
      linkedRubrics: ['category-accuracy', 'classification-speed'],
    },
    performance: {
      uptime: 99.2,
      processedToday: 14000,
      avgProcessingTime: 2.1,
      successRate: 96.8,
      trend: 'up',
      // Enhanced performance data
      last24Hours: [
        { timestamp: '00:00', value: 96.2 },
        { timestamp: '04:00', value: 96.8 },
        { timestamp: '08:00', value: 97.1 },
        { timestamp: '12:00', value: 96.8 },
        { timestamp: '16:00', value: 97.3 },
        { timestamp: '20:00', value: 96.8 },
      ],
      last7Days: [
        { timestamp: '2024-09-24', value: 96.1 },
        { timestamp: '2024-09-25', value: 96.5 },
        { timestamp: '2024-09-26', value: 96.8 },
        { timestamp: '2024-09-27', value: 97.0 },
        { timestamp: '2024-09-28', value: 96.8 },
        { timestamp: '2024-09-29', value: 97.2 },
        { timestamp: '2024-09-30', value: 96.8 },
      ],
      resourceUsage: {
        cpu: 72,
        memory: 65,
        storage: 45,
        bandwidth: 23.4,
      },
      sla: {
        availability: 99.2,
        responseTime: 2100,
        errorRate: 3.2,
        throughput: 180,
        compliance: 'green',
      },
      alerts: 1,
      warningsCount: 3,
    },
    configuration: {
      model: 'CategoryNetV4',
      threshold: 0.78,
      batchSize: 100,
    },
    roi: '$15M/year',
    costSavings: '340% throughput increase',

    // Enhanced marketplace metrics
    learningMetrics: {
      learningVelocity: 0.92,
      adaptability: 0.88,
      knowledgeTransfer: 0.85,
      errorReduction: 0.78,
      humanFeedbackIncorporation: 0.91,
    },

    crossProjectPerformance: {
      projectsUsed: 34,
      averageImpact: 0.82,
      successRate: 0.94,
      commonUseCase: 'E-commerce product categorization and catalog management',
    },

    collaboration: {
      worksWellWith: ['Product Title Optimizer', 'Inventory Tracker', 'Quality Validator'],
      conflictsWith: [],
      handoffEfficiency: 0.89,
      teamImpact: 0.85,
    },

    explainability: {
      decisionTransparency: 0.87,
      assumptionClarity: 0.83,
      confidenceCalibration: 0.92,
      humanInterpretability: 0.88,
    },
  },
  {
    id: 'title-validator',
    name: 'Product Title Optimizer',
    type: 'quality',
    description:
      'I help sellers create compliant product titles that increase visibility by 65% while ensuring 100% marketplace policy compliance, preventing costly listing rejections.',
    icon: Eye,
    status: 'active',
    rating: 4.7,
    uses: 2300,
    downloads: 8967,
    capabilities: [
      {
        name: 'Misleading Content Detection',
        description: 'Identifies potentially misleading product titles',
        icon: AlertTriangle,
        performance: { speed: 120, accuracy: 94.2 },
      },
      {
        name: 'Keyword Stuffing Analysis',
        description: 'Detects excessive keyword usage in titles',
        icon: Search,
        performance: { speed: 200, accuracy: 96.1 },
      },
      {
        name: 'Policy Compliance Check',
        description: 'Validates titles against marketplace policies',
        icon: Shield,
        performance: { speed: 150, accuracy: 92.8 },
      },
    ],
    integrations: {
      inputs: ['Product Titles', 'Marketplace Policies', 'Historical Violations'],
      outputs: ['Compliance Scores', 'Policy Flags', 'Improvement Suggestions'],
      linkedRubrics: ['title-accuracy', 'policy-compliance'],
    },
    performance: {
      uptime: 98.8,
      processedToday: 2300,
      avgProcessingTime: 0.8,
      successRate: 94.2,
      trend: 'up',
      // Enhanced performance data
      last24Hours: [
        { timestamp: '00:00', value: 94.1 },
        { timestamp: '04:00', value: 94.5 },
        { timestamp: '08:00', value: 94.8 },
        { timestamp: '12:00', value: 94.2 },
        { timestamp: '16:00', value: 94.0 },
        { timestamp: '20:00', value: 94.2 },
      ],
      last7Days: [
        { timestamp: '2024-09-24', value: 93.8 },
        { timestamp: '2024-09-25', value: 94.1 },
        { timestamp: '2024-09-26', value: 94.2 },
        { timestamp: '2024-09-27', value: 94.5 },
        { timestamp: '2024-09-28', value: 94.2 },
        { timestamp: '2024-09-29', value: 94.4 },
        { timestamp: '2024-09-30', value: 94.2 },
      ],
      resourceUsage: {
        cpu: 45,
        memory: 38,
        storage: 22,
        bandwidth: 12.8,
      },
      sla: {
        availability: 98.8,
        responseTime: 800,
        errorRate: 5.8,
        throughput: 320,
        compliance: 'yellow',
      },
      alerts: 2,
      warningsCount: 5,
    },
    configuration: {
      model: 'TitleValidatorV3',
      threshold: 0.85,
      batchSize: 50,
    },
    roi: '$2.3M/year',
    costSavings: '85% automation',

    // Enhanced marketplace metrics
    learningMetrics: {
      learningVelocity: 0.87,
      adaptability: 0.92,
      knowledgeTransfer: 0.78,
      errorReduction: 0.65,
      humanFeedbackIncorporation: 0.89,
    },

    crossProjectPerformance: {
      projectsUsed: 23,
      averageImpact: 0.73,
      successRate: 0.91,
      commonUseCase: 'E-commerce title optimization and policy compliance',
    },

    collaboration: {
      worksWellWith: ['Smart Product Categorizer', 'Content Validator', 'Policy Checker'],
      conflictsWith: [],
      handoffEfficiency: 0.85,
      teamImpact: 0.78,
    },

    explainability: {
      decisionTransparency: 0.88,
      assumptionClarity: 0.82,
      confidenceCalibration: 0.91,
      humanInterpretability: 0.86,
    },
  },
  {
    id: 'workflow-orchestrator',
    name: 'Smart Workflow Manager',
    type: 'orchestrator',
    description:
      'I help teams coordinate complex annotation projects 10x faster by automatically managing task routing, quality checks, and deadline tracking, eliminating project bottlenecks.',
    icon: Brain,
    status: 'active',
    featured: true,
    rating: 5.0,
    uses: 3421,
    downloads: 15642,
    capabilities: [
      {
        name: 'Agent Coordination',
        description: 'Manages communication between all agents',
        icon: Users,
        performance: { speed: 2000, accuracy: 99.9 },
      },
      {
        name: 'Workflow Planning',
        description: 'Creates optimal execution plans',
        icon: GitBranch,
        performance: { speed: 50, accuracy: 94 },
      },
      {
        name: 'Error Recovery',
        description: 'Handles failures and retries gracefully',
        icon: Shield,
        performance: { speed: 100, accuracy: 98 },
      },
    ],
    integrations: {
      inputs: ['All Agent Outputs', 'System Status', 'User Requests'],
      outputs: ['Workflow Plans', 'Execution Status', 'Reports'],
      linkedRubrics: ['all'],
    },
    performance: {
      uptime: 99.99,
      processedToday: 3421,
      avgProcessingTime: 0.1,
      successRate: 99.5,
      trend: 'up',
      last24Hours: [
        { timestamp: '00:00', value: 99.5 },
        { timestamp: '04:00', value: 99.6 },
        { timestamp: '08:00', value: 99.5 },
        { timestamp: '12:00', value: 99.7 },
        { timestamp: '16:00', value: 99.5 },
        { timestamp: '20:00', value: 99.5 },
      ],
      last7Days: [
        { timestamp: '2024-09-24', value: 99.3 },
        { timestamp: '2024-09-25', value: 99.4 },
        { timestamp: '2024-09-26', value: 99.5 },
        { timestamp: '2024-09-27', value: 99.6 },
        { timestamp: '2024-09-28', value: 99.5 },
        { timestamp: '2024-09-29', value: 99.5 },
        { timestamp: '2024-09-30', value: 99.5 },
      ],
      resourceUsage: {
        cpu: 25,
        memory: 30,
        storage: 15,
        bandwidth: 8.2,
      },
      sla: {
        availability: 99.99,
        responseTime: 100,
        errorRate: 0.5,
        throughput: 450,
        compliance: 'green',
      },
      alerts: 0,
      warningsCount: 1,
    },
    configuration: {
      model: 'OrchestratorV4',
      threshold: 0.99,
      batchSize: 1000,
    },
    roi: '$125K/month',
    costSavings: '85% efficiency gain',
  },
  {
    id: 'brand-compliance',
    name: 'Brand Compliance Checker',
    type: 'quality',
    description:
      'Validates brand authenticity and compliance with marketplace brand protection policies',
    icon: Shield,
    status: 'active',
    rating: 4.8,
    uses: 1850,
    capabilities: [
      {
        name: 'Brand Authorization Check',
        description: 'Verifies seller authorization for brand products',
        icon: Shield,
        performance: { speed: 90, accuracy: 97.8 },
      },
      {
        name: 'Trademark Violation Detection',
        description: 'Identifies potential trademark infringements',
        icon: AlertTriangle,
        performance: { speed: 150, accuracy: 95.2 },
      },
      {
        name: 'Product Authenticity Scoring',
        description: 'Scores product authenticity based on multiple factors',
        icon: CheckCircle,
        performance: { speed: 120, accuracy: 94.6 },
      },
    ],
    integrations: {
      inputs: ['Brand Registry', 'Product Details', 'Seller Information'],
      outputs: ['Compliance Score', 'Brand Flags', 'Risk Assessment'],
      linkedRubrics: ['brand-protection', 'trademark-compliance'],
    },
    performance: {
      uptime: 99.1,
      processedToday: 1850,
      avgProcessingTime: 3.2,
      successRate: 96.2,
      trend: 'up',
      last24Hours: [
        { timestamp: '00:00', value: 96.1 },
        { timestamp: '04:00', value: 96.3 },
        { timestamp: '08:00', value: 96.2 },
        { timestamp: '12:00', value: 96.4 },
        { timestamp: '16:00', value: 96.2 },
        { timestamp: '20:00', value: 96.2 },
      ],
      last7Days: [
        { timestamp: '2024-09-24', value: 95.9 },
        { timestamp: '2024-09-25', value: 96.0 },
        { timestamp: '2024-09-26', value: 96.2 },
        { timestamp: '2024-09-27', value: 96.3 },
        { timestamp: '2024-09-28', value: 96.2 },
        { timestamp: '2024-09-29', value: 96.1 },
        { timestamp: '2024-09-30', value: 96.2 },
      ],
      resourceUsage: {
        cpu: 55,
        memory: 48,
        storage: 25,
        bandwidth: 12.5,
      },
      sla: {
        availability: 99.1,
        responseTime: 3200,
        errorRate: 3.8,
        throughput: 95,
        compliance: 'green',
      },
      alerts: 2,
      warningsCount: 3,
    },
    configuration: {
      model: 'BrandGuardianV2',
      threshold: 0.88,
      batchSize: 40,
    },
    roi: '$8.5M/year',
    costSavings: '92% automation',
  },
  {
    id: 'image-quality',
    name: 'Image Quality Validator',
    type: 'processing',
    description: 'Ensures product images meet marketplace technical and quality standards',
    icon: Eye,
    status: 'active',
    rating: 4.6,
    uses: 8920,
    capabilities: [
      {
        name: 'Image Resolution Check',
        description: 'Validates minimum resolution requirements (1000x1000px)',
        icon: Settings,
        performance: { speed: 300, accuracy: 99.1 },
      },
      {
        name: 'Background Analysis',
        description: 'Ensures pure white backgrounds for main images',
        icon: Filter,
        performance: { speed: 250, accuracy: 97.3 },
      },
      {
        name: 'Product Coverage Detection',
        description: 'Validates product occupies 85% of image frame',
        icon: Target,
        performance: { speed: 180, accuracy: 95.8 },
      },
    ],
    integrations: {
      inputs: ['Product Images', 'Marketplace Guidelines', 'Category Requirements'],
      outputs: ['Quality Score', 'Compliance Flags', 'Improvement Suggestions'],
      linkedRubrics: ['image-standards', 'visual-quality'],
    },
    performance: {
      uptime: 98.7,
      processedToday: 8920,
      avgProcessingTime: 1.8,
      successRate: 97.4,
      trend: 'up',
      last24Hours: [
        { timestamp: '00:00', value: 97.2 },
        { timestamp: '04:00', value: 97.5 },
        { timestamp: '08:00', value: 97.4 },
        { timestamp: '12:00', value: 97.6 },
        { timestamp: '16:00', value: 97.4 },
        { timestamp: '20:00', value: 97.4 },
      ],
      last7Days: [
        { timestamp: '2024-09-24', value: 97.1 },
        { timestamp: '2024-09-25', value: 97.2 },
        { timestamp: '2024-09-26', value: 97.4 },
        { timestamp: '2024-09-27', value: 97.5 },
        { timestamp: '2024-09-28', value: 97.4 },
        { timestamp: '2024-09-29', value: 97.3 },
        { timestamp: '2024-09-30', value: 97.4 },
      ],
      resourceUsage: {
        cpu: 78,
        memory: 85,
        storage: 42,
        bandwidth: 25.8,
      },
      sla: {
        availability: 98.7,
        responseTime: 1800,
        errorRate: 2.6,
        throughput: 215,
        compliance: 'green',
      },
      alerts: 1,
      warningsCount: 2,
    },
    configuration: {
      model: 'ImageQualityNetV3',
      threshold: 0.9,
      batchSize: 60,
    },
    roi: '$4.2M/year',
    costSavings: '78% reduction in manual review',
  },
  {
    id: 'price-intelligence',
    name: 'Price Intelligence Engine',
    type: 'processing',
    description: 'Analyzes pricing strategies and competitive positioning for marketplace',
    icon: DollarSign,
    status: 'active',
    featured: true,
    rating: 4.8,
    uses: 6750,
    capabilities: [
      {
        name: 'Competitive Price Analysis',
        description: 'Monitors competitor pricing in real-time',
        icon: BarChart3,
        performance: { speed: 400, accuracy: 96.4 },
      },
      {
        name: 'Price Optimization',
        description: 'Suggests optimal pricing strategies',
        icon: TrendingUp,
        performance: { speed: 200, accuracy: 94.7 },
      },
      {
        name: 'Market Position Scoring',
        description: 'Evaluates competitive positioning',
        icon: Target,
        performance: { speed: 150, accuracy: 97.2 },
      },
    ],
    integrations: {
      inputs: ['Market Data', 'Competitor Prices', 'Historical Trends'],
      outputs: ['Price Recommendations', 'Market Analysis', 'Positioning Score'],
      linkedRubrics: ['pricing-accuracy', 'market-analysis'],
    },
    performance: {
      uptime: 99.3,
      processedToday: 6750,
      avgProcessingTime: 2.4,
      successRate: 95.8,
      trend: 'up',
      last24Hours: [
        { timestamp: '00:00', value: 95.6 },
        { timestamp: '04:00', value: 95.9 },
        { timestamp: '08:00', value: 95.8 },
        { timestamp: '12:00', value: 96.0 },
        { timestamp: '16:00', value: 95.8 },
        { timestamp: '20:00', value: 95.8 },
      ],
      last7Days: [
        { timestamp: '2024-09-24', value: 95.5 },
        { timestamp: '2024-09-25', value: 95.6 },
        { timestamp: '2024-09-26', value: 95.8 },
        { timestamp: '2024-09-27', value: 95.9 },
        { timestamp: '2024-09-28', value: 95.8 },
        { timestamp: '2024-09-29', value: 95.7 },
        { timestamp: '2024-09-30', value: 95.8 },
      ],
      resourceUsage: {
        cpu: 62,
        memory: 70,
        storage: 35,
        bandwidth: 18.2,
      },
      sla: {
        availability: 99.3,
        responseTime: 2400,
        errorRate: 4.2,
        throughput: 125,
        compliance: 'green',
      },
      alerts: 1,
      warningsCount: 2,
    },
    configuration: {
      model: 'PriceOptimizerV4',
      threshold: 0.85,
      batchSize: 80,
    },
    roi: '$18M/year',
    costSavings: '65% faster pricing decisions',
  },
  {
    id: 'medical-image-analyzer',
    name: 'Medical Image Diagnostic Assistant',
    type: 'processing',
    description:
      'I help radiologists and medical professionals diagnose conditions 4x faster by automatically analyzing medical images with 98.2% accuracy, flagging potential issues that need human expert review.',
    icon: Eye,
    status: 'active',
    featured: true,
    rating: 4.8,
    uses: 8534,
    downloads: 21847,
    capabilities: [
      {
        name: 'X-ray Analysis',
        description: 'Detects abnormalities in chest X-rays and other radiographic images',
        icon: Eye,
        performance: { speed: 145, accuracy: 98.2 },
      },
      {
        name: 'CT Scan Processing',
        description: 'Analyzes CT scans for potential diagnostic indicators',
        icon: Brain,
        performance: { speed: 89, accuracy: 97.8 },
      },
      {
        name: 'Urgent Case Flagging',
        description: 'Automatically prioritizes cases requiring immediate attention',
        icon: AlertTriangle,
        performance: { speed: 200, accuracy: 99.1 },
      },
    ],
    integrations: {
      inputs: ['DICOM Images', 'Medical Metadata', 'Patient History'],
      outputs: ['Diagnostic Suggestions', 'Confidence Scores', 'Priority Flags'],
      linkedRubrics: ['medical-accuracy', 'diagnostic-speed', 'safety-compliance'],
    },
    performance: {
      uptime: 99.8,
      processedToday: 8534,
      avgProcessingTime: 1.2,
      successRate: 98.2,
      trend: 'up',
      last24Hours: [
        { timestamp: '00:00', value: 98.1 },
        { timestamp: '04:00', value: 98.3 },
        { timestamp: '08:00', value: 98.5 },
        { timestamp: '12:00', value: 98.2 },
        { timestamp: '16:00', value: 98.4 },
        { timestamp: '20:00', value: 98.2 },
      ],
      last7Days: [
        { timestamp: '2024-09-24', value: 97.9 },
        { timestamp: '2024-09-25', value: 98.1 },
        { timestamp: '2024-09-26', value: 98.2 },
        { timestamp: '2024-09-27', value: 98.4 },
        { timestamp: '2024-09-28', value: 98.2 },
        { timestamp: '2024-09-29', value: 98.3 },
        { timestamp: '2024-09-30', value: 98.2 },
      ],
      resourceUsage: {
        cpu: 68,
        memory: 82,
        storage: 55,
        bandwidth: 18.7,
      },
      sla: {
        availability: 99.8,
        responseTime: 1200,
        errorRate: 1.8,
        throughput: 145,
        compliance: 'green',
      },
      alerts: 0,
      warningsCount: 1,
    },
    configuration: {
      model: 'MedicalVisionNet v3.1',
      threshold: 0.92,
      batchSize: 64,
    },
    roi: '$12M/year',
    costSavings: '400% diagnostic speed increase',
  },
];

// Agent Details Panel Component
const AgentDetailsPanel: React.FC<{ agent: AIAgent; onClose: () => void }> = ({
  agent,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl"
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 p-6">
            <div className="flex items-center gap-4">
              <div
                className={`w-16 h-16 rounded-xl flex items-center justify-center ${
                  agent.type === 'processing'
                    ? 'bg-purple-100'
                    : agent.type === 'quality'
                      ? 'bg-purple-200'
                      : 'bg-purple-150'
                }`}
              >
                <agent.icon
                  className={`w-8 h-8 ${
                    agent.type === 'processing'
                      ? 'text-purple-600'
                      : agent.type === 'quality'
                        ? 'text-purple-700'
                        : 'text-purple-800'
                  }`}
                />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{agent.name}</h2>
                <p className="text-sm text-gray-600">{agent.type} agent</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <XCircle className="w-6 h-6 text-gray-500" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-8">
              {/* Purpose Statement */}
              <div className="bg-purple-50 rounded-lg p-4">
                <h3 className="font-semibold text-purple-900 mb-2">Purpose</h3>
                <p className="text-purple-800 italic">"{agent.description}"</p>
              </div>

              {/* Performance Metrics Grid */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Performance Metrics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Accuracy</span>
                      <Target className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="text-2xl font-bold text-purple-600">
                      {agent.performance.successRate}%
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Above industry standard</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Processing Speed</span>
                      <Zap className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="text-2xl font-bold text-purple-600">
                      {agent.performance.avgProcessingTime}s
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Average per task</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Daily Volume</span>
                      <Activity className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="text-2xl font-bold text-purple-600">
                      {agent.performance.processedToday > 1000
                        ? `${(agent.performance.processedToday / 1000).toFixed(1)}K`
                        : agent.performance.processedToday}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Items processed</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Uptime</span>
                      <Shield className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="text-2xl font-bold text-purple-600">
                      {agent.performance.uptime}%
                    </div>
                    <div className="text-xs text-gray-500 mt-1">System reliability</div>
                  </div>
                </div>
              </div>

              {/* Capabilities */}
              {agent.capabilities && Array.isArray(agent.capabilities) && agent.capabilities.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Key Capabilities</h3>
                <div className="space-y-3">
                  {agent.capabilities.map((capability, idx) => {
                    // Handle both string capabilities (medical agents) and object capabilities (enhanced mock agents)
                    if (typeof capability === 'string') {
                      return (
                        <div
                          key={idx}
                          className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                              <CheckCircle className="w-5 h-5 text-purple-600" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">{capability}</h4>
                              <p className="text-sm text-gray-600 mt-1">Specialized medical capability</p>
                            </div>
                          </div>
                        </div>
                      );
                    } else {
                      return (
                        <div
                          key={idx}
                          className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center mt-0.5">
                                <capability.icon className="w-5 h-5 text-purple-600" />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900">{capability.name}</h4>
                                <p className="text-sm text-gray-600 mt-1">{capability.description}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs text-gray-500">Performance</div>
                              <div className="text-sm font-medium text-purple-600">
                                {capability.performance.accuracy}%
                              </div>
                              <div className="text-xs text-gray-500">
                                {capability.performance.speed}/min
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }
                  })}
                </div>
              </div>
              )}

              {/* Integration Details */}
              {agent.integrations && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Integration Details</h3>
                <div className="space-y-3">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Supported Inputs</h4>
                    <div className="flex flex-wrap gap-2">
                      {agent.integrations.inputs.map((input, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                        >
                          {input}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Output Formats</h4>
                    <div className="flex flex-wrap gap-2">
                      {agent.integrations.outputs.map((output, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                        >
                          {output}
                        </span>
                      ))}
                    </div>
                  </div>
                  {agent.integrations.linkedRubrics.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Quality Rubrics</h4>
                      <div className="flex flex-wrap gap-2">
                        {agent.integrations.linkedRubrics.map((rubric, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                          >
                            {rubric}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              )}

              {/* Technical Configuration */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Technical Configuration</h3>
                <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-gray-600">Model:</span>
                      <span className="ml-2 text-gray-900 font-medium">
                        {agent.configuration.model}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Threshold:</span>
                      <span className="ml-2 text-gray-900 font-medium">
                        {agent.configuration.threshold}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Batch Size:</span>
                      <span className="ml-2 text-gray-900 font-medium">
                        {agent.configuration.batchSize}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Business Impact */}
              {agent.roi && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">Business Impact</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-900">Estimated ROI</span>
                      </div>
                      <div className="text-2xl font-bold text-purple-700">{agent.roi}</div>
                    </div>
                    {agent.costSavings && (
                      <div className="bg-purple-100 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <DollarSign className="w-4 h-4 text-purple-600" />
                          <span className="text-sm font-medium text-purple-900">Cost Savings</span>
                        </div>
                        <div className="text-2xl font-bold text-purple-700">
                          {agent.costSavings}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Footer */}
          <div className="border-t border-gray-200 p-6">
            <div className="flex gap-3">
              <button className="flex-1 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                <Play className="w-5 h-5" />
                Deploy Agent
              </button>
              <button className="px-6 py-3 border border-gray-300 hover:bg-gray-50 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                <Code className="w-5 h-5" />
                View Code
              </button>
              <button className="px-6 py-3 border border-gray-300 hover:bg-gray-50 rounded-lg font-medium transition-colors">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

interface AIAgentsDisplayEnhancedProps {
  agents?: AIAgent[];
  showOrchestration?: boolean;
  useMedicalAgents?: boolean;
}

// Medical agents with explanations for Smart Progressive Interface
const medicalAgents: AIAgent[] = [
  {
    id: 'dicom-validator',
    name: 'DICOM Format Validator',
    type: 'processing',
    status: 'active',
    description: 'Validates medical imaging data in DICOM format with 98.5% accuracy',
    icon: FileCheck,
    capabilities: ['DICOM validation', 'Format compliance', 'Medical imaging standards'],
    metrics: {
      accuracy: 98.5,
      processingSpeed: 2.3,
      confidenceScore: 96,
      linkedRubrics: ['medical-accuracy', 'format-compliance']
    },
    performance: {
      uptime: 99.2,
      processedToday: 1847,
      avgProcessingTime: 0.8,
      successRate: 98.5,
      trend: 'up',
      last24Hours: [],
      last7Days: [],
      resourceUsage: { cpu: 45, memory: 62, network: 23 },
      sla: { target: 95, current: 98.5, violations: 0 },
      alerts: 0,
      warningsCount: 0
    },
    configuration: {
      model: 'Medical-DICOM-v2.1',
      threshold: 95,
      batchSize: 50
    },
    roi: 'Reduces manual validation time by 90%',
    costSavings: '$12,400/month',
    selectionReasoning: {
      sourceRequirements: ['REQ_0001: 95% accuracy for medical image annotation'],
      capabilityMatch: 98,
      confidence: 96,
      qualityImpact: 'Validates DICOM format with 98.5% accuracy, reducing manual validation time by 90%',
      alternatives: [
        { agent: 'Manual DICOM Inspector', matchScore: 88, tradeoffs: ['Higher accuracy', 'Much slower processing'] }
      ]
    }
  },
  {
    id: 'pre-annotation-ai',
    name: 'Pre-annotation AI',
    type: 'processing',
    status: 'active',
    description: 'AI system for initial medical image analysis and annotation preparation',
    icon: Brain,
    capabilities: ['Medical image analysis', 'Annotation preparation', 'Pattern recognition'],
    metrics: {
      accuracy: 92.3,
      processingSpeed: 4.1,
      confidenceScore: 91,
      linkedRubrics: ['annotation-accuracy', 'time-efficiency']
    },
    performance: {
      uptime: 98.7,
      processedToday: 3241,
      avgProcessingTime: 1.2,
      successRate: 92.3,
      trend: 'up',
      last24Hours: [],
      last7Days: [],
      resourceUsage: { cpu: 67, memory: 78, network: 34 },
      sla: { target: 90, current: 92.3, violations: 0 },
      alerts: 0,
      warningsCount: 1
    },
    configuration: {
      model: 'MedVision-Annotator-v3.0',
      threshold: 85,
      batchSize: 32
    },
    roi: 'Accelerates annotation by 60%',
    costSavings: '$8,900/month',
    selectionReasoning: {
      sourceRequirements: ['REQ_0004: Maximum 2-hour turnaround time'],
      capabilityMatch: 93,
      confidence: 91,
      qualityImpact: 'Accelerates initial annotation by 60%, maintaining 92.3% accuracy for routine cases',
      alternatives: [
        { agent: 'Manual-only Annotation', matchScore: 65, tradeoffs: ['Higher accuracy', '300% longer processing time'] }
      ]
    }
  },
  {
    id: 'anomaly-detection',
    name: 'Anomaly Detection AI',
    type: 'quality',
    status: 'active',
    description: 'Advanced pattern recognition for identifying subtle medical anomalies',
    icon: AlertTriangle,
    capabilities: ['Anomaly detection', 'Pattern analysis', 'Medical diagnostics'],
    metrics: {
      accuracy: 89.7,
      processingSpeed: 3.8,
      confidenceScore: 87,
      linkedRubrics: ['anomaly-detection', 'pattern-recognition']
    },
    performance: {
      uptime: 97.9,
      processedToday: 2156,
      avgProcessingTime: 1.5,
      successRate: 89.7,
      trend: 'up',
      last24Hours: [],
      last7Days: [],
      resourceUsage: { cpu: 72, memory: 84, network: 41 },
      sla: { target: 85, current: 89.7, violations: 0 },
      alerts: 0,
      warningsCount: 0
    },
    configuration: {
      model: 'AnomalyDetect-Medical-v2.5',
      threshold: 80,
      batchSize: 16
    },
    roi: 'Flags 94% of edge cases',
    costSavings: '$15,200/month',
    selectionReasoning: {
      sourceRequirements: ['REQ_0001: 95% accuracy for medical image annotation'],
      capabilityMatch: 89,
      confidence: 87,
      qualityImpact: 'Identifies subtle patterns and anomalies that humans might miss, flagging 94% of edge cases',
      alternatives: [
        { agent: 'Human Pattern Recognition', matchScore: 82, tradeoffs: ['Contextual understanding', 'Much slower processing'] }
      ]
    }
  },
  {
    id: 'quality-assessment',
    name: 'Quality Assessment AI',
    type: 'quality',
    status: 'active',
    description: 'Automated quality review and validation for medical annotations',
    icon: CheckCircle,
    capabilities: ['Quality assessment', 'Validation', 'Medical accuracy review'],
    metrics: {
      accuracy: 96.8,
      processingSpeed: 5.2,
      confidenceScore: 88,
      linkedRubrics: ['quality-validation', 'medical-accuracy']
    },
    performance: {
      uptime: 99.1,
      processedToday: 1923,
      avgProcessingTime: 0.6,
      successRate: 96.8,
      trend: 'up',
      last24Hours: [],
      last7Days: [],
      resourceUsage: { cpu: 38, memory: 52, network: 19 },
      sla: { target: 95, current: 96.8, violations: 0 },
      alerts: 0,
      warningsCount: 0
    },
    configuration: {
      model: 'MedQuality-Validator-v1.8',
      threshold: 90,
      batchSize: 64
    },
    roi: 'Accelerates review by 80%',
    costSavings: '$11,700/month',
    selectionReasoning: {
      sourceRequirements: ['REQ_0004: Maximum 2-hour turnaround time'],
      capabilityMatch: 94,
      confidence: 88,
      qualityImpact: 'Accelerates quality review by 80% while maintaining 96.8% accuracy for standard checks',
      alternatives: [
        { agent: 'Manual Quality Review', matchScore: 76, tradeoffs: ['Higher accuracy', 'Significantly slower'] }
      ]
    }
  },
  {
    id: 'export-validator',
    name: 'Export Validator',
    type: 'quality',
    status: 'active',
    description: 'Final validation and HIPAA compliance verification for medical data export',
    icon: Shield,
    capabilities: ['Export validation', 'HIPAA compliance', 'Data security'],
    metrics: {
      accuracy: 99.2,
      processingSpeed: 6.1,
      confidenceScore: 95,
      linkedRubrics: ['export-compliance', 'hipaa-validation']
    },
    performance: {
      uptime: 99.7,
      processedToday: 1456,
      avgProcessingTime: 0.4,
      successRate: 99.2,
      trend: 'up',
      last24Hours: [],
      last7Days: [],
      resourceUsage: { cpu: 28, memory: 41, network: 15 },
      sla: { target: 99, current: 99.2, violations: 0 },
      alerts: 0,
      warningsCount: 0
    },
    configuration: {
      model: 'HIPAA-Export-Validator-v1.2',
      threshold: 99,
      batchSize: 100
    },
    roi: 'Ensures 100% compliance',
    costSavings: '$7,300/month',
    selectionReasoning: {
      sourceRequirements: ['REQ_0005: HIPAA compliance mandatory'],
      capabilityMatch: 99,
      confidence: 95,
      qualityImpact: 'Ensures 99.2% accuracy in final export validation and complete HIPAA compliance verification',
      alternatives: [
        { agent: 'Manual Export Review', matchScore: 72, tradeoffs: ['Human oversight', 'Much slower processing'] }
      ]
    }
  }
];

export const AIAgentsDisplayEnhanced: React.FC<AIAgentsDisplayEnhancedProps> = ({
  agents = enhancedMockAgents,
  showOrchestration = true,
  useMedicalAgents = false,
}) => {
  // Use medical agents if specified, otherwise use default agents
  const activeAgents = useMedicalAgents ? medicalAgents : agents;
  const [selectedAgents, setSelectedAgents] = useState<Set<string>>(new Set());
  const [agentFilter, setAgentFilter] = useState<'all' | 'processing' | 'quality' | 'orchestrator'>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [detailAgent, setDetailAgent] = useState<AIAgent | null>(null);
  const [viewMode, setViewMode] = useState<'marketplace' | 'performance'>('marketplace');


  const filteredAgents = activeAgents.filter((agent) => {
    if (agentFilter !== 'all' && agent.type !== agentFilter) return false;
    if (searchQuery && !agent.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const toggleAgentSelection = (agentId: string) => {
    const newSet = new Set(selectedAgents);
    if (newSet.has(agentId)) {
      newSet.delete(agentId);
    } else {
      newSet.add(agentId);
    }
    setSelectedAgents(newSet);
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Agents & Quality Systems</h2>
            <p className="text-gray-600">
              Intelligent agents powering the annotation workflow with real-time quality validation
            </p>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('marketplace')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                viewMode === 'marketplace'
                  ? 'bg-white text-purple-700 shadow-sm border border-gray-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Brain className="w-4 h-4" />
              Marketplace
            </button>
            <button
              onClick={() => setViewMode('performance')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                viewMode === 'performance'
                  ? 'bg-white text-purple-700 shadow-sm border border-gray-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Monitor className="w-4 h-4" />
              Performance
            </button>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search agents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>
        <div className="flex gap-2">
          {(['all', 'processing', 'quality', 'orchestrator'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setAgentFilter(filter)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                agentFilter === filter
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Agents Count */}
      {selectedAgents.size > 0 && (
        <div className="mb-4 p-3 bg-purple-50 rounded-lg flex items-center justify-between">
          <span className="text-sm font-medium text-purple-700">
            {selectedAgents.size} agent{selectedAgents.size !== 1 ? 's' : ''} selected
          </span>
          <button
            onClick={() => setSelectedAgents(new Set())}
            className="text-sm text-purple-600 hover:text-purple-700 font-medium"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* Conditional Content Based on View Mode */}
      {viewMode === 'marketplace' ? (
        /* Agents Grid */
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredAgents.map((agent) => (
            <div
              key={agent.id}
              className="relative"
            >
              <EnhancedAgentCard
                agent={agent}
                isSelected={selectedAgents.has(agent.id)}
                isFeatured={agent.featured}
                onSelect={() => toggleAgentSelection(agent.id)}
                onDeploy={() => setDetailAgent(agent)}
                onPreview={() => setDetailAgent(agent)}
              />

            </div>
          ))}
        </div>
      ) : (
        /* Performance Dashboard */
        <div className="space-y-8">
          {/* Overall Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <PerformanceMetricCard
              title="Total Agents"
              value={activeAgents.length}
              icon={<Brain className="w-5 h-5 text-purple-600" />}
              trend="up"
              subtitle={`${activeAgents.filter((a) => a.status === 'active').length} active`}
            />
            <PerformanceMetricCard
              title="Avg Uptime"
              value={`${(activeAgents.reduce((acc, a) => acc + a.performance.uptime, 0) / activeAgents.length).toFixed(1)}%`}
              icon={<Activity className="w-5 h-5 text-purple-600" />}
              trend="up"
              color="green"
              subtitle="System reliability"
            />
            <PerformanceMetricCard
              title="Daily Processing"
              value={`${(activeAgents.reduce((acc, a) => acc + a.performance.processedToday, 0) / 1000).toFixed(1)}K`}
              icon={<Zap className="w-5 h-5 text-purple-600" />}
              trend="up"
              color="blue"
              subtitle="Items processed"
            />
            <PerformanceMetricCard
              title="Avg Accuracy"
              value={`${(activeAgents.reduce((acc, a) => acc + a.performance.successRate, 0) / activeAgents.length).toFixed(1)}%`}
              icon={<Target className="w-5 h-5 text-purple-600" />}
              trend="up"
              subtitle="Quality score"
            />
          </div>

          {/* Agent Performance Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredAgents.slice(0, 4).map((agent) => (
              <div key={agent.id} className="space-y-6">
                {/* Agent Performance Summary */}
                <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                        <agent.icon className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{agent.name}</h3>
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              agent.status === 'active'
                                ? 'bg-purple-500'
                                : agent.status === 'training'
                                  ? 'bg-purple-500'
                                  : 'bg-gray-500'
                            }`}
                          />
                          <span className="text-sm text-gray-600 capitalize">{agent.status}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {agent.performance.alerts > 0 && (
                        <div className="flex items-center gap-1 text-purple-600">
                          <AlertCircle className="w-4 h-4" />
                          <span className="text-xs">{agent.performance.alerts}</span>
                        </div>
                      )}
                      {agent.performance.warningsCount > 0 && (
                        <div className="flex items-center gap-1 text-purple-400">
                          <AlertTriangle className="w-4 h-4" />
                          <span className="text-xs">{agent.performance.warningsCount}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick Performance Metrics */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-xl font-bold text-purple-600">
                        {agent.performance.successRate}%
                      </div>
                      <div className="text-xs text-gray-600">Accuracy</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-purple-600">
                        {agent.performance.uptime}%
                      </div>
                      <div className="text-xs text-gray-600">Uptime</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-purple-600">
                        {agent.performance.avgProcessingTime}s
                      </div>
                      <div className="text-xs text-gray-600">Avg Time</div>
                    </div>
                  </div>

                  {/* Performance Charts Row */}
                  <div className="grid grid-cols-2 gap-4">
                    <ResourceUsageChart
                      usage={agent.performance.resourceUsage}
                      agentName={agent.name}
                    />
                    <SLAComplianceIndicator sla={agent.performance.sla} agentName={agent.name} />
                  </div>

                  {/* Enhanced Marketplace Metrics */}
                  {agent.learningMetrics && (
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <LearningMetricsCard metrics={agent.learningMetrics} agentName={agent.name} />
                      {agent.collaboration && (
                        <CollaborationMetricsCard
                          collaboration={agent.collaboration}
                          agentName={agent.name}
                        />
                      )}
                    </div>
                  )}

                  {agent.crossProjectPerformance && (
                    <div className="mt-4">
                      <CrossProjectPerformanceCard
                        performance={agent.crossProjectPerformance}
                        agentName={agent.name}
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* System-Wide Alerts */}
          <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-purple-600" />
              System Alerts & Notifications
            </h3>
            <div className="space-y-3">
              {agents
                .filter((a) => a.performance.alerts > 0 || a.performance.warningsCount > 0)
                .map((agent) => (
                  <div
                    key={agent.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <agent.icon className="w-5 h-5 text-gray-600" />
                      <div>
                        <div className="font-medium text-gray-900">{agent.name}</div>
                        <div className="text-sm text-gray-600">
                          {agent.performance.alerts > 0 &&
                            `${agent.performance.alerts} critical alerts`}
                          {agent.performance.alerts > 0 &&
                            agent.performance.warningsCount > 0 &&
                            ', '}
                          {agent.performance.warningsCount > 0 &&
                            `${agent.performance.warningsCount} warnings`}
                        </div>
                      </div>
                    </div>
                    <button className="px-3 py-1 text-xs font-medium text-purple-600 bg-purple-50 rounded hover:bg-purple-100 transition-colors">
                      View Details
                    </button>
                  </div>
                ))}
              {activeAgents.filter((a) => a.performance.alerts > 0 || a.performance.warningsCount > 0)
                .length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                  <div>All systems running smoothly</div>
                  <div className="text-sm">No alerts or warnings</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Agent Details Panel */}
      <AnimatePresence>
        {detailAgent && (
          <AgentDetailsPanel agent={detailAgent} onClose={() => setDetailAgent(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIAgentsDisplayEnhanced;
