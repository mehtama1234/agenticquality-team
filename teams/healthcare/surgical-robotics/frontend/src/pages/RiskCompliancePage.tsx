import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SecurityVideoQualityRiskRegister } from '../components/risk/SecurityVideoQualityRiskRegister';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Users,
  Lock,
  Database,
  Eye,
  Settings,
  TrendingUp,
  TrendingDown,
  Activity,
  Info,
  ChevronRight
} from 'lucide-react';

interface ComplianceMetric {
  key: string;
  title: string;
  description: string;
  status: 'compliant' | 'warning' | 'non-compliant';
  score: number;
  lastAudit: string;
  nextAudit: string;
  regulations: string[];
  details: {
    requirements: string[];
    currentState: string;
    gaps: string[];
    actions: string[];
  };
}

interface SecurityControl {
  id: string;
  name: string;
  category: 'data_protection' | 'access_control' | 'monitoring' | 'incident_response';
  status: 'implemented' | 'partial' | 'planned' | 'not_implemented';
  effectiveness: number;
  lastReview: string;
  owner: string;
  description: string;
  risksMitigated: string[];
}

const RiskCompliancePage: React.FC = () => {
  const [selectedCompliance, setSelectedCompliance] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const complianceMetrics: ComplianceMetric[] = [
    {
      key: 'gdpr_compliance',
      title: 'GDPR Compliance',
      description: 'General Data Protection Regulation compliance for video data processing',
      status: 'compliant',
      score: 94,
      lastAudit: '2024-09-15',
      nextAudit: '2024-12-15',
      regulations: ['GDPR Article 6', 'GDPR Article 9', 'GDPR Article 25'],
      details: {
        requirements: [
          'Lawful basis for processing biometric data',
          'Data minimization principles',
          'Privacy by design implementation',
          'Data subject rights procedures'
        ],
        currentState: 'Full compliance with documented procedures and technical safeguards',
        gaps: [
          'Automated data deletion could be improved',
          'User consent management needs enhancement'
        ],
        actions: [
          'Implement automated retention policy enforcement',
          'Upgrade consent management interface',
          'Conduct quarterly privacy impact assessments'
        ]
      }
    },
    {
      key: 'ccpa_compliance',
      title: 'CCPA Compliance',
      description: 'California Consumer Privacy Act compliance for personal information',
      status: 'compliant',
      score: 91,
      lastAudit: '2024-08-20',
      nextAudit: '2025-02-20',
      regulations: ['CCPA Section 1798.100', 'CCPA Section 1798.110'],
      details: {
        requirements: [
          'Right to know data collection practices',
          'Right to delete personal information',
          'Right to opt-out of sale',
          'Non-discrimination provisions'
        ],
        currentState: 'Compliant with consumer rights procedures in place',
        gaps: [
          'Response time optimization needed'
        ],
        actions: [
          'Streamline data subject request processing',
          'Enhance privacy notice clarity'
        ]
      }
    },
    {
      key: 'biometric_laws',
      title: 'Biometric Privacy Laws',
      description: 'State-specific biometric data protection requirements',
      status: 'warning',
      score: 78,
      lastAudit: '2024-09-01',
      nextAudit: '2024-11-01',
      regulations: ['Illinois BIPA', 'Texas CUBI', 'Washington FIPA'],
      details: {
        requirements: [
          'Informed consent for biometric collection',
          'Retention period limitations',
          'Secure storage requirements',
          'Destruction procedures'
        ],
        currentState: 'Partial compliance with some state variations',
        gaps: [
          'Illinois BIPA consent process needs updates',
          'Texas CUBI notification requirements incomplete'
        ],
        actions: [
          'Implement state-specific consent flows',
          'Update data retention policies',
          'Conduct legal review of multi-state compliance'
        ]
      }
    },
    {
      key: 'iso27001',
      title: 'ISO 27001 Security',
      description: 'Information security management system standards',
      status: 'compliant',
      score: 96,
      lastAudit: '2024-07-10',
      nextAudit: '2025-01-10',
      regulations: ['ISO 27001:2013', 'ISO 27002:2022'],
      details: {
        requirements: [
          'Information security policy',
          'Risk assessment procedures',
          'Security controls implementation',
          'Continuous monitoring'
        ],
        currentState: 'Certified with comprehensive security controls',
        gaps: [
          'Supply chain security assessments pending'
        ],
        actions: [
          'Complete vendor security assessments',
          'Update incident response procedures',
          'Enhance security awareness training'
        ]
      }
    }
  ];

  const securityControls: SecurityControl[] = [
    {
      id: 'SC-001',
      name: 'Video Data Encryption',
      category: 'data_protection',
      status: 'implemented',
      effectiveness: 98,
      lastReview: '2024-09-20',
      owner: 'Security Team',
      description: 'End-to-end encryption of video streams and stored footage',
      risksMitigated: ['Data Breach Risk', 'Unauthorized Access Risk']
    },
    {
      id: 'SC-002',
      name: 'Access Control Matrix',
      category: 'access_control',
      status: 'implemented',
      effectiveness: 95,
      lastReview: '2024-09-15',
      owner: 'IT Security',
      description: 'Role-based access control with multi-factor authentication',
      risksMitigated: ['Insider Threat Risk', 'Unauthorized Access Risk']
    },
    {
      id: 'SC-003',
      name: 'Real-time Monitoring',
      category: 'monitoring',
      status: 'implemented',
      effectiveness: 92,
      lastReview: '2024-09-25',
      owner: 'SOC Team',
      description: 'Continuous monitoring of system access and data processing',
      risksMitigated: ['System Performance Risk', 'Data Quality Risk']
    },
    {
      id: 'SC-004',
      name: 'Incident Response Plan',
      category: 'incident_response',
      status: 'partial',
      effectiveness: 85,
      lastReview: '2024-08-30',
      owner: 'Security Team',
      description: 'Documented procedures for security incident handling',
      risksMitigated: ['Security Incident Risk', 'Compliance Violation Risk']
    },
    {
      id: 'SC-005',
      name: 'Data Anonymization',
      category: 'data_protection',
      status: 'implemented',
      effectiveness: 89,
      lastReview: '2024-09-10',
      owner: 'Privacy Team',
      description: 'Automated face blurring and data anonymization processes',
      risksMitigated: ['Privacy Violation Risk', 'Regulatory Risk']
    },
    {
      id: 'SC-006',
      name: 'Audit Trail System',
      category: 'monitoring',
      status: 'implemented',
      effectiveness: 94,
      lastReview: '2024-09-18',
      owner: 'Compliance Team',
      description: 'Comprehensive logging and audit trail for all system activities',
      risksMitigated: ['Compliance Audit Risk', 'Forensic Investigation Risk']
    }
  ];

  const getComplianceStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'non-compliant': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getControlStatusColor = (status: string) => {
    switch (status) {
      case 'implemented': return 'text-green-600 bg-green-100';
      case 'partial': return 'text-yellow-600 bg-yellow-100';
      case 'planned': return 'text-blue-600 bg-blue-100';
      case 'not_implemented': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'data_protection': return <Lock className="w-5 h-5 text-purple-600" />;
      case 'access_control': return <Users className="w-5 h-5 text-purple-600" />;
      case 'monitoring': return <Eye className="w-5 h-5 text-purple-600" />;
      case 'incident_response': return <AlertTriangle className="w-5 h-5 text-purple-600" />;
      default: return <Settings className="w-5 h-5 text-purple-600" />;
    }
  };

  const filteredControls = selectedCategory === 'all'
    ? securityControls
    : securityControls.filter(control => control.category === selectedCategory);

  const overallComplianceScore = complianceMetrics.reduce((sum, metric) => sum + metric.score, 0) / complianceMetrics.length;

  return (
    <div className="p-6 space-y-8">
      {/* Page Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
          <Shield className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Risk & Compliance Center</h1>
          <p className="text-gray-600">Security risk management, regulatory compliance, and governance oversight</p>
        </div>
      </div>

      {/* Overall Compliance Score */}
      <div className="bg-gradient-to-br from-purple-50 to-white border border-purple-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">Overall Compliance Status</h2>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-purple-600">{overallComplianceScore.toFixed(1)}%</div>
            <div className="text-sm text-gray-600">Compliance Score</div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {complianceMetrics.map((metric) => (
            <div key={metric.key} className="text-center">
              <div className="text-lg font-semibold text-gray-900">{metric.score}%</div>
              <div className="text-xs text-gray-600">{metric.title}</div>
              <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getComplianceStatusColor(metric.status)}`}>
                {metric.status.replace('_', ' ')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Project Compliance Issues */}
      <ProjectComplianceIssues />

      {/* Security Video Quality Risk Register */}
      <SecurityVideoQualityRiskRegister />

      {/* Regulatory Compliance Details */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-purple-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">Regulatory Compliance Status</h2>
              <p className="text-sm text-gray-600">Detailed compliance tracking across key regulations and standards</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {complianceMetrics.map((metric) => (
              <motion.div
                key={metric.key}
                className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
                layout
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{metric.title}</h3>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{metric.description}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>Last Audit: {metric.lastAudit}</span>
                        <span>Next: {metric.nextAudit}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-purple-600">{metric.score}%</div>
                      <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getComplianceStatusColor(metric.status)}`}>
                        {metric.status.replace('_', ' ')}
                      </div>
                    </div>
                  </div>

                  {/* Regulations Coverage */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-gray-600">Regulations:</span>
                      {metric.regulations.map((reg) => (
                        <span key={reg} className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                          {reg}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={() => setSelectedCompliance(selectedCompliance === metric.key ? null : metric.key)}
                      className="flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-700"
                    >
                      <ChevronRight className={`w-4 h-4 transition-transform ${selectedCompliance === metric.key ? 'rotate-90' : ''}`} />
                      View Compliance Details
                    </button>

                    {selectedCompliance === metric.key && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-4 bg-gray-50 rounded-lg p-4"
                      >
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Requirements</h4>
                          <ul className="text-xs text-gray-600 space-y-1">
                            {metric.details.requirements.map((req, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="w-1 h-1 bg-purple-600 rounded-full mt-2 flex-shrink-0"></span>
                                {req}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Current State</h4>
                          <p className="text-xs text-gray-600">{metric.details.currentState}</p>
                        </div>

                        {metric.details.gaps.length > 0 && (
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-2">Identified Gaps</h4>
                            <ul className="text-xs text-gray-600 space-y-1">
                              {metric.details.gaps.map((gap, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <AlertTriangle className="w-3 h-3 text-yellow-600 mt-0.5 flex-shrink-0" />
                                  {gap}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Planned Actions</h4>
                          <ul className="text-xs text-gray-600 space-y-1">
                            {metric.details.actions.map((action, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="w-1 h-1 bg-green-600 rounded-full mt-2 flex-shrink-0"></span>
                                {action}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Security Controls */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Settings className="w-6 h-6 text-purple-600" />
              <div>
                <h2 className="text-xl font-bold text-gray-900">Security Controls</h2>
                <p className="text-sm text-gray-600">Implementation status and effectiveness of security measures</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-purple-100 text-purple-700'
                    : 'text-gray-600 hover:text-purple-600'
                }`}
              >
                All ({securityControls.length})
              </button>
              {['data_protection', 'access_control', 'monitoring', 'incident_response'].map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    selectedCategory === category
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:text-purple-600'
                  }`}
                >
                  {category.replace('_', ' ')} ({securityControls.filter(c => c.category === category).length})
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredControls.map((control) => (
              <motion.div
                key={control.id}
                className="p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-all duration-200"
                layout
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                      {getCategoryIcon(control.category)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{control.name}</h3>
                      <p className="text-xs text-gray-500">{control.id}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-purple-600">{control.effectiveness}%</div>
                    <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getControlStatusColor(control.status)}`}>
                      {control.status.replace('_', ' ')}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-3">{control.description}</p>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Owner:</span>
                    <span className="font-medium">{control.owner}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Last Review:</span>
                    <span className="font-medium">{control.lastReview}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Risks Mitigated:</span>
                    <span className="font-medium">{control.risksMitigated.length}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${control.effectiveness}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Project Compliance Issues Component
const ProjectComplianceIssues: React.FC = () => {
  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);

  // Project compliance issues from the dashboard data
  const projectIssues = [
    {
      id: 'medical_terminology',
      type: 'requirement',
      priority: 'medium',
      title: 'Medical Terminology Validation',
      description: 'Medical terminology validation pending for 5 videos',
      assignedTo: 'Dr. Sarah Kim',
      dueDate: '2024-01-21',
      videosAffected: 5,
      status: 'in_progress',
      details: {
        context: 'Security video analysis requires medical expert validation for healthcare facility footage',
        requirements: [
          'HIPAA compliance for medical facility recordings',
          'Medical terminology accuracy verification',
          'Protected health information identification',
          'Clinical context validation'
        ],
        risks: [
          'Potential HIPAA violations if medical information is misclassified',
          'Regulatory compliance gaps in healthcare environments',
          'Patient privacy risks in video analysis'
        ],
        mitigationActions: [
          'Engage certified medical terminology expert (Dr. Sarah Kim)',
          'Implement medical AI model validation protocols',
          'Review and update privacy protection algorithms',
          'Conduct healthcare compliance audit'
        ]
      }
    },
    {
      id: 'project_deadline',
      type: 'deadline',
      priority: 'high',
      title: 'Project Deadline Risk',
      description: 'Project approaching deadline with 7 videos remaining',
      assignedTo: 'Mike Rodriguez',
      dueDate: '2024-01-19',
      videosAffected: 7,
      status: 'in_progress',
      details: {
        context: 'Critical project deadline approaching with significant video processing backlog',
        requirements: [
          'Complete processing of remaining 7 videos',
          'Quality validation for all processed content',
          'Final delivery to client by January 19, 2024',
          'Project closeout documentation'
        ],
        risks: [
          'Contract penalties for late delivery',
          'Quality compromise due to rushed processing',
          'Client relationship impact',
          'Team resource strain and burnout'
        ],
        mitigationActions: [
          'Implement expedited processing pipeline',
          'Allocate additional quality assurance resources',
          'Negotiate deadline extension if needed',
          'Prioritize critical video processing first'
        ]
      }
    }
  ];

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'medium': return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'low': return <Info className="w-5 h-5 text-green-600" />;
      default: return <Info className="w-5 h-5 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in_progress': return 'text-blue-600 bg-blue-100';
      case 'pending': return 'text-gray-600 bg-gray-100';
      case 'overdue': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-purple-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Active Project Issues</h2>
            <p className="text-sm text-gray-600">Critical issues requiring immediate attention and resolution</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="space-y-4">
          {projectIssues.map((issue) => (
            <motion.div
              key={issue.id}
              className="border border-gray-200 rounded-lg overflow-hidden"
              layout
            >
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                      {getPriorityIcon(issue.priority)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-gray-900">{issue.title}</h3>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(issue.priority)}`}>
                          {issue.priority} priority
                        </span>
                        <span className="text-xs text-gray-500">{issue.type}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{issue.description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-600">
                        <span>Assigned to: {issue.assignedTo}</span>
                        <span>Due: {issue.dueDate}</span>
                        <span>{issue.videosAffected} videos affected</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(issue.status)}`}>
                      {issue.status.replace('_', ' ')}
                    </span>
                    <button
                      onClick={() => setSelectedIssue(selectedIssue === issue.id ? null : issue.id)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${selectedIssue === issue.id ? 'rotate-90' : ''}`} />
                    </button>
                  </div>
                </div>

                {selectedIssue === issue.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-gray-200 pt-4 mt-4"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Context</h4>
                          <p className="text-sm text-gray-600">{issue.details.context}</p>
                        </div>

                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Requirements</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {issue.details.requirements.map((req, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="w-1 h-1 bg-purple-600 rounded-full mt-2 flex-shrink-0"></span>
                                {req}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Risk Assessment</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {issue.details.risks.map((risk, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <AlertTriangle className="w-3 h-3 text-red-600 mt-0.5 flex-shrink-0" />
                                {risk}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Mitigation Actions</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {issue.details.mitigationActions.map((action, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                                {action}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RiskCompliancePage;