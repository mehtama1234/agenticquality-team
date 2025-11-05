import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Clock,
  Users,
  Target,
  Activity,
  Bell,
  Settings,
  RefreshCw,
  Download,
  Filter,
  Search,
  Eye,
  Play,
  Pause,
  MoreHorizontal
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
  RadialBarChart,
  RadialBar
} from 'recharts';

interface QualityMetric {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
  status: 'good' | 'warning' | 'critical';
  lastUpdated: string;
}

interface QualityIssue {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'performance' | 'security' | 'usability' | 'compliance' | 'reliability';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  assignedTo: string;
  createdAt: string;
  estimatedResolution: string;
  impact: number;
}

interface Process {
  id: string;
  name: string;
  status: 'running' | 'stopped' | 'error' | 'maintenance';
  qualityScore: number;
  throughput: number;
  errorRate: number;
  lastCheck: string;
}

const ConsolidatedQualityControlCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('quality-metrics');
  const [selectedMetric, setSelectedMetric] = useState<QualityMetric | null>(null);
  const [timeRange, setTimeRange] = useState<string>('24h');
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);

  // Mock quality metrics data
  const qualityMetrics: QualityMetric[] = [
    {
      id: 'metric-1',
      name: 'Overall Quality Score',
      value: 87.2,
      target: 90,
      unit: '%',
      trend: 'up',
      change: 2.1,
      status: 'warning',
      lastUpdated: '2024-01-15T11:30:00Z'
    },
    {
      id: 'metric-2',
      name: 'Defect Density',
      value: 1.8,
      target: 2.0,
      unit: 'per KLOC',
      trend: 'down',
      change: -0.3,
      status: 'good',
      lastUpdated: '2024-01-15T11:25:00Z'
    },
    {
      id: 'metric-3',
      name: 'Test Coverage',
      value: 94.5,
      target: 95,
      unit: '%',
      trend: 'up',
      change: 1.2,
      status: 'good',
      lastUpdated: '2024-01-15T11:20:00Z'
    },
    {
      id: 'metric-4',
      name: 'Customer Satisfaction',
      value: 4.2,
      target: 4.5,
      unit: '/5.0',
      trend: 'stable',
      change: 0.0,
      status: 'warning',
      lastUpdated: '2024-01-15T11:15:00Z'
    },
    {
      id: 'metric-5',
      name: 'Mean Time to Resolution',
      value: 4.8,
      target: 4.0,
      unit: 'hours',
      trend: 'up',
      change: 0.5,
      status: 'critical',
      lastUpdated: '2024-01-15T11:10:00Z'
    },
    {
      id: 'metric-6',
      name: 'Security Vulnerabilities',
      value: 3,
      target: 0,
      unit: 'high severity',
      trend: 'down',
      change: -2,
      status: 'critical',
      lastUpdated: '2024-01-15T11:05:00Z'
    }
  ];

  // Mock quality issues data
  const qualityIssues: QualityIssue[] = [
    {
      id: 'issue-1',
      title: 'Performance degradation in checkout process',
      description: 'Users experiencing slow response times during checkout',
      severity: 'high',
      category: 'performance',
      status: 'in-progress',
      assignedTo: 'John Doe',
      createdAt: '2024-01-15T09:30:00Z',
      estimatedResolution: '2024-01-16T17:00:00Z',
      impact: 8.5
    },
    {
      id: 'issue-2',
      title: 'SQL injection vulnerability in user profile',
      description: 'Critical security vulnerability discovered in user profile endpoint',
      severity: 'critical',
      category: 'security',
      status: 'open',
      assignedTo: 'Alice Smith',
      createdAt: '2024-01-15T08:15:00Z',
      estimatedResolution: '2024-01-15T20:00:00Z',
      impact: 9.8
    },
    {
      id: 'issue-3',
      title: 'Mobile app accessibility issues',
      description: 'Screen reader compatibility problems identified',
      severity: 'medium',
      category: 'usability',
      status: 'resolved',
      assignedTo: 'Bob Wilson',
      createdAt: '2024-01-14T14:20:00Z',
      estimatedResolution: '2024-01-15T12:00:00Z',
      impact: 6.2
    }
  ];

  // Mock process monitoring data
  const processes: Process[] = [
    {
      id: 'process-1',
      name: 'Continuous Integration',
      status: 'running',
      qualityScore: 92,
      throughput: 156,
      errorRate: 2.1,
      lastCheck: '2024-01-15T11:30:00Z'
    },
    {
      id: 'process-2',
      name: 'Automated Testing',
      status: 'running',
      qualityScore: 88,
      throughput: 245,
      errorRate: 3.4,
      lastCheck: '2024-01-15T11:28:00Z'
    },
    {
      id: 'process-3',
      name: 'Code Review',
      status: 'running',
      qualityScore: 95,
      throughput: 89,
      errorRate: 0.8,
      lastCheck: '2024-01-15T11:25:00Z'
    },
    {
      id: 'process-4',
      name: 'Security Scanning',
      status: 'error',
      qualityScore: 76,
      throughput: 67,
      errorRate: 12.3,
      lastCheck: '2024-01-15T10:45:00Z'
    }
  ];

  // Mock chart data
  const qualityTrendData = [
    { time: '00:00', overall: 85, defects: 2.1, coverage: 92 },
    { time: '04:00', overall: 86, defects: 2.0, coverage: 93 },
    { time: '08:00', overall: 87, defects: 1.9, coverage: 94 },
    { time: '12:00', overall: 88, defects: 1.8, coverage: 94.5 },
    { time: '16:00', overall: 87, defects: 1.8, coverage: 94.5 },
    { time: '20:00', overall: 87.2, defects: 1.8, coverage: 94.5 }
  ];

  const getMetricStatusColor = (status: QualityMetric['status']) => {
    const colors = {
      good: 'text-purple-600 bg-purple-100',
      warning: 'text-purple-400 bg-purple-100',
      critical: 'text-purple-600 bg-purple-100'
    };
    return colors[status];
  };

  const getTrendIcon = (trend: QualityMetric['trend']) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4" />;
      case 'down': return <TrendingDown className="w-4 h-4" />;
      case 'stable': return <Activity className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity: QualityIssue['severity']) => {
    const colors = {
      low: 'bg-purple-100 text-purple-800',
      medium: 'bg-purple-100 text-purple-400',
      high: 'bg-purple-100 text-purple-400',
      critical: 'bg-purple-100 text-purple-800'
    };
    return colors[severity];
  };

  const getProcessStatusColor = (status: Process['status']) => {
    const colors = {
      running: 'text-purple-600 bg-purple-100',
      stopped: 'text-gray-600 bg-gray-100',
      error: 'text-purple-600 bg-purple-100',
      maintenance: 'text-purple-400 bg-purple-100'
    };
    return colors[status];
  };

  const renderQualityMetrics = () => (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {qualityMetrics.map(metric => (
          <motion.div
            key={metric.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => setSelectedMetric(metric)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{metric.name}</h3>
                <div className="flex items-center space-x-2 mt-2">
                  <span className="text-2xl font-bold text-gray-900">
                    {metric.value}{metric.unit}
                  </span>
                  <div className={`flex items-center space-x-1 ${
                    metric.change > 0 ? 'text-purple-600' :
                    metric.change < 0 ? 'text-purple-600' : 'text-gray-600'
                  }`}>
                    {getTrendIcon(metric.trend)}
                    <span className="text-sm">{Math.abs(metric.change)}{metric.unit}</span>
                  </div>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMetricStatusColor(metric.status)}`}>
                {metric.status}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Target: {metric.target}{metric.unit}</span>
                <span>{new Date(metric.lastUpdated).toLocaleTimeString()}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    metric.value >= metric.target ? 'bg-purple-500' :
                    metric.value >= metric.target * 0.8 ? 'bg-purple-500' : 'bg-purple-500'
                  }`}
                  style={{ width: `${Math.min(100, (metric.value / metric.target) * 100)}%` }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quality Trend Chart */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Quality Trends</h3>
          <div className="flex items-center space-x-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1 text-sm"
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`p-2 rounded ${autoRefresh ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'}`}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={qualityTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="overall" stroke="#8B5CF6" strokeWidth={2} name="Overall Quality" />
              <Line type="monotone" dataKey="coverage" stroke="#10B981" strokeWidth={2} name="Test Coverage" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderIssueResolution = () => (
    <div className="space-y-6">
      {/* Issue Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Issues</p>
              <p className="text-2xl font-bold text-purple-600">12</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-purple-400">8</p>
            </div>
            <Clock className="w-8 h-8 text-purple-400" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Resolved Today</p>
              <p className="text-2xl font-bold text-purple-600">15</p>
            </div>
            <CheckCircle className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Resolution Time</p>
              <p className="text-2xl font-bold text-purple-600">4.8h</p>
            </div>
            <Target className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Issues List */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Active Issues</h3>
          <div className="flex space-x-2">
            <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50">
              <Filter className="w-4 h-4 inline mr-1" />
              Filter
            </button>
            <button className="px-3 py-1 text-sm bg-purple-600 text-white rounded hover:bg-purple-700">
              New Issue
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {qualityIssues.map(issue => (
            <div key={issue.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="font-medium text-gray-900">{issue.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(issue.severity)}`}>
                      {issue.severity}
                    </span>
                    <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700 capitalize">
                      {issue.category}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{issue.description}</p>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>Assigned to {issue.assignedTo}</span>
                    <span>Created {new Date(issue.createdAt).toLocaleDateString()}</span>
                    <span>Impact: {issue.impact}/10</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    issue.status === 'resolved' ? 'bg-purple-100 text-purple-800' :
                    issue.status === 'in-progress' ? 'bg-purple-100 text-purple-400' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {issue.status.replace('-', ' ')}
                  </span>
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  Estimated resolution: {new Date(issue.estimatedResolution).toLocaleString()}
                </div>
                <div className="flex space-x-2">
                  <button className="text-xs text-purple-600 hover:text-purple-800">View Details</button>
                  <button className="text-xs text-gray-600 hover:text-gray-800">Update Status</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderProcessMonitoring = () => (
    <div className="space-y-6">
      {/* Process Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {processes.map(process => (
          <div key={process.id} className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{process.name}</h3>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-2 ${getProcessStatusColor(process.status)}`}>
                  {process.status.replace('-', ' ')}
                </span>
              </div>
              <button className="text-gray-400 hover:text-gray-600">
                <Settings className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Quality Score</span>
                <span className="font-medium">{process.qualityScore}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    process.qualityScore >= 90 ? 'bg-purple-500' :
                    process.qualityScore >= 70 ? 'bg-purple-500' : 'bg-purple-500'
                  }`}
                  style={{ width: `${process.qualityScore}%` }}
                />
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Throughput</span>
                <span className="font-medium">{process.throughput}/min</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Error Rate</span>
                <span className={`font-medium ${process.errorRate > 5 ? 'text-purple-600' : 'text-purple-600'}`}>
                  {process.errorRate}%
                </span>
              </div>

              <div className="pt-2 border-t border-gray-200 text-xs text-gray-500">
                Last check: {new Date(process.lastCheck).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Process Performance Chart */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Process Performance Comparison</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={processes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="qualityScore" fill="#8B5CF6" name="Quality Score" />
              <Bar dataKey="throughput" fill="#10B981" name="Throughput" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderComplianceDashboard = () => (
    <div className="space-y-6">
      {/* Compliance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Overall Compliance</h4>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">92.4%</div>
            <p className="text-sm text-gray-600">Within acceptable range</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Active Audits</h4>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">3</div>
            <p className="text-sm text-gray-600">In progress</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Violations</h4>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">2</div>
            <p className="text-sm text-gray-600">Requiring attention</p>
          </div>
        </div>
      </div>

      {/* Compliance Standards */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance Standards Status</h3>

        <div className="space-y-4">
          {[
            { standard: 'ISO 27001', compliance: 95, status: 'compliant', lastAudit: '2024-01-10' },
            { standard: 'SOC 2 Type II', compliance: 89, status: 'compliant', lastAudit: '2024-01-05' },
            { standard: 'GDPR', compliance: 92, status: 'compliant', lastAudit: '2024-01-12' },
            { standard: 'HIPAA', compliance: 87, status: 'review-needed', lastAudit: '2024-01-08' },
            { standard: 'PCI DSS', compliance: 94, status: 'compliant', lastAudit: '2024-01-15' }
          ].map(item => (
            <div key={item.standard} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{item.standard}</h4>
                <p className="text-sm text-gray-600">Last audit: {item.lastAudit}</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="font-medium text-gray-900">{item.compliance}%</div>
                  <div className="text-xs text-gray-500">Compliance</div>
                </div>
                <span className={`px-3 py-1 text-xs rounded-full ${
                  item.status === 'compliant' ? 'bg-purple-100 text-purple-800' : 'bg-purple-100 text-purple-400'
                }`}>
                  {item.status.replace('-', ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'quality-metrics', label: 'Quality Metrics', icon: BarChart3 },
    { id: 'issue-resolution', label: 'Issue Resolution', icon: AlertTriangle },
    { id: 'process-monitoring', label: 'Process Monitoring', icon: Activity },
    { id: 'compliance-dashboard', label: 'Compliance Dashboard', icon: Shield }
  ];

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <Shield className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Quality Control Center
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full font-medium">
                  CONSOLIDATED
                </span>
                <span>Centralized quality metrics monitoring and issue resolution</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-purple-500' : 'bg-gray-400'}`} />
              <span>Auto-refresh {autoRefresh ? 'on' : 'off'}</span>
            </div>

            <button className="flex items-center space-x-2 px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50">
              <Bell className="w-4 h-4" />
              <span>Alerts</span>
            </button>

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
            {activeTab === 'quality-metrics' && renderQualityMetrics()}
            {activeTab === 'issue-resolution' && renderIssueResolution()}
            {activeTab === 'process-monitoring' && renderProcessMonitoring()}
            {activeTab === 'compliance-dashboard' && renderComplianceDashboard()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ConsolidatedQualityControlCenter;