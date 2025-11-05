import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  FileText,
  Target,
  AlertCircle,
  CheckCircle2,
  Eye,
  Brain,
  TrendingUp,
  Users,
  Clock
} from 'lucide-react';
import { Button } from '../ui/buttons/Button';
import { Badge } from '../ui/badge';

interface Evidence {
  text: string;
  source: string;
  confidence: number;
  position?: { start: number; end: number };
}

interface Alternative {
  option: string;
  reasoning: string;
  confidence: number;
}

interface ExplainabilityData {
  reasoning: string;
  evidence: Evidence[];
  alternatives: Alternative[];
}

interface ProjectIntelligencePhase {
  id: string;
  name: string;
  description: string;
  status: 'completed' | 'in_progress' | 'pending';
  confidence: number;
  output: any;
  explainability: ExplainabilityData;
}

interface ExplainabilityDisclosureProps {
  phase: ProjectIntelligencePhase;
  onValidationRequest: () => void;
}

type DisclosureLevel = 'overview' | 'reasoning' | 'evidence' | 'alternatives';

export const ExplainabilityDisclosure: React.FC<ExplainabilityDisclosureProps> = ({
  phase,
  onValidationRequest
}) => {
  const [activeLevel, setActiveLevel] = useState<DisclosureLevel>('overview');
  const [expandedEvidence, setExpandedEvidence] = useState<number | null>(null);

  const disclosureLevels = [
    {
      id: 'overview' as DisclosureLevel,
      name: 'Overview',
      icon: <Eye className="w-4 h-4" />,
      description: 'Quick summary of findings'
    },
    {
      id: 'reasoning' as DisclosureLevel,
      name: 'Reasoning',
      icon: <Brain className="w-4 h-4" />,
      description: 'Why this decision was made'
    },
    {
      id: 'evidence' as DisclosureLevel,
      name: 'Evidence',
      icon: <FileText className="w-4 h-4" />,
      description: 'Source data and confidence scores'
    },
    {
      id: 'alternatives' as DisclosureLevel,
      name: 'Alternatives',
      icon: <TrendingUp className="w-4 h-4" />,
      description: 'Other options considered'
    }
  ];

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600 bg-green-50';
    if (confidence >= 0.7) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.9) return 'High';
    if (confidence >= 0.7) return 'Medium';
    return 'Low';
  };

  return (
    <div className="space-y-4">
      {/* Disclosure Level Tabs */}
      <div className="flex items-center gap-1 bg-purple-50 rounded-lg p-1">
        {disclosureLevels.map((level) => (
          <Button
            key={level.id}
            onClick={() => setActiveLevel(level.id)}
            variant="ghost"
            size="sm"
            leftIcon={level.icon}
            className={`${
              activeLevel === level.id
                ? 'bg-white text-purple-700 shadow-sm border border-purple-200'
                : 'text-gray-600 hover:text-gray-900 hover:bg-white'
            }`}
          >
            {level.name}
          </Button>
        ))}
      </div>

      {/* Content Area */}
      <div className="bg-gray-50 rounded-lg p-4 min-h-[200px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLevel}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeLevel === 'overview' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900">Analysis Summary</h4>
                  <Badge
                    variant="secondary"
                    className={getConfidenceColor(phase.confidence)}
                  >
                    {getConfidenceLabel(phase.confidence)} Confidence
                  </Badge>
                </div>

                <p className="text-gray-700 leading-relaxed">
                  {phase.explainability.reasoning}
                </p>

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <FileText className="w-4 h-4" />
                    <span>{phase.explainability.evidence.length} evidence sources</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Target className="w-4 h-4" />
                    <span>{phase.explainability.alternatives.length} alternatives considered</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{Math.round(phase.confidence * 100)}% confidence</span>
                  </div>
                </div>
              </div>
            )}

            {activeLevel === 'reasoning' && (
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-600" />
                  Decision Reasoning
                </h4>

                <div className="bg-white rounded-lg p-4 border border-purple-200">
                  <p className="text-gray-700 leading-relaxed">
                    {phase.explainability.reasoning}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    This reasoning is based on {phase.explainability.evidence.length} pieces of evidence
                  </div>

                  <Button
                    onClick={onValidationRequest}
                    variant="outline"
                    size="sm"
                    className="text-purple-600 border-purple-200 hover:bg-purple-50"
                  >
                    Validate Reasoning
                  </Button>
                </div>
              </div>
            )}

            {activeLevel === 'evidence' && (
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-600" />
                  Supporting Evidence
                </h4>

                <div className="space-y-3">
                  {phase.explainability.evidence.map((evidence, index) => (
                    <div key={index} className="bg-white rounded-lg border border-gray-200">
                      <div
                        className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => setExpandedEvidence(expandedEvidence === index ? null : index)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${
                              expandedEvidence === index ? 'rotate-90' : ''
                            }`} />
                            <span className="font-medium text-gray-900">Evidence {index + 1}</span>
                            <Badge
                              variant="secondary"
                              className={getConfidenceColor(evidence.confidence)}
                            >
                              {Math.round(evidence.confidence * 100)}%
                            </Badge>
                          </div>

                          <span className="text-sm text-gray-500">{evidence.source}</span>
                        </div>

                        <AnimatePresence>
                          {expandedEvidence === index && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-3 pt-3 border-t border-gray-100">
                                <div className="bg-purple-50 rounded-lg p-3">
                                  <p className="text-gray-800 italic">"{evidence.text}"</p>
                                </div>

                                <div className="mt-2 flex items-center justify-between text-sm">
                                  <span className="text-gray-600">Source: {evidence.source}</span>
                                  <Button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onValidationRequest();
                                    }}
                                    variant="ghost"
                                    size="sm"
                                    className="text-purple-600 hover:text-purple-700"
                                  >
                                    Validate Evidence
                                  </Button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeLevel === 'alternatives' && (
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                  Alternative Options Considered
                </h4>

                {phase.explainability.alternatives.length > 0 ? (
                  <div className="space-y-3">
                    {phase.explainability.alternatives.map((alternative, index) => (
                      <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium text-gray-900">{alternative.option}</h5>
                          <Badge
                            variant="secondary"
                            className={getConfidenceColor(alternative.confidence)}
                          >
                            {Math.round(alternative.confidence * 100)}%
                          </Badge>
                        </div>

                        <p className="text-gray-700 text-sm">{alternative.reasoning}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-lg p-6 border border-gray-200 text-center">
                    <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">No alternative options were considered for this analysis.</p>
                    <p className="text-sm text-gray-500 mt-1">This may indicate high confidence in the primary decision.</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          Phase confidence: {Math.round(phase.confidence * 100)}%
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={onValidationRequest}
            variant="outline"
            size="sm"
            leftIcon={<Eye className="w-4 h-4" />}
            className="text-purple-600 border-purple-200 hover:bg-purple-50"
          >
            Review & Validate
          </Button>
        </div>
      </div>
    </div>
  );
};