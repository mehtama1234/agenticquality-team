import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Users,
  Settings,
  Zap,
  Shield,
  BarChart3,
  Activity,
  Bell,
  Eye,
  RefreshCw,
  ChevronRight,
  Play,
  Pause,
  Filter
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ConsolidatedQualityIntelligenceCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState('command-center');
  const [alertFilter, setAlertFilter] = useState('all');

  // Mock data for Quality Command Center
  const systemOverview = {
    totalSystems: 47,
    activeSystems: 42,
    systemHealth: 94.7,
    alertsActive: 23,
    criticalIssues: 3,
    qualityScore: 91.2,
    processingRate: 2847,
    uptime: 99.3
  };

  const liveAlerts = [
    { id: 1, severity: 'critical', title: 'RUBY Training Pipeline Failure', description: 'Training effectiveness dashboard showing 45% drop in completion rates', time: '2 min ago', source: 'RUBY Training', status: 'active', assignee: 'Quality Team Alpha' },
    { id: 2, severity: 'high', title: 'Error Pattern Spike Detected', description: 'Anomalous error pattern in video processing - 340% increase in transcription failures', time: '5 min ago', source: 'Pattern Intelligence', status: 'investigating', assignee: 'Error Analysis Team' },
    { id: 3, severity: 'medium', title: 'Compliance Audit Deadline', description: 'GDPR compliance audit required for Bedrock PII generation within 48 hours', time: '12 min ago', source: 'Compliance Hub', status: 'pending', assignee: 'Compliance Team' },
    { id: 4, severity: 'high', title: 'Quality Agent Performance Drop', description: 'AI quality agents showing 23% accuracy decrease in multi-language processing', time: '18 min ago', source: 'AI Agents Hub', status: 'active', assignee: 'AI Quality Team' },
    { id: 5, severity: 'low', title: 'Routine Maintenance Required', description: 'Crystal 2.0 data pipelines scheduled for optimization maintenance', time: '1 hour ago', source: 'Pipeline Controller', status: 'scheduled', assignee: 'DevOps Team' }
  ];

  const systemHealthData = [
    { time: '00:00', overall: 94.2, ruby: 92.1, emerald: 96.3, video: 89.7, compliance: 97.8 },
    { time: '04:00', overall: 95.1, ruby: 93.4, emerald: 96.1, video: 91.2, compliance: 98.1 },
    { time: '08:00', overall: 94.7, ruby: 91.8, emerald: 95.9, video: 90.3, compliance: 97.9 },
    { time: '12:00', overall: 93.9, ruby: 89.7, emerald: 95.2, video: 88.1, compliance: 97.2 },
    { time: '16:00', overall: 94.3, ruby: 90.9, emerald: 96.7, video: 89.8, compliance: 97.6 },
    { time: '20:00', overall: 94.7, ruby: 92.3, emerald: 96.1, video: 90.7, compliance: 97.8 }
  ];

  const quickActions = [
    { id: 'escalate-critical', label: 'Escalate Critical Issues', icon: AlertTriangle, count: 3, color: 'bg-purple-500' },
    { id: 'run-diagnostics', label: 'Run System Diagnostics', icon: Settings, count: 0, color: 'bg-purple-600' },
    { id: 'generate-report', label: 'Generate Quality Report', icon: BarChart3, count: 0, color: 'bg-purple-400' },
    { id: 'schedule-maintenance', label: 'Schedule Maintenance', icon: Clock, count: 2, color: 'bg-purple-300' }
  ];

  const activeOperations = [
    { id: 1, name: 'RUBY Model Training', progress: 67, status: 'running', eta: '2.3 hours', priority: 'high' },
    { id: 2, name: 'Error Pattern Analysis', progress: 89, status: 'running', eta: '15 minutes', priority: 'critical' },
    { id: 3, name: 'Compliance Audit Prep', progress: 34, status: 'paused', eta: '6 hours', priority: 'medium' },
    { id: 4, name: 'Pipeline Optimization', progress: 92, status: 'running', eta: '5 minutes', priority: 'low' }
  ];

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-purple-700 bg-purple-50 text-purple-800';
      case 'high': return 'border-purple-600 bg-purple-50 text-purple-800';
      case 'medium': return 'border-purple-500 bg-purple-50 text-purple-800';
      case 'low': return 'border-purple-400 bg-purple-50 text-purple-800';
      default: return 'border-gray-500 bg-gray-50 text-gray-800';
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-purple-100 text-purple-700';
      case 'high': return 'bg-purple-100 text-purple-700';
      case 'medium': return 'bg-purple-100 text-purple-700';
      case 'low': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredAlerts = alertFilter === 'all' ? liveAlerts : liveAlerts.filter(alert => alert.severity === alertFilter);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'command-center':
        return (
          <div className="grid grid-cols-12 gap-6 h-full">
            {/* Alert Feed - Left Column */}
            <div className="col-span-4 space-y-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 h-full">
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 flex items-center">
                      <Bell className="w-5 h-5 text-purple-600 mr-2" />
                      Live Alert Feed
                    </h3>
                    <div className="flex items-center space-x-2">
                      <select
                        value={alertFilter}
                        onChange={(e) => setAlertFilter(e.target.value)}
                        className="text-sm border rounded px-2 py-1"
                      >
                        <option value="all">All Alerts</option>
                        <option value="critical">Critical</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                      <RefreshCw className="w-4 h-4 text-gray-500 cursor-pointer hover:text-gray-700" />
                    </div>
                  </div>
                </div>
                <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
                  {filteredAlerts.map((alert) => (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`border rounded-lg p-3 cursor-pointer hover:shadow-md transition-shadow ${getSeverityColor(alert.severity)}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${getSeverityBadge(alert.severity)}`}>
                          {alert.severity.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500">{alert.time}</span>
                      </div>
                      <h4 className="font-medium text-sm mb-1">{alert.title}</h4>
                      <p className="text-xs text-gray-600 mb-2">{alert.description}</p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">Source: {alert.source}</span>
                        <span className="font-medium text-purple-600">{alert.assignee}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Central Command Area */}
            <div className="col-span-5 space-y-4">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl shadow-sm p-4 border border-gray-100"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">System Health</p>
                      <p className="text-2xl font-bold text-gray-900">{systemOverview.systemHealth}%</p>
                    </div>
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-purple-600" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white rounded-xl shadow-sm p-4 border border-gray-100"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                      <p className="text-2xl font-bold text-gray-900">{systemOverview.alertsActive}</p>
                    </div>
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-purple-600" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white rounded-xl shadow-sm p-4 border border-gray-100"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Quality Score</p>
                      <p className="text-2xl font-bold text-gray-900">{systemOverview.qualityScore}%</p>
                    </div>
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-purple-600" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white rounded-xl shadow-sm p-4 border border-gray-100"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Uptime</p>
                      <p className="text-2xl font-bold text-gray-900">{systemOverview.uptime}%</p>
                    </div>
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Activity className="w-5 h-5 text-purple-600" />
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* System Health Chart */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health Trends</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={systemHealthData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis domain={[85, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="overall" stroke="#3B82F6" strokeWidth={2} name="Overall Health" />
                    <Line type="monotone" dataKey="ruby" stroke="#10B981" strokeWidth={2} name="RUBY Systems" />
                    <Line type="monotone" dataKey="emerald" stroke="#F59E0B" strokeWidth={2} name="Emerald Systems" />
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>
            </div>

            {/* Right Action Panel */}
            <div className="col-span-3 space-y-4">
              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="font-semibold text-gray-900 flex items-center">
                    <Zap className="w-5 h-5 text-purple-600 mr-2" />
                    Quick Actions
                  </h3>
                </div>
                <div className="p-4 space-y-3">
                  {quickActions.map((action) => (
                    <motion.button
                      key={action.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                    >
                      <div className="flex items-center">
                        <div className={`w-8 h-8 ${action.color} rounded-lg flex items-center justify-center mr-3`}>
                          <action.icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm font-medium text-gray-900">{action.label}</span>
                      </div>
                      {action.count > 0 && (
                        <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full">
                          {action.count}
                        </span>
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Active Operations */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="font-semibold text-gray-900 flex items-center">
                    <Settings className="w-5 h-5 text-purple-600 mr-2" />
                    Active Operations
                  </h3>
                </div>
                <div className="p-4 space-y-3">
                  {activeOperations.map((operation) => (
                    <div key={operation.id} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">{operation.name}</span>
                        <div className="flex items-center">
                          {operation.status === 'running' ? (
                            <Play className="w-4 h-4 text-purple-500" />
                          ) : (
                            <Pause className="w-4 h-4 text-purple-400" />
                          )}
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full"
                          style={{ width: `${operation.progress}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>{operation.progress}% complete</span>
                        <span>ETA: {operation.eta}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'system-overview':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Systems</p>
                    <p className="text-2xl font-bold text-gray-900">{systemOverview.totalSystems}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Settings className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">{systemOverview.activeSystems} Active</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Processing Rate</p>
                    <p className="text-2xl font-bold text-gray-900">{systemOverview.processingRate}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Activity className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <BarChart3 className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Records/hour</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Critical Issues</p>
                    <p className="text-2xl font-bold text-gray-900">{systemOverview.criticalIssues}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <Eye className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Requires Attention</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Overall Quality</p>
                    <p className="text-2xl font-bold text-gray-900">{systemOverview.qualityScore}%</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Above Target</span>
                </div>
              </motion.div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Sparkles className="w-8 h-8 text-purple-600 mr-3" />
                Quality Command Center
              </h1>
              <p className="text-gray-600 mt-2">
                Central command center for real-time quality operations, alerts, cross-system monitoring, and executive oversight
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-purple-600">{systemOverview.systemHealth}%</div>
                <div className="text-sm text-gray-600">System Health</div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="flex space-x-1 mb-8">
          {[
            { id: 'command-center', label: 'Command Center', icon: Sparkles },
            { id: 'system-overview', label: 'System Overview', icon: BarChart3 },
            { id: 'operations', label: 'Live Operations', icon: Activity },
            { id: 'analytics', label: 'Analytics', icon: TrendingUp }
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                activeTab === tab.id
                  ? 'bg-purple-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </motion.button>
          ))}
        </div>

        {renderTabContent()}
      </div>
    </div>
  );
};

export default ConsolidatedQualityIntelligenceCenter;