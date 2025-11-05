import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  Edit2,
  Eye,
  EyeOff,
  HelpCircle,
  Info,
  MessageSquare,
  Plus,
  RotateCcw,
  Shield,
  Star,
  Target,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User,
  Users,
} from 'lucide-react';

// Import clarity components
import {
  ClarityAccordion,
  ClarityAlert,
  ClarityBadge,
  ClarityButton,
  ClarityCard,
  ClarityLoadingState,
  ClarityMetric,
  ClarityProgress,
  ClarityProgressiveDisclosure,
  ClaritySection,
  ClarityTooltip,
} from '../../ui/clarity';

interface Validator {
  id: string;
  name: string;
  role: string;
  specialty: string[];
  confidence: 'high' | 'medium' | 'low';
  agreementRate: number; // Percentage of agreement with other validators
  status: 'active' | 'reviewing' | 'needs_attention';
}

interface ValidationResult {
  id: string;
  requirement: string;
  validators: {
    validatorId: string;
    score: number; // 0-100
    reasoning: string;
    confidence: 'high' | 'medium' | 'low';
    timestamp: string;
  }[];
  consensus: {
    finalScore: number;
    agreement: 'strong' | 'moderate' | 'weak' | 'conflict';
    confidence: 'high' | 'medium' | 'low';
  };
  needsReview: boolean;
  isUserValidated?: boolean;
  isExpanded?: boolean;
}

interface ValidationStats {
  totalRequirements: number;
  validatedRequirements: number;
  strongConsensus: number;
  conflictingResults: number;
  averageConfidence: number;
  processingTime: number;
}

const mockStats: ValidationStats = {
  totalRequirements: 23,
  validatedRequirements: 19,
  strongConsensus: 16,
  conflictingResults: 3,
  averageConfidence: 87,
  processingTime: 38,
};

const mockValidators: Validator[] = [
  {
    id: 'v1',
    name: 'Medical Expert AI',
    role: 'Medical Terminology Specialist',
    specialty: ['Medical terms', 'Healthcare standards', 'Clinical accuracy'],
    confidence: 'high',
    agreementRate: 94,
    status: 'active',
  },
  {
    id: 'v2',
    name: 'Quality Checker AI',
    role: 'General Quality Validator',
    specialty: ['Quality standards', 'Process validation', 'Completeness'],
    confidence: 'high',
    agreementRate: 91,
    status: 'active',
  },
  {
    id: 'v3',
    name: 'Deadline Tracker AI',
    role: 'Timeline & Efficiency Expert',
    specialty: ['Deadlines', 'Time management', 'Efficiency'],
    confidence: 'medium',
    agreementRate: 88,
    status: 'active',
  },
];

const mockResults: ValidationResult[] = [
  {
    id: '1',
    requirement: 'Accuracy must be at least 95%',
    validators: [
      {
        validatorId: 'v1',
        score: 95,
        reasoning:
          'This is a reasonable accuracy target for medical annotations. Well-defined and achievable.',
        confidence: 'high',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v2',
        score: 92,
        reasoning: 'Good accuracy requirement. Should include measurement methodology.',
        confidence: 'high',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v3',
        score: 88,
        reasoning: 'High accuracy target may impact speed. Consider trade-offs.',
        confidence: 'medium',
        timestamp: '2 minutes ago',
      },
    ],
    consensus: {
      finalScore: 92,
      agreement: 'strong',
      confidence: 'high',
    },
    needsReview: false,
    isExpanded: true,
  },
  {
    id: '2',
    requirement: 'Complete all patient records within 24 hours',
    validators: [
      {
        validatorId: 'v1',
        score: 78,
        reasoning: 'Tight deadline for complex medical records. May compromise quality.',
        confidence: 'medium',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v2',
        score: 85,
        reasoning: 'Reasonable deadline if proper workflows are in place.',
        confidence: 'medium',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v3',
        score: 95,
        reasoning: 'Good deadline for maintaining workflow efficiency.',
        confidence: 'high',
        timestamp: '2 minutes ago',
      },
    ],
    consensus: {
      finalScore: 86,
      agreement: 'moderate',
      confidence: 'medium',
    },
    needsReview: true,
    isExpanded: false,
  },
  {
    id: '3',
    requirement: 'Review quality metrics weekly',
    validators: [
      {
        validatorId: 'v1',
        score: 45,
        reasoning: 'Too infrequent for medical quality monitoring. Daily review recommended.',
        confidence: 'high',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v2',
        score: 88,
        reasoning: 'Weekly review is standard practice for quality management.',
        confidence: 'high',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v3',
        score: 72,
        reasoning: 'Weekly is okay for trends, but daily monitoring may be better.',
        confidence: 'medium',
        timestamp: '2 minutes ago',
      },
    ],
    consensus: {
      finalScore: 68,
      agreement: 'conflict',
      confidence: 'low',
    },
    needsReview: true,
    isExpanded: false,
  },
];

const getAgreementVariant = (agreement: string): 'success' | 'warning' | 'error' | 'secondary' => {
  switch (agreement) {
    case 'strong':
      return 'success';
    case 'moderate':
      return 'warning';
    case 'weak':
      return 'secondary';
    case 'conflict':
      return 'error';
    default:
      return 'secondary';
  }
};

const getScoreVariant = (score: number): 'success' | 'warning' | 'error' => {
  if (score >= 80) return 'success';
  if (score >= 60) return 'warning';
  return 'error';
};

const getConfidenceLabel = (confidence: 'high' | 'medium' | 'low') => {
  switch (confidence) {
    case 'high':
      return 'Very confident';
    case 'medium':
      return 'Somewhat sure';
    case 'low':
      return 'Need more input';
  }
};

export const ValidationScoringShowcaseCLARITY: React.FC = () => {
  const [results, setResults] = useState<ValidationResult[]>(mockResults);
  const [validators] = useState<Validator[]>(mockValidators);
  const [filter, setFilter] = useState<'all' | 'conflicts' | 'review'>('all');
  const [showValidators, setShowValidators] = useState(false);

  const validateResult = (resultId: string) => {
    setResults((prev) =>
      prev.map((result) =>
        result.id === resultId
          ? { ...result, isUserValidated: !result.isUserValidated, needsReview: false }
          : result
      )
    );
  };

  const filteredResults = results.filter((result) => {
    if (filter === 'conflicts') return result.consensus.agreement === 'conflict';
    if (filter === 'review') return result.needsReview;
    return true;
  });

  const resultsNeedingReview = results.filter((r) => r.needsReview).length;
  const conflictingResults = results.filter((r) => r.consensus.agreement === 'conflict').length;
  const strongConsensus = results.filter((r) => r.consensus.agreement === 'strong').length;
  const userValidated = results.filter((r) => r.isUserValidated).length;

  // Convert validators to cards for display
  const validatorCards = validators.map((validator) => (
    <ClarityCard
      key={validator.id}
      title={validator.name}
      description={validator.role}
      icon={<User className="w-4 h-4 text-purple-600" />}
      status="complete"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Agreement rate:</span>
          <ClarityBadge variant="success" size="sm">
            {validator.agreementRate}%
          </ClarityBadge>
        </div>
        <div className="flex flex-wrap gap-1">
          {validator.specialty.map((spec, idx) => (
            <ClarityBadge key={idx} variant="secondary" size="sm">
              {spec}
            </ClarityBadge>
          ))}
        </div>
      </div>
    </ClarityCard>
  ));

  // Convert results to accordion items
  const resultAccordionItems = filteredResults.map((result) => ({
    id: result.id,
    title: result.requirement,
    icon: <Shield className="w-4 h-4" />,
    status: result.isUserValidated
      ? 'complete'
      : result.consensus.agreement === 'conflict'
        ? 'incomplete'
        : ('pending' as const),
    badge: (
      <div className="flex gap-2">
        <ClarityBadge variant={getScoreVariant(result.consensus.finalScore)} size="sm">
          {result.consensus.finalScore}/100
        </ClarityBadge>
        <ClarityBadge variant={getAgreementVariant(result.consensus.agreement)} size="sm">
          {result.consensus.agreement}
        </ClarityBadge>
      </div>
    ),
    content: (
      <div className="space-y-4">
        {/* Alert for conflicts */}
        {result.consensus.agreement === 'conflict' && (
          <ClarityAlert
            type="error"
            title="Expert disagreement"
            message="The validators had conflicting opinions about this rule. Please review their reasoning and decide what works best for your situation."
            showIcon
          />
        )}

        <h5 className="text-sm font-medium text-gray-900">Individual Validator Scores:</h5>

        <div className="space-y-3">
          {result.validators.map((validation) => {
            const validator = validators.find((v) => v.id === validation.validatorId);
            return (
              <div key={validation.validatorId} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-purple-600" />
                    <span className="font-medium text-sm">{validator?.name}</span>
                    <ClarityBadge variant={getScoreVariant(validation.score)} size="sm">
                      {validation.score}/100
                    </ClarityBadge>
                    <ClarityBadge
                      variant={
                        validation.confidence === 'high'
                          ? 'success'
                          : validation.confidence === 'medium'
                            ? 'warning'
                            : 'error'
                      }
                      size="sm"
                    >
                      {validation.confidence}
                    </ClarityBadge>
                  </div>
                  <span className="text-xs text-gray-500">{validation.timestamp}</span>
                </div>
                <p className="text-sm text-gray-700 italic">"{validation.reasoning}"</p>
              </div>
            );
          })}
        </div>

        {/* Consensus Explanation */}
        <ClarityAlert
          type="info"
          title="Why this consensus"
          message={
            result.consensus.agreement === 'strong'
              ? 'All validators gave similar scores and reasoning.'
              : result.consensus.agreement === 'moderate'
                ? 'Validators generally agreed but had some different perspectives.'
                : result.consensus.agreement === 'weak'
                  ? 'Validators had mixed opinions with some disagreement.'
                  : 'Validators had significantly different opinions. Your input is needed to resolve this.'
          }
          showIcon={false}
        />

        {/* Action button */}
        <ClarityButton
          variant={result.isUserValidated ? 'success' : 'secondary'}
          size="sm"
          icon={<CheckCircle className="w-4 h-4" />}
          onClick={() => validateResult(result.id)}
        >
          {result.isUserValidated ? 'Validated' : 'Mark as Validated'}
        </ClarityButton>
      </div>
    ),
  }));

  return (
    <div className="space-y-6">
      {/* Hero Section with ClarityCard */}
      <ClarityCard
        title="We Double-Checked Your Rules"
        description={`Had ${validators.length} expert AI validators review all ${mockStats.totalRequirements} quality rules`}
        icon={<Shield className="w-6 h-6 text-purple-600" />}
        status="complete"
        badge={`${strongConsensus} Approved`}
        helpText={`Each rule was reviewed by multiple experts who scored it and explained their reasoning. ${conflictingResults > 0 ? `${conflictingResults} rules have conflicting opinions and need your input.` : 'All rules have strong consensus!'}`}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-purple-600" />
            <span>Expert validation complete</span>
            {resultsNeedingReview > 0 && (
              <>
                <span>•</span>
                <AlertCircle className="w-4 h-4 text-purple-500" />
                <span>{resultsNeedingReview} rules need your review</span>
              </>
            )}
          </div>

          {/* Progressive Disclosure for Understanding */}
          <ClarityProgressiveDisclosure
            title="How Validation Works"
            description="Learn more about expert validation"
            levels={[
              {
                id: 'basic',
                label: 'Simple Explanation',
                icon: <Info className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>
                      We ask multiple AI experts to review each quality rule and give their opinion.
                    </p>
                    <p>
                      When they agree, you can be confident the rule is good. When they disagree,
                      you decide what's best.
                    </p>
                  </div>
                ),
              },
              {
                id: 'detailed',
                label: 'Validation Process',
                icon: <Shield className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>Our validation process includes:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Multi-validator review with specialized expertise</li>
                      <li>Scoring from 0-100 based on clarity, feasibility, and completeness</li>
                      <li>Detailed reasoning for each score</li>
                      <li>Consensus calculation using weighted averages</li>
                      <li>Conflict detection for significant disagreements</li>
                    </ul>
                  </div>
                ),
                requiredLevel: 'intermediate',
              },
            ]}
            defaultLevel={0}
            showLevelIndicator
            compact
          />
        </div>
      </ClarityCard>

      {/* Quick Stats with ClarityMetrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <ClarityMetric
          label="Rules Checked"
          value={mockStats.totalRequirements}
          icon={<Shield className="w-5 h-5 text-purple-600" />}
          helpText="Total quality rules validated"
        />
        <ClarityMetric
          label="Strong Agreement"
          value={strongConsensus}
          icon={<CheckCircle className="w-5 h-5 text-purple-600" />}
          helpText="Rules with strong expert consensus"
          emphasis
        />
        <ClarityMetric
          label="Conflicts Found"
          value={conflictingResults}
          icon={<AlertTriangle className="w-5 h-5 text-purple-600" />}
          helpText="Rules with disagreeing opinions"
          emphasis={conflictingResults > 0}
        />
        <ClarityMetric
          label="Avg Confidence"
          value={`${mockStats.averageConfidence}%`}
          icon={<Star className="w-5 h-5 text-purple-600" />}
          helpText="Average validator confidence"
        />
        <ClarityMetric
          label="Validation Time"
          value={`${mockStats.processingTime}s`}
          icon={<Clock className="w-5 h-5 text-purple-600" />}
          helpText="Time to validate all rules"
        />
      </div>

      {/* Validators Display (when toggled) */}
      {showValidators && (
        <div>
          <ClaritySection
            title="Expert Validators"
            description="The AI experts who reviewed your rules"
            icon={<Users className="w-5 h-5 text-purple-600" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{validatorCards}</div>
          </ClaritySection>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Validation Results with ClaritySection */}
        <div className="lg:col-span-2">
          <ClaritySection
            title="Expert Validation Results"
            description="Review the expert opinions on your quality rules"
            icon={<Shield className="w-5 h-5 text-purple-600" />}
            action={
              <div className="flex gap-2">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as any)}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
                >
                  <option value="all">All Results ({results.length})</option>
                  <option value="conflicts">Conflicts ({conflictingResults})</option>
                  <option value="review">Need Review ({resultsNeedingReview})</option>
                </select>
                <ClarityButton
                  variant="secondary"
                  size="sm"
                  icon={
                    showValidators ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />
                  }
                  onClick={() => setShowValidators(!showValidators)}
                >
                  {showValidators ? 'Hide' : 'Show'} Validators
                </ClarityButton>
              </div>
            }
          >
            <ClarityAlert
              type="info"
              title="Reading results"
              message="Green means strong agreement among experts. Red means conflicting opinions - these need your decision. Yellow means moderate agreement."
              showIcon
            />

            <div className="mt-4">
              <ClarityAccordion items={resultAccordionItems} allowMultiple showStatusIndicators />
            </div>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="flex items-center gap-4">
                {userValidated > 0 && (
                  <ClarityBadge variant="success" icon={<CheckCircle className="w-3 h-3" />}>
                    {userValidated} validated
                  </ClarityBadge>
                )}
                {conflictingResults > 0 && (
                  <ClarityBadge variant="error" icon={<AlertTriangle className="w-3 h-3" />}>
                    {conflictingResults} conflicts
                  </ClarityBadge>
                )}
              </div>

              <div className="flex gap-2">
                <ClarityButton
                  variant="ghost"
                  size="sm"
                  icon={<RotateCcw className="w-4 h-4" />}
                  onClick={() => setResults(mockResults)}
                >
                  Reset
                </ClarityButton>
                <ClarityButton
                  variant="secondary"
                  size="sm"
                  icon={<Download className="w-4 h-4" />}
                >
                  Export Report
                </ClarityButton>
              </div>
            </div>
          </ClaritySection>
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Validation Status with Progress */}
          <ClarityCard
            title="Validation Status"
            icon={<CheckCircle className="w-5 h-5 text-gray-600" />}
          >
            <ClarityProgress
              steps={[
                {
                  id: 'checked',
                  label: `${results.length} Rules Checked`,
                  status: 'complete' as const,
                },
                {
                  id: 'consensus',
                  label: `${strongConsensus} Strong Consensus`,
                  status: conflictingResults === 0 ? 'complete' : ('current' as const),
                },
                {
                  id: 'validated',
                  label: 'All Validated',
                  status: userValidated === results.length ? 'complete' : ('pending' as const),
                },
              ]}
              orientation="vertical"
              showDescriptions={false}
              compact
            />

            {conflictingResults === 0 && resultsNeedingReview === 0 ? (
              <ClarityAlert
                type="success"
                title="All validated!"
                message="All quality rules have been approved by experts and validated by you."
                showIcon
              />
            ) : (
              <ClarityAlert
                type="warning"
                title="Action needed!"
                message={
                  conflictingResults > 0
                    ? `${conflictingResults} rules have conflicting expert opinions.`
                    : `${resultsNeedingReview} rules need your review.`
                }
                showIcon
              />
            )}
          </ClarityCard>

          {/* Agreement Distribution */}
          <ClarityCard title="Agreement Levels" icon={<Users className="w-5 h-5 text-gray-600" />}>
            <div className="space-y-3">
              {['strong', 'moderate', 'weak', 'conflict'].map((agreement) => {
                const count = results.filter((r) => r.consensus.agreement === agreement).length;
                const percentage = Math.round((count / results.length) * 100);
                return (
                  <div key={agreement}>
                    <div className="flex items-center justify-between mb-1">
                      <ClarityBadge variant={getAgreementVariant(agreement)} size="sm">
                        {agreement} agreement
                      </ClarityBadge>
                      <span className="text-sm font-medium">{count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          agreement === 'strong'
                            ? 'bg-purple-600'
                            : agreement === 'moderate'
                              ? 'bg-purple-600'
                              : agreement === 'weak'
                                ? 'bg-gray-600'
                                : 'bg-purple-600'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </ClarityCard>

          {/* Quick Actions */}
          <ClarityCard
            title="Quick Actions"
            icon={<MessageSquare className="w-5 h-5 text-gray-600" />}
          >
            <div className="space-y-2">
              <ClarityButton
                variant="secondary"
                fullWidth
                size="sm"
                icon={<ThumbsUp className="w-4 h-4" />}
                disabled={strongConsensus === 0}
              >
                Approve All Strong Agreements
              </ClarityButton>
              <ClarityButton
                variant="secondary"
                fullWidth
                size="sm"
                icon={<MessageSquare className="w-4 h-4" />}
                disabled={conflictingResults === 0}
              >
                Review All Conflicts
              </ClarityButton>
              <ClarityButton
                variant="ghost"
                fullWidth
                size="sm"
                icon={<Users className="w-4 h-4" />}
                onClick={() => setShowValidators(!showValidators)}
              >
                View Validator Details
              </ClarityButton>
            </div>
          </ClarityCard>

          {/* Next Steps */}
          <ClarityCard
            title="What's Next?"
            icon={<ChevronRight className="w-5 h-5 text-purple-600" />}
            status="pending"
            highlight
          >
            <p className="text-sm text-gray-700 mb-4">
              We'll use these validated quality rules to build your complete quality management
              framework.
            </p>
            <ClarityButton
              variant="primary"
              fullWidth
              icon={<ChevronRight className="w-4 h-4" />}
              iconPosition="right"
              disabled={conflictingResults > 0}
              tooltip={conflictingResults > 0 ? 'Please resolve conflicts first' : undefined}
            >
              Build Quality Framework
            </ClarityButton>
          </ClarityCard>
        </div>
      </div>
    </div>
  );
};

export default ValidationScoringShowcaseCLARITY;
