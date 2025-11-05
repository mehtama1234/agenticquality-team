import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../../hooks/useAccessibility';
import { useLanguage, useLanguageText } from '../../../contexts/LanguageContext';
import { LanguageBadge, LanguageMetric } from '../../ui/language/LanguageAwareText';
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
  Activity
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { FloatingCard, MorphingProgressBar, PulsingDot, HolographicCard, NetworkConnections } from '../../ui/visual/EnhancedVisuals';

// Placeholder component for Aggregation Quality Theatre
// This will be implemented with the same level of detail as RouterIntelligenceStudio
export const AggregationQualityTheatre: React.FC = () => {
  const [aggregationData, setAggregationData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  // Language hooks
  const { getStrategyName, getText } = useLanguageText();
  const { getIcon, getColor } = useLanguage();

  useEffect(() => {
    // Load aggregation data
    const loadData = async () => {
      try {
        // Try enhanced data first, fallback to original
        let response = await fetch('/data/json/enhanced-aggregation-quality-showcase.json');
        if (!response.ok) {
          response = await fetch('/data/json/aggregation-quality-showcase.json');
        }
        const data = await response.json();
        setAggregationData(data);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load aggregation data:', error);
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  if (isLoading) {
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
    <div className="h-full flex gap-4 p-4 overflow-hidden">
      {/* Strategy Selection Theatre */}
      <section className="w-1/3 space-y-4" aria-label="Aggregation strategies">
        <FloatingCard delay={0.2} intensity="subtle">
          <HolographicCard>
            <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Settings className="w-4 h-4 text-blue-500" aria-hidden="true" />
              Strategy Orchestra
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { key: 'weightedConsensus', usage: 45.2, color: 'bg-blue-500' },
                { key: 'conservative', usage: 23.1, color: 'bg-green-500' },
                { key: 'creative', usage: 18.7, color: 'bg-purple-500' },
                { key: 'evidenceBased', usage: 8.9, color: 'bg-orange-500' },
                { key: 'domainSpecific', usage: 4.1, color: 'bg-pink-500' }
              ].map((strategy) => {
                const strategyName = getStrategyName(strategy.key as any);
                return (
                <div key={strategy.key} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700">{strategyName}</span>
                    <span className="font-medium">{strategy.usage}%</span>
                  </div>
                  <MorphingProgressBar
                    value={strategy.usage}
                    max={100}
                    color={strategy.color.replace('bg-', '').replace('-500', '') === 'blue' ? '#3b82f6' :
                           strategy.color.replace('bg-', '').replace('-500', '') === 'green' ? '#10b981' :
                           strategy.color.replace('bg-', '').replace('-500', '') === 'purple' ? '#8b5cf6' :
                           strategy.color.replace('bg-', '').replace('-500', '') === 'orange' ? '#f59e0b' : '#ec4899'}
                    height={8}
                    morphingSpeed="medium"
                  />
                </div>
                );
              })}
            </div>
          </CardContent>
            </Card>
          </HolographicCard>
        </FloatingCard>

        <FloatingCard delay={0.4} intensity="subtle">
          <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Activity className="w-4 h-4 text-green-500" />
              Conflict Resolution
              <PulsingDot color="#10b981" size="sm" intensity="medium" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold text-green-600">93.7%</div>
              <div className="text-xs text-gray-500">Successful Resolution Rate</div>

              <div className="grid grid-cols-2 gap-2 text-sm pt-2">
                <div>
                  <div className="text-lg font-bold text-blue-600">156</div>
                  <div className="text-xs text-gray-500">Conflicts Resolved</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-orange-600">89ms</div>
                  <div className="text-xs text-gray-500">Avg Resolution Time</div>
                </div>
              </div>
            </div>
          </CardContent>
          </Card>
        </FloatingCard>
      </section>

      {/* Expert Contribution Network */}
      <section className="flex-1 space-y-4" aria-label="Expert contribution network">
        <FloatingCard delay={0.6} intensity="medium">
          <HolographicCard intensity="medium">
            <Card className="bg-white border border-gray-200 rounded-lg h-1/2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-500" aria-hidden="true" />
              Expert Contribution Network
            </CardTitle>
          </CardHeader>
          <CardContent className="h-full flex items-center justify-center relative">
            <NetworkConnections
              connections={[
                {
                  from: { x: 50, y: 100 },
                  to: { x: 200, y: 80 },
                  strength: 0.8,
                  color: '#8b5cf6'
                },
                {
                  from: { x: 200, y: 80 },
                  to: { x: 350, y: 120 },
                  strength: 0.6,
                  color: '#3b82f6'
                },
                {
                  from: { x: 100, y: 160 },
                  to: { x: 200, y: 80 },
                  strength: 0.7,
                  color: '#10b981'
                },
                {
                  from: { x: 300, y: 160 },
                  to: { x: 200, y: 80 },
                  strength: 0.5,
                  color: '#f59e0b'
                }
              ]}
            />
            <div className="text-center space-y-4 relative z-10">
              <motion.div
                animate={prefersReducedMotion ? {} : { scale: [1, 1.1, 1] }}
                transition={prefersReducedMotion ? {} : { duration: 2, repeat: Infinity }}
                className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center mx-auto"
                role="img"
                aria-label="Live aggregation status indicator"
              >
                <BarChart3 className="w-12 h-12 text-blue-600" aria-hidden="true" />
              </motion.div>
              <div className="space-y-2">
                <div className="text-lg font-bold text-gray-900">Live Aggregation</div>
                <div className="text-sm text-gray-600">Multi-expert consensus building</div>
                <div className="flex items-center justify-center gap-4 text-xs">
                  <span className="flex items-center gap-1">
                    <PulsingDot color="#3b82f6" size="sm" intensity="medium" />
                    3 Experts Active
                  </span>
                  <span className="flex items-center gap-1">
                    <PulsingDot color="#10b981" size="sm" intensity="subtle" />
                    97.4% Quality
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
            </Card>
          </HolographicCard>
        </FloatingCard>

        <FloatingCard delay={0.8} intensity="medium">
          <Card className="bg-white border border-gray-200 rounded-lg h-1/2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Shield className="w-4 h-4 text-green-500" />
              Quality Evolution Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="h-full flex items-center justify-center">
            <div className="w-full space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Quality Improvement</span>
                <span className="text-lg font-bold text-green-600">+18.5%</span>
              </div>

              <div className="space-y-2">
                {[
                  { time: '09:00', quality: 78, strategy: 'Conservative' },
                  { time: '12:00', quality: 89, strategy: 'Weighted' },
                  { time: '15:00', quality: 94, strategy: 'Evidence' },
                  { time: '18:00', quality: 97, strategy: 'Consensus' }
                ].map((point, index) => (
                  <motion.div
                    key={point.time}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.2 }}
                    className="flex items-center justify-between p-2 rounded bg-gray-50"
                  >
                    <span className="text-xs text-gray-500">{point.time}</span>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      {point.strategy}
                    </span>
                    <span className="text-sm font-medium text-green-600">{point.quality}%</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </CardContent>
          </Card>
        </FloatingCard>
      </section>

      {/* Quality Metrics */}
      <section className="w-1/3 space-y-4" aria-label="Quality metrics">
        <FloatingCard delay={1.0} intensity="subtle">
          <HolographicCard>
            <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-orange-500" />
              Live Quality Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <LanguageMetric
                tokenKey="consensusLevel"
                value="94.8"
                size="sm"
                showTooltip={true}
              />

              <LanguageMetric
                tokenKey="evidenceStrength"
                value="8.9"
                size="sm"
                showTooltip={true}
              />

              <LanguageMetric
                tokenKey="responseTime"
                value="127"
                size="sm"
                showTooltip={true}
              />
            </div>
          </CardContent>
            </Card>
          </HolographicCard>
        </FloatingCard>

        <FloatingCard delay={1.2} intensity="subtle">
          <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              System Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="p-2 rounded border-l-2 border-green-400 bg-green-50">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  <span className="text-xs font-medium">High Quality Achieved</span>
                </div>
                <p className="text-xs text-gray-600">96.2% consensus with 3 experts</p>
              </div>

              <div className="p-2 rounded border-l-2 border-orange-400 bg-orange-50">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-3 h-3 text-orange-500" />
                  <span className="text-xs font-medium">Conflict Resolved</span>
                </div>
                <p className="text-xs text-gray-600">Conservative strategy applied</p>
              </div>

              <div className="p-2 rounded border-l-2 border-blue-400 bg-blue-50">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-3 h-3 text-blue-500" />
                  <span className="text-xs font-medium">Quality Boost</span>
                </div>
                <p className="text-xs text-gray-600">23% improvement detected</p>
              </div>
            </div>
          </CardContent>
          </Card>
        </FloatingCard>
      </section>
    </div>
  );
};