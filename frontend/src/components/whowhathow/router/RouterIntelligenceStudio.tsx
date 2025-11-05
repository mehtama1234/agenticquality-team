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
  Pause
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/buttons/Button';

// Types for router data
interface RoutingDecision {
  id: string;
  timestamp: string;
  taskId: string;
  routingStrategy: string;
  decisionTime: number;
  confidence: number;
  selectedExperts: Array<{
    expertId: string;
    type: 'human' | 'ai';
    name: string;
    confidence: number;
    reasoning: string[];
    weight: number;
  }>;
  guidelineAnalysis?: {
    extractedRules: string[];
    complianceScore: number;
    appliedPatterns: string[];
  };
  humanAiAnalysis: {
    humanSuitability: number;
    aiSuitability: number;
    selectedApproach: string;
    reasoning: string;
  };
  performanceMetrics: {
    routingTime: number;
    qualityScore: number;
    businessImpact: number;
  };
}

interface RouterData {
  businessMetrics: Record<string, string>;
  systemCapabilities: Record<string, any>;
  routingDecisions: RoutingDecision[];
  systemMetrics: Record<string, any>;
  realTimeEvents: Array<{
    id: string;
    timestamp: string;
    type: string;
    severity: string;
    title: string;
    description: string;
    details: Record<string, any>;
  }>;
}

export const RouterIntelligenceStudio: React.FC = () => {
  const [routerData, setRouterData] = useState<RouterData | null>(null);
  const [selectedDecision, setSelectedDecision] = useState<RoutingDecision | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [animationIndex, setAnimationIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);

  // Load router data
  useEffect(() => {
    const loadRouterData = async () => {
      try {
        // Try enhanced data first, fallback to original
        let response = await fetch('/data/json/enhanced-router-intelligence-showcase.json');
        if (!response.ok) {
          response = await fetch('/data/json/router-intelligence-showcase.json');
        }
        const data = await response.json();
        setRouterData(data);
        setSelectedDecision(data.routingDecisions[0]);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load router data:', error);
        setIsLoading(false);
      }
    };

    loadRouterData();
  }, []);

  // Animation cycle for decisions
  useEffect(() => {
    if (isAnimating && routerData?.routingDecisions) {
      const interval = setInterval(() => {
        setAnimationIndex(prev => {
          const next = (prev + 1) % routerData.routingDecisions.length;
          setSelectedDecision(routerData.routingDecisions[next]);
          return next;
        });
      }, 4000);

      return () => clearInterval(interval);
    }
  }, [isAnimating, routerData]);

  if (isLoading || !routerData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex items-center gap-3">
          <Brain className="w-6 h-6 text-purple-500 animate-pulse" />
          <span className="text-purple-700">Loading Router Intelligence...</span>
        </div>
      </div>
    );
  }

  const getStrategyColor = (strategy: string) => {
    switch (strategy) {
      case 'guideline_explicit': return 'text-purple-600 bg-purple-100';
      case 'meta_learning': return 'text-blue-600 bg-blue-100';
      case 'skill_based': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getExpertTypeIcon = (type: 'human' | 'ai') => {
    return type === 'human' ? <Users className="w-4 h-4" /> : <Bot className="w-4 h-4" />;
  };

  return (
    <div className="h-full flex gap-4 p-4 overflow-hidden">
      {/* Left Panel - Decision Flow */}
      <div className="w-1/3 flex flex-col gap-4">
        {/* Router Status */}
        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Brain className="w-4 h-4 text-purple-500" />
              Router Intelligence Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-xs text-gray-500">Success Rate</span>
                <div className="text-lg font-bold text-green-600">
                  {routerData.systemMetrics.successRate}%
                </div>
              </div>
              <div>
                <span className="text-xs text-gray-500">Response Time</span>
                <div className="text-lg font-bold text-blue-600">
                  {routerData.systemMetrics.averageResponseTime}ms
                </div>
              </div>
              <div>
                <span className="text-xs text-gray-500">Decisions</span>
                <div className="text-lg font-bold text-purple-600">
                  {routerData.systemMetrics.totalDecisions}
                </div>
              </div>
              <div>
                <span className="text-xs text-gray-500">Compliance</span>
                <div className="text-lg font-bold text-orange-600">
                  {routerData.systemMetrics.guidelineComplianceRate}%
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span className="text-xs text-gray-500">
                Active Experts: {routerData.systemCapabilities.totalExperts}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Real-time Events Feed */}
        <Card className="bg-white border border-gray-200 rounded-lg flex-1">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Activity className="w-4 h-4 text-green-500" />
                Live Router Events
              </CardTitle>
              <Button
                onClick={() => setIsAnimating(!isAnimating)}
                variant="ghost"
                size="sm"
                leftIcon={isAnimating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                className="text-xs"
              >
                {isAnimating ? 'Pause' : 'Play'}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 overflow-y-auto">
            {routerData.realTimeEvents.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-2 rounded border-l-2 border-purple-400 bg-purple-50"
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    event.severity === 'info' ? 'bg-green-500' :
                    event.severity === 'warning' ? 'bg-orange-500' :
                    'bg-red-500'
                  }`}></div>
                  <span className="text-xs font-medium text-gray-900">{event.title}</span>
                </div>
                <p className="text-xs text-gray-600 mt-1">{event.description}</p>
                <div className="text-xs text-gray-400 mt-1">
                  {new Date(event.timestamp).toLocaleTimeString()}
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Center Panel - Decision Details */}
      <div className="flex-1 flex flex-col gap-4">
        {selectedDecision && (
          <>
            {/* Decision Header */}
            <Card className="bg-white border border-gray-200 rounded-lg">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Routing Decision Analysis
                  </CardTitle>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${getStrategyColor(selectedDecision.routingStrategy)}`}>
                    {selectedDecision.routingStrategy.replace('_', ' ').toUpperCase()}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-gray-500">Task ID</span>
                    <div className="font-mono text-xs text-gray-700 truncate">
                      {selectedDecision.taskId}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">Decision Time</span>
                    <div className="text-sm font-bold text-blue-600">
                      {selectedDecision.decisionTime}ms
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">Confidence</span>
                    <div className="text-sm font-bold text-green-600">
                      {selectedDecision.confidence}%
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">Quality Score</span>
                    <div className="text-sm font-bold text-purple-600">
                      {selectedDecision.performanceMetrics.qualityScore}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Expert Selection */}
            <Card className="bg-white border border-gray-200 rounded-lg flex-1">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Target className="w-4 h-4 text-orange-500" />
                  Selected Experts ({selectedDecision.selectedExperts.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {selectedDecision.selectedExperts.map((expert) => (
                  <motion.div
                    key={expert.expertId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-lg border bg-gray-50"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getExpertTypeIcon(expert.type)}
                        <span className="font-medium text-sm text-gray-900">{expert.name}</span>
                        <div className={`px-2 py-1 rounded text-xs ${
                          expert.type === 'human' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                        }`}>
                          {expert.type.toUpperCase()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-green-600">{expert.confidence}%</div>
                        <div className="text-xs text-gray-500">Weight: {(expert.weight * 100).toFixed(0)}%</div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      {expert.reasoning.slice(0, 2).map((reason, index) => (
                        <div key={index} className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle2 className="w-3 h-3 text-green-500" />
                          {reason}
                        </div>
                      ))}
                    </div>

                    {/* Confidence bar */}
                    <div className="mt-2">
                      <div className="w-full bg-gray-200 rounded-full h-1">
                        <div
                          className="bg-green-500 h-1 rounded-full transition-all duration-1000"
                          style={{ width: `${expert.confidence}%` }}
                        ></div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Right Panel - Analysis */}
      <div className="w-1/3 flex flex-col gap-4">
        {selectedDecision && (
          <>
            {/* Human vs AI Analysis */}
            <Card className="bg-white border border-gray-200 rounded-lg">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-500" />
                  Human vs AI Suitability
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <Users className="w-4 h-4 text-blue-500" />
                      Human Suitability
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      {selectedDecision.humanAiAnalysis.humanSuitability}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${selectedDecision.humanAiAnalysis.humanSuitability}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <Bot className="w-4 h-4 text-purple-500" />
                      AI Suitability
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {selectedDecision.humanAiAnalysis.aiSuitability}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${selectedDecision.humanAiAnalysis.aiSuitability}%` }}
                    ></div>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <div className="text-xs text-gray-500 mb-1">Selected Approach:</div>
                  <div className="text-sm font-medium text-gray-900">
                    {selectedDecision.humanAiAnalysis.selectedApproach.replace(/_/g, ' ').toUpperCase()}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {selectedDecision.humanAiAnalysis.reasoning}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Guideline Analysis (if available) */}
            {selectedDecision.guidelineAnalysis && (
              <Card className="bg-white border border-gray-200 rounded-lg">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-500" />
                    Guideline Compliance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {selectedDecision.guidelineAnalysis.complianceScore}%
                    </div>
                    <div className="text-xs text-gray-500">Compliance Score</div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs text-gray-500">Extracted Rules:</div>
                    {selectedDecision.guidelineAnalysis.extractedRules.slice(0, 2).map((rule, index) => (
                      <div key={index} className="flex items-start gap-2 text-xs">
                        <CheckCircle2 className="w-3 h-3 text-green-500 mt-0.5" />
                        <span className="text-gray-700">{rule}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs text-gray-500">Applied Patterns:</div>
                    {selectedDecision.guidelineAnalysis.appliedPatterns.map((pattern, index) => (
                      <div key={index} className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs inline-block mr-1">
                        {pattern}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Performance Metrics */}
            <Card className="bg-white border border-gray-200 rounded-lg">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-orange-500" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-gray-500">Routing Time</span>
                    <div className="text-sm font-bold text-blue-600">
                      {selectedDecision.performanceMetrics.routingTime}ms
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">Quality Score</span>
                    <div className="text-sm font-bold text-green-600">
                      {selectedDecision.performanceMetrics.qualityScore}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-gray-500">Business Impact</span>
                  <div className="text-lg font-bold text-purple-600">
                    {selectedDecision.performanceMetrics.businessImpact}/10
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className="bg-purple-500 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${selectedDecision.performanceMetrics.businessImpact * 10}%` }}
                    ></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};