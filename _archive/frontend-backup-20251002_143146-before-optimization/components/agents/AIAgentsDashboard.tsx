import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bell,
  Brain,
  CheckCircle2,
  Clock,
  Database,
  Eye,
  FileText,
  Gauge,
  Image,
  LineChart,
  MessageSquare,
  Mic,
  Monitor,
  MoreHorizontal,
  Network,
  Pause,
  PieChart,
  Play,
  Radio,
  Server,
  Settings,
  Shield,
  Target,
  Timer,
  TrendingDown,
  TrendingUp,
  Users,
  Wifi,
  X,
  Zap,
} from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';

interface Agent {
  id: string;
  name: string;
  category: 'vision' | 'nlp' | 'speech' | 'safety' | 'workflow';
  description: string;
  status: 'active' | 'inactive' | 'training' | 'error';
  accuracy: number;
  throughput: number;
  lastUsed: string;
  icon: React.ReactNode;
  capabilities: string[];
  contract: {
    inputTypes: string[];
    outputFormat: string;
    sla: {
      maxLatency: string;
      minAccuracy: number;
      uptime: number;
    };
  };
  // Enhanced performance data
  performance?: {
    currentLoad: number; // percentage
    responseTime: number; // milliseconds
    errorRate: number; // percentage
    trend: 'up' | 'down' | 'stable';
    alertCount: number;
    processedToday: number;
  };
}

const agentData: Agent[] = [
  {
    id: 'AG-001',
    name: 'Medical Image Classifier',
    category: 'vision',
    description: 'Classifies medical images with domain-specific accuracy',
    status: 'active',
    accuracy: 94.2,
    throughput: 847,
    lastUsed: '2 min ago',
    icon: <Eye className="w-5 h-5" />,
    capabilities: ['X-ray Classification', 'CT Scan Analysis', 'MRI Processing'],
    contract: {
      inputTypes: ['DICOM', 'PNG', 'JPG'],
      outputFormat: 'Classification with confidence scores',
      sla: { maxLatency: '150ms', minAccuracy: 90, uptime: 99.9 },
    },
    performance: {
      currentLoad: 72,
      responseTime: 145,
      errorRate: 2.1,
      trend: 'up',
      alertCount: 0,
      processedToday: 1847,
    },
  },
  {
    id: 'AG-007',
    name: 'Clinical NLP Processor',
    category: 'nlp',
    description: 'Extracts clinical information from medical texts',
    status: 'active',
    accuracy: 91.8,
    throughput: 1243,
    lastUsed: '5 min ago',
    icon: <FileText className="w-5 h-5" />,
    capabilities: ['Entity Extraction', 'Clinical Coding', 'Symptom Recognition'],
    contract: {
      inputTypes: ['Text', 'PDF', 'DOCX'],
      outputFormat: 'Structured clinical data',
      sla: { maxLatency: '80ms', minAccuracy: 88, uptime: 99.5 },
    },
    performance: {
      currentLoad: 58,
      responseTime: 75,
      errorRate: 4.2,
      trend: 'stable',
      alertCount: 1,
      processedToday: 2243,
    },
  },
  {
    id: 'AG-012',
    name: 'Speech Transcription Engine',
    category: 'speech',
    description: 'High-accuracy speech-to-text with medical terminology',
    status: 'training',
    accuracy: 96.7,
    throughput: 312,
    lastUsed: '1 hour ago',
    icon: <Mic className="w-5 h-5" />,
    capabilities: ['Real-time Transcription', 'Speaker Diarization', 'Medical Terms'],
    contract: {
      inputTypes: ['WAV', 'MP3', 'FLAC'],
      outputFormat: 'Timestamped transcription',
      sla: { maxLatency: '200ms', minAccuracy: 95, uptime: 99.0 },
    },
  },
  {
    id: 'AG-018',
    name: 'Quality Assurance Monitor',
    category: 'safety',
    description: 'Monitors annotation quality and flags issues',
    status: 'active',
    accuracy: 88.4,
    throughput: 2156,
    lastUsed: '30 sec ago',
    icon: <Shield className="w-5 h-5" />,
    capabilities: ['Quality Scoring', 'Anomaly Detection', 'Bias Detection'],
    contract: {
      inputTypes: ['Annotations', 'Metadata'],
      outputFormat: 'Quality scores and alerts',
      sla: { maxLatency: '50ms', minAccuracy: 85, uptime: 99.8 },
    },
  },
  {
    id: 'AG-024',
    name: 'Workflow Orchestrator',
    category: 'workflow',
    description: 'Manages and optimizes annotation workflows',
    status: 'active',
    accuracy: 92.1,
    throughput: 456,
    lastUsed: '1 min ago',
    icon: <Network className="w-5 h-5" />,
    capabilities: ['Task Routing', 'Load Balancing', 'Priority Management'],
    contract: {
      inputTypes: ['Workflow Definitions', 'Task Metadata'],
      outputFormat: 'Execution plans and status updates',
      sla: { maxLatency: '100ms', minAccuracy: 90, uptime: 99.9 },
    },
  },
];

const categoryConfig = {
  vision: { color: 'bg-gray-100', label: 'Vision' },
  nlp: { color: 'bg-gray-100', label: 'NLP' },
  speech: { color: 'bg-gray-100', label: 'Speech' },
  safety: { color: 'bg-gray-100', label: 'Safety' },
  workflow: { color: 'bg-gray-100', label: 'Workflow' },
};

const statusConfig = {
  active: { color: 'bg-purple-600', label: 'Active', icon: <CheckCircle2 className="w-4 h-4" /> },
  inactive: { color: 'bg-gray-500', label: 'Inactive', icon: <Clock className="w-4 h-4" /> },
  training: { color: 'bg-gray-400', label: 'Training', icon: <Activity className="w-4 h-4" /> },
  error: { color: 'bg-red-500', label: 'Error', icon: <AlertTriangle className="w-4 h-4" /> },
};

interface NavigationProps {
  onNavigate?: (view: string, context?: any) => void;
}

export function AIAgentsDashboard({ onNavigate }: NavigationProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  const filteredAgents = selectedCategory
    ? agentData.filter((agent) => {
        if (selectedCategory === 'accuracy') return agent.accuracy < 90;
        if (selectedCategory === 'performance') return agent.throughput < 500;
        if (selectedCategory === 'reliability')
          return agent.status === 'error' || agent.status === 'training';
        if (selectedCategory === 'optimized')
          return agent.accuracy >= 90 && agent.status === 'active';
        return true;
      })
    : agentData;

  // Transform technical categories to problem-solving categories
  const problemBasedStats = [
    {
      category: 'accuracy',
      label: 'Accuracy Issues',
      color: 'bg-red-500',
      count: agentData.filter((a) => a.accuracy < 90).length,
      description: 'Agents below quality thresholds',
    },
    {
      category: 'performance',
      label: 'Performance Issues',
      color: 'bg-gray-400',
      count: agentData.filter((a) => a.throughput < 500).length,
      description: 'Agents with low throughput',
    },
    {
      category: 'reliability',
      label: 'Reliability Concerns',
      color: 'bg-gray-500',
      count: agentData.filter((a) => a.status === 'error' || a.status === 'training').length,
      description: 'Agents needing attention',
    },
    {
      category: 'optimized',
      label: 'Performing Well',
      color: 'bg-purple-600',
      count: agentData.filter((a) => a.accuracy >= 90 && a.status === 'active').length,
      description: 'Agents meeting standards',
    },
  ];

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header with Purpose Statement */}
      <div className="bg-white border-b border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              {onNavigate && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate('dashboard')}
                  className="text-gray-600 hover:text-gray-900"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              )}
              <h1 className="text-2xl font-bold text-gray-900">AI Agents Dashboard</h1>
            </div>
            <p className="text-lg text-gray-700 mb-3">
              I help you find agents that solve specific annotation problems, monitor their quality
              performance, and ensure they meet your accuracy requirements.
            </p>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                <span>Find agents by problem they solve</span>
              </div>
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4" />
                <span>Monitor quality performance</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Identify underperforming agents</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => onNavigate?.('workflow-execution', { context: 'agent-settings' })}
            >
              <Settings className="w-4 h-4 mr-2" />
              Agent Settings
            </Button>
            <Button
              onClick={() =>
                onNavigate?.('agent-marketplace', {
                  context: 'create-agent',
                  selectedAgents: agentData,
                })
              }
              variant="primary"
            >
              <Zap className="w-4 h-4 mr-2" />
              Create Agent
            </Button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-3">
          <Button
            variant={selectedCategory === null ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory(null)}
            className="h-8"
          >
            All Agents ({agentData.length})
          </Button>
          {problemBasedStats.map((stat) => (
            <Button
              key={stat.category}
              variant={selectedCategory === stat.category ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(stat.category)}
              className="h-8"
            >
              <div className={`w-2 h-2 rounded-full ${stat.color} mr-2`} />
              {stat.label} ({stat.count})
            </Button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Agent Grid */}
        <div className="flex-1 p-6">
          {/* Performance Overview Cards */}
          <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Active Agents</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {agentData.filter((a) => a.status === 'active').length}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Brain className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-green-600" />
                  <span className="text-xs text-green-600">100% operational</span>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Avg Accuracy</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {(
                        agentData.reduce((acc, a) => acc + a.accuracy, 0) / agentData.length
                      ).toFixed(1)}
                      %
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Target className="w-5 h-5 text-green-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-green-600" />
                  <span className="text-xs text-green-600">Above target</span>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Daily Volume</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {agentData
                        .filter((a) => a.performance?.processedToday)
                        .reduce((acc, a) => acc + (a.performance?.processedToday || 0), 0)
                        .toLocaleString()}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  <Activity className="w-3 h-3 text-blue-600" />
                  <span className="text-xs text-blue-600">Processing load</span>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">System Health</p>
                    <p className="text-2xl font-bold text-green-600">Optimal</p>
                  </div>
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Monitor className="w-5 h-5 text-green-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-green-600" />
                  <span className="text-xs text-green-600">
                    {agentData.filter((a) => a.performance?.alertCount === 0).length} of{' '}
                    {agentData.length} healthy
                  </span>
                </div>
              </Card>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAgents.map((agent) => (
              <Card
                key={agent.id}
                className="p-6 hover:shadow-lg transition-all duration-200 cursor-pointer"
                onClick={() => setSelectedAgent(agent)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg ${categoryConfig[agent.category].color} bg-opacity-10 flex items-center justify-center`}
                    >
                      {agent.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{agent.name}</h3>
                      <p className="text-xs text-gray-500">{agent.id}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`${statusConfig[agent.status].color} text-white border-0`}
                    >
                      {statusConfig[agent.status].icon}
                      <span className="ml-1">{statusConfig[agent.status].label}</span>
                    </Badge>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-4">{agent.description}</p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Accuracy</span>
                    <span className="text-sm font-semibold text-gray-900">{agent.accuracy}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${agent.accuracy}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Throughput</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {agent.throughput}/hr
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Last Used</span>
                    <span className="text-sm font-medium text-gray-700">{agent.lastUsed}</span>
                  </div>

                  {/* Enhanced Performance Indicators */}
                  {agent.performance && (
                    <>
                      <div className="border-t border-gray-100 pt-3 mt-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-gray-500">Performance</span>
                          <div className="flex items-center gap-1">
                            {agent.performance.trend === 'up' && (
                              <TrendingUp className="w-3 h-3 text-green-600" />
                            )}
                            {agent.performance.trend === 'down' && (
                              <TrendingDown className="w-3 h-3 text-red-500" />
                            )}
                            {agent.performance.trend === 'stable' && (
                              <Activity className="w-3 h-3 text-gray-500" />
                            )}
                            {agent.performance.alertCount > 0 && (
                              <div className="flex items-center gap-1 text-red-600">
                                <Bell className="w-3 h-3" />
                                <span className="text-xs">{agent.performance.alertCount}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-gray-500">Load:</span>
                            <span
                              className={`font-medium ${
                                agent.performance.currentLoad > 80
                                  ? 'text-red-600'
                                  : agent.performance.currentLoad > 60
                                    ? 'text-yellow-600'
                                    : 'text-green-600'
                              }`}
                            >
                              {agent.performance.currentLoad}%
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">Response:</span>
                            <span className="font-medium text-gray-900">
                              {agent.performance.responseTime}ms
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">Errors:</span>
                            <span
                              className={`font-medium ${
                                agent.performance.errorRate > 5
                                  ? 'text-red-600'
                                  : agent.performance.errorRate > 2
                                    ? 'text-yellow-600'
                                    : 'text-green-600'
                              }`}
                            >
                              {agent.performance.errorRate}%
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">Today:</span>
                            <span className="font-medium text-purple-600">
                              {agent.performance.processedToday > 1000
                                ? `${(agent.performance.processedToday / 1000).toFixed(1)}k`
                                : agent.performance.processedToday}
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs">
                      {categoryConfig[agent.category].label}
                    </Badge>
                    <div className="flex items-center gap-2">
                      {agent.status === 'active' ? (
                        <Button size="sm" variant="outline">
                          <Pause className="w-3 h-3" />
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline">
                          <Play className="w-3 h-3" />
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        <MoreHorizontal className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Agent Details Overlay */}
        <AnimatePresence>
          {selectedAgent && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black bg-opacity-50 z-40"
                onClick={() => setSelectedAgent(null)}
              />

              {/* Agent Details Panel */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl z-50 overflow-y-auto"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Agent Details</h2>
                    <Button variant="outline" size="sm" onClick={() => setSelectedAgent(null)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className={`w-12 h-12 rounded-lg ${categoryConfig[selectedAgent.category].color} flex items-center justify-center`}
                        >
                          {selectedAgent.icon}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{selectedAgent.name}</h3>
                          <p className="text-sm text-gray-500">{selectedAgent.id}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">{selectedAgent.description}</p>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Performance Metrics</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Accuracy</span>
                          <span className="font-semibold text-purple-600">
                            {selectedAgent.accuracy}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Throughput</span>
                          <span className="font-semibold">{selectedAgent.throughput}/hr</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Uptime</span>
                          <span className="font-semibold">
                            {selectedAgent.contract.sla.uptime}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Capabilities</h4>
                      <div className="space-y-2">
                        {selectedAgent.capabilities.map((capability, idx) => (
                          <Badge key={idx} variant="secondary" className="mr-2 mb-2">
                            {capability}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Contract SLA</h4>
                      <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Max Latency</span>
                          <span className="font-medium">
                            {selectedAgent.contract.sla.maxLatency}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Min Accuracy</span>
                          <span className="font-medium">
                            {selectedAgent.contract.sla.minAccuracy}%
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Guaranteed Uptime</span>
                          <span className="font-medium">{selectedAgent.contract.sla.uptime}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        className="flex-1"
                        onClick={() =>
                          onNavigate?.('workflow-execution', {
                            context: 'agent-configuration',
                            agentId: selectedAgent.id,
                            agentName: selectedAgent.name,
                          })
                        }
                      >
                        Configure
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() =>
                          onNavigate?.('quality-monitoring', {
                            context: 'agent-testing',
                            agentId: selectedAgent.id,
                            agentName: selectedAgent.name,
                          })
                        }
                      >
                        Test Agent
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
