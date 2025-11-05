import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Database,
  Workflow,
  Settings,
  Monitor,
  BarChart3,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Clock,
  Cpu,
  HardDrive,
  Network,
  FileText,
  GitBranch,
  Zap,
  RefreshCw,
  Target,
  Users,
  Activity
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ScatterChart, Scatter } from 'recharts';

const Crystal2DataPipelineDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data for Crystal 2.0 Advanced Data Pipeline Dashboard
  const pipelineOverview = {
    totalPipelines: 47,
    activePipelines: 42,
    pipelineUptime: 98.7,
    avgProcessingTime: 3.2,
    dataVolumeProcessed: 2847,
    sopCompliance: 94.1,
    errorRate: 1.8,
    dailyThroughput: 187,
    documentationScore: 89.3,
    leanProcessScore: 91.2
  };

  const pipelinePerformance = [
    { date: '2024-09-01', throughput: 156, latency: 4.2, errorRate: 2.8, compliance: 88.1 },
    { date: '2024-09-08', throughput: 167, latency: 3.9, errorRate: 2.3, compliance: 90.4 },
    { date: '2024-09-15', throughput: 174, latency: 3.6, errorRate: 2.1, compliance: 92.7 },
    { date: '2024-09-22', throughput: 183, latency: 3.4, errorRate: 1.9, compliance: 93.8 },
    { date: '2024-09-29', throughput: 189, latency: 3.2, errorRate: 1.8, compliance: 94.1 },
    { date: '2024-10-06', throughput: 187, latency: 3.1, errorRate: 1.7, compliance: 94.3 }
  ];

  const dataFlowStages = [
    { stage: 'Data Ingestion', processedGB: 1247, avgLatency: 0.8, successRate: 99.2, bottleneck: false },
    { stage: 'Data Validation', processedGB: 1243, avgLatency: 1.2, successRate: 97.8, bottleneck: false },
    { stage: 'Data Transformation', processedGB: 1216, avgLatency: 2.1, successRate: 96.4, bottleneck: true },
    { stage: 'Quality Checks', processedGB: 1171, avgLatency: 1.8, successRate: 98.9, bottleneck: false },
    { stage: 'Data Output', processedGB: 1158, avgLatency: 0.9, successRate: 99.7, bottleneck: false }
  ];

  const sopCompliance = [
    { category: 'Data Handling Procedures', score: 96.2, issues: 3, lastAudit: '2024-09-28' },
    { category: 'Security Protocols', score: 98.1, issues: 1, lastAudit: '2024-09-25' },
    { category: 'Documentation Standards', score: 89.7, issues: 8, lastAudit: '2024-09-30' },
    { category: 'Error Handling', score: 91.4, issues: 5, lastAudit: '2024-09-27' },
    { category: 'Performance Monitoring', score: 94.8, issues: 2, lastAudit: '2024-09-29' },
    { category: 'Data Quality Assurance', score: 92.3, issues: 4, lastAudit: '2024-09-26' }
  ];

  const pipelineTypes = [
    { type: 'Real-time Streaming', count: 18, avgThroughput: 234, efficiency: 94.2, complexity: 'High' },
    { type: 'Batch Processing', count: 15, avgThroughput: 189, efficiency: 96.7, complexity: 'Medium' },
    { type: 'Hybrid Analytics', count: 8, avgThroughput: 156, efficiency: 91.8, complexity: 'High' },
    { type: 'Data Validation', count: 6, avgThroughput: 278, efficiency: 98.1, complexity: 'Low' }
  ];

  const resourceUtilization = [
    { resource: 'CPU Usage', current: 67.3, max: 89.7, optimal: 75, status: 'Optimal' },
    { resource: 'Memory Usage', current: 72.8, max: 94.2, optimal: 80, status: 'Good' },
    { resource: 'Storage I/O', current: 84.1, max: 96.8, optimal: 85, status: 'Near Limit' },
    { resource: 'Network Bandwidth', current: 56.4, max: 78.9, optimal: 70, status: 'Optimal' },
    { resource: 'Queue Depth', current: 23.7, max: 67.3, optimal: 40, status: 'Optimal' }
  ];

  const leanMetrics = [
    { metric: 'Process Efficiency', score: 91.2, target: 90, trend: 'improving' },
    { metric: 'Waste Reduction', score: 87.4, target: 85, trend: 'stable' },
    { metric: 'Cycle Time Optimization', score: 89.6, target: 88, trend: 'improving' },
    { metric: 'Resource Utilization', score: 93.1, target: 92, trend: 'improving' },
    { metric: 'Error Prevention', score: 88.7, target: 90, trend: 'declining' },
    { metric: 'Continuous Improvement', score: 92.3, target: 89, trend: 'improving' }
  ];

  const errorAnalysis = [
    { type: 'Data Format Errors', count: 23, severity: 'Medium', avgResolutionTime: 1.4, trend: 'decreasing' },
    { type: 'Connection Timeouts', count: 18, severity: 'High', avgResolutionTime: 0.8, trend: 'stable' },
    { type: 'Schema Validation Failures', count: 15, severity: 'Medium', avgResolutionTime: 2.1, trend: 'decreasing' },
    { type: 'Resource Constraints', count: 12, severity: 'High', avgResolutionTime: 3.2, trend: 'increasing' },
    { type: 'Authentication Issues', count: 8, severity: 'Critical', avgResolutionTime: 0.6, trend: 'stable' }
  ];

  const documentationMetrics = [
    { area: 'Pipeline Architecture', completeness: 94.2, accuracy: 96.1, lastUpdate: '2024-09-28' },
    { area: 'SOP Documentation', completeness: 89.7, accuracy: 91.3, lastUpdate: '2024-09-30' },
    { area: 'Error Handling Guides', completeness: 87.4, accuracy: 89.8, lastUpdate: '2024-09-25' },
    { area: 'Performance Baselines', completeness: 92.1, accuracy: 94.7, lastUpdate: '2024-09-29' },
    { area: 'Security Procedures', completeness: 96.8, accuracy: 98.2, lastUpdate: '2024-09-27' }
  ];

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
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
                    <p className="text-sm font-medium text-gray-600">Active Pipelines</p>
                    <p className="text-2xl font-bold text-gray-900">{pipelineOverview.activePipelines}/{pipelineOverview.totalPipelines}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Workflow className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">{pipelineOverview.pipelineUptime}% Uptime</span>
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
                    <p className="text-sm font-medium text-gray-600">Data Processed</p>
                    <p className="text-2xl font-bold text-gray-900">{pipelineOverview.dataVolumeProcessed}GB</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Database className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <Activity className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">{pipelineOverview.dailyThroughput}GB/day</span>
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
                    <p className="text-sm font-medium text-gray-600">SOP Compliance</p>
                    <p className="text-2xl font-bold text-gray-900">{pipelineOverview.sopCompliance}%</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <CheckCircle className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Above Target</span>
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
                    <p className="text-sm font-medium text-gray-600">Error Rate</p>
                    <p className="text-2xl font-bold text-gray-900">{pipelineOverview.errorRate}%</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-purple-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Improving</span>
                </div>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <BarChart3 className="w-5 h-5 text-purple-600 mr-2" />
                  Pipeline Performance Trends
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={pipelinePerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="throughput" stroke="#3B82F6" strokeWidth={2} name="Throughput (GB/h)" />
                    <Line type="monotone" dataKey="compliance" stroke="#10B981" strokeWidth={2} name="SOP Compliance %" />
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Workflow className="w-5 h-5 text-purple-600 mr-2" />
                  Pipeline Type Distribution
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pipelineTypes}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ type, count }) => `${type} (${count})`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {pipelineTypes.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </motion.div>
            </div>
          </div>
        );

      case 'data-flow':
        return (
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <GitBranch className="w-5 h-5 text-purple-600 mr-2" />
                Data Flow Pipeline Analysis
              </h3>
              <div className="space-y-4">
                {dataFlowStages.map((stage, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`border rounded-lg p-6 ${stage.bottleneck ? 'border-purple-300 bg-purple-50' : 'border-gray-200'}`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <div className={`w-3 h-3 rounded-full mr-3 ${stage.bottleneck ? 'bg-purple-500' : 'bg-purple-500'}`}></div>
                        <h4 className="font-semibold text-gray-900">{stage.stage}</h4>
                        {stage.bottleneck && <AlertTriangle className="w-4 h-4 text-purple-400 ml-2" />}
                      </div>
                      <div className="text-sm text-gray-600">
                        {stage.processedGB}GB processed
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{stage.avgLatency}s</div>
                        <div className="text-sm text-gray-600">Avg Latency</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{stage.successRate}%</div>
                        <div className="text-sm text-gray-600">Success Rate</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${stage.bottleneck ? 'text-purple-400' : 'text-purple-600'}`}>
                          {stage.bottleneck ? 'Bottleneck' : 'Optimal'}
                        </div>
                        <div className="text-sm text-gray-600">Status</div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${stage.bottleneck ? 'bg-purple-500' : 'bg-purple-500'}`}
                          style={{ width: `${stage.successRate}%` }}
                        ></div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Monitor className="w-5 h-5 text-purple-600 mr-2" />
                Resource Utilization
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {resourceUtilization.map((resource, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-gray-900">{resource.resource}</span>
                      <span className={`text-sm px-2 py-1 rounded-full ${
                        resource.status === 'Optimal' ? 'bg-purple-100 text-purple-700' :
                        resource.status === 'Good' ? 'bg-purple-100 text-purple-700' :
                        'bg-purple-100 text-purple-400'
                      }`}>
                        {resource.status}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Current:</span>
                        <span className="font-medium">{resource.current}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            resource.current > resource.optimal ? 'bg-purple-500' : 'bg-purple-500'
                          }`}
                          style={{ width: `${resource.current}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Max: {resource.max}%</span>
                        <span>Optimal: {resource.optimal}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        );

      case 'sop-compliance':
        return (
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <FileText className="w-5 h-5 text-purple-600 mr-2" />
                Standard Operating Procedures Compliance
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {sopCompliance.map((category, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="border border-gray-200 rounded-lg p-6"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-semibold text-gray-900">{category.category}</h4>
                      <div className="text-right">
                        <div className="text-lg font-bold text-purple-600">{category.score}%</div>
                        <div className="text-sm text-gray-600">{category.issues} issues</div>
                      </div>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                      <div
                        className={`h-3 rounded-full ${
                          category.score >= 95 ? 'bg-purple-500' :
                          category.score >= 90 ? 'bg-purple-500' :
                          category.score >= 85 ? 'bg-purple-500' : 'bg-purple-500'
                        }`}
                        style={{ width: `${category.score}%` }}
                      ></div>
                    </div>

                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Last Audit: {category.lastAudit}</span>
                      <span className={`font-medium ${
                        category.score >= 95 ? 'text-purple-600' :
                        category.score >= 90 ? 'text-purple-600' :
                        category.score >= 85 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {category.score >= 95 ? '✅ Excellent' :
                         category.score >= 90 ? '✅ Good' :
                         category.score >= 85 ? '⚠️ Needs Attention' : '❌ Critical'}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Target className="w-5 h-5 text-purple-600 mr-2" />
                  Lean Process Metrics
                </h3>
                <div className="space-y-4">
                  {leanMetrics.map((metric, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-gray-900">{metric.metric}</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-bold text-purple-600">{metric.score}</span>
                          <span className={`text-sm ${
                            metric.trend === 'improving' ? 'text-purple-600' :
                            metric.trend === 'stable' ? 'text-purple-600' : 'text-purple-600'
                          }`}>
                            {metric.trend === 'improving' ? '↗️' :
                             metric.trend === 'stable' ? '➡️' : '↘️'}
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className={`h-2 rounded-full ${
                            metric.score >= metric.target ? 'bg-purple-500' : 'bg-purple-500'
                          }`}
                          style={{ width: `${(metric.score / 100) * 100}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Target: {metric.target}</span>
                        <span>{metric.score >= metric.target ? '✅ Met' : '⚠️ Below Target'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FileText className="w-5 h-5 text-purple-600 mr-2" />
                  Documentation Quality
                </h3>
                <div className="space-y-4">
                  {documentationMetrics.map((doc, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="font-medium text-gray-900">{doc.area}</h4>
                        <span className="text-sm text-gray-600">{doc.lastUpdate}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <div className="text-sm text-gray-600 mb-1">Completeness</div>
                          <div className="flex items-center space-x-2">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-purple-500 h-2 rounded-full"
                                style={{ width: `${doc.completeness}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{doc.completeness}%</span>
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600 mb-1">Accuracy</div>
                          <div className="flex items-center space-x-2">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-purple-500 h-2 rounded-full"
                                style={{ width: `${doc.accuracy}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{doc.accuracy}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        );

      case 'error-monitoring':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Errors</p>
                    <p className="text-2xl font-bold text-gray-900">76</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">12% decrease</span>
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
                    <p className="text-sm font-medium text-gray-600">Avg Resolution Time</p>
                    <p className="text-2xl font-bold text-gray-900">1.6h</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-6 h-6 text-purple-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Improving</span>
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
                    <p className="text-sm font-medium text-gray-600">Critical Errors</p>
                    <p className="text-2xl font-bold text-gray-900">8</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Zap className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <CheckCircle className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Under Control</span>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <AlertTriangle className="w-5 h-5 text-purple-600 mr-2" />
                Error Analysis & Resolution
              </h3>
              <div className="space-y-4">
                {errorAnalysis.map((error, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="border border-gray-200 rounded-lg p-6"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <div className={`w-3 h-3 rounded-full mr-3 ${
                          error.severity === 'Critical' ? 'bg-purple-500' :
                          error.severity === 'High' ? 'bg-purple-500' :
                          error.severity === 'Medium' ? 'bg-purple-500' : 'bg-purple-500'
                        }`}></div>
                        <h4 className="font-semibold text-gray-900">{error.type}</h4>
                        <span className={`ml-3 px-2 py-1 rounded-full text-xs font-medium ${
                          error.severity === 'Critical' ? 'bg-purple-100 text-purple-700' :
                          error.severity === 'High' ? 'bg-purple-100 text-purple-400' :
                          error.severity === 'Medium' ? 'bg-purple-100 text-purple-400' : 'bg-purple-100 text-purple-700'
                        }`}>
                          {error.severity}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {error.count} occurrences
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-lg font-bold text-purple-600">{error.avgResolutionTime}h</div>
                        <div className="text-sm text-gray-600">Avg Resolution</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-bold ${
                          error.trend === 'decreasing' ? 'text-purple-600' :
                          error.trend === 'stable' ? 'text-purple-600' : 'text-purple-600'
                        }`}>
                          {error.trend === 'decreasing' ? '↘️' :
                           error.trend === 'stable' ? '➡️' : '↗️'}
                        </div>
                        <div className="text-sm text-gray-600">Trend</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-purple-600">
                          {error.trend === 'decreasing' ? 'Improving' :
                           error.trend === 'stable' ? 'Stable' : 'Increasing'}
                        </div>
                        <div className="text-sm text-gray-600">Status</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <RefreshCw className="w-5 h-5 text-purple-600 mr-2" />
                Error Rate Trends
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={pipelinePerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="errorRate" stroke="#EF4444" fill="#FEF2F2" strokeWidth={2} name="Error Rate %" />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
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
                <Database className="w-8 h-8 text-purple-600 mr-3" />
                Crystal 2.0 Advanced Data Pipeline Dashboard
              </h1>
              <p className="text-gray-600 mt-2">
                Advanced Data Workflow Orchestration with Comprehensive SOP Tracking & Lean Process Optimization
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-purple-600">{pipelineOverview.leanProcessScore}%</div>
                <div className="text-sm text-gray-600">Lean Process Score</div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="flex space-x-1 mb-8">
          {[
            { id: 'overview', label: 'Pipeline Overview', icon: BarChart3 },
            { id: 'data-flow', label: 'Data Flow Analysis', icon: GitBranch },
            { id: 'sop-compliance', label: 'SOP & Lean Metrics', icon: FileText },
            { id: 'error-monitoring', label: 'Error Monitoring', icon: AlertTriangle }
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

export { Crystal2DataPipelineDashboard };