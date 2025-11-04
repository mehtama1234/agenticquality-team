import React, { useState } from 'react';
import { useSecurityVideoData } from '../data/dataLoader';
import { motion } from 'framer-motion';
import {
  Bot,
  Users,
  Shield,
  Activity,
  Brain,
  CheckCircle,
  AlertTriangle,
  Eye,
  Settings,
  Play,
  Pause,
  RotateCcw,
  Target,
  Zap,
  Clock,
  TrendingUp,
  Star,
  Award,
  Cpu,
  Database,
  Network,
  MessageSquare,
  BarChart3,
  PieChart,
  LineChart
} from 'lucide-react';

const AgentCommandCenterPage: React.FC = () => {
  const { getSecurityVideoData, getQualityAgentsData, getHumanAgentsData } = useSecurityVideoData();
  const [activeTab, setActiveTab] = useState<'ai-agents' | 'human-agents' | 'security-agents'>('ai-agents');

  try {
    const securityData = getSecurityVideoData();
    const qualityData = getQualityAgentsData();
    const humanData = getHumanAgentsData();

    const tabs = [
      { id: 'ai-agents', label: 'AI Quality Agents', icon: Bot, count: qualityData?.aiAgents?.length || 0 },
      { id: 'human-agents', label: 'Human Analysts', icon: Users, count: humanData?.humanAgents?.length || 0 },
      { id: 'security-agents', label: 'Security Agents', icon: Shield, count: securityData?.securityAgents?.length || 0 }
    ];

    const getStatusColor = (status: string) => {
      switch (status) {
        case 'active': case 'online': return 'text-green-600 bg-green-100';
        case 'idle': case 'busy': return 'text-yellow-600 bg-yellow-100';
        case 'offline': case 'error': return 'text-red-600 bg-red-100';
        default: return 'text-gray-600 bg-gray-100';
      }
    };

    const renderAIAgentsTab = () => (
      <div className="space-y-6">
        {/* AI Agents Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total AI Agents</p>
                <p className="text-3xl font-bold text-blue-600">{qualityData?.overview?.totalAgents || 0}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Bot className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Agents</p>
                <p className="text-3xl font-bold text-green-600">{qualityData?.overview?.activeAgents || 0}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tasks Completed</p>
                <p className="text-3xl font-bold text-purple-600">{qualityData?.overview?.tasksCompleted || 0}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Performance</p>
                <p className="text-3xl font-bold text-orange-600">{qualityData?.overview?.avgPerformance || 0}%</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* AI Agents Grid */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">AI Quality Agents</h2>
            <p className="text-gray-600">Autonomous agents handling quality analysis and optimization</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {qualityData?.aiAgents?.map((agent: any) => (
                <motion.div
                  key={agent.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <Brain className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{agent.name}</h3>
                        <p className="text-sm text-gray-600">{agent.type}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(agent.status)}`}>
                      {agent.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>Performance:</span>
                      <span className="font-medium">{agent.performance}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tasks Today:</span>
                      <span className="font-medium">{agent.tasksToday}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Uptime:</span>
                      <span className="font-medium">{agent.uptime}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-600 mb-1">Current Task:</div>
                    <div className="text-sm font-medium text-gray-900">{agent.currentTask}</div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm hover:bg-blue-100">
                      <Settings className="w-4 h-4" />
                      Configure
                    </button>
                    <button className="px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )) || []}
            </div>
          </div>
        </div>
      </div>
    );

    const renderHumanAgentsTab = () => (
      <div className="space-y-6">
        {/* Human Agents Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Analysts</p>
                <p className="text-3xl font-bold text-purple-600">{humanData?.overview?.totalAnalysts || 0}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Online Now</p>
                <p className="text-3xl font-bold text-green-600">{humanData?.overview?.onlineAnalysts || 0}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Efficiency</p>
                <p className="text-3xl font-bold text-blue-600">{humanData?.overview?.avgEfficiency || 0}%</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Activity className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Reviews Today</p>
                <p className="text-3xl font-bold text-orange-600">{humanData?.overview?.reviewsToday || 0}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <Star className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Human Agents Grid */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Human Quality Analysts</h2>
            <p className="text-gray-600">Expert human reviewers and quality assessors</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {humanData?.humanAgents?.map((agent: any) => (
                <motion.div
                  key={agent.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-full">
                        <Users className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{agent.name}</h3>
                        <p className="text-sm text-gray-600">{agent.role}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(agent.status)}`}>
                      {agent.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>Efficiency:</span>
                      <span className="font-medium">{agent.efficiency}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Reviews Today:</span>
                      <span className="font-medium">{agent.reviewsToday}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Quality Score:</span>
                      <span className="font-medium">{agent.qualityScore}%</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-600 mb-1">Specialization:</div>
                    <div className="text-sm font-medium text-gray-900">{agent.specialization}</div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg text-sm hover:bg-purple-100">
                      <MessageSquare className="w-4 h-4" />
                      Message
                    </button>
                    <button className="px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )) || []}
            </div>
          </div>
        </div>
      </div>
    );

    const renderSecurityAgentsTab = () => (
      <div className="space-y-6">
        {/* Security Agents Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Security Agents</p>
                <p className="text-3xl font-bold text-red-600">{securityData?.securityAgents?.length || 0}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <Shield className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Monitoring</p>
                <p className="text-3xl font-bold text-green-600">{securityData?.monitoring?.activeCameras || 0}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Eye className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Threat Level</p>
                <p className="text-3xl font-bold text-yellow-600">LOW</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Detection Rate</p>
                <p className="text-3xl font-bold text-blue-600">99.2%</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Security Agents Grid */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Security Video Agents</h2>
            <p className="text-gray-600">AI agents monitoring video feeds for security threats</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {securityData?.securityAgents?.map((agent: any) => (
                <motion.div
                  key={agent.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-100 rounded-full">
                        <Shield className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{agent.name}</h3>
                        <p className="text-sm text-gray-600">{agent.type}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(agent.status)}`}>
                      {agent.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>Accuracy:</span>
                      <span className="font-medium">{agent.accuracy}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cameras:</span>
                      <span className="font-medium">{agent.camerasMonitored}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Detections:</span>
                      <span className="font-medium">{agent.detectionsToday}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-600 mb-1">Specialization:</div>
                    <div className="text-sm font-medium text-gray-900">{agent.specialization}</div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg text-sm hover:bg-red-100">
                      <Settings className="w-4 h-4" />
                      Configure
                    </button>
                    <button className="px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )) || []}
            </div>
          </div>
        </div>
      </div>
    );

    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Agent Command Center</h1>
              <p className="text-gray-600">Unified management for AI, Human, and Security agents</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-purple-500 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                    <span className="ml-2 bg-gray-100 text-gray-600 py-1 px-2 rounded-full text-xs">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'ai-agents' && renderAIAgentsTab()}
            {activeTab === 'human-agents' && renderHumanAgentsTab()}
            {activeTab === 'security-agents' && renderSecurityAgentsTab()}
          </div>
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <Bot className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Error Loading Agent Data</h2>
          <p className="text-gray-600">Unable to load agent command center information.</p>
        </div>
      </div>
    );
  }
};

export default AgentCommandCenterPage;