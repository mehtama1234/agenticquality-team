import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  AlertTriangle,
  AlertCircle,
  Eye,
  Lock,
  Activity,
  Clock,
  Target,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Users,
  FileText,
  Bell,
  ChevronRight,
  ChevronDown,
  Flag,
  Minus,
  Brain,
  Camera,
  Database,
  Zap,
  Timer
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter
} from 'recharts';

interface SecurityVideoRisk {
  id: string;
  title: string;
  category: 'detection_quality' | 'privacy_compliance' | 'system_performance' | 'data_security' | 'accuracy_degradation';
  severity: 'low' | 'medium' | 'high' | 'critical';
  probability: number; // 0-100
  impact: number; // 0-100
  riskScore: number;
  status: 'identified' | 'assessed' | 'mitigating' | 'resolved';
  owner: string;
  description: string;
  detectedDate: string;
  lastUpdated: string;
  mitigationActions: MitigationAction[];
  affectedSystems: string[];
}

interface MitigationAction {
  id: string;
  action: string;
  status: 'planned' | 'in_progress' | 'completed' | 'blocked';
  assignee: string;
  dueDate: string;
  progress: number;
  cost: number;
  effectiveness: number;
}

interface SecurityIncident {
  id: string;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  detectionTime: string;
  responseTime: number; // minutes
  resolutionTime?: number; // minutes
  affectedSystems: string[];
  rootCause?: string;
  lessons: string[];
  responseTeam: string[];
}

interface SecurityVideoQualityRiskRegisterProps {
  className?: string;
}

export const SecurityVideoQualityRiskRegister: React.FC<SecurityVideoQualityRiskRegisterProps> = ({
  className = ''
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview']);
  const [showResolved, setShowResolved] = useState(false);

  // Security Video Risk Data
  const securityVideoRisks: SecurityVideoRisk[] = [
    {
      id: 'svr_001',
      title: 'Face Detection Accuracy Degradation',
      category: 'detection_quality',
      severity: 'high',
      probability: 75,
      impact: 85,
      riskScore: 85,
      status: 'mitigating',
      owner: 'Computer Vision Team Lead',
      description: 'Face detection confidence dropping below 85% threshold in low-light conditions, affecting security monitoring effectiveness',
      detectedDate: '2024-01-15',
      lastUpdated: '2024-01-20',
      mitigationActions: [
        {
          id: 'ma_001',
          action: 'Retrain face detection model with low-light dataset',
          status: 'in_progress',
          assignee: 'ML Engineer',
          dueDate: '2024-02-01',
          progress: 65,
          cost: 8000,
          effectiveness: 90
        },
        {
          id: 'ma_002',
          action: 'Deploy infrared camera supplements',
          status: 'planned',
          assignee: 'Hardware Team',
          dueDate: '2024-02-15',
          progress: 0,
          cost: 15000,
          effectiveness: 85
        }
      ],
      affectedSystems: ['Primary Security Feed', 'Entrance Monitoring', 'Perimeter Detection']
    },
    {
      id: 'svr_002',
      title: 'Privacy Data Retention Compliance Risk',
      category: 'privacy_compliance',
      severity: 'critical',
      probability: 80,
      impact: 95,
      riskScore: 92,
      status: 'assessed',
      owner: 'Privacy Officer',
      description: 'Facial recognition data being retained beyond GDPR compliance limits (30 days), risking regulatory violations',
      detectedDate: '2024-01-18',
      lastUpdated: '2024-01-19',
      mitigationActions: [
        {
          id: 'ma_003',
          action: 'Implement automated data purging system',
          status: 'in_progress',
          assignee: 'Compliance Engineer',
          dueDate: '2024-01-25',
          progress: 40,
          cost: 12000,
          effectiveness: 95
        }
      ],
      affectedSystems: ['Facial Data Storage', 'Identity Database']
    },
    {
      id: 'svr_003',
      title: 'Real-time Processing Latency Spike',
      category: 'system_performance',
      severity: 'medium',
      probability: 60,
      impact: 70,
      riskScore: 68,
      status: 'mitigating',
      owner: 'DevOps Team Lead',
      description: 'Video processing delays during peak hours exceeding 500ms threshold, affecting real-time threat detection',
      detectedDate: '2024-01-16',
      lastUpdated: '2024-01-20',
      mitigationActions: [
        {
          id: 'ma_004',
          action: 'Scale up GPU processing cluster',
          status: 'completed',
          assignee: 'Infrastructure Team',
          dueDate: '2024-01-22',
          progress: 100,
          cost: 20000,
          effectiveness: 80
        }
      ],
      affectedSystems: ['Video Processing Pipeline', 'Real-time Analytics']
    },
    {
      id: 'svr_004',
      title: 'False Positive Alert Surge',
      category: 'accuracy_degradation',
      severity: 'medium',
      probability: 65,
      impact: 55,
      riskScore: 58,
      status: 'identified',
      owner: 'Security Operations Manager',
      description: 'Increased false positive alerts causing alert fatigue and reduced response effectiveness (25% increase)',
      detectedDate: '2024-01-19',
      lastUpdated: '2024-01-19',
      mitigationActions: [],
      affectedSystems: ['Alert System', 'Security Dashboard', 'Operator Interface']
    },
    {
      id: 'svr_005',
      title: 'Unauthorized Data Access Vulnerability',
      category: 'data_security',
      severity: 'high',
      probability: 45,
      impact: 90,
      riskScore: 72,
      status: 'mitigating',
      owner: 'Security Architect',
      description: 'Potential unauthorized access to facial recognition database through unsecured API endpoints',
      detectedDate: '2024-01-17',
      lastUpdated: '2024-01-21',
      mitigationActions: [
        {
          id: 'ma_005',
          action: 'Implement API authentication and rate limiting',
          status: 'in_progress',
          assignee: 'Security Engineer',
          dueDate: '2024-01-28',
          progress: 75,
          cost: 5000,
          effectiveness: 90
        }
      ],
      affectedSystems: ['API Gateway', 'Authentication Service', 'Database Access']
    }
  ];

  // Security Incidents
  const securityIncidents: SecurityIncident[] = [
    {
      id: 'inc_001',
      title: 'Face Detection Model Performance Drop',
      severity: 'high',
      status: 'resolved',
      detectionTime: '2024-01-18T14:30:00',
      responseTime: 12,
      resolutionTime: 180,
      affectedSystems: ['Face Detection Engine', 'Security Monitoring'],
      rootCause: 'Model degradation due to dataset drift',
      lessons: ['Implement continuous model monitoring', 'Establish retraining pipelines'],
      responseTeam: ['ML Engineer', 'Security Operations', 'DevOps']
    },
    {
      id: 'inc_002',
      title: 'Privacy Data Leak Detection',
      severity: 'critical',
      status: 'investigating',
      detectionTime: '2024-01-20T09:15:00',
      responseTime: 5,
      affectedSystems: ['Facial Data Storage', 'Access Logs'],
      responseTeam: ['Security Architect', 'Privacy Officer', 'Incident Response Team']
    }
  ];

  // Risk trend data
  const riskTrendData = [
    { week: 'Week 1', totalRisks: 8, highRisks: 2, criticalRisks: 1, resolvedRisks: 1 },
    { week: 'Week 2', totalRisks: 10, highRisks: 3, criticalRisks: 1, resolvedRisks: 2 },
    { week: 'Week 3', totalRisks: 12, highRisks: 3, criticalRisks: 2, resolvedRisks: 2 },
    { week: 'Week 4', totalRisks: 11, highRisks: 2, criticalRisks: 1, resolvedRisks: 4 },
    { week: 'Week 5', totalRisks: 9, highRisks: 2, criticalRisks: 1, resolvedRisks: 5 },
    { week: 'Week 6', totalRisks: 8, highRisks: 2, criticalRisks: 1, resolvedRisks: 6 },
    { week: 'Week 7', totalRisks: 7, highRisks: 1, criticalRisks: 1, resolvedRisks: 7 }
  ];

  // Risk distribution data
  const riskDistributionData = [
    { category: 'Detection Quality', count: 3, percentage: 30 },
    { category: 'Privacy Compliance', count: 2, percentage: 20 },
    { category: 'System Performance', count: 2, percentage: 20 },
    { category: 'Data Security', count: 2, percentage: 20 },
    { category: 'Accuracy Degradation', count: 1, percentage: 10 }
  ];

  const COLORS = ['#7c3aed', '#8b5cf6', '#a855f7', '#c084fc', '#d8b4fe', '#e9d5ff'];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-purple-900 bg-purple-100 border-purple-300';
      case 'high': return 'text-purple-800 bg-purple-50 border-purple-200';
      case 'medium': return 'text-purple-700 bg-purple-25 border-purple-150';
      case 'low': return 'text-purple-600 bg-purple-25 border-purple-100';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-purple-900" />;
      case 'high': return <AlertCircle className="w-4 h-4 text-purple-800" />;
      case 'medium': return <Flag className="w-4 h-4 text-purple-700" />;
      case 'low': return <CheckCircle className="w-4 h-4 text-purple-600" />;
      default: return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': case 'completed': return 'bg-purple-100 text-purple-800';
      case 'mitigating': case 'in_progress': return 'bg-purple-200 text-purple-900';
      case 'assessed': case 'planned': return 'bg-purple-50 text-purple-700';
      case 'identified': case 'open': return 'bg-purple-75 text-purple-600';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'detection_quality': return <Eye className="w-4 h-4 text-purple-600" />;
      case 'privacy_compliance': return <Lock className="w-4 h-4 text-purple-600" />;
      case 'system_performance': return <Activity className="w-4 h-4 text-purple-600" />;
      case 'data_security': return <Shield className="w-4 h-4 text-purple-600" />;
      case 'accuracy_degradation': return <Target className="w-4 h-4 text-purple-600" />;
      default: return <Flag className="w-4 h-4 text-purple-600" />;
    }
  };

  const filteredRisks = securityVideoRisks.filter(risk => {
    if (!showResolved && risk.status === 'resolved') return false;
    if (selectedCategory !== 'all' && risk.category !== selectedCategory) return false;
    if (selectedSeverity !== 'all' && risk.severity !== selectedSeverity) return false;
    return true;
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Security Video Quality Risk Register</h2>
            <p className="text-gray-600">Proactive risk identification and mitigation for video security systems</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-purple-200 rounded-lg text-sm bg-white"
          >
            <option value="all">All Categories</option>
            <option value="detection_quality">Detection Quality</option>
            <option value="privacy_compliance">Privacy Compliance</option>
            <option value="system_performance">System Performance</option>
            <option value="data_security">Data Security</option>
            <option value="accuracy_degradation">Accuracy Degradation</option>
          </select>

          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="px-3 py-2 border border-purple-200 rounded-lg text-sm bg-white"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Risk Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Active Risks</p>
              <p className="text-2xl font-bold text-gray-900">{filteredRisks.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <AlertCircle className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Critical/High Risks</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredRisks.filter(r => r.severity === 'critical' || r.severity === 'high').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Target className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Avg Risk Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(filteredRisks.reduce((sum, r) => sum + r.riskScore, 0) / filteredRisks.length)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Risks Mitigated</p>
              <p className="text-2xl font-bold text-gray-900">
                {securityVideoRisks.filter(r => r.status === 'resolved').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Clock className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Avg Response Time</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(securityIncidents.reduce((sum, i) => sum + i.responseTime, 0) / securityIncidents.length)}m
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Risk Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Trends */}
        <div className="bg-white rounded-lg border border-purple-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">Risk Trends Over Time</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <ComposedChart data={riskTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="week" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="totalRisks"
                fill="#8b5cf6"
                stroke="#7c3aed"
                fillOpacity={0.3}
                name="Total Risks"
              />
              <Line
                type="monotone"
                dataKey="criticalRisks"
                stroke="#7c3aed"
                strokeWidth={2}
                name="Critical"
              />
              <Line
                type="monotone"
                dataKey="highRisks"
                stroke="#a855f7"
                strokeWidth={2}
                name="High"
              />
              <Line
                type="monotone"
                dataKey="resolvedRisks"
                stroke="#c084fc"
                strokeWidth={2}
                name="Resolved"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Risk Distribution */}
        <div className="bg-white rounded-lg border border-purple-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">Risk Distribution by Category</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={riskDistributionData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
                label={({ category, percentage }) => `${category}: ${percentage}%`}
              >
                {riskDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Risk Impact vs Probability Matrix */}
      <div className="bg-white rounded-lg border border-purple-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-900">Risk Impact vs Probability Matrix</h3>
        </div>
        <div className="relative">
          <ResponsiveContainer width="100%" height={350}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                type="number"
                dataKey="probability"
                domain={[0, 100]}
                name="Probability %"
                stroke="#6b7280"
              />
              <YAxis
                type="number"
                dataKey="impact"
                domain={[0, 100]}
                name="Impact %"
                stroke="#6b7280"
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white p-3 border border-purple-200 rounded-lg shadow-lg">
                        <p className="font-medium text-purple-900">{data.title}</p>
                        <p className="text-sm text-gray-600">Probability: {data.probability}%</p>
                        <p className="text-sm text-gray-600">Impact: {data.impact}%</p>
                        <p className="text-sm text-gray-600">Risk Score: {data.riskScore}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter data={filteredRisks} fill="#7c3aed" shape="circle" />
            </ScatterChart>
          </ResponsiveContainer>

          {/* Risk Matrix Quadrant Labels */}
          <div className="absolute top-4 left-4 text-xs text-gray-500">
            <div className="bg-purple-50 p-1 rounded border border-purple-200">Low Impact, Low Probability</div>
          </div>
          <div className="absolute top-4 right-4 text-xs text-gray-500">
            <div className="bg-purple-100 p-1 rounded border border-purple-300">High Impact, Low Probability</div>
          </div>
          <div className="absolute bottom-4 left-4 text-xs text-gray-500">
            <div className="bg-purple-100 p-1 rounded border border-purple-300">Low Impact, High Probability</div>
          </div>
          <div className="absolute bottom-4 right-4 text-xs text-gray-500">
            <div className="bg-purple-200 p-1 rounded border border-purple-400">High Impact, High Probability</div>
          </div>
        </div>
      </div>

      {/* Active Risks Register */}
      <div className="bg-white rounded-lg border border-purple-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">Active Security Video Risks</h3>
          </div>
          <button
            onClick={() => toggleSection('risks')}
            className="text-purple-600 hover:text-purple-700"
          >
            {expandedSections.includes('risks') ?
              <ChevronDown className="w-4 h-4" /> :
              <ChevronRight className="w-4 h-4" />
            }
          </button>
        </div>

        <div className="space-y-4">
          {filteredRisks.slice(0, expandedSections.includes('risks') ? filteredRisks.length : 3).map((risk, index) => (
            <motion.div
              key={risk.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border ${getSeverityColor(risk.severity)}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  {getSeverityIcon(risk.severity)}
                  <div>
                    <h4 className="font-medium text-gray-900">{risk.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{risk.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(risk.status)}`}>
                    {risk.status.replace('_', ' ').toUpperCase()}
                  </span>
                  <div className="text-right">
                    <div className="text-lg font-bold text-purple-700">{risk.riskScore}</div>
                    <div className="text-xs text-gray-500">Risk Score</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Category</p>
                  <div className="flex items-center gap-1">
                    {getCategoryIcon(risk.category)}
                    <p className="text-sm font-semibold capitalize">{risk.category.replace('_', ' ')}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Probability</p>
                  <p className="text-sm font-semibold text-purple-700">{risk.probability}%</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Impact</p>
                  <p className="text-sm font-semibold text-purple-700">{risk.impact}%</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Owner</p>
                  <p className="text-sm font-semibold">{risk.owner}</p>
                </div>
              </div>

              {/* Mitigation Actions */}
              {risk.mitigationActions.length > 0 && (
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Mitigation Actions:</h5>
                  <div className="space-y-2">
                    {risk.mitigationActions.map(action => (
                      <div key={action.id} className="flex items-center justify-between p-2 bg-purple-50 rounded border border-purple-200">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-purple-900">{action.action}</p>
                          <p className="text-xs text-purple-700">
                            Assigned to: {action.assignee} • Due: {action.dueDate}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-xs text-purple-700 font-medium">
                            {action.progress}%
                          </div>
                          <div className="w-16 bg-purple-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                action.status === 'completed' ? 'bg-purple-600' :
                                action.status === 'in_progress' ? 'bg-purple-500' :
                                action.status === 'blocked' ? 'bg-purple-400' : 'bg-purple-300'
                              }`}
                              style={{ width: `${action.progress}%` }}
                            />
                          </div>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(action.status)}`}>
                            {action.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Affected Systems */}
              {risk.affectedSystems.length > 0 && (
                <div className="mt-3 pt-3 border-t border-purple-200">
                  <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Affected Systems</p>
                  <div className="flex flex-wrap gap-1">
                    {risk.affectedSystems.map(system => (
                      <span key={system} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                        {system}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {!expandedSections.includes('risks') && filteredRisks.length > 3 && (
          <div className="mt-4 text-center">
            <button
              onClick={() => toggleSection('risks')}
              className="px-4 py-2 border border-purple-200 text-purple-600 rounded-lg hover:bg-purple-50 text-sm"
            >
              View {filteredRisks.length - 3} More Risks
            </button>
          </div>
        )}
      </div>

      {/* Recent Security Incidents */}
      <div className="bg-white rounded-lg border border-purple-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-900">Recent Security Incidents</h3>
        </div>

        <div className="space-y-4">
          {securityIncidents.map((incident, index) => (
            <motion.div
              key={incident.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border ${getSeverityColor(incident.severity)}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  {getSeverityIcon(incident.severity)}
                  <div>
                    <h4 className="font-medium text-gray-900">{incident.title}</h4>
                    <p className="text-sm text-gray-600">
                      Detected: {new Date(incident.detectionTime).toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(incident.status)}`}>
                  {incident.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Response Time</p>
                  <p className="text-sm font-semibold text-purple-700">{incident.responseTime} minutes</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Resolution Time</p>
                  <p className="text-sm font-semibold text-purple-700">
                    {incident.resolutionTime ? `${incident.resolutionTime} minutes` : 'In Progress'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Response Team</p>
                  <p className="text-sm font-semibold">{incident.responseTeam.join(', ')}</p>
                </div>
              </div>

              {incident.rootCause && (
                <div className="mt-3 p-2 bg-purple-50 border border-purple-200 rounded">
                  <p className="text-xs text-purple-800 uppercase tracking-wide">Root Cause</p>
                  <p className="text-sm text-purple-900">{incident.rootCause}</p>
                </div>
              )}

              {incident.lessons && incident.lessons.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Lessons Learned</p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {incident.lessons.map((lesson, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-purple-600 mt-1">•</span>
                        {lesson}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};