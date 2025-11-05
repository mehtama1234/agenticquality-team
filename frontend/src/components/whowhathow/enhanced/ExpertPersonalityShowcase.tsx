/**
 * Expert Personality Showcase Component
 *
 * Displays rich expert personalities with traits, working styles, and live status.
 * Shows the human side of our AI intelligence system.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../../hooks/useAccessibility';
import {
  User,
  Bot,
  Brain,
  Heart,
  Zap,
  Target,
  Activity,
  Clock,
  Star,
  TrendingUp,
  Users,
  Eye,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { PulsingDot, FloatingCard, HolographicCard } from '../../ui/visual/EnhancedVisuals';

// Types for expert personality data
interface ExpertPersonality {
  expertId: string;
  name: string;
  type: 'human' | 'ai' | 'hybrid';
  specialization: string;
  personalityProfile: {
    traits: string[];
    workingStyle: string;
    collaborationStyle: string;
    creativityIndex: number;
    reliabilityScore: number;
    learningVelocity: number;
  };
  recentAchievements: string[];
  liveStatus: {
    currentActivity: string;
    tasksCompletedToday: number;
    averageQualityScore: number;
    collaborationSuccessRate: number;
    availability: string;
  };
}

interface ExpertPersonalityShowcaseProps {
  experts: ExpertPersonality[];
  selectedExpertId?: string;
  onExpertSelect?: (expertId: string) => void;
}

export const ExpertPersonalityShowcase: React.FC<ExpertPersonalityShowcaseProps> = ({
  experts,
  selectedExpertId,
  onExpertSelect
}) => {
  const [focusedExpert, setFocusedExpert] = useState<string | null>(selectedExpertId || null);
  const prefersReducedMotion = useReducedMotion();

  const getExpertIcon = (type: string) => {
    switch (type) {
      case 'human': return User;
      case 'ai': return Bot;
      case 'hybrid': return Brain;
      default: return User;
    }
  };

  const getStatusColor = (availability: string) => {
    switch (availability.toLowerCase()) {
      case 'available': return 'text-green-500 bg-green-100';
      case 'busy': return 'text-orange-500 bg-orange-100';
      case 'in collaboration': return 'text-blue-500 bg-blue-100';
      case 'learning': return 'text-purple-500 bg-purple-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getTraitIcon = (trait: string) => {
    const traitIcons: Record<string, any> = {
      'analytical': Brain,
      'precise': Target,
      'empathetic': Heart,
      'creative': Star,
      'rapid': Zap,
      'consistent': CheckCircle2,
      'adaptive': TrendingUp,
      'strategic': Eye
    };
    return traitIcons[trait] || Activity;
  };

  return (
    <div className="space-y-6">
      {/* Expert Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {experts.map((expert, index) => {
          const ExpertIcon = getExpertIcon(expert.type);
          const isSelected = focusedExpert === expert.expertId;

          return (
            <FloatingCard
              key={expert.expertId}
              delay={index * 0.1}
              intensity="subtle"
              className="h-full"
            >
              <HolographicCard intensity={isSelected ? "strong" : "subtle"}>
                <Card
                  className={`h-full cursor-pointer transition-all duration-300 ${
                    isSelected
                      ? 'ring-2 ring-purple-400 bg-purple-50'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => {
                    setFocusedExpert(expert.expertId);
                    onExpertSelect?.(expert.expertId);
                  }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${
                          expert.type === 'human' ? 'bg-blue-100 text-blue-600' :
                          expert.type === 'ai' ? 'bg-green-100 text-green-600' :
                          'bg-purple-100 text-purple-600'
                        }`}>
                          <ExpertIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{expert.name}</CardTitle>
                          <p className="text-sm text-gray-600 capitalize">{expert.type} Expert</p>
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(expert.liveStatus.availability)}`}>
                        <div className="flex items-center gap-1">
                          <PulsingDot
                            size="sm"
                            color={expert.liveStatus.availability === 'Available' ? '#10b981' : '#f59e0b'}
                          />
                          {expert.liveStatus.availability}
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Specialization */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Specialization</h4>
                      <p className="text-sm text-gray-600">{expert.specialization}</p>
                    </div>

                    {/* Personality Traits */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Personality Traits</h4>
                      <div className="flex flex-wrap gap-1">
                        {expert.personalityProfile.traits.slice(0, 4).map((trait) => {
                          const TraitIcon = getTraitIcon(trait);
                          return (
                            <span
                              key={trait}
                              className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
                            >
                              <TraitIcon className="w-3 h-3" />
                              {trait}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Performance Metrics */}
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="text-center">
                        <div className="font-bold text-lg text-blue-600">
                          {expert.personalityProfile.reliabilityScore}%
                        </div>
                        <div className="text-gray-500">Reliability</div>
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-lg text-green-600">
                          {expert.liveStatus.tasksCompletedToday}
                        </div>
                        <div className="text-gray-500">Tasks Today</div>
                      </div>
                    </div>

                    {/* Current Activity */}
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Activity className="w-4 h-4 text-gray-500" />
                        <span className="text-sm font-medium text-gray-700">Current Activity</span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {expert.liveStatus.currentActivity}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </HolographicCard>
            </FloatingCard>
          );
        })}
      </div>

      {/* Detailed Expert View */}
      <AnimatePresence mode="wait">
        {focusedExpert && (
          <motion.div
            key={focusedExpert}
            initial={prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? {} : { opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <ExpertDetailedView
              expert={experts.find(e => e.expertId === focusedExpert)!}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Detailed Expert View Component
const ExpertDetailedView: React.FC<{ expert: ExpertPersonality }> = ({ expert }) => {
  const ExpertIcon = expert.type === 'human' ? User : expert.type === 'ai' ? Bot : Brain;

  return (
    <FloatingCard intensity="medium">
      <Card className="bg-gradient-to-br from-white to-gray-50">
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-full ${
              expert.type === 'human' ? 'bg-blue-100 text-blue-600' :
              expert.type === 'ai' ? 'bg-green-100 text-green-600' :
              'bg-purple-100 text-purple-600'
            }`}>
              <ExpertIcon className="w-8 h-8" />
            </div>
            <div>
              <CardTitle className="text-2xl">{expert.name}</CardTitle>
              <p className="text-gray-600">{expert.specialization}</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Collaboration Style */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Collaboration Style</h3>
            <p className="text-gray-700 capitalize">
              {expert.personalityProfile.collaborationStyle.replace(/_/g, ' ')}
            </p>
          </div>

          {/* Performance Metrics */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Performance Profile</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {expert.personalityProfile.creativityIndex}%
                </div>
                <div className="text-sm text-gray-500">Creativity Index</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {expert.personalityProfile.reliabilityScore}%
                </div>
                <div className="text-sm text-gray-500">Reliability Score</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {expert.personalityProfile.learningVelocity}%
                </div>
                <div className="text-sm text-gray-500">Learning Velocity</div>
              </div>
            </div>
          </div>

          {/* Recent Achievements */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Recent Achievements</h3>
            <div className="space-y-2">
              {expert.recentAchievements.map((achievement, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                  <Star className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-green-800">{achievement}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Live Statistics */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Today's Performance</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="text-lg font-bold text-blue-600">
                  {expert.liveStatus.averageQualityScore.toFixed(1)}%
                </div>
                <div className="text-sm text-blue-700">Average Quality Score</div>
              </div>
              <div className="bg-green-50 rounded-lg p-3">
                <div className="text-lg font-bold text-green-600">
                  {expert.liveStatus.collaborationSuccessRate.toFixed(1)}%
                </div>
                <div className="text-sm text-green-700">Collaboration Success</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </FloatingCard>
  );
};

export default ExpertPersonalityShowcase;