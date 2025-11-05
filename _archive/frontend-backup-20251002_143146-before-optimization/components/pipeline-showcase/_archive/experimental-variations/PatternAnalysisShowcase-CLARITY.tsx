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
  Filter,
  HelpCircle,
  Info,
  Lightbulb,
  Link2,
  Plus,
  Repeat,
  RotateCcw,
  Search,
  Settings,
  Target,
  Trash2,
  TrendingUp,
  Zap,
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

interface QualityPattern {
  id: string;
  name: string;
  description: string;
  type: 'accuracy' | 'consistency' | 'completeness' | 'efficiency' | 'common_issue';
  frequency: number; // How often this pattern appears
  confidence: 'high' | 'medium' | 'low';
  impact: 'critical' | 'important' | 'moderate' | 'low';
  examples: string[]; // Where this pattern was found
  recommendations: string[];
  relatedRequirements: string[]; // IDs of requirements this pattern relates to
  isUserValidated?: boolean;
  hasIssues?: boolean;
  isExpanded?: boolean;
}

interface PatternStats {
  totalPatterns: number;
  criticalPatterns: number;
  commonPatterns: number;
  processingTime: number;
  confidenceScore: number;
}

const mockStats: PatternStats = {
  totalPatterns: 12,
  criticalPatterns: 4,
  commonPatterns: 8,
  processingTime: 52,
  confidenceScore: 88,
};

const mockPatterns: QualityPattern[] = [
  {
    id: '1',
    name: 'High Accuracy Standards Everywhere',
    description:
      'Your quality rules consistently demand very high accuracy (95%+) across all annotation types',
    type: 'accuracy',
    frequency: 8,
    confidence: 'high',
    impact: 'critical',
    examples: [
      'Medical terminology: 98% accuracy required',
      'General annotations: 95% accuracy minimum',
      'Date formatting: Must be 100% consistent',
    ],
    recommendations: [
      'Create accuracy checking tools for your team',
      'Set up automated validation for common errors',
      'Provide accuracy training materials',
    ],
    relatedRequirements: ['1', '1.1', '1.2'],
    isExpanded: true,
  },
  {
    id: '2',
    name: 'Tight Deadline Pattern',
    description:
      'Most tasks have very short deadlines (24 hours or less), suggesting time pressure is a key concern',
    type: 'efficiency',
    frequency: 6,
    confidence: 'high',
    impact: 'critical',
    examples: [
      'Patient records: Complete within 24 hours',
      'Weekly reviews: Must be done every Friday',
      'Quality checks: Daily completion required',
    ],
    recommendations: [
      'Build time tracking into your workflow',
      'Create deadline reminder systems',
      'Prioritize tasks by urgency automatically',
    ],
    relatedRequirements: ['2', '3'],
    isExpanded: false,
  },
  {
    id: '3',
    name: 'Format Consistency Rules',
    description: 'Strong emphasis on consistent formatting, especially for dates and medical terms',
    type: 'consistency',
    frequency: 5,
    confidence: 'medium',
    impact: 'important',
    examples: [
      'Date format: Always MM/DD/YYYY',
      'Medical terms: Standardized spelling required',
      'Report structure: Follow template exactly',
    ],
    recommendations: [
      'Use format validation tools',
      'Create style guide templates',
      'Add auto-formatting where possible',
    ],
    relatedRequirements: ['1.2'],
    isExpanded: false,
  },
  {
    id: '4',
    name: 'Missing Section Information',
    description: 'Several sections appear to have incomplete quality requirements',
    type: 'completeness',
    frequency: 3,
    confidence: 'low',
    impact: 'moderate',
    examples: [
      'Section 4: Vague quality standards',
      'Appendix: Missing review criteria',
      'Process steps: Unclear completion rules',
    ],
    recommendations: [
      'Review and clarify incomplete sections',
      'Add specific quality criteria',
      'Define clear completion standards',
    ],
    relatedRequirements: ['4'],
    hasIssues: true,
    isExpanded: false,
  },
  {
    id: '5',
    name: 'Manual Review Dependency',
    description: 'Many quality checks require manual human review instead of automated validation',
    type: 'efficiency',
    frequency: 7,
    confidence: 'medium',
    impact: 'important',
    examples: [
      'Quality metrics: Manual weekly review',
      'Accuracy checks: Human verification needed',
      'Completeness: Manual inspection required',
    ],
    recommendations: [
      'Identify opportunities for automation',
      'Create automated pre-checks',
      'Build quality dashboards for easier review',
    ],
    relatedRequirements: ['3'],
    isExpanded: false,
  },
];

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'accuracy':
      return <Target className="w-4 h-4" />;
    case 'consistency':
      return <Repeat className="w-4 h-4" />;
    case 'completeness':
      return <CheckCircle className="w-4 h-4" />;
    case 'efficiency':
      return <Zap className="w-4 h-4" />;
    case 'common_issue':
      return <AlertTriangle className="w-4 h-4" />;
    default:
      return <TrendingUp className="w-4 h-4" />;
  }
};

const getTypeVariant = (
  type: string
): 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' => {
  switch (type) {
    case 'accuracy':
      return 'primary';
    case 'consistency':
      return 'info';
    case 'completeness':
      return 'success';
    case 'efficiency':
      return 'warning';
    case 'common_issue':
      return 'error';
    default:
      return 'secondary';
  }
};

const getImpactVariant = (
  impact: string
): 'primary' | 'secondary' | 'success' | 'warning' | 'error' => {
  switch (impact) {
    case 'critical':
      return 'error';
    case 'important':
      return 'warning';
    case 'moderate':
      return 'secondary';
    case 'low':
      return 'primary';
    default:
      return 'secondary';
  }
};

const getConfidenceLabel = (confidence: 'high' | 'medium' | 'low') => {
  switch (confidence) {
    case 'high':
      return 'Very sure';
    case 'medium':
      return 'Pretty sure';
    case 'low':
      return 'Please check';
  }
};

export const PatternAnalysisShowcaseCLARITY: React.FC = () => {
  const [patterns, setPatterns] = useState<QualityPattern[]>(mockPatterns);
  const [editingPattern, setEditingPattern] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'issues'>('all');
  const [showDetails, setShowDetails] = useState(false);

  const validatePattern = (patternId: string) => {
    setPatterns((prev) =>
      prev.map((pattern) =>
        pattern.id === patternId
          ? { ...pattern, isUserValidated: !pattern.isUserValidated }
          : pattern
      )
    );
  };

  const updatePattern = (patternId: string, field: string, value: string) => {
    setPatterns((prev) =>
      prev.map((pattern) =>
        pattern.id === patternId ? { ...pattern, [field]: value, isUserValidated: true } : pattern
      )
    );
    setEditingPattern(null);
  };

  const removePattern = (patternId: string) => {
    setPatterns((prev) => prev.filter((pattern) => pattern.id !== patternId));
  };

  const addPattern = () => {
    const newPattern: QualityPattern = {
      id: `new-${Date.now()}`,
      name: 'New Pattern',
      description: 'Describe the pattern you noticed',
      type: 'consistency',
      frequency: 1,
      confidence: 'low',
      impact: 'moderate',
      examples: ['Add examples here'],
      recommendations: ['Add recommendations here'],
      relatedRequirements: [],
      isUserValidated: true,
    };
    setPatterns((prev) => [...prev, newPattern]);
    setEditingPattern(newPattern.id);
  };

  const filteredPatterns = patterns.filter((pattern) => {
    if (filter === 'critical') return pattern.impact === 'critical';
    if (filter === 'issues') return pattern.hasIssues || pattern.confidence === 'low';
    return true;
  });

  const patternsWithIssues = patterns.filter((p) => p.hasIssues || p.confidence === 'low').length;
  const validatedPatterns = patterns.filter((p) => p.isUserValidated).length;
  const criticalPatterns = patterns.filter((p) => p.impact === 'critical').length;

  // Convert patterns to accordion items
  const patternAccordionItems = filteredPatterns.map((pattern) => ({
    id: pattern.id,
    title: pattern.name,
    icon: getTypeIcon(pattern.type),
    status: pattern.isUserValidated
      ? 'complete'
      : pattern.hasIssues || pattern.confidence === 'low'
        ? 'incomplete'
        : ('pending' as const),
    badge: (
      <div className="flex gap-2">
        <ClarityBadge variant={getImpactVariant(pattern.impact)} size="sm">
          {pattern.impact}
        </ClarityBadge>
        <ClarityBadge
          variant={
            pattern.confidence === 'high'
              ? 'success'
              : pattern.confidence === 'medium'
                ? 'warning'
                : 'error'
          }
          size="sm"
        >
          {getConfidenceLabel(pattern.confidence)}
        </ClarityBadge>
      </div>
    ),
    content: (
      <div className="space-y-4">
        <p className="text-gray-700">{pattern.description}</p>

        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span className="flex items-center gap-1">
            <Repeat className="w-3 h-3" />
            Found {pattern.frequency} times
          </span>
          <span>•</span>
          <ClarityBadge
            variant={getTypeVariant(pattern.type)}
            size="sm"
            icon={getTypeIcon(pattern.type)}
          >
            {pattern.type} pattern
          </ClarityBadge>
          {pattern.isUserValidated && (
            <>
              <span>•</span>
              <ClarityBadge variant="success" size="sm" icon={<CheckCircle className="w-3 h-3" />}>
                Validated
              </ClarityBadge>
            </>
          )}
        </div>

        {(pattern.hasIssues || pattern.confidence === 'low') && (
          <ClarityAlert
            type="warning"
            title="Needs attention"
            message={
              pattern.confidence === 'low'
                ? "We're not completely sure about this pattern. Please verify if it's accurate."
                : 'This pattern indicates a potential issue that should be addressed.'
            }
            showIcon
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Examples */}
          <div>
            <h5 className="text-sm font-medium text-gray-900 mb-2">Examples we found:</h5>
            <div className="space-y-2">
              {pattern.examples.map((example, idx) => (
                <div key={idx} className="text-sm text-gray-600 pl-3 border-l-2 border-gray-200">
                  "{example}"
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div>
            <h5 className="text-sm font-medium text-gray-900 mb-2">Our recommendations:</h5>
            <div className="space-y-2">
              {pattern.recommendations.map((recommendation, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                  <Lightbulb className="w-3 h-3 text-purple-600 mt-0.5 flex-shrink-0" />
                  <span>{recommendation}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related Requirements */}
        {pattern.relatedRequirements.length > 0 && (
          <ClarityAlert
            type="info"
            title={`Related to ${pattern.relatedRequirements.length} quality rule${pattern.relatedRequirements.length > 1 ? 's' : ''}`}
            showIcon={false}
          />
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <ClarityButton
            variant="secondary"
            size="sm"
            icon={<CheckCircle className="w-4 h-4" />}
            onClick={() => validatePattern(pattern.id)}
          >
            {pattern.isUserValidated ? 'Validated' : 'Validate'}
          </ClarityButton>
          <ClarityButton
            variant="ghost"
            size="sm"
            icon={<Edit2 className="w-4 h-4" />}
            onClick={() => setEditingPattern(pattern.id)}
          >
            Edit
          </ClarityButton>
          <ClarityButton
            variant="ghost"
            size="sm"
            icon={<Trash2 className="w-4 h-4" />}
            onClick={() => removePattern(pattern.id)}
          >
            Remove
          </ClarityButton>
        </div>
      </div>
    ),
  }));

  return (
    <div className="space-y-6">
      {/* Hero Section with ClarityCard */}
      <ClarityCard
        title="We Found Quality Patterns"
        description={`Discovered ${mockStats.totalPatterns} key patterns in ${mockStats.processingTime} seconds`}
        icon={<TrendingUp className="w-6 h-6 text-purple-600" />}
        status="complete"
        badge={`${criticalPatterns} Critical`}
        helpText={`We analyzed your quality rules to find common themes and potential issues. ${patternsWithIssues > 0 ? `${patternsWithIssues} patterns need your review.` : 'All patterns look good!'}`}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-purple-600" />
            <span>Patterns identified and analyzed</span>
            {patternsWithIssues > 0 && (
              <>
                <span>•</span>
                <AlertCircle className="w-4 h-4 text-purple-500" />
                <span>{patternsWithIssues} patterns need your review</span>
              </>
            )}
          </div>

          {/* Progressive Disclosure for Understanding */}
          <ClarityProgressiveDisclosure
            title="Understanding Quality Patterns"
            description="Learn more about pattern analysis"
            levels={[
              {
                id: 'basic',
                label: 'Simple Explanation',
                icon: <Info className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>
                      We look for common themes in your quality rules to understand what matters
                      most.
                    </p>
                    <p>This helps us build better tools and catch potential problems early.</p>
                  </div>
                ),
              },
              {
                id: 'detailed',
                label: 'Pattern Types',
                icon: <TrendingUp className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>We identify different types of patterns:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>
                        <strong>Accuracy patterns:</strong> How precise your work needs to be
                      </li>
                      <li>
                        <strong>Consistency patterns:</strong> Formatting and standardization rules
                      </li>
                      <li>
                        <strong>Completeness patterns:</strong> What information must be included
                      </li>
                      <li>
                        <strong>Efficiency patterns:</strong> Time constraints and deadlines
                      </li>
                      <li>
                        <strong>Common issues:</strong> Recurring problems to avoid
                      </li>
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
          label="Patterns Found"
          value={mockStats.totalPatterns}
          icon={<TrendingUp className="w-5 h-5 text-purple-600" />}
          helpText="Total quality patterns discovered"
        />
        <ClarityMetric
          label="Critical Issues"
          value={criticalPatterns}
          icon={<AlertTriangle className="w-5 h-5 text-purple-600" />}
          helpText="Patterns requiring immediate attention"
          emphasis
        />
        <ClarityMetric
          label="Common Themes"
          value={mockStats.commonPatterns}
          icon={<Repeat className="w-5 h-5 text-purple-600" />}
          helpText="Recurring patterns across rules"
        />
        <ClarityMetric
          label="Confidence"
          value={`${mockStats.confidenceScore}%`}
          icon={<CheckCircle className="w-5 h-5 text-purple-600" />}
          helpText="Analysis confidence score"
        />
        <ClarityMetric
          label="Analysis Time"
          value={`${mockStats.processingTime}s`}
          icon={<Clock className="w-5 h-5 text-purple-600" />}
          helpText="Time to analyze patterns"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patterns List with ClaritySection */}
        <div className="lg:col-span-2">
          <ClaritySection
            title="Quality Patterns We Discovered"
            description="Review and validate the patterns we found"
            icon={<TrendingUp className="w-5 h-5 text-purple-600" />}
            action={
              <div className="flex gap-2">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as any)}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
                >
                  <option value="all">All Patterns ({patterns.length})</option>
                  <option value="critical">Critical Only ({criticalPatterns})</option>
                  <option value="issues">Need Review ({patternsWithIssues})</option>
                </select>
                <ClarityButton
                  variant="primary"
                  size="sm"
                  icon={<Plus className="w-4 h-4" />}
                  onClick={addPattern}
                >
                  Add Pattern
                </ClarityButton>
              </div>
            }
          >
            <ClarityAlert
              type="info"
              title="Understanding patterns"
              message="Red patterns are critical issues that need fixing. Orange patterns are opportunities for improvement. Green patterns are things you're doing well."
              showIcon
            />

            <div className="mt-4">
              <ClarityAccordion items={patternAccordionItems} allowMultiple showStatusIndicators />
            </div>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="flex items-center gap-4">
                {validatedPatterns > 0 && (
                  <ClarityBadge variant="success" icon={<CheckCircle className="w-3 h-3" />}>
                    {validatedPatterns} validated
                  </ClarityBadge>
                )}
                {patternsWithIssues > 0 && (
                  <ClarityBadge variant="warning" icon={<AlertCircle className="w-3 h-3" />}>
                    {patternsWithIssues} need review
                  </ClarityBadge>
                )}
              </div>

              <div className="flex gap-2">
                <ClarityButton
                  variant="ghost"
                  size="sm"
                  icon={<RotateCcw className="w-4 h-4" />}
                  onClick={() => setPatterns(mockPatterns)}
                >
                  Reset
                </ClarityButton>
                <ClarityButton
                  variant="secondary"
                  size="sm"
                  icon={<Download className="w-4 h-4" />}
                >
                  Export Analysis
                </ClarityButton>
              </div>
            </div>
          </ClaritySection>
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Pattern Distribution */}
          <ClarityCard
            title="Pattern Distribution"
            icon={<TrendingUp className="w-5 h-5 text-gray-600" />}
          >
            <div className="space-y-3">
              {['accuracy', 'efficiency', 'consistency', 'completeness', 'common_issue'].map(
                (type) => {
                  const count = patterns.filter((p) => p.type === type).length;
                  const percentage = Math.round((count / patterns.length) * 100);
                  return (
                    <div key={type}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <ClarityBadge
                            variant={getTypeVariant(type)}
                            size="sm"
                            icon={getTypeIcon(type)}
                          >
                            {type.replace('_', ' ')}
                          </ClarityBadge>
                        </div>
                        <span className="text-sm font-medium">{count}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div
                          className="bg-purple-600 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </ClarityCard>

          {/* Analysis Summary with Progress */}
          <ClarityCard
            title="Analysis Summary"
            icon={<CheckCircle className="w-5 h-5 text-gray-600" />}
          >
            <ClarityProgress
              steps={[
                {
                  id: 'found',
                  label: `${patterns.length} Patterns Found`,
                  status: 'complete' as const,
                },
                {
                  id: 'analyzed',
                  label: `${patterns.length - patternsWithIssues} Analyzed`,
                  status: patternsWithIssues > 0 ? 'current' : ('complete' as const),
                },
                {
                  id: 'validated',
                  label: 'All Validated',
                  status: validatedPatterns === patterns.length ? 'complete' : ('pending' as const),
                },
              ]}
              orientation="vertical"
              showDescriptions={false}
              compact
            />

            {patternsWithIssues === 0 && criticalPatterns === 0 ? (
              <ClarityAlert
                type="success"
                title="Great patterns!"
                message="Your quality system shows good patterns and structure."
                showIcon
              />
            ) : (
              <ClarityAlert
                type="warning"
                title="Action needed!"
                message={
                  criticalPatterns > 0
                    ? `${criticalPatterns} critical patterns need immediate attention.`
                    : `${patternsWithIssues} patterns need your review.`
                }
                showIcon
              />
            )}
          </ClarityCard>

          {/* Quick Actions */}
          <ClarityCard title="Quick Actions" icon={<Settings className="w-5 h-5 text-gray-600" />}>
            <div className="space-y-2">
              <ClarityButton
                variant="secondary"
                fullWidth
                size="sm"
                icon={showDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                onClick={() => setShowDetails(!showDetails)}
              >
                {showDetails ? 'Hide' : 'Show'} Pattern Details
              </ClarityButton>
              <ClarityButton
                variant="secondary"
                fullWidth
                size="sm"
                icon={<Search className="w-4 h-4" />}
              >
                Search Patterns
              </ClarityButton>
              <ClarityButton
                variant="ghost"
                fullWidth
                size="sm"
                icon={<Filter className="w-4 h-4" />}
              >
                Filter by Type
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
              We'll use these patterns to validate your quality requirements and make sure
              everything works together perfectly.
            </p>
            <ClarityButton
              variant="primary"
              fullWidth
              icon={<ChevronRight className="w-4 h-4" />}
              iconPosition="right"
              disabled={patternsWithIssues > 0}
              tooltip={
                patternsWithIssues > 0 ? 'Please review patterns with issues first' : undefined
              }
            >
              Validate Requirements
            </ClarityButton>
          </ClarityCard>
        </div>
      </div>
    </div>
  );
};

export default PatternAnalysisShowcaseCLARITY;
