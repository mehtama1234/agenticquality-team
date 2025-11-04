import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bot,
  Brain,
  CheckCircle,
  Clock,
  Code,
  Cpu,
  Database,
  Eye,
  FileCheck,
  Filter,
  GitBranch,
  Search,
  Settings,
  Shield,
  Sparkles,
  Target,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';

import {
  ClarityAlert,
  ClarityBadge,
  ClarityCard,
  ClarityMetric,
  ClarityProgressiveDisclosure,
  ClaritySection,
  ClarityTooltip,
} from '../../ui/clarity';

interface ProcessingCapability {
  name: string;
  description: string;
  icon: React.ElementType;
  performance: {
    speed: number; // items/minute
    accuracy: number; // percentage
  };
}

interface AIAgent {
  id: string;
  name: string;
  type: 'processing' | 'quality' | 'orchestrator';
  description: string;
  icon: React.ElementType;
  status: 'active' | 'idle' | 'training';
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
  };
  configuration: {
    model: string;
    threshold: number;
    batchSize: number;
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

interface AIAgentsDisplayProps {
  agents?: AIAgent[];
  qualityAgents?: QualityAgent[];
  showOrchestration?: boolean;
}

// Mock data for demonstration
const mockAgents: AIAgent[] = [
  {
    id: 'text-extractor',
    name: 'Text Extraction Agent',
    type: 'processing',
    description: 'Extracts and processes text from various document formats with OCR capabilities',
    icon: FileCheck,
    status: 'active',
    capabilities: [
      {
        name: 'OCR Processing',
        description: 'Optical character recognition for scanned documents',
        icon: Eye,
        performance: { speed: 120, accuracy: 98.5 },
      },
      {
        name: 'Layout Analysis',
        description: 'Identifies document structure and sections',
        icon: GitBranch,
        performance: { speed: 200, accuracy: 95 },
      },
      {
        name: 'Language Detection',
        description: 'Automatically detects document language',
        icon: Search,
        performance: { speed: 500, accuracy: 99.2 },
      },
    ],
    integrations: {
      inputs: ['PDF', 'DOCX', 'Images'],
      outputs: ['Structured Text', 'Metadata', 'Sections'],
      linkedRubrics: ['accuracy-rubric', 'speed-rubric'],
    },
    performance: {
      uptime: 99.8,
      processedToday: 15420,
      avgProcessingTime: 2.3,
      successRate: 97.5,
    },
    configuration: {
      model: 'TextractorV3',
      threshold: 0.85,
      batchSize: 50,
    },
  },
  {
    id: 'quality-validator',
    name: 'Quality Validation Agent',
    type: 'quality',
    description: 'Validates annotation quality against defined rubrics and standards',
    icon: Shield,
    status: 'active',
    capabilities: [
      {
        name: 'Accuracy Validation',
        description: 'Checks annotation accuracy against ground truth',
        icon: Target,
        performance: { speed: 300, accuracy: 99.5 },
      },
      {
        name: 'Consistency Check',
        description: 'Ensures consistent labeling across similar items',
        icon: GitBranch,
        performance: { speed: 250, accuracy: 97 },
      },
      {
        name: 'Completeness Audit',
        description: 'Verifies all required fields are annotated',
        icon: CheckCircle,
        performance: { speed: 400, accuracy: 100 },
      },
    ],
    integrations: {
      inputs: ['Annotations', 'Guidelines', 'Historical Data'],
      outputs: ['Quality Scores', 'Validation Reports', 'Feedback'],
      linkedRubrics: ['accuracy-rubric', 'compliance-rubric'],
    },
    performance: {
      uptime: 99.9,
      processedToday: 8934,
      avgProcessingTime: 1.2,
      successRate: 98.7,
    },
    configuration: {
      model: 'QualityNetV2',
      threshold: 0.95,
      batchSize: 100,
    },
  },
  {
    id: 'performance-optimizer',
    name: 'Performance Optimization Agent',
    type: 'processing',
    description: 'Optimizes workflow performance and identifies bottlenecks',
    icon: Zap,
    status: 'active',
    capabilities: [
      {
        name: 'Bottleneck Detection',
        description: 'Identifies processing bottlenecks in real-time',
        icon: AlertTriangle,
        performance: { speed: 500, accuracy: 92 },
      },
      {
        name: 'Load Balancing',
        description: 'Distributes tasks optimally across resources',
        icon: Activity,
        performance: { speed: 1000, accuracy: 95 },
      },
      {
        name: 'Predictive Scaling',
        description: 'Predicts resource needs and scales proactively',
        icon: BarChart3,
        performance: { speed: 100, accuracy: 88 },
      },
    ],
    integrations: {
      inputs: ['Performance Metrics', 'Task Queue', 'Resource Status'],
      outputs: ['Optimization Plans', 'Alerts', 'Scaling Requests'],
      linkedRubrics: ['speed-rubric'],
    },
    performance: {
      uptime: 100,
      processedToday: 45000,
      avgProcessingTime: 0.5,
      successRate: 96.3,
    },
    configuration: {
      model: 'OptimizerAI',
      threshold: 0.8,
      batchSize: 200,
    },
  },
  {
    id: 'workflow-orchestrator',
    name: 'Master Workflow Orchestrator',
    type: 'orchestrator',
    description: 'Coordinates all agents and manages end-to-end workflow execution',
    icon: Brain,
    status: 'active',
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
    },
    configuration: {
      model: 'OrchestratorV4',
      threshold: 0.99,
      batchSize: 1000,
    },
  },
];

const mockQualityAgents: QualityAgent[] = [
  {
    id: 'consistency-monitor',
    name: 'Consistency Monitor',
    validationFunction: 'cross_annotation_consistency_check',
    description: 'Monitors annotation consistency across similar data points',
    triggeredBy: ['annotation-complete', 'batch-complete'],
    qualityChecks: [
      { name: 'Label Consistency', type: 'automated', frequency: 'Per annotation' },
      { name: 'Format Validation', type: 'automated', frequency: 'Real-time' },
      { name: 'Cross-reference Check', type: 'hybrid', frequency: 'Hourly' },
    ],
  },
  {
    id: 'compliance-checker',
    name: 'Compliance Verification Agent',
    validationFunction: 'regulatory_compliance_validation',
    description: 'Ensures all annotations meet regulatory requirements',
    triggeredBy: ['pre-submission', 'audit-request'],
    qualityChecks: [
      { name: 'HIPAA Compliance', type: 'automated', frequency: 'Per record' },
      { name: 'Data Privacy Check', type: 'automated', frequency: 'Real-time' },
      { name: 'Audit Trail Verification', type: 'manual', frequency: 'Daily' },
    ],
  },
];

export const AIAgentsDisplay: React.FC<AIAgentsDisplayProps> = ({
  agents = mockAgents,
  qualityAgents = mockQualityAgents,
  showOrchestration = true,
}) => {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'orchestration'>('grid');
  const [agentFilter, setAgentFilter] = useState<'all' | 'processing' | 'quality' | 'orchestrator'>(
    'all'
  );

  const filteredAgents = agents.filter(
    (agent) => agentFilter === 'all' || agent.type === agentFilter
  );

  const getStatusColor = (status: AIAgent['status']) => {
    switch (status) {
      case 'active':
        return 'text-purple-600 bg-purple-100';
      case 'idle':
        return 'text-purple-600 bg-purple-100';
      case 'training':
        return 'text-purple-600 bg-purple-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getAgentTypeIcon = (type: AIAgent['type']) => {
    switch (type) {
      case 'processing':
        return Cpu;
      case 'quality':
        return Shield;
      case 'orchestrator':
        return Brain;
      default:
        return Bot;
    }
  };

  return (
    <ClaritySection
      title="AI Agents & Quality Systems"
      description="Intelligent agents powering the annotation workflow with real-time quality validation"
      icon={<Brain className="w-5 h-5 text-gray-600" />}
    >
      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <ClarityMetric
          label="Total AI Agents"
          value={agents.length}
          icon={<Bot className="w-5 h-5 text-gray-600" />}
        />
        <ClarityMetric
          label="Quality Agents"
          value={qualityAgents.length}
          icon={<Shield className="w-5 h-5 text-gray-600" />}
        />
        <ClarityMetric
          label="Active Agents"
          value={agents.filter((a) => a.status === 'active').length}
          change={{ value: 2 }}
          icon={<Activity className="w-5 h-5 text-gray-600" />}
        />
        <ClarityMetric
          label="Avg. Success Rate"
          value={`${Math.round(agents.reduce((sum, a) => sum + a.performance.successRate, 0) / agents.length)}%`}
          icon={<Target className="w-5 h-5 text-gray-600" />}
        />
        <ClarityMetric
          label="Items Processed Today"
          value={`${Math.round(agents.reduce((sum, a) => sum + a.performance.processedToday, 0) / 1000)}K`}
          icon={<BarChart3 className="w-5 h-5 text-gray-600" />}
        />
      </div>

      {/* View Mode Toggle */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">Filter by type:</span>
          <div className="flex gap-2">
            {(['all', 'processing', 'quality', 'orchestrator'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setAgentFilter(filter)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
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
        {showOrchestration && (
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'grid'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Grid View
            </button>
            <button
              onClick={() => setViewMode('orchestration')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'orchestration'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Orchestration View
            </button>
          </div>
        )}
      </div>

      {viewMode === 'grid' ? (
        <>
          {/* AI Agents Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {filteredAgents.map((agent, index) => {
              const TypeIcon = getAgentTypeIcon(agent.type);

              return (
                <motion.div
                  key={agent.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ClarityCard
                    title={agent.name}
                    highlight={selectedAgent === agent.id}
                  >
                    <div className="p-6">
                      {/* Agent Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-4">
                          <div
                            className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                              agent.type === 'processing'
                                ? 'bg-purple-100'
                                : agent.type === 'quality'
                                  ? 'bg-purple-100'
                                  : 'bg-purple-100'
                            }`}
                          >
                            <agent.icon
                              className={`w-6 h-6 ${
                                agent.type === 'processing'
                                  ? 'text-purple-600'
                                  : agent.type === 'quality'
                                    ? 'text-purple-600'
                                    : 'text-purple-600'
                              }`}
                            />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900">{agent.name}</h3>
                            <p className="text-sm text-gray-600 mt-1">{agent.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <ClarityBadge variant="default" size="sm">
                            <TypeIcon className="w-3 h-3" />
                            {agent.type}
                          </ClarityBadge>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(agent.status)}`}
                          >
                            {agent.status}
                          </span>
                        </div>
                      </div>

                      {/* Performance Metrics */}
                      <div className="grid grid-cols-4 gap-3 mb-4">
                        <ClarityTooltip content="System uptime percentage">
                          <div className="text-center">
                            <p className="text-xs text-gray-600">Uptime</p>
                            <p className="text-sm font-semibold">{agent.performance.uptime}%</p>
                          </div>
                        </ClarityTooltip>
                        <ClarityTooltip content="Items processed today">
                          <div className="text-center">
                            <p className="text-xs text-gray-600">Processed</p>
                            <p className="text-sm font-semibold">
                              {agent.performance.processedToday > 1000
                                ? `${(agent.performance.processedToday / 1000).toFixed(1)}K`
                                : agent.performance.processedToday}
                            </p>
                          </div>
                        </ClarityTooltip>
                        <ClarityTooltip content="Average processing time">
                          <div className="text-center">
                            <p className="text-xs text-gray-600">Avg Time</p>
                            <p className="text-sm font-semibold">
                              {agent.performance.avgProcessingTime}s
                            </p>
                          </div>
                        </ClarityTooltip>
                        <ClarityTooltip content="Task success rate">
                          <div className="text-center">
                            <p className="text-xs text-gray-600">Success</p>
                            <p className="text-sm font-semibold text-purple-600">
                              {agent.performance.successRate}%
                            </p>
                          </div>
                        </ClarityTooltip>
                      </div>

                      {/* Capabilities */}
                      <div className="mb-4">
                        <h5 className="text-sm font-medium text-gray-700 mb-2">
                          Processing Capabilities
                        </h5>
                        <div className="space-y-3">
                          {agent.capabilities.map((capability, capIndex) => (
                            <div key={capIndex} className="bg-gray-50 rounded-lg p-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <capability.icon className="w-4 h-4 text-gray-600" />
                                  <div>
                                    <p className="font-medium text-sm">{capability.name}</p>
                                    <p className="text-xs text-gray-600">
                                      {capability.description}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex gap-4 text-xs">
                                  <span className="text-gray-600">
                                    Speed: <strong>{capability.performance.speed}/min</strong>
                                  </span>
                                  <span className="text-gray-600">
                                    Accuracy:{' '}
                                    <strong className="text-purple-600">
                                      {capability.performance.accuracy}%
                                    </strong>
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Integrations */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-gray-600">Inputs:</span>
                          {agent.integrations.inputs.map((input, idx) => (
                            <ClarityBadge key={idx} variant="default" size="sm">
                              {input}
                            </ClarityBadge>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-gray-600">Outputs:</span>
                          {agent.integrations.outputs.map((output, idx) => (
                            <ClarityBadge key={idx} variant="primary" size="sm">
                              {output}
                            </ClarityBadge>
                          ))}
                        </div>
                        {agent.integrations.linkedRubrics.length > 0 && (
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs text-gray-600">Rubrics:</span>
                            {agent.integrations.linkedRubrics.map((rubric, idx) => (
                              <ClarityBadge key={idx} variant="info" size="sm">
                                {rubric}
                              </ClarityBadge>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Configuration */}
                      <button
                        onClick={() =>
                          setSelectedAgent(selectedAgent === agent.id ? null : agent.id)
                        }
                        className="mt-4 text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
                      >
                        <Settings className="w-3 h-3" />
                        {selectedAgent === agent.id ? 'Hide' : 'Show'} Configuration
                      </button>

                      <AnimatePresence>
                        {selectedAgent === agent.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="mt-3 pt-3 border-t border-gray-200"
                          >
                            <div className="bg-gray-50 rounded-lg p-3 text-sm">
                              <div className="grid grid-cols-3 gap-3">
                                <div>
                                  <p className="text-xs text-gray-600">Model</p>
                                  <p className="font-mono">{agent.configuration.model}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-600">Threshold</p>
                                  <p className="font-mono">{agent.configuration.threshold}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-600">Batch Size</p>
                                  <p className="font-mono">{agent.configuration.batchSize}</p>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </ClarityCard>
                </motion.div>
              );
            })}
          </div>

          {/* Quality Agents Section */}
          <ClaritySection
            title="Quality Validation Agents"
            description="Specialized agents for quality checks and compliance validation"
            icon={<Shield className="w-5 h-5 text-gray-600" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {qualityAgents.map((qAgent, index) => (
                <motion.div
                  key={qAgent.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ClarityCard title={qAgent.name}>
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-semibold text-gray-900">{qAgent.name}</h4>
                        <ClarityBadge variant="success" size="sm">
                          Quality Agent
                        </ClarityBadge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{qAgent.description}</p>

                      <div className="space-y-3">
                        <div className="bg-gray-50 rounded p-2">
                          <p className="text-xs text-gray-600 mb-1">Validation Function</p>
                          <code className="text-xs font-mono text-purple-600">
                            {qAgent.validationFunction}
                          </code>
                        </div>

                        <div>
                          <p className="text-xs text-gray-600 mb-2">Quality Checks:</p>
                          <div className="space-y-1">
                            {qAgent.qualityChecks.map((check, checkIdx) => (
                              <div
                                key={checkIdx}
                                className="flex items-center justify-between text-xs"
                              >
                                <span className="flex items-center gap-2">
                                  {check.type === 'automated' ? (
                                    <Bot className="w-3 h-3 text-purple-600" />
                                  ) : check.type === 'manual' ? (
                                    <Users className="w-3 h-3 text-purple-600" />
                                  ) : (
                                    <Sparkles className="w-3 h-3 text-purple-600" />
                                  )}
                                  {check.name}
                                </span>
                                <span className="text-gray-500">{check.frequency}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap pt-2 border-t">
                          <span className="text-xs text-gray-600">Triggers:</span>
                          {qAgent.triggeredBy.map((trigger, idx) => (
                            <ClarityBadge key={idx} variant="default" size="sm">
                              {trigger}
                            </ClarityBadge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </ClarityCard>
                </motion.div>
              ))}
            </div>
          </ClaritySection>
        </>
      ) : (
        /* Orchestration View */
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-8">
          <div className="flex items-center justify-center mb-8">
            <ClarityAlert type="info" title="Agent Orchestration View" message="Shows how agents work together in the annotation workflow" />
          </div>

          <div className="relative">
            {/* Orchestrator at the center */}
            <div className="flex justify-center mb-12">
              <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-purple-400">
                <Brain className="w-12 h-12 text-purple-600 mx-auto mb-2" />
                <h4 className="font-semibold text-center">Master Orchestrator</h4>
              </div>
            </div>

            {/* Processing Agents */}
            <div className="grid grid-cols-3 gap-8 mb-12">
              {agents
                .filter((a) => a.type === 'processing')
                .map((agent, idx) => (
                  <div key={agent.id} className="relative">
                    <div className="bg-white rounded-lg shadow p-4 border border-purple-300">
                      <agent.icon className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                      <p className="text-sm font-medium text-center">{agent.name}</p>
                    </div>
                    {/* Connection line */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full h-12 w-0.5 bg-gray-300" />
                  </div>
                ))}
            </div>

            {/* Quality Agents */}
            <div className="grid grid-cols-2 gap-8">
              {qualityAgents.map((qAgent, idx) => (
                <div
                  key={qAgent.id}
                  className="bg-white rounded-lg shadow p-4 border border-purple-300"
                >
                  <Shield className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-center">{qAgent.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Integration Info */}
      <div className="mt-8">
        <ClarityAlert type="success" title="Intelligent Agent Integration" message="All agents work together seamlessly, with the orchestrator managing task distribution, quality agents validating outputs, and processing agents handling specific workflow steps. This creates a self-improving system that maintains high quality while maximizing efficiency." />
      </div>
    </ClaritySection>
  );
};

export default AIAgentsDisplay;
