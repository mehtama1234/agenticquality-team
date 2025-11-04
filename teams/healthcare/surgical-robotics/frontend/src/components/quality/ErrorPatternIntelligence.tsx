import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  TrendingUp,
  TrendingDown,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  Zap,
  BarChart3,
  LineChart,
  PieChart,
  Filter,
  Search,
  Calendar,
  Eye,
  ChevronRight,
  ChevronDown,
  Download,
  RefreshCw,
  Settings,
  Star,
  Lightbulb
} from 'lucide-react';

interface ErrorPattern {
  id: string;
  name: string;
  description: string;
  category: 'detection' | 'tracking' | 'privacy' | 'performance' | 'data_quality';
  severity: 'critical' | 'high' | 'medium' | 'low';
  frequency: number;
  trend: {
    direction: 'up' | 'down' | 'stable';
    change: number;
    period: string;
  };
  rootCauses: Array<{
    cause: string;
    likelihood: number;
    evidence: string[];
  }>;
  affectedComponents: string[];
  timeDistribution: Array<{
    hour: number;
    count: number;
  }>;
  correlations: Array<{
    pattern: string;
    correlation: number;
    significance: string;
  }>;
  recommendations: Array<{
    action: string;
    priority: 'high' | 'medium' | 'low';
    impact: string;
    effort: 'low' | 'medium' | 'high';
  }>;
  lastOccurrence: string;
  firstDetected: string;
  avgResolutionTime: string;
  predictiveModel: {
    accuracy: number;
    nextPredictedOccurrence?: string;
    confidence: number;
  };
}

interface ErrorPatternIntelligenceProps {
  patterns?: ErrorPattern[];
  title?: string;
  subtitle?: string;
  className?: string;
  timeRange?: string;
  onPatternClick?: (pattern: ErrorPattern) => void;
  onRecommendationAction?: (patternId: string, recommendation: string) => void;
}

const ErrorPatternIntelligence: React.FC<ErrorPatternIntelligenceProps> = ({
  patterns: propPatterns,
  title = "Error Pattern Intelligence Center",
  subtitle = "AI-powered error pattern analysis, predictions, and intelligent recommendations",
  className = "",
  timeRange = "7d",
  onPatternClick,
  onRecommendationAction
}) => {
  const [selectedPattern, setSelectedPattern] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'analytics'>('list');
  const [searchTerm, setSearchTerm] = useState('');

  // Default error patterns for security video domain
  const defaultPatterns: ErrorPattern[] = [
    {
      id: 'EP-001',
      name: 'Low-Light Detection Degradation',
      description: 'Face detection accuracy drops significantly during low-light conditions (evening/night hours)',
      category: 'detection',
      severity: 'high',
      frequency: 67,
      trend: { direction: 'up', change: 23.5, period: 'last 7 days' },
      rootCauses: [
        {
          cause: 'Insufficient training data for low-light scenarios',
          likelihood: 85,
          evidence: ['Model trained primarily on daylight images', 'Validation set lacks diverse lighting conditions']
        },
        {
          cause: 'Image preprocessing not optimized for low-light',
          likelihood: 72,
          evidence: ['No adaptive brightness enhancement', 'Static contrast adjustment parameters']
        },
        {
          cause: 'Camera hardware limitations',
          likelihood: 45,
          evidence: ['Low-light sensor sensitivity insufficient', 'Auto-exposure compensation delays']
        }
      ],
      affectedComponents: ['FaceDetector-v2', 'PreprocessingPipeline', 'QualityValidator'],
      timeDistribution: [
        { hour: 0, count: 12 }, { hour: 1, count: 15 }, { hour: 2, count: 18 },
        { hour: 3, count: 14 }, { hour: 4, count: 10 }, { hour: 5, count: 8 },
        { hour: 6, count: 4 }, { hour: 7, count: 2 }, { hour: 8, count: 1 },
        { hour: 9, count: 0 }, { hour: 10, count: 0 }, { hour: 11, count: 0 },
        { hour: 12, count: 0 }, { hour: 13, count: 0 }, { hour: 14, count: 0 },
        { hour: 15, count: 0 }, { hour: 16, count: 0 }, { hour: 17, count: 1 },
        { hour: 18, count: 3 }, { hour: 19, count: 8 }, { hour: 20, count: 12 },
        { hour: 21, count: 16 }, { hour: 22, count: 14 }, { hour: 23, count: 13 }
      ],
      correlations: [
        { pattern: 'Camera Motion Blur', correlation: 0.68, significance: 'high' },
        { pattern: 'Ambient Light Changes', correlation: 0.89, significance: 'very_high' },
        { pattern: 'Processing Queue Backup', correlation: 0.34, significance: 'medium' }
      ],
      recommendations: [
        {
          action: 'Retrain model with augmented low-light dataset',
          priority: 'high',
          impact: 'Reduce low-light detection errors by 60-80%',
          effort: 'high'
        },
        {
          action: 'Implement adaptive preprocessing pipeline',
          priority: 'high',
          impact: 'Improve image quality before detection',
          effort: 'medium'
        },
        {
          action: 'Add temporal smoothing for consistent detections',
          priority: 'medium',
          impact: 'Reduce flickering detection results',
          effort: 'low'
        }
      ],
      lastOccurrence: '2024-01-19 22:45',
      firstDetected: '2024-01-12 19:30',
      avgResolutionTime: '2.5 hours',
      predictiveModel: {
        accuracy: 87.3,
        nextPredictedOccurrence: '2024-01-20 20:15',
        confidence: 82
      }
    },
    {
      id: 'EP-002',
      name: 'Multi-Person Tracking Confusion',
      description: 'Identity confusion when multiple people are present in close proximity',
      category: 'tracking',
      severity: 'medium',
      frequency: 34,
      trend: { direction: 'stable', change: -2.1, period: 'last 7 days' },
      rootCauses: [
        {
          cause: 'Insufficient person re-identification features',
          likelihood: 78,
          evidence: ['ReID model accuracy below threshold', 'Feature similarity too high between individuals']
        },
        {
          cause: 'Occlusion handling limitations',
          likelihood: 65,
          evidence: ['Track loss during person overlap', 'No temporal track memory']
        }
      ],
      affectedComponents: ['PersonTracker-v1', 'ReIDModel', 'TrackManager'],
      timeDistribution: Array.from({ length: 24 }, (_, hour) => ({
        hour,
        count: Math.floor(Math.random() * 8) + (hour >= 9 && hour <= 17 ? 5 : 0)
      })),
      correlations: [
        { pattern: 'Crowded Scene Detection', correlation: 0.73, significance: 'high' },
        { pattern: 'Camera Angle Issues', correlation: 0.45, significance: 'medium' }
      ],
      recommendations: [
        {
          action: 'Upgrade person re-identification model',
          priority: 'high',
          impact: 'Reduce identity confusion by 50%',
          effort: 'medium'
        },
        {
          action: 'Implement advanced occlusion handling',
          priority: 'medium',
          impact: 'Maintain tracks during overlap events',
          effort: 'medium'
        }
      ],
      lastOccurrence: '2024-01-19 15:22',
      firstDetected: '2024-01-10 11:45',
      avgResolutionTime: '45 minutes',
      predictiveModel: {
        accuracy: 74.8,
        confidence: 71
      }
    },
    {
      id: 'EP-003',
      name: 'Privacy Filter Activation Delays',
      description: 'Delays in privacy protection activation leading to temporary exposure of sensitive data',
      category: 'privacy',
      severity: 'critical',
      frequency: 12,
      trend: { direction: 'down', change: -15.3, period: 'last 7 days' },
      rootCauses: [
        {
          cause: 'Processing pipeline bottleneck',
          likelihood: 89,
          evidence: ['Queue backup during peak load', 'Privacy filter runs after detection']
        },
        {
          cause: 'Insufficient computational resources',
          likelihood: 67,
          evidence: ['GPU memory spikes during processing', 'CPU utilization > 90%']
        }
      ],
      affectedComponents: ['PrivacyFilter', 'ProcessingQueue', 'ResourceManager'],
      timeDistribution: Array.from({ length: 24 }, (_, hour) => ({
        hour,
        count: hour >= 8 && hour <= 18 ? Math.floor(Math.random() * 3) + 1 : 0
      })),
      correlations: [
        { pattern: 'High Processing Load', correlation: 0.84, significance: 'very_high' },
        { pattern: 'Memory Pressure Events', correlation: 0.71, significance: 'high' }
      ],
      recommendations: [
        {
          action: 'Prioritize privacy filter in processing queue',
          priority: 'high',
          impact: 'Eliminate privacy exposure delays',
          effort: 'low'
        },
        {
          action: 'Scale processing resources dynamically',
          priority: 'high',
          impact: 'Handle peak load without delays',
          effort: 'medium'
        }
      ],
      lastOccurrence: '2024-01-19 14:12',
      firstDetected: '2024-01-15 09:30',
      avgResolutionTime: '8 minutes',
      predictiveModel: {
        accuracy: 91.2,
        nextPredictedOccurrence: '2024-01-22 11:30',
        confidence: 88
      }
    },
    {
      id: 'EP-004',
      name: 'Frame Processing Latency Spikes',
      description: 'Periodic spikes in frame processing latency exceeding SLA thresholds',
      category: 'performance',
      severity: 'medium',
      frequency: 28,
      trend: { direction: 'down', change: -8.7, period: 'last 7 days' },
      rootCauses: [
        {
          cause: 'Garbage collection interference',
          likelihood: 73,
          evidence: ['GC pauses correlate with latency spikes', 'Memory allocation patterns']
        },
        {
          cause: 'Network I/O blocking operations',
          likelihood: 58,
          evidence: ['Database query timeouts', 'Network congestion events']
        }
      ],
      affectedComponents: ['ProcessingEngine', 'DatabaseConnector', 'NetworkLayer'],
      timeDistribution: Array.from({ length: 24 }, (_, hour) => ({
        hour,
        count: Math.floor(Math.random() * 5)
      })),
      correlations: [
        { pattern: 'Memory Usage Peaks', correlation: 0.67, significance: 'high' },
        { pattern: 'Database Connection Pool Exhaustion', correlation: 0.52, significance: 'medium' }
      ],
      recommendations: [
        {
          action: 'Optimize garbage collection settings',
          priority: 'medium',
          impact: 'Reduce latency spike frequency by 40%',
          effort: 'low'
        },
        {
          action: 'Implement async database operations',
          priority: 'medium',
          impact: 'Eliminate blocking I/O delays',
          effort: 'medium'
        }
      ],
      lastOccurrence: '2024-01-19 16:08',
      firstDetected: '2024-01-11 14:22',
      avgResolutionTime: '12 minutes',
      predictiveModel: {
        accuracy: 79.5,
        confidence: 76
      }
    },
    {
      id: 'EP-005',
      name: 'Corrupted Frame Detection',
      description: 'Detection of corrupted or malformed video frames causing processing errors',
      category: 'data_quality',
      severity: 'low',
      frequency: 15,
      trend: { direction: 'stable', change: 1.2, period: 'last 7 days' },
      rootCauses: [
        {
          cause: 'Network transmission errors',
          likelihood: 82,
          evidence: ['Packet loss during video streaming', 'Network congestion correlation']
        },
        {
          cause: 'Camera hardware issues',
          likelihood: 43,
          evidence: ['Specific camera models affected', 'Temperature correlation']
        }
      ],
      affectedComponents: ['FrameValidator', 'VideoDecoder', 'NetworkReceiver'],
      timeDistribution: Array.from({ length: 24 }, (_, hour) => ({
        hour,
        count: Math.floor(Math.random() * 3)
      })),
      correlations: [
        { pattern: 'Network Congestion Events', correlation: 0.75, significance: 'high' },
        { pattern: 'Hardware Temperature Alerts', correlation: 0.41, significance: 'medium' }
      ],
      recommendations: [
        {
          action: 'Implement robust frame validation',
          priority: 'low',
          impact: 'Prevent corrupted frame processing',
          effort: 'low'
        },
        {
          action: 'Add network redundancy for critical streams',
          priority: 'medium',
          impact: 'Reduce transmission error rate',
          effort: 'high'
        }
      ],
      lastOccurrence: '2024-01-19 11:33',
      firstDetected: '2024-01-08 16:15',
      avgResolutionTime: '3 minutes',
      predictiveModel: {
        accuracy: 68.4,
        confidence: 63
      }
    }
  ];

  const patterns = propPatterns || defaultPatterns;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'detection': return <Eye className="w-4 h-4" />;
      case 'tracking': return <Target className="w-4 h-4" />;
      case 'privacy': return <CheckCircle className="w-4 h-4" />;
      case 'performance': return <Zap className="w-4 h-4" />;
      case 'data_quality': return <BarChart3 className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'up': return <TrendingUp className="w-4 h-4 text-red-600" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-green-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCorrelationStrength = (correlation: number) => {
    if (correlation >= 0.8) return { label: 'Very High', color: 'text-red-600' };
    if (correlation >= 0.6) return { label: 'High', color: 'text-orange-600' };
    if (correlation >= 0.4) return { label: 'Medium', color: 'text-yellow-600' };
    return { label: 'Low', color: 'text-green-600' };
  };

  const filteredPatterns = patterns.filter(pattern => {
    const matchesCategory = filterCategory === 'all' || pattern.category === filterCategory;
    const matchesSeverity = filterSeverity === 'all' || pattern.severity === filterSeverity;
    const matchesSearch = searchTerm === '' ||
      pattern.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pattern.description.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSeverity && matchesSearch;
  });

  const totalPatterns = patterns.length;
  const criticalPatterns = patterns.filter(p => p.severity === 'critical').length;
  const highFrequencyPatterns = patterns.filter(p => p.frequency > 50).length;
  const avgAccuracy = patterns.reduce((sum, p) => sum + p.predictiveModel.accuracy, 0) / patterns.length;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Brain className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                <p className="text-sm text-gray-600">{subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-3xl font-bold text-purple-600">{totalPatterns}</div>
                <div className="text-sm text-gray-600">Patterns Detected</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    viewMode === 'list' ? 'bg-purple-100 text-purple-700' : 'text-gray-600 hover:text-purple-600'
                  }`}
                >
                  List
                </button>
                <button
                  onClick={() => setViewMode('analytics')}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    viewMode === 'analytics' ? 'bg-purple-100 text-purple-700' : 'text-gray-600 hover:text-purple-600'
                  }`}
                >
                  Analytics
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="p-6 bg-gradient-to-br from-purple-50 to-white">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-xl font-bold text-red-600">{criticalPatterns}</div>
              <div className="text-xs text-gray-600 mb-1">Critical Patterns</div>
              <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                High Priority
              </div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-orange-600">{highFrequencyPatterns}</div>
              <div className="text-xs text-gray-600 mb-1">High Frequency</div>
              <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                &gt;50 occurrences
              </div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-green-600">{avgAccuracy.toFixed(1)}%</div>
              <div className="text-xs text-gray-600 mb-1">Prediction Accuracy</div>
              <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                ML Models
              </div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-blue-600">{timeRange}</div>
              <div className="text-xs text-gray-600 mb-1">Analysis Period</div>
              <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                Current Range
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search patterns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1 text-sm"
            >
              <option value="all">All Categories</option>
              <option value="detection">Detection</option>
              <option value="tracking">Tracking</option>
              <option value="privacy">Privacy</option>
              <option value="performance">Performance</option>
              <option value="data_quality">Data Quality</option>
            </select>
          </div>

          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1 text-sm"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <button className="ml-auto px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700 transition-colors flex items-center gap-1">
            <Download className="w-3 h-3" />
            Export Report
          </button>
        </div>
      </div>

      {/* Pattern List/Analytics View */}
      {viewMode === 'list' ? (
        <div className="space-y-4">
          {filteredPatterns.map((pattern) => (
            <motion.div
              key={pattern.id}
              className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-all duration-200"
              layout
            >
              <div
                className="p-6 cursor-pointer"
                onClick={() => {
                  setSelectedPattern(selectedPattern === pattern.id ? null : pattern.id);
                  if (onPatternClick) onPatternClick(pattern);
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm font-mono text-gray-500">{pattern.id}</span>
                      <div className="flex items-center gap-1">
                        {getCategoryIcon(pattern.category)}
                        <span className="text-xs text-gray-500 capitalize">{pattern.category.replace('_', ' ')}</span>
                      </div>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(pattern.severity)}`}>
                        {pattern.severity}
                      </span>
                      <div className="flex items-center gap-1">
                        {getTrendIcon(pattern.trend.direction)}
                        <span className="text-sm text-gray-600">
                          {pattern.trend.change > 0 ? '+' : ''}{pattern.trend.change}% {pattern.trend.period}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{pattern.name}</h3>
                    <p className="text-sm text-gray-600 mb-3">{pattern.description}</p>

                    <div className="flex items-center gap-6 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4" />
                        <span>{pattern.frequency} occurrences</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>Avg resolution: {pattern.avgResolutionTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Brain className="w-4 h-4" />
                        <span>ML accuracy: {pattern.predictiveModel.accuracy.toFixed(1)}%</span>
                      </div>
                      {pattern.predictiveModel.nextPredictedOccurrence && (
                        <div className="flex items-center gap-2 text-orange-600">
                          <Calendar className="w-4 h-4" />
                          <span>Next predicted: {new Date(pattern.predictiveModel.nextPredictedOccurrence).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${selectedPattern === pattern.id ? 'rotate-90' : ''}`} />
                </div>
              </div>

              {/* Expanded Details */}
              <AnimatePresence>
                {selectedPattern === pattern.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-gray-200 bg-gray-50"
                  >
                    <div className="p-6">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Root Causes Analysis */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-4">Root Causes Analysis</h4>
                          <div className="space-y-3">
                            {pattern.rootCauses.map((cause, idx) => (
                              <div key={idx} className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-start justify-between mb-2">
                                  <h5 className="text-sm font-medium text-gray-900">{cause.cause}</h5>
                                  <span className="text-sm font-semibold text-purple-600">{cause.likelihood}%</span>
                                </div>
                                <div className="text-xs text-gray-600">
                                  <div className="font-medium mb-1">Evidence:</div>
                                  <ul className="space-y-1">
                                    {cause.evidence.map((evidence, evidenceIdx) => (
                                      <li key={evidenceIdx} className="flex items-start gap-1">
                                        <span className="w-1 h-1 bg-gray-400 rounded-full mt-1.5 flex-shrink-0"></span>
                                        {evidence}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="mt-2">
                                  <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                      className="bg-purple-600 h-2 rounded-full"
                                      style={{ width: `${cause.likelihood}%` }}
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Correlations & Time Distribution */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-4">Pattern Correlations</h4>
                          <div className="space-y-3 mb-6">
                            {pattern.correlations.map((correlation, idx) => {
                              const strength = getCorrelationStrength(correlation.correlation);
                              return (
                                <div key={idx} className="bg-white rounded-lg border border-gray-200 p-3">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-900">{correlation.pattern}</span>
                                    <span className={`text-sm font-semibold ${strength.color}`}>
                                      {(correlation.correlation * 100).toFixed(0)}%
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                                      <div
                                        className="bg-purple-600 h-1.5 rounded-full"
                                        style={{ width: `${correlation.correlation * 100}%` }}
                                      />
                                    </div>
                                    <span className={`text-xs ${strength.color}`}>{strength.label}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <h5 className="text-sm font-semibold text-gray-900 mb-4">Time Distribution</h5>
                          <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="grid grid-cols-12 gap-1 h-20 items-end">
                              {pattern.timeDistribution.map((data) => {
                                const maxCount = Math.max(...pattern.timeDistribution.map(d => d.count));
                                const height = maxCount > 0 ? (data.count / maxCount) * 100 : 0;
                                return (
                                  <div
                                    key={data.hour}
                                    className="bg-purple-600 rounded-t"
                                    style={{ height: `${height}%` }}
                                    title={`${data.hour}:00 - ${data.count} occurrences`}
                                  />
                                );
                              })}
                            </div>
                            <div className="grid grid-cols-12 gap-1 mt-2 text-xs text-gray-600 text-center">
                              {Array.from({ length: 12 }, (_, i) => (
                                <div key={i}>{i * 2}</div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Recommendations & Predictions */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-4">AI Recommendations</h4>
                          <div className="space-y-3 mb-6">
                            {pattern.recommendations.map((recommendation, idx) => (
                              <div key={idx} className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <Lightbulb className="w-3 h-3 text-yellow-600" />
                                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(recommendation.priority)}`}>
                                        {recommendation.priority}
                                      </span>
                                    </div>
                                    <p className="text-sm font-medium text-gray-900 mb-1">{recommendation.action}</p>
                                    <p className="text-xs text-gray-600 mb-2">{recommendation.impact}</p>
                                    <div className="text-xs text-gray-500">
                                      Effort: <span className="font-medium">{recommendation.effort}</span>
                                    </div>
                                  </div>
                                </div>
                                <button
                                  onClick={() => onRecommendationAction && onRecommendationAction(pattern.id, recommendation.action)}
                                  className="w-full mt-2 px-3 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium hover:bg-purple-200 transition-colors"
                                >
                                  Implement Recommendation
                                </button>
                              </div>
                            ))}
                          </div>

                          <h5 className="text-sm font-semibold text-gray-900 mb-4">Predictive Model</h5>
                          <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="space-y-3">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Model Accuracy:</span>
                                <span className="font-medium">{pattern.predictiveModel.accuracy.toFixed(1)}%</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Confidence:</span>
                                <span className="font-medium">{pattern.predictiveModel.confidence}%</span>
                              </div>
                              {pattern.predictiveModel.nextPredictedOccurrence && (
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">Next Occurrence:</span>
                                  <span className="font-medium text-orange-600">
                                    {new Date(pattern.predictiveModel.nextPredictedOccurrence).toLocaleDateString()}
                                  </span>
                                </div>
                              )}
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-green-600 h-2 rounded-full"
                                  style={{ width: `${pattern.predictiveModel.accuracy}%` }}
                                />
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
      ) : (
        /* Analytics View */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pattern Distribution by Category</h3>
            <div className="space-y-3">
              {['detection', 'tracking', 'privacy', 'performance', 'data_quality'].map(category => {
                const count = patterns.filter(p => p.category === category).length;
                const percentage = (count / totalPatterns) * 100;
                return (
                  <div key={category} className="flex items-center gap-3">
                    <div className="flex items-center gap-2 w-32">
                      {getCategoryIcon(category)}
                      <span className="text-sm font-medium capitalize">{category.replace('_', ' ')}</span>
                    </div>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium w-12 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Severity Breakdown</h3>
            <div className="space-y-3">
              {['critical', 'high', 'medium', 'low'].map(severity => {
                const count = patterns.filter(p => p.severity === severity).length;
                const percentage = (count / totalPatterns) * 100;
                return (
                  <div key={severity} className="flex items-center gap-3">
                    <div className="w-20">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(severity)}`}>
                        {severity}
                      </span>
                    </div>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          severity === 'critical' ? 'bg-red-600' :
                          severity === 'high' ? 'bg-orange-600' :
                          severity === 'medium' ? 'bg-yellow-600' : 'bg-green-600'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium w-12 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {filteredPatterns.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Patterns Found</h3>
          <p className="text-gray-600">No error patterns match your current filters. Try adjusting your search criteria.</p>
        </div>
      )}
    </div>
  );
};

export default ErrorPatternIntelligence;