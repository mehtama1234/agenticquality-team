import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  Users,
  Bot,
  Shield,
  Zap,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Settings,
  Activity,
  Clock,
  Target,
  Network,
  Brain
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/buttons/Button';

interface AggregationStrategy {
  id: string;
  name: string;
  usage: number;
  description: string;
  color: string;
}

interface ConflictResolution {
  id: string;
  timestamp: Date;
  conflictType: string;
  expertsInvolved: string[];
  resolutionStrategy: string;
  outcome: string;
  timeToResolve: number;
}

interface QualityMetric {
  id: string;
  name: string;
  value: number;
  trend: 'up' | 'down' | 'stable';
  unit: string;
}

export const AggregationQualityTheatre: React.FC = () => {
  const [currentView, setCurrentView] = useState<'overview' | 'strategies' | 'conflicts' | 'evolution'>('overview');
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [theatreData, setTheatreData] = useState<any>(null);

  // Mock data for aggregation theatre
  const mockTheatreData = {
    strategies: [
      {
        id: 'weighted-consensus',
        name: 'Weighted Consensus',
        usage: 45.2,
        description: 'Expert opinions weighted by expertise and confidence',
        color: '#3b82f6'
      },
      {
        id: 'conservative',
        name: 'Conservative Approach',
        usage: 23.1,
        description: 'Prioritizes accuracy over speed, multiple validation steps',
        color: '#10b981'
      },
      {
        id: 'creative',
        name: 'Creative Synthesis',
        usage: 18.7,
        description: 'Combines diverse perspectives for innovative solutions',
        color: '#8b5cf6'
      },
      {
        id: 'evidence-based',
        name: 'Evidence-Based',
        usage: 8.9,
        description: 'Relies heavily on data and empirical evidence',
        color: '#f59e0b'
      },
      {
        id: 'domain-specific',
        name: 'Domain-Specific',
        usage: 4.1,
        description: 'Tailored approaches for specialized domains',
        color: '#ec4899'
      }
    ],
    qualityMetrics: [
      {
        id: 'consensus-level',
        name: 'Consensus Level',
        value: 94.8,
        trend: 'up' as const,
        unit: '%'
      },
      {
        id: 'evidence-strength',
        name: 'Evidence Strength',
        value: 8.9,
        trend: 'stable' as const,
        unit: '/10'
      },
      {
        id: 'response-time',
        name: 'Response Time',
        value: 127,
        trend: 'down' as const,
        unit: 'ms'
      },
      {
        id: 'conflict-resolution',
        name: 'Conflict Resolution Rate',
        value: 93.7,
        trend: 'up' as const,
        unit: '%'
      }
    ],
    recentConflicts: [
      {
        id: 'conf-001',
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        conflictType: 'Annotation Disagreement',
        expertsInvolved: ['Dr. Sarah Chen', 'AI Quality Agent Alpha'],
        resolutionStrategy: 'Evidence-based mediation',
        outcome: 'Consensus achieved with additional evidence review',
        timeToResolve: 89
      },
      {
        id: 'conf-002',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        conflictType: 'Quality Standard Interpretation',
        expertsInvolved: ['Senior Reviewer Mike', 'QA Specialist Lisa'],
        resolutionStrategy: 'Domain expert consultation',
        outcome: 'Clarified guidelines, updated standards',
        timeToResolve: 156
      },
      {
        id: 'conf-003',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        conflictType: 'Performance vs Quality Trade-off',
        expertsInvolved: ['AI Speed Agent', 'Quality Validator', 'Human Reviewer'],
        resolutionStrategy: 'Weighted consensus with quality priority',
        outcome: 'Balanced approach adopted',
        timeToResolve: 234
      }
    ],
    liveStats: {
      activeExperts: 3,
      currentConsensus: 97.4,
      conflictsResolved: 156,
      averageResolutionTime: 89,
      qualityImprovement: 18.5
    }
  };

  // Initialize data
  useEffect(() => {
    setTheatreData(mockTheatreData);
  }, []);

  // Simulate real-time updates
  useEffect(() => {
    if (!isLiveMode) return;

    const interval = setInterval(() => {
      setTheatreData((prev: any) => ({
        ...prev,
        liveStats: {
          ...prev.liveStats,
          currentConsensus: 97.4 + Math.random() * 2 - 1,
          conflictsResolved: prev.liveStats.conflictsResolved + Math.floor(Math.random() * 2),
          averageResolutionTime: 89 + Math.random() * 20 - 10
        }
      }));
    }, 4000);

    return () => clearInterval(interval);
  }, [isLiveMode]);

  if (!theatreData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-6 h-6 text-blue-500 animate-pulse" />
          <span className="text-blue-700">Loading Aggregation Theatre...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Header */}
      <div className="flex-shrink-0 p-6 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <BarChart3 className="w-6 h-6 text-blue-500" />
              Aggregation Quality Theatre
            </h1>
            <p className="text-gray-600">Multi-expert consensus building and conflict resolution</p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={() => setIsLiveMode(!isLiveMode)}
              variant="ghost"
              size="sm"
              className="flex items-center gap-2"
            >
              {isLiveMode ? <Activity className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
              {isLiveMode ? 'Live' : 'Paused'}
            </Button>
            <div className="flex items-center gap-2">
              <motion.div
                className="w-2 h-2 rounded-full bg-blue-500"
                animate={isLiveMode ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
              />
              <span className="text-sm text-blue-700">{theatreData.liveStats.activeExperts} Experts Active</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mt-4">
          {[
            { id: 'overview', label: 'Live Overview', icon: Activity },
            { id: 'strategies', label: 'Strategy Orchestra', icon: Settings },
            { id: 'conflicts', label: 'Conflict Resolution', icon: Shield },
            { id: 'evolution', label: 'Quality Evolution', icon: TrendingUp }
          ].map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              onClick={() => setCurrentView(id as any)}
              variant={currentView === id ? 'default' : 'ghost'}
              size="sm"
              className={`flex items-center gap-2 ${currentView === id ? 'bg-blue-100 text-blue-700' : ''}`}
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
              <LiveOverview theatreData={theatreData} />
            )}
            {currentView === 'strategies' && (
              <StrategyOrchestra strategies={theatreData.strategies} />
            )}
            {currentView === 'conflicts' && (
              <ConflictResolution conflicts={theatreData.recentConflicts} />
            )}
            {currentView === 'evolution' && (
              <QualityEvolution metrics={theatreData.qualityMetrics} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// Live Overview Component
const LiveOverview: React.FC<{ theatreData: any }> = ({ theatreData }) => (
  <div className="space-y-6">
    {/* Live Metrics Grid */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="bg-gradient-to-br from-white to-blue-50 border border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {theatreData.liveStats.currentConsensus.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">Live Consensus</div>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-white to-green-50 border border-green-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-green-600">
                {theatreData.liveStats.conflictsResolved}
              </div>
              <div className="text-sm text-gray-600">Conflicts Resolved</div>
            </div>
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-white to-purple-50 border border-purple-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {theatreData.liveStats.averageResolutionTime.toFixed(0)}ms
              </div>
              <div className="text-sm text-gray-600">Avg Resolution Time</div>
            </div>
            <Clock className="w-8 h-8 text-purple-500" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-white to-orange-50 border border-orange-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-orange-600">
                +{theatreData.liveStats.qualityImprovement}%
              </div>
              <div className="text-sm text-gray-600">Quality Improvement</div>
            </div>
            <TrendingUp className="w-8 h-8 text-orange-500" />
          </div>
        </CardContent>
      </Card>
    </div>

    {/* Live Collaboration Network */}
    <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Network className="w-5 h-5 text-blue-500" />
          Live Expert Collaboration Network
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center h-48 relative">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center"
          >
            <BarChart3 className="w-12 h-12 text-blue-600" />
          </motion.div>

          <div className="absolute top-0 left-0 w-full h-full">
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-16 h-16 rounded-full bg-white border-2 border-blue-300 flex items-center justify-center"
                style={{
                  top: `${20 + i * 30}%`,
                  left: `${10 + i * 35}%`,
                }}
                animate={{
                  y: [0, -10, 0],
                  scale: [1, 1.05, 1]
                }}
                transition={{
                  duration: 2 + i * 0.5,
                  repeat: Infinity,
                  delay: i * 0.3
                }}
              >
                <Users className="w-6 h-6 text-blue-600" />
              </motion.div>
            ))}
          </div>

          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
            <div className="text-center">
              <div className="text-lg font-bold text-gray-900">Multi-Expert Consensus</div>
              <div className="text-sm text-gray-600">{theatreData.liveStats.currentConsensus.toFixed(1)}% Agreement</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
);

// Strategy Orchestra Component
const StrategyOrchestra: React.FC<{ strategies: AggregationStrategy[] }> = ({ strategies }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {strategies.map((strategy, index) => (
        <motion.div
          key={strategy.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="h-full hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{strategy.name}</span>
                <div className="text-2xl font-bold" style={{ color: strategy.color }}>
                  {strategy.usage}%
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">{strategy.description}</p>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Usage Rate</span>
                  <span className="font-medium">{strategy.usage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    className="h-2 rounded-full"
                    style={{ backgroundColor: strategy.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${strategy.usage}%` }}
                    transition={{ duration: 1, delay: index * 0.2 }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  </div>
);

// Conflict Resolution Component
const ConflictResolution: React.FC<{ conflicts: ConflictResolution[] }> = ({ conflicts }) => (
  <div className="space-y-4">
    {conflicts.map((conflict, index) => (
      <motion.div
        key={conflict.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-lg text-gray-900">{conflict.conflictType}</h3>
                <p className="text-sm text-gray-500">{conflict.timestamp.toLocaleString()}</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Resolution Time</div>
                <div className="text-lg font-bold text-green-600">{conflict.timeToResolve}ms</div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Experts Involved</h4>
                <div className="flex flex-wrap gap-2">
                  {conflict.expertsInvolved.map((expert, idx) => (
                    <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                      {expert}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-700 mb-1">Resolution Strategy</h4>
                <p className="text-sm text-gray-600">{conflict.resolutionStrategy}</p>
              </div>

              <div>
                <h4 className="font-medium text-gray-700 mb-1">Outcome</h4>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <p className="text-sm text-green-700">{conflict.outcome}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    ))}
  </div>
);

// Quality Evolution Component
const QualityEvolution: React.FC<{ metrics: QualityMetric[] }> = ({ metrics }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    {metrics.map((metric, index) => (
      <motion.div
        key={metric.id}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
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
                 metric.trend === 'down' ? <AlertTriangle className="w-4 h-4" /> :
                 <Activity className="w-4 h-4" />}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {metric.value}{metric.unit}
              </div>
              <div className={`text-sm font-medium ${
                metric.trend === 'up' ? 'text-green-600' :
                metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {metric.trend === 'up' ? 'Improving' :
                 metric.trend === 'down' ? 'Optimizing' : 'Stable'}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    ))}
  </div>
);