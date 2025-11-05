import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Brain,
  CheckCircle,
  ChevronRight,
  Eye,
  GitMerge,
  Info,
  MessageSquare,
  Shield,
  Sparkles,
  Target,
  ThumbsDown,
  ThumbsUp,
  Users,
  X,
} from 'lucide-react';

interface PersonaFinding {
  id: string;
  text: string;
  category: 'quality' | 'risk' | 'compliance' | 'improvement' | 'gap';
  severity: 'high' | 'medium' | 'low';
  confidence: number;
  source: string;
  relatedRequirements?: string[];
}

interface Persona {
  id: string;
  name: string;
  role: string;
  icon: any;
  color: string;
  confidence: number;
  findings: PersonaFinding[];
  summary: string;
}

const mockPersonas: Persona[] = [
  {
    id: 'qa-manager',
    name: 'QA Manager',
    role: 'Quality Assurance Expert',
    icon: Shield,
    color: 'purple',
    confidence: 0.92,
    summary: 'Identified 16 critical quality checkpoints and 3 potential gaps in error handling',
    findings: [
      {
        id: 'qa-1',
        text: 'Missing error handling for edge cases in image annotations',
        category: 'gap',
        severity: 'high',
        confidence: 0.94,
        source: 'Inferred from workflow description',
      },
      {
        id: 'qa-2',
        text: 'Quality validation should occur at 3 stages, not just final review',
        category: 'quality',
        severity: 'medium',
        confidence: 0.89,
        source: 'Best practice analysis',
      },
      {
        id: 'qa-3',
        text: 'Recommend implementing automated accuracy monitoring',
        category: 'improvement',
        severity: 'medium',
        confidence: 0.91,
        source: 'Industry standards comparison',
      },
    ],
  },
  {
    id: 'domain-expert',
    name: 'Medical Domain Expert',
    role: 'Healthcare Compliance Specialist',
    icon: Brain,
    color: 'purple',
    confidence: 0.88,
    summary: 'Found 23 domain-specific requirements and 5 compliance considerations',
    findings: [
      {
        id: 'de-1',
        text: 'DICOM metadata must be preserved for all medical images',
        category: 'compliance',
        severity: 'high',
        confidence: 0.96,
        source: 'Medical imaging standards',
      },
      {
        id: 'de-2',
        text: 'Radiology annotations require board-certified reviewer approval',
        category: 'quality',
        severity: 'high',
        confidence: 0.93,
        source: 'Healthcare regulations',
      },
      {
        id: 'de-3',
        text: 'Patient identifiers must be anonymized before annotation',
        category: 'compliance',
        severity: 'high',
        confidence: 0.99,
        source: 'HIPAA requirements',
      },
    ],
  },
  {
    id: 'compliance-officer',
    name: 'Compliance Officer',
    role: 'Regulatory & Audit Expert',
    icon: Award,
    color: 'green',
    confidence: 0.95,
    summary: 'Validated regulatory requirements and identified 4 audit points',
    findings: [
      {
        id: 'co-1',
        text: 'Audit trail must capture all annotation changes with timestamps',
        category: 'compliance',
        severity: 'high',
        confidence: 0.97,
        source: 'Section 7.2 Audit Requirements',
      },
      {
        id: 'co-2',
        text: 'Data retention policy of 7 years required for medical records',
        category: 'compliance',
        severity: 'high',
        confidence: 0.95,
        source: 'Healthcare data regulations',
      },
      {
        id: 'co-3',
        text: 'Monthly compliance reports must be generated automatically',
        category: 'compliance',
        severity: 'medium',
        confidence: 0.92,
        source: 'Reporting requirements',
      },
    ],
  },
];

export const LLMPersonasShowcase: React.FC = () => {
  const [personas] = useState(mockPersonas);
  const [selectedPersona, setSelectedPersona] = useState<Persona>(personas[0]);
  const [agreedFindings, setAgreedFindings] = useState<Set<string>>(new Set());
  const [disagreedFindings, setDisagreedFindings] = useState<Set<string>>(new Set());
  const [showConflicts, setShowConflicts] = useState(false);
  const [selectedFinding, setSelectedFinding] = useState<PersonaFinding | null>(null);

  const getSeverityColor = (severity: PersonaFinding['severity']) => {
    switch (severity) {
      case 'high':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'medium':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'low':
        return 'text-purple-600 bg-purple-50 border-purple-200';
    }
  };

  const getCategoryIcon = (category: PersonaFinding['category']) => {
    switch (category) {
      case 'quality':
        return Shield;
      case 'risk':
        return AlertTriangle;
      case 'compliance':
        return Award;
      case 'improvement':
        return Sparkles;
      case 'gap':
        return Target;
    }
  };

  const handleFindingFeedback = (findingId: string, agree: boolean) => {
    if (agree) {
      setAgreedFindings((prev) => new Set([...prev, findingId]));
      setDisagreedFindings((prev) => {
        const newSet = new Set(prev);
        newSet.delete(findingId);
        return newSet;
      });
    } else {
      setDisagreedFindings((prev) => new Set([...prev, findingId]));
      setAgreedFindings((prev) => {
        const newSet = new Set(prev);
        newSet.delete(findingId);
        return newSet;
      });
    }
  };

  // Calculate consensus
  const allFindings = personas.flatMap((p) => p.findings);
  const consensusScore = Math.round((agreedFindings.size / Math.max(allFindings.length, 1)) * 100);

  // Find conflicting findings (simplified)
  const conflicts = [
    {
      finding1: 'Quality validation at 3 stages',
      finding2: 'Final review only needed',
      personas: ['QA Manager', 'Domain Expert'],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header with Consensus Score */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Multi-Persona Analysis Results</h3>
            <p className="text-gray-600">
              3 AI personas analyzed your document from different perspectives
            </p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">{consensusScore}%</div>
            <p className="text-sm text-gray-600">Consensus Score</p>
          </div>
        </div>

        {/* Persona Tabs */}
        <div className="flex items-center gap-4 mb-6">
          {personas.map((persona) => {
            const Icon = persona.icon;
            const isSelected = selectedPersona.id === persona.id;

            return (
              <motion.button
                key={persona.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedPersona(persona)}
                className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                  isSelected
                    ? `border-${persona.color}-500 bg-${persona.color}-50`
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Icon
                  className={`w-8 h-8 mx-auto mb-2 ${
                    isSelected ? `text-${persona.color}-600` : 'text-gray-400'
                  }`}
                />
                <h4 className={`font-semibold ${isSelected ? 'text-gray-900' : 'text-gray-700'}`}>
                  {persona.name}
                </h4>
                <p className="text-sm text-gray-600 mt-1">{persona.role}</p>
                <div className="mt-2">
                  <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-${persona.color}-500`}
                      style={{ width: `${persona.confidence * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    {Math.round(persona.confidence * 100)}% confidence
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowConflicts(!showConflicts)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
              showConflicts
                ? 'border-purple-500 bg-purple-50 text-purple-700'
                : 'border-gray-200 hover:bg-gray-50'
            }`}
          >
            <GitMerge className="w-4 h-4" />
            View Conflicts ({conflicts.length})
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
            <Users className="w-4 h-4" />
            Build Consensus
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
            <BarChart3 className="w-4 h-4" />
            Priority Matrix
          </button>
        </div>
      </div>

      {/* Selected Persona Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Findings List */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <selectedPersona.icon className={`w-5 h-5 text-${selectedPersona.color}-600`} />
              {selectedPersona.name}'s Findings
            </h4>
            <span className="text-sm text-gray-600">
              {selectedPersona.findings.length} insights
            </span>
          </div>

          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-700">{selectedPersona.summary}</p>
          </div>

          <div className="space-y-3">
            {selectedPersona.findings.map((finding) => {
              const CategoryIcon = getCategoryIcon(finding.category);
              const isAgreed = agreedFindings.has(finding.id);
              const isDisagreed = disagreedFindings.has(finding.id);

              return (
                <motion.div
                  key={finding.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    isAgreed
                      ? 'border-purple-300 bg-purple-50'
                      : isDisagreed
                        ? 'border-purple-300 bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${getSeverityColor(finding.severity)}`}>
                      <CategoryIcon className="w-5 h-5" />
                    </div>

                    <div className="flex-1">
                      <p className="text-gray-900 font-medium mb-2">{finding.text}</p>

                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-600">Source: {finding.source}</span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            finding.severity === 'high'
                              ? 'bg-purple-100 text-purple-700'
                              : finding.severity === 'medium'
                                ? 'bg-purple-100 text-purple-700'
                                : 'bg-purple-100 text-purple-700'
                          }`}
                        >
                          {finding.severity} priority
                        </span>
                        <span className="text-gray-600">
                          {Math.round(finding.confidence * 100)}% confident
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-3">
                        <button
                          onClick={() => handleFindingFeedback(finding.id, true)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            isAgreed
                              ? 'bg-purple-600 text-white'
                              : 'bg-gray-100 hover:bg-purple-100 text-gray-700 hover:text-purple-700'
                          }`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                          Agree
                        </button>
                        <button
                          onClick={() => handleFindingFeedback(finding.id, false)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            isDisagreed
                              ? 'bg-purple-600 text-white'
                              : 'bg-gray-100 hover:bg-purple-100 text-gray-700 hover:text-purple-700'
                          }`}
                        >
                          <ThumbsDown className="w-4 h-4" />
                          Disagree
                        </button>
                        <button
                          onClick={() => setSelectedFinding(finding)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          Details
                        </button>
                        <button className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors">
                          <MessageSquare className="w-4 h-4" />
                          Note
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Consensus Builder */}
        <div className="space-y-6">
          {/* Confidence Overview */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Persona Confidence</h4>
            <div className="space-y-3">
              {personas.map((persona) => {
                const Icon = persona.icon;
                return (
                  <div key={persona.id} className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 text-${persona.color}-600`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">{persona.name}</span>
                        <span className="text-sm text-gray-600">
                          {Math.round(persona.confidence * 100)}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-${persona.color}-500`}
                          style={{ width: `${persona.confidence * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Summary */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Action Summary</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span className="text-purple-700 font-medium">Agreed Findings</span>
                <span className="text-purple-600 font-bold">{agreedFindings.size}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span className="text-purple-700 font-medium">Disagreed Findings</span>
                <span className="text-purple-600 font-bold">{disagreedFindings.size}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700 font-medium">Pending Review</span>
                <span className="text-gray-600 font-bold">
                  {allFindings.length - agreedFindings.size - disagreedFindings.size}
                </span>
              </div>
            </div>

            <button className="mt-4 w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
              Export Consensus Report
            </button>
          </div>
        </div>
      </div>

      {/* Conflicts Modal */}
      <AnimatePresence>
        {showConflicts && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setShowConflicts(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-auto p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Conflicting Findings</h3>
                <button
                  onClick={() => setShowConflicts(false)}
                  className="p-1 text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {conflicts.map((conflict, idx) => (
                  <div key={idx} className="p-4 border border-purple-200 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle className="w-5 h-5 text-purple-600" />
                      <h4 className="font-medium text-purple-900">Conflict #{idx + 1}</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-white rounded">
                        <p className="text-sm font-medium text-gray-700 mb-1">
                          {conflict.personas[0]} says:
                        </p>
                        <p className="text-gray-600">{conflict.finding1}</p>
                      </div>
                      <div className="p-3 bg-white rounded">
                        <p className="text-sm font-medium text-gray-700 mb-1">
                          {conflict.personas[1]} says:
                        </p>
                        <p className="text-gray-600">{conflict.finding2}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <button className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-sm font-medium transition-colors">
                        Resolve Conflict
                      </button>
                      <button className="px-3 py-1.5 bg-white hover:bg-gray-50 border border-gray-300 rounded text-sm font-medium transition-colors">
                        Ask for Clarification
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
