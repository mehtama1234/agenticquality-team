import React, { useState } from 'react';

import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle,
  ChevronRight,
  Download,
  Eye,
  Filter,
  GitBranch,
  Grid,
  Info,
  Minus,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
  XCircle,
  Zap,
} from 'lucide-react';

interface Pattern {
  id: string;
  name: string;
  category: 'common' | 'unique' | 'missing' | 'anomaly';
  frequency: number;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  examples: string[];
  relatedRequirements: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

interface Gap {
  id: string;
  type: 'missing_requirement' | 'unclear_spec' | 'contradiction' | 'assumption';
  severity: 'critical' | 'major' | 'minor';
  description: string;
  suggestedAction: string;
  affectedAreas: string[];
  confidence: number;
}

interface Benchmark {
  category: string;
  yourScore: number;
  industryAverage: number;
  topPerformer: number;
  percentile: number;
}

const mockPatterns: Pattern[] = [
  {
    id: 'p1',
    name: 'Multi-stage Validation Pattern',
    category: 'common',
    frequency: 87,
    impact: 'high',
    confidence: 0.94,
    examples: ['QC at annotation', 'Senior review', 'Final validation'],
    relatedRequirements: 23,
    trend: 'stable',
  },
  {
    id: 'p2',
    name: 'Automated Accuracy Checks',
    category: 'common',
    frequency: 76,
    impact: 'high',
    confidence: 0.91,
    examples: ['Bounding box validation', 'Label consistency', 'Format checking'],
    relatedRequirements: 18,
    trend: 'increasing',
  },
  {
    id: 'p3',
    name: 'Edge Case Handling',
    category: 'missing',
    frequency: 12,
    impact: 'medium',
    confidence: 0.88,
    examples: ['Partial occlusions', 'Low quality images', 'Ambiguous cases'],
    relatedRequirements: 5,
    trend: 'decreasing',
  },
  {
    id: 'p4',
    name: 'Domain-Specific Validation',
    category: 'unique',
    frequency: 34,
    impact: 'high',
    confidence: 0.92,
    examples: ['Medical terminology check', 'DICOM compliance', 'Radiology standards'],
    relatedRequirements: 14,
    trend: 'stable',
  },
  {
    id: 'p5',
    name: 'Inconsistent Metric Definitions',
    category: 'anomaly',
    frequency: 8,
    impact: 'high',
    confidence: 0.86,
    examples: ['Accuracy vs Precision confusion', 'Different IoU thresholds'],
    relatedRequirements: 3,
    trend: 'decreasing',
  },
];

const mockGaps: Gap[] = [
  {
    id: 'g1',
    type: 'missing_requirement',
    severity: 'critical',
    description: 'No specification for handling corrupt or incomplete files',
    suggestedAction: 'Add error handling protocol for file validation',
    affectedAreas: ['Data Ingestion', 'Quality Control'],
    confidence: 0.95,
  },
  {
    id: 'g2',
    type: 'unclear_spec',
    severity: 'major',
    description: 'Ambiguous definition of "acceptable quality threshold"',
    suggestedAction: 'Define specific numeric thresholds for each quality metric',
    affectedAreas: ['Quality Metrics', 'Validation Process'],
    confidence: 0.89,
  },
  {
    id: 'g3',
    type: 'contradiction',
    severity: 'major',
    description: 'Conflicting accuracy requirements between sections 3.2 and 5.1',
    suggestedAction: 'Reconcile requirements and establish single source of truth',
    affectedAreas: ['Requirements', 'Validation'],
    confidence: 0.92,
  },
  {
    id: 'g4',
    type: 'assumption',
    severity: 'minor',
    description: 'Assumes annotators have medical background without stating it',
    suggestedAction: 'Explicitly state required annotator qualifications',
    affectedAreas: ['Team Requirements', 'Training'],
    confidence: 0.87,
  },
];

const mockBenchmarks: Benchmark[] = [
  {
    category: 'Quality Requirements Coverage',
    yourScore: 82,
    industryAverage: 71,
    topPerformer: 94,
    percentile: 75,
  },
  {
    category: 'Process Definition Clarity',
    yourScore: 78,
    industryAverage: 65,
    topPerformer: 91,
    percentile: 82,
  },
  {
    category: 'Validation Comprehensiveness',
    yourScore: 69,
    industryAverage: 74,
    topPerformer: 96,
    percentile: 45,
  },
  {
    category: 'Edge Case Coverage',
    yourScore: 54,
    industryAverage: 58,
    topPerformer: 87,
    percentile: 38,
  },
];

export const PatternAnalysisShowcase: React.FC = () => {
  const [selectedPattern, setSelectedPattern] = useState<Pattern | null>(null);
  const [selectedGap, setSelectedGap] = useState<Gap | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showBenchmark, setShowBenchmark] = useState(true);

  const getCategoryColor = (category: Pattern['category']) => {
    switch (category) {
      case 'common':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'unique':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'missing':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'anomaly':
        return 'text-purple-600 bg-purple-50 border-purple-200';
    }
  };

  const getSeverityColor = (severity: Gap['severity']) => {
    switch (severity) {
      case 'critical':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'major':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'minor':
        return 'text-purple-600 bg-purple-50 border-purple-200';
    }
  };

  const getImpactIcon = (impact: Pattern['impact']) => {
    switch (impact) {
      case 'high':
        return <ArrowUpRight className="w-4 h-4 text-purple-500" />;
      case 'medium':
        return <Minus className="w-4 h-4 text-purple-500" />;
      case 'low':
        return <ArrowDownRight className="w-4 h-4 text-purple-500" />;
    }
  };

  const getTrendIcon = (trend: Pattern['trend']) => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="w-4 h-4 text-purple-500" />;
      case 'decreasing':
        return <ArrowDownRight className="w-4 h-4 text-purple-500" />;
      case 'stable':
        return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const filteredPatterns =
    filterCategory === 'all'
      ? mockPatterns
      : mockPatterns.filter((p) => p.category === filterCategory);

  // Generate heatmap data
  const heatmapData = [
    { section: 'Data Input', common: 4, missing: 2, anomaly: 1 },
    { section: 'Quality Metrics', common: 6, missing: 1, anomaly: 2 },
    { section: 'Validation Process', common: 8, missing: 3, anomaly: 0 },
    { section: 'Error Handling', common: 2, missing: 5, anomaly: 1 },
    { section: 'Reporting', common: 3, missing: 2, anomaly: 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Pattern Analysis & Gap Detection</h3>
            <p className="text-gray-600">
              Discovered {mockPatterns.length} patterns and {mockGaps.length} gaps in your
              guidelines
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowHeatmap(!showHeatmap)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                showHeatmap ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <Grid className="w-4 h-4" />
              {showHeatmap ? 'Hide' : 'Show'} Heatmap
            </button>
            <button
              onClick={() => setShowBenchmark(!showBenchmark)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                showBenchmark ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              {showBenchmark ? 'Hide' : 'Show'} Benchmarks
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Activity className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {mockPatterns.filter((p) => p.category === 'common').length}
            </p>
            <p className="text-sm text-gray-600">Common Patterns</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Sparkles className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {mockPatterns.filter((p) => p.category === 'unique').length}
            </p>
            <p className="text-sm text-gray-600">Unique Patterns</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {mockPatterns.filter((p) => p.category === 'missing').length}
            </p>
            <p className="text-sm text-gray-600">Missing Patterns</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {mockGaps.filter((g) => g.severity === 'critical').length}
            </p>
            <p className="text-sm text-gray-600">Critical Gaps</p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patterns List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filter */}
          <div className="bg-white rounded-xl shadow-md p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filter by:</span>
              </div>
              <div className="flex items-center gap-2">
                {['all', 'common', 'unique', 'missing', 'anomaly'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      filterCategory === cat
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Patterns */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <GitBranch className="w-5 h-5" />
              Discovered Patterns
            </h4>

            <div className="space-y-3">
              {filteredPatterns.map((pattern) => (
                <motion.div
                  key={pattern.id}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => setSelectedPattern(pattern)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedPattern?.id === pattern.id
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`px-3 py-1 rounded-lg text-sm font-medium ${getCategoryColor(pattern.category)}`}
                    >
                      {pattern.category}
                    </div>

                    <div className="flex-1">
                      <h5 className="font-semibold text-gray-900 mb-1">{pattern.name}</h5>

                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                        <span className="flex items-center gap-1">
                          <BarChart3 className="w-4 h-4" />
                          {pattern.frequency}% frequency
                        </span>
                        <span className="flex items-center gap-1">
                          Impact: {getImpactIcon(pattern.impact)} {pattern.impact}
                        </span>
                        <span className="flex items-center gap-1">
                          Trend: {getTrendIcon(pattern.trend)}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {pattern.examples.slice(0, 2).map((example, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600"
                          >
                            {example}
                          </span>
                        ))}
                        {pattern.examples.length > 2 && (
                          <span className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600">
                            +{pattern.examples.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {pattern.relatedRequirements} requirements
                      </div>
                      <div className="text-xs text-gray-600">
                        {Math.round(pattern.confidence * 100)}% confidence
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Gaps */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Identified Gaps
            </h4>

            <div className="space-y-3">
              {mockGaps.map((gap) => (
                <motion.div
                  key={gap.id}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => setSelectedGap(gap)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedGap?.id === gap.id
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`px-3 py-1 rounded-lg text-sm font-medium ${getSeverityColor(gap.severity)}`}
                    >
                      {gap.severity}
                    </div>

                    <div className="flex-1">
                      <p className="text-gray-900 font-medium mb-2">{gap.description}</p>

                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                        <Info className="w-4 h-4" />
                        <span>{gap.suggestedAction}</span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {gap.affectedAreas.map((area, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600"
                          >
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs text-gray-600">
                        {Math.round(gap.confidence * 100)}% confidence
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          {/* Pattern Heatmap */}
          {showHeatmap && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Grid className="w-5 h-5" />
                Pattern Distribution Heatmap
              </h4>

              <div className="space-y-3">
                {heatmapData.map((row, idx) => (
                  <div key={idx}>
                    <div className="text-sm font-medium text-gray-700 mb-1">{row.section}</div>
                    <div className="flex gap-1">
                      {[...Array(row.common)].map((_, i) => (
                        <div key={`c${i}`} className="w-4 h-4 bg-purple-500 rounded-sm" />
                      ))}
                      {[...Array(row.missing)].map((_, i) => (
                        <div key={`m${i}`} className="w-4 h-4 bg-purple-500 rounded-sm" />
                      ))}
                      {[...Array(row.anomaly)].map((_, i) => (
                        <div key={`a${i}`} className="w-4 h-4 bg-purple-500 rounded-sm" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-center gap-4 text-xs">
                <span className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-purple-500 rounded-sm" /> Common
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-purple-500 rounded-sm" /> Missing
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-purple-500 rounded-sm" /> Anomaly
                </span>
              </div>
            </div>
          )}

          {/* Benchmark Comparison */}
          {showBenchmark && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Industry Benchmarks
              </h4>

              <div className="space-y-4">
                {mockBenchmarks.map((benchmark, idx) => (
                  <div key={idx}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">
                        {benchmark.category}
                      </span>
                      <span
                        className={`text-sm font-bold ${
                          benchmark.yourScore >= benchmark.industryAverage
                            ? 'text-purple-600'
                            : 'text-purple-600'
                        }`}
                      >
                        {benchmark.percentile}th percentile
                      </span>
                    </div>

                    <div className="relative h-6 bg-gray-100 rounded-full overflow-hidden">
                      {/* Industry average marker */}
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-gray-400 z-20"
                        style={{ left: `${benchmark.industryAverage}%` }}
                      />

                      {/* Your score */}
                      <div
                        className={`absolute top-0 bottom-0 ${
                          benchmark.yourScore >= benchmark.industryAverage
                            ? 'bg-purple-500'
                            : 'bg-purple-500'
                        }`}
                        style={{ width: `${benchmark.yourScore}%` }}
                      />

                      {/* Top performer marker */}
                      <div
                        className="absolute top-0 bottom-0 w-1 bg-purple-600 z-20"
                        style={{ left: `${benchmark.topPerformer}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between mt-1 text-xs text-gray-600">
                      <span>Your Score: {benchmark.yourScore}%</span>
                      <span>Industry Avg: {benchmark.industryAverage}%</span>
                      <span>Top: {benchmark.topPerformer}%</span>
                    </div>
                  </div>
                ))}
              </div>

              <button className="mt-4 w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
                Generate Improvement Report
              </button>
            </div>
          )}

          {/* Selected Pattern Details */}
          {selectedPattern && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Pattern Details</h4>

              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-600">Pattern Name</span>
                  <p className="font-medium text-gray-900">{selectedPattern.name}</p>
                </div>

                <div>
                  <span className="text-sm text-gray-600">Examples</span>
                  <ul className="mt-1 space-y-1">
                    {selectedPattern.examples.map((example, idx) => (
                      <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                        {example}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="text-sm text-gray-600">Recommendation</span>
                  <p className="text-sm text-gray-700 mt-1">
                    {selectedPattern.category === 'missing'
                      ? 'Consider implementing this pattern to align with industry standards.'
                      : selectedPattern.category === 'anomaly'
                        ? 'Review this pattern for potential issues or inconsistencies.'
                        : 'This pattern is well-established. Ensure consistent implementation.'}
                  </p>
                </div>

                <button className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                  <Eye className="w-4 h-4" />
                  View Related Requirements
                </button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <button className="w-full px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <Download className="w-4 h-4" />
              Export Analysis Report
            </button>
            <button className="w-full px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Re-analyze with Different Model
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
