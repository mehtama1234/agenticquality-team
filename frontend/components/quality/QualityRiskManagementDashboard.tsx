/**
 * Quality Risk Management Dashboard
 *
 * Comprehensive risk identification, assessment, and mitigation tracking
 * Proactive quality risk management with incident response capabilities
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  AlertCircle,
  Shield,
  TrendingUp,
  TrendingDown,
  Activity,
  Clock,
  Target,
  Users,
  Database,
  Settings,
  CheckCircle,
  XCircle,
  RefreshCw,
  Eye,
  EyeOff,
  Filter,
  Search,
  Calendar,
  BarChart3,
  PieChart,
  LineChart,
  Zap,
  Bell,
  Flag,
  ArrowUp,
  ArrowDown,
  Minus,
  Hash,
  Percent,
  Timer,
  GitBranch,
  Layers,
  Award,
  Brain,
  Network,
  Code,
  FileText,
  MessageSquare,
  Phone,
  Mail,
  ExternalLink,
  Download,
  Upload,
  Save,
  Edit,
  Trash2,
  Plus,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2
} from 'lucide-react';
import {
  LineChart as RechartsLineChart,
  Line,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Risk Management Interfaces
interface RiskItem {
  id: string;
  title: string;
  category: 'quality' | 'timeline' | 'resource' | 'system' | 'client' | 'compliance';
  severity: 'low' | 'medium' | 'high' | 'critical';
  probability: number; // 0-100
  impact: number; // 0-100
  riskScore: number;
  status: 'identified' | 'assessed' | 'mitigating' | 'resolved' | 'accepted';
  owner: string;
  description: string;
  detectedDate: string;
  lastUpdated: string;
  mitigationActions: MitigationAction[];
  affectedProjects: string[];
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

interface IncidentResponse {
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

interface ComplianceRisk {
  id: string;
  regulation: string;
  requirement: string;
  complianceStatus: 'compliant' | 'at_risk' | 'non_compliant';
  riskLevel: number;
  lastAudit: string;
  nextAudit: string;
  gaps: string[];
  mitigationPlan: string;
}

export const QualityRiskManagementDashboard: React.FC = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview']);
  const [showResolved, setShowResolved] = useState(false);

  // Risk Items Data
  const riskItems: RiskItem[] = [
    {
      id: 'risk_001',
      title: 'Quality Degradation in VQI Tasks',
      category: 'quality',
      severity: 'high',
      probability: 75,
      impact: 85,
      riskScore: 85,
      status: 'mitigating',
      owner: 'Quality Team Lead',
      description: 'Field completion rates dropping below 80% for VQI tasks, particularly in contextual fields',
      detectedDate: '2024-01-15',
      lastUpdated: '2024-01-20',
      mitigationActions: [
        {
          id: 'ma_001',
          action: 'Implement additional training for annotators',
          status: 'in_progress',
          assignee: 'Training Manager',
          dueDate: '2024-01-25',
          progress: 65,
          cost: 5000,
          effectiveness: 80
        },
        {
          id: 'ma_002',
          action: 'Deploy automated quality checks',
          status: 'planned',
          assignee: 'Tech Lead',
          dueDate: '2024-02-01',
          progress: 0,
          cost: 15000,
          effectiveness: 90
        }
      ],
      affectedProjects: ['VQI-2024', 'VQI-Enhanced']
    },
    {
      id: 'risk_002',
      title: 'Annotator Resource Shortage',
      category: 'resource',
      severity: 'critical',
      probability: 90,
      impact: 80,
      riskScore: 92,
      status: 'assessed',
      owner: 'Operations Manager',
      description: 'Insufficient certified annotators for Emerald project volume surge',
      detectedDate: '2024-01-18',
      lastUpdated: '2024-01-19',
      mitigationActions: [
        {
          id: 'ma_003',
          action: 'Accelerate hiring process',
          status: 'in_progress',
          assignee: 'HR Manager',
          dueDate: '2024-01-30',
          progress: 40,
          cost: 25000,
          effectiveness: 75
        }
      ],
      affectedProjects: ['Emerald-Tool-Use', 'Emerald-Temporal']
    },
    {
      id: 'risk_003',
      title: 'Spanglish Authenticity Variance',
      category: 'quality',
      severity: 'medium',
      probability: 60,
      impact: 70,
      riskScore: 68,
      status: 'mitigating',
      owner: 'Language Expert',
      description: 'Inconsistent Spanglish authenticity across different annotators (22.7% vs 77.3% Spanish-only)',
      detectedDate: '2024-01-12',
      lastUpdated: '2024-01-18',
      mitigationActions: [
        {
          id: 'ma_004',
          action: 'Develop Spanglish style guide',
          status: 'completed',
          assignee: 'Linguistics Team',
          dueDate: '2024-01-20',
          progress: 100,
          cost: 3000,
          effectiveness: 85
        }
      ],
      affectedProjects: ['Botanix-Spanglish']
    },
    {
      id: 'risk_004',
      title: 'System Performance Degradation',
      category: 'system',
      severity: 'medium',
      probability: 45,
      impact: 75,
      riskScore: 58,
      status: 'identified',
      owner: 'DevOps Team',
      description: 'Processing latency increasing during peak hours, affecting real-time operations',
      detectedDate: '2024-01-19',
      lastUpdated: '2024-01-19',
      mitigationActions: [],
      affectedProjects: ['Live-Operations', 'Real-Time-Processing']
    },
    {
      id: 'risk_005',
      title: 'Client SLA Breach Risk',
      category: 'client',
      severity: 'high',
      probability: 70,
      impact: 90,
      riskScore: 88,
      status: 'mitigating',
      owner: 'Client Success Manager',
      description: 'Multiple projects at risk of missing delivery deadlines due to quality review bottlenecks',
      detectedDate: '2024-01-16',
      lastUpdated: '2024-01-20',
      mitigationActions: [
        {
          id: 'ma_005',
          action: 'Implement parallel review process',
          status: 'in_progress',
          assignee: 'Process Manager',
          dueDate: '2024-01-25',
          progress: 50,
          cost: 8000,
          effectiveness: 80
        }
      ],
      affectedProjects: ['Client-A', 'Client-B', 'Client-C']
    }
  ];

  // Incident Response Data
  const incidentResponses: IncidentResponse[] = [
    {
      id: 'inc_001',
      title: 'Quality Score Drop Alert',
      severity: 'high',
      status: 'resolved',
      detectionTime: '2024-01-18T14:30:00',
      responseTime: 15,
      resolutionTime: 240,
      affectedSystems: ['Quality Dashboard', 'VQI Processing'],
      rootCause: 'Annotation guidelines miscommunication',
      lessons: ['Improve guideline distribution process', 'Add real-time quality monitoring'],
      responseTeam: ['Quality Lead', 'DevOps Engineer', 'Project Manager']
    },
    {
      id: 'inc_002',
      title: 'Processing Pipeline Failure',
      severity: 'critical',
      status: 'investigating',
      detectionTime: '2024-01-20T09:15:00',
      responseTime: 8,
      affectedSystems: ['Data Pipeline', 'Emerald Processing'],
      responseTeam: ['DevOps Lead', 'System Administrator', 'Data Engineer']
    }
  ];

  // Compliance Risks
  const complianceRisks: ComplianceRisk[] = [
    {
      id: 'comp_001',
      regulation: 'HIPAA',
      requirement: 'Healthcare data encryption and access controls',
      complianceStatus: 'compliant',
      riskLevel: 15,
      lastAudit: '2024-01-01',
      nextAudit: '2024-04-01',
      gaps: [],
      mitigationPlan: 'Regular security audits and training'
    },
    {
      id: 'comp_002',
      regulation: 'GDPR',
      requirement: 'Personal data processing and consent management',
      complianceStatus: 'at_risk',
      riskLevel: 65,
      lastAudit: '2023-12-15',
      nextAudit: '2024-03-15',
      gaps: ['Consent tracking system needs update', 'Data retention policy review'],
      mitigationPlan: 'Implement enhanced consent management system'
    }
  ];

  // Risk trend data
  const riskTrendData = [
    { week: 'Week 1', totalRisks: 12, highRisks: 3, criticalRisks: 1, resolvedRisks: 2 },
    { week: 'Week 2', totalRisks: 15, highRisks: 4, criticalRisks: 2, resolvedRisks: 3 },
    { week: 'Week 3', totalRisks: 18, highRisks: 5, criticalRisks: 2, resolvedRisks: 4 },
    { week: 'Week 4', totalRisks: 16, highRisks: 4, criticalRisks: 1, resolvedRisks: 6 },
    { week: 'Week 5', totalRisks: 14, highRisks: 3, criticalRisks: 1, resolvedRisks: 8 },
    { week: 'Week 6', totalRisks: 13, highRisks: 3, criticalRisks: 1, resolvedRisks: 9 },
    { week: 'Week 7', totalRisks: 11, highRisks: 2, criticalRisks: 1, resolvedRisks: 11 }
  ];

  // Risk distribution data
  const riskDistributionData = [
    { category: 'Quality', count: 8, percentage: 40 },
    { category: 'Resource', count: 4, percentage: 20 },
    { category: 'System', count: 3, percentage: 15 },
    { category: 'Client', count: 3, percentage: 15 },
    { category: 'Compliance', count: 2, percentage: 10 }
  ];

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'high': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'medium': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'low': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-purple-600" />;
      case 'high': return <AlertCircle className="w-4 h-4 text-purple-400" />;
      case 'medium': return <Flag className="w-4 h-4 text-purple-400" />;
      case 'low': return <CheckCircle className="w-4 h-4 text-purple-600" />;
      default: return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': case 'completed': return 'bg-purple-100 text-purple-800';
      case 'mitigating': case 'in_progress': return 'bg-purple-100 text-purple-800';
      case 'assessed': case 'planned': return 'bg-purple-100 text-purple-400';
      case 'identified': case 'open': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskScore = (probability: number, impact: number) => {
    return Math.round((probability * impact) / 100);
  };

  const filteredRisks = riskItems.filter(risk => {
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
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quality Risk Management</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>Proactive Risk Identification & Mitigation</span>
              <span>•</span>
              <span>Incident Response Management</span>
              <span>•</span>
              <span>Compliance Risk Assessment</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Categories</option>
            <option value="quality">Quality</option>
            <option value="resource">Resource</option>
            <option value="system">System</option>
            <option value="client">Client</option>
            <option value="compliance">Compliance</option>
          </select>

          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <Button
            onClick={() => setShowResolved(!showResolved)}
            variant={showResolved ? 'default' : 'outline'}
            size="sm"
          >
            {showResolved ? <Eye className="w-4 h-4 mr-2" /> : <EyeOff className="w-4 h-4 mr-2" />}
            {showResolved ? 'Hide' : 'Show'} Resolved
          </Button>
        </div>
      </div>

      {/* Risk Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Active Risks</p>
                <p className="text-2xl font-bold text-gray-900">
                  {filteredRisks.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <AlertCircle className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Critical/High Risks</p>
                <p className="text-2xl font-bold text-gray-900">
                  {filteredRisks.filter(r => r.severity === 'critical' || r.severity === 'high').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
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
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Risks Mitigated</p>
                <p className="text-2xl font-bold text-gray-900">
                  {riskItems.filter(r => r.status === 'resolved').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Response Time</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(incidentResponses.reduce((sum, i) => sum + i.responseTime, 0) / incidentResponses.length)}m
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Trends and Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              Risk Trends Over Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={riskTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="totalRisks"
                  fill="#3b82f6"
                  stroke="#1d4ed8"
                  fillOpacity={0.3}
                  name="Total Risks"
                />
                <Line
                  type="monotone"
                  dataKey="criticalRisks"
                  stroke="#ef4444"
                  strokeWidth={2}
                  name="Critical"
                />
                <Line
                  type="monotone"
                  dataKey="highRisks"
                  stroke="#f97316"
                  strokeWidth={2}
                  name="High"
                />
                <Line
                  type="monotone"
                  dataKey="resolvedRisks"
                  stroke="#22c55e"
                  strokeWidth={2}
                  name="Resolved"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Risk Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-purple-600" />
              Risk Distribution by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={riskDistributionData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                  label={({ category, percentage }) => `${category}: ${percentage}%`}
                >
                  {riskDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Risk Heat Map */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-600" />
            Risk Impact vs Probability Matrix
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <ResponsiveContainer width="100%" height={400}>
              <ScatterChart
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="probability"
                  domain={[0, 100]}
                  name="Probability %"
                />
                <YAxis
                  type="number"
                  dataKey="impact"
                  domain={[0, 100]}
                  name="Impact %"
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                          <p className="font-medium">{data.title}</p>
                          <p className="text-sm text-gray-600">Probability: {data.probability}%</p>
                          <p className="text-sm text-gray-600">Impact: {data.impact}%</p>
                          <p className="text-sm text-gray-600">Risk Score: {data.riskScore}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Scatter
                  data={filteredRisks}
                  fill="#ef4444"
                  shape="circle"
                />
              </ScatterChart>
            </ResponsiveContainer>

            {/* Risk Matrix Quadrant Labels */}
            <div className="absolute top-4 left-4 text-xs text-gray-500">
              <div className="bg-purple-100 p-1 rounded">Low Impact, Low Probability</div>
            </div>
            <div className="absolute top-4 right-4 text-xs text-gray-500">
              <div className="bg-purple-100 p-1 rounded">High Impact, Low Probability</div>
            </div>
            <div className="absolute bottom-4 left-4 text-xs text-gray-500">
              <div className="bg-purple-100 p-1 rounded">Low Impact, High Probability</div>
            </div>
            <div className="absolute bottom-4 right-4 text-xs text-gray-500">
              <div className="bg-purple-100 p-1 rounded">High Impact, High Probability</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Risks List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-purple-400" />
              Active Risk Register
            </CardTitle>
            <Button
              onClick={() => toggleSection('risks')}
              variant="ghost"
              size="sm"
            >
              {expandedSections.includes('risks') ?
                <ChevronDown className="w-4 h-4" /> :
                <ChevronRight className="w-4 h-4" />
              }
            </Button>
          </div>
        </CardHeader>
        <CardContent>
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
                      <div className="text-lg font-bold text-gray-900">{risk.riskScore}</div>
                      <div className="text-xs text-gray-500">Risk Score</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Category</p>
                    <p className="text-sm font-semibold capitalize">{risk.category}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Probability</p>
                    <p className="text-sm font-semibold">{risk.probability}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Impact</p>
                    <p className="text-sm font-semibold">{risk.impact}%</p>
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
                        <div key={action.id} className="flex items-center justify-between p-2 bg-white rounded border">
                          <div className="flex-1">
                            <p className="text-sm font-medium">{action.action}</p>
                            <p className="text-xs text-gray-600">
                              Assigned to: {action.assignee} • Due: {action.dueDate}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-xs text-gray-600">
                              {action.progress}%
                            </div>
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  action.status === 'completed' ? 'bg-purple-500' :
                                  action.status === 'in_progress' ? 'bg-purple-500' :
                                  action.status === 'blocked' ? 'bg-purple-500' : 'bg-gray-400'
                                }`}
                                style={{ width: `${action.progress}%` }}
                              />
                            </div>
                            <span className={`px-2 py-1 rounded text-xs ${getStatusColor(action.status)}`}>
                              {action.status.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Affected Projects */}
                {risk.affectedProjects.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Affected Projects</p>
                    <div className="flex flex-wrap gap-1">
                      {risk.affectedProjects.map(project => (
                        <span key={project} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                          {project}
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
              <Button
                onClick={() => toggleSection('risks')}
                variant="outline"
                size="sm"
              >
                View {filteredRisks.length - 3} More Risks
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Incident Response */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-purple-600" />
            Recent Incidents & Response
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {incidentResponses.map((incident, index) => (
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
                    <p className="text-sm font-semibold">{incident.responseTime} minutes</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Resolution Time</p>
                    <p className="text-sm font-semibold">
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
                    <p className="text-xs text-purple-400 uppercase tracking-wide">Root Cause</p>
                    <p className="text-sm text-purple-400">{incident.rootCause}</p>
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
        </CardContent>
      </Card>

      {/* Compliance Risk Assessment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-600" />
            Compliance Risk Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {complianceRisks.map((compliance, index) => (
              <motion.div
                key={compliance.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-white rounded-lg border"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">{compliance.regulation}</h4>
                    <p className="text-sm text-gray-600">{compliance.requirement}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      compliance.complianceStatus === 'compliant' ? 'bg-purple-100 text-purple-800' :
                      compliance.complianceStatus === 'at_risk' ? 'bg-purple-100 text-purple-400' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {compliance.complianceStatus.replace('_', ' ').toUpperCase()}
                    </span>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${
                        compliance.riskLevel < 30 ? 'text-purple-600' :
                        compliance.riskLevel < 70 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {compliance.riskLevel}%
                      </div>
                      <div className="text-xs text-gray-500">Risk Level</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Last Audit</p>
                    <p className="text-sm font-semibold">{compliance.lastAudit}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Next Audit</p>
                    <p className="text-sm font-semibold">{compliance.nextAudit}</p>
                  </div>
                </div>

                {compliance.gaps.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Identified Gaps</p>
                    <ul className="text-sm text-gray-700 space-y-1">
                      {compliance.gaps.map((gap, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <AlertTriangle className="w-3 h-3 text-purple-400 mt-1 flex-shrink-0" />
                          {gap}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-3 p-2 bg-purple-50 border border-purple-200 rounded">
                  <p className="text-xs text-purple-800 uppercase tracking-wide">Mitigation Plan</p>
                  <p className="text-sm text-purple-900">{compliance.mitigationPlan}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};