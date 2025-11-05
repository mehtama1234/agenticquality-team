import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Users,
  Zap,
  BarChart3,
  Activity,
  Brain,
  Target,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign,
  Eye,
  Settings,
  Play,
  Pause,
  RotateCcw,
  Filter,
  Search,
  Download
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

interface Agent {
  id: string;
  name: string;
  type: 'quality-reviewer' | 'error-detector' | 'performance-monitor' | 'compliance-checker' | 'code-analyzer';
  status: 'active' | 'idle' | 'training' | 'error' | 'maintenance';
  performance: {
    accuracy: number;
    speed: number;
    reliability: number;
    efficiency: number;
  };
  collaboration: {
    humanInteractions: number;
    tasksCompleted: number;
    handoffs: number;
    approvalRate: number;
  };
  roi: {
    costSavings: number;
    timeReduction: number;
    qualityImprovement: number;
  };
  lastActive: string;
  workload: number;
}

interface CollaborationEvent {
  id: string;
  agentId: string;
  humanId: string;
  type: 'handoff' | 'review' | 'approval' | 'escalation' | 'feedback';
  timestamp: string;
  outcome: 'success' | 'pending' | 'failed';
  description: string;
}

const ConsolidatedAIQualityAgentsHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('agent-grid');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Mock agent data
  const agents: Agent[] = [
    {
      id: 'agent-1',
      name: 'QualityGuard Pro',
      type: 'quality-reviewer',
      status: 'active',
      performance: { accuracy: 94, speed: 87, reliability: 96, efficiency: 89 },
      collaboration: { humanInteractions: 234, tasksCompleted: 1567, handoffs: 45, approvalRate: 92 },
      roi: { costSavings: 125000, timeReduction: 67, qualityImprovement: 23 },
      lastActive: '2024-01-15T11:30:00Z',
      workload: 78
    },
    {
      id: 'agent-2',
      name: 'ErrorHunter AI',
      type: 'error-detector',
      status: 'active',
      performance: { accuracy: 98, speed: 92, reliability: 94, efficiency: 95 },
      collaboration: { humanInteractions: 156, tasksCompleted: 2341, handoffs: 23, approvalRate: 97 },
      roi: { costSavings: 89000, timeReduction: 54, qualityImprovement: 31 },
      lastActive: '2024-01-15T11:28:00Z',
      workload: 85
    },
    {
      id: 'agent-3',
      name: 'PerfMonitor',
      type: 'performance-monitor',
      status: 'training',
      performance: { accuracy: 82, speed: 76, reliability: 88, efficiency: 79 },
      collaboration: { humanInteractions: 89, tasksCompleted: 567, handoffs: 34, approvalRate: 85 },
      roi: { costSavings: 45000, timeReduction: 32, qualityImprovement: 18 },
      lastActive: '2024-01-15T10:45:00Z',
      workload: 45
    },
    {
      id: 'agent-4',
      name: 'ComplianceBot',
      type: 'compliance-checker',
      status: 'active',
      performance: { accuracy: 99, speed: 84, reliability: 97, efficiency: 91 },
      collaboration: { humanInteractions: 67, tasksCompleted: 890, handoffs: 12, approvalRate: 99 },
      roi: { costSavings: 156000, timeReduction: 78, qualityImprovement: 45 },
      lastActive: '2024-01-15T11:25:00Z',
      workload: 62
    },
    {
      id: 'agent-5',
      name: 'CodeAnalyst',
      type: 'code-analyzer',
      status: 'idle',
      performance: { accuracy: 91, speed: 88, reliability: 93, efficiency: 86 },
      collaboration: { humanInteractions: 123, tasksCompleted: 1234, handoffs: 28, approvalRate: 89 },
      roi: { costSavings: 78000, timeReduction: 43, qualityImprovement: 27 },
      lastActive: '2024-01-15T09:15:00Z',
      workload: 15
    }
  ];

  // Mock collaboration events
  const collaborationEvents: CollaborationEvent[] = [
    {
      id: 'event-1',
      agentId: 'agent-1',
      humanId: 'user-123',
      type: 'handoff',
      timestamp: '2024-01-15T11:30:00Z',
      outcome: 'success',
      description: 'Quality review handoff to human expert for complex edge case'
    },
    {
      id: 'event-2',
      agentId: 'agent-2',
      humanId: 'user-456',
      type: 'approval',
      timestamp: '2024-01-15T11:25:00Z',
      outcome: 'pending',
      description: 'Error detection results pending human approval'
    },
    {
      id: 'event-3',
      agentId: 'agent-4',
      humanId: 'user-789',
      type: 'escalation',
      timestamp: '2024-01-15T11:20:00Z',
      outcome: 'success',
      description: 'Compliance violation escalated to regulatory team'
    }
  ];

  // Performance data for charts
  const performanceData = [
    { time: '00:00', accuracy: 92, speed: 85, efficiency: 88 },
    { time: '04:00', accuracy: 94, speed: 87, efficiency: 90 },
    { time: '08:00', accuracy: 96, speed: 89, efficiency: 93 },
    { time: '12:00', accuracy: 95, speed: 91, efficiency: 94 },
    { time: '16:00', accuracy: 97, speed: 88, efficiency: 92 },
    { time: '20:00', accuracy: 93, speed: 86, efficiency: 89 }
  ];

  const getAgentTypeColor = (type: Agent['type']) => {
    const colors = {
      'quality-reviewer': 'bg-purple-500',
      'error-detector': 'bg-purple-500',
      'performance-monitor': 'bg-purple-500',
      'compliance-checker': 'bg-purple-500',
      'code-analyzer': 'bg-purple-500'
    };
    return colors[type];
  };

  const getStatusColor = (status: Agent['status']) => {
    const colors = {
      active: 'text-purple-600 bg-purple-100',
      idle: 'text-purple-400 bg-purple-100',
      training: 'text-purple-600 bg-purple-100',
      error: 'text-purple-600 bg-purple-100',
      maintenance: 'text-gray-600 bg-gray-100'
    };
    return colors[status];
  };

  const getStatusIcon = (status: Agent['status']) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4" />;
      case 'idle': return <Clock className="w-4 h-4" />;
      case 'training': return <Brain className="w-4 h-4" />;
      case 'error': return <AlertCircle className="w-4 h-4" />;
      case 'maintenance': return <Settings className="w-4 h-4" />;
    }
  };

  const filteredAgents = agents.filter(agent => {
    const matchesSearch = agent.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || agent.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const renderAgentGrid = () => (
    <div className="space-y-6">
      {/* Agent Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAgents.map(agent => (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => setSelectedAgent(agent)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${getAgentTypeColor(agent.type)} text-white`}>
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{agent.name}</h3>
                  <p className="text-sm text-gray-600 capitalize">{agent.type.replace('-', ' ')}</p>
                </div>
              </div>
              <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(agent.status)}`}>
                {getStatusIcon(agent.status)}
                <span className="capitalize">{agent.status}</span>
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Accuracy</span>
                <span className="font-medium">{agent.performance.accuracy}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full"
                  style={{ width: `${agent.performance.accuracy}%` }}
                />
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Current Workload</span>
                <span className="font-medium">{agent.workload}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${agent.workload > 80 ? 'bg-purple-500' : agent.workload > 60 ? 'bg-purple-500' : 'bg-purple-500'}`}
                  style={{ width: `${agent.workload}%` }}
                />
              </div>

              <div className="pt-2 border-t border-gray-200">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{agent.collaboration.tasksCompleted} tasks</span>
                  <span>{agent.collaboration.approvalRate}% approval</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Agent Details Panel */}
      <AnimatePresence>
        {selectedAgent && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Agent Details: {selectedAgent.name}</h3>
              <button
                onClick={() => setSelectedAgent(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Performance Metrics */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Performance Metrics</h4>
                <div className="space-y-3">
                  {Object.entries(selectedAgent.performance).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <span className="text-gray-600 capitalize">{key}</span>
                      <span className="font-medium">{value}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Collaboration Stats */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Collaboration</h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Human Interactions</span>
                    <span className="font-medium">{selectedAgent.collaboration.humanInteractions}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tasks Completed</span>
                    <span className="font-medium">{selectedAgent.collaboration.tasksCompleted}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Handoffs</span>
                    <span className="font-medium">{selectedAgent.collaboration.handoffs}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Approval Rate</span>
                    <span className="font-medium">{selectedAgent.collaboration.approvalRate}%</span>
                  </div>
                </div>
              </div>

              {/* ROI Metrics */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">ROI Impact</h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Cost Savings</span>
                    <span className="font-medium text-purple-600">${selectedAgent.roi.costSavings.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Time Reduction</span>
                    <span className="font-medium">{selectedAgent.roi.timeReduction}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Quality Improvement</span>
                    <span className="font-medium">{selectedAgent.roi.qualityImprovement}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex space-x-3">
              <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Configure
              </button>
              <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 flex items-center gap-2">
                <Eye className="w-4 h-4" />
                View Logs
              </button>
              <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 flex items-center gap-2">
                <RotateCcw className="w-4 h-4" />
                Restart
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const renderCollaboration = () => (
    <div className="space-y-6">
      {/* Real-time Collaboration Flow */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-purple-500" />
          Real-time Collaboration Flow
        </h3>

        <div className="space-y-4">
          {collaborationEvents.map(event => (
            <div key={event.id} className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg">
              <div className={`p-2 rounded-full ${getAgentTypeColor(agents.find(a => a.id === event.agentId)?.type || 'quality-reviewer')}`}>
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-medium text-gray-900">
                    {agents.find(a => a.id === event.agentId)?.name}
                  </span>
                  <span className="text-gray-500">→</span>
                  <span className="text-gray-700">{event.humanId}</span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    event.outcome === 'success' ? 'bg-purple-100 text-purple-800' :
                    event.outcome === 'pending' ? 'bg-purple-100 text-purple-400' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {event.outcome}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{event.description}</p>
                <p className="text-xs text-gray-500 mt-1">{new Date(event.timestamp).toLocaleString()}</p>
              </div>
              <span className={`px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 capitalize`}>
                {event.type}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Collaboration Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Collaborations</p>
              <p className="text-2xl font-bold text-gray-900">23</p>
            </div>
            <Users className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-purple-600">94.2%</p>
            </div>
            <CheckCircle className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
              <p className="text-2xl font-bold text-purple-600">2.3m</p>
            </div>
            <Clock className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Handoffs Today</p>
              <p className="text-2xl font-bold text-purple-400">67</p>
            </div>
            <Activity className="w-8 h-8 text-purple-400" />
          </div>
        </div>
      </div>
    </div>
  );

  const renderPerformanceAnalytics = () => (
    <div className="space-y-6">
      {/* Performance Charts */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Agent Performance Over Time</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="accuracy" stroke="#8B5CF6" strokeWidth={2} name="Accuracy" />
              <Line type="monotone" dataKey="speed" stroke="#10B981" strokeWidth={2} name="Speed" />
              <Line type="monotone" dataKey="efficiency" stroke="#F59E0B" strokeWidth={2} name="Efficiency" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ROI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-purple-500" />
            Total Cost Savings
          </h4>
          <p className="text-3xl font-bold text-purple-600 mb-2">$493K</p>
          <p className="text-sm text-gray-600">+23% from last month</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-500" />
            Time Reduction
          </h4>
          <p className="text-3xl font-bold text-purple-600 mb-2">54.8%</p>
          <p className="text-sm text-gray-600">Average across all agents</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-500" />
            Quality Improvement
          </h4>
          <p className="text-3xl font-bold text-purple-600 mb-2">28.9%</p>
          <p className="text-sm text-gray-600">Quality score enhancement</p>
        </div>
      </div>
    </div>
  );

  const renderROICalculator = () => (
    <div className="space-y-6">
      {/* ROI Calculator */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">ROI Impact Calculator</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Cost Analysis</h4>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Agent Development Cost</span>
                <span className="font-medium">$125,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Monthly Operating Cost</span>
                <span className="font-medium">$8,500</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Training & Maintenance</span>
                <span className="font-medium">$3,200</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between font-semibold">
                  <span>Total Monthly Cost</span>
                  <span>$11,700</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3">Savings Analysis</h4>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Labor Cost Reduction</span>
                <span className="font-medium text-purple-600">$45,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Error Prevention Savings</span>
                <span className="font-medium text-purple-600">$23,400</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Efficiency Gains</span>
                <span className="font-medium text-purple-600">$18,900</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between font-semibold">
                  <span>Total Monthly Savings</span>
                  <span className="text-purple-600">$87,300</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-purple-50 rounded-lg">
          <div className="flex justify-between items-center">
            <div>
              <p className="font-semibold text-purple-900">Net Monthly ROI</p>
              <p className="text-sm text-purple-700">Return on Investment</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-purple-600">$75,600</p>
              <p className="text-sm text-purple-700">646% ROI</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'agent-grid', label: 'Agent Grid', icon: Bot },
    { id: 'collaboration', label: 'Human-AI Collaboration', icon: Users },
    { id: 'performance', label: 'Performance Analytics', icon: BarChart3 },
    { id: 'roi-calculator', label: 'ROI Calculator', icon: DollarSign }
  ];

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <Bot className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                AI Quality Agents Hub
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full font-medium">
                  CONSOLIDATED
                </span>
                <span>AI-powered quality control and human-AI collaboration monitoring</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search agents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="idle">Idle</option>
              <option value="training">Training</option>
              <option value="error">Error</option>
              <option value="maintenance">Maintenance</option>
            </select>

            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export Report
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'agent-grid' && renderAgentGrid()}
            {activeTab === 'collaboration' && renderCollaboration()}
            {activeTab === 'performance' && renderPerformanceAnalytics()}
            {activeTab === 'roi-calculator' && renderROICalculator()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ConsolidatedAIQualityAgentsHub;