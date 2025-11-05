/**
 * Enhanced Router Intelligence Studio
 *
 * Showcases advanced router intelligence with personality-aware expert matching,
 * meta-learning insights, and real-time intelligence events.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../../hooks/useAccessibility';
import {
  Brain,
  Users,
  Target,
  Zap,
  TrendingUp,
  Eye,
  Activity,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/buttons/Button';
import { FloatingCard, HolographicCard, PulsingDot } from '../../ui/visual/EnhancedVisuals';
import ExpertPersonalityShowcase from './ExpertPersonalityShowcase';
import IntelligenceEventsTimeline from './IntelligenceEventsTimeline';

// Enhanced data types
interface EnhancedRouterData {
  systemPersonality: {
    intelligenceLevel: string;
    adaptationSpeed: string;
    collaborationStyle: string;
    uniqueCapabilities: string[];
  };
  expertPersonalities: any[];
  intelligenceEvents: any[];
  metaLearningInsights: {
    currentLearningFocus: string[];
    recentBreakthroughs: any[];
    evolutionMetrics: {
      intelligenceGrowthRate: number;
      patternRecognitionAccuracy: number;
      adaptiveRoutingEfficiency: number;
      innovationIndex: number;
      learningAcceleration: number;
    };
  };
  routingDecisions: any[];
  businessMetrics: Record<string, string>;
}

export const EnhancedRouterIntelligenceStudio: React.FC = () => {
  const [routerData, setRouterData] = useState<EnhancedRouterData | null>(null);
  const [currentView, setCurrentView] = useState<'overview' | 'experts' | 'events' | 'learning'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedExpert, setSelectedExpert] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Load enhanced router data
  useEffect(() => {
    const loadRouterData = async () => {
      try {
        const response = await fetch('/data/json/enhanced-router-intelligence-showcase.json');
        const data = await response.json();
        setRouterData(data);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load enhanced router data:', error);
        // Fallback to original data
        try {
          const fallbackResponse = await fetch('/data/json/router-intelligence-showcase.json');
          const fallbackData = await fallbackResponse.json();
          setRouterData({
            systemPersonality: {
              intelligenceLevel: "Advanced",
              adaptationSpeed: "Real-time",
              collaborationStyle: "Human-AI Synergy",
              uniqueCapabilities: ["Intelligent routing", "Expert selection", "Performance tracking"]
            },
            expertPersonalities: [],
            intelligenceEvents: [],
            metaLearningInsights: {
              currentLearningFocus: ["Performance optimization", "Expert collaboration"],
              recentBreakthroughs: [],
              evolutionMetrics: {
                intelligenceGrowthRate: 12.7,
                patternRecognitionAccuracy: 94.2,
                adaptiveRoutingEfficiency: 89.7,
                innovationIndex: 88.9,
                learningAcceleration: 15.3
              }
            },
            routingDecisions: fallbackData.routingDecisions || [],
            businessMetrics: fallbackData.businessMetrics || {}
          });
          setIsLoading(false);
        } catch (fallbackError) {
          console.error('Failed to load fallback data:', fallbackError);
          setIsLoading(false);
        }
      }
    };

    loadRouterData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex items-center gap-3">
          <Brain className="w-6 h-6 text-purple-500 animate-pulse" />
          <span className="text-purple-700">Loading Router Intelligence...</span>
        </div>
      </div>
    );
  }

  if (!routerData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Brain className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500">Router intelligence data not available</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Router Intelligence Studio</h1>
            <p className="text-gray-600">{routerData.systemPersonality.intelligenceLevel} Meta-Learning System</p>
          </div>
          <div className="flex items-center gap-2">
            <PulsingDot color="#8b5cf6" size="sm" />
            <span className="text-sm text-purple-700">Live Intelligence Active</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mt-4">
          {[
            { id: 'overview', label: 'System Overview', icon: Brain },
            { id: 'experts', label: 'Expert Personalities', icon: Users },
            { id: 'events', label: 'Intelligence Events', icon: Zap },
            { id: 'learning', label: 'Meta-Learning', icon: TrendingUp }
          ].map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              onClick={() => setCurrentView(id as any)}
              variant={currentView === id ? 'default' : 'ghost'}
              size="sm"
              leftIcon={<Icon className="w-4 h-4" />}
              className={currentView === id ? 'bg-purple-100 text-purple-700' : ''}
            >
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
            initial={prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? {} : { opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="p-6"
          >
            {currentView === 'overview' && (
              <SystemOverviewView routerData={routerData} />
            )}
            {currentView === 'experts' && (
              <ExpertPersonalityShowcase
                experts={routerData.expertPersonalities}
                selectedExpertId={selectedExpert}
                onExpertSelect={setSelectedExpert}
              />
            )}
            {currentView === 'events' && (
              <IntelligenceEventsTimeline
                events={routerData.intelligenceEvents}
                autoPlay={true}
              />
            )}
            {currentView === 'learning' && (
              <MetaLearningView routerData={routerData} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// System Overview Component
const SystemOverviewView: React.FC<{ routerData: EnhancedRouterData }> = ({ routerData }) => (
  <div className="space-y-6">
    {/* System Personality */}
    <FloatingCard intensity="medium">
      <HolographicCard>
        <Card className="bg-gradient-to-br from-white to-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Brain className="w-6 h-6 text-purple-500" />
              System Intelligence Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="font-semibold text-purple-700">Intelligence Level</div>
                <div className="text-lg text-purple-900">{routerData.systemPersonality.intelligenceLevel}</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="font-semibold text-blue-700">Adaptation Speed</div>
                <div className="text-lg text-blue-900">{routerData.systemPersonality.adaptationSpeed}</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="font-semibold text-green-700">Collaboration Style</div>
                <div className="text-lg text-green-900">{routerData.systemPersonality.collaborationStyle}</div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Unique Capabilities</h4>
              <div className="flex flex-wrap gap-2">
                {routerData.systemPersonality.uniqueCapabilities.map((capability, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                  >
                    {capability}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </HolographicCard>
    </FloatingCard>

    {/* Business Metrics */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Object.entries(routerData.businessMetrics).map(([key, value], index) => (
        <FloatingCard key={key} delay={index * 0.1} intensity="subtle">
          <Card className="bg-white">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
              <div className="text-sm text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
            </CardContent>
          </Card>
        </FloatingCard>
      ))}
    </div>
  </div>
);

// Meta-Learning View Component
const MetaLearningView: React.FC<{ routerData: EnhancedRouterData }> = ({ routerData }) => (
  <div className="space-y-6">
    {/* Evolution Metrics */}
    <FloatingCard intensity="medium">
      <Card className="bg-gradient-to-br from-white to-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-blue-500" />
            System Evolution Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(routerData.metaLearningInsights.evolutionMetrics).map(([key, value]) => (
              <div key={key} className="text-center p-4 bg-white rounded-lg shadow-sm">
                <div className="text-2xl font-bold text-blue-600">{value}%</div>
                <div className="text-sm text-gray-600 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </FloatingCard>

    {/* Learning Focus */}
    <FloatingCard intensity="subtle">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Eye className="w-6 h-6 text-green-500" />
            Current Learning Focus
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {routerData.metaLearningInsights.currentLearningFocus.map((focus, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <Target className="w-5 h-5 text-green-600" />
                <span className="text-green-800">{focus}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </FloatingCard>

    {/* Recent Breakthroughs */}
    {routerData.metaLearningInsights.recentBreakthroughs.length > 0 && (
      <FloatingCard intensity="subtle">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-yellow-500" />
              Recent Breakthroughs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {routerData.metaLearningInsights.recentBreakthroughs.map((breakthrough, index) => (
                <div key={index} className="p-4 bg-yellow-50 rounded-lg">
                  <h4 className="font-semibold text-yellow-800 mb-2">{breakthrough.discovery}</h4>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-yellow-700">Confidence: {breakthrough.confidence}%</span>
                    <span className="text-yellow-700">Impact: {breakthrough.impact}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </FloatingCard>
    )}
  </div>
);

export default EnhancedRouterIntelligenceStudio;