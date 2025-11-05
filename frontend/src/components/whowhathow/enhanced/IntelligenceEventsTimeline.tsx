/**
 * Intelligence Events Timeline Component
 *
 * Displays real-time intelligence breakthroughs, pattern discoveries,
 * and system learning events in a beautiful timeline visualization.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../../hooks/useAccessibility';
import {
  Brain,
  Lightbulb,
  TrendingUp,
  Users,
  Zap,
  Target,
  AlertTriangle,
  CheckCircle2,
  Star,
  Eye,
  ArrowRight,
  Clock,
  Sparkles,
  Award,
  Activity
} from 'lucide-react';
import { Card, CardContent } from '../../../../components/ui/card';
import { FloatingCard, PulsingDot, NetworkConnections } from '../../ui/visual/EnhancedVisuals';

// Types for intelligence events
interface IntelligenceEvent {
  id: string;
  timestamp: string;
  type: string;
  title: string;
  description: string;
  participants: string[];
  insights: string[];
  impact: {
    qualityImprovement?: number;
    efficiencyGain?: number;
    confidenceBoost?: number;
    domainImpact: string[];
  };
  learningPattern?: {
    patternType: string;
    transferability: string;
    applicableDomains: string[];
    confidenceLevel: number;
  };
}

interface IntelligenceEventsTimelineProps {
  events: IntelligenceEvent[];
  autoPlay?: boolean;
  onEventSelect?: (event: IntelligenceEvent) => void;
}

export const IntelligenceEventsTimeline: React.FC<IntelligenceEventsTimelineProps> = ({
  events,
  autoPlay = true,
  onEventSelect
}) => {
  const [selectedEvent, setSelectedEvent] = useState<IntelligenceEvent | null>(null);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  // Auto-play through events
  useEffect(() => {
    if (autoPlay && events.length > 0) {
      const interval = setInterval(() => {
        setCurrentEventIndex((prev) => (prev + 1) % events.length);
      }, 8000); // Change event every 8 seconds

      return () => clearInterval(interval);
    }
  }, [autoPlay, events.length]);

  const getEventIcon = (type: string) => {
    const iconMap: Record<string, any> = {
      'routing_breakthrough': Brain,
      'pattern_discovery': Lightbulb,
      'quality_prediction': Target,
      'expert_synergy': Users,
      'learning_milestone': Award,
      'efficiency_boost': Zap,
      'domain_mastery': Star,
      'quality_emergence': Sparkles,
      'conflict_resolution_innovation': CheckCircle2
    };
    return iconMap[type] || Activity;
  };

  const getEventColor = (type: string) => {
    const colorMap: Record<string, string> = {
      'routing_breakthrough': 'from-blue-500 to-purple-500',
      'pattern_discovery': 'from-yellow-500 to-orange-500',
      'quality_prediction': 'from-green-500 to-teal-500',
      'expert_synergy': 'from-purple-500 to-pink-500',
      'learning_milestone': 'from-indigo-500 to-blue-500',
      'efficiency_boost': 'from-green-500 to-lime-500',
      'domain_mastery': 'from-red-500 to-pink-500',
      'quality_emergence': 'from-purple-500 to-indigo-500',
      'conflict_resolution_innovation': 'from-teal-500 to-cyan-500'
    };
    return colorMap[type] || 'from-gray-500 to-gray-600';
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const eventTime = new Date(timestamp);
    const diffMs = now.getTime() - eventTime.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return `${Math.floor(diffMins / 1440)}d ago`;
  };

  return (
    <div className="space-y-6">
      {/* Timeline Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Intelligence Events Timeline</h2>
          <p className="text-sm text-gray-600">Real-time breakthroughs and learning discoveries</p>
        </div>
        <div className="flex items-center gap-2">
          <PulsingDot color="#10b981" size="sm" />
          <span className="text-sm text-gray-600">Live Intelligence Active</span>
        </div>
      </div>

      {/* Timeline Visualization */}
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-200 to-blue-200"></div>

        {/* Events */}
        <div className="space-y-6">
          {events.map((event, index) => {
            const EventIcon = getEventIcon(event.type);
            const isHighlighted = index === currentEventIndex;
            const gradientColor = getEventColor(event.type);

            return (
              <motion.div
                key={event.id}
                initial={prefersReducedMotion ? {} : { opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative flex items-start gap-6"
              >
                {/* Timeline Dot */}
                <div className="relative z-10">
                  <motion.div
                    className={`w-16 h-16 rounded-full bg-gradient-to-br ${gradientColor} flex items-center justify-center shadow-lg`}
                    animate={isHighlighted && !prefersReducedMotion ? {
                      scale: [1, 1.1, 1],
                      boxShadow: [
                        '0 10px 25px rgba(0,0,0,0.1)',
                        '0 20px 40px rgba(0,0,0,0.2)',
                        '0 10px 25px rgba(0,0,0,0.1)'
                      ]
                    } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <EventIcon className="w-8 h-8 text-white" />
                  </motion.div>
                  {isHighlighted && (
                    <motion.div
                      className="absolute inset-0 rounded-full bg-gradient-to-br from-white/30 to-transparent"
                      animate={prefersReducedMotion ? {} : { rotate: 360 }}
                      transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    />
                  )}
                </div>

                {/* Event Content */}
                <div className="flex-1 pb-6">
                  <FloatingCard
                    delay={index * 0.1}
                    intensity="subtle"
                    className={`transition-all duration-500 ${
                      isHighlighted ? 'transform scale-105' : ''
                    }`}
                  >
                    <Card
                      className={`cursor-pointer transition-all duration-300 ${
                        isHighlighted
                          ? 'ring-2 ring-purple-400 bg-gradient-to-br from-white to-purple-50 shadow-xl'
                          : selectedEvent?.id === event.id
                          ? 'ring-2 ring-blue-300 bg-blue-50'
                          : 'hover:bg-gray-50 hover:shadow-md'
                      }`}
                      onClick={() => {
                        setSelectedEvent(event);
                        onEventSelect?.(event);
                      }}
                    >
                      <CardContent className="p-6">
                        {/* Event Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg text-gray-900 mb-1">
                              {event.title}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                              <Clock className="w-4 h-4" />
                              {formatTimeAgo(event.timestamp)}
                            </div>
                          </div>
                          {isHighlighted && (
                            <motion.div
                              animate={prefersReducedMotion ? {} : { rotate: [0, 10, -10, 0] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            >
                              <Sparkles className="w-6 h-6 text-purple-500" />
                            </motion.div>
                          )}
                        </div>

                        {/* Event Description */}
                        <p className="text-gray-700 mb-4 leading-relaxed">
                          {event.description}
                        </p>

                        {/* Participants */}
                        <div className="flex items-center gap-2 mb-4">
                          <Users className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-600">
                            {event.participants.length} participants involved
                          </span>
                        </div>

                        {/* Impact Metrics */}
                        <div className="flex flex-wrap gap-3 mb-4">
                          {event.impact.qualityImprovement && (
                            <div className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                              <TrendingUp className="w-4 h-4" />
                              +{event.impact.qualityImprovement}% Quality
                            </div>
                          )}
                          {event.impact.efficiencyGain && (
                            <div className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                              <Zap className="w-4 h-4" />
                              +{event.impact.efficiencyGain}% Efficiency
                            </div>
                          )}
                          {event.impact.confidenceBoost && (
                            <div className="flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                              <Target className="w-4 h-4" />
                              +{event.impact.confidenceBoost}% Confidence
                            </div>
                          )}
                        </div>

                        {/* Domain Impact */}
                        <div className="flex flex-wrap gap-2">
                          {event.impact.domainImpact.map((domain) => (
                            <span
                              key={domain}
                              className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                            >
                              {domain}
                            </span>
                          ))}
                        </div>

                        {/* Learning Pattern (if applicable) */}
                        {event.learningPattern && (
                          <div className="mt-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Brain className="w-4 h-4 text-purple-600" />
                              <span className="text-sm font-medium text-purple-700">
                                Learning Pattern: {event.learningPattern.patternType.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <div className="text-xs text-purple-600">
                              Transferability: {event.learningPattern.transferability} •
                              Confidence: {event.learningPattern.confidenceLevel}%
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </FloatingCard>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Detailed Event View */}
      <AnimatePresence mode="wait">
        {selectedEvent && (
          <motion.div
            key={selectedEvent.id}
            initial={prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? {} : { opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <EventDetailedView event={selectedEvent} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Detailed Event View Component
const EventDetailedView: React.FC<{ event: IntelligenceEvent }> = ({ event }) => {
  const EventIcon = event.type === 'routing_breakthrough' ? Brain :
                    event.type === 'pattern_discovery' ? Lightbulb :
                    event.type === 'expert_synergy' ? Users : Activity;

  return (
    <FloatingCard intensity="medium">
      <Card className="bg-gradient-to-br from-white to-gray-50">
        <CardContent className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className={`p-3 rounded-full bg-gradient-to-br ${event.type === 'routing_breakthrough' ? 'from-blue-500 to-purple-500' : 'from-purple-500 to-pink-500'}`}>
              <EventIcon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{event.title}</h2>
              <p className="text-gray-600">Intelligence Event Details</p>
            </div>
          </div>

          {/* Key Insights */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Key Insights</h3>
            <div className="space-y-2">
              {event.insights.map((insight, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                  <Lightbulb className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-blue-800">{insight}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Impact Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {event.impact.qualityImprovement || 0}%
              </div>
              <div className="text-sm text-green-700">Quality Improvement</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {event.impact.efficiencyGain || 0}%
              </div>
              <div className="text-sm text-blue-700">Efficiency Gain</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {event.impact.confidenceBoost || 0}%
              </div>
              <div className="text-sm text-purple-700">Confidence Boost</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </FloatingCard>
  );
};

export default IntelligenceEventsTimeline;