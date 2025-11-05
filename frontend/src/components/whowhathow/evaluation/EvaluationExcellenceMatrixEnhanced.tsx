import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target,
  Award,
  BarChart3,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Star,
  Zap,
  Brain,
  Shield,
  Activity,
  Clock,
  Eye,
  Settings
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/buttons/Button';

interface QualityDimension {
  id: string;
  name: string;
  score: number;
  weight: number;
  description: string;
  criteria: QualityCriterion[];
}

interface QualityCriterion {
  id: string;
  name: string;
  score: number;
  threshold: number;
  status: 'excellent' | 'good' | 'needs_improvement';
  measuringMethod: string;
}

interface BusinessMetric {
  id: string;
  name: string;
  value: string;
  impact: string;
  trend: 'up' | 'down' | 'stable';
}

export const EvaluationExcellenceMatrix: React.FC = () => {
  const [currentView, setCurrentView] = useState<'overview' | 'dimensions' | 'criteria' | 'business'>('overview');
  const [selectedDimension, setSelectedDimension] = useState<string | null>(null);
  const [matrixData, setMatrixData] = useState<any>(null);

  // Mock data for evaluation excellence matrix
  const mockMatrixData = {
    overallScore: 94.2,
    rating: 'Excellent',
    dimensions: [
      {
        id: 'medical-accuracy',
        name: 'Medical Accuracy',
        score: 96.8,
        weight: 0.4,
        description: 'Accuracy of medical findings and diagnoses',
        criteria: [
          {
            id: 'pathology-detection',
            name: 'Pathology Detection Accuracy',
            score: 96.8,
            threshold: 95,
            status: 'excellent' as const,
            measuringMethod: 'Sensitivity & Specificity Analysis'
          },
          {
            id: 'diagnostic-precision',
            name: 'Diagnostic Precision',
            score: 94.5,
            threshold: 92,
            status: 'good' as const,
            measuringMethod: 'Expert Validation Panel'
          }
        ]
      },
      {
        id: 'annotation-quality',
        name: 'Annotation Quality',
        score: 92.4,
        weight: 0.3,
        description: 'Quality and consistency of annotations',
        criteria: [
          {
            id: 'boundary-precision',
            name: 'Boundary Precision',
            score: 89.2,
            threshold: 90,
            status: 'needs_improvement' as const,
            measuringMethod: 'Geometric Analysis'
          },
          {
            id: 'consistency-score',
            name: 'Inter-annotator Consistency',
            score: 95.6,
            threshold: 85,
            status: 'excellent' as const,
            measuringMethod: 'Kappa Statistics'
          }
        ]
      },
      {
        id: 'compliance',
        name: 'Compliance & Standards',
        score: 98.1,
        weight: 0.2,
        description: 'Adherence to medical and regulatory standards',
        criteria: [
          {
            id: 'hipaa-compliance',
            name: 'HIPAA Compliance',
            score: 100,
            threshold: 100,
            status: 'excellent' as const,
            measuringMethod: 'Automated Compliance Check'
          },
          {
            id: 'data-integrity',
            name: 'Data Integrity',
            score: 96.2,
            threshold: 95,
            status: 'excellent' as const,
            measuringMethod: 'Validation Algorithms'
          }
        ]
      },
      {
        id: 'efficiency',
        name: 'Process Efficiency',
        score: 87.9,
        weight: 0.1,
        description: 'Speed and resource optimization',
        criteria: [
          {
            id: 'throughput',
            name: 'Processing Throughput',
            score: 85.4,
            threshold: 80,
            status: 'good' as const,
            measuringMethod: 'Cases per Hour Analysis'
          },
          {
            id: 'resource-utilization',
            name: 'Resource Utilization',
            score: 90.4,
            threshold: 85,
            status: 'excellent' as const,
            measuringMethod: 'System Performance Metrics'
          }
        ]
      }
    ],
    businessMetrics: [
      {
        id: 'customer-satisfaction',
        name: 'Customer Satisfaction',
        value: '4.8/5.0',
        impact: 'High positive impact on client retention',
        trend: 'up' as const
      },
      {
        id: 'cost-efficiency',
        name: 'Cost Efficiency',
        value: '23% reduction',
        impact: 'Significant operational cost savings',
        trend: 'up' as const
      },
      {
        id: 'time-to-delivery',
        name: 'Time to Delivery',
        value: '18% faster',
        impact: 'Improved project delivery times',
        trend: 'up' as const
      },
      {
        id: 'error-rate',
        name: 'Error Rate',
        value: '0.3%',
        impact: 'Reduced rework and quality issues',
        trend: 'down' as const
      }
    ],
    recentAssessments: [
      {
        id: 'assess-001',
        timestamp: new Date(),
        taskType: 'Medical Image Analysis',
        score: 97.2,
        improvementAreas: ['Boundary precision optimization'],
        strengths: ['Excellent pathology detection', 'High consistency']
      },
      {
        id: 'assess-002',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        taskType: 'Quality Validation',
        score: 94.8,
        improvementAreas: ['Processing speed optimization'],
        strengths: ['Perfect compliance', 'High accuracy']
      }
    ]
  };

  // Initialize data
  useEffect(() => {
    setMatrixData(mockMatrixData);
  }, []);

  // Simulate score updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMatrixData((prev: any) => ({
        ...prev,
        overallScore: 94.2 + Math.random() * 2 - 1,
        dimensions: prev.dimensions.map((dim: any) => ({
          ...dim,
          score: dim.score + Math.random() * 1 - 0.5
        }))
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (!matrixData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex items-center gap-3">
          <Target className="w-6 h-6 text-green-500 animate-pulse" />
          <span className="text-green-700">Loading Excellence Matrix...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <div className="flex-shrink-0 p-6 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <Target className="w-6 h-6 text-green-500" />
              Evaluation Excellence Matrix
            </h1>
            <p className="text-gray-600">Comprehensive quality assessment and dimensional scoring</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-3xl font-bold text-green-600">{matrixData.overallScore.toFixed(1)}</div>
              <div className="text-sm text-gray-600">Overall Excellence Score</div>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-green-500" />
              <span className="text-sm text-green-700 font-medium">{matrixData.rating}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mt-4">
          {[
            { id: 'overview', label: 'Excellence Overview', icon: Award },
            { id: 'dimensions', label: 'Quality Dimensions', icon: BarChart3 },
            { id: 'criteria', label: 'Assessment Criteria', icon: CheckCircle2 },
            { id: 'business', label: 'Business Impact', icon: TrendingUp }
          ].map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              onClick={() => setCurrentView(id as any)}
              variant={currentView === id ? 'default' : 'ghost'}
              size="sm"
              className={`flex items-center gap-2 ${currentView === id ? 'bg-green-100 text-green-700' : ''}`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="p-6"
          >
            {currentView === 'overview' && (
              <ExcellenceOverview matrixData={matrixData} />
            )}
            {currentView === 'dimensions' && (
              <QualityDimensions
                dimensions={matrixData.dimensions}
                selectedDimension={selectedDimension}
                onSelectDimension={setSelectedDimension}
              />
            )}
            {currentView === 'criteria' && (
              <AssessmentCriteria dimensions={matrixData.dimensions} />
            )}
            {currentView === 'business' && (
              <BusinessImpact metrics={matrixData.businessMetrics} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// Excellence Overview Component
const ExcellenceOverview: React.FC<{ matrixData: any }> = ({ matrixData }) => (
  <div className="space-y-6">
    {/* Score Breakdown */}
    <Card className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="w-5 h-5 text-green-500" />
          Excellence Score Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {matrixData.dimensions.map((dimension: QualityDimension, index: number) => (
            <motion.div
              key={dimension.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="text-center p-4 bg-white rounded-lg shadow-sm"
            >
              <div className="text-2xl font-bold text-green-600">{dimension.score.toFixed(1)}</div>
              <div className="text-sm text-gray-600 mt-1">{dimension.name}</div>
              <div className="text-xs text-gray-500">Weight: {(dimension.weight * 100).toFixed(0)}%</div>

              {/* Progress bar */}
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <motion.div
                  className="bg-green-500 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${dimension.score}%` }}
                  transition={{ duration: 1, delay: index * 0.2 }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>

    {/* Recent Assessments */}
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-500" />
          Recent Quality Assessments
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {matrixData.recentAssessments.map((assessment: any, index: number) => (
            <motion.div
              key={assessment.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 border border-gray-200 rounded-lg hover:border-green-300 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-medium text-gray-900">{assessment.taskType}</h4>
                  <div className="text-sm text-gray-500">{assessment.timestamp.toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">{assessment.score}</div>
                  <div className="text-xs text-gray-500">Quality Score</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h5 className="font-medium text-green-700 mb-2">Strengths</h5>
                  <ul className="space-y-1">
                    {assessment.strengths.map((strength: string, idx: number) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-3 h-3 text-green-500" />
                        <span className="text-green-700">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h5 className="font-medium text-orange-700 mb-2">Improvement Areas</h5>
                  <ul className="space-y-1">
                    {assessment.improvementAreas.map((area: string, idx: number) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <AlertCircle className="w-3 h-3 text-orange-500" />
                        <span className="text-orange-700">{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

// Quality Dimensions Component
const QualityDimensions: React.FC<{
  dimensions: QualityDimension[];
  selectedDimension: string | null;
  onSelectDimension: (id: string | null) => void;
}> = ({ dimensions, selectedDimension, onSelectDimension }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    {dimensions.map((dimension, index) => (
      <motion.div
        key={dimension.id}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.1 }}
        whileHover={{ scale: 1.02 }}
      >
        <Card
          className={`h-full cursor-pointer transition-all ${
            selectedDimension === dimension.id
              ? 'border-green-300 shadow-lg'
              : 'hover:border-green-200 hover:shadow-md'
          }`}
          onClick={() => onSelectDimension(
            selectedDimension === dimension.id ? null : dimension.id
          )}
        >
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{dimension.name}</span>
              <div className="text-2xl font-bold text-green-600">
                {dimension.score.toFixed(1)}
              </div>
            </CardTitle>
            <p className="text-sm text-gray-600">{dimension.description}</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Weight in Overall Score</span>
                <span className="font-medium">{(dimension.weight * 100).toFixed(0)}%</span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  className="bg-gradient-to-r from-green-400 to-green-600 h-3 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${dimension.score}%` }}
                  transition={{ duration: 1.5, delay: index * 0.2 }}
                />
              </div>

              <div className="flex justify-between text-xs text-gray-500">
                <span>0</span>
                <span>50</span>
                <span>100</span>
              </div>

              {selectedDimension === dimension.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="pt-3 border-t border-gray-200"
                >
                  <h4 className="font-medium text-gray-700 mb-2">Assessment Criteria</h4>
                  <div className="space-y-2">
                    {dimension.criteria.map((criterion) => (
                      <div key={criterion.id} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">{criterion.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{criterion.score.toFixed(1)}</span>
                          <div className={`w-2 h-2 rounded-full ${
                            criterion.status === 'excellent' ? 'bg-green-500' :
                            criterion.status === 'good' ? 'bg-yellow-500' : 'bg-red-500'
                          }`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    ))}
  </div>
);

// Assessment Criteria Component
const AssessmentCriteria: React.FC<{ dimensions: QualityDimension[] }> = ({ dimensions }) => (
  <div className="space-y-6">
    {dimensions.map((dimension, dimIndex) => (
      <Card key={dimension.id}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-500" />
            {dimension.name} Criteria
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dimension.criteria.map((criterion, critIndex) => (
              <motion.div
                key={criterion.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (dimIndex * dimension.criteria.length + critIndex) * 0.1 }}
                className={`p-4 rounded-lg border-2 ${
                  criterion.status === 'excellent' ? 'border-green-200 bg-green-50' :
                  criterion.status === 'good' ? 'border-yellow-200 bg-yellow-50' :
                  'border-red-200 bg-red-50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{criterion.name}</h4>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    criterion.status === 'excellent' ? 'bg-green-100 text-green-800' :
                    criterion.status === 'good' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {criterion.status.replace('_', ' ')}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Current Score:</span>
                    <span className="font-medium">{criterion.score.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Threshold:</span>
                    <span className="font-medium">{criterion.threshold}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Method:</span> {criterion.measuringMethod}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
);

// Business Impact Component
const BusinessImpact: React.FC<{ metrics: BusinessMetric[] }> = ({ metrics }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    {metrics.map((metric, index) => (
      <motion.div
        key={metric.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{metric.name}</span>
              <div className={`flex items-center gap-1 ${
                metric.trend === 'up' ? 'text-green-600' :
                metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {metric.trend === 'up' ? <TrendingUp className="w-4 h-4" /> :
                 metric.trend === 'down' ? <TrendingUp className="w-4 h-4 rotate-180" /> :
                 <Activity className="w-4 h-4" />}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {metric.value}
              </div>
              <p className="text-sm text-gray-600">{metric.impact}</p>
              <div className={`mt-2 text-xs font-medium ${
                metric.trend === 'up' ? 'text-green-600' :
                metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {metric.trend === 'up' ? 'Positive Impact' :
                 metric.trend === 'down' ? 'Improvement Needed' : 'Stable'}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    ))}
  </div>
);