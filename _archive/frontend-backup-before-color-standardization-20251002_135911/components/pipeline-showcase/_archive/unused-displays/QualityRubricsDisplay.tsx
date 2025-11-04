import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Database,
  FileCheck,
  GitBranch,
  Info,
  Shield,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

import {
  ClarityAccordion,
  ClarityAlert,
  ClarityBadge,
  ClarityCard,
  ClarityMetric,
  ClarityProgressiveDisclosure,
  ClaritySection,
} from '../../ui/clarity';

interface QualityDimension {
  name: string;
  description: string;
  weight: number;
  threshold: number;
  icon: React.ElementType;
  color: string;
}

interface QualityRubric {
  id: string;
  name: string;
  description: string;
  scoringMethod: 'percentage' | 'points' | 'scale';
  maxScore: number;
  dimensions: QualityDimension[];
  levels: {
    name: string;
    minScore: number;
    maxScore: number;
    color: string;
    description: string;
  }[];
  thresholds: {
    passing: number;
    excellent: number;
  };
  linkedAgents: string[];
}

interface QualityRubricsDisplayProps {
  rubrics?: QualityRubric[];
  extractionResults?: any;
}

// Mock data for demonstration
const mockRubrics: QualityRubric[] = [
  {
    id: 'accuracy-rubric',
    name: 'Annotation Accuracy Rubric',
    description:
      'Measures the precision and correctness of annotations across different data types',
    scoringMethod: 'percentage',
    maxScore: 100,
    dimensions: [
      {
        name: 'Label Accuracy',
        description: 'Correctness of assigned labels',
        weight: 40,
        threshold: 95,
        icon: Target,
        color: 'text-purple-600',
      },
      {
        name: 'Boundary Precision',
        description: 'Accuracy of bounding boxes or segmentation',
        weight: 30,
        threshold: 90,
        icon: GitBranch,
        color: 'text-purple-600',
      },
      {
        name: 'Consistency',
        description: 'Consistency across similar items',
        weight: 20,
        threshold: 85,
        icon: Shield,
        color: 'text-purple-600',
      },
      {
        name: 'Completeness',
        description: 'All required fields are annotated',
        weight: 10,
        threshold: 98,
        icon: FileCheck,
        color: 'text-purple-600',
      },
    ],
    levels: [
      {
        name: 'Below Standard',
        minScore: 0,
        maxScore: 89,
        color: 'bg-purple-100 text-purple-700',
        description: 'Requires immediate improvement',
      },
      {
        name: 'Meets Standard',
        minScore: 90,
        maxScore: 94,
        color: 'bg-purple-100 text-purple-700',
        description: 'Acceptable quality level',
      },
      {
        name: 'Exceeds Standard',
        minScore: 95,
        maxScore: 100,
        color: 'bg-purple-100 text-purple-700',
        description: 'Exceptional quality',
      },
    ],
    thresholds: {
      passing: 90,
      excellent: 95,
    },
    linkedAgents: ['quality-validator', 'accuracy-checker', 'consistency-monitor'],
  },
  {
    id: 'speed-rubric',
    name: 'Processing Speed Rubric',
    description: 'Evaluates the efficiency and speed of annotation processing',
    scoringMethod: 'scale',
    maxScore: 10,
    dimensions: [
      {
        name: 'Task Completion Time',
        description: 'Time taken to complete individual tasks',
        weight: 50,
        threshold: 8,
        icon: Clock,
        color: 'text-purple-600',
      },
      {
        name: 'Throughput',
        description: 'Number of items processed per hour',
        weight: 30,
        threshold: 7,
        icon: Zap,
        color: 'text-purple-600',
      },
      {
        name: 'Queue Management',
        description: 'Efficiency in handling task queues',
        weight: 20,
        threshold: 8,
        icon: Database,
        color: 'text-purple-600',
      },
    ],
    levels: [
      {
        name: 'Slow',
        minScore: 0,
        maxScore: 5,
        color: 'bg-purple-100 text-purple-700',
        description: 'Significantly below target speed',
      },
      {
        name: 'Acceptable',
        minScore: 6,
        maxScore: 8,
        color: 'bg-purple-100 text-purple-700',
        description: 'Within acceptable range',
      },
      {
        name: 'Fast',
        minScore: 9,
        maxScore: 10,
        color: 'bg-purple-100 text-purple-700',
        description: 'Exceeds speed targets',
      },
    ],
    thresholds: {
      passing: 6,
      excellent: 9,
    },
    linkedAgents: ['speed-optimizer', 'performance-monitor', 'bottleneck-detector'],
  },
  {
    id: 'compliance-rubric',
    name: 'Regulatory Compliance Rubric',
    description: 'Ensures adherence to industry regulations and standards',
    scoringMethod: 'points',
    maxScore: 100,
    dimensions: [
      {
        name: 'Data Privacy',
        description: 'Compliance with data protection regulations',
        weight: 35,
        threshold: 95,
        icon: Shield,
        color: 'text-purple-600',
      },
      {
        name: 'Audit Trail',
        description: 'Completeness of audit documentation',
        weight: 25,
        threshold: 100,
        icon: FileCheck,
        color: 'text-purple-600',
      },
      {
        name: 'Industry Standards',
        description: 'Adherence to sector-specific requirements',
        weight: 25,
        threshold: 90,
        icon: Award,
        color: 'text-purple-600',
      },
      {
        name: 'Quality Controls',
        description: 'Implementation of required quality checks',
        weight: 15,
        threshold: 95,
        icon: BarChart3,
        color: 'text-purple-600',
      },
    ],
    levels: [
      {
        name: 'Non-Compliant',
        minScore: 0,
        maxScore: 79,
        color: 'bg-purple-100 text-purple-700',
        description: 'Critical compliance issues',
      },
      {
        name: 'Partially Compliant',
        minScore: 80,
        maxScore: 94,
        color: 'bg-purple-100 text-purple-700',
        description: 'Minor gaps identified',
      },
      {
        name: 'Fully Compliant',
        minScore: 95,
        maxScore: 100,
        color: 'bg-purple-100 text-purple-700',
        description: 'All requirements met',
      },
    ],
    thresholds: {
      passing: 95,
      excellent: 100,
    },
    linkedAgents: ['compliance-checker', 'audit-generator', 'regulation-monitor'],
  },
];

export const QualityRubricsDisplay: React.FC<QualityRubricsDisplayProps> = ({
  rubrics = mockRubrics,
  extractionResults,
}) => {
  const [selectedRubric, setSelectedRubric] = useState<string | null>(null);
  const [expandedDimensions, setExpandedDimensions] = useState<Set<string>>(new Set());

  const toggleDimension = (dimensionId: string) => {
    setExpandedDimensions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(dimensionId)) {
        newSet.delete(dimensionId);
      } else {
        newSet.add(dimensionId);
      }
      return newSet;
    });
  };

  const calculateScoreColor = (score: number, thresholds: QualityRubric['thresholds']) => {
    if (score >= thresholds.excellent) return 'text-purple-600';
    if (score >= thresholds.passing) return 'text-purple-600';
    return 'text-purple-600';
  };

  return (
    <ClaritySection
      title="Quality Rubrics Framework"
      description="Comprehensive quality measurement system with multi-dimensional scoring"
      icon={<Award className="w-5 h-5" />}
    >
      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <ClarityMetric
          label="Total Rubrics"
          value={rubrics.length}
          change={{ value: 2 }}
          icon={<Award className="w-5 h-5" />}
        />
        <ClarityMetric
          label="Quality Dimensions"
          value={rubrics.reduce((sum, r) => sum + r.dimensions.length, 0)}
          icon={<GitBranch className="w-5 h-5" />}
        />
        <ClarityMetric
          label="Linked AI Agents"
          value={rubrics.reduce((sum, r) => sum + r.linkedAgents.length, 0)}
          icon={<Users className="w-5 h-5" />}
        />
        <ClarityMetric
          label="Avg. Passing Threshold"
          value={`${Math.round(rubrics.reduce((sum, r) => sum + r.thresholds.passing, 0) / rubrics.length)}%`}
          icon={<Target className="w-5 h-5" />}
        />
      </div>

      {/* Rubrics Grid */}
      <div className="space-y-6">
        {rubrics.map((rubric, index) => (
          <motion.div
            key={rubric.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <ClarityCard
              title={rubric.name}
              highlight={selectedRubric === rubric.id}
              onClick={() => setSelectedRubric(selectedRubric === rubric.id ? null : rubric.id)}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{rubric.name}</h3>
                    <p className="text-gray-600">{rubric.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <ClarityBadge variant="primary">
                      {rubric.scoringMethod === 'percentage'
                        ? 'Percentage'
                        : rubric.scoringMethod === 'points'
                          ? 'Points'
                          : 'Scale'}
                    </ClarityBadge>
                    <ChevronRight
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        selectedRubric === rubric.id ? 'rotate-90' : ''
                      }`}
                    />
                  </div>
                </div>

                {/* Quick Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Max Score</p>
                    <p className="text-lg font-semibold">{rubric.maxScore}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Dimensions</p>
                    <p className="text-lg font-semibold">{rubric.dimensions.length}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Passing</p>
                    <p
                      className={`text-lg font-semibold ${calculateScoreColor(rubric.thresholds.passing, rubric.thresholds)}`}
                    >
                      {rubric.thresholds.passing}
                      {rubric.scoringMethod === 'percentage' ? '%' : ''}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Excellent</p>
                    <p
                      className={`text-lg font-semibold ${calculateScoreColor(rubric.thresholds.excellent, rubric.thresholds)}`}
                    >
                      {rubric.thresholds.excellent}
                      {rubric.scoringMethod === 'percentage' ? '%' : ''}
                    </p>
                  </div>
                </div>

                {/* Performance Levels */}
                <div className="flex gap-1 mb-4">
                  {rubric.levels.map((level, levelIndex) => (
                    <div
                      key={levelIndex}
                      className={`flex-1 p-2 rounded text-center text-sm ${level.color}`}
                      title={level.description}
                    >
                      <p className="font-medium">{level.name}</p>
                      <p className="text-xs opacity-75">
                        {level.minScore}-{level.maxScore}
                        {rubric.scoringMethod === 'percentage' ? '%' : ''}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Linked Agents */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-gray-600">Linked Agents:</span>
                  {rubric.linkedAgents.map((agent, agentIndex) => (
                    <ClarityBadge key={agentIndex} variant="default" size="sm">
                      {agent}
                    </ClarityBadge>
                  ))}
                </div>
              </div>

              {/* Expanded Details */}
              <AnimatePresence>
                {selectedRubric === rubric.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="border-t border-gray-200"
                  >
                    <div className="p-6">
                      <h4 className="font-semibold text-gray-900 mb-4">Quality Dimensions</h4>
                      <div className="space-y-4">
                        {rubric.dimensions.map((dimension, dimIndex) => {
                          const dimensionKey = `${rubric.id}-${dimIndex}`;
                          const isExpanded = expandedDimensions.has(dimensionKey);

                          return (
                            <div key={dimIndex} className="border border-gray-200 rounded-lg">
                              <button
                                className="w-full p-4 text-left hover:bg-gray-50 flex items-center justify-between"
                                onClick={() => toggleDimension(dimensionKey)}
                              >
                                <div className="flex items-center gap-3">
                                  <dimension.icon className={`w-5 h-5 ${dimension.color}`} />
                                  <span className="font-medium">{dimension.name}</span>
                                  <ClarityBadge variant="default" size="sm">
                                    {dimension.weight}% weight
                                  </ClarityBadge>
                                </div>
                                <ChevronDown
                                  className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                />
                              </button>

                              {isExpanded && (
                                <div className="px-4 pb-4 space-y-3">
                                  <p className="text-gray-600">{dimension.description}</p>

                                  <div className="bg-gray-50 rounded-lg p-4">
                                    <div className="flex justify-between items-center mb-2">
                                      <span className="text-sm text-gray-600">Threshold</span>
                                      <span className="font-semibold text-gray-900">
                                        {dimension.threshold}
                                        {rubric.scoringMethod === 'percentage' ? '%' : ''}
                                      </span>
                                    </div>

                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                      <div
                                        className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full"
                                        style={{
                                          width: `${(dimension.threshold / rubric.maxScore) * 100}%`,
                                        }}
                                      />
                                    </div>
                                  </div>

                                  <ClarityAlert type="info" title="Weight Information" message={`This dimension contributes ${dimension.weight}% to the overall score`} />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Scoring Formula */}
                      <div className="mt-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4">
                        <h5 className="font-medium text-gray-900 mb-2">Scoring Formula</h5>
                        <p className="text-sm text-gray-700 font-mono">
                          Overall Score = Σ (Dimension Score × Weight) / 100
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </ClarityCard>
          </motion.div>
        ))}
      </div>

      {/* Integration Guide */}
      <div className="mt-8">
        <ClarityAlert type="info" title="Quality Rubric Integration" message="These rubrics are automatically applied by linked AI agents during the annotation workflow. Scores are calculated in real-time and used to trigger quality interventions when thresholds are not met." />
      </div>
    </ClaritySection>
  );
};

export default QualityRubricsDisplay;
