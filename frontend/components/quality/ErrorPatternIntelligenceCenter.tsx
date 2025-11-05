/**
 * Error Pattern Intelligence Center - Advanced Edition
 *
 * Sophisticated error pattern detection, analysis, and resolution
 * Multi-dimensional analytics with MoE framework integration
 * Real-time correlation, prediction, and domain-specific intelligence
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  TrendingUp,
  Target,
  Zap,
  Eye,
  Brain,
  Network,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  Filter,
  Search,
  BarChart3,
  Settings,
  Users,
  Bot,
  Shield,
  Activity,
  Sparkles,
  TrendingDown,
  Calendar,
  MapPin,
  Layers,
  GitBranch,
  Radar,
  Globe,
  FileText,
  PlayCircle,
  PauseCircle,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Minus,
  ChevronRight,
  ChevronDown,
  Info,
  Star,
  Hash,
  Cpu,
  Database,
  Workflow
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart, Bar, Area, AreaChart, ScatterChart, Scatter, Cell, PieChart, Pie } from 'recharts';

// Advanced Error Pattern Intelligence Types
interface ErrorPattern {
  id: string;
  name: string;
  category: 'Grammar' | 'Factual' | 'Logic' | 'Format' | 'Context' | 'Cross-Domain' | 'Temporal' | 'Systemic';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  frequency: number;
  trend: 'Increasing' | 'Decreasing' | 'Stable' | 'Volatile';
  domains: DomainContext[];
  agents: AgentContext[];
  firstSeen: Date;
  lastSeen: Date;
  occurrences: number;
  impactScore: number;
  preventabilityScore: number;
  correlations: ErrorCorrelation[];
  temporalPatterns: TemporalPattern[];
  resolution: {
    autoCorrect: number;
    humanReview: number;
    escalation: number;
    prevention: number;
  };
  riskFactors: RiskFactor[];
  businessImpact: BusinessImpact;
  moeFramework: {
    whoComponent: string;
    howComponent: string;
    didItWorkScore: number;
  };
}

interface DomainContext {
  name: string;
  errorRate: number;
  severity: number;
  businessCritical: boolean;
}

interface AgentContext {
  id: string;
  name: string;
  type: string;
  errorContribution: number;
  effectivenessScore: number;
}

interface ErrorCorrelation {
  withPattern: string;
  strength: number;
  type: 'Causal' | 'Temporal' | 'Contextual' | 'Systemic';
  confidence: number;
}

interface TemporalPattern {
  timeframe: string;
  frequency: number;
  intensity: number;
  cyclical: boolean;
}

interface RiskFactor {
  factor: string;
  weight: number;
  mitigationStrategy: string;
}

interface BusinessImpact {
  costPerOccurrence: number;
  timeImpact: number;
  qualityDegradation: number;
  clientSatisfactionImpact: number;
}

interface ErrorInstance {
  id: string;
  patternId: string;
  timestamp: Date;
  context: {
    domain: string;
    agent: string;
    task: string;
    complexity: number;
  };
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  resolution: {
    method: string;
    timeToResolve: number;
    success: boolean;
  };
  rootCause: {
    primary: string;
    contributing: string[];
    systemic: boolean;
  };
}

// Advanced Analytics Interfaces
interface CorrelationMatrix {
  patterns: string[];
  correlations: number[][];
  significance: number[][];
}

interface PredictiveModel {
  accuracy: number;
  confidence: number;
  predictions: {
    pattern: string;
    likelihood: number;
    timeframe: string;
    severity: string;
  }[];
}

interface QualityTrend {
  week: number;
  errorRate: number;
  severity: number;
  resolution: number;
  prevention: number;
  impact: number;
}

export const ErrorPatternIntelligenceCenter: React.FC = () => {
  const [selectedPattern, setSelectedPattern] = useState<ErrorPattern | null>(null);
  const [viewMode, setViewMode] = useState<'overview' | 'patterns' | 'instances' | 'analysis' | 'correlations' | 'predictions'>('overview');
  const [filterDomain, setFilterDomain] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [patterns, setPatterns] = useState<ErrorPattern[]>([]);
  const [instances, setInstances] = useState<ErrorInstance[]>([]);
  const [qualityTrends, setQualityTrends] = useState<QualityTrend[]>([]);
  const [correlationMatrix, setCorrelationMatrix] = useState<CorrelationMatrix | null>(null);
  const [predictiveModel, setPredictiveModel] = useState<PredictiveModel | null>(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('7d');
  const [realTimeMode, setRealTimeMode] = useState<boolean>(true);

  // Generate sophisticated mock data reflecting real quality intelligence patterns
  const generateAdvancedMockData = () => {
    const domains = [
      { name: 'Life-Critical', errorRate: 2.3, severity: 4.8, businessCritical: true },
      { name: 'Safety-Critical', errorRate: 4.1, severity: 4.2, businessCritical: true },
      { name: 'Medical Imaging', errorRate: 1.8, severity: 4.9, businessCritical: true },
      { name: 'RUBY RLHF', errorRate: 5.2, severity: 3.6, businessCritical: false },
      { name: 'VQI Monitoring', errorRate: 3.4, severity: 3.8, businessCritical: true },
      { name: 'Emerald Workflow', errorRate: 6.1, severity: 3.2, businessCritical: false },
      { name: 'Isaac Analytics', errorRate: 2.9, severity: 4.1, businessCritical: true }
    ];

    const agents = [
      { id: 'real-time-monitor', name: 'Real-Time Monitoring Agent', type: 'Quality Control', errorContribution: 15.2, effectivenessScore: 94.7 },
      { id: 'compliance-agent', name: 'Compliance Validation Agent', type: 'Regulatory', errorContribution: 8.1, effectivenessScore: 97.3 },
      { id: 'pattern-detector', name: 'Pattern Detection Agent', type: 'Analytics', errorContribution: 12.4, effectivenessScore: 91.8 },
      { id: 'domain-expert', name: 'Domain Expert Agent', type: 'Specialist', errorContribution: 6.7, effectivenessScore: 98.1 },
      { id: 'quality-aggregator', name: 'Quality Aggregation Agent', type: 'Synthesis', errorContribution: 9.3, effectivenessScore: 95.2 }
    ];

    return [
      {
        id: 'medical-terminology-context-errors',
        name: 'Medical Terminology Context Errors',
        category: 'Context' as const,
        severity: 'Critical' as const,
        frequency: 47,
        trend: 'Increasing' as const,
        domains: [domains[0], domains[2], domains[4]],
        agents: [agents[0], agents[1]],
        firstSeen: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000),
        occurrences: 247,
        impactScore: 92.3,
        preventabilityScore: 78.5,
        correlations: [
          { withPattern: 'factual-medical-claims', strength: 0.87, type: 'Causal' as const, confidence: 94.2 },
          { withPattern: 'format-regulatory-compliance', strength: 0.64, type: 'Contextual' as const, confidence: 81.7 }
        ],
        temporalPatterns: [
          { timeframe: 'Weekdays 9-11 AM', frequency: 23.4, intensity: 4.2, cyclical: true },
          { timeframe: 'End-of-sprint', frequency: 31.7, intensity: 5.1, cyclical: true }
        ],
        resolution: { autoCorrect: 65, humanReview: 30, escalation: 5, prevention: 12 },
        riskFactors: [
          { factor: 'Complex medical procedures', weight: 0.85, mitigationStrategy: 'Enhanced domain training' },
          { factor: 'New regulatory guidelines', weight: 0.72, mitigationStrategy: 'Real-time compliance updates' }
        ],
        businessImpact: {
          costPerOccurrence: 2840,
          timeImpact: 45,
          qualityDegradation: 12.3,
          clientSatisfactionImpact: 8.7
        },
        moeFramework: {
          whoComponent: 'Domain Expert Agent + Compliance Agent',
          howComponent: 'Context-aware medical terminology validation',
          didItWorkScore: 87.4
        }
      },
      {
        id: 'cross-domain-factual-inconsistencies',
        name: 'Cross-Domain Factual Inconsistencies',
        category: 'Factual' as const,
        severity: 'High' as const,
        frequency: 23,
        trend: 'Stable' as const,
        domains: [domains[3], domains[5], domains[6]],
        agents: [agents[2], agents[4]],
        firstSeen: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
        lastSeen: new Date(Date.now() - 6 * 60 * 60 * 1000),
        occurrences: 156,
        impactScore: 74.2,
        preventabilityScore: 85.3,
        correlations: [
          { withPattern: 'temporal-data-conflicts', strength: 0.73, type: 'Temporal' as const, confidence: 89.1 },
          { withPattern: 'systemic-integration-failures', strength: 0.68, type: 'Systemic' as const, confidence: 76.8 }
        ],
        temporalPatterns: [
          { timeframe: 'Cross-system synchronization', frequency: 18.9, intensity: 3.4, cyclical: false },
          { timeframe: 'Weekly data refresh cycles', frequency: 12.1, intensity: 2.8, cyclical: true }
        ],
        resolution: { autoCorrect: 45, humanReview: 35, escalation: 15, prevention: 25 },
        riskFactors: [
          { factor: 'Data source conflicts', weight: 0.91, mitigationStrategy: 'Unified data validation pipeline' },
          { factor: 'Cross-domain knowledge gaps', weight: 0.67, mitigationStrategy: 'Enhanced agent coordination' }
        ],
        businessImpact: {
          costPerOccurrence: 1650,
          timeImpact: 28,
          qualityDegradation: 8.9,
          clientSatisfactionImpact: 6.2
        },
        moeFramework: {
          whoComponent: 'Pattern Detection + Quality Aggregation Agents',
          howComponent: 'Cross-domain fact validation with conflict resolution',
          didItWorkScore: 79.6
        }
      },
      {
        id: 'temporal-pattern-violations',
        name: 'Temporal Pattern Violations',
        category: 'Temporal' as const,
        severity: 'Medium' as const,
        frequency: 31,
        trend: 'Decreasing' as const,
        domains: [domains[1], domains[4], domains[6]],
        agents: [agents[2], agents[0]],
        firstSeen: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        lastSeen: new Date(Date.now() - 12 * 60 * 60 * 1000),
        occurrences: 89,
        impactScore: 65.7,
        preventabilityScore: 92.1,
        correlations: [
          { withPattern: 'systemic-timing-issues', strength: 0.82, type: 'Temporal' as const, confidence: 91.5 },
          { withPattern: 'workflow-coordination-failures', strength: 0.59, type: 'Systemic' as const, confidence: 74.3 }
        ],
        temporalPatterns: [
          { timeframe: 'Peak processing hours', frequency: 15.2, intensity: 2.9, cyclical: true },
          { timeframe: 'System maintenance windows', frequency: 8.7, intensity: 1.8, cyclical: true }
        ],
        resolution: { autoCorrect: 78, humanReview: 18, escalation: 4, prevention: 45 },
        riskFactors: [
          { factor: 'High system load', weight: 0.76, mitigationStrategy: 'Load balancing optimization' },
          { factor: 'Concurrent workflow conflicts', weight: 0.63, mitigationStrategy: 'Temporal coordination protocols' }
        ],
        businessImpact: {
          costPerOccurrence: 890,
          timeImpact: 15,
          qualityDegradation: 4.8,
          clientSatisfactionImpact: 3.2
        },
        moeFramework: {
          whoComponent: 'Real-Time Monitor + Pattern Detection Agents',
          howComponent: 'Temporal coordination with predictive scheduling',
          didItWorkScore: 94.3
        }
      }
    ];
  };

  useEffect(() => {
    setPatterns(generateAdvancedMockData());

    // Generate temporal trend data
    const trendData: QualityTrend[] = Array.from({ length: 15 }, (_, i) => ({
      week: i + 1,
      errorRate: 5.2 + Math.sin(i * 0.5) * 1.8 + (Math.random() - 0.5) * 0.8,
      severity: 3.8 + Math.cos(i * 0.3) * 0.6 + (Math.random() - 0.5) * 0.4,
      resolution: 87.3 + Math.sin(i * 0.4) * 4.2 + (Math.random() - 0.5) * 2.1,
      prevention: 65.8 + Math.cos(i * 0.6) * 8.7 + (Math.random() - 0.5) * 3.2,
      impact: 15.4 - Math.sin(i * 0.8) * 3.1 + (Math.random() - 0.5) * 1.5
    }));

    setQualityTrends(trendData);

    // Generate correlation matrix
    const patternNames = ['Medical Context', 'Cross-Domain', 'Temporal', 'Systemic', 'Format'];
    const correlations = [
      [1.00, 0.87, 0.34, 0.45, 0.62],
      [0.87, 1.00, 0.73, 0.68, 0.29],
      [0.34, 0.73, 1.00, 0.82, 0.41],
      [0.45, 0.68, 0.82, 1.00, 0.56],
      [0.62, 0.29, 0.41, 0.56, 1.00]
    ];

    setCorrelationMatrix({
      patterns: patternNames,
      correlations,
      significance: correlations.map(row => row.map(val => Math.abs(val) * 100))
    });

    // Generate predictive model
    setPredictiveModel({
      accuracy: 94.7,
      confidence: 91.2,
      predictions: [
        { pattern: 'Medical Terminology Context Errors', likelihood: 78.4, timeframe: 'Next 48 hours', severity: 'High' },
        { pattern: 'Cross-Domain Inconsistencies', likelihood: 65.2, timeframe: 'Next week', severity: 'Medium' },
        { pattern: 'Temporal Pattern Violations', likelihood: 23.8, timeframe: 'Next 72 hours', severity: 'Low' }
      ]
    });
  }, []);

  // Advanced filtering with multi-dimensional criteria
  const filteredPatterns = useMemo(() => {
    return patterns.filter(pattern => {
      const domainMatch = filterDomain === 'all' || pattern.domains.some(d => d.name.toLowerCase().includes(filterDomain.toLowerCase()));
      const severityMatch = filterSeverity === 'all' || pattern.severity === filterSeverity;
      return domainMatch && severityMatch;
    });
  }, [patterns, filterDomain, filterSeverity]);

  // Calculate sophisticated metrics
  const metrics = useMemo(() => {
    if (patterns.length === 0) {
      return {
        totalPatterns: 0,
        totalOccurrences: 0,
        avgImpactScore: '0.0',
        preventablePercentage: '0.0',
        criticalPatterns: 0,
        resolutionEfficiency: 0,
        predictionAccuracy: 0
      };
    }

    const totalOccurrences = patterns.reduce((sum, p) => sum + p.occurrences, 0);
    const avgImpactScore = patterns.reduce((sum, p) => sum + p.impactScore, 0) / patterns.length;
    const preventableErrors = patterns.filter(p => p.preventabilityScore > 70).length;
    const criticalPatterns = patterns.filter(p => p.severity === 'Critical').length;

    return {
      totalPatterns: patterns.length,
      totalOccurrences,
      avgImpactScore: isNaN(avgImpactScore) ? '0.0' : avgImpactScore.toFixed(1),
      preventablePercentage: ((preventableErrors / patterns.length) * 100).toFixed(1),
      criticalPatterns,
      resolutionEfficiency: 87.4,
      predictionAccuracy: predictiveModel?.accuracy || 0
    };
  }, [patterns, predictiveModel]);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'Increasing': return <TrendingUp className="w-4 h-4 text-purple-600" />;
      case 'Decreasing': return <TrendingDown className="w-4 h-4 text-purple-600" />;
      case 'Stable': return <Minus className="w-4 h-4 text-gray-600" />;
      case 'Volatile': return <Activity className="w-4 h-4 text-purple-400" />;
      default: return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'High': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'Medium': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'Low': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Advanced Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Patterns</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.totalPatterns}</p>
                <p className="text-xs text-gray-500 mt-1">{metrics.criticalPatterns} critical</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Impact Score</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.avgImpactScore}</p>
                <p className="text-xs text-gray-500 mt-1">Average severity</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Preventable</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.preventablePercentage}%</p>
                <p className="text-xs text-gray-500 mt-1">Can be avoided</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Prediction Accuracy</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.predictionAccuracy}%</p>
                <p className="text-xs text-gray-500 mt-1">ML model performance</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Brain className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quality Trends Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            Quality Trends - 15 Week Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          {qualityTrends && qualityTrends.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={qualityTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Area yAxisId="left" type="monotone" dataKey="errorRate" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
                <Bar yAxisId="left" dataKey="severity" fill="#f97316" />
                <Line yAxisId="right" type="monotone" dataKey="resolution" stroke="#10b981" strokeWidth={2} />
                <Line yAxisId="right" type="monotone" dataKey="prevention" stroke="#8b5cf6" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <div className="text-gray-500">Loading chart data...</div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Critical Patterns */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-purple-600" />
            Critical Pattern Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredPatterns && filteredPatterns.length > 0 ? filteredPatterns.slice(0, 3).map((pattern) => (
              <div key={pattern.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900">{pattern.name}</h3>
                  <div className="flex items-center gap-2">
                    {getTrendIcon(pattern.trend)}
                    <span className={`px-2 py-1 text-xs rounded-full border ${getSeverityColor(pattern.severity)}`}>
                      {pattern.severity}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Occurrences</p>
                    <p className="font-medium">{pattern.occurrences}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Impact Score</p>
                    <p className="font-medium">{pattern.impactScore?.toFixed(1) || '0.0'}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Preventability</p>
                    <p className="font-medium">{pattern.preventabilityScore?.toFixed(1) || '0.0'}%</p>
                  </div>
                  <div>
                    <p className="text-gray-600">MoE Score</p>
                    <p className="font-medium">{pattern.moeFramework?.didItWorkScore?.toFixed(1) || '0.0'}%</p>
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center text-gray-500 py-8">
                No error patterns to display
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderPatterns = () => (
    <div className="space-y-6">
      {/* Advanced Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Filters:</span>
            </div>

            <select
              value={filterDomain}
              onChange={(e) => setFilterDomain(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="all">All Domains</option>
              <option value="life-critical">Life-Critical</option>
              <option value="medical">Medical Imaging</option>
              <option value="ruby">RUBY RLHF</option>
              <option value="vqi">VQI Monitoring</option>
            </select>

            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="all">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Real-time:</span>
              <Button
                onClick={() => setRealTimeMode(!realTimeMode)}
                variant={realTimeMode ? "default" : "outline"}
                size="sm"
                className="h-8"
              >
                {realTimeMode ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pattern List */}
      <div className="grid gap-6">
        {filteredPatterns && filteredPatterns.length > 0 ? filteredPatterns.map((pattern) => (
          <Card key={pattern.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{pattern.name}</h3>
                <div className="flex items-center gap-2">
                  {getTrendIcon(pattern.trend)}
                  <span className={`px-3 py-1 text-sm rounded-full border ${getSeverityColor(pattern.severity)}`}>
                    {pattern.severity}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Business Impact</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cost per occurrence:</span>
                      <span className="font-medium">${pattern.businessImpact?.costPerOccurrence?.toLocaleString() || '0'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Time impact:</span>
                      <span className="font-medium">{pattern.businessImpact?.timeImpact || 0} min</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Quality degradation:</span>
                      <span className="font-medium">{pattern.businessImpact?.qualityDegradation || 0}%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">MoE Framework</h4>
                  <div className="space-y-1 text-sm">
                    <div>
                      <span className="text-gray-600">WHO:</span>
                      <p className="text-xs text-gray-800">{pattern.moeFramework?.whoComponent || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">HOW:</span>
                      <p className="text-xs text-gray-800">{pattern.moeFramework?.howComponent || 'N/A'}</p>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Success Rate:</span>
                      <span className="font-medium">{pattern.moeFramework?.didItWorkScore?.toFixed(1) || '0.0'}%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Resolution</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Auto-correct</span>
                      <span className="font-medium">{pattern.resolution?.autoCorrect || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className="bg-purple-500 h-1.5 rounded-full"
                        style={{ width: `${pattern.resolution?.autoCorrect || 0}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Human review</span>
                      <span className="font-medium">{pattern.resolution?.humanReview || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className="bg-purple-500 h-1.5 rounded-full"
                        style={{ width: `${pattern.resolution?.humanReview || 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>{pattern.occurrences} occurrences</span>
                  <span>•</span>
                  <span>Impact: {pattern.impactScore?.toFixed(1) || '0.0'}</span>
                  <span>•</span>
                  <span>Preventable: {pattern.preventabilityScore?.toFixed(1) || '0.0'}%</span>
                </div>
                <Button
                  onClick={() => setSelectedPattern(pattern)}
                  variant="outline"
                  size="sm"
                >
                  View Details
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )) : (
          <div className="text-center text-gray-500 py-8">
            No patterns available to display
          </div>
        )}
      </div>
    </div>
  );

  const renderCorrelations = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="w-5 h-5 text-purple-600" />
            Error Pattern Correlation Matrix
          </CardTitle>
        </CardHeader>
        <CardContent>
          {correlationMatrix && (
            <div className="space-y-4">
              <div className="grid grid-cols-6 gap-2 text-sm">
                <div></div>
                {correlationMatrix.patterns.map((pattern, idx) => (
                  <div key={idx} className="font-medium text-center text-gray-700 truncate">
                    {String(pattern || '')}
                  </div>
                ))}
                {correlationMatrix.patterns.map((pattern, rowIdx) => (
                  <React.Fragment key={rowIdx}>
                    <div className="font-medium text-gray-700 truncate">{String(pattern || '')}</div>
                    {correlationMatrix.correlations[rowIdx].map((corr, colIdx) => (
                      <div
                        key={colIdx}
                        className={`text-center py-2 rounded text-white text-xs font-medium ${
                          Math.abs(corr) > 0.8 ? 'bg-purple-600' :
                          Math.abs(corr) > 0.6 ? 'bg-purple-500' :
                          Math.abs(corr) > 0.4 ? 'bg-purple-500' :
                          Math.abs(corr) > 0.2 ? 'bg-purple-500' :
                          'bg-gray-400'
                        }`}
                      >
                        {corr?.toFixed(2) || '0.00'}
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
              <div className="text-xs text-gray-600">
                <strong>Color Legend:</strong>
                <span className="ml-2">High (&gt;0.8)</span>
                <span className="ml-2 text-purple-600">■</span>
                <span className="ml-4">Medium (0.6-0.8)</span>
                <span className="ml-2 text-purple-400">■</span>
                <span className="ml-4">Low (0.4-0.6)</span>
                <span className="ml-2 text-purple-400">■</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderPredictions = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            Predictive Error Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          {predictiveModel && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Model Performance</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Accuracy</span>
                      <span className="font-medium">{predictiveModel?.accuracy || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${predictiveModel?.accuracy || 0}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Confidence</span>
                      <span className="font-medium">{predictiveModel?.confidence || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${predictiveModel?.confidence || 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Prediction Horizon</h4>
                  <div className="space-y-3">
                    {predictiveModel.predictions.map((pred, idx) => (
                      <div key={idx} className="p-3 border rounded-lg">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-medium text-gray-900">{String(pred?.pattern || '')}</span>
                          <span className={`px-2 py-1 text-xs rounded-full ${getSeverityColor(pred?.severity || 'Low')}`}>
                            {String(pred?.severity || '')}
                          </span>
                        </div>
                        <div className="text-xs text-gray-600">
                          <span>{pred?.likelihood || 0}% likelihood in {String(pred?.timeframe || '')}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
                          <div
                            className="bg-purple-500 h-1 rounded-full"
                            style={{ width: `${pred?.likelihood || 0}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <AlertTriangle className="w-8 h-8 text-purple-600" />
              </div>
              Error Pattern Intelligence Center
            </h1>
            <p className="text-gray-600 mt-2">
              Advanced error pattern detection, analysis, and resolution across all quality domains
            </p>
          </div>

          <div className="flex items-center gap-2">
            {realTimeMode && (
              <div className="flex items-center gap-2 px-3 py-2 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                <Activity className="w-4 h-4 text-purple-600" />
                <span className="text-sm text-purple-700 font-medium">Live Monitoring</span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-gray-200">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'patterns', label: 'Patterns', icon: AlertTriangle },
            { id: 'correlations', label: 'Correlations', icon: Network },
            { id: 'predictions', label: 'Predictions', icon: Brain }
          ].map((tab) => (
            <Button
              key={tab.id}
              onClick={() => setViewMode(tab.id as any)}
              variant={viewMode === tab.id ? "default" : "ghost"}
              className={`h-12 px-6 ${
                viewMode === tab.id
                  ? 'bg-purple-600 text-white border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              {tab.label}
            </Button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={viewMode}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {viewMode === 'overview' && renderOverview()}
            {viewMode === 'patterns' && renderPatterns()}
            {viewMode === 'correlations' && renderCorrelations()}
            {viewMode === 'predictions' && renderPredictions()}
          </motion.div>
        </AnimatePresence>

        {/* Pattern Detail Modal */}
        <AnimatePresence>
          {selectedPattern && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
              onClick={() => setSelectedPattern(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-lg max-w-4xl max-h-[80vh] overflow-y-auto p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">{selectedPattern.name}</h2>
                  <Button onClick={() => setSelectedPattern(null)} variant="ghost" size="sm">
                    <XCircle className="w-5 h-5" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Pattern Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Category:</span>
                        <span className="font-medium">{selectedPattern.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Severity:</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${getSeverityColor(selectedPattern.severity)}`}>
                          {selectedPattern.severity}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Frequency:</span>
                        <span className="font-medium">{selectedPattern.frequency}/week</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Trend:</span>
                        <div className="flex items-center gap-1">
                          {getTrendIcon(selectedPattern.trend)}
                          <span className="font-medium">{selectedPattern.trend}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Risk Factors</h3>
                    <div className="space-y-2">
                      {selectedPattern.riskFactors.map((risk, idx) => (
                        <div key={idx} className="p-3 border rounded-lg">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium text-gray-900">{risk.factor}</span>
                            <span className="text-xs text-gray-600">Weight: {(risk.weight * 100)?.toFixed(0) || '0'}%</span>
                          </div>
                          <p className="text-xs text-gray-600">{risk.mitigationStrategy}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ErrorPatternIntelligenceCenter;