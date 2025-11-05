import React, { useState } from 'react';

import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckSquare,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Eye,
  FileText,
  Filter,
  Lightbulb,
  Search,
  Shield,
  Star,
  Tag,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';

// Import clarity components
import {
  ClarityAccordion,
  ClarityAlert,
  ClarityBadge,
  ClarityButton,
  ClarityCard,
  ClarityEmptyState,
  ClarityMetric,
  ClarityProgress,
  ClarityProgressiveDisclosure,
  ClaritySection,
  ClarityTooltip,
} from '../../ui/clarity';

interface Requirement {
  id: string;
  type: 'accuracy' | 'completeness' | 'timeliness' | 'compliance' | 'process';
  category: string;
  text: string;
  source: string;
  pageNumber: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  confidence: number;
  validated: boolean;
  userModified?: boolean;
  relatedRequirements?: string[];
}

const mockRequirements: Requirement[] = [
  {
    id: 'req-1',
    type: 'accuracy',
    category: 'Data Quality',
    text: 'All medical diagnosis codes must be validated against the latest ICD-10 classification with 99.5% accuracy',
    source: 'Section 2.1',
    pageNumber: 4,
    priority: 'critical',
    confidence: 95,
    validated: true,
    relatedRequirements: ['req-3', 'req-5'],
  },
  {
    id: 'req-2',
    type: 'timeliness',
    category: 'Performance',
    text: 'Annotation tasks must be completed within 24 hours of assignment',
    source: 'Section 3.2',
    pageNumber: 8,
    priority: 'high',
    confidence: 92,
    validated: true,
  },
  {
    id: 'req-3',
    type: 'compliance',
    category: 'Regulatory',
    text: 'All patient data must be handled in compliance with HIPAA regulations and encrypted at rest',
    source: 'Section 4.1',
    pageNumber: 12,
    priority: 'critical',
    confidence: 98,
    validated: true,
    relatedRequirements: ['req-1'],
  },
  {
    id: 'req-4',
    type: 'completeness',
    category: 'Coverage',
    text: 'Every medical image must have at least 3 independent annotations before final review',
    source: 'Section 2.3',
    pageNumber: 6,
    priority: 'high',
    confidence: 88,
    validated: false,
  },
  {
    id: 'req-5',
    type: 'accuracy',
    category: 'Data Quality',
    text: 'Inter-annotator agreement must exceed 85% for all critical diagnoses',
    source: 'Section 2.2',
    pageNumber: 5,
    priority: 'high',
    confidence: 90,
    validated: true,
    relatedRequirements: ['req-1', 'req-4'],
  },
  {
    id: 'req-6',
    type: 'process',
    category: 'Workflow',
    text: 'Senior reviewers must validate all annotations marked as uncertain or conflicting',
    source: 'Section 5.1',
    pageNumber: 15,
    priority: 'medium',
    confidence: 85,
    validated: false,
  },
];

const requirementTypeConfig = {
  accuracy: {
    icon: Target,
    color: 'purple',
    label: 'Accuracy',
    description: 'How correct the work needs to be',
  },
  completeness: {
    icon: CheckSquare,
    color: 'green',
    label: 'Completeness',
    description: 'What needs to be included',
  },
  timeliness: {
    icon: Clock,
    color: 'purple',
    label: 'Timeliness',
    description: 'Time limits and deadlines',
  },
  compliance: {
    icon: Shield,
    color: 'purple',
    label: 'Compliance',
    description: 'Rules and regulations to follow',
  },
  process: {
    icon: Users,
    color: 'gray',
    label: 'Process',
    description: 'How work should be done',
  },
};

export const RequirementsExtractionShowcaseCLARITY: React.FC = () => {
  const [requirements] = useState<Requirement[]>(mockRequirements);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>([]);
  const [showOnlyUnvalidated, setShowOnlyUnvalidated] = useState(false);

  // Filter requirements
  const filteredRequirements = requirements.filter((req) => {
    if (selectedTypes.length > 0 && !selectedTypes.includes(req.type)) return false;
    if (selectedPriorities.length > 0 && !selectedPriorities.includes(req.priority)) return false;
    if (showOnlyUnvalidated && req.validated) return false;
    return true;
  });

  const toggleTypeFilter = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const togglePriorityFilter = (priority: string) => {
    setSelectedPriorities((prev) =>
      prev.includes(priority) ? prev.filter((p) => p !== priority) : [...prev, priority]
    );
  };

  // Calculate statistics
  const stats = {
    total: requirements.length,
    validated: requirements.filter((r) => r.validated).length,
    critical: requirements.filter((r) => r.priority === 'critical').length,
    avgConfidence: Math.round(
      requirements.reduce((sum, r) => sum + r.confidence, 0) / requirements.length
    ),
  };

  // Convert requirements to accordion items
  const requirementAccordionItems = filteredRequirements.map((req) => {
    const typeConfig = requirementTypeConfig[req.type];
    const TypeIcon = typeConfig.icon;

    return {
      id: req.id,
      title: req.text.substring(0, 80) + (req.text.length > 80 ? '...' : ''),
      icon: <TypeIcon className={`w-4 h-4 text-${typeConfig.color}-600`} />,
      status: req.validated ? 'complete' : ('incomplete' as const),
      badge: req.priority === 'critical' ? 'Critical' : undefined,
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Source:</span>
              <span className="ml-2 font-medium">
                {req.source} (Page {req.pageNumber})
              </span>
            </div>
            <div>
              <span className="text-gray-500">Category:</span>
              <span className="ml-2 font-medium">{req.category}</span>
            </div>
            <div>
              <span className="text-gray-500">Confidence:</span>
              <span className="ml-2 font-medium">{req.confidence}%</span>
            </div>
            <div>
              <span className="text-gray-500">Priority:</span>
              <ClarityBadge
                variant={
                  req.priority === 'critical'
                    ? 'error'
                    : req.priority === 'high'
                      ? 'warning'
                      : 'default'
                }
                size="sm"
              >
                {req.priority}
              </ClarityBadge>
            </div>
          </div>

          {req.relatedRequirements && req.relatedRequirements.length > 0 && (
            <div>
              <p className="text-sm text-gray-600 mb-2">Related requirements:</p>
              <div className="flex flex-wrap gap-2">
                {req.relatedRequirements.map((relId) => {
                  const relReq = requirements.find((r) => r.id === relId);
                  return relReq ? (
                    <ClarityBadge key={relId} variant="info" size="sm">
                      {relReq.type}
                    </ClarityBadge>
                  ) : null;
                })}
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <ClarityButton variant="secondary" size="sm" icon={<Eye className="w-4 h-4" />}>
              View in Document
            </ClarityButton>
            <ClarityButton variant="ghost" size="sm" icon={<Copy className="w-4 h-4" />}>
              Copy
            </ClarityButton>
          </div>
        </div>
      ),
    };
  });

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <ClarityCard
        title="We Found Your Quality Rules"
        description="Extracted all requirements and standards from your document"
        icon={<FileText className="w-6 h-6 text-purple-600" />}
        status="active"
        badge="In Progress"
        helpText="We identified specific requirements, categorized them by type, and scored our confidence in each one."
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <ClarityMetric
            label="Total Requirements"
            value={stats.total}
            icon={<FileText className="w-5 h-5 text-purple-600" />}
            emphasis
          />
          <ClarityMetric
            label="Validated"
            value={stats.validated}
            change={{ value: Math.round((stats.validated / stats.total) * 100) }}
            icon={<CheckSquare className="w-5 h-5 text-purple-600" />}
          />
          <ClarityMetric
            label="Critical Priority"
            value={stats.critical}
            icon={<AlertTriangle className="w-5 h-5 text-purple-600" />}
          />
          <ClarityMetric
            label="Avg Confidence"
            value={stats.avgConfidence}
            unit="%"
            icon={<TrendingUp className="w-5 h-5 text-purple-600" />}
          />
        </div>
      </ClarityCard>

      {/* Understanding Requirements */}
      <ClarityProgressiveDisclosure
        title="Understanding Different Types of Requirements"
        description="Learn what each requirement type means for your work"
        levels={[
          {
            id: 'basic',
            label: 'Quick Overview',
            icon: <Lightbulb className="w-4 h-4 text-purple-600" />,
            content: (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {Object.entries(requirementTypeConfig).map(([type, config]) => {
                  const Icon = config.icon;
                  return (
                    <div key={type} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <Icon className={`w-5 h-5 text-${config.color}-600 mt-0.5`} />
                      <div>
                        <h4 className="font-medium text-gray-900">{config.label}</h4>
                        <p className="text-sm text-gray-600">{config.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ),
          },
          {
            id: 'examples',
            label: 'See Examples',
            icon: <Search className="w-4 h-4 text-purple-600" />,
            content: (
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Common Requirement Patterns:</h4>
                <div className="space-y-3">
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm font-medium text-purple-900">Accuracy Requirement</p>
                    <p className="text-sm text-purple-700 mt-1">
                      "All diagnoses must be correct 95% of the time"
                    </p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm font-medium text-purple-900">Timeliness Requirement</p>
                    <p className="text-sm text-purple-700 mt-1">
                      "Tasks must be completed within 24 hours"
                    </p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm font-medium text-purple-900">Compliance Requirement</p>
                    <p className="text-sm text-purple-700 mt-1">
                      "Must follow HIPAA privacy regulations"
                    </p>
                  </div>
                </div>
              </div>
            ),
            requiredLevel: 'intermediate',
          },
        ]}
        defaultLevel={0}
        compact
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Requirements List */}
        <div className="lg:col-span-2">
          <ClaritySection
            title="Extracted Requirements"
            description={`${filteredRequirements.length} requirements shown`}
            icon={<Search className="w-5 h-5 text-purple-600" />}
            badge={
              filteredRequirements.length < requirements.length ? (
                <ClarityBadge variant="info" size="sm">
                  Filtered
                </ClarityBadge>
              ) : undefined
            }
            action={
              <ClarityButton variant="secondary" size="sm" icon={<Download className="w-4 h-4" />}>
                Export All
              </ClarityButton>
            }
          >
            {filteredRequirements.length === 0 ? (
              <ClarityEmptyState
                variant="no-results"
                title="No requirements match your filters"
                description="Try adjusting your filter settings"
                action={{
                  label: 'Clear Filters',
                  onClick: () => {
                    setSelectedTypes([]);
                    setSelectedPriorities([]);
                    setShowOnlyUnvalidated(false);
                  },
                }}
                compact
              />
            ) : (
              <ClarityAccordion
                items={requirementAccordionItems}
                allowMultiple
                showStatusIndicators
                defaultOpen={[requirementAccordionItems[0]?.id].filter(Boolean)}
              />
            )}

            {/* Summary Stats */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">
                    Showing {filteredRequirements.length} of {requirements.length} requirements
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {stats.validated} validated • {requirements.length - stats.validated} need
                    review
                  </p>
                </div>
                <ClarityButton
                  variant="primary"
                  icon={<ChevronRight className="w-4 h-4" />}
                  iconPosition="right"
                >
                  Continue to Analysis
                </ClarityButton>
              </div>
            </div>
          </ClaritySection>
        </div>

        {/* Filters Panel */}
        <div className="space-y-4">
          <ClarityCard
            title="Filter Requirements"
            icon={<Filter className="w-5 h-5 text-gray-600" />}
          >
            <div className="space-y-4">
              {/* Type Filters */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">By Type</h4>
                <div className="space-y-1">
                  {Object.entries(requirementTypeConfig).map(([type, config]) => {
                    const Icon = config.icon;
                    const count = requirements.filter((r) => r.type === type).length;
                    const isSelected = selectedTypes.includes(type);

                    return (
                      <button
                        key={type}
                        onClick={() => toggleTypeFilter(type)}
                        className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${
                          isSelected ? 'bg-purple-50 text-purple-700' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className={`w-4 h-4 text-${config.color}-600`} />
                          <span className="text-sm">{config.label}</span>
                        </div>
                        <ClarityBadge size="sm" variant={isSelected ? 'primary' : 'default'}>
                          {count}
                        </ClarityBadge>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Priority Filters */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">By Priority</h4>
                <div className="flex flex-wrap gap-2">
                  {['critical', 'high', 'medium', 'low'].map((priority) => {
                    const count = requirements.filter((r) => r.priority === priority).length;
                    const isSelected = selectedPriorities.includes(priority);

                    return (
                      <ClarityButton
                        key={priority}
                        variant={isSelected ? 'primary' : 'secondary'}
                        size="sm"
                        onClick={() => togglePriorityFilter(priority)}
                      >
                        {priority} ({count})
                      </ClarityButton>
                    );
                  })}
                </div>
              </div>

              {/* Other Filters */}
              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showOnlyUnvalidated}
                    onChange={(e) => setShowOnlyUnvalidated(e.target.checked)}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-700">Show only unvalidated</span>
                </label>
              </div>

              {/* Clear Filters */}
              {(selectedTypes.length > 0 ||
                selectedPriorities.length > 0 ||
                showOnlyUnvalidated) && (
                <ClarityButton
                  variant="ghost"
                  size="sm"
                  fullWidth
                  onClick={() => {
                    setSelectedTypes([]);
                    setSelectedPriorities([]);
                    setShowOnlyUnvalidated(false);
                  }}
                >
                  Clear All Filters
                </ClarityButton>
              )}
            </div>
          </ClarityCard>

          {/* Quick Actions */}
          <ClarityCard
            title="Quick Actions"
            icon={<Lightbulb className="w-5 h-5 text-purple-600" />}
          >
            <div className="space-y-2">
              <ClarityTooltip content="Mark all requirements as validated after review">
                <ClarityButton variant="secondary" size="sm" fullWidth>
                  Validate All
                </ClarityButton>
              </ClarityTooltip>
              <ClarityTooltip content="Group similar requirements together">
                <ClarityButton variant="secondary" size="sm" fullWidth>
                  Find Duplicates
                </ClarityButton>
              </ClarityTooltip>
              <ClarityTooltip content="Export requirements to Excel">
                <ClarityButton
                  variant="secondary"
                  size="sm"
                  fullWidth
                  icon={<Download className="w-4 h-4" />}
                >
                  Export to Excel
                </ClarityButton>
              </ClarityTooltip>
            </div>
          </ClarityCard>
        </div>
      </div>
    </div>
  );
};

export default RequirementsExtractionShowcaseCLARITY;
