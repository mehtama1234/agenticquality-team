/**
 * Quality Rubrics Dashboard - New Implementation
 *
 * Shows dynamic quality scoring, violation tracking, context-aware penalties,
 * and client-driven adjustments across all use-cases in simple language
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Brain,
  Target,
  Shield,
  Clock,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Minus,
  Activity,
  Zap,
  Flame,
  Star,
  Repeat,
  Filter,
  Gauge,
  AlertOctagon,
  Lightbulb,
  Crosshair,
  FileText,
  Search,
  Tag,
  Hash,
  Info,
  Settings,
  Timer
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface QualityMetrics {
  useCase: string;
  totalScore: number;
  maxScore: number;
  violations: number;
  critical: number;
  aiAccuracy: number;
  humanAccuracy: number;
  clientSatisfaction: number;
  trend: 'improving' | 'declining' | 'stable';
}

interface QualityRule {
  id: string;
  useCase: string;
  errorType: string;
  basePenalty: number;
  isCritical: boolean;
  violations: number;
  trend: 'up' | 'down' | 'stable';
  contextPenalties: {
    context: string;
    adjustedPenalty: number;
    reason: string;
  }[];
}

interface Violation {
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

export const QualityRubricsNew: React.FC = () => {
  const [selectedUseCase, setSelectedUseCase] = useState<string>('all');

  // Sample data for the three main use cases
  const qualityMetrics: QualityMetrics[] = [
    {
      useCase: 'Legal Contract Annotation',
      totalScore: 8730,
      maxScore: 10000,
      violations: 127,
      critical: 8,
      aiAccuracy: 89.2,
      humanAccuracy: 96.5,
      clientSatisfaction: 94.8,
      trend: 'improving'
    },
    {
      useCase: 'Sports Video Annotation',
      totalScore: 9240,
      maxScore: 10000,
      violations: 76,
      critical: 3,
      aiAccuracy: 92.1,
      humanAccuracy: 98.2,
      clientSatisfaction: 96.7,
      trend: 'stable'
    },
    {
      useCase: 'Medical Image Analysis',
      totalScore: 9580,
      maxScore: 10000,
      violations: 42,
      critical: 1,
      aiAccuracy: 96.8,
      humanAccuracy: 99.1,
      clientSatisfaction: 98.9,
      trend: 'improving'
    }
  ];

  const qualityRules: QualityRule[] = [
    {
      id: 'legal_missing_obligation',
      useCase: 'Legal Contract Annotation',
      errorType: 'Missing important contract terms',
      basePenalty: 40,
      isCritical: true,
      violations: 8,
      trend: 'down',
      contextPenalties: [
        {
          context: 'Payment terms missing',
          adjustedPenalty: 50,
          reason: 'Client complained about missing payment details'
        },
        {
          context: 'Termination clause missing',
          adjustedPenalty: 45,
          reason: 'Legal disputes happen when termination is unclear'
        }
      ]
    },
    {
      id: 'sports_missing_goal',
      useCase: 'Sports Video Annotation',
      errorType: 'Missed a goal or scoring play',
      basePenalty: 50,
      isCritical: true,
      violations: 3,
      trend: 'down',
      contextPenalties: [
        {
          context: 'Championship game goal',
          adjustedPenalty: 100,
          reason: 'High-value games need perfect accuracy'
        },
        {
          context: 'Regular season goal',
          adjustedPenalty: 50,
          reason: 'Standard game importance'
        }
      ]
    },
    {
      id: 'medical_wrong_diagnosis',
      useCase: 'Medical Image Analysis',
      errorType: 'Wrong diagnosis suggestion',
      basePenalty: 100,
      isCritical: true,
      violations: 1,
      trend: 'down',
      contextPenalties: [
        {
          context: 'Cancer diagnosis error',
          adjustedPenalty: 200,
          reason: 'Life-threatening conditions require 100% accuracy'
        },
        {
          context: 'Minor condition error',
          adjustedPenalty: 100,
          reason: 'Standard diagnostic mistake'
        }
      ]
    }
  ];

  const recentViolations: Violation[] = [
    {
      id: 'v1',
      useCase: 'Legal Contract Annotation',
      errorType: 'Missing important contract terms',
      detectedBy: 'Client',
      agentName: 'Legal_Expert_v3',
      context: 'Payment schedule missing in software licensing agreement',
      basePenalty: 40,
      actualPenalty: 50,
      reason: 'Client called asking about payment dates - penalty increased',
      timestamp: '2024-01-15T14:30:00Z',
      isPattern: true,
      patternCount: 3
    },
    {
      id: 'v2',
      useCase: 'Sports Video Annotation',
      errorType: 'Lost track of player during action',
      detectedBy: 'Human',
      agentName: 'Player_Tracker_AI',
      context: 'Lost MVP candidate during game-winning play',
      basePenalty: 20,
      actualPenalty: 35,
      reason: 'Star player tracking is more important - penalty increased',
      timestamp: '2024-01-15T14:25:00Z',
      isPattern: false
    },
    {
      id: 'v3',
      useCase: 'Medical Image Analysis',
      errorType: 'Missed abnormality in scan',
      detectedBy: 'AI',
      agentName: 'RadiologyQA_v4',
      context: 'Small nodule missed in routine chest X-ray',
      basePenalty: 80,
      actualPenalty: 80,
      reason: 'Routine screening - standard penalty applied',
      timestamp: '2024-01-15T14:15:00Z',
      isPattern: false
    }
  ];

  // Helper functions for visual elements
  const getUseCaseIcon = (useCase: string) => {
    if (useCase.includes('Legal')) return <Shield className="w-5 h-5 text-purple-600" />;
    if (useCase.includes('Sports')) return <Activity className="w-5 h-5 text-purple-600" />;
    if (useCase.includes('Medical')) return <Target className="w-5 h-5 text-purple-600" />;
    return <BarChart3 className="w-5 h-5 text-gray-600" />;
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'up' || trend === 'improving') return <TrendingUp className="w-4 h-4 text-purple-600" />;
    if (trend === 'down' || trend === 'declining') return <TrendingDown className="w-4 h-4 text-purple-600" />;
    return <Minus className="w-4 h-4 text-gray-600" />;
  };

  const getErrorIcon = (errorType: string, useCase: string) => {
    if (useCase.includes('Legal')) {
      if (errorType.includes('Missing')) return <Search className="w-4 h-4 text-purple-600" />;
      if (errorType.includes('Wrong')) return <Tag className="w-4 h-4 text-purple-600" />;
    }
    if (useCase.includes('Sports')) {
      if (errorType.includes('goal')) return <Crosshair className="w-4 h-4 text-purple-600" />;
      if (errorType.includes('track')) return <Users className="w-4 h-4 text-purple-600" />;
    }
    if (useCase.includes('Medical')) {
      if (errorType.includes('diagnosis')) return <AlertOctagon className="w-4 h-4 text-purple-600" />;
      if (errorType.includes('missed')) return <Search className="w-4 h-4 text-purple-400" />;
    }
    return <AlertCircle className="w-4 h-4 text-gray-600" />;
  };

  const getPenaltyIcon = (penalty: number) => {
    if (penalty >= 100) return <Flame className="w-4 h-4 text-purple-600" />;
    if (penalty >= 50) return <AlertOctagon className="w-4 h-4 text-purple-500" />;
    if (penalty >= 30) return <AlertCircle className="w-4 h-4 text-purple-400" />;
    return <AlertCircle className="w-4 h-4 text-purple-400" />;
  };

  const getDetectionIcon = (detectedBy: string) => {
    if (detectedBy === 'AI') return <Brain className="w-4 h-4 text-purple-600" />;
    if (detectedBy === 'Human') return <Users className="w-4 h-4 text-purple-600" />;
    if (detectedBy === 'Client') return <Eye className="w-4 h-4 text-purple-400" />;
    return <Activity className="w-4 h-4 text-gray-600" />;
  };

  const getScoreColor = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 95) return 'text-purple-600';
    if (percentage >= 85) return 'text-purple-400';
    return 'text-purple-600';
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

  const filteredRules = selectedUseCase === 'all'
    ? qualityRules
    : qualityRules.filter(r => r.useCase === selectedUseCase);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Target className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Quality Rubrics Dashboard</h1>
              <div className="flex items-center gap-2 text-gray-600">
                <Lightbulb className="w-4 h-4" />
                <span>Smart penalties that change based on what matters most to clients</span>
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
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-md text-sm bg-white shadow-sm"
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

      {/* Use Case Performance Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {qualityMetrics.map((useCase) => (
          <motion.div
            key={useCase.useCase}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-l-4 border-purple-500 hover:shadow-lg transition-all">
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
                {/* Quality Score */}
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
                    <motion.div
                      className="bg-gradient-to-r from-purple-500 to-purple-600 h-3 rounded-full relative"
                      initial={{ width: 0 }}
                      animate={{ width: `${(useCase.totalScore / useCase.maxScore) * 100}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    >
                      <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse"></div>
                    </motion.div>
                  </div>
                  <div className="text-center mt-1">
                    <span className="text-xs text-gray-500">
                      {Math.round((useCase.totalScore / useCase.maxScore) * 100)}% Quality
                    </span>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <AlertCircle className="w-4 h-4 text-gray-600" />
                      <p className="text-lg font-bold text-gray-900">{useCase.violations}</p>
                    </div>
                    <p className="text-xs text-gray-600">Total Issues</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <XCircle className="w-4 h-4 text-purple-600" />
                      <p className="text-lg font-bold text-purple-600">{useCase.critical}</p>
                    </div>
                    <p className="text-xs text-gray-600">Critical Issues</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Brain className="w-4 h-4 text-purple-600" />
                      <p className="text-lg font-bold text-purple-600">{useCase.aiAccuracy}%</p>
                    </div>
                    <p className="text-xs text-gray-600">AI Gets Right</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Users className="w-4 h-4 text-purple-600" />
                      <p className="text-lg font-bold text-purple-600">{useCase.humanAccuracy}%</p>
                    </div>
                    <p className="text-xs text-gray-600">Human Gets Right</p>
                  </div>
                </div>

                {/* Client Satisfaction */}
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-purple-600" />
                    <span className="text-sm text-purple-800">Client Happy With Work</span>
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

      {/* Quality Rules */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-600" />
            Quality Rules - What Gets Penalized and Why
          </CardTitle>
          <p className="text-sm text-gray-600 mt-1">Same mistake gets different penalties based on how important it is</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredRules.map((rule) => (
              <motion.div
                key={rule.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 border rounded-lg hover:shadow-md transition-all ${
                  rule.isCritical ? 'border-l-4 border-purple-500 bg-purple-50' : 'border-l-4 border-purple-500 bg-purple-50'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getErrorIcon(rule.errorType, rule.useCase)}
                      <h3 className="font-semibold text-gray-900">{rule.errorType}</h3>
                      <div className="flex items-center gap-1">
                        {rule.isCritical ? (
                          <AlertOctagon className="w-4 h-4 text-purple-600" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-purple-400" />
                        )}
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          rule.isCritical
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-purple-100 text-purple-400'
                        }`}>
                          {rule.isCritical ? 'Critical' : 'Standard'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded text-xs">
                        {getUseCaseIcon(rule.useCase)}
                        <span className="text-gray-600">{rule.useCase.split(' ')[0]}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        {getPenaltyIcon(rule.basePenalty)}
                        <span className="text-gray-700">Base penalty: <span className="font-semibold">-{rule.basePenalty} points</span></span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Hash className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-600">Happened: <span className="font-medium">{rule.violations} times</span></span>
                      </div>
                      <div className="flex items-center gap-1">
                        {getTrendIcon(rule.trend)}
                        <span className="text-gray-600 capitalize">{rule.trend === 'down' ? 'Getting better' : rule.trend === 'up' ? 'Getting worse' : 'Staying same'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Smart Penalties */}
                <div className="mt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="w-4 h-4 text-purple-600" />
                    <h4 className="font-medium text-gray-900">Smart Penalties - Same Error, Different Situation</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {rule.contextPenalties.map((penalty, index) => {
                      const isHighPenalty = penalty.adjustedPenalty > rule.basePenalty * 1.5;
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
                              {penalty.reason}
                            </p>
                          </div>
                          {penalty.adjustedPenalty !== rule.basePenalty && (
                            <div className="mt-2 flex items-center gap-2 text-xs">
                              <Gauge className="w-3 h-3 text-gray-500" />
                              <span className="text-gray-600">
                                {penalty.adjustedPenalty > rule.basePenalty ? '+' : ''}
                                {penalty.adjustedPenalty - rule.basePenalty} points vs normal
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

      {/* Recent Violations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-purple-400" />
            Recent Quality Issues - What We Actually Found
          </CardTitle>
          <p className="text-sm text-gray-600 mt-1">Real problems caught by AI agents, humans, and client feedback</p>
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
                        {getErrorIcon(violation.errorType, violation.useCase)}
                        <h3 className="font-semibold text-gray-900">{violation.errorType}</h3>
                        <div className="flex items-center gap-1">
                          {getDetectionIcon(violation.detectedBy)}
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
                            <Repeat className="w-3 h-3" />
                            <span>Happens Often ({violation.patternCount}x this week)</span>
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
                          <span className="text-gray-600">Normal: -{violation.basePenalty}</span>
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
                          <span className="text-purple-600 font-medium">+{penaltyIncrease} extra penalty</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* What Happened */}
                  <div className="mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-gray-600" />
                      <h4 className="font-medium text-gray-900">What Happened</h4>
                    </div>
                    <p className="text-sm text-gray-700">{violation.context}</p>
                  </div>

                  {/* Why Penalty Changed */}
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
                        Why Penalty {isPenaltyIncreased ? 'Got Bigger' : 'Stayed Same'}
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
                            Smart system noticed this situation needs stricter penalties
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Pattern Warning */}
                  {violation.isPattern && violation.patternCount && violation.patternCount >= 3 && (
                    <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Repeat className="w-4 h-4 text-purple-400" />
                        <h4 className="font-medium text-purple-400">Happening Too Often</h4>
                      </div>
                      <p className="text-sm text-purple-400">
                        This mistake happened {violation.patternCount} times this week.
                        {violation.patternCount >= 5 && ' Time to review training or process.'}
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

export default QualityRubricsNew;