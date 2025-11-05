import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Users,
  Bot,
  Target,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Zap,
  Shield,
  TrendingUp,
  Eye,
  ChevronRight,
  Play,
  Pause,
  Settings,
  Network,
  Cpu
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/buttons/Button';

// Enhanced types for router intelligence
interface ExpertPersonality {
  id: string;
  name: string;
  expertise: string[];
  workingStyle: string;
  traits: string[];
  currentStatus: 'active' | 'idle' | 'busy';
  successRate: number;
}

interface IntelligenceEvent {
  id: string;
  timestamp: Date;
  type: 'discovery' | 'optimization' | 'learning' | 'breakthrough';
  description: string;
  impact: string;
  confidence: number;
}

interface RoutingDecision {
  id: string;
  timestamp: string;
  taskType: string;
  expertSelected: string;
  confidence: number;
  reasoning: string;
  outcome: 'success' | 'pending' | 'failed';
  responseTime: number;
}

export const RouterIntelligenceStudio: React.FC = () => {
  const [currentView, setCurrentView] = useState<'overview' | 'experts' | 'events' | 'decisions'>('overview');
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [routerData, setRouterData] = useState<any>(null);

  // Mock data with sophisticated routing intelligence
  const mockRouterData = {
    systemMetrics: {
      routingAccuracy: 94.2,
      averageResponseTime: 127,
      activeRoutes: 15,
      successRate: 98.7,
      intelligenceLevel: 'Advanced Meta-Learning',
      adaptationSpeed: 'Real-time',
      totalDecisions: 2847
    },
    expertPersonalities: [
      {
        id: 'exp-001',
        name: 'Dr. Sarah Chen',
        expertise: ['Quality Assessment', 'Medical Annotation', 'Compliance Review'],
        workingStyle: 'Methodical and thorough',
        traits: ['Detail-oriented', 'Patient', 'Collaborative'],
        currentStatus: 'active' as const,
        successRate: 96.8
      },
      {
        id: 'exp-002',
        name: 'AI Quality Agent Alpha',
        expertise: ['Fast Processing', 'Pattern Recognition', 'Consistency Checking'],
        workingStyle: 'Rapid analysis with high precision',
        traits: ['Fast', 'Accurate', 'Consistent'],
        currentStatus: 'active' as const,
        successRate: 99.2
      },
      {
        id: 'exp-003',
        name: 'Senior Reviewer Mike',
        expertise: ['Complex Cases', 'Edge Case Handling', 'Quality Validation'],
        workingStyle: 'Deep analysis for challenging tasks',
        traits: ['Experienced', 'Insightful', 'Problem-solver'],
        currentStatus: 'busy' as const,
        successRate: 94.5
      }
    ],
    intelligenceEvents: [
      {
        id: 'evt-001',
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        type: 'breakthrough' as const,
        description: 'Discovered new pattern in expert collaboration efficiency',
        impact: 'Improved routing accuracy by 12%',
        confidence: 94
      },
      {
        id: 'evt-002',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        type: 'optimization' as const,
        description: 'Optimized load balancing algorithm',
        impact: 'Reduced average response time by 23ms',
        confidence: 88
      },
      {
        id: 'evt-003',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        type: 'learning' as const,
        description: 'Learned new quality assessment patterns',
        impact: 'Enhanced prediction accuracy for complex tasks',
        confidence: 92
      }
    ],
    recentDecisions: [
      {
        id: 'dec-001',
        timestamp: new Date().toLocaleTimeString(),
        taskType: 'Medical Image Annotation',
        expertSelected: 'Dr. Sarah Chen',
        confidence: 96,
        reasoning: 'High expertise match, available, optimal workload',
        outcome: 'success' as const,
        responseTime: 145
      },
      {
        id: 'dec-002',
        timestamp: new Date(Date.now() - 2 * 60 * 1000).toLocaleTimeString(),
        taskType: 'Quality Consistency Check',
        expertSelected: 'AI Quality Agent Alpha',
        confidence: 99,
        reasoning: 'Perfect automation match, instant processing capability',
        outcome: 'success' as const,
        responseTime: 87
      },
      {
        id: 'dec-003',
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toLocaleTimeString(),
        taskType: 'Complex Edge Case Review',
        expertSelected: 'Senior Reviewer Mike',
        confidence: 92,
        reasoning: 'Specialized experience required, best match for complexity',
        outcome: 'pending' as const,
        responseTime: 234
      }
    ]
  };

  // Initialize data
  useEffect(() => {
    setRouterData(mockRouterData);
  }, []);

  // Simulate real-time updates
  useEffect(() => {
    if (!isLiveMode) return;

    const interval = setInterval(() => {
      setRouterData((prev: any) => ({
        ...prev,
        systemMetrics: {
          ...prev.systemMetrics,
          routingAccuracy: 94.2 + Math.random() * 2 - 1,
          averageResponseTime: 127 + Math.random() * 20 - 10,
          activeRoutes: 15 + Math.floor(Math.random() * 6 - 3),
          totalDecisions: prev.systemMetrics.totalDecisions + Math.floor(Math.random() * 3)
        }
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, [isLiveMode]);

  if (!routerData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex items-center gap-3">
          <Brain className="w-6 h-6 text-purple-500 animate-pulse" />
          <span className="text-purple-700">Loading Router Intelligence...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <div className="flex-shrink-0 p-6 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <Brain className="w-6 h-6 text-purple-500" />
              Router Intelligence Studio
            </h1>
            <p className="text-gray-600">{routerData.systemMetrics.intelligenceLevel} System</p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={() => setIsLiveMode(!isLiveMode)}
              variant="ghost"
              size="sm"
              className="flex items-center gap-2"
            >
              {isLiveMode ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isLiveMode ? 'Pause' : 'Start'} Live Updates
            </Button>
            <div className="flex items-center gap-2">
              <motion.div
                className="w-2 h-2 rounded-full bg-green-500"
                animate={isLiveMode ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
              />
              <span className="text-sm text-green-700">Intelligence Active</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mt-4">
          {[
            { id: 'overview', label: 'System Overview', icon: Brain },
            { id: 'experts', label: 'Expert Profiles', icon: Users },
            { id: 'events', label: 'Intelligence Events', icon: Zap },
            { id: 'decisions', label: 'Routing Decisions', icon: Target }
          ].map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              onClick={() => setCurrentView(id as any)}
              variant={currentView === id ? 'default' : 'ghost'}
              size="sm"
              className={`flex items-center gap-2 ${currentView === id ? 'bg-purple-100 text-purple-700' : ''}`}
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
              <SystemOverview routerData={routerData} />
            )}
            {currentView === 'experts' && (
              <ExpertProfiles experts={routerData.expertPersonalities} />
            )}
            {currentView === 'events' && (
              <IntelligenceEvents events={routerData.intelligenceEvents} />
            )}
            {currentView === 'decisions' && (
              <RoutingDecisions decisions={routerData.recentDecisions} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// System Overview Component
const SystemOverview: React.FC<{ routerData: any }> = ({ routerData }) => (
  <div className="space-y-6">
    {/* Key Metrics */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="bg-gradient-to-br from-white to-purple-50 border border-purple-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {routerData.systemMetrics.routingAccuracy.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">Routing Accuracy</div>
            </div>
            <TrendingUp className="w-8 h-8 text-purple-500" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-white to-blue-50 border border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {routerData.systemMetrics.averageResponseTime.toFixed(0)}ms
              </div>
              <div className="text-sm text-gray-600">Response Time</div>
            </div>
            <Clock className="w-8 h-8 text-blue-500" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-white to-green-50 border border-green-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-green-600">
                {routerData.systemMetrics.activeRoutes}
              </div>
              <div className="text-sm text-gray-600">Active Routes</div>
            </div>
            <Network className="w-8 h-8 text-green-500" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-white to-orange-50 border border-orange-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {routerData.systemMetrics.successRate}%
              </div>
              <div className="text-sm text-gray-600">Success Rate</div>
            </div>
            <CheckCircle2 className="w-8 h-8 text-orange-500" />
          </div>
        </CardContent>
      </Card>
    </div>

    {/* Intelligence Profile */}
    <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-purple-500" />
          Intelligence System Profile
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-white rounded-lg">
            <div className="font-semibold text-purple-700">Intelligence Level</div>
            <div className="text-lg text-purple-900">{routerData.systemMetrics.intelligenceLevel}</div>
          </div>
          <div className="text-center p-4 bg-white rounded-lg">
            <div className="font-semibold text-blue-700">Adaptation Speed</div>
            <div className="text-lg text-blue-900">{routerData.systemMetrics.adaptationSpeed}</div>
          </div>
          <div className="text-center p-4 bg-white rounded-lg">
            <div className="font-semibold text-green-700">Total Decisions</div>
            <div className="text-lg text-green-900">{routerData.systemMetrics.totalDecisions.toLocaleString()}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
);

// Expert Profiles Component
const ExpertProfiles: React.FC<{ experts: ExpertPersonality[] }> = ({ experts }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {experts.map((expert) => (
      <motion.div
        key={expert.id}
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="h-full border-2 hover:border-purple-300 transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{expert.name}</CardTitle>
              <div className={`w-3 h-3 rounded-full ${
                expert.currentStatus === 'active' ? 'bg-green-500' :
                expert.currentStatus === 'busy' ? 'bg-orange-500' : 'bg-gray-400'
              }`} />
            </div>
            <div className="text-sm text-gray-600 capitalize">{expert.currentStatus}</div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <h4 className="font-medium text-gray-700 mb-1">Success Rate</h4>
              <div className="text-2xl font-bold text-green-600">{expert.successRate}%</div>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-1">Expertise</h4>
              <div className="flex flex-wrap gap-1">
                {expert.expertise.map((skill, idx) => (
                  <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-1">Working Style</h4>
              <p className="text-sm text-gray-600">{expert.workingStyle}</p>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-1">Key Traits</h4>
              <div className="flex flex-wrap gap-1">
                {expert.traits.map((trait, idx) => (
                  <span key={idx} className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs">
                    {trait}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    ))}
  </div>
);

// Intelligence Events Component
const IntelligenceEvents: React.FC<{ events: IntelligenceEvent[] }> = ({ events }) => (
  <div className="space-y-4">
    {events.map((event, index) => (
      <motion.div
        key={event.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                event.type === 'breakthrough' ? 'bg-yellow-100 text-yellow-600' :
                event.type === 'optimization' ? 'bg-blue-100 text-blue-600' :
                event.type === 'learning' ? 'bg-green-100 text-green-600' :
                'bg-purple-100 text-purple-600'
              }`}>
                {event.type === 'breakthrough' ? <Zap className="w-5 h-5" /> :
                 event.type === 'optimization' ? <Settings className="w-5 h-5" /> :
                 event.type === 'learning' ? <Brain className="w-5 h-5" /> :
                 <Eye className="w-5 h-5" />}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900 capitalize">{event.type}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span>{event.confidence}% confidence</span>
                    <span>•</span>
                    <span>{event.timestamp.toLocaleTimeString()}</span>
                  </div>
                </div>

                <p className="text-gray-700 mb-2">{event.description}</p>
                <div className="text-sm text-green-600 font-medium">
                  Impact: {event.impact}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    ))}
  </div>
);

// Routing Decisions Component
const RoutingDecisions: React.FC<{ decisions: RoutingDecision[] }> = ({ decisions }) => (
  <div className="space-y-4">
    <Card>
      <CardHeader>
        <CardTitle>Recent Routing Decisions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {decisions.map((decision, index) => (
            <motion.div
              key={decision.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    decision.outcome === 'success' ? 'bg-green-500' :
                    decision.outcome === 'pending' ? 'bg-orange-500' : 'bg-red-500'
                  }`} />
                  <h4 className="font-medium text-gray-900">{decision.taskType}</h4>
                </div>
                <div className="text-sm text-gray-500">{decision.timestamp}</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                <div>
                  <span className="text-xs text-gray-500">Expert Selected</span>
                  <div className="font-medium">{decision.expertSelected}</div>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Confidence</span>
                  <div className="font-medium">{decision.confidence}%</div>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Response Time</span>
                  <div className="font-medium">{decision.responseTime}ms</div>
                </div>
              </div>

              <div className="mt-3">
                <span className="text-xs text-gray-500">Reasoning</span>
                <div className="text-sm text-gray-700">{decision.reasoning}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);