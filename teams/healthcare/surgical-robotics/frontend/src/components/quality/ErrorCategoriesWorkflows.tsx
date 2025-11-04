import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Bug,
  Zap,
  Eye,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  BarChart3,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  User,
  Bot,
  Settings,
  Filter,
  Search,
  ChevronRight,
  PlayCircle,
  PauseCircle,
  RotateCcw
} from 'lucide-react';

interface ErrorCategory {
  id: string;
  name: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  count: number;
  trend: {
    direction: 'up' | 'down' | 'stable';
    change: number;
    period: string;
  };
  examples: string[];
  impactAreas: string[];
  resolutionStrategies: string[];
}

interface QualityWorkflow {
  id: string;
  name: string;
  description: string;
  trigger: string;
  status: 'active' | 'paused' | 'error' | 'completed';
  steps: Array<{
    id: string;
    name: string;
    type: 'automated' | 'manual' | 'review';
    duration: string;
    status: 'completed' | 'running' | 'pending' | 'error';
    owner: string;
  }>;
  metrics: {
    successRate: number;
    avgDuration: string;
    lastRun: string;
    nextRun?: string;
  };
  errorHandling: {
    retryCount: number;
    escalationPath: string[];
    rollbackEnabled: boolean;
  };
}

interface ErrorCategoriesWorkflowsProps {
  errorCategories?: ErrorCategory[];
  workflows?: QualityWorkflow[];
  title?: string;
  subtitle?: string;
  className?: string;
  domain?: string;
  onCategoryClick?: (category: ErrorCategory) => void;
  onWorkflowAction?: (workflowId: string, action: string) => void;
}

const ErrorCategoriesWorkflows: React.FC<ErrorCategoriesWorkflowsProps> = ({
  errorCategories: propErrorCategories,
  workflows: propWorkflows,
  title = "Error Categories & Quality Workflows",
  subtitle = "Error classification, workflow automation, and quality process management",
  className = "",
  domain = "security-video",
  onCategoryClick,
  onWorkflowAction
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Default error categories for security video domain
  const defaultErrorCategories: ErrorCategory[] = [
    {
      id: 'detection_errors',
      name: 'Detection Errors',
      description: 'False positives, false negatives, and misclassification in object/face detection',
      severity: 'high',
      count: 23,
      trend: { direction: 'down', change: -12.5, period: 'last 7 days' },
      examples: [
        'Face detection failed in low-light conditions',
        'False positive: shadow detected as person',
        'Multiple faces merged into single detection',
        'Person partially occluded not detected'
      ],
      impactAreas: ['Accuracy', 'User Trust', 'Compliance'],
      resolutionStrategies: [
        'Retrain model with diverse lighting conditions',
        'Implement shadow detection filtering',
        'Improve face separation algorithms',
        'Add occlusion handling logic'
      ]
    },
    {
      id: 'tracking_errors',
      name: 'Tracking Errors',
      description: 'Identity switches, track loss, and temporal inconsistencies',
      severity: 'medium',
      count: 45,
      trend: { direction: 'up', change: 8.3, period: 'last 7 days' },
      examples: [
        'Person identity switched during occlusion',
        'Track lost during camera movement',
        'Multiple tracks assigned to same person',
        'Track persists after person exits frame'
      ],
      impactAreas: ['Temporal Consistency', 'Behavioral Analysis', 'System Performance'],
      resolutionStrategies: [
        'Implement robust re-identification features',
        'Add motion compensation for camera movement',
        'Improve track merging logic',
        'Implement exit zone detection'
      ]
    },
    {
      id: 'privacy_violations',
      name: 'Privacy Violations',
      description: 'Failures in data anonymization and privacy protection mechanisms',
      severity: 'critical',
      count: 7,
      trend: { direction: 'stable', change: 0, period: 'last 7 days' },
      examples: [
        'Face blurring failed to activate',
        'PII visible in processed frames',
        'Unauthorized data retention detected',
        'Privacy zone bypass occurred'
      ],
      impactAreas: ['Legal Compliance', 'Data Protection', 'User Privacy'],
      resolutionStrategies: [
        'Mandatory privacy filter validation',
        'Implement PII detection checkpoints',
        'Automated retention policy enforcement',
        'Strengthen privacy zone detection'
      ]
    },
    {
      id: 'system_performance',
      name: 'System Performance',
      description: 'Latency issues, resource constraints, and processing bottlenecks',
      severity: 'medium',
      count: 31,
      trend: { direction: 'down', change: -5.2, period: 'last 7 days' },
      examples: [
        'Processing latency exceeded 100ms threshold',
        'GPU memory utilization reached 95%',
        'Frame dropping during peak load',
        'Queue backup in processing pipeline'
      ],
      impactAreas: ['Real-time Performance', 'Resource Efficiency', 'Scalability'],
      resolutionStrategies: [
        'Optimize model inference speed',
        'Implement dynamic resource allocation',
        'Add frame priority queuing',
        'Scale processing pipeline horizontally'
      ]
    },
    {
      id: 'data_quality',
      name: 'Data Quality Issues',
      description: 'Poor input quality, corrupted data, and preprocessing failures',
      severity: 'low',
      count: 18,
      trend: { direction: 'stable', change: 1.1, period: 'last 7 days' },
      examples: [
        'Low resolution input frames',
        'Corrupted video stream detected',
        'Preprocessing normalization failed',
        'Frame timestamp inconsistencies'
      ],
      impactAreas: ['Input Quality', 'Data Integrity', 'Processing Reliability'],
      resolutionStrategies: [
        'Implement input quality validation',
        'Add stream corruption detection',
        'Robust preprocessing error handling',
        'Timestamp validation and correction'
      ]
    }
  ];

  // Default quality workflows
  const defaultWorkflows: QualityWorkflow[] = [
    {
      id: 'detection_quality_check',
      name: 'Detection Quality Validation',
      description: 'Automated quality assessment for face and object detection results',
      trigger: 'Every detection batch completion',
      status: 'active',
      steps: [
        { id: 'confidence_check', name: 'Confidence Threshold Validation', type: 'automated', duration: '2s', status: 'completed', owner: 'QA-Agent-v3' },
        { id: 'geometry_validation', name: 'Bounding Box Geometry Check', type: 'automated', duration: '1s', status: 'completed', owner: 'QA-Agent-v3' },
        { id: 'consistency_check', name: 'Temporal Consistency Analysis', type: 'automated', duration: '5s', status: 'running', owner: 'QA-Agent-v3' },
        { id: 'human_review', name: 'Expert Review (if flagged)', type: 'manual', duration: '10m', status: 'pending', owner: 'Mike Rodriguez' }
      ],
      metrics: {
        successRate: 94.2,
        avgDuration: '8.5s',
        lastRun: '2 minutes ago',
        nextRun: 'Continuous'
      },
      errorHandling: {
        retryCount: 3,
        escalationPath: ['Team Lead', 'Quality Manager', 'Technical Director'],
        rollbackEnabled: true
      }
    },
    {
      id: 'privacy_compliance_check',
      name: 'Privacy Compliance Verification',
      description: 'Ensures all privacy protection measures are properly applied',
      trigger: 'Before data storage/transmission',
      status: 'active',
      steps: [
        { id: 'pii_detection', name: 'PII Detection Scan', type: 'automated', duration: '3s', status: 'completed', owner: 'Privacy-Agent-v2' },
        { id: 'anonymization_verify', name: 'Anonymization Verification', type: 'automated', duration: '2s', status: 'completed', owner: 'Privacy-Agent-v2' },
        { id: 'compliance_check', name: 'Regulatory Compliance Check', type: 'automated', duration: '1s', status: 'completed', owner: 'Compliance-Agent' },
        { id: 'legal_review', name: 'Legal Expert Review', type: 'review', duration: '30m', status: 'pending', owner: 'Dr. Sarah Kim' }
      ],
      metrics: {
        successRate: 98.7,
        avgDuration: '6.2s',
        lastRun: '30 seconds ago',
        nextRun: 'On demand'
      },
      errorHandling: {
        retryCount: 1,
        escalationPath: ['Privacy Officer', 'Legal Team', 'Chief Compliance Officer'],
        rollbackEnabled: false
      }
    },
    {
      id: 'performance_monitoring',
      name: 'System Performance Monitoring',
      description: 'Continuous monitoring of system performance metrics and thresholds',
      trigger: 'Every 30 seconds',
      status: 'active',
      steps: [
        { id: 'latency_check', name: 'Processing Latency Check', type: 'automated', duration: '1s', status: 'completed', owner: 'Monitor-Agent' },
        { id: 'resource_check', name: 'Resource Utilization Check', type: 'automated', duration: '1s', status: 'completed', owner: 'Monitor-Agent' },
        { id: 'throughput_analysis', name: 'Throughput Analysis', type: 'automated', duration: '2s', status: 'completed', owner: 'Monitor-Agent' },
        { id: 'alert_generation', name: 'Alert Generation (if needed)', type: 'automated', duration: '1s', status: 'pending', owner: 'Alert-System' }
      ],
      metrics: {
        successRate: 99.1,
        avgDuration: '5.1s',
        lastRun: '15 seconds ago',
        nextRun: 'In 15 seconds'
      },
      errorHandling: {
        retryCount: 5,
        escalationPath: ['System Admin', 'DevOps Team', 'Engineering Manager'],
        rollbackEnabled: false
      }
    },
    {
      id: 'error_recovery',
      name: 'Automated Error Recovery',
      description: 'Handles and attempts to recover from detected errors automatically',
      trigger: 'Error detection',
      status: 'active',
      steps: [
        { id: 'error_classification', name: 'Error Classification', type: 'automated', duration: '2s', status: 'completed', owner: 'Error-Handler' },
        { id: 'impact_assessment', name: 'Impact Assessment', type: 'automated', duration: '3s', status: 'completed', owner: 'Error-Handler' },
        { id: 'recovery_attempt', name: 'Recovery Attempt', type: 'automated', duration: '10s', status: 'error', owner: 'Error-Handler' },
        { id: 'escalation', name: 'Human Escalation', type: 'manual', duration: '5m', status: 'running', owner: 'Mike Rodriguez' }
      ],
      metrics: {
        successRate: 76.3,
        avgDuration: '2.5m',
        lastRun: '5 minutes ago',
        nextRun: 'On error'
      },
      errorHandling: {
        retryCount: 2,
        escalationPath: ['Senior Engineer', 'Team Lead', 'CTO'],
        rollbackEnabled: true
      }
    }
  ];

  const errorCategories = propErrorCategories || defaultErrorCategories;
  const workflows = propWorkflows || defaultWorkflows;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'running': return 'text-blue-600 bg-blue-100';
      case 'completed': return 'text-purple-600 bg-purple-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'paused': return 'text-gray-600 bg-gray-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <PlayCircle className="w-4 h-4" />;
      case 'running': return <RefreshCw className="w-4 h-4 animate-spin" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'paused': return <PauseCircle className="w-4 h-4" />;
      case 'error': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'up': return <TrendingUp className="w-4 h-4 text-red-600" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-green-600" />;
      default: return <BarChart3 className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'automated': return <Bot className="w-4 h-4 text-blue-600" />;
      case 'manual': return <User className="w-4 h-4 text-purple-600" />;
      case 'review': return <Eye className="w-4 h-4 text-green-600" />;
      default: return <Settings className="w-4 h-4 text-gray-600" />;
    }
  };

  const filteredCategories = errorCategories.filter(category =>
    filterSeverity === 'all' || category.severity === filterSeverity
  );

  const filteredWorkflows = workflows.filter(workflow =>
    filterStatus === 'all' || workflow.status === filterStatus
  );

  const totalErrors = errorCategories.reduce((sum, cat) => sum + cat.count, 0);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Bug className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                <p className="text-sm text-gray-600">{subtitle}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-red-600">{totalErrors}</div>
              <div className="text-sm text-gray-600">Total Errors</div>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="p-6 bg-gradient-to-br from-purple-50 to-white">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {['critical', 'high', 'medium', 'low'].map(severity => {
              const count = errorCategories.filter(cat => cat.severity === severity).reduce((sum, cat) => sum + cat.count, 0);
              return (
                <div key={severity} className="text-center">
                  <div className={`text-xl font-bold ${severity === 'critical' ? 'text-red-600' :
                    severity === 'high' ? 'text-orange-600' :
                    severity === 'medium' ? 'text-yellow-600' : 'text-green-600'}`}>
                    {count}
                  </div>
                  <div className="text-xs text-gray-600 mb-1">{severity.charAt(0).toUpperCase() + severity.slice(1)}</div>
                  <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(severity)}`}>
                    {severity}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Error Categories */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-purple-600" />
                <h3 className="text-lg font-semibold text-gray-900">Error Categories</h3>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={filterSeverity}
                  onChange={(e) => setFilterSeverity(e.target.value)}
                  className="text-sm border border-gray-300 rounded px-2 py-1"
                >
                  <option value="all">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-4">
              {filteredCategories.map((category) => (
                <motion.div
                  key={category.id}
                  className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-all duration-200"
                  layout
                >
                  <div
                    className="p-4 cursor-pointer"
                    onClick={() => {
                      setSelectedCategory(selectedCategory === category.id ? null : category.id);
                      if (onCategoryClick) onCategoryClick(category);
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-base font-semibold text-gray-900">{category.name}</h4>
                          {getTrendIcon(category.trend.direction)}
                          <span className="text-sm text-gray-600">
                            {category.trend.change > 0 ? '+' : ''}{category.trend.change}% {category.trend.period}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{category.description}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span>Impact: {category.impactAreas.join(', ')}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-xl font-bold text-gray-900">{category.count}</div>
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(category.severity)}`}>
                            {category.severity}
                          </div>
                        </div>
                        <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${selectedCategory === category.id ? 'rotate-90' : ''}`} />
                      </div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {selectedCategory === category.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="border-t border-gray-200 bg-gray-50 p-4"
                      >
                        <div className="space-y-4">
                          <div>
                            <h5 className="text-sm font-semibold text-gray-900 mb-2">Recent Examples</h5>
                            <div className="space-y-1">
                              {category.examples.map((example, idx) => (
                                <div key={idx} className="flex items-start gap-2">
                                  <XCircle className="w-3 h-3 text-red-600 mt-0.5 flex-shrink-0" />
                                  <span className="text-xs text-gray-600">{example}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h5 className="text-sm font-semibold text-gray-900 mb-2">Resolution Strategies</h5>
                            <div className="space-y-1">
                              {category.resolutionStrategies.map((strategy, idx) => (
                                <div key={idx} className="flex items-start gap-2">
                                  <CheckCircle className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                                  <span className="text-xs text-gray-600">{strategy}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Quality Workflows */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <RefreshCw className="w-5 h-5 text-purple-600" />
                <h3 className="text-lg font-semibold text-gray-900">Quality Workflows</h3>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="text-sm border border-gray-300 rounded px-2 py-1"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="error">Error</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-4">
              {filteredWorkflows.map((workflow) => (
                <motion.div
                  key={workflow.id}
                  className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-all duration-200"
                  layout
                >
                  <div
                    className="p-4 cursor-pointer"
                    onClick={() => setSelectedWorkflow(selectedWorkflow === workflow.id ? null : workflow.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-base font-semibold text-gray-900">{workflow.name}</h4>
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(workflow.status)}`}>
                            {getStatusIcon(workflow.status)}
                            {workflow.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{workflow.description}</p>
                        <div className="text-xs text-gray-500">
                          Trigger: {workflow.trigger} | Success Rate: {workflow.metrics.successRate}%
                        </div>
                      </div>
                      <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${selectedWorkflow === workflow.id ? 'rotate-90' : ''}`} />
                    </div>
                  </div>

                  <AnimatePresence>
                    {selectedWorkflow === workflow.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="border-t border-gray-200 bg-gray-50 p-4"
                      >
                        <div className="space-y-4">
                          {/* Workflow Steps */}
                          <div>
                            <h5 className="text-sm font-semibold text-gray-900 mb-3">Workflow Steps</h5>
                            <div className="space-y-2">
                              {workflow.steps.map((step, idx) => (
                                <div key={step.id} className="flex items-center gap-3 p-2 bg-white rounded border border-gray-200">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-gray-500">{idx + 1}</span>
                                    {getStepIcon(step.type)}
                                  </div>
                                  <div className="flex-1">
                                    <div className="text-sm font-medium text-gray-900">{step.name}</div>
                                    <div className="text-xs text-gray-600">{step.owner} • {step.duration}</div>
                                  </div>
                                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(step.status)}`}>
                                    {getStatusIcon(step.status)}
                                    {step.status}
                                  </span>
                                  {idx < workflow.steps.length - 1 && (
                                    <ArrowRight className="w-4 h-4 text-gray-400" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Metrics and Error Handling */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h5 className="text-sm font-semibold text-gray-900 mb-2">Performance Metrics</h5>
                              <div className="bg-white rounded border border-gray-200 p-3 space-y-2 text-xs">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Success Rate:</span>
                                  <span className="font-medium">{workflow.metrics.successRate}%</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Avg Duration:</span>
                                  <span className="font-medium">{workflow.metrics.avgDuration}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Last Run:</span>
                                  <span className="font-medium">{workflow.metrics.lastRun}</span>
                                </div>
                                {workflow.metrics.nextRun && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Next Run:</span>
                                    <span className="font-medium">{workflow.metrics.nextRun}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div>
                              <h5 className="text-sm font-semibold text-gray-900 mb-2">Error Handling</h5>
                              <div className="bg-white rounded border border-gray-200 p-3 space-y-2 text-xs">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Retry Count:</span>
                                  <span className="font-medium">{workflow.errorHandling.retryCount}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Rollback:</span>
                                  <span className="font-medium">{workflow.errorHandling.rollbackEnabled ? 'Enabled' : 'Disabled'}</span>
                                </div>
                                <div>
                                  <span className="text-gray-600">Escalation Path:</span>
                                  <div className="mt-1 space-y-1">
                                    {workflow.errorHandling.escalationPath.map((level, idx) => (
                                      <div key={idx} className="flex items-center gap-1">
                                        <span className="w-4 text-center">{idx + 1}.</span>
                                        <span className="font-medium">{level}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                            <button
                              onClick={() => onWorkflowAction && onWorkflowAction(workflow.id, 'pause')}
                              className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                            >
                              <PauseCircle className="w-3 h-3 mr-1 inline" />
                              Pause
                            </button>
                            <button
                              onClick={() => onWorkflowAction && onWorkflowAction(workflow.id, 'restart')}
                              className="px-3 py-1 text-xs font-medium text-blue-700 bg-blue-100 hover:bg-blue-200 rounded transition-colors"
                            >
                              <RotateCcw className="w-3 h-3 mr-1 inline" />
                              Restart
                            </button>
                            <button
                              onClick={() => onWorkflowAction && onWorkflowAction(workflow.id, 'logs')}
                              className="px-3 py-1 text-xs font-medium text-purple-700 bg-purple-100 hover:bg-purple-200 rounded transition-colors"
                            >
                              <Search className="w-3 h-3 mr-1 inline" />
                              View Logs
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorCategoriesWorkflows;