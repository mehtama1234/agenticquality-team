import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  AlertCircle,
  Clock,
  Users,
  CheckCircle,
  XCircle,
  Target,
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  Calendar,
  Brain,
  Settings,
  Eye,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Play,
  Pause,
  Flag,
  MessageSquare,
  FileText,
  Lightbulb,
  Shield,
  BarChart3,
  PieChart as PieChartIcon,
  Hash,
  Timer,
  Bell,
  Search,
  Filter,
  RefreshCw,
  Download,
  Upload,
  Edit,
  Trash2,
  Plus,
  Minus,
  Star
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Area,
  AreaChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter,
  Treemap
} from 'recharts';

// Escalation and Issues Management Data
const escalationIssuesData = {
  // Overall Metrics
  overview: {
    totalIssues: 387,
    openIssues: 142,
    resolvedIssues: 245,
    escalatedIssues: 58,
    criticalIssues: 23,
    avgResolutionTime: 4.7, // hours
    escalationRate: 15.0, // percentage
    customerSatisfaction: 87.3,
    firstCallResolution: 72.8,
    slaCompliance: 91.2
  },

  // Issues by Severity and Priority
  issuesBySeverity: [
    {
      severity: "Critical",
      count: 23,
      avgResolutionTime: 1.2,
      escalationRate: 65.2,
      slaTarget: 2, // hours
      complianceRate: 89.1,
      description: "System down, data loss, security breach",
      color: "#EF4444"
    },
    {
      severity: "High",
      count: 67,
      avgResolutionTime: 3.8,
      escalationRate: 25.4,
      slaTarget: 8,
      complianceRate: 92.5,
      description: "Major functionality impaired, workflow blocked",
      color: "#F59E0B"
    },
    {
      severity: "Medium",
      count: 156,
      avgResolutionTime: 8.2,
      escalationRate: 12.2,
      slaTarget: 24,
      complianceRate: 94.2,
      description: "Minor functionality issues, workaround available",
      color: "#3B82F6"
    },
    {
      severity: "Low",
      count: 141,
      avgResolutionTime: 18.5,
      escalationRate: 4.3,
      slaTarget: 72,
      complianceRate: 96.8,
      description: "Cosmetic issues, feature requests, documentation",
      color: "#10B981"
    }
  ],

  // Project-Specific Issues
  projectIssues: [
    {
      project: "Isaac RUBY RLHF",
      totalIssues: 89,
      criticalIssues: 7,
      escalatedIssues: 12,
      avgResolutionTime: 3.2,
      commonIssues: [
        { issue: "Domain transfer complexity", frequency: 15, impact: "High" },
        { issue: "RLHF evaluation inconsistency", frequency: 12, impact: "Medium" },
        { issue: "Annotator certification bottleneck", frequency: 8, impact: "High" },
        { issue: "Apple Connect ID integration", frequency: 6, impact: "Medium" }
      ],
      resolutionTrends: [
        { week: "Week 1", resolved: 8, escalated: 3, pending: 12 },
        { week: "Week 2", resolved: 12, escalated: 2, pending: 15 },
        { week: "Week 3", resolved: 18, escalated: 4, pending: 8 },
        { week: "Week 4", resolved: 22, escalated: 3, pending: 5 }
      ]
    },
    {
      project: "Isaac Emerald Tool Use",
      totalIssues: 124,
      criticalIssues: 9,
      escalatedIssues: 18,
      avgResolutionTime: 5.1,
      commonIssues: [
        { issue: "Parameter specification errors", frequency: 28, impact: "Medium" },
        { issue: "Tool selection validation", frequency: 22, impact: "High" },
        { issue: "Penalty scoring consistency", frequency: 19, impact: "Medium" },
        { issue: "Multi-domain complexity", frequency: 15, impact: "High" }
      ],
      resolutionTrends: [
        { week: "Week 1", resolved: 15, escalated: 5, pending: 18 },
        { week: "Week 2", resolved: 24, escalated: 4, pending: 22 },
        { week: "Week 3", resolved: 31, escalated: 6, pending: 16 },
        { week: "Week 4", resolved: 28, escalated: 3, pending: 12 }
      ]
    },
    {
      project: "Amazon Q Meeting Summarization",
      totalIssues: 67,
      criticalIssues: 3,
      escalatedIssues: 8,
      avgResolutionTime: 2.9,
      commonIssues: [
        { issue: "Query generation ambiguity", frequency: 18, impact: "Medium" },
        { issue: "Segment reference accuracy", frequency: 14, impact: "High" },
        { issue: "Natural language quality", frequency: 12, impact: "Low" },
        { issue: "Unanswerable query creation", frequency: 8, impact: "Medium" }
      ],
      resolutionTrends: [
        { week: "Week 1", resolved: 12, escalated: 2, pending: 8 },
        { week: "Week 2", resolved: 18, escalated: 1, pending: 10 },
        { week: "Week 3", resolved: 21, escalated: 3, pending: 6 },
        { week: "Week 4", resolved: 16, escalated: 2, pending: 4 }
      ]
    },
    {
      project: "Video Processing Intelligence",
      totalIssues: 107,
      criticalIssues: 4,
      escalatedIssues: 20,
      avgResolutionTime: 6.8,
      commonIssues: [
        { issue: "Computer vision model accuracy", frequency: 24, impact: "High" },
        { issue: "Real-time processing latency", frequency: 19, impact: "Critical" },
        { issue: "Storage optimization", frequency: 16, impact: "Medium" },
        { issue: "Frame annotation consistency", frequency: 13, impact: "Medium" }
      ],
      resolutionTrends: [
        { week: "Week 1", resolved: 10, escalated: 6, pending: 20 },
        { week: "Week 2", resolved: 16, escalated: 5, pending: 18 },
        { week: "Week 3", resolved: 25, escalated: 4, pending: 12 },
        { week: "Week 4", resolved: 19, escalated: 5, pending: 8 }
      ]
    }
  ],

  // Escalation Workflow Analysis
  escalationWorkflow: {
    tier1Support: {
      name: "Tier 1 - Initial Support",
      handledIssues: 329,
      resolvedDirectly: 239,
      escalatedUp: 90,
      avgHandleTime: 2.1,
      resolutionRate: 72.6,
      skills: ["Basic troubleshooting", "Documentation", "FAQ resolution"],
      commonEscalations: [
        { reason: "Technical complexity beyond scope", percentage: 35.6 },
        { reason: "Customer request for specialist", percentage: 28.9 },
        { reason: "System configuration required", percentage: 21.1 },
        { reason: "Authorization needed", percentage: 14.4 }
      ]
    },
    tier2Support: {
      name: "Tier 2 - Technical Specialists",
      handledIssues: 132,
      resolvedDirectly: 98,
      escalatedUp: 34,
      avgHandleTime: 4.7,
      resolutionRate: 74.2,
      skills: ["Advanced troubleshooting", "System configuration", "API integration"],
      commonEscalations: [
        { reason: "Development team involvement needed", percentage: 44.1 },
        { reason: "Architecture decision required", percentage: 29.4 },
        { reason: "Client stakeholder approval needed", percentage: 17.6 },
        { reason: "Third-party vendor coordination", percentage: 8.9 }
      ]
    },
    tier3Support: {
      name: "Tier 3 - Senior Engineers/Architects",
      handledIssues: 58,
      resolvedDirectly: 51,
      escalatedUp: 7,
      avgHandleTime: 12.3,
      resolutionRate: 87.9,
      skills: ["Deep technical expertise", "Architecture design", "Complex debugging"],
      commonEscalations: [
        { reason: "Executive decision required", percentage: 42.9 },
        { reason: "Resource allocation needed", percentage: 28.6 },
        { reason: "External partner negotiation", percentage: 28.5 }
      ]
    }
  },

  // Issue Resolution Patterns
  resolutionPatterns: [
    {
      pattern: "Quick Win Solutions",
      percentage: 42.3,
      avgTime: 1.2,
      description: "Issues resolved with standard procedures or known workarounds",
      examples: ["Configuration updates", "Permission fixes", "Cache clearing"],
      satisfaction: 94.2
    },
    {
      pattern: "Investigation Required",
      percentage: 31.5,
      avgTime: 6.8,
      description: "Issues requiring analysis and custom solutions",
      examples: ["Performance optimization", "Data integrity checks", "Custom integrations"],
      satisfaction: 88.7
    },
    {
      pattern: "Complex Problem Solving",
      percentage: 18.7,
      avgTime: 15.3,
      description: "Multi-faceted issues requiring cross-team collaboration",
      examples: ["Architecture changes", "Multi-system integration", "Process redesign"],
      satisfaction: 82.1
    },
    {
      pattern: "Escalation Required",
      percentage: 7.5,
      avgTime: 28.4,
      description: "Issues requiring management or external stakeholder involvement",
      examples: ["Policy changes", "Contract negotiations", "Resource allocation"],
      satisfaction: 76.3
    }
  ],

  // Customer Impact Analysis
  customerImpact: [
    {
      impactLevel: "Critical - Business Stopping",
      issueCount: 23,
      customerCount: 18,
      revenueAtRisk: 485000,
      avgResolutionTime: 1.2,
      escalationRate: 91.3,
      examples: ["System outages", "Data corruption", "Security breaches"]
    },
    {
      impactLevel: "High - Workflow Impaired",
      issueCount: 67,
      customerCount: 45,
      revenueAtRisk: 267000,
      avgResolutionTime: 3.8,
      escalationRate: 44.8,
      examples: ["Feature failures", "Performance degradation", "Integration issues"]
    },
    {
      impactLevel: "Medium - Reduced Efficiency",
      issueCount: 156,
      customerCount: 89,
      revenueAtRisk: 89000,
      avgResolutionTime: 8.2,
      escalationRate: 15.4,
      examples: ["Minor bugs", "UI inconsistencies", "Slow responses"]
    },
    {
      impactLevel: "Low - Cosmetic/Enhancement",
      issueCount: 141,
      customerCount: 67,
      revenueAtRisk: 12000,
      avgResolutionTime: 18.5,
      escalationRate: 3.5,
      examples: ["Feature requests", "Documentation", "Cosmetic improvements"]
    }
  ],

  // Proactive Issue Prevention
  preventionMetrics: {
    monitoringAlerts: 1247,
    proactiveIssuesDetected: 89,
    preventedEscalations: 156,
    earlyWarningSuccess: 73.2,
    automatedResolutions: 234,
    knowledgeBaseArticles: 567,
    selfServiceResolutions: 892,
    preventionROI: 345000 // cost savings
  }
};

const COLORS = ['#EF4444', '#F59E0B', '#3B82F6', '#10B981', '#8B5CF6', '#06B6D4'];

export const EscalationIssuesDashboard: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'workflow' | 'prevention'>('overview');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('30d');

  const filteredProjectData = selectedProject === 'All'
    ? escalationIssuesData.projectIssues
    : escalationIssuesData.projectIssues.filter(p => p.project === selectedProject);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'High': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'Medium': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'Low': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'Critical': return 'text-purple-600';
      case 'High': return 'text-purple-400';
      case 'Medium': return 'text-purple-600';
      case 'Low': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Resolved': return 'text-purple-600 bg-purple-50';
      case 'In Progress': return 'text-purple-600 bg-purple-50';
      case 'Escalated': return 'text-purple-400 bg-purple-50';
      case 'Critical': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-red-50 via-white to-orange-50 overflow-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-b border-gray-200 px-6 py-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <AlertTriangle className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Escalation & Issues Management Dashboard</h1>
              <p className="text-gray-600">Complex task management • Error tracking • Challenge resolution • SLA monitoring</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              {escalationIssuesData.overview.criticalIssues} Critical
            </div>
            <div className="px-3 py-1 bg-purple-100 text-purple-400 text-sm font-medium rounded-full">
              {escalationIssuesData.overview.escalatedIssues} Escalated
            </div>
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              {escalationIssuesData.overview.slaCompliance}% SLA
            </div>
          </div>
        </div>
      </motion.div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 px-6">
        <div className="flex space-x-8">
          {[
            { id: 'overview', label: 'Issues Overview', icon: BarChart3 },
            { id: 'projects', label: 'Project Analysis', icon: FileText },
            { id: 'workflow', label: 'Escalation Workflow', icon: ArrowUp },
            { id: 'prevention', label: 'Prevention & Monitoring', icon: Shield }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as typeof activeTab)}
              className={`flex items-center space-x-2 py-4 px-2 border-b-2 transition-colors ${
                activeTab === id
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">Focus Project:</span>
              <div className="flex flex-wrap gap-2">
                {['All', ...escalationIssuesData.projectIssues.map(p => p.project.split(' ')[1] || p.project)].map((project) => (
                  <button
                    key={project}
                    onClick={() => setSelectedProject(project === 'All' ? 'All' : escalationIssuesData.projectIssues.find(p => p.project.includes(project))?.project || project)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      selectedProject === project || (project !== 'All' && selectedProject.includes(project))
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {project}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Severity:</span>
                <select
                  value={selectedSeverity}
                  onChange={(e) => setSelectedSeverity(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                >
                  <option value="All">All Severities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Time Range:</span>
                {['24h', '7d', '30d', '90d'].map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range as typeof timeRange)}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                      timeRange === range
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Overview Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Issues</p>
                    <p className="text-2xl font-bold text-gray-900">{escalationIssuesData.overview.totalIssues}</p>
                    <p className="text-xs text-purple-600">{escalationIssuesData.overview.openIssues} open</p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Critical Issues</p>
                    <p className="text-2xl font-bold text-purple-600">{escalationIssuesData.overview.criticalIssues}</p>
                    <p className="text-xs text-gray-500">{escalationIssuesData.overview.escalationRate}% escalation rate</p>
                  </div>
                  <Flag className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Resolution Time</p>
                    <p className="text-2xl font-bold text-purple-400">{escalationIssuesData.overview.avgResolutionTime}h</p>
                    <p className="text-xs text-gray-500">Cross-project average</p>
                  </div>
                  <Timer className="h-8 w-8 text-purple-400" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">SLA Compliance</p>
                    <p className="text-2xl font-bold text-purple-600">{escalationIssuesData.overview.slaCompliance}%</p>
                    <p className="text-xs text-gray-500">{escalationIssuesData.overview.firstCallResolution}% first call resolution</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Customer Satisfaction</p>
                    <p className="text-2xl font-bold text-purple-600">{escalationIssuesData.overview.customerSatisfaction}%</p>
                    <p className="text-xs text-gray-500">Overall rating</p>
                  </div>
                  <Star className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>
            </div>

            {/* Issues by Severity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Issues by Severity & SLA Performance</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={escalationIssuesData.issuesBySeverity}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="severity" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#3B82F6" name="Issue Count" />
                      <Line type="monotone" dataKey="complianceRate" stroke="#10B981" strokeWidth={2} name="SLA Compliance %" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-4">
                  {escalationIssuesData.issuesBySeverity.map((severity, index) => (
                    <div key={index} className={`p-4 rounded-lg border ${getSeverityColor(severity.severity)}`}>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{severity.severity}</h4>
                        <span className="text-lg font-bold">{severity.count}</span>
                      </div>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span>Avg Resolution:</span>
                          <span className="font-medium">{severity.avgResolutionTime}h</span>
                        </div>
                        <div className="flex justify-between">
                          <span>SLA Target:</span>
                          <span className="font-medium">{severity.slaTarget}h</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Escalation Rate:</span>
                          <span className="font-medium">{severity.escalationRate}%</span>
                        </div>
                        <p className="text-xs mt-2 opacity-75">{severity.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Customer Impact Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Impact Analysis</h3>
                <div className="space-y-3">
                  {escalationIssuesData.customerImpact.map((impact, index) => (
                    <div key={index} className="p-3 border border-gray-100 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">{impact.impactLevel}</span>
                        <span className="text-sm font-bold text-purple-600">{formatCurrency(impact.revenueAtRisk)}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                        <div>Issues: {impact.issueCount}</div>
                        <div>Customers: {impact.customerCount}</div>
                        <div>Avg Resolution: {impact.avgResolutionTime}h</div>
                        <div>Escalation: {impact.escalationRate}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Resolution Patterns</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={escalationIssuesData.resolutionPatterns}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="percentage"
                        label={({ pattern, percentage }) => `${pattern}: ${percentage}%`}
                      >
                        {escalationIssuesData.resolutionPatterns.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="space-y-6">
            {/* Project Issues Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
              {filteredProjectData.map((project, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
                >
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">{project.project}</h4>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xl font-bold text-purple-600">{project.totalIssues}</p>
                      <p className="text-xs text-gray-600">Total Issues</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-600">{project.criticalIssues}</p>
                      <p className="text-xs text-gray-600">Critical</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-400">{project.escalatedIssues}</p>
                      <p className="text-xs text-gray-600">Escalated</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-600">{project.avgResolutionTime}h</p>
                      <p className="text-xs text-gray-600">Avg Resolution</p>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Top Issues:</h5>
                    <div className="space-y-1">
                      {project.commonIssues.slice(0, 3).map((issue, i) => (
                        <div key={i} className="flex justify-between text-xs">
                          <span className="text-gray-600 truncate flex-1">{issue.issue}</span>
                          <span className={`font-medium ml-2 ${getImpactColor(issue.impact)}`}>
                            {issue.frequency}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Project Issues Comparison */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Issues Comparison</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={escalationIssuesData.projectIssues}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="project"
                      angle={-45}
                      textAnchor="end"
                      height={100}
                      fontSize={10}
                    />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="totalIssues" fill="#3B82F6" name="Total Issues" />
                    <Bar dataKey="criticalIssues" fill="#EF4444" name="Critical Issues" />
                    <Line type="monotone" dataKey="avgResolutionTime" stroke="#F59E0B" strokeWidth={2} name="Avg Resolution Time (h)" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Common Issues Across Projects */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Common Issues Across Projects</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {escalationIssuesData.projectIssues.map((project, index) => (
                  <div key={index} className="border border-gray-100 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">{project.project}</h4>
                    <div className="space-y-2">
                      {project.commonIssues.map((issue, i) => (
                        <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{issue.issue}</p>
                            <p className="text-xs text-gray-600">Impact: {issue.impact}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-purple-600">{issue.frequency}</p>
                            <p className="text-xs text-gray-500">occurrences</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'workflow' && (
          <div className="space-y-6">
            {/* Escalation Tiers */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {Object.values(escalationIssuesData.escalationWorkflow).map((tier, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
                >
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">{tier.name}</h4>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xl font-bold text-purple-600">{tier.handledIssues}</p>
                      <p className="text-xs text-gray-600">Handled</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-600">{tier.resolvedDirectly}</p>
                      <p className="text-xs text-gray-600">Resolved</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-400">{tier.escalatedUp}</p>
                      <p className="text-xs text-gray-600">Escalated</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-600">{tier.resolutionRate}%</p>
                      <p className="text-xs text-gray-600">Success Rate</p>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700">Avg Handle Time:</p>
                      <p className="text-lg font-semibold text-gray-900">{tier.avgHandleTime}h</p>
                    </div>

                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Skills:</p>
                      <div className="flex flex-wrap gap-1">
                        {tier.skills.map((skill, i) => (
                          <span key={i} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Common Escalation Reasons:</p>
                      <div className="space-y-1">
                        {tier.commonEscalations.slice(0, 2).map((reason, i) => (
                          <div key={i} className="flex justify-between text-xs">
                            <span className="text-gray-600">{reason.reason}</span>
                            <span className="font-medium">{reason.percentage}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Escalation Flow Visualization */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Escalation Flow Analysis</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={Object.values(escalationIssuesData.escalationWorkflow).map(tier => ({
                    name: tier.name.split(' - ')[1] || tier.name,
                    handled: tier.handledIssues,
                    resolved: tier.resolvedDirectly,
                    escalated: tier.escalatedUp,
                    resolutionRate: tier.resolutionRate,
                    avgTime: tier.avgHandleTime
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="handled" fill="#3B82F6" name="Issues Handled" />
                    <Bar dataKey="resolved" fill="#10B981" name="Resolved" />
                    <Bar dataKey="escalated" fill="#F59E0B" name="Escalated" />
                    <Line type="monotone" dataKey="resolutionRate" stroke="#8B5CF6" strokeWidth={2} name="Resolution Rate %" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Resolution Pattern Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Resolution Pattern Analysis</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {escalationIssuesData.resolutionPatterns.map((pattern, index) => (
                  <div key={index} className="p-4 border border-gray-100 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-gray-900">{pattern.pattern}</h4>
                      <span className="text-lg font-bold text-purple-600">{pattern.percentage}%</span>
                    </div>

                    <div className="space-y-2 mb-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Avg Resolution Time:</span>
                        <span className="font-medium">{pattern.avgTime}h</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Customer Satisfaction:</span>
                        <span className="font-medium">{pattern.satisfaction}%</span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mb-2">{pattern.description}</p>

                    <div>
                      <p className="text-xs font-medium text-gray-700 mb-1">Examples:</p>
                      <div className="flex flex-wrap gap-1">
                        {pattern.examples.map((example, i) => (
                          <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {example}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'prevention' && (
          <div className="space-y-6">
            {/* Prevention Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Monitoring Alerts</p>
                    <p className="text-2xl font-bold text-purple-600">{escalationIssuesData.preventionMetrics.monitoringAlerts}</p>
                    <p className="text-xs text-gray-500">Total generated</p>
                  </div>
                  <Bell className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Proactive Detection</p>
                    <p className="text-2xl font-bold text-purple-600">{escalationIssuesData.preventionMetrics.proactiveIssuesDetected}</p>
                    <p className="text-xs text-gray-500">{escalationIssuesData.preventionMetrics.earlyWarningSuccess}% success rate</p>
                  </div>
                  <Eye className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Prevented Escalations</p>
                    <p className="text-2xl font-bold text-purple-600">{escalationIssuesData.preventionMetrics.preventedEscalations}</p>
                    <p className="text-xs text-gray-500">{escalationIssuesData.preventionMetrics.automatedResolutions} auto-resolved</p>
                  </div>
                  <Shield className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Prevention ROI</p>
                    <p className="text-2xl font-bold text-purple-400">{formatCurrency(escalationIssuesData.preventionMetrics.preventionROI)}</p>
                    <p className="text-xs text-gray-500">Cost savings</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-purple-400" />
                </div>
              </motion.div>
            </div>

            {/* Knowledge Base & Self-Service */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Knowledge Base Impact</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-6 w-6 text-purple-600" />
                      <div>
                        <p className="font-medium text-gray-900">Knowledge Articles</p>
                        <p className="text-sm text-gray-600">Comprehensive documentation</p>
                      </div>
                    </div>
                    <span className="text-xl font-bold text-purple-600">
                      {escalationIssuesData.preventionMetrics.knowledgeBaseArticles}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Users className="h-6 w-6 text-purple-600" />
                      <div>
                        <p className="font-medium text-gray-900">Self-Service Resolutions</p>
                        <p className="text-sm text-gray-600">Customer self-help success</p>
                      </div>
                    </div>
                    <span className="text-xl font-bold text-purple-600">
                      {escalationIssuesData.preventionMetrics.selfServiceResolutions}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Settings className="h-6 w-6 text-purple-600" />
                      <div>
                        <p className="font-medium text-gray-900">Automated Resolutions</p>
                        <p className="text-sm text-gray-600">AI-powered solutions</p>
                      </div>
                    </div>
                    <span className="text-xl font-bold text-purple-600">
                      {escalationIssuesData.preventionMetrics.automatedResolutions}
                    </span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Prevention Effectiveness</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={[
                      {
                        category: "Monitoring",
                        alerts: escalationIssuesData.preventionMetrics.monitoringAlerts,
                        detected: escalationIssuesData.preventionMetrics.proactiveIssuesDetected,
                        effectiveness: escalationIssuesData.preventionMetrics.earlyWarningSuccess
                      },
                      {
                        category: "Knowledge Base",
                        alerts: escalationIssuesData.preventionMetrics.knowledgeBaseArticles,
                        detected: escalationIssuesData.preventionMetrics.selfServiceResolutions,
                        effectiveness: 71.6
                      },
                      {
                        category: "Automation",
                        alerts: escalationIssuesData.preventionMetrics.automatedResolutions,
                        detected: escalationIssuesData.preventionMetrics.preventedEscalations,
                        effectiveness: 88.9
                      }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="alerts" fill="#3B82F6" name="Total" />
                      <Bar dataKey="detected" fill="#10B981" name="Successful" />
                      <Line type="monotone" dataKey="effectiveness" stroke="#8B5CF6" strokeWidth={2} name="Effectiveness %" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* Prevention ROI Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Prevention ROI Breakdown</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h4 className="font-semibold text-purple-700 mb-2">Cost Avoidance</h4>
                  <p className="text-2xl font-bold text-purple-600">{formatCurrency(245000)}</p>
                  <p className="text-sm text-purple-600 mt-1">Prevented escalation costs</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h4 className="font-semibold text-purple-700 mb-2">Efficiency Gains</h4>
                  <p className="text-2xl font-bold text-purple-600">{formatCurrency(78000)}</p>
                  <p className="text-sm text-purple-600 mt-1">Automated resolution savings</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h4 className="font-semibold text-purple-700 mb-2">Customer Retention</h4>
                  <p className="text-2xl font-bold text-purple-600">{formatCurrency(22000)}</p>
                  <p className="text-sm text-purple-600 mt-1">Satisfaction improvements</p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};