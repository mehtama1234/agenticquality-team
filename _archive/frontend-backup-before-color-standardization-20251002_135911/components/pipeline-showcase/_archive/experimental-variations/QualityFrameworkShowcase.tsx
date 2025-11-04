import React, { useState } from 'react';

import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Award,
  BarChart3,
  CheckSquare,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Edit2,
  Eye,
  FileText,
  Gauge,
  GitBranch,
  Layers,
  Plus,
  Settings,
  Shield,
  Sliders,
  Target,
  Trash2,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

interface QualityMetric {
  id: string;
  name: string;
  description: string;
  category: 'accuracy' | 'completeness' | 'consistency' | 'timeliness' | 'compliance';
  threshold: {
    min: number;
    target: number;
    max?: number;
  };
  measurement: string;
  weight: number;
  automated: boolean;
  frequency: 'realtime' | 'daily' | 'weekly' | 'monthly';
}

interface QualityStage {
  id: string;
  name: string;
  description: string;
  checkpoints: {
    id: string;
    name: string;
    type: 'manual' | 'automated' | 'hybrid';
    criteria: string[];
    passRate: number;
  }[];
  metrics: string[]; // metric IDs
  order: number;
}

interface TestScenario {
  id: string;
  name: string;
  description: string;
  coverage: string[];
  expectedOutcome: string;
  severity: 'critical' | 'major' | 'minor';
  automated: boolean;
}

const mockMetrics: QualityMetric[] = [
  {
    id: 'm1',
    name: 'Bounding Box Accuracy',
    description: 'IoU score for object detection annotations',
    category: 'accuracy',
    threshold: { min: 0.75, target: 0.85, max: 1.0 },
    measurement: 'Intersection over Union (IoU)',
    weight: 0.25,
    automated: true,
    frequency: 'realtime',
  },
  {
    id: 'm2',
    name: 'Label Consistency',
    description: 'Consistency of labels across similar objects',
    category: 'consistency',
    threshold: { min: 0.9, target: 0.95 },
    measurement: 'Percentage of consistent labels',
    weight: 0.2,
    automated: true,
    frequency: 'daily',
  },
  {
    id: 'm3',
    name: 'Annotation Completeness',
    description: 'All required objects are annotated',
    category: 'completeness',
    threshold: { min: 0.98, target: 0.995 },
    measurement: 'Percentage of annotated objects',
    weight: 0.15,
    automated: false,
    frequency: 'realtime',
  },
  {
    id: 'm4',
    name: 'Review Turnaround Time',
    description: 'Time from submission to review completion',
    category: 'timeliness',
    threshold: { min: 48, target: 24, max: 72 },
    measurement: 'Hours',
    weight: 0.1,
    automated: true,
    frequency: 'realtime',
  },
  {
    id: 'm5',
    name: 'HIPAA Compliance',
    description: 'Adherence to healthcare data privacy standards',
    category: 'compliance',
    threshold: { min: 1.0, target: 1.0 },
    measurement: 'Pass/Fail',
    weight: 0.3,
    automated: false,
    frequency: 'weekly',
  },
];

const mockStages: QualityStage[] = [
  {
    id: 's1',
    name: 'Initial Annotation',
    description: 'First-pass annotation by primary annotators',
    order: 1,
    metrics: ['m1', 'm3'],
    checkpoints: [
      {
        id: 'c1',
        name: 'Format Validation',
        type: 'automated',
        criteria: ['Valid file format', 'Correct image dimensions', 'Required metadata present'],
        passRate: 0.95,
      },
      {
        id: 'c2',
        name: 'Basic Quality Check',
        type: 'automated',
        criteria: [
          'Minimum bounding box size',
          'No overlapping annotations',
          'Valid label categories',
        ],
        passRate: 0.9,
      },
    ],
  },
  {
    id: 's2',
    name: 'Peer Review',
    description: 'Cross-validation by experienced annotators',
    order: 2,
    metrics: ['m1', 'm2', 'm3'],
    checkpoints: [
      {
        id: 'c3',
        name: 'Accuracy Verification',
        type: 'manual',
        criteria: ['Correct object boundaries', 'Accurate labels', 'No missed objects'],
        passRate: 0.85,
      },
      {
        id: 'c4',
        name: 'Consistency Check',
        type: 'hybrid',
        criteria: ['Label consistency', 'Annotation style consistency', 'Edge case handling'],
        passRate: 0.88,
      },
    ],
  },
  {
    id: 's3',
    name: 'Final Validation',
    description: 'Senior reviewer approval and compliance check',
    order: 3,
    metrics: ['m1', 'm2', 'm3', 'm4', 'm5'],
    checkpoints: [
      {
        id: 'c5',
        name: 'Compliance Verification',
        type: 'manual',
        criteria: ['HIPAA compliance', 'Data anonymization', 'Audit trail complete'],
        passRate: 1.0,
      },
      {
        id: 'c6',
        name: 'Final Quality Gate',
        type: 'automated',
        criteria: ['All metrics above threshold', 'No critical issues', 'Documentation complete'],
        passRate: 0.95,
      },
    ],
  },
];

const mockTestScenarios: TestScenario[] = [
  {
    id: 't1',
    name: 'Edge Case: Partial Occlusion',
    description: 'Test annotation accuracy when objects are partially hidden',
    coverage: ['Bounding Box Accuracy', 'Annotation Completeness'],
    expectedOutcome: 'Annotator should mark visible portion with occlusion flag',
    severity: 'major',
    automated: false,
  },
  {
    id: 't2',
    name: 'High Volume Processing',
    description: 'Test system performance with 1000+ images',
    coverage: ['Review Turnaround Time', 'System Stability'],
    expectedOutcome: 'Maintain <24h turnaround with no quality degradation',
    severity: 'critical',
    automated: true,
  },
  {
    id: 't3',
    name: 'Label Ambiguity Resolution',
    description: 'Test handling of ambiguous object categories',
    coverage: ['Label Consistency', 'Peer Review Process'],
    expectedOutcome: 'Clear escalation path and consistent decisions',
    severity: 'major',
    automated: false,
  },
];

export const QualityFrameworkShowcase: React.FC = () => {
  const [selectedMetric, setSelectedMetric] = useState<QualityMetric>(mockMetrics[0]);
  const [selectedStage, setSelectedStage] = useState<QualityStage>(mockStages[0]);
  const [editingThreshold, setEditingThreshold] = useState(false);
  const [showTestScenarios, setShowTestScenarios] = useState(false);

  const getCategoryIcon = (category: QualityMetric['category']) => {
    switch (category) {
      case 'accuracy':
        return <Target className="w-4 h-4" />;
      case 'completeness':
        return <CheckSquare className="w-4 h-4" />;
      case 'consistency':
        return <GitBranch className="w-4 h-4" />;
      case 'timeliness':
        return <Clock className="w-4 h-4" />;
      case 'compliance':
        return <Shield className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: QualityMetric['category']) => {
    switch (category) {
      case 'accuracy':
        return 'text-purple-600 bg-purple-50';
      case 'completeness':
        return 'text-purple-600 bg-purple-50';
      case 'consistency':
        return 'text-purple-600 bg-purple-50';
      case 'timeliness':
        return 'text-purple-600 bg-purple-50';
      case 'compliance':
        return 'text-purple-600 bg-purple-50';
    }
  };

  const getCheckpointTypeColor = (type: 'manual' | 'automated' | 'hybrid') => {
    switch (type) {
      case 'automated':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'manual':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'hybrid':
        return 'text-purple-600 bg-purple-50 border-purple-200';
    }
  };

  const totalWeight = mockMetrics.reduce((sum, m) => sum + m.weight, 0);

  return (
    <div className="space-y-6">
      {/* Overview */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Quality Framework Generation</h3>
            <p className="text-gray-600">
              Comprehensive quality system with {mockMetrics.length} metrics and {mockStages.length}{' '}
              validation stages
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowTestScenarios(!showTestScenarios)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                showTestScenarios ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <Zap className="w-4 h-4" />
              Test Scenarios ({mockTestScenarios.length})
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors">
              <Download className="w-4 h-4" />
              Export Framework
            </button>
          </div>
        </div>

        {/* Framework Stats */}
        <div className="grid grid-cols-5 gap-4">
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Gauge className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockMetrics.length}</p>
            <p className="text-sm text-gray-600">Quality Metrics</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Layers className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStages.length}</p>
            <p className="text-sm text-gray-600">Validation Stages</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <CheckSquare className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {mockStages.reduce((sum, s) => sum + s.checkpoints.length, 0)}
            </p>
            <p className="text-sm text-gray-600">Checkpoints</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Activity className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {Math.round(
                (mockMetrics.filter((m) => m.automated).length / mockMetrics.length) * 100
              )}
              %
            </p>
            <p className="text-sm text-gray-600">Automated</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Award className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">95%</p>
            <p className="text-sm text-gray-600">Target Quality</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Metrics List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Quality Metrics */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Quality Metrics
              </h4>
              <button className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {mockMetrics.map((metric) => (
                <motion.div
                  key={metric.id}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => setSelectedMetric(metric)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedMetric?.id === metric.id
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${getCategoryColor(metric.category)}`}>
                      {getCategoryIcon(metric.category)}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h5 className="font-semibold text-gray-900">{metric.name}</h5>
                          <p className="text-sm text-gray-600">{metric.description}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium text-purple-600">
                            {Math.round(metric.weight * 100)}% weight
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500">Target:</span>
                          <p className="font-medium text-gray-900">
                            {metric.measurement === 'Hours'
                              ? `${metric.threshold.target}h`
                              : metric.measurement === 'Pass/Fail'
                                ? 'Pass'
                                : `${(metric.threshold.target * 100).toFixed(0)}%`}
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-500">Minimum:</span>
                          <p className="font-medium text-gray-900">
                            {metric.measurement === 'Hours'
                              ? `${metric.threshold.min}h`
                              : metric.measurement === 'Pass/Fail'
                                ? 'Pass'
                                : `${(metric.threshold.min * 100).toFixed(0)}%`}
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-500">Frequency:</span>
                          <p className="font-medium text-gray-900">{metric.frequency}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 mt-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            metric.automated
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {metric.automated ? 'Automated' : 'Manual'}
                        </span>
                        <span className="px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-700">
                          {metric.measurement}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Validation Stages */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Layers className="w-5 h-5" />
              Validation Stages
            </h4>

            <div className="space-y-4">
              {mockStages.map((stage, idx) => (
                <motion.div
                  key={stage.id}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => setSelectedStage(stage)}
                  className={`relative p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedStage?.id === stage.id
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {/* Stage Number */}
                  <div className="absolute -left-4 top-4 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {stage.order}
                  </div>

                  <div className="ml-4">
                    <div className="mb-2">
                      <h5 className="font-semibold text-gray-900">{stage.name}</h5>
                      <p className="text-sm text-gray-600">{stage.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Checkpoints:</p>
                        <div className="flex flex-wrap gap-2">
                          {stage.checkpoints.map((checkpoint) => (
                            <span
                              key={checkpoint.id}
                              className={`px-2 py-1 rounded text-xs font-medium border ${getCheckpointTypeColor(
                                checkpoint.type
                              )}`}
                            >
                              {checkpoint.name}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Metrics tracked:</p>
                        <div className="flex flex-wrap gap-2">
                          {stage.metrics.map((metricId) => {
                            const metric = mockMetrics.find((m) => m.id === metricId);
                            return (
                              metric && (
                                <span
                                  key={metricId}
                                  className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-700"
                                >
                                  {metric.name}
                                </span>
                              )
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Connection to next stage */}
                  {idx < mockStages.length - 1 && (
                    <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gray-300" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Details Panel */}
        <div className="space-y-4">
          {/* Selected Metric Details */}
          {selectedMetric && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-gray-900">Metric Configuration</h4>
                <button
                  onClick={() => setEditingThreshold(!editingThreshold)}
                  className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600">Metric Name</label>
                  <p className="font-medium text-gray-900">{selectedMetric.name}</p>
                </div>

                <div>
                  <label className="text-sm text-gray-600">Weight in Overall Score</label>
                  <div className="mt-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900">
                        {Math.round(selectedMetric.weight * 100)}%
                      </span>
                      <span className="text-xs text-gray-500">
                        ({selectedMetric.weight} of {totalWeight.toFixed(2)})
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-purple-600"
                        style={{ width: `${(selectedMetric.weight / totalWeight) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {editingThreshold ? (
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-gray-600">Target Threshold</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        defaultValue={selectedMetric.threshold.target * 100}
                        className="w-full mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Minimum Threshold</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        defaultValue={selectedMetric.threshold.min * 100}
                        className="w-full mt-1"
                      />
                    </div>
                    <button
                      onClick={() => setEditingThreshold(false)}
                      className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Save Changes
                    </button>
                  </div>
                ) : (
                  <div>
                    <label className="text-sm text-gray-600">Thresholds</label>
                    <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Minimum:</span>
                        <span className="font-medium text-purple-600">
                          {selectedMetric.measurement === 'Hours'
                            ? `${selectedMetric.threshold.min}h`
                            : selectedMetric.measurement === 'Pass/Fail'
                              ? 'Pass'
                              : `${(selectedMetric.threshold.min * 100).toFixed(0)}%`}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm mt-1">
                        <span className="text-gray-600">Target:</span>
                        <span className="font-medium text-purple-600">
                          {selectedMetric.measurement === 'Hours'
                            ? `${selectedMetric.threshold.target}h`
                            : selectedMetric.measurement === 'Pass/Fail'
                              ? 'Pass'
                              : `${(selectedMetric.threshold.target * 100).toFixed(0)}%`}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <button className="flex-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors flex items-center justify-center gap-2">
                    <Copy className="w-4 h-4" />
                    Duplicate
                  </button>
                  <button className="flex-1 px-3 py-2 bg-purple-100 hover:bg-purple-200 rounded-lg text-sm font-medium text-purple-700 transition-colors flex items-center justify-center gap-2">
                    <Trash2 className="w-4 h-4" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Test Scenarios */}
          {showTestScenarios && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Test Scenarios
              </h4>

              <div className="space-y-3">
                {mockTestScenarios.map((scenario) => (
                  <div
                    key={scenario.id}
                    className="p-3 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h5 className="font-medium text-gray-900">{scenario.name}</h5>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          scenario.severity === 'critical'
                            ? 'bg-purple-100 text-purple-700'
                            : scenario.severity === 'major'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-purple-100 text-purple-700'
                        }`}
                      >
                        {scenario.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{scenario.description}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Target className="w-3 h-3" />
                        {scenario.coverage.length} metrics
                      </span>
                      <span
                        className={`flex items-center gap-1 ${
                          scenario.automated ? 'text-purple-600' : 'text-gray-600'
                        }`}
                      >
                        <Settings className="w-3 h-3" />
                        {scenario.automated ? 'Automated' : 'Manual'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <button className="mt-4 w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
                Run All Tests
              </button>
            </div>
          )}

          {/* Quick Actions */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <button className="w-full px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <FileText className="w-4 h-4" />
              Generate SOP Document
            </button>
            <button className="w-full px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <Users className="w-4 h-4" />
              Create Training Materials
            </button>
            <button className="w-full px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Simulate Quality Trends
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
