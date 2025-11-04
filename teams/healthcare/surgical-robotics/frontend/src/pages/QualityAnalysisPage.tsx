import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidePanel, useSlidePanel } from '../shared';
import { FrameLevelAnnotationAnalysis } from '../components/video/FrameLevelAnnotationAnalysis';
import QualityRubricsDashboard from '../components/quality/QualityRubricsDashboard';
import ErrorCategoriesWorkflows from '../components/quality/ErrorCategoriesWorkflows';
import EscalationIssuesManagement from '../components/quality/EscalationIssuesManagement';
import ErrorPatternIntelligence from '../components/quality/ErrorPatternIntelligence';
import {
  Target,
  Shield,
  CheckCircle,
  AlertTriangle,
  Activity,
  BarChart3,
  Eye,
  Search,
  Bot,
  Users,
  Clock,
  FileText,
  TrendingUp,
  TrendingDown,
  Info,
  ChevronRight,
  ChevronDown
} from 'lucide-react';

interface QualityDimension {
  key: string;
  name: string;
  description: string;
  weight: number;
  score: number;
  threshold: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  agents: string[];
  rubricCriteria: Array<{
    name: string;
    weight: number;
    score: number;
    explanation: string;
  }>;
  trend: {
    direction: 'up' | 'down' | 'stable';
    change: number;
    period: string;
  };
}

interface AgentQualityWork {
  agentId: string;
  agentName: string;
  agentType: 'detection' | 'analysis' | 'validation' | 'aggregation';
  description: string;
  qualityChecks: Array<{
    checkName: string;
    status: 'passed' | 'failed' | 'warning';
    score: number;
    details: string;
    executionTime: number;
  }>;
  performance: {
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
  };
  currentTask: string;
  processingTime: number;
}

const QualityAnalysisPage: React.FC = () => {
  const [selectedDimension, setSelectedDimension] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [showRubricDetails, setShowRubricDetails] = useState<string | null>(null);

  // Slide panel for agent details
  const agentPanel = useSlidePanel();

  // Mock data for comprehensive quality analysis
  const qualityDimensions: QualityDimension[] = [
    {
      key: 'instrument_detection_accuracy',
      name: 'Surgical Instrument Detection',
      description: 'How accurately our AI identifies and tracks surgical instruments during procedures',
      weight: 0.25,
      score: 94.2,
      threshold: 85,
      status: 'excellent',
      agents: ['instrument-detector-v2', 'instrument-tracker-v1', 'instrument-validator'],
      rubricCriteria: [
        {
          name: 'Detection Precision',
          weight: 0.4,
          score: 96.1,
          explanation: 'Percentage of detected instruments that are actually surgical instruments (not false positives)'
        },
        {
          name: 'Detection Recall',
          weight: 0.3,
          score: 92.8,
          explanation: 'Percentage of actual instruments that were successfully detected'
        },
        {
          name: 'Tracking Consistency',
          weight: 0.2,
          score: 93.5,
          explanation: 'How well instruments are tracked across multiple procedure frames'
        },
        {
          name: 'Position Accuracy',
          weight: 0.1,
          score: 94.7,
          explanation: 'Accuracy of instrument position tracking within surgical field'
        }
      ],
      trend: {
        direction: 'up',
        change: 2.3,
        period: 'last 7 days'
      }
    },
    {
      key: 'technique_analysis_quality',
      name: 'Surgical Technique Analysis',
      description: 'How well our AI analyzes surgical techniques and identifies optimal procedural patterns',
      weight: 0.30,
      score: 89.7,
      threshold: 88,
      status: 'good',
      agents: ['technique-analyzer-v3', 'movement-detector', 'procedure-recognition'],
      rubricCriteria: [
        {
          name: 'Technique Classification',
          weight: 0.35,
          score: 91.2,
          explanation: 'Accuracy in categorizing different surgical technique approaches'
        },
        {
          name: 'Anomaly Detection',
          weight: 0.30,
          score: 88.9,
          explanation: 'Ability to identify unusual or sub-optimal surgical patterns'
        },
        {
          name: 'Context Understanding',
          weight: 0.20,
          score: 87.4,
          explanation: 'How well AI understands surgical context and procedure phases'
        },
        {
          name: 'Temporal Consistency',
          weight: 0.15,
          score: 91.8,
          explanation: 'Consistency of technique analysis across procedure timeline'
        }
      ],
      trend: {
        direction: 'up',
        change: 1.7,
        period: 'last 7 days'
      }
    },
    {
      key: 'risk_assessment_reliability',
      name: 'Surgical Risk Assessment',
      description: 'Accuracy and reliability of our surgical risk detection and patient safety systems',
      weight: 0.25,
      score: 91.8,
      threshold: 90,
      status: 'good',
      agents: ['risk-classifier', 'safety-assessor', 'medical-validator'],
      rubricCriteria: [
        {
          name: 'Risk Classification',
          weight: 0.40,
          score: 93.1,
          explanation: 'Accuracy in categorizing different types of surgical risks'
        },
        {
          name: 'Risk Level Assessment',
          weight: 0.30,
          score: 90.8,
          explanation: 'Precision in assigning appropriate risk levels to detected surgical concerns'
        },
        {
          name: 'False Positive Rate',
          weight: 0.20,
          score: 91.5,
          explanation: 'How well system avoids flagging normal procedures as risky'
        },
        {
          name: 'Response Time',
          weight: 0.10,
          score: 92.3,
          explanation: 'Speed of risk detection and alert generation'
        }
      ],
      trend: {
        direction: 'stable',
        change: 0.2,
        period: 'last 7 days'
      }
    },
    {
      key: 'data_quality_compliance',
      name: 'Medical Data Quality & Compliance',
      description: 'HIPAA compliance, medical data handling quality, and healthcare regulatory adherence',
      weight: 0.20,
      score: 96.5,
      threshold: 95,
      status: 'excellent',
      agents: ['hipaa-filter', 'medical-compliance-checker', 'data-validator'],
      rubricCriteria: [
        {
          name: 'Patient Privacy Protection',
          weight: 0.35,
          score: 98.2,
          explanation: 'How well patient medical data is protected and de-identified'
        },
        {
          name: 'Medical Regulatory Compliance',
          weight: 0.30,
          score: 96.1,
          explanation: 'Adherence to HIPAA, FDA, and other healthcare regulations'
        },
        {
          name: 'Medical Data Integrity',
          weight: 0.20,
          score: 95.8,
          explanation: 'Accuracy and completeness of surgical procedure data'
        },
        {
          name: 'Medical Audit Trail Quality',
          weight: 0.15,
          score: 95.9,
          explanation: 'Completeness and accuracy of medical procedure logs and trails'
        }
      ],
      trend: {
        direction: 'up',
        change: 0.8,
        period: 'last 7 days'
      }
    }
  ];

  const agentQualityWork: AgentQualityWork[] = [
    {
      agentId: 'instrument-detector-v2',
      agentName: 'Primary Instrument Detection Agent',
      agentType: 'detection',
      description: 'Advanced neural network for real-time surgical instrument detection and initial quality filtering',
      qualityChecks: [
        {
          checkName: 'Detection Confidence Threshold',
          status: 'passed',
          score: 96.2,
          details: 'All instrument detections meet minimum confidence of 85%',
          executionTime: 45
        },
        {
          checkName: 'Instrument Size Validation',
          status: 'passed',
          score: 94.8,
          details: 'Instrument bounding boxes meet minimum size requirements',
          executionTime: 12
        },
        {
          checkName: 'Image Quality Assessment',
          status: 'warning',
          score: 82.1,
          details: 'Some instruments detected in low-light surgical conditions',
          executionTime: 28
        }
      ],
      performance: {
        accuracy: 94.2,
        precision: 96.1,
        recall: 92.8,
        f1Score: 94.4
      },
      currentTask: 'Processing surgical procedure frames 1847-1852',
      processingTime: 185
    },
    {
      agentId: 'technique-analyzer-v3',
      agentName: 'Advanced Surgical Technique Agent',
      agentType: 'analysis',
      description: 'Multi-modal surgical technique analysis using position estimation and temporal pattern recognition',
      qualityChecks: [
        {
          checkName: 'Position Estimation Accuracy',
          status: 'passed',
          score: 91.7,
          details: 'Instrument position tracking within acceptable variance',
          executionTime: 120
        },
        {
          checkName: 'Surgical Pattern Consistency',
          status: 'passed',
          score: 89.4,
          details: 'Surgical movement patterns show temporal consistency',
          executionTime: 95
        },
        {
          checkName: 'Context Awareness Validation',
          status: 'passed',
          score: 87.9,
          details: 'Technique analysis considers surgical environment context',
          executionTime: 156
        }
      ],
      performance: {
        accuracy: 89.7,
        precision: 88.9,
        recall: 91.2,
        f1Score: 90.0
      },
      currentTask: 'Analyzing surgical patterns in operating area A-3',
      processingTime: 371
    },
    {
      agentId: 'quality-aggregator',
      agentName: 'Quality Score Aggregation Agent',
      agentType: 'aggregation',
      description: 'Combines quality metrics from all agents using weighted scoring and confidence intervals',
      qualityChecks: [
        {
          checkName: 'Cross-Agent Consistency',
          status: 'passed',
          score: 93.5,
          details: 'All agent outputs show consistent quality metrics',
          executionTime: 67
        },
        {
          checkName: 'Weighted Score Calculation',
          status: 'passed',
          score: 95.1,
          details: 'Quality weights properly applied across dimensions',
          executionTime: 23
        },
        {
          checkName: 'Confidence Interval Validation',
          status: 'passed',
          score: 92.8,
          details: 'Confidence bounds within statistical requirements',
          executionTime: 41
        }
      ],
      performance: {
        accuracy: 93.9,
        precision: 94.7,
        recall: 93.1,
        f1Score: 93.9
      },
      currentTask: 'Aggregating quality scores from 8 active surgical agents',
      processingTime: 131
    }
  ];

  const overallQualityScore = qualityDimensions.reduce((sum, dim) => sum + (dim.score * dim.weight), 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-100';
      case 'good': return 'text-blue-600 bg-blue-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCheckStatusColor = (status: string) => {
    switch (status) {
      case 'passed': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'failed': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* Page Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
          <BarChart3 className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quality Analysis Center</h1>
          <p className="text-gray-600">Comprehensive quality assessment, agent performance, and rubric analysis</p>
        </div>
      </div>

      {/* Quality Rubrics Dashboard */}
      <QualityRubricsDashboard
        domain="surgical-robotics"
        showBenchmarks={true}
        onDimensionClick={(dimension) => {
          // Handle dimension click for detailed analysis
          console.log('Dimension clicked:', dimension);
        }}
      />

      {/* Agent Quality Work Details */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Bot className="w-6 h-6 text-purple-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">Agent Quality Work Analysis</h2>
              <p className="text-sm text-gray-600">Detailed breakdown of how each AI agent contributes to quality validation</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {agentQualityWork.map((agent) => {
              // Map agent data to purple-themed agent display
              const getAgentIcon = (type: string) => {
                switch (type) {
                  case 'detection': return <Eye className="w-5 h-5 text-purple-600" />;
                  case 'analysis': return <Search className="w-5 h-5 text-purple-600" />;
                  case 'validation': return <CheckCircle className="w-5 h-5 text-purple-600" />;
                  case 'aggregation': return <BarChart3 className="w-5 h-5 text-purple-600" />;
                  default: return <Bot className="w-5 h-5 text-purple-600" />;
                }
              };

              const getStatusColor = (accuracy: number) => {
                if (accuracy > 95) return 'bg-purple-600';
                if (accuracy > 85) return 'bg-purple-500';
                if (accuracy > 70) return 'bg-purple-400';
                return 'bg-purple-300';
              };

              const getStatusLabel = (accuracy: number) => {
                if (accuracy > 95) return 'Excellent';
                if (accuracy > 85) return 'Good';
                if (accuracy > 70) return 'Training';
                return 'Needs Review';
              };

              const getTrendIcon = (f1Score: number) => {
                if (f1Score > 90) return <TrendingUp className="w-3 h-3 text-purple-600" />;
                if (f1Score < 80) return <TrendingDown className="w-3 h-3 text-purple-400" />;
                return <Activity className="w-3 h-3 text-purple-500" />;
              };

              return (
                <motion.div
                  key={agent.agentId}
                  className="p-6 bg-white rounded-lg border border-purple-200 hover:shadow-lg transition-all duration-200 cursor-pointer"
                  whileHover={{ y: -2 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  onClick={() => {
                    setSelectedAgent(agent.agentId);
                    agentPanel.open();
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                        {getAgentIcon(agent.agentType)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{agent.agentName}</h3>
                        <p className="text-xs text-gray-500">{agent.agentId}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-white border-0 ${getStatusColor(agent.performance.accuracy)}`}>
                        <span className="ml-1">{getStatusLabel(agent.performance.accuracy)}</span>
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mb-4">{agent.description}</p>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Accuracy</span>
                      <span className="text-sm font-semibold text-gray-900">{agent.performance.accuracy.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${agent.performance.accuracy}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Throughput</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {Math.round(3600 / agent.processingTime)}/hr
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Current Task</span>
                      <span className="text-sm font-medium text-purple-700">{agent.currentTask}</span>
                    </div>

                    {/* Performance Indicators */}
                    <div className="border-t border-gray-100 pt-3 mt-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-gray-500">Performance</span>
                        <div className="flex items-center gap-1">
                          {getTrendIcon(agent.performance.f1Score)}
                          {agent.qualityChecks.filter(check => check.status === 'failed').length > 0 && (
                            <div className="flex items-center gap-1 text-purple-600">
                              <AlertTriangle className="w-3 h-3" />
                              <span className="text-xs">{agent.qualityChecks.filter(check => check.status === 'failed').length}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-gray-500">F1 Score:</span>
                          <span className="font-medium text-purple-600">{agent.performance.f1Score.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Response:</span>
                          <span className="font-medium text-gray-900">{agent.processingTime}ms</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Precision:</span>
                          <span className="font-medium text-purple-600">{agent.performance.precision.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Recall:</span>
                          <span className="font-medium text-purple-600">{agent.performance.recall.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-600">
                        {agent.agentType} agent
                      </span>
                      <div className="text-xs text-purple-600">
                        {agent.qualityChecks.length} quality checks
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quality Aggregation Summary */}
      <div className="bg-gradient-to-br from-purple-50 to-white border border-purple-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-6 h-6 text-purple-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Quality Aggregation & Analysis</h2>
            <p className="text-sm text-gray-600">How quality scores are calculated and aggregated across all dimensions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">Weighted Scoring</h3>
            <div className="space-y-2 text-sm">
              {qualityDimensions.map((dim) => (
                <div key={dim.key} className="flex justify-between">
                  <span className="text-gray-600">{dim.name}:</span>
                  <span className="font-medium">{(dim.score * dim.weight).toFixed(1)} pts</span>
                </div>
              ))}
              <div className="border-t pt-2 flex justify-between font-semibold">
                <span>Total Score:</span>
                <span className="text-purple-600">{overallQualityScore.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">Quality Standards</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-gray-600">Excellent: ≥95%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-gray-600">Good: 85-94%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-gray-600">Warning: 70-84%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-gray-600">Critical: &lt;70%</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">Quality Assurance</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>• Continuous monitoring across all agents</p>
              <p>• Real-time threshold validation</p>
              <p>• Automated quality alerts</p>
              <p>• Performance trend analysis</p>
              <p>• Rubric-based assessment</p>
            </div>
          </div>
        </div>
      </div>

      {/* Error Categories & Quality Workflows */}
      <ErrorCategoriesWorkflows
        domain="surgical-robotics"
        onCategoryClick={(category) => {
          console.log('Error category clicked:', category);
        }}
        onWorkflowAction={(workflowId, action) => {
          console.log('Workflow action:', workflowId, action);
        }}
      />

      {/* Escalation & Issues Management */}
      <EscalationIssuesManagement
        onIssueClick={(issue) => {
          console.log('Issue clicked:', issue);
        }}
        onEscalate={(issueId) => {
          console.log('Escalating issue:', issueId);
        }}
        onComment={(issueId, comment) => {
          console.log('Adding comment to issue:', issueId, comment);
        }}
      />

      {/* Error Pattern Intelligence */}
      <ErrorPatternIntelligence
        timeRange="7d"
        onPatternClick={(pattern) => {
          console.log('Pattern clicked:', pattern);
        }}
        onRecommendationAction={(patternId, recommendation) => {
          console.log('Implementing recommendation:', patternId, recommendation);
        }}
      />

      {/* Frame-Level Annotation Analysis */}
      <FrameLevelAnnotationAnalysis className="mt-8" />

      {/* Agent Detail Slide Panel */}
      {selectedAgent && (
        <SlidePanel
          isOpen={agentPanel.isOpen}
          onClose={() => {
            agentPanel.close();
            setSelectedAgent(null);
          }}
          title={agentQualityWork.find(a => a.agentId === selectedAgent)?.agentName || 'Agent Details'}
          subtitle={`${agentQualityWork.find(a => a.agentId === selectedAgent)?.agentType} agent`}
          icon={(() => {
            const agent = agentQualityWork.find(a => a.agentId === selectedAgent);
            if (!agent) return <Bot className="w-8 h-8 text-purple-600" />;
            switch (agent.agentType) {
              case 'detection': return <Eye className="w-8 h-8 text-purple-600" />;
              case 'analysis': return <Search className="w-8 h-8 text-purple-600" />;
              case 'validation': return <CheckCircle className="w-8 h-8 text-purple-600" />;
              case 'aggregation': return <BarChart3 className="w-8 h-8 text-purple-600" />;
              default: return <Bot className="w-8 h-8 text-purple-600" />;
            }
          })()}
          width={480}
          sections={(() => {
            const agent = agentQualityWork.find(a => a.agentId === selectedAgent);
            if (!agent) return [];

            return [
              {
                title: 'Agent Overview',
                icon: <Info className="w-5 h-5 text-purple-600" />,
                content: (
                  <div className="space-y-4">
                    <div className="bg-purple-50 rounded-lg p-4">
                      <p className="text-sm text-gray-700 mb-3">{agent.description}</p>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500">Current Task:</span>
                          <div className="font-medium text-purple-700">{agent.currentTask}</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Processing Time:</span>
                          <div className="font-medium">{agent.processingTime}ms</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              },
              {
                title: 'Performance Metrics',
                icon: <TrendingUp className="w-5 h-5 text-purple-600" />,
                content: (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white border border-purple-200 rounded-lg p-4">
                        <div className="text-2xl font-bold text-purple-600">{agent.performance.accuracy.toFixed(1)}%</div>
                        <div className="text-sm text-gray-600">Accuracy</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div
                            className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${agent.performance.accuracy}%` }}
                          />
                        </div>
                      </div>
                      <div className="bg-white border border-purple-200 rounded-lg p-4">
                        <div className="text-2xl font-bold text-purple-600">{agent.performance.f1Score.toFixed(1)}%</div>
                        <div className="text-sm text-gray-600">F1 Score</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div
                            className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${agent.performance.f1Score}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Precision:</span>
                        <span className="font-medium text-purple-600">{agent.performance.precision.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Recall:</span>
                        <span className="font-medium text-purple-600">{agent.performance.recall.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                )
              },
              {
                title: `Quality Checks (${agent.qualityChecks.length})`,
                icon: <CheckCircle className="w-5 h-5 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    {agent.qualityChecks.map((check, idx) => (
                      <div key={idx} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full ${
                              check.status === 'passed' ? 'bg-purple-500' :
                              check.status === 'warning' ? 'bg-purple-400' : 'bg-purple-300'
                            }`} />
                            <span className="font-medium text-gray-900">{check.checkName}</span>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-purple-600">{check.score.toFixed(1)}%</div>
                            <div className="text-xs text-gray-500">{check.executionTime}ms</div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{check.details}</p>
                        <div className={`text-xs font-medium px-2 py-1 rounded-full inline-block ${
                          check.status === 'passed' ? 'bg-purple-100 text-purple-700' :
                          check.status === 'warning' ? 'bg-purple-50 text-purple-600' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {check.status.toUpperCase()}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              }
            ];
          })()}
        />
      )}
    </div>
  );
};

export default QualityAnalysisPage;