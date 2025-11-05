/**
 * Quality Rubrics Dashboard
 *
 * Shows dynamic quality scoring, violation tracking, context-aware penalties,
 * and client-driven adjustments across all use-cases in simple language
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Users,
  Brain,
  Target,
  Shield,
  Clock,
  DollarSign,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Minus,
  Activity,
  Settings,
  Zap,
  Flame,
  Star,
  Repeat,
  TrendingDown as PatternIcon,
  AlertTriangle as ExclamationTriangle,
  Filter,
  Award,
  Calendar,
  Timer,
  Layers,
  Gauge,
  AlertOctagon,
  Lightbulb,
  Crosshair,
  FileText,
  Search,
  Tag,
  Hash,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface QualityRubric {
  id: string;
  useCase: string;
  errorType: string;
  basePenalty: number;
  isCritical: boolean;
  contextualPenalties: {
    context: string;
    adjustedPenalty: number;
    trigger: string;
  }[];
  recentViolations: number;
  trend: 'up' | 'down' | 'stable';
}

interface QualityViolation {
  id: string;
  useCase: string;
  errorType: string;
  detectedBy: 'AI' | 'Human' | 'Client';
  agentName: string;
  context: string;
  basePenalty: number;
  actualPenalty: number;
  reason: string;
  timestamp: string;
  isPattern: boolean;
  patternCount?: number;
}

interface UseCaseMetrics {
  useCase: string;
  totalScore: number;
  maxScore: number;
  violationCount: number;
  criticalViolations: number;
  aiAccuracy: number;
  humanAccuracy: number;
  clientSatisfaction: number;
  costEfficiency: number;
  trend: 'improving' | 'declining' | 'stable';
}

export const QualityRubricsDashboard: React.FC = () => {
  const [selectedUseCase, setSelectedUseCase] = useState<string>('all');
  const [timeframe, setTimeframe] = useState<string>('today');

  // Use Cases from the Excel analysis
  const useCaseMetrics: UseCaseMetrics[] = [
    {
      useCase: 'Legal Contract Annotation',
      totalScore: 8730,
      maxScore: 10000,
      violationCount: 127,
      criticalViolations: 8,
      aiAccuracy: 89.2,
      humanAccuracy: 96.5,
      clientSatisfaction: 94.8,
      costEfficiency: 87.3,
      trend: 'improving'
    },
    {
      useCase: 'Sports Video Annotation',
      totalScore: 9240,
      maxScore: 10000,
      violationCount: 76,
      criticalViolations: 3,
      aiAccuracy: 92.1,
      humanAccuracy: 98.2,
      clientSatisfaction: 96.7,
      costEfficiency: 82.4,
      trend: 'stable'
    },
    {
      useCase: 'Medical Image Analysis',
      totalScore: 9580,
      maxScore: 10000,
      violationCount: 42,
      criticalViolations: 1,
      aiAccuracy: 96.8,
      humanAccuracy: 99.1,
      clientSatisfaction: 98.9,
      costEfficiency: 91.2,
      trend: 'improving'
    }
  ];

  // Quality Rubrics based on Excel data
  const qualityRubrics: QualityRubric[] = [
    {
      id: 'legal_missing_obligation',
      useCase: 'Legal Contract Annotation',
      errorType: 'Missing contract obligation',
      basePenalty: 40,
      isCritical: true,
      contextualPenalties: [
        {
          context: 'Payment terms missing',
          adjustedPenalty: 50,
          trigger: 'Client complaint about payments'
        },
        {
          context: 'Termination clause missing',
          adjustedPenalty: 45,
          trigger: 'Legal dispute risk identified'
        }
      ],
      recentViolations: 8,
      trend: 'down'
    },
    {
      id: 'legal_misinterpreted_clause',
      useCase: 'Legal Contract Annotation',
      errorType: 'Misunderstood what clause means',
      basePenalty: 25,
      isCritical: true,
      contextualPenalties: [
        {
          context: 'Liability clauses',
          adjustedPenalty: 35,
          trigger: 'High-risk contract type'
        },
        {
          context: 'Intellectual property clauses',
          adjustedPenalty: 40,
          trigger: 'Tech company contracts'
        }
      ],
      recentViolations: 15,
      trend: 'stable'
    },
    {
      id: 'legal_wrong_entity',
      useCase: 'Legal Contract Annotation',
      errorType: 'Wrong company or person name',
      basePenalty: 20,
      isCritical: true,
      contextualPenalties: [
        {
          context: 'Main contracting party',
          adjustedPenalty: 30,
          trigger: 'Primary entity in agreement'
        },
        {
          context: 'Subsidiary or affiliate',
          adjustedPenalty: 25,
          trigger: 'Corporate structure complexity'
        }
      ],
      recentViolations: 23,
      trend: 'up'
    },
    {
      id: 'sports_missing_goal',
      useCase: 'Sports Video Annotation',
      errorType: 'Missed a goal or score',
      basePenalty: 50,
      isCritical: true,
      contextualPenalties: [
        {
          context: 'Championship game goal',
          adjustedPenalty: 100,
          trigger: 'High-value broadcast content'
        },
        {
          context: 'Regular season goal',
          adjustedPenalty: 50,
          trigger: 'Standard game importance'
        }
      ],
      recentViolations: 3,
      trend: 'down'
    },
    {
      id: 'sports_lost_player_track',
      useCase: 'Sports Video Annotation',
      errorType: 'Lost track of player during game',
      basePenalty: 20,
      isCritical: true,
      contextualPenalties: [
        {
          context: 'Star player (MVP candidate)',
          adjustedPenalty: 35,
          trigger: 'High-profile athlete tracking'
        },
        {
          context: 'Regular player',
          adjustedPenalty: 20,
          trigger: 'Standard player importance'
        }
      ],
      recentViolations: 12,
      trend: 'stable'
    },
    {
      id: 'sports_wrong_action',
      useCase: 'Sports Video Annotation',
      errorType: 'Wrong type of action labeled',
      basePenalty: 20,
      isCritical: false,
      contextualPenalties: [
        {
          context: 'Scoring play misidentified',
          adjustedPenalty: 40,
          trigger: 'Critical game moment'
        },
        {
          context: 'Regular play misidentified',
          adjustedPenalty: 20,
          trigger: 'Non-critical moment'
        }
      ],
      recentViolations: 18,
      trend: 'down'
    },
    {
      id: 'medical_wrong_diagnosis',
      useCase: 'Medical Image Analysis',
      errorType: 'Incorrect diagnosis suggestion',
      basePenalty: 100,
      isCritical: true,
      contextualPenalties: [
        {
          context: 'Cancer misdiagnosis',
          adjustedPenalty: 200,
          trigger: 'Life-threatening condition'
        },
        {
          context: 'Benign condition misdiagnosis',
          adjustedPenalty: 100,
          trigger: 'Standard diagnostic error'
        }
      ],
      recentViolations: 1,
      trend: 'down'
    },
    {
      id: 'medical_missed_anomaly',
      useCase: 'Medical Image Analysis',
      errorType: 'Missed abnormality in scan',
      basePenalty: 80,
      isCritical: true,
      contextualPenalties: [
        {
          context: 'Emergency scan',
          adjustedPenalty: 120,
          trigger: 'Urgent care situation'
        },
        {
          context: 'Routine screening',
          adjustedPenalty: 80,
          trigger: 'Preventive care context'
        }
      ],
      recentViolations: 4,
      trend: 'stable'
    }
  ];

  // Recent Quality Violations
  const recentViolations: QualityViolation[] = [
    {
      id: 'violation_001',
      useCase: 'Legal Contract Annotation',
      errorType: 'Missing contract obligation',
      detectedBy: 'Client',
      agentName: 'Legal_NER_Expert_v3',
      context: 'Payment terms missing in tech licensing agreement',
      basePenalty: 40,
      actualPenalty: 50,
      reason: 'Client complained about missing payment schedule - increased penalty',
      timestamp: '2024-01-15T14:30:00Z',
      isPattern: true,
      patternCount: 3
    },
    {
      id: 'violation_002',
      useCase: 'Sports Video Annotation',
      errorType: 'Lost track of player during game',
      detectedBy: 'Human',
      agentName: 'Player_Detector_YOLO',
      context: 'Lost tracking of MVP candidate during crucial play',
      basePenalty: 20,
      actualPenalty: 35,
      reason: 'Star player tracking failure - penalty increased due to importance',
      timestamp: '2024-01-15T14:25:00Z',
      isPattern: false
    },
    {
      id: 'violation_003',
      useCase: 'Legal Contract Annotation',
      errorType: 'Wrong company or person name',
      detectedBy: 'Human',
      agentName: 'HW_Legal_Expert_2847',
      context: 'Confused subsidiary with parent company in merger agreement',
      basePenalty: 20,
      actualPenalty: 25,
      reason: 'Corporate structure complexity - slight penalty increase',
      timestamp: '2024-01-15T14:20:00Z',
      isPattern: true,
      patternCount: 5
    },
    {
      id: 'violation_004',
      useCase: 'Medical Image Analysis',
      errorType: 'Missed abnormality in scan',
      detectedBy: 'AI',
      agentName: 'RadiologyQA_Agent_v4',
      context: 'Small nodule missed in routine chest X-ray',
      basePenalty: 80,
      actualPenalty: 80,
      reason: 'Routine screening - standard penalty applied',
      timestamp: '2024-01-15T14:15:00Z',
      isPattern: false
    },
    {
      id: 'violation_005',
      useCase: 'Sports Video Annotation',
      errorType: 'Wrong type of action labeled',
      detectedBy: 'AI',
      agentName: 'Action_Classifier_137',
      context: 'Labeled assist as regular pass during goal sequence',
      basePenalty: 20,
      actualPenalty: 40,
      reason: 'Scoring play misidentified - doubled penalty for critical moment',
      timestamp: '2024-01-15T14:10:00Z',
      isPattern: true,
      patternCount: 4
    }
  ];

  const getScoreColor = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 95) return 'text-purple-600';
    if (percentage >= 85) return 'text-purple-400';
    return 'text-purple-600';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': case 'improving': return <TrendingUp className="w-4 h-4 text-purple-600" />;
      case 'down': case 'declining': return <TrendingDown className="w-4 h-4 text-purple-600" />;
      default: return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getViolationIcon = (detectedBy: string) => {
    switch (detectedBy) {
      case 'AI': return <Brain className="w-4 h-4 text-purple-600" />;
      case 'Human': return <Users className="w-4 h-4 text-purple-600" />;
      case 'Client': return <Eye className="w-4 h-4 text-purple-400" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getUseCaseIcon = (useCase: string) => {
    switch (useCase) {
      case 'Legal Contract Annotation': return <Shield className="w-5 h-5 text-purple-600" />;
      case 'Sports Video Annotation': return <Activity className="w-5 h-5 text-purple-600" />;
      case 'Medical Image Analysis': return <Target className="w-5 h-5 text-purple-600" />;
      default: return <BarChart3 className="w-5 h-5 text-gray-600" />;
    }
  };

  const getCriticalityColor = (isCritical: boolean) => {
    return isCritical
      ? 'border-l-4 border-purple-500 bg-purple-50'
      : 'border-l-4 border-purple-500 bg-purple-50';
  };

  const getPenaltyColor = (penalty: number) => {
    if (penalty >= 100) return 'text-purple-700 bg-purple-100';
    if (penalty >= 50) return 'text-purple-600 bg-purple-50';
    if (penalty >= 30) return 'text-purple-400 bg-purple-50';
    return 'text-purple-400 bg-purple-50';
  };

  const getErrorTypeIcon = (errorType: string, useCase: string) => {
    // Legal Contract Icons
    if (useCase.includes('Legal')) {
      if (errorType.includes('Missing')) return <Search className="w-4 h-4 text-purple-600" />;
      if (errorType.includes('Misunderstood') || errorType.includes('clause')) return <Lightbulb className="w-4 h-4 text-purple-400" />;
      if (errorType.includes('Wrong') && errorType.includes('name')) return <Tag className="w-4 h-4 text-purple-600" />;
    }

    // Sports Video Icons
    if (useCase.includes('Sports')) {
      if (errorType.includes('goal') || errorType.includes('score')) return <Crosshair className="w-4 h-4 text-purple-600" />;
      if (errorType.includes('track') || errorType.includes('player')) return <Users className="w-4 h-4 text-purple-600" />;
      if (errorType.includes('action') || errorType.includes('labeled')) return <Activity className="w-4 h-4 text-purple-600" />;
    }

    // Medical Image Icons
    if (useCase.includes('Medical')) {
      if (errorType.includes('diagnosis')) return <AlertOctagon className="w-4 h-4 text-purple-600" />;
      if (errorType.includes('missed') || errorType.includes('abnormality')) return <Search className="w-4 h-4 text-purple-400" />;
    }

    return <AlertCircle className="w-4 h-4 text-gray-600" />;
  };

  const getPenaltyIcon = (penalty: number) => {
    if (penalty >= 100) return <Flame className="w-4 h-4 text-purple-600" />;
    if (penalty >= 50) return <AlertOctagon className="w-4 h-4 text-purple-500" />;
    if (penalty >= 30) return <ExclamationTriangle className="w-4 h-4 text-purple-400" />;
    return <AlertCircle className="w-4 h-4 text-purple-400" />;
  };

  const getCriticalityIcon = (isCritical: boolean) => {
    return isCritical
      ? <AlertOctagon className="w-4 h-4 text-purple-600" />
      : <AlertCircle className="w-4 h-4 text-purple-400" />;
  };

  const getPatternIcon = (isPattern: boolean, patternCount?: number) => {
    if (!isPattern) return null;

    if (patternCount && patternCount >= 5) {
      return <Flame className="w-4 h-4 text-purple-600" />;
    } else if (patternCount && patternCount >= 3) {
      return <Repeat className="w-4 h-4 text-purple-400" />;
    }
    return <PatternIcon className="w-4 h-4 text-purple-400" />;
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    return `${Math.floor(diffMins / 60)}h ago`;
  };

  const filteredViolations = selectedUseCase === 'all'
    ? recentViolations
    : recentViolations.filter(v => v.useCase === selectedUseCase);

  const filteredRubrics = selectedUseCase === 'all'
    ? qualityRubrics
    : qualityRubrics.filter(r => r.useCase === selectedUseCase);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Target className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Quality Rubrics Dashboard</h1>
              <div className="flex items-center gap-2 text-gray-600">
                <Lightbulb className="w-4 h-4" />
                <span>Dynamic scoring, violations, and smart penalties that adapt to what matters most</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <select
              value={selectedUseCase}
              onChange={(e) => setSelectedUseCase(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-md text-sm bg-white"
            >
              <option value="all">All Use Cases</option>
              <option value="Legal Contract Annotation">Legal Contracts</option>
              <option value="Sports Video Annotation">Sports Videos</option>
              <option value="Medical Image Analysis">Medical Images</option>
            </select>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
            <Activity className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-purple-700 font-medium">Live Quality Monitoring</span>
          </div>
        </div>
      </div>

      {/* Use Case Performance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {useCaseMetrics.map((useCase) => (
          <motion.div
            key={useCase.useCase}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="border-l-4 border-purple-500 hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getUseCaseIcon(useCase.useCase)}
                    <CardTitle className="text-lg">{useCase.useCase}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    {getTrendIcon(useCase.trend)}
                    <span className="text-xs text-gray-500 capitalize">{useCase.trend}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Quality Score with Visual Progress */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-purple-600" />
                      <span className="text-sm text-gray-600">Quality Score</span>
                    </div>
                    <span className={`text-lg font-bold ${getScoreColor(useCase.totalScore, useCase.maxScore)}`}>
                      {useCase.totalScore}/{useCase.maxScore}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 relative overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-purple-600 h-3 rounded-full transition-all duration-500 relative"
                      style={{ width: `${(useCase.totalScore / useCase.maxScore) * 100}%` }}
                    >
                      <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                  <div className="text-center mt-1">
                    <span className="text-xs text-gray-500">
                      {Math.round((useCase.totalScore / useCase.maxScore) * 100)}% Quality
                    </span>
                  </div>
                </div>

                {/* Metrics Grid with Icons */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <AlertCircle className="w-4 h-4 text-gray-600" />
                      <p className="text-lg font-bold text-gray-900">{useCase.violationCount}</p>
                    </div>
                    <p className="text-xs text-gray-600">Total Violations</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <XCircle className="w-4 h-4 text-purple-600" />
                      <p className="text-lg font-bold text-purple-600">{useCase.criticalViolations}</p>
                    </div>
                    <p className="text-xs text-gray-600">Critical Issues</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Brain className="w-4 h-4 text-purple-600" />
                      <p className="text-lg font-bold text-purple-600">{useCase.aiAccuracy}%</p>
                    </div>
                    <p className="text-xs text-gray-600">AI Accuracy</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Users className="w-4 h-4 text-purple-600" />
                      <p className="text-lg font-bold text-purple-600">{useCase.humanAccuracy}%</p>
                    </div>
                    <p className="text-xs text-gray-600">Human Accuracy</p>
                  </div>
                </div>

                {/* Client Satisfaction with Visual Indicator */}
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-purple-600" />
                    <span className="text-sm text-purple-800">Client Satisfaction</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-purple-600">{useCase.clientSatisfaction}%</span>
                    {useCase.clientSatisfaction >= 95 ? (
                      <CheckCircle className="w-4 h-4 text-purple-600" />
                    ) : useCase.clientSatisfaction >= 85 ? (
                      <AlertCircle className="w-4 h-4 text-purple-400" />
                    ) : (
                      <XCircle className="w-4 h-4 text-purple-600" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quality Rubrics - What Gets Penalized and Why */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-600" />
            Quality Rules - What Gets Penalized and Why
          </CardTitle>
          <p className="text-sm text-gray-600 mt-1">Dynamic penalty system that adapts based on what matters most to clients</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredRubrics.map((rubric) => (
              <motion.div
                key={rubric.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 border rounded-lg hover:shadow-md transition-all ${getCriticalityColor(rubric.isCritical)}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getErrorTypeIcon(rubric.errorType, rubric.useCase)}
                      <h3 className="font-semibold text-gray-900">{rubric.errorType}</h3>
                      <div className="flex items-center gap-1">
                        {getCriticalityIcon(rubric.isCritical)}
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          rubric.isCritical
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-purple-100 text-purple-400'
                        }`}>
                          {rubric.isCritical ? 'Critical' : 'Standard'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded text-xs">
                        {getUseCaseIcon(rubric.useCase)}
                        <span className="text-gray-600">{rubric.useCase.split(' ')[0]}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        {getPenaltyIcon(rubric.basePenalty)}
                        <span className="text-gray-700">Base penalty: <span className="font-semibold">-{rubric.basePenalty} points</span></span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Hash className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-600">Recent violations: <span className="font-medium">{rubric.recentViolations}</span></span>
                      </div>
                      <div className="flex items-center gap-1">
                        {getTrendIcon(rubric.trend)}
                        <span className="text-gray-600 capitalize">{rubric.trend} trend</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Context-Aware Penalties */}
                <div className="mt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="w-4 h-4 text-purple-600" />
                    <h4 className="font-medium text-gray-900">Smart Penalties - Same Error, Different Context</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {rubric.contextualPenalties.map((penalty, index) => {
                      const isHighPenalty = penalty.adjustedPenalty > rubric.basePenalty * 1.5;
                      return (
                        <div
                          key={index}
                          className={`p-3 rounded-lg border transition-colors hover:shadow-sm ${
                            isHighPenalty
                              ? 'bg-purple-50 border-purple-200'
                              : 'bg-purple-50 border-purple-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Info className="w-3 h-3 text-gray-500" />
                              <span className={`text-sm font-medium ${
                                isHighPenalty ? 'text-purple-800' : 'text-purple-400'
                              }`}>
                                {penalty.context}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              {getPenaltyIcon(penalty.adjustedPenalty)}
                              <span className={`text-sm font-bold ${
                                isHighPenalty ? 'text-purple-600' : 'text-purple-400'
                              }`}>
                                -{penalty.adjustedPenalty} pts
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <ArrowRight className="w-3 h-3 text-gray-400" />
                            <p className={`text-xs ${
                              isHighPenalty ? 'text-purple-700' : 'text-purple-400'
                            }`}>
                              {penalty.trigger}
                            </p>
                          </div>
                          {penalty.adjustedPenalty !== rubric.basePenalty && (
                            <div className="mt-2 flex items-center gap-2 text-xs">
                              <Gauge className="w-3 h-3 text-gray-500" />
                              <span className="text-gray-600">
                                {penalty.adjustedPenalty > rubric.basePenalty ? '+' : ''}
                                {penalty.adjustedPenalty - rubric.basePenalty} points vs base penalty
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Quality Violations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-purple-400" />
            Recent Quality Violations - What We Actually Found
          </CardTitle>
          <p className="text-sm text-gray-600 mt-1">Real-time quality issues detected by AI agents, humans, and client feedback</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredViolations.map((violation) => {
              const penaltyIncrease = violation.actualPenalty - violation.basePenalty;
              const isPenaltyIncreased = penaltyIncrease > 0;
              const isHighSeverity = violation.actualPenalty >= 80;

              return (
                <motion.div
                  key={violation.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-4 border rounded-lg hover:shadow-md transition-all ${
                    isHighSeverity
                      ? 'border-purple-300 bg-purple-50'
                      : isPenaltyIncreased
                      ? 'border-purple-300 bg-purple-50'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getErrorTypeIcon(violation.errorType, violation.useCase)}
                        <h3 className="font-semibold text-gray-900">{violation.errorType}</h3>
                        <div className="flex items-center gap-1">
                          {getViolationIcon(violation.detectedBy)}
                          <span className={`px-2 py-1 text-xs font-medium rounded ${
                            violation.detectedBy === 'Client'
                              ? 'bg-purple-100 text-purple-400'
                              : violation.detectedBy === 'Human'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-purple-100 text-purple-700'
                          }`}>
                            Found by {violation.detectedBy}
                          </span>
                        </div>
                        {violation.isPattern && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-400 rounded text-xs font-medium">
                            {getPatternIcon(violation.isPattern, violation.patternCount)}
                            <span>Pattern ({violation.patternCount}x this week)</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          {getUseCaseIcon(violation.useCase)}
                          <span>{violation.useCase}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Brain className="w-3 h-3 text-gray-500" />
                          <span>{violation.agentName}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-sm text-gray-500 mb-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimeAgo(violation.timestamp)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded text-xs">
                          <span className="text-gray-600">Base: -{violation.basePenalty}</span>
                        </div>
                        <ArrowRight className="w-3 h-3 text-gray-400" />
                        <div className="flex items-center gap-1">
                          {getPenaltyIcon(violation.actualPenalty)}
                          <span className={`text-sm font-bold ${
                            isHighSeverity ? 'text-purple-600' : 'text-purple-400'
                          }`}>
                            -{violation.actualPenalty} pts
                          </span>
                        </div>
                      </div>
                      {isPenaltyIncreased && (
                        <div className="mt-1 flex items-center gap-1 text-xs">
                          <ArrowUp className="w-3 h-3 text-purple-500" />
                          <span className="text-purple-600 font-medium">+{penaltyIncrease} penalty increase</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Context */}
                  <div className="mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-gray-600" />
                      <h4 className="font-medium text-gray-900">What Happened</h4>
                    </div>
                    <p className="text-sm text-gray-700">{violation.context}</p>
                  </div>

                  {/* Dynamic Penalty Explanation */}
                  <div className={`p-3 rounded-lg border ${
                    isHighSeverity
                      ? 'bg-purple-50 border-purple-200'
                      : isPenaltyIncreased
                      ? 'bg-purple-50 border-purple-200'
                      : 'bg-purple-50 border-purple-200'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      <Gauge className="w-4 h-4 text-purple-600" />
                      <h4 className={`font-medium ${
                        isHighSeverity ? 'text-purple-900' : isPenaltyIncreased ? 'text-purple-400' : 'text-purple-900'
                      }`}>
                        Why Penalty {isPenaltyIncreased ? 'Increased' : 'Applied'}
                      </h4>
                    </div>
                    <p className={`text-sm ${
                      isHighSeverity ? 'text-purple-800' : isPenaltyIncreased ? 'text-purple-400' : 'text-purple-800'
                    }`}>
                      {violation.reason}
                    </p>
                    {isPenaltyIncreased && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex items-center gap-1 text-xs">
                          <Settings className="w-3 h-3 text-gray-500" />
                          <span className="text-gray-600">
                            Smart penalty adjustment: Context-aware system detected higher severity
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Additional Pattern Information */}
                  {violation.isPattern && violation.patternCount && violation.patternCount >= 3 && (
                    <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Repeat className="w-4 h-4 text-purple-400" />
                        <h4 className="font-medium text-purple-400">Pattern Alert</h4>
                      </div>
                      <p className="text-sm text-purple-400">
                        This error type has occurred {violation.patternCount} times this week.
                        {violation.patternCount >= 5 && ' Consider additional training or process review.'}
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default QualityRubricsDashboard;