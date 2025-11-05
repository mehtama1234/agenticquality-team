/**
 * Conflict Resolution Showcase Component
 *
 * Displays step-by-step conflict resolution process with expert disagreements,
 * intelligent mediation, and emergent quality synthesis.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../../hooks/useAccessibility';
import {
  AlertTriangle,
  CheckCircle2,
  Users,
  Brain,
  Scale,
  Lightbulb,
  TrendingUp,
  Eye,
  ArrowRight,
  Zap,
  Target,
  Shield,
  Play,
  Pause,
  RotateCcw,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/buttons/Button';
import { FloatingCard, MorphingProgressBar, PulsingDot, NetworkConnections } from '../../ui/visual/EnhancedVisuals';

// Types for conflict resolution data
interface ConflictPerspective {
  expertId: string;
  position: string;
  confidence: number;
  evidence: string[];
  reasoning: string;
}

interface ConflictResolution {
  id: string;
  timestamp: string;
  taskId: string;
  conflictType: string;
  severity: 'low' | 'moderate' | 'high';
  description: string;
  conflictingPerspectives: ConflictPerspective[];
  intelligentMediation: {
    mediationStrategy: string;
    resolutionApproach: string;
    additionalEvidenceRequested?: string[];
  };
  synthesizedResolution: {
    finalDiagnosis: string;
    confidenceLevel: number;
    qualityScore: number;
    consensusAchieved: boolean;
    resolutionReasoning: string[];
    emergentInsights: string[];
    qualityEmergence: {
      individual_best_confidence: number;
      aggregated_confidence: number;
      improvement_percentage: number;
      additional_value: string;
    };
  };
  learningOutcomes: string[];
}

interface ConflictResolutionShowcaseProps {
  conflicts: ConflictResolution[];
  autoPlay?: boolean;
}

export const ConflictResolutionShowcase: React.FC<ConflictResolutionShowcaseProps> = ({
  conflicts,
  autoPlay = false
}) => {
  const [selectedConflict, setSelectedConflict] = useState<ConflictResolution | null>(
    conflicts.length > 0 ? conflicts[0] : null
  );
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const steps = [
    'Conflict Detection',
    'Expert Perspectives',
    'Intelligent Mediation',
    'Evidence Synthesis',
    'Resolution Achieved',
    'Quality Emergence'
  ];

  // Auto-play through steps
  useEffect(() => {
    if (isPlaying && selectedConflict) {
      const interval = setInterval(() => {
        setCurrentStep((prev) => (prev + 1) % steps.length);
      }, 4000);

      return () => clearInterval(interval);
    }
  }, [isPlaying, selectedConflict, steps.length]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'from-green-500 to-green-600';
      case 'moderate': return 'from-yellow-500 to-orange-500';
      case 'high': return 'from-red-500 to-red-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  if (!selectedConflict) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">No conflict resolution data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Conflict Resolution Intelligence</h2>
          <p className="text-sm text-gray-600">Step-by-step expert disagreement resolution</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setIsPlaying(!isPlaying)}
            variant="outline"
            size="sm"
            leftIcon={isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </Button>
          <Button
            onClick={() => setCurrentStep(0)}
            variant="outline"
            size="sm"
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Conflict Selection */}
      {conflicts.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {conflicts.map((conflict) => (
            <button
              key={conflict.id}
              onClick={() => {
                setSelectedConflict(conflict);
                setCurrentStep(0);
              }}
              className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedConflict.id === conflict.id
                  ? 'bg-purple-100 text-purple-700 ring-2 ring-purple-300'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {conflict.conflictType.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      )}

      {/* Progress Steps */}
      <div className="relative">
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => (
            <div
              key={step}
              className="flex flex-col items-center cursor-pointer"
              onClick={() => setCurrentStep(index)}
            >
              <motion.div
                className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  index <= currentStep
                    ? 'bg-gradient-to-br from-purple-500 to-blue-500 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-500'
                }`}
                animate={index === currentStep && !prefersReducedMotion ? {
                  scale: [1, 1.1, 1],
                  boxShadow: [
                    '0 4px 12px rgba(0,0,0,0.1)',
                    '0 8px 24px rgba(0,0,0,0.2)',
                    '0 4px 12px rgba(0,0,0,0.1)'
                  ]
                } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {index + 1}
              </motion.div>
              <span className={`mt-2 text-xs text-center ${
                index <= currentStep ? 'text-purple-600 font-medium' : 'text-gray-500'
              }`}>
                {step}
              </span>
            </div>
          ))}
        </div>

        {/* Progress Line */}
        <div className="absolute top-6 left-6 right-6 h-0.5 bg-gray-200 -z-10">
          <motion.div
            className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
            animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={prefersReducedMotion ? {} : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReducedMotion ? {} : { opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {currentStep === 0 && <ConflictDetectionStep conflict={selectedConflict} />}
          {currentStep === 1 && <ExpertPerspectivesStep conflict={selectedConflict} />}
          {currentStep === 2 && <IntelligentMediationStep conflict={selectedConflict} />}
          {currentStep === 3 && <EvidenceSynthesisStep conflict={selectedConflict} />}
          {currentStep === 4 && <ResolutionAchievedStep conflict={selectedConflict} />}
          {currentStep === 5 && <QualityEmergenceStep conflict={selectedConflict} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

// Step Components
const ConflictDetectionStep: React.FC<{ conflict: ConflictResolution }> = ({ conflict }) => (
  <FloatingCard intensity="medium">
    <Card className="bg-gradient-to-br from-red-50 to-orange-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-red-500" />
          Conflict Detected
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <div className={`px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r ${
            conflict.severity === 'high' ? 'from-red-500 to-red-600' :
            conflict.severity === 'moderate' ? 'from-yellow-500 to-orange-500' :
            'from-green-500 to-green-600'
          } text-white`}>
            {conflict.severity.toUpperCase()} SEVERITY
          </div>
          <PulsingDot color="#ef4444" size="md" />
        </div>
        <p className="text-gray-700 leading-relaxed">{conflict.description}</p>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-900">Conflict Type:</span>
            <p className="text-gray-600 capitalize">{conflict.conflictType.replace(/_/g, ' ')}</p>
          </div>
          <div>
            <span className="font-medium text-gray-900">Experts Involved:</span>
            <p className="text-gray-600">{conflict.conflictingPerspectives.length} experts</p>
          </div>
        </div>
      </CardContent>
    </Card>
  </FloatingCard>
);

const ExpertPerspectivesStep: React.FC<{ conflict: ConflictResolution }> = ({ conflict }) => (
  <div className="space-y-4">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">Conflicting Expert Perspectives</h3>
    <div className="grid gap-4">
      {conflict.conflictingPerspectives.map((perspective, index) => (
        <FloatingCard key={perspective.expertId} delay={index * 0.1} intensity="subtle">
          <Card className="bg-gradient-to-br from-white to-gray-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">{perspective.expertId}</h4>
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium text-blue-600">
                    {perspective.confidence}% confident
                  </span>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <span className="font-medium text-gray-700">Position:</span>
                  <p className="text-gray-900 font-semibold">{perspective.position}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Reasoning:</span>
                  <p className="text-gray-600">{perspective.reasoning}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Evidence:</span>
                  <ul className="mt-1 space-y-1">
                    {perspective.evidence.map((evidence, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        {evidence}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </FloatingCard>
      ))}
    </div>
  </div>
);

const IntelligentMediationStep: React.FC<{ conflict: ConflictResolution }> = ({ conflict }) => (
  <FloatingCard intensity="medium">
    <Card className="bg-gradient-to-br from-purple-50 to-blue-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Brain className="w-6 h-6 text-purple-500" />
          Intelligent Mediation Process
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Mediation Strategy</h4>
            <p className="text-gray-700 capitalize">
              {conflict.intelligentMediation.mediationStrategy.replace(/_/g, ' ')}
            </p>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Resolution Approach</h4>
            <p className="text-gray-700 capitalize">
              {conflict.intelligentMediation.resolutionApproach.replace(/_/g, ' ')}
            </p>
          </div>
        </div>
        {conflict.intelligentMediation.additionalEvidenceRequested && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Additional Evidence Requested</h4>
            <div className="space-y-2">
              {conflict.intelligentMediation.additionalEvidenceRequested.map((evidence, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-white rounded-lg">
                  <Eye className="w-4 h-4 text-purple-500" />
                  <span className="text-sm text-gray-700">{evidence}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  </FloatingCard>
);

const EvidenceSynthesisStep: React.FC<{ conflict: ConflictResolution }> = ({ conflict }) => (
  <FloatingCard intensity="medium">
    <Card className="bg-gradient-to-br from-blue-50 to-teal-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Scale className="w-6 h-6 text-blue-500" />
          Evidence Synthesis in Progress
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-gray-700">
            Intelligent system analyzing all perspectives and evidence to find optimal resolution...
          </p>
          <div className="space-y-3">
            <MorphingProgressBar
              value={85}
              label="Evidence Analysis"
              color="#3b82f6"
              showValue={true}
            />
            <MorphingProgressBar
              value={92}
              label="Perspective Integration"
              color="#10b981"
              showValue={true}
            />
            <MorphingProgressBar
              value={78}
              label="Quality Optimization"
              color="#8b5cf6"
              showValue={true}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  </FloatingCard>
);

const ResolutionAchievedStep: React.FC<{ conflict: ConflictResolution }> = ({ conflict }) => (
  <FloatingCard intensity="medium">
    <Card className="bg-gradient-to-br from-green-50 to-teal-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-green-500" />
          Resolution Achieved
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-white rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {conflict.synthesizedResolution.confidenceLevel}%
            </div>
            <div className="text-sm text-green-700">Final Confidence</div>
          </div>
          <div className="text-center p-4 bg-white rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {conflict.synthesizedResolution.qualityScore}%
            </div>
            <div className="text-sm text-blue-700">Quality Score</div>
          </div>
        </div>
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Final Resolution</h4>
          <p className="text-gray-700 capitalize">
            {conflict.synthesizedResolution.finalDiagnosis.replace(/_/g, ' ')}
          </p>
        </div>
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Resolution Reasoning</h4>
          <ul className="space-y-2">
            {conflict.synthesizedResolution.resolutionReasoning.map((reason, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                <Lightbulb className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                {reason}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  </FloatingCard>
);

const QualityEmergenceStep: React.FC<{ conflict: ConflictResolution }> = ({ conflict }) => {
  const improvement = conflict.synthesizedResolution.qualityEmergence.improvement_percentage;

  return (
    <FloatingCard intensity="strong">
      <Card className="bg-gradient-to-br from-purple-50 to-indigo-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-purple-500" />
            Quality Emergence Achieved
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center p-6 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-lg">
            <div className="text-4xl font-bold text-purple-600 mb-2">+{improvement}%</div>
            <div className="text-lg text-purple-700">Quality Improvement</div>
            <p className="text-sm text-purple-600 mt-2">
              vs Best Individual Expert ({conflict.synthesizedResolution.qualityEmergence.individual_best_confidence}%)
            </p>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3">Emergent Insights</h4>
            <div className="space-y-2">
              {conflict.synthesizedResolution.emergentInsights.map((insight, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg">
                  <Zap className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-700">{insight}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-gradient-to-r from-green-100 to-teal-100 rounded-lg">
            <h4 className="font-medium text-green-800 mb-2">Additional Value Created</h4>
            <p className="text-sm text-green-700">
              {conflict.synthesizedResolution.qualityEmergence.additional_value}
            </p>
          </div>
        </CardContent>
      </Card>
    </FloatingCard>
  );
};

export default ConflictResolutionShowcase;