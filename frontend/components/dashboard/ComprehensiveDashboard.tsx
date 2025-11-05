/**
 * Comprehensive Dashboard - Ultimate Quality Intelligence Platform
 *
 * A modern, comprehensive dashboard that combines all quality metrics,
 * real-time monitoring, and actionable insights in one unified interface
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Brain,
  CheckCircle,
  Clock,
  Eye,
  Filter,
  Gauge,
  Globe,
  Heart,
  Lightbulb,
  Monitor,
  Network,
  Play,
  Settings,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  TrendingDown,
  Users,
  Zap,
  Calendar,
  FileText,
  Layers,
  Database,
  Cpu,
  Award,
  Search,
  Bell,
  Star,
  ArrowUp,
  ArrowDown,
  Minus,
  ChevronRight,
  RefreshCw,
  Download,
  Share,
  MoreHorizontal,
  Maximize2,
  Minimize2,
  PieChart,
  LineChart,
  MapPin,
  Wifi,
  WifiOff,
  Power,
  Thermometer,
  HardDrive,
  MemoryStick,
  Scale
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

interface DashboardMetric {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  changePercent: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  icon: any;
  color: string;
  description: string;
}

interface SystemStatus {
  component: string;
  status: 'online' | 'offline' | 'degraded';
  responseTime: number;
  uptime: number;
  lastCheck: string;
}

interface QualityAlert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  source: string;
  isRead: boolean;
}

interface ProjectMetric {
  id: string;
  name: string;
  completion: number;
  quality: number;
  deadline: string;
  team: string[];
  status: 'on-track' | 'at-risk' | 'delayed';
  issues: number;
}

export const ComprehensiveDashboard: React.FC = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [activeTab, setActiveTab] = useState('overview');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Core Quality Metrics
  const qualityMetrics: DashboardMetric[] = [
    {
      id: 'overall-accuracy',
      name: 'Overall Accuracy',
      value: 96.8,
      target: 95.0,
      unit: '%',
      trend: 'up',
      changePercent: 2.3,
      status: 'excellent',
      icon: Target,
      color: 'green',
      description: 'Average accuracy across all AI systems'
    },
    {
      id: 'processing-speed',
      name: 'Processing Speed',
      value: 12847,
      target: 10000,
      unit: 'docs/day',
      trend: 'up',
      changePercent: 28.4,
      status: 'excellent',
      icon: Zap,
      color: 'blue',
      description: 'Documents processed per day'
    },
    {
      id: 'client-satisfaction',
      name: 'Client Satisfaction',
      value: 98.2,
      target: 95.0,
      unit: '%',
      trend: 'up',
      changePercent: 1.8,
      status: 'excellent',
      icon: Heart,
      color: 'purple',
      description: 'Average client satisfaction score'
    },
    {
      id: 'system-uptime',
      name: 'System Uptime',
      value: 99.97,
      target: 99.9,
      unit: '%',
      trend: 'stable',
      changePercent: 0.02,
      status: 'excellent',
      icon: Shield,
      color: 'emerald',
      description: 'System availability this month'
    },
    {
      id: 'quality-violations',
      name: 'Quality Violations',
      value: 23,
      target: 50,
      unit: 'issues',
      trend: 'down',
      changePercent: -54.0,
      status: 'good',
      icon: AlertTriangle,
      color: 'orange',
      description: 'Quality issues detected today'
    },
    {
      id: 'compliance-score',
      name: 'Compliance Score',
      value: 99.94,
      target: 99.9,
      unit: '%',
      trend: 'up',
      changePercent: 0.04,
      status: 'excellent',
      icon: Scale,
      color: 'indigo',
      description: 'Regulatory compliance rate'
    }
  ];

  // System Status
  const systemStatus: SystemStatus[] = [
    {
      component: 'Quality AI Engine',
      status: 'online',
      responseTime: 45,
      uptime: 99.98,
      lastCheck: '30 seconds ago'
    },
    {
      component: 'Document Processing',
      status: 'online',
      responseTime: 78,
      uptime: 99.95,
      lastCheck: '1 minute ago'
    },
    {
      component: 'Client API Gateway',
      status: 'online',
      responseTime: 32,
      uptime: 100.0,
      lastCheck: '15 seconds ago'
    },
    {
      component: 'Compliance Validator',
      status: 'degraded',
      responseTime: 156,
      uptime: 98.7,
      lastCheck: '2 minutes ago'
    },
    {
      component: 'Video Analysis Pipeline',
      status: 'online',
      responseTime: 89,
      uptime: 99.8,
      lastCheck: '45 seconds ago'
    }
  ];

  // Recent Alerts
  const recentAlerts: QualityAlert[] = [
    {
      id: 'alert-001',
      type: 'warning',
      title: 'Compliance Validator Slow Response',
      message: 'Response time increased to 156ms, exceeding 100ms threshold',
      timestamp: '2 minutes ago',
      source: 'System Monitor',
      isRead: false
    },
    {
      id: 'alert-002',
      type: 'info',
      title: 'Processing Speed Record',
      message: 'Daily processing goal exceeded by 28.4% - 12,847 documents processed',
      timestamp: '15 minutes ago',
      source: 'Performance Tracker',
      isRead: false
    },
    {
      id: 'alert-003',
      type: 'critical',
      title: 'Medical Image Anomaly',
      message: 'Potential misdiagnosis detected in chest X-ray batch #247 - human review required',
      timestamp: '1 hour ago',
      source: 'Healthcare QA System',
      isRead: true
    }
  ];

  // Active Projects
  const activeProjects: ProjectMetric[] = [
    {
      id: 'proj-001',
      name: 'Legal Contract Analysis - TechCorp',
      completion: 78,
      quality: 94.2,
      deadline: '2024-01-20',
      team: ['Legal AI', 'Human Expert', 'QA Agent'],
      status: 'on-track',
      issues: 3
    },
    {
      id: 'proj-002',
      name: 'Sports Video Annotation - ESPN',
      completion: 92,
      quality: 96.8,
      deadline: '2024-01-18',
      team: ['Video AI', 'Sports Expert', 'QA Agent'],
      status: 'on-track',
      issues: 1
    },
    {
      id: 'proj-003',
      name: 'Medical Image Processing - Regional Hospital',
      completion: 45,
      quality: 98.9,
      deadline: '2024-01-25',
      team: ['Medical AI', 'Radiologist', 'Compliance Agent'],
      status: 'at-risk',
      issues: 5
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'good': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'warning': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'critical': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTrendIcon = (trend: string, color: string) => {
    const iconClass = `w-4 h-4 text-${color}-600`;
    switch (trend) {
      case 'up': return <TrendingUp className={iconClass} />;
      case 'down': return <TrendingDown className={iconClass} />;
      default: return <Minus className={iconClass} />;
    }
  };

  const getSystemStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-4 h-4 text-purple-600" />;
      case 'degraded': return <AlertTriangle className="w-4 h-4 text-purple-400" />;
      case 'offline': return <AlertTriangle className="w-4 h-4 text-purple-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': return <AlertTriangle className="w-5 h-5 text-purple-600" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-purple-400" />;
      case 'info': return <Bell className="w-5 h-5 text-purple-600" />;
      default: return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  const getProjectStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': return 'text-purple-600 bg-purple-100';
      case 'at-risk': return 'text-purple-400 bg-purple-100';
      case 'delayed': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => setRefreshing(false), 2000);
  };

  const handleExport = () => {
    // Export functionality
    console.log('Exporting dashboard data...');
  };

  const unreadAlerts = recentAlerts.filter(alert => !alert.isRead).length;

  return (
    <div className={`${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''} p-6 space-y-6 min-h-screen bg-gray-50`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quality Intelligence Dashboard</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{currentTime.toLocaleTimeString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{currentTime.toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>Global Operations Center</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          <Button
            onClick={handleExport}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export
          </Button>

          <Button
            onClick={() => setIsFullscreen(!isFullscreen)}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            {isFullscreen ? 'Exit' : 'Fullscreen'}
          </Button>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {qualityMetrics.map((metric) => (
          <motion.div
            key={metric.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            className="group"
          >
            <Card className="hover:shadow-lg transition-all duration-300 border-l-4 border-purple-500">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2 rounded-lg bg-${metric.color}-100`}>
                    <metric.icon className={`w-5 h-5 text-${metric.color}-600`} />
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    {getTrendIcon(metric.trend, metric.color)}
                    <span className={`text-${metric.color}-600 font-medium`}>
                      {metric.changePercent > 0 ? '+' : ''}{metric.changePercent.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold text-gray-900 text-sm">{metric.name}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-gray-900">
                      {metric.value.toLocaleString()}
                    </span>
                    <span className="text-sm text-gray-500">{metric.unit}</span>
                  </div>
                  <div className="text-xs text-gray-600">
                    Target: {metric.target.toLocaleString()} {metric.unit}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className={`bg-${metric.color}-500 h-1.5 rounded-full transition-all duration-500`}
                      style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Status */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="w-5 h-5 text-purple-600" />
              System Status
              <div className="ml-auto flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-purple-600 font-medium">All Systems Operational</span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {systemStatus.map((system, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {getSystemStatusIcon(system.status)}
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{system.component}</div>
                    <div className="text-xs text-gray-500">{system.lastCheck}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">{system.responseTime}ms</div>
                  <div className="text-xs text-gray-500">{system.uptime}% uptime</div>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Alerts */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-purple-400" />
              Recent Alerts
              {unreadAlerts > 0 && (
                <span className="ml-auto px-2 py-1 bg-purple-100 text-purple-600 text-xs font-medium rounded-full">
                  {unreadAlerts} new
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentAlerts.slice(0, 4).map((alert, index) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-3 rounded-lg border transition-colors ${
                  alert.isRead ? 'bg-gray-50 border-gray-200' : 'bg-white border-purple-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  {getAlertIcon(alert.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-gray-900 text-sm truncate">{alert.title}</h4>
                      {!alert.isRead && <div className="w-2 h-2 bg-purple-500 rounded-full"></div>}
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{alert.message}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>{alert.timestamp}</span>
                      <span>•</span>
                      <span>{alert.source}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Active Projects */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-purple-600" />
              Active Projects
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {activeProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900 text-sm truncate">{project.name}</h4>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getProjectStatusColor(project.status)}`}>
                    {project.status.replace('-', ' ')}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium">{project.completion}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className="bg-purple-500 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${project.completion}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Quality: {project.quality}%</span>
                    <span className="text-gray-600">{project.issues} issues</span>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar className="w-3 h-3" />
                    <span>Due: {new Date(project.deadline).toLocaleDateString()}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Performance Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChart className="w-5 h-5 text-purple-600" />
              Quality Trends
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>Interactive quality trend chart would be displayed here</p>
              <p className="text-sm">Real-time accuracy, speed, and satisfaction metrics</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-purple-600" />
              Resource Utilization
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <div className="grid grid-cols-2 gap-4 h-full">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-purple-600" />
                    <span className="text-sm">CPU Usage</span>
                  </div>
                  <span className="text-sm font-medium">67%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full" style={{ width: '67%' }} />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MemoryStick className="w-4 h-4 text-purple-600" />
                    <span className="text-sm">Memory</span>
                  </div>
                  <span className="text-sm font-medium">84%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full" style={{ width: '84%' }} />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-purple-400" />
                    <span className="text-sm">Storage</span>
                  </div>
                  <span className="text-sm font-medium">43%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full" style={{ width: '43%' }} />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Network className="w-4 h-4 text-purple-600" />
                    <span className="text-sm">Network</span>
                  </div>
                  <span className="text-sm font-medium">29%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full" style={{ width: '29%' }} />
                </div>
              </div>

              <div className="flex items-center justify-center">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
                  <div className="absolute inset-0 rounded-full border-8 border-purple-500 border-t-transparent animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900">89%</div>
                      <div className="text-xs text-gray-500">Overall</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-purple-400" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {[
              { icon: Target, label: 'Run Quality Check', color: 'blue' },
              { icon: Brain, label: 'AI Health Scan', color: 'purple' },
              { icon: Shield, label: 'Security Audit', color: 'green' },
              { icon: BarChart3, label: 'Generate Report', color: 'orange' },
              { icon: Users, label: 'Team Meeting', color: 'indigo' },
              { icon: Settings, label: 'System Config', color: 'gray' },
              { icon: Database, label: 'Backup Data', color: 'blue' },
              { icon: Award, label: 'Quality Review', color: 'yellow' }
            ].map((action, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`p-4 bg-${action.color}-50 hover:bg-${action.color}-100 border border-${action.color}-200 rounded-lg transition-colors group`}
              >
                <action.icon className={`w-6 h-6 text-${action.color}-600 mx-auto mb-2`} />
                <div className="text-xs font-medium text-gray-700">{action.label}</div>
              </motion.button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComprehensiveDashboard;