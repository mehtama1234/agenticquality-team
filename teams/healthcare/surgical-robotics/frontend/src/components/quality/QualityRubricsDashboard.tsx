import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity,
  Eye,
  Shield,
  Clock,
  ChevronRight,
  ChevronDown,
  Star,
  Award,
  Zap
} from 'lucide-react';

interface QualityDimension {
  id: string;
  name: string;
  description: string;
  weight: number;
  score: number;
  threshold: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  rubricCriteria: Array<{
    name: string;
    weight: number;
    score: number;
    explanation: string;
    evidence: string[];
  }>;
  trend: {
    direction: 'up' | 'down' | 'stable';
    change: number;
    period: string;
  };
  benchmarks: {
    industry: number;
    internal: number;
    target: number;
  };
}

interface QualityRubricsDashboardProps {
  dimensions?: QualityDimension[];
  title?: string;
  subtitle?: string;
  className?: string;
  domain?: string;
  showBenchmarks?: boolean;
  onDimensionClick?: (dimension: QualityDimension) => void;
}

const QualityRubricsDashboard: React.FC<QualityRubricsDashboardProps> = ({
  dimensions: propDimensions,
  title = "Quality Rubrics Dashboard",
  subtitle = "Comprehensive quality assessment and rubric analysis",
  className = "",
  domain = "security-video",
  showBenchmarks = true,
  onDimensionClick
}) => {
  const [selectedDimension, setSelectedDimension] = useState<string | null>(null);
  const [showRubricDetails, setShowRubricDetails] = useState<string | null>(null);

  // Default security video quality dimensions if none provided
  const defaultDimensions: QualityDimension[] = [
    {
      id: 'detection_accuracy',
      name: 'Detection Accuracy',
      description: 'Precision and recall of face/object detection algorithms',
      weight: 0.30,
      score: 94.2,
      threshold: 90,
      status: 'excellent',
      rubricCriteria: [
        {
          name: 'Precision Rate',
          weight: 0.4,
          score: 96.1,
          explanation: 'Percentage of correct positive detections',
          evidence: ['False positive rate < 5%', 'Validated against ground truth dataset', 'Cross-validation accuracy 96.1%']
        },
        {
          name: 'Recall Rate',
          weight: 0.4,
          score: 92.8,
          explanation: 'Percentage of actual objects successfully detected',
          evidence: ['Missing detection rate < 8%', 'Tested across diverse scenarios', 'Sensitivity analysis completed']
        },
        {
          name: 'Speed vs Accuracy Balance',
          weight: 0.2,
          score: 93.5,
          explanation: 'Optimal balance between processing speed and detection quality',
          evidence: ['Average processing time: 45ms per frame', 'Real-time capability maintained', 'Quality degradation < 2%']
        }
      ],
      trend: {
        direction: 'up',
        change: 2.3,
        period: 'last 7 days'
      },
      benchmarks: {
        industry: 89.5,
        internal: 91.2,
        target: 95.0
      }
    },
    {
      id: 'temporal_consistency',
      name: 'Temporal Consistency',
      description: 'Stability and coherence of detections across video frames',
      weight: 0.25,
      score: 89.7,
      threshold: 85,
      status: 'good',
      rubricCriteria: [
        {
          name: 'Tracking Stability',
          weight: 0.5,
          score: 91.2,
          explanation: 'Consistency of object tracking across frames',
          evidence: ['Track loss rate < 3%', 'Average track length: 127 frames', 'Identity preservation 91.2%']
        },
        {
          name: 'Detection Smoothness',
          weight: 0.3,
          score: 88.9,
          explanation: 'Smoothness of bounding box transitions',
          evidence: ['Jitter reduction algorithm active', 'Box coordinate variance < 5px', 'Motion prediction accuracy 88.9%']
        },
        {
          name: 'Feature Consistency',
          weight: 0.2,
          score: 87.4,
          explanation: 'Stability of extracted features over time',
          evidence: ['Feature vector similarity > 0.87', 'Descriptor stability verified', 'Temporal feature analysis complete']
        }
      ],
      trend: {
        direction: 'up',
        change: 1.7,
        period: 'last 7 days'
      },
      benchmarks: {
        industry: 82.1,
        internal: 86.8,
        target: 92.0
      }
    },
    {
      id: 'privacy_compliance',
      name: 'Privacy Compliance',
      description: 'Adherence to privacy regulations and data protection standards',
      weight: 0.25,
      score: 96.5,
      threshold: 95,
      status: 'excellent',
      rubricCriteria: [
        {
          name: 'Data Anonymization',
          weight: 0.4,
          score: 98.2,
          explanation: 'Effectiveness of privacy protection mechanisms',
          evidence: ['Face blurring accuracy 98.2%', 'PII detection rate 99.1%', 'Anonymization verified by audit']
        },
        {
          name: 'Regulatory Compliance',
          weight: 0.35,
          score: 96.1,
          explanation: 'Compliance with GDPR, CCPA, and local privacy laws',
          evidence: ['GDPR Article 25 compliance verified', 'Privacy by design implementation', 'Legal review completed']
        },
        {
          name: 'Data Retention',
          weight: 0.25,
          score: 95.8,
          explanation: 'Proper data lifecycle and retention management',
          evidence: ['Automated deletion after 30 days', 'Audit trail maintained', 'Retention policy enforced']
        }
      ],
      trend: {
        direction: 'up',
        change: 0.8,
        period: 'last 7 days'
      },
      benchmarks: {
        industry: 91.3,
        internal: 94.2,
        target: 98.0
      }
    },
    {
      id: 'system_performance',
      name: 'System Performance',
      description: 'Technical performance metrics and system reliability',
      weight: 0.20,
      score: 91.8,
      threshold: 88,
      status: 'good',
      rubricCriteria: [
        {
          name: 'Processing Speed',
          weight: 0.4,
          score: 93.1,
          explanation: 'Real-time processing capability and throughput',
          evidence: ['Average latency: 42ms', 'Throughput: 30 FPS sustained', '99.2% real-time capability']
        },
        {
          name: 'Resource Utilization',
          weight: 0.3,
          score: 90.8,
          explanation: 'Efficient use of computational resources',
          evidence: ['GPU utilization: 78%', 'Memory usage: 4.2GB', 'CPU usage: 45%']
        },
        {
          name: 'System Reliability',
          weight: 0.3,
          score: 91.5,
          explanation: 'Uptime and error recovery capabilities',
          evidence: ['Uptime: 99.7%', 'Error recovery time: 2.3s', 'Zero critical failures this week']
        }
      ],
      trend: {
        direction: 'stable',
        change: 0.2,
        period: 'last 7 days'
      },
      benchmarks: {
        industry: 87.4,
        internal: 89.1,
        target: 94.0
      }
    }
  ];

  const dimensions = propDimensions || defaultDimensions;
  const overallScore = dimensions.reduce((sum, dim) => sum + (dim.score * dim.weight), 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-100 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'warning': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent': return <Award className="w-4 h-4" />;
      case 'good': return <CheckCircle className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 95) return 'text-green-600';
    if (score >= 85) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const handleDimensionClick = (dimension: QualityDimension) => {
    if (onDimensionClick) {
      onDimensionClick(dimension);
    }
    setSelectedDimension(selectedDimension === dimension.id ? null : dimension.id);
  };

  return (
    <div className={`bg-white rounded-xl border border-gray-200 shadow-sm ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Target className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{title}</h2>
              <p className="text-sm text-gray-600">{subtitle}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-purple-600">{overallScore.toFixed(1)}%</div>
            <div className="text-sm text-gray-600">Overall Score</div>
          </div>
        </div>
      </div>

      {/* Overall Summary */}
      <div className="p-6 bg-gradient-to-br from-purple-50 to-white">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {dimensions.map((dim) => (
            <div key={dim.id} className="text-center">
              <div className={`text-xl font-bold ${getScoreColor(dim.score)}`}>
                {dim.score.toFixed(1)}%
              </div>
              <div className="text-xs text-gray-600 mb-1">{dim.name}</div>
              <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(dim.status)}`}>
                {getStatusIcon(dim.status)}
                {dim.status}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quality Dimensions Details */}
      <div className="p-6">
        <div className="space-y-4">
          {dimensions.map((dimension) => (
            <motion.div
              key={dimension.id}
              className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-all duration-200"
              layout
            >
              <div
                className="p-4 cursor-pointer"
                onClick={() => handleDimensionClick(dimension)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{dimension.name}</h3>
                      {getTrendIcon(dimension.trend.direction)}
                      <span className="text-sm text-gray-600">
                        {dimension.trend.change > 0 ? '+' : ''}{dimension.trend.change}% {dimension.trend.period}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{dimension.description}</p>
                    <div className="flex items-center gap-6 text-sm">
                      <span className="font-medium">Weight: {(dimension.weight * 100).toFixed(0)}%</span>
                      <span className="font-medium">Threshold: {dimension.threshold}%</span>
                      {showBenchmarks && (
                        <span className="text-gray-600">
                          Industry: {dimension.benchmarks.industry}% | Target: {dimension.benchmarks.target}%
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${getScoreColor(dimension.score)}`}>
                        {dimension.score.toFixed(1)}%
                      </div>
                      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(dimension.status)}`}>
                        {getStatusIcon(dimension.status)}
                        {dimension.status}
                      </div>
                    </div>
                    <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${selectedDimension === dimension.id ? 'rotate-90' : ''}`} />
                  </div>
                </div>
              </div>

              {/* Expanded Rubric Details */}
              <AnimatePresence>
                {selectedDimension === dimension.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-gray-200 bg-gray-50"
                  >
                    <div className="p-6">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Rubric Criteria */}
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 mb-4">Rubric Criteria</h4>
                          <div className="space-y-4">
                            {dimension.rubricCriteria.map((criteria, idx) => (
                              <div key={idx} className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h5 className="text-sm font-semibold text-gray-900">{criteria.name}</h5>
                                      <span className="text-xs text-gray-500">({(criteria.weight * 100).toFixed(0)}% weight)</span>
                                    </div>
                                    <p className="text-xs text-gray-600">{criteria.explanation}</p>
                                  </div>
                                  <div className="text-right ml-4">
                                    <div className={`text-lg font-bold ${getScoreColor(criteria.score)}`}>
                                      {criteria.score.toFixed(1)}%
                                    </div>
                                  </div>
                                </div>

                                {/* Evidence */}
                                <div className="mt-3">
                                  <h6 className="text-xs font-medium text-gray-700 mb-2">Evidence</h6>
                                  <div className="space-y-1">
                                    {criteria.evidence.map((evidence, evidenceIdx) => (
                                      <div key={evidenceIdx} className="flex items-start gap-2">
                                        <CheckCircle className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                                        <span className="text-xs text-gray-600">{evidence}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Benchmarks and Analysis */}
                        <div className="space-y-6">
                          {showBenchmarks && (
                            <div>
                              <h4 className="text-lg font-semibold text-gray-900 mb-4">Performance Benchmarks</h4>
                              <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Current Score</span>
                                    <span className={`text-sm font-semibold ${getScoreColor(dimension.score)}`}>
                                      {dimension.score.toFixed(1)}%
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Industry Average</span>
                                    <span className="text-sm font-medium text-gray-700">
                                      {dimension.benchmarks.industry.toFixed(1)}%
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Internal Benchmark</span>
                                    <span className="text-sm font-medium text-gray-700">
                                      {dimension.benchmarks.internal.toFixed(1)}%
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between border-t pt-2">
                                    <span className="text-sm font-medium text-gray-900">Target Score</span>
                                    <span className="text-sm font-bold text-purple-600">
                                      {dimension.benchmarks.target.toFixed(1)}%
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Trend Analysis */}
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900 mb-4">Trend Analysis</h4>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                              <div className="flex items-center gap-3 mb-3">
                                {getTrendIcon(dimension.trend.direction)}
                                <span className="text-sm font-medium text-gray-900">
                                  {dimension.trend.direction === 'up' ? 'Improving' :
                                   dimension.trend.direction === 'down' ? 'Declining' : 'Stable'}
                                </span>
                                <span className="text-sm text-gray-600">
                                  {dimension.trend.change > 0 ? '+' : ''}{dimension.trend.change}% {dimension.trend.period}
                                </span>
                              </div>
                              <div className="text-xs text-gray-600">
                                Performance trend indicates {dimension.trend.direction === 'up' ? 'positive improvement' :
                                dimension.trend.direction === 'down' ? 'areas needing attention' : 'consistent performance'}
                                {' '}over the {dimension.trend.period}.
                              </div>
                            </div>
                          </div>

                          {/* Quality Recommendations */}
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900 mb-4">Recommendations</h4>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                              <div className="space-y-2 text-sm">
                                {dimension.score < dimension.threshold && (
                                  <div className="flex items-start gap-2">
                                    <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-gray-700">
                                      Score below threshold - immediate attention required
                                    </span>
                                  </div>
                                )}
                                {dimension.score < dimension.benchmarks.target && (
                                  <div className="flex items-start gap-2">
                                    <Target className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-gray-700">
                                      Focus on improving lowest-scoring criteria to reach target
                                    </span>
                                  </div>
                                )}
                                {dimension.trend.direction === 'down' && (
                                  <div className="flex items-start gap-2">
                                    <TrendingDown className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-gray-700">
                                      Investigate cause of declining performance trend
                                    </span>
                                  </div>
                                )}
                                {dimension.score >= dimension.benchmarks.target && (
                                  <div className="flex items-start gap-2">
                                    <Star className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-gray-700">
                                      Excellent performance - maintain current practices
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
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
  );
};

export default QualityRubricsDashboard;