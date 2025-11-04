/**
 * Enhanced Surgical Quality Analytics Dashboard
 *
 * Comprehensive quality analysis system for surgical robotics procedures
 * Adapted from Enhanced Security Quality Analytics to surgical domain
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
  Star,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  Wand2,
  XCircle,
  Zap,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  Minus,
  Award,
  Database,
  Stethoscope
} from 'lucide-react';

// Import surgical data
import surgicalAnalyticsData from '../../data/surgical-analytics-data.json';

// Surgical-focused Quality Interfaces
interface SurgicalQualityMetric {
  id: string;
  name: string;
  category: string;
  currentScore: number;
  threshold: number;
  trend: 'up' | 'down' | 'stable';
  change: number;
  description: string;
  criticalThreshold: number;
  segments: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  timeSeriesData?: Array<{
    period: string;
    value: number;
  }>;
}

interface SurgicalFieldMetric {
  totalProcedures: number;
  activeSurgeries: number;
  instrumentTypes: number;
  riskCategories: number;
  qualityChecks: number;
}

interface SurgicalQualityError {
  id: string;
  procedureSource: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  errorType: string;
  description: string;
  timestamp: string;
  duration: string;
  impact: string;
  surgicalImplications: string;
  assignedSurgeon: string;
  status: 'open' | 'under-review' | 'resolved' | 'escalated';
}

interface SurgicalAnalysisQuality {
  overallAccuracy: number;
  instrumentDetection: number;
  techniqueAnalysis: number;
  patientSafety: number;
  sterileCompliance: number;
  procedureEfficiency: number;
  qualitativeScores: {
    surgicalPrecision: number;
    techniqueAdherence: number;
    safetyProtocols: number;
    operatingEfficiency: number;
  };
}

export const EnhancedSurgicalQualityAnalytics: React.FC = () => {
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [selectedError, setSelectedError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'overview' | 'detailed' | 'errors'>('overview');
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('7d');

  // Surgical-focused Quality Metrics
  const surgicalQualityMetrics: SurgicalQualityMetric[] = surgicalAnalyticsData.surgicalQualityMetrics;
  const surgicalFieldMetrics: SurgicalFieldMetric = surgicalAnalyticsData.surgicalFieldMetrics;
  const surgicalQualityErrors: SurgicalQualityError[] = surgicalAnalyticsData.surgicalQualityErrors;
  const surgicalAnalysisQuality: SurgicalAnalysisQuality = surgicalAnalyticsData.surgicalAnalysisQuality;

  // Helper functions
  const getScoreColor = (score: number, threshold: number, criticalThreshold: number) => {
    if (score >= threshold) return 'text-green-600';
    if (score >= criticalThreshold) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number, threshold: number, criticalThreshold: number) => {
    if (score >= threshold) return 'bg-green-100';
    if (score >= criticalThreshold) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getTrendIcon = (trend: string, change: number) => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-600" />;
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'under-review': return 'bg-blue-100 text-blue-800';
      case 'escalated': return 'bg-red-100 text-red-800';
      case 'open': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Stethoscope className="w-8 h-8 text-purple-600" />
            Surgical Quality Analytics
          </h1>
          <p className="text-gray-600 mt-2">
            Comprehensive quality analysis for surgical robotics procedures
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* View Mode Selector */}
      <div className="flex items-center gap-2 border-b border-gray-200">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'detailed', label: 'Detailed Analysis', icon: Activity },
          { id: 'errors', label: 'Quality Issues', icon: AlertTriangle }
        ].map((mode) => (
          <button
            key={mode.id}
            onClick={() => setViewMode(mode.id as any)}
            className={`px-4 py-2 flex items-center gap-2 border-b-2 transition-colors ${
              viewMode === mode.id
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <mode.icon className="w-4 h-4" />
            {mode.label}
          </button>
        ))}
      </div>

      {/* Overview Mode */}
      {viewMode === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Overall Accuracy</h3>
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{surgicalAnalysisQuality.overallAccuracy}%</div>
              <div className="flex items-center gap-1 mt-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-600">+2.1% from last week</span>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Active Surgeries</h3>
                <Activity className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{surgicalFieldMetrics.activeSurgeries}</div>
              <div className="flex items-center gap-1 mt-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-blue-600">4 in progress</span>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Instrument Types</h3>
                <Eye className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{surgicalFieldMetrics.instrumentTypes}</div>
              <div className="flex items-center gap-1 mt-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-600">All calibrated</span>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Quality Checks</h3>
                <Award className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{surgicalFieldMetrics.qualityChecks}</div>
              <div className="flex items-center gap-1 mt-2">
                <RefreshCw className="w-4 h-4 text-purple-600" />
                <span className="text-sm text-purple-600">Real-time monitoring</span>
              </div>
            </div>
          </div>

          {/* Quality Metrics Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {surgicalQualityMetrics.map((metric) => (
              <motion.div
                key={metric.id}
                className="bg-white rounded-xl border border-gray-200 p-6 cursor-pointer hover:shadow-lg transition-all"
                onClick={() => setSelectedMetric(selectedMetric === metric.id ? null : metric.id)}
                whileHover={{ y: -2 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{metric.name}</h3>
                    <p className="text-sm text-gray-600">{metric.category}</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${getScoreColor(metric.currentScore, metric.threshold, metric.criticalThreshold)}`}>
                      {metric.currentScore}%
                    </div>
                    <div className="flex items-center gap-1">
                      {getTrendIcon(metric.trend, metric.change)}
                      <span className={`text-sm ${metric.trend === 'up' ? 'text-green-600' : metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'}`}>
                        {metric.change > 0 ? '+' : ''}{metric.change}%
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-4">{metric.description}</p>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Critical: {metric.criticalThreshold}%</span>
                    <span>Target: {metric.threshold}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        metric.currentScore >= metric.threshold ? 'bg-green-500' :
                        metric.currentScore >= metric.criticalThreshold ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(100, (metric.currentScore / 100) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Expandable Segments */}
                <AnimatePresence>
                  {selectedMetric === metric.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t border-gray-200"
                    >
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Breakdown by Category</h4>
                      <div className="space-y-2">
                        {metric.segments.map((segment, idx) => (
                          <div key={idx} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: segment.color }}
                              />
                              <span className="text-sm text-gray-600">{segment.name}</span>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{segment.value}%</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Analysis Mode */}
      {viewMode === 'detailed' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Detailed Quality Analysis</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Qualitative Scores */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Qualitative Assessment</h3>
                <div className="space-y-4">
                  {Object.entries(surgicalAnalysisQuality.qualitativeScores).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${(value / 10) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-8">{value}/10</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Performance Metrics */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Instrument Detection</span>
                    <span className="text-lg font-semibold text-green-600">{surgicalAnalysisQuality.instrumentDetection}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Technique Analysis</span>
                    <span className="text-lg font-semibold text-blue-600">{surgicalAnalysisQuality.techniqueAnalysis}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Patient Safety</span>
                    <span className="text-lg font-semibold text-green-600">{surgicalAnalysisQuality.patientSafety}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Sterile Compliance</span>
                    <span className="text-lg font-semibold text-yellow-600">{surgicalAnalysisQuality.sterileCompliance}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Procedure Efficiency</span>
                    <span className="text-lg font-semibold text-blue-600">{surgicalAnalysisQuality.procedureEfficiency}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quality Issues Mode */}
      {viewMode === 'errors' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Quality Issues & Alerts</h2>
              <p className="text-gray-600 mt-1">Recent quality concerns and their resolution status</p>
            </div>

            <div className="divide-y divide-gray-200">
              {surgicalQualityErrors.map((error) => (
                <motion.div
                  key={error.id}
                  className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setSelectedError(selectedError === error.id ? null : error.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(error.severity)}`}>
                          {error.severity.toUpperCase()}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(error.status)}`}>
                          {error.status.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500">{error.id}</span>
                      </div>

                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{error.description}</h3>
                      <p className="text-sm text-gray-600 mb-2">{error.procedureSource} • {error.category}</p>

                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Duration: {error.duration}</span>
                        <span>Impact: {error.impact}</span>
                        <span>Assigned: {error.assignedSurgeon}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">
                        {new Date(error.timestamp).toLocaleDateString()}
                      </span>
                      <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${
                        selectedError === error.id ? 'rotate-90' : ''
                      }`} />
                    </div>
                  </div>

                  <AnimatePresence>
                    {selectedError === error.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-gray-200"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-2">Surgical Implications</h4>
                            <p className="text-sm text-gray-600">{error.surgicalImplications}</p>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-2">Error Details</h4>
                            <div className="text-sm text-gray-600 space-y-1">
                              <div>Type: {error.errorType}</div>
                              <div>Timestamp: {new Date(error.timestamp).toLocaleString()}</div>
                              <div>Duration: {error.duration}</div>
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
      )}
    </div>
  );
};

export default EnhancedSurgicalQualityAnalytics;