import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileCheck,
  Calendar,
  AlertCircle,
  Users,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
  TrendingUp,
  Download,
  Upload,
  Settings,
  Bell,
  Filter,
  Search,
  Eye,
  Edit,
  MoreHorizontal,
  Building,
  Globe,
  FileText,
  MapPin
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

interface ComplianceFramework {
  id: string;
  name: string;
  description: string;
  type: 'regulatory' | 'industry' | 'internal' | 'certification';
  status: 'compliant' | 'non-compliant' | 'in-review' | 'not-applicable';
  complianceScore: number;
  lastAudit: string;
  nextAudit: string;
  requirements: number;
  metRequirements: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  region: string;
}

interface Audit {
  id: string;
  frameworkId: string;
  type: 'internal' | 'external' | 'certification' | 'surveillance';
  status: 'scheduled' | 'in-progress' | 'completed' | 'failed';
  auditor: string;
  scheduledDate: string;
  completionDate?: string;
  findings: number;
  criticalFindings: number;
  score?: number;
  reportUrl?: string;
}

interface Violation {
  id: string;
  frameworkId: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'data-protection' | 'security' | 'operational' | 'financial' | 'safety';
  status: 'open' | 'in-remediation' | 'resolved' | 'closed';
  assignedTo: string;
  discoveredDate: string;
  dueDate: string;
  remediationPlan?: string;
}

const ConsolidatedComplianceMonitoringHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('framework-status');
  const [selectedFramework, setSelectedFramework] = useState<ComplianceFramework | null>(null);
  const [timeRange, setTimeRange] = useState<string>('30d');
  const [regionFilter, setRegionFilter] = useState<string>('all');

  // Mock compliance frameworks data
  const frameworks: ComplianceFramework[] = [
    {
      id: 'gdpr',
      name: 'GDPR',
      description: 'General Data Protection Regulation',
      type: 'regulatory',
      status: 'compliant',
      complianceScore: 94,
      lastAudit: '2024-01-10',
      nextAudit: '2024-07-10',
      requirements: 47,
      metRequirements: 44,
      riskLevel: 'low',
      region: 'EU'
    },
    {
      id: 'hipaa',
      name: 'HIPAA',
      description: 'Health Insurance Portability and Accountability Act',
      type: 'regulatory',
      status: 'in-review',
      complianceScore: 87,
      lastAudit: '2024-01-05',
      nextAudit: '2024-04-05',
      requirements: 34,
      metRequirements: 30,
      riskLevel: 'medium',
      region: 'US'
    },
    {
      id: 'sox',
      name: 'SOX',
      description: 'Sarbanes-Oxley Act',
      type: 'regulatory',
      status: 'compliant',
      complianceScore: 96,
      lastAudit: '2024-01-15',
      nextAudit: '2024-10-15',
      requirements: 28,
      metRequirements: 27,
      riskLevel: 'low',
      region: 'US'
    },
    {
      id: 'iso27001',
      name: 'ISO 27001',
      description: 'Information Security Management',
      type: 'certification',
      status: 'compliant',
      complianceScore: 92,
      lastAudit: '2024-01-08',
      nextAudit: '2025-01-08',
      requirements: 114,
      metRequirements: 105,
      riskLevel: 'low',
      region: 'Global'
    },
    {
      id: 'pci-dss',
      name: 'PCI DSS',
      description: 'Payment Card Industry Data Security Standard',
      type: 'industry',
      status: 'non-compliant',
      complianceScore: 78,
      lastAudit: '2024-01-12',
      nextAudit: '2024-03-12',
      requirements: 12,
      metRequirements: 9,
      riskLevel: 'high',
      region: 'Global'
    }
  ];

  // Mock audits data
  const audits: Audit[] = [
    {
      id: 'audit-1',
      frameworkId: 'gdpr',
      type: 'external',
      status: 'completed',
      auditor: 'Ernst & Young',
      scheduledDate: '2024-01-10',
      completionDate: '2024-01-12',
      findings: 3,
      criticalFindings: 0,
      score: 94,
      reportUrl: '/reports/gdpr-audit-2024.pdf'
    },
    {
      id: 'audit-2',
      frameworkId: 'pci-dss',
      type: 'external',
      status: 'in-progress',
      auditor: 'Deloitte',
      scheduledDate: '2024-01-15',
      findings: 5,
      criticalFindings: 2
    },
    {
      id: 'audit-3',
      frameworkId: 'iso27001',
      type: 'certification',
      status: 'scheduled',
      auditor: 'BSI Group',
      scheduledDate: '2024-02-01',
      findings: 0,
      criticalFindings: 0
    }
  ];

  // Mock violations data
  const violations: Violation[] = [
    {
      id: 'violation-1',
      frameworkId: 'pci-dss',
      title: 'Weak password policy implementation',
      description: 'Current password policy does not meet PCI DSS requirements for complexity',
      severity: 'high',
      category: 'security',
      status: 'in-remediation',
      assignedTo: 'Security Team',
      discoveredDate: '2024-01-12',
      dueDate: '2024-02-12',
      remediationPlan: 'Update password policy and implement stronger requirements'
    },
    {
      id: 'violation-2',
      frameworkId: 'gdpr',
      title: 'Data retention period exceeded',
      description: 'Personal data retained beyond the specified retention period',
      severity: 'medium',
      category: 'data-protection',
      status: 'resolved',
      assignedTo: 'Data Protection Officer',
      discoveredDate: '2024-01-08',
      dueDate: '2024-01-22'
    },
    {
      id: 'violation-3',
      frameworkId: 'hipaa',
      title: 'Insufficient access logging',
      description: 'Access to PHI not properly logged and monitored',
      severity: 'critical',
      category: 'security',
      status: 'open',
      assignedTo: 'Compliance Team',
      discoveredDate: '2024-01-14',
      dueDate: '2024-01-28'
    }
  ];

  // Mock chart data
  const complianceTrendData = [
    { month: 'Oct', score: 88 },
    { month: 'Nov', score: 90 },
    { month: 'Dec', score: 92 },
    { month: 'Jan', score: 89 }
  ];

  const getFrameworkStatusColor = (status: ComplianceFramework['status']) => {
    const colors = {
      compliant: 'text-purple-600 bg-purple-100',
      'non-compliant': 'text-purple-600 bg-purple-100',
      'in-review': 'text-purple-400 bg-purple-100',
      'not-applicable': 'text-gray-600 bg-gray-100'
    };
    return colors[status];
  };

  const getRiskLevelColor = (riskLevel: ComplianceFramework['riskLevel']) => {
    const colors = {
      low: 'text-purple-600',
      medium: 'text-purple-400',
      high: 'text-purple-400',
      critical: 'text-purple-600'
    };
    return colors[riskLevel];
  };

  const getSeverityColor = (severity: Violation['severity']) => {
    const colors = {
      low: 'bg-purple-100 text-purple-800',
      medium: 'bg-purple-100 text-purple-400',
      high: 'bg-purple-100 text-purple-400',
      critical: 'bg-purple-100 text-purple-800'
    };
    return colors[severity];
  };

  const filteredFrameworks = frameworks.filter(framework =>
    regionFilter === 'all' || framework.region === regionFilter
  );

  const renderFrameworkStatus = () => (
    <div className="space-y-6">
      {/* Compliance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overall Compliance</p>
              <p className="text-2xl font-bold text-purple-600">89.4%</p>
            </div>
            <Shield className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Frameworks</p>
              <p className="text-2xl font-bold text-purple-600">{frameworks.length}</p>
            </div>
            <FileCheck className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Violations</p>
              <p className="text-2xl font-bold text-purple-600">{violations.filter(v => v.status === 'open').length}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Upcoming Audits</p>
              <p className="text-2xl font-bold text-purple-600">{audits.filter(a => a.status === 'scheduled').length}</p>
            </div>
            <Calendar className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Frameworks Grid */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Compliance Frameworks</h3>
          <div className="flex space-x-2">
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1 text-sm"
            >
              <option value="all">All Regions</option>
              <option value="US">United States</option>
              <option value="EU">European Union</option>
              <option value="Global">Global</option>
            </select>
            <button className="px-3 py-1 text-sm bg-purple-600 text-white rounded hover:bg-purple-700">
              Add Framework
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFrameworks.map(framework => (
            <motion.div
              key={framework.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-gray-200 rounded-lg p-4 hover:border-purple-300 hover:shadow-md transition-all cursor-pointer"
              onClick={() => setSelectedFramework(framework)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{framework.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{framework.description}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getFrameworkStatusColor(framework.status)}`}>
                  {framework.status.replace('-', ' ')}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Compliance Score</span>
                  <span className="font-medium">{framework.complianceScore}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      framework.complianceScore >= 90 ? 'bg-purple-500' :
                      framework.complianceScore >= 75 ? 'bg-purple-500' : 'bg-purple-500'
                    }`}
                    style={{ width: `${framework.complianceScore}%` }}
                  />
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Requirements Met</span>
                  <span className="font-medium">{framework.metRequirements}/{framework.requirements}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Risk Level</span>
                  <span className={`font-medium capitalize ${getRiskLevelColor(framework.riskLevel)}`}>
                    {framework.riskLevel}
                  </span>
                </div>

                <div className="pt-2 border-t border-gray-200 text-xs text-gray-500">
                  <div className="flex justify-between">
                    <span>Last audit: {framework.lastAudit}</span>
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span>{framework.region}</span>
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Framework Details Panel */}
      <AnimatePresence>
        {selectedFramework && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-lg shadow-sm p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Framework Details: {selectedFramework.name}
              </h3>
              <button
                onClick={() => setSelectedFramework(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Compliance Overview</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type</span>
                    <span className="font-medium capitalize">{selectedFramework.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Score</span>
                    <span className="font-medium">{selectedFramework.complianceScore}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Requirements</span>
                    <span className="font-medium">{selectedFramework.metRequirements}/{selectedFramework.requirements}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Risk Level</span>
                    <span className={`font-medium capitalize ${getRiskLevelColor(selectedFramework.riskLevel)}`}>
                      {selectedFramework.riskLevel}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3">Audit Schedule</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Audit</span>
                    <span className="font-medium">{selectedFramework.lastAudit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Next Audit</span>
                    <span className="font-medium">{selectedFramework.nextAudit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Region</span>
                    <span className="font-medium">{selectedFramework.region}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3">Actions</h4>
                <div className="space-y-2">
                  <button className="w-full bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">
                    View Requirements
                  </button>
                  <button className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-50">
                    Schedule Audit
                  </button>
                  <button className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-50">
                    Generate Report
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const renderAuditTimeline = () => (
    <div className="space-y-6">
      {/* Audit Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Scheduled</p>
              <p className="text-2xl font-bold text-purple-600">{audits.filter(a => a.status === 'scheduled').length}</p>
            </div>
            <Calendar className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-purple-400">{audits.filter(a => a.status === 'in-progress').length}</p>
            </div>
            <Activity className="w-8 h-8 text-purple-400" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-purple-600">{audits.filter(a => a.status === 'completed').length}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Failed</p>
              <p className="text-2xl font-bold text-purple-600">{audits.filter(a => a.status === 'failed').length}</p>
            </div>
            <XCircle className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Audit Timeline */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Audit Timeline</h3>

        <div className="space-y-4">
          {audits.map(audit => {
            const framework = frameworks.find(f => f.id === audit.frameworkId);
            return (
              <div key={audit.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="font-medium text-gray-900">{framework?.name} Audit</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        audit.status === 'completed' ? 'bg-purple-100 text-purple-800' :
                        audit.status === 'in-progress' ? 'bg-purple-100 text-purple-400' :
                        audit.status === 'scheduled' ? 'bg-purple-100 text-purple-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {audit.status.replace('-', ' ')}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700 capitalize`}>
                        {audit.type}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>Auditor: {audit.auditor}</span>
                      <span>Scheduled: {audit.scheduledDate}</span>
                      {audit.completionDate && <span>Completed: {audit.completionDate}</span>}
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {audit.score && (
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900">{audit.score}%</div>
                      <div className="text-xs text-gray-500">Score</div>
                    </div>
                  )}
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900">{audit.findings}</div>
                    <div className="text-xs text-gray-500">Total Findings</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-purple-600">{audit.criticalFindings}</div>
                    <div className="text-xs text-gray-500">Critical</div>
                  </div>
                  <div className="text-center">
                    {audit.reportUrl ? (
                      <button className="text-sm text-purple-600 hover:text-purple-800 flex items-center space-x-1">
                        <FileText className="w-4 h-4" />
                        <span>View Report</span>
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400">Report pending</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderViolationTracker = () => (
    <div className="space-y-6">
      {/* Violation Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open</p>
              <p className="text-2xl font-bold text-purple-600">{violations.filter(v => v.status === 'open').length}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Remediation</p>
              <p className="text-2xl font-bold text-purple-400">{violations.filter(v => v.status === 'in-remediation').length}</p>
            </div>
            <Clock className="w-8 h-8 text-purple-400" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Resolved</p>
              <p className="text-2xl font-bold text-purple-600">{violations.filter(v => v.status === 'resolved').length}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Critical</p>
              <p className="text-2xl font-bold text-purple-600">{violations.filter(v => v.severity === 'critical').length}</p>
            </div>
            <XCircle className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Violations List */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Active Violations</h3>
          <button className="px-3 py-1 text-sm bg-purple-600 text-white rounded hover:bg-purple-700">
            New Violation
          </button>
        </div>

        <div className="space-y-4">
          {violations.map(violation => {
            const framework = frameworks.find(f => f.id === violation.frameworkId);
            return (
              <div key={violation.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="font-medium text-gray-900">{violation.title}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(violation.severity)}`}>
                        {violation.severity}
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
                        {framework?.name}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{violation.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>Assigned to {violation.assignedTo}</span>
                      <span>Discovered {violation.discoveredDate}</span>
                      <span>Due {violation.dueDate}</span>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    violation.status === 'resolved' ? 'bg-purple-100 text-purple-800' :
                    violation.status === 'in-remediation' ? 'bg-purple-100 text-purple-400' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {violation.status.replace('-', ' ')}
                  </span>
                </div>

                {violation.remediationPlan && (
                  <div className="mt-3 p-3 bg-purple-50 rounded">
                    <p className="text-sm text-purple-800">
                      <strong>Remediation Plan:</strong> {violation.remediationPlan}
                    </p>
                  </div>
                )}

                <div className="mt-3 flex space-x-2">
                  <button className="text-xs text-purple-600 hover:text-purple-800">Update Status</button>
                  <button className="text-xs text-gray-600 hover:text-gray-800">View Details</button>
                  <button className="text-xs text-gray-600 hover:text-gray-800">Add Note</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderRegulatoryReporting = () => (
    <div className="space-y-6">
      {/* Compliance Trend */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance Score Trend</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={complianceTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis domain={[70, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Regional Compliance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Compliance by Region</h4>
          <div className="space-y-3">
            {[
              { region: 'United States', compliance: 91, frameworks: 3 },
              { region: 'European Union', compliance: 94, frameworks: 2 },
              { region: 'Global', compliance: 87, frameworks: 2 }
            ].map(item => (
              <div key={item.region} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                <div>
                  <h5 className="font-medium text-gray-900">{item.region}</h5>
                  <p className="text-sm text-gray-600">{item.frameworks} frameworks</p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">{item.compliance}%</div>
                  <div className="text-xs text-gray-500">Compliance</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Upcoming Deadlines</h4>
          <div className="space-y-3">
            {[
              { task: 'PCI DSS Re-certification', date: '2024-03-12', priority: 'high' },
              { task: 'HIPAA Risk Assessment', date: '2024-04-05', priority: 'medium' },
              { task: 'GDPR Data Mapping Update', date: '2024-07-10', priority: 'low' }
            ].map(item => (
              <div key={item.task} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                <div>
                  <h5 className="font-medium text-gray-900">{item.task}</h5>
                  <p className="text-sm text-gray-600">{item.date}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  item.priority === 'high' ? 'bg-purple-100 text-purple-800' :
                  item.priority === 'medium' ? 'bg-purple-100 text-purple-400' :
                  'bg-purple-100 text-purple-800'
                }`}>
                  {item.priority}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'framework-status', label: 'Framework Status', icon: Shield },
    { id: 'audit-timeline', label: 'Audit Timeline', icon: Calendar },
    { id: 'violation-tracker', label: 'Violation Tracker', icon: AlertCircle },
    { id: 'regulatory-reporting', label: 'Regulatory Reporting', icon: FileText }
  ];

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <FileCheck className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Compliance Monitoring Hub
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full font-medium">
                  CONSOLIDATED
                </span>
                <span>Regulatory compliance tracking and audit management</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1 text-sm"
            >
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">Last Year</option>
            </select>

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
            {activeTab === 'framework-status' && renderFrameworkStatus()}
            {activeTab === 'audit-timeline' && renderAuditTimeline()}
            {activeTab === 'violation-tracker' && renderViolationTracker()}
            {activeTab === 'regulatory-reporting' && renderRegulatoryReporting()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ConsolidatedComplianceMonitoringHub;