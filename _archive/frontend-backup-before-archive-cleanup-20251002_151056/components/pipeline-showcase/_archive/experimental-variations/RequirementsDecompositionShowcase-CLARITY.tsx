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
  GitBranch,
  HelpCircle,
  Info,
  Lightbulb,
  Link2,
  MessageSquare,
  Move,
  Play,
  Plus,
  RotateCcw,
  Target,
  Trash2,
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

interface RequirementNode {
  id: string;
  title: string;
  description: string;
  type: 'main' | 'sub' | 'detail';
  level: number;
  parentId?: string;
  children?: string[];
  status: 'complete' | 'needs_attention' | 'missing';
  confidence: 'very_sure' | 'pretty_sure' | 'please_check';
  whoNeeds: string;
  howToCheck: string;
  source: string;
  priority: 'high' | 'medium' | 'low';
}

interface HierarchyView {
  showSubrequirements: boolean;
  showDetails: boolean;
  groupBy: 'priority' | 'who' | 'complexity';
}

const getStatusVariant = (status: string): 'success' | 'warning' | 'error' => {
  switch (status) {
    case 'complete':
      return 'success';
    case 'needs_attention':
      return 'warning';
    case 'missing':
      return 'error';
    default:
      return 'warning';
  }
};

const getStatusLabel = (status: 'complete' | 'needs_attention' | 'missing') => {
  switch (status) {
    case 'complete':
      return 'Looks good';
    case 'needs_attention':
      return 'Needs work';
    case 'missing':
      return 'Missing';
  }
};

const getConfidenceLabel = (confidence: 'very_sure' | 'pretty_sure' | 'please_check') => {
  switch (confidence) {
    case 'very_sure':
      return 'Very sure';
    case 'pretty_sure':
      return 'Pretty sure';
    case 'please_check':
      return 'Please check';
  }
};

const getConfidenceVariant = (confidence: string): 'success' | 'warning' | 'error' => {
  switch (confidence) {
    case 'very_sure':
      return 'success';
    case 'pretty_sure':
      return 'warning';
    case 'please_check':
      return 'error';
    default:
      return 'warning';
  }
};

const getPriorityVariant = (
  priority: 'high' | 'medium' | 'low'
): 'error' | 'warning' | 'success' => {
  switch (priority) {
    case 'high':
      return 'error';
    case 'medium':
      return 'warning';
    case 'low':
      return 'success';
  }
};

const getPriorityLabel = (priority: 'high' | 'medium' | 'low') => {
  switch (priority) {
    case 'high':
      return 'Must Do';
    case 'medium':
      return 'Should Do';
    case 'low':
      return 'Nice to Do';
  }
};

const getTypeIcon = (level: number) => {
  if (level === 1) return <GitBranch className="w-4 h-4" />;
  if (level === 2) return <Link2 className="w-4 h-4" />;
  return <Target className="w-4 h-4" />;
};

const RequirementsDecompositionShowcaseCLARITY: React.FC = () => {
  const [expandedNode, setExpandedNode] = useState<string | null>('req1');
  const [editingNode, setEditingNode] = useState<string | null>(null);
  const [hierarchyView, setHierarchyView] = useState<HierarchyView>({
    showSubrequirements: true,
    showDetails: false,
    groupBy: 'priority',
  });

  const [requirements, setRequirements] = useState<RequirementNode[]>([
    {
      id: 'req1',
      title: 'Document Must Be Complete',
      description: 'Every section needs to be filled out properly',
      type: 'main',
      level: 1,
      children: ['req1a', 'req1b'],
      status: 'complete',
      confidence: 'very_sure',
      whoNeeds: 'Quality reviewer',
      howToCheck: 'Go through each section, check no blanks',
      source: 'Page 3, Section 1.2',
      priority: 'high',
    },
    {
      id: 'req1a',
      title: 'All Headers Filled In',
      description: 'No empty title or heading sections',
      type: 'sub',
      level: 2,
      parentId: 'req1',
      children: ['req1a1'],
      status: 'complete',
      confidence: 'very_sure',
      whoNeeds: 'Writer',
      howToCheck: 'Scan for empty headers',
      source: 'Page 3, bullet point 1',
      priority: 'high',
    },
    {
      id: 'req1a1',
      title: 'Headers Use Clear Language',
      description: 'No jargon or confusing terms in section titles',
      type: 'detail',
      level: 3,
      parentId: 'req1a',
      status: 'needs_attention',
      confidence: 'pretty_sure',
      whoNeeds: 'Editor',
      howToCheck: 'Read each header, ask "would anyone understand this?"',
      source: 'Inferred from writing style guide',
      priority: 'medium',
    },
    {
      id: 'req1b',
      title: 'Examples Are Included',
      description: 'Every rule has at least one real example',
      type: 'sub',
      level: 2,
      parentId: 'req1',
      status: 'missing',
      confidence: 'please_check',
      whoNeeds: 'Subject expert',
      howToCheck: 'Count examples per rule, should be 1+',
      source: 'Page 8, quality checklist',
      priority: 'high',
    },
    {
      id: 'req2',
      title: 'Writing Must Be Clear',
      description: 'Anyone should understand it on first read',
      type: 'main',
      level: 1,
      children: ['req2a', 'req2b'],
      status: 'needs_attention',
      confidence: 'pretty_sure',
      whoNeeds: 'Plain language reviewer',
      howToCheck: 'Read aloud, check if it flows naturally',
      source: 'Page 15, Communication Standards',
      priority: 'high',
    },
    {
      id: 'req2a',
      title: 'Short Sentences',
      description: 'Most sentences under 20 words',
      type: 'sub',
      level: 2,
      parentId: 'req2',
      status: 'complete',
      confidence: 'very_sure',
      whoNeeds: 'Editor',
      howToCheck: 'Count words in sentences',
      source: 'Page 15, writing guidelines',
      priority: 'medium',
    },
    {
      id: 'req2b',
      title: 'No Technical Jargon',
      description: 'Explain technical terms in simple words',
      type: 'sub',
      level: 2,
      parentId: 'req2',
      status: 'needs_attention',
      confidence: 'very_sure',
      whoNeeds: 'Subject expert + Plain language reviewer',
      howToCheck: 'Highlight technical terms, check if explained',
      source: 'Page 16, accessibility requirements',
      priority: 'high',
    },
  ]);

  const filterRequirements = () => {
    let filtered = [...requirements];

    if (!hierarchyView.showSubrequirements) {
      filtered = filtered.filter((req) => req.level === 1);
    }

    if (!hierarchyView.showDetails) {
      filtered = filtered.filter((req) => req.level <= 2);
    }

    // Sort by groupBy preference
    if (hierarchyView.groupBy === 'priority') {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      filtered.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    } else if (hierarchyView.groupBy === 'who') {
      filtered.sort((a, b) => a.whoNeeds.localeCompare(b.whoNeeds));
    }

    return filtered;
  };

  const totalCount = requirements.length;
  const completeCount = requirements.filter((req) => req.status === 'complete').length;
  const needsAttentionCount = requirements.filter((req) => req.status === 'needs_attention').length;
  const missingCount = requirements.filter((req) => req.status === 'missing').length;

  // Convert requirements to accordion items
  const requirementAccordionItems = filterRequirements().map((req) => ({
    id: req.id,
    title: req.title,
    icon: getTypeIcon(req.level),
    status:
      req.status === 'complete'
        ? 'complete'
        : req.status === 'missing'
          ? 'incomplete'
          : ('pending' as const),
    badge: (
      <div className="flex gap-2">
        <ClarityBadge variant={getPriorityVariant(req.priority)} size="sm">
          {getPriorityLabel(req.priority)}
        </ClarityBadge>
        <ClarityBadge variant={getStatusVariant(req.status)} size="sm">
          {getStatusLabel(req.status)}
        </ClarityBadge>
      </div>
    ),
    indentLevel: req.level - 1,
    content: (
      <div className="space-y-4">
        <p className="text-gray-700">{req.description}</p>

        {/* How to Check */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h5 className="text-sm font-medium text-gray-700 mb-1">How to Check:</h5>
          <p className="text-sm text-gray-600">{req.howToCheck}</p>
        </div>

        {/* Who and Confidence */}
        <div className="grid grid-cols-2 gap-4">
          <ClarityAlert type="info" title="Who Does This" message={req.whoNeeds} showIcon={false} />
          <ClarityAlert
            type={
              req.confidence === 'very_sure'
                ? 'success'
                : req.confidence === 'pretty_sure'
                  ? 'warning'
                  : 'error'
            }
            title="Confidence"
            message={getConfidenceLabel(req.confidence)}
            showIcon={false}
          />
        </div>

        {/* Source */}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Info className="h-3 w-3" />
          <span>Found in: {req.source}</span>
        </div>

        {/* Sub-requirements */}
        {req.children && req.children.length > 0 && (
          <div className="bg-purple-50 rounded-lg p-4">
            <h5 className="text-sm font-medium text-purple-700 mb-2">Sub-steps:</h5>
            <div className="space-y-1">
              {req.children.map((childId) => {
                const child = requirements.find((r) => r.id === childId);
                return child ? (
                  <div key={childId} className="flex items-center gap-2 text-sm">
                    <ClarityBadge
                      variant={getStatusVariant(child.status)}
                      size="sm"
                      icon={getTypeIcon(child.level)}
                    >
                      {child.title}
                    </ClarityBadge>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <ClarityButton variant="secondary" size="sm" icon={<CheckCircle className="h-4 w-4" />}>
            Mark Complete
          </ClarityButton>
          <ClarityButton variant="ghost" size="sm" icon={<Link2 className="h-4 w-4" />}>
            Add Sub-step
          </ClarityButton>
          <ClarityButton
            variant="ghost"
            size="sm"
            icon={<Edit2 className="h-4 w-4" />}
            onClick={() => setEditingNode(req.id)}
          >
            Edit
          </ClarityButton>
        </div>
      </div>
    ),
  }));

  return (
    <div className="space-y-6">
      {/* Hero Section with ClarityCard */}
      <ClarityCard
        title="We Broke Down Your Requirements"
        description="Turned big rules into small, doable steps"
        icon={<GitBranch className="w-6 h-6 text-purple-600" />}
        status="complete"
        badge={`${totalCount} Steps`}
        helpText="Big requirements can feel overwhelming. We've broken them down into small, specific steps that anyone can understand and complete."
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-purple-600" />
            <span>Requirements decomposed into actionable steps</span>
          </div>

          {/* Progressive Disclosure for Understanding */}
          <ClarityProgressiveDisclosure
            title="How Decomposition Helps"
            description="Learn why breaking down requirements matters"
            levels={[
              {
                id: 'basic',
                label: 'Simple Explanation',
                icon: <Info className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>Big tasks are hard to complete. Small tasks are easy.</p>
                    <p>
                      We break each requirement into steps so everyone knows exactly what to do.
                    </p>
                  </div>
                ),
              },
              {
                id: 'detailed',
                label: 'Decomposition Structure',
                icon: <GitBranch className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>We organize requirements in three levels:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>
                        <strong>Main Requirements:</strong> The big goals to achieve
                      </li>
                      <li>
                        <strong>Sub-requirements:</strong> Major steps to reach the goal
                      </li>
                      <li>
                        <strong>Details:</strong> Specific actions to complete each step
                      </li>
                    </ul>
                    <p className="mt-3">Each step shows:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Who needs to do it</li>
                      <li>How to check if it's done right</li>
                      <li>Where the requirement came from</li>
                      <li>How important it is</li>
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
      <div className="grid grid-cols-4 gap-4">
        <ClarityMetric
          label="Total Steps"
          value={totalCount}
          icon={<GitBranch className="w-5 h-5 text-purple-600" />}
          helpText="All requirement steps created"
          emphasis
        />
        <ClarityMetric
          label="Complete"
          value={completeCount}
          icon={<CheckCircle className="w-5 h-5 text-purple-600" />}
          helpText="Steps ready to go"
        />
        <ClarityMetric
          label="Need Work"
          value={needsAttentionCount}
          icon={<AlertCircle className="w-5 h-5 text-purple-600" />}
          helpText="Steps that need attention"
          emphasis={needsAttentionCount > 0}
        />
        <ClarityMetric
          label="Missing"
          value={missingCount}
          icon={<AlertTriangle className="w-5 h-5 text-purple-600" />}
          helpText="Steps not yet defined"
          emphasis={missingCount > 0}
        />
      </div>

      {/* View Controls */}
      <ClarityCard>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">View Options:</span>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={hierarchyView.showSubrequirements}
                  onChange={(e) =>
                    setHierarchyView((prev) => ({ ...prev, showSubrequirements: e.target.checked }))
                  }
                  className="rounded"
                />
                Show sub-steps
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={hierarchyView.showDetails}
                  onChange={(e) =>
                    setHierarchyView((prev) => ({ ...prev, showDetails: e.target.checked }))
                  }
                  className="rounded"
                />
                Show details
              </label>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Group by:</span>
            <select
              value={hierarchyView.groupBy}
              onChange={(e) =>
                setHierarchyView((prev) => ({ ...prev, groupBy: e.target.value as any }))
              }
              className="text-sm border border-gray-300 rounded px-2 py-1"
            >
              <option value="priority">Priority</option>
              <option value="who">Who Does It</option>
              <option value="complexity">Complexity</option>
            </select>
          </div>
        </div>
      </ClarityCard>

      {/* Requirements Tree with ClaritySection */}
      <ClaritySection
        title="Requirements Breakdown"
        description="Each requirement broken into clear, actionable steps"
        icon={<GitBranch className="w-5 w-5 text-purple-600" />}
        action={
          <div className="flex gap-2">
            <ClarityButton variant="secondary" size="sm" icon={<Eye className="h-4 w-4" />}>
              Expand All
            </ClarityButton>
            <ClarityButton variant="primary" size="sm" icon={<Plus className="h-4 w-4" />}>
              Add Step
            </ClarityButton>
          </div>
        }
      >
        <ClarityAlert
          type="info"
          title="How to use this breakdown"
          message="Click each requirement to see details. Red badges need immediate attention. Yellow need work. Green are ready to go."
          showIcon
        />

        <div className="mt-4">
          <ClarityAccordion items={requirementAccordionItems} allowMultiple showStatusIndicators />
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <ClarityButton
            variant="ghost"
            icon={<RotateCcw className="h-4 w-4" />}
            onClick={() => setRequirements(requirements)}
          >
            Reset
          </ClarityButton>
          <ClarityButton variant="secondary" icon={<Download className="h-4 w-4" />}>
            Export Tree
          </ClarityButton>
        </div>
      </ClaritySection>

      {/* Next Steps with ClarityCard */}
      <ClarityCard
        title="Ready to Get Organized?"
        description="Your requirements are now actionable steps"
        icon={<Target className="w-6 h-6 text-purple-600" />}
        status="pending"
        highlight
      >
        <p className="text-sm text-gray-700 mb-4">
          Your requirements are now broken down into clear, actionable steps. Each person knows
          exactly what they need to do and how to check their work. You can assign tasks, track
          progress, and make sure nothing gets missed.
        </p>
        <div className="flex items-center gap-3">
          <ClarityButton variant="primary" icon={<Play className="w-4 h-4" />}>
            Start Working
          </ClarityButton>
          <ClarityButton variant="secondary" icon={<MessageSquare className="w-4 h-4" />}>
            Share With Team
          </ClarityButton>
          <ClarityButton variant="ghost" icon={<Download className="w-4 h-4" />}>
            Export as Checklist
          </ClarityButton>
        </div>
      </ClarityCard>
    </div>
  );
};

export default RequirementsDecompositionShowcaseCLARITY;
