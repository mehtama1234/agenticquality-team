/**
 * Enhanced Security Quality Analytics Dashboard
 *
 * Adapted from Enhanced VQI Analytics for Security Video Quality Rubrics
 * Comprehensive quality error analysis system for security video analysis
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit,
  Eye,
  FileText,
  Filter,
  Flag,
  Hash,
  Heart,
  Layers,
  Lightbulb,
  MessageSquare,
  PieChart,
  Play,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Star,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  Video,
  Wand2,
  XCircle,
  Zap,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  Minus,
  Award,
  Database,
  GitBranch,
  Code,
  Gauge,
  AlignLeft,
  Type,
  Tag,
  Globe,
  Calendar,
  Timer,
  Info,
  CheckSquare,
  Square,
  Camera,
  Lock,
  UserCheck,
  Cpu,
  Radar
} from 'lucide-react';

// Security-focused Quality Interfaces
interface SecurityQualityMetric {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  changePercent: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  description: string;
  baseline?: number;
}

interface SecurityFieldMetric {
  fieldName: string;
  category: string;
  accuracyRate: number;
  completionRate: number;
  totalAnalyses: number;
  errors: number;
  missings: number;
  isRequired: boolean;
  threatCategories: number;
  complexity: 'low' | 'medium' | 'high';
}

interface SecurityQualityError {
  id: string;
  videoSource: string;
  errorType: string;
  errorCategory: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  timestamp: string;
  analyst: string;
  qaStatus: 'rejected' | 'accepted' | 'pending';
  fieldAffected: string;
  actualValue: string;
  expectedValue: string;
  securityImplications: string;
}

interface SecurityAnalysisQuality {
  originalFinding: string;
  reviews: string[];
  accuracyScore: number;
  completenessScore: number;
  responseTimeScore: number;
  complianceScore: number;
  overallScore: number;
  issues: string[];
  qaRejected: boolean;
  analysisErrors: string[];
}

export const EnhancedSecurityQualityAnalytics: React.FC = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('24hours');
  const [selectedErrorType, setSelectedErrorType] = useState('all');
  const [selectedFieldCategory, setSelectedFieldCategory] = useState('all');
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview', 'critical-fields']);
  const [refreshing, setRefreshing] = useState(false);

  // Security-focused Quality Metrics
  const securityQualityMetrics: SecurityQualityMetric[] = [
    {
      id: 'threat-detection-accuracy',
      name: 'Threat Detection Accuracy',
      value: 94.2,
      target: 98.0,
      unit: '%',
      trend: 'up',
      changePercent: 3.8,
      status: 'good',
      description: 'Accuracy in identifying legitimate security threats',
      baseline: 90.4
    },
    {
      id: 'false-positive-rate',
      name: 'False Positive Rate',
      value: 12.1,
      target: 5.0,
      unit: '%',
      trend: 'down',
      changePercent: -7.9,
      status: 'warning',
      description: 'Rate of incorrectly flagged non-threats',
      baseline: 20.0
    },
    {
      id: 'critical-alert-response',
      name: 'Critical Alert Response Time',
      value: 89.3,
      target: 95.0,
      unit: '%',
      trend: 'stable',
      changePercent: 1.2,
      status: 'warning',
      description: 'Alerts processed within required timeframe',
      baseline: 88.1
    },
    {
      id: 'video-analysis-completeness',
      name: 'Analysis Completeness',
      value: 91.7,
      target: 95.0,
      unit: '%',
      trend: 'up',
      changePercent: 4.3,
      status: 'good',
      description: 'Comprehensive coverage of all video segments',
      baseline: 87.4
    },
    {
      id: 'compliance-validation',
      name: 'Security Compliance',
      value: 78.9,
      target: 90.0,
      unit: '%',
      trend: 'down',
      changePercent: -11.1,
      status: 'critical',
      description: 'Adherence to security protocols and standards',
      baseline: 90.0
    },
    {
      id: 'evidence-quality',
      name: 'Evidence Quality Score',
      value: 85.6,
      target: 92.0,
      unit: '%',
      trend: 'up',
      changePercent: 6.4,
      status: 'good',
      description: 'Quality of captured evidence and documentation',
      baseline: 79.2
    }
  ];

  // Security Error Pattern Statistics
  const securityErrorPatternStats = [
    {
      category: 'Threat Classification Errors',
      count: 8,
      percentage: 25.8,
      severity: 'critical',
      examples: [
        'Aggressive behavior misclassified as normal activity',
        'Weapon detection missed in low-light conditions',
        'Unauthorized access flagged as authorized entry'
      ]
    },
    {
      category: 'Video Quality Issues',
      count: 6,
      percentage: 19.4,
      severity: 'high',
      examples: [
        'Motion blur affecting person identification',
        'Poor lighting causing missed facial recognition',
        'Camera angle obstruction not flagged'
      ]
    },
    {
      category: 'Response Time Violations',
      count: 5,
      percentage: 16.1,
      severity: 'high',
      examples: [
        'Critical alerts processed beyond 2-minute threshold',
        'Emergency situations not prioritized correctly',
        'Automated escalation delays'
      ]
    },
    {
      category: 'Access Control Failures',
      count: 4,
      percentage: 12.9,
      severity: 'critical',
      examples: [
        'Tailgating incidents not detected',
        'Badge verification bypassed incorrectly',
        'Unauthorized zone access missed'
      ]
    },
    {
      category: 'Compliance Documentation',
      count: 4,
      percentage: 12.9,
      severity: 'medium',
      examples: [
        'Incident reports missing required fields',
        'Chain of custody documentation incomplete',
        'Privacy protocol violations not logged'
      ]
    },
    {
      category: 'System Performance',
      count: 4,
      percentage: 12.9,
      severity: 'medium',
      examples: [
        'Processing delays during peak hours',
        'Storage capacity warnings ignored',
        'Network connectivity issues affecting coverage'
      ]
    }
  ];

  // Critical Security Fields Analysis
  const criticalSecurityFields: SecurityFieldMetric[] = [
    {
      fieldName: 'threat_level',
      category: 'Critical',
      accuracyRate: 94.2,
      completionRate: 98.7,
      totalAnalyses: 1247,
      errors: 72,
      missings: 16,
      isRequired: true,
      threatCategories: 8,
      complexity: 'high'
    },
    {
      fieldName: 'person_identification',
      category: 'Critical',
      accuracyRate: 87.9,
      completionRate: 91.3,
      totalAnalyses: 2156,
      errors: 261,
      missings: 187,
      isRequired: true,
      threatCategories: 12,
      complexity: 'high'
    },
    {
      fieldName: 'access_authorization',
      category: 'Critical',
      accuracyRate: 96.1,
      completionRate: 99.2,
      totalAnalyses: 834,
      errors: 33,
      missings: 7,
      isRequired: true,
      threatCategories: 4,
      complexity: 'medium'
    }
  ];

  // Security Context Fields
  const securityContextFields: SecurityFieldMetric[] = [
    {
      fieldName: 'behavioral_analysis',
      category: 'Behavioral',
      accuracyRate: 82.4,
      completionRate: 76.8,
      totalAnalyses: 892,
      errors: 157,
      missings: 207,
      isRequired: false,
      threatCategories: 15,
      complexity: 'high'
    },
    {
      fieldName: 'environmental_context',
      category: 'Environmental',
      accuracyRate: 91.2,
      completionRate: 88.4,
      totalAnalyses: 1456,
      errors: 128,
      missings: 169,
      isRequired: false,
      threatCategories: 8,
      complexity: 'medium'
    },
    {
      fieldName: 'equipment_status',
      category: 'Technical',
      accuracyRate: 95.7,
      completionRate: 94.1,
      totalAnalyses: 673,
      errors: 29,
      missings: 40,
      isRequired: false,
      threatCategories: 6,
      complexity: 'low'
    },
    {
      fieldName: 'compliance_check',
      category: 'Regulatory',
      accuracyRate: 88.3,
      completionRate: 85.2,
      totalAnalyses: 567,
      errors: 66,
      missings: 84,
      isRequired: false,
      threatCategories: 10,
      complexity: 'medium'
    }
  ];

  // Real Security Quality Issues
  const securityQualityIssues: SecurityQualityError[] = [
    {
      id: 'security-error-001',
      videoSource: 'Perimeter Camera East Gate - Sector 7',
      errorType: 'Threat Level Misclassification: HIGH threat marked as LOW',
      errorCategory: 'Threat Classification Error',
      description: 'Person climbing fence classified as LOW threat instead of HIGH. Inadequate assessment of perimeter breach risk.',
      severity: 'critical',
      timestamp: '3 minutes ago',
      analyst: 'SecurityAnalyst_AI_v2.1',
      qaStatus: 'rejected',
      fieldAffected: 'threat_level, response_priority',
      actualValue: 'LOW, routine',
      expectedValue: 'HIGH, immediate_response',
      securityImplications: 'Delayed security response could allow unauthorized facility access'
    },
    {
      id: 'security-error-002',
      videoSource: 'Main Entrance Badge Scanner - Camera 3',
      errorType: 'Person Identification Failure: Face recognition bypass not detected',
      errorCategory: 'Access Control Failure',
      description: 'Individual used badge without proper facial verification. System failed to flag missing biometric confirmation.',
      severity: 'critical',
      timestamp: '8 minutes ago',
      analyst: 'AccessControl_AI_v1.8',
      qaStatus: 'rejected',
      fieldAffected: 'person_identification, access_authorization',
      actualValue: 'verified, authorized',
      expectedValue: 'unverified, requires_manual_check',
      securityImplications: 'Potential security breach through compromised badge usage'
    },
    {
      id: 'security-error-003',
      videoSource: 'Parking Garage Level B2 - Camera Array',
      errorType: 'Behavioral Analysis Miss: Aggressive posturing not flagged',
      errorCategory: 'Threat Classification Error',
      description: 'Clear aggressive behavior between two individuals not detected by behavioral analysis algorithms.',
      severity: 'high',
      timestamp: '15 minutes ago',
      analyst: 'BehaviorAnalysis_AI_v3.0',
      qaStatus: 'rejected',
      fieldAffected: 'behavioral_analysis, threat_level',
      actualValue: 'normal_interaction, LOW',
      expectedValue: 'aggressive_behavior, MEDIUM',
      securityImplications: 'Potential violence escalation without intervention'
    },
    {
      id: 'security-error-004',
      videoSource: 'Loading Dock Camera 12 - South Wing',
      errorType: 'Response Time Violation: Critical alert processed after threshold',
      errorCategory: 'Response Time Violation',
      description: 'Unauthorized vehicle access alert took 4.2 minutes to process, exceeding 2-minute SLA for critical alerts.',
      severity: 'high',
      timestamp: '22 minutes ago',
      analyst: 'AlertProcessing_System_v1.5',
      qaStatus: 'rejected',
      fieldAffected: 'response_time, alert_priority',
      actualValue: '4.2_minutes, normal',
      expectedValue: '< 2_minutes, urgent',
      securityImplications: 'Extended response window increases security risk'
    },
    {
      id: 'security-error-005',
      videoSource: 'Conference Room Alpha - Privacy Zone',
      errorType: 'Compliance Violation: Recording in restricted privacy zone',
      errorCategory: 'Compliance Documentation',
      description: 'System continued recording in privacy zone without proper authorization flags. Compliance protocol breach.',
      severity: 'medium',
      timestamp: '35 minutes ago',
      analyst: 'ComplianceMonitor_v2.3',
      qaStatus: 'rejected',
      fieldAffected: 'compliance_check, privacy_status',
      actualValue: 'recording_active, normal_zone',
      expectedValue: 'recording_disabled, privacy_zone',
      securityImplications: 'Legal liability risk and privacy regulation violations'
    }
  ];

  // Security Analysis Quality Examples
  const securityAnalysisExamples: SecurityAnalysisQuality[] = [
    {
      originalFinding: 'Suspicious individual loitering near emergency exit',
      reviews: [
        'Individual identified as facilities maintenance during scheduled check',
        'Person authorized to be in area per maintenance log verification'
      ],
      accuracyScore: 72,
      completenessScore: 88,
      responseTimeScore: 95,
      complianceScore: 90,
      overallScore: 86,
      issues: ['Initial threat assessment too aggressive', 'Verification process delayed analysis completion'],
      qaRejected: false,
      analysisErrors: ['No significant errors']
    },
    {
      originalFinding: 'Potential weapon detected in bag screening',
      reviews: [
        'Object confirmed as laptop battery pack, not weapon',
        'X-ray analysis algorithm needs recalibration for electronics'
      ],
      accuracyScore: 65,
      completenessScore: 82,
      responseTimeScore: 88,
      complianceScore: 85,
      overallScore: 80,
      issues: ['False positive detection needs algorithm improvement', 'Secondary verification protocols triggered correctly'],
      qaRejected: true,
      analysisErrors: ['Equipment classification error', 'Insufficient contextual analysis']
    },
    {
      originalFinding: 'Unauthorized access attempt at secure server room',
      reviews: [
        'Access confirmed as authorized IT personnel with emergency override',
        'Emergency protocols followed correctly, documentation complete'
      ],
      accuracyScore: 91,
      completenessScore: 94,
      responseTimeScore: 87,
      complianceScore: 96,
      overallScore: 92,
      issues: ['Emergency access procedures properly documented'],
      qaRejected: false,
      analysisErrors: ['No error - emergency override correctly handled']
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'warning': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'high': return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'medium': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'low': return <Info className="w-4 h-4 text-blue-600" />;
      default: return <Info className="w-4 h-4 text-gray-600" />;
    }
  };

  const getQAStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-orange-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getFieldCategoryIcon = (category: string) => {
    switch (category) {
      case 'Critical': return <Flag className="w-4 h-4 text-red-600" />;
      case 'Behavioral': return <Users className="w-4 h-4 text-purple-600" />;
      case 'Environmental': return <Eye className="w-4 h-4 text-blue-600" />;
      case 'Technical': return <Cpu className="w-4 h-4 text-green-600" />;
      case 'Regulatory': return <Shield className="w-4 h-4 text-orange-600" />;
      default: return <Tag className="w-4 h-4 text-gray-600" />;
    }
  };

  const getComplexityIcon = (complexity: string) => {
    switch (complexity) {
      case 'low': return <div className="w-3 h-3 bg-green-500 rounded-full"></div>;
      case 'medium': return <div className="w-3 h-3 bg-orange-500 rounded-full"></div>;
      case 'high': return <div className="w-3 h-3 bg-red-500 rounded-full"></div>;
      default: return <div className="w-3 h-3 bg-gray-500 rounded-full"></div>;
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const securityErrorCategories = ['all', 'Threat Classification Error', 'Access Control Failure', 'Response Time Violation', 'Compliance Documentation', 'System Performance'];
  const securityFieldCategories = ['all', 'Critical', 'Behavioral', 'Environmental', 'Technical', 'Regulatory'];

  const filteredErrors = selectedErrorType === 'all'
    ? securityQualityIssues
    : securityQualityIssues.filter(error => error.errorCategory === selectedErrorType);

  const filteredFields = selectedFieldCategory === 'all'
    ? securityContextFields
    : securityContextFields.filter(field => field.category === selectedFieldCategory);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-red-500 to-purple-600 rounded-xl">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Enhanced Security Quality Analytics</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>Real-time Security Analysis</span>
              <span>•</span>
              <span>3,247 Security Events Analyzed</span>
              <span>•</span>
              <span>12 Critical Security Fields</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="1hour">Last Hour</option>
            <option value="24hours">Last 24 Hours</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
          </select>

          <button
            onClick={() => setRefreshing(true)}
            className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Security Quality Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {securityQualityMetrics.map((metric) => (
          <motion.div
            key={metric.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            className={`bg-white rounded-xl border-l-4 shadow-sm hover:shadow-lg transition-all duration-300 ${
              metric.status === 'critical' ? 'border-red-500' :
              metric.status === 'warning' ? 'border-orange-500' :
              metric.status === 'good' ? 'border-blue-500' : 'border-green-500'
            }`}
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-lg ${getStatusColor(metric.status)}`}>
                  <Shield className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {getTrendIcon(metric.trend)}
                  <span className={`font-medium ${
                    metric.trend === 'up' ? 'text-green-600' :
                    metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {metric.changePercent > 0 ? '+' : ''}{metric.changePercent.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-gray-900 text-sm">{metric.name}</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-gray-900">
                    {metric.value.toFixed(1)}
                  </span>
                  <span className="text-sm text-gray-500">{metric.unit}</span>
                </div>
                <div className="text-xs text-gray-600">
                  Target: {metric.target.toFixed(1)} {metric.unit}
                  {metric.baseline && ` • Baseline: ${metric.baseline.toFixed(1)}`}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      metric.status === 'critical' ? 'bg-red-500' :
                      metric.status === 'warning' ? 'bg-orange-500' :
                      metric.status === 'good' ? 'bg-blue-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Security Error Pattern Analysis */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            <h2 className="text-lg font-semibold text-gray-900">Security Error Pattern Analysis</h2>
            <span className="text-sm text-gray-500">• 31 security incidents categorized</span>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {securityErrorPatternStats.map((pattern, index) => (
              <motion.div
                key={pattern.category}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-4 rounded-lg border-l-4 ${
                  pattern.severity === 'critical' ? 'bg-red-50 border-red-500' :
                  pattern.severity === 'high' ? 'bg-orange-50 border-orange-500' :
                  'bg-yellow-50 border-yellow-500'
                } hover:shadow-sm transition-shadow`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900 text-sm">{pattern.category}</h4>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    pattern.severity === 'critical' ? 'bg-red-100 text-red-700' :
                    pattern.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {pattern.severity}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-gray-900">{pattern.count}</span>
                    <span className="text-sm text-gray-500">{pattern.percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        pattern.severity === 'critical' ? 'bg-red-500' :
                        pattern.severity === 'high' ? 'bg-orange-500' :
                        'bg-yellow-500'
                      }`}
                      style={{ width: `${pattern.percentage}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-600">
                    <div className="font-medium mb-1">Recent Examples:</div>
                    <ul className="space-y-0.5">
                      {pattern.examples.map((example, idx) => (
                        <li key={idx} className="text-xs">• {example}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Critical Security Fields Analysis */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flag className="w-5 h-5 text-red-600" />
              <h2 className="text-lg font-semibold text-gray-900">Critical Security Fields Analysis</h2>
              <span className="text-sm text-gray-500">• 100% accuracy required</span>
            </div>
            <button
              onClick={() => toggleSection('critical-fields')}
              className="text-gray-400 hover:text-gray-600"
            >
              {expandedSections.includes('critical-fields') ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {expandedSections.includes('critical-fields') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-6"
            >
              <div className="space-y-4">
                {criticalSecurityFields.map((field, index) => (
                  <motion.div
                    key={field.fieldName}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {getFieldCategoryIcon(field.category)}
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-gray-900">{field.fieldName}</h4>
                            {getComplexityIcon(field.complexity)}
                            <span className="text-xs text-gray-500 capitalize">
                              {field.complexity} complexity
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">
                            {field.totalAnalyses} analyses • {field.threatCategories} threat categories
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-gray-900">
                          {field.accuracyRate.toFixed(1)}%
                        </div>
                        <div className="text-xs text-gray-500">accuracy</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-3 text-center">
                      <div className="p-2 bg-blue-50 rounded border border-blue-200">
                        <div className="text-sm font-bold text-blue-600">{field.completionRate.toFixed(1)}%</div>
                        <div className="text-xs text-gray-600">Complete</div>
                      </div>
                      <div className="p-2 bg-red-50 rounded border border-red-200">
                        <div className="text-sm font-bold text-red-600">{field.errors}</div>
                        <div className="text-xs text-gray-600">Errors</div>
                      </div>
                      <div className="p-2 bg-orange-50 rounded border border-orange-200">
                        <div className="text-sm font-bold text-orange-600">{field.missings}</div>
                        <div className="text-xs text-gray-600">Missing</div>
                      </div>
                      <div className="p-2 bg-purple-50 rounded border border-purple-200">
                        <div className="text-sm font-bold text-purple-600">{field.threatCategories}</div>
                        <div className="text-xs text-gray-600">Categories</div>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>Accuracy vs Target</span>
                        <span>{field.accuracyRate.toFixed(1)}% / 100%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${
                            field.accuracyRate >= 95 ? 'bg-green-500' :
                            field.accuracyRate >= 85 ? 'bg-orange-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${field.accuracyRate}%` }}
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Security Quality Issues Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                <h2 className="text-lg font-semibold text-gray-900">Security Quality Issues Analysis</h2>
              </div>
              <select
                value={selectedErrorType}
                onChange={(e) => setSelectedErrorType(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                {securityErrorCategories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="p-6 space-y-4">
            {filteredErrors.map((error, index) => (
              <motion.div
                key={error.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 border rounded-lg bg-white hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getSeverityIcon(error.severity)}
                      <h4 className="font-semibold text-gray-900">{error.errorType}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        error.severity === 'critical' ? 'bg-red-100 text-red-700' :
                        error.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                        error.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {error.severity}
                      </span>
                      <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                        {error.errorCategory}
                      </span>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg mb-3">
                      <div className="text-sm font-medium text-gray-700 mb-1">Video Source:</div>
                      <code className="text-sm text-blue-600">{error.videoSource}</code>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{error.description}</p>

                    {/* Security Implications */}
                    <div className="p-3 bg-red-50 rounded-lg mb-3">
                      <div className="text-sm font-medium text-red-800 mb-1">Security Implications:</div>
                      <p className="text-sm text-red-700">{error.securityImplications}</p>
                    </div>

                    {/* Field Error Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="p-2 bg-red-50 rounded border border-red-200">
                        <div className="font-medium text-red-800">Field: {error.fieldAffected}</div>
                        <div className="text-red-700">Actual: {error.actualValue}</div>
                      </div>
                      <div className="p-2 bg-green-50 rounded border border-green-200">
                        <div className="font-medium text-green-800">Expected</div>
                        <div className="text-green-700">{error.expectedValue}</div>
                      </div>
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <div className="flex items-center gap-1 mb-1">
                      {getQAStatusIcon(error.qaStatus)}
                      <span className={`text-xs font-medium ${
                        error.qaStatus === 'accepted' ? 'text-green-600' :
                        error.qaStatus === 'rejected' ? 'text-red-600' : 'text-orange-600'
                      }`}>
                        {error.qaStatus}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">{error.timestamp}</div>
                    <div className="text-xs text-gray-500">{error.analyst}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Security Analysis Quality Examples */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-purple-600" />
              <h2 className="text-lg font-semibold text-gray-900">Analysis Quality Examples</h2>
            </div>
          </div>
          <div className="p-6 space-y-4">
            {securityAnalysisExamples.map((example, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                className="p-4 bg-gray-50 rounded-lg"
              >
                <div className="mb-3">
                  <div className="text-xs font-medium text-gray-600 mb-1">Original Finding:</div>
                  <code className="text-sm text-blue-600 bg-white p-2 rounded border block">
                    "{example.originalFinding}"
                  </code>
                </div>

                <div className="mb-3">
                  <div className="text-xs font-medium text-gray-600 mb-1">Analysis Reviews:</div>
                  <div className="space-y-1">
                    {example.reviews.map((review, idx) => (
                      <code key={idx} className="text-sm text-green-600 bg-white p-2 rounded border block">
                        "{review}"
                      </code>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center mb-3">
                  <div className={`p-2 rounded border ${example.qaRejected ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                    <div className={`text-lg font-bold ${example.qaRejected ? 'text-red-600' : 'text-green-600'}`}>
                      {example.qaRejected ? '❌' : '✅'}
                    </div>
                    <div className="text-xs text-gray-600">QA Status</div>
                  </div>
                  <div className="p-2 bg-white rounded border">
                    <div className="text-lg font-bold text-purple-600">{example.overallScore}%</div>
                    <div className="text-xs text-gray-600">Overall</div>
                  </div>
                </div>

                {example.issues.length > 0 && (
                  <div className="text-xs text-orange-600 bg-orange-50 p-2 rounded border border-orange-200">
                    <div className="font-medium mb-1">Issues Identified:</div>
                    {example.issues.map((issue, idx) => (
                      <div key={idx}>• {issue}</div>
                    ))}
                  </div>
                )}

                {example.qaRejected && (
                  <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-200">
                    <div className="font-medium">QA Rejection Reason:</div>
                    {example.analysisErrors.join(', ')}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedSecurityQualityAnalytics;