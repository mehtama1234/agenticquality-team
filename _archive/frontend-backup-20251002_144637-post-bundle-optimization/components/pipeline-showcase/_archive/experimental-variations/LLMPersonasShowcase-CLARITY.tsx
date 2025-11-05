import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Brain,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit2,
  HelpCircle,
  Info,
  Lightbulb,
  MessageSquare,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Shield,
  Star,
  Target,
  Trash2,
  User,
  Users,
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

interface AIAssistant {
  id: string;
  name: string;
  role: string;
  description: string;
  specialties: string[];
  personality: 'helpful' | 'strict' | 'encouraging' | 'detailed' | 'quick';
  status: 'ready' | 'training' | 'testing' | 'needs_review';
  confidence: 'high' | 'medium' | 'low';
  requirements: string[]; // IDs of requirements this assistant helps with
  isUserCustomized?: boolean;
  isExpanded?: boolean;
}

interface CreationStats {
  totalAssistants: number;
  readyAssistants: number;
  trainingTime: number;
  coveragePercentage: number;
}

const mockStats: CreationStats = {
  totalAssistants: 6,
  readyAssistants: 4,
  trainingTime: 67,
  coveragePercentage: 92,
};

const mockAssistants: AIAssistant[] = [
  {
    id: '1',
    name: 'Dr. Accuracy',
    role: 'Quality Checker',
    description: 'Helps ensure all annotations meet the 95% accuracy requirement',
    specialties: ['Medical terminology', 'Data validation', 'Quality metrics'],
    personality: 'strict',
    status: 'ready',
    confidence: 'high',
    requirements: ['1', '1.1'],
    isExpanded: true,
  },
  {
    id: '2',
    name: 'Speedy Sam',
    role: 'Deadline Manager',
    description: 'Keeps track of deadlines and helps teams stay on schedule',
    specialties: ['Time management', 'Progress tracking', 'Priority setting'],
    personality: 'encouraging',
    status: 'ready',
    confidence: 'high',
    requirements: ['2'],
    isExpanded: false,
  },
  {
    id: '3',
    name: 'Format Friend',
    role: 'Style Guide Expert',
    description: 'Ensures consistent formatting and follows style guidelines',
    specialties: ['Date formatting', 'Text consistency', 'Style guides'],
    personality: 'helpful',
    status: 'ready',
    confidence: 'medium',
    requirements: ['1.2'],
    isExpanded: false,
  },
  {
    id: '4',
    name: 'Review Rita',
    role: 'Quality Reviewer',
    description: 'Helps with weekly quality metric reviews and reporting',
    specialties: ['Quality analysis', 'Report generation', 'Trend analysis'],
    personality: 'detailed',
    status: 'testing',
    confidence: 'medium',
    requirements: ['3'],
    isExpanded: false,
  },
  {
    id: '5',
    name: 'Complete Claire',
    role: 'Completeness Checker',
    description: 'Identifies missing information and ensures nothing is overlooked',
    specialties: ['Gap analysis', 'Completeness validation', 'Missing data detection'],
    personality: 'detailed',
    status: 'needs_review',
    confidence: 'low',
    requirements: ['4'],
    isExpanded: false,
  },
  {
    id: '6',
    name: 'Helper Henry',
    role: 'General Assistant',
    description: 'Provides general guidance and answers common questions',
    specialties: ['General guidance', 'FAQ responses', 'Basic help'],
    personality: 'helpful',
    status: 'training',
    confidence: 'medium',
    requirements: [],
    isExpanded: false,
  },
];

const getPersonalityIcon = (personality: string) => {
  switch (personality) {
    case 'helpful':
      return <User className="w-4 h-4" />;
    case 'strict':
      return <Shield className="w-4 h-4" />;
    case 'encouraging':
      return <Star className="w-4 h-4" />;
    case 'detailed':
      return <Brain className="w-4 h-4" />;
    case 'quick':
      return <Zap className="w-4 h-4" />;
    default:
      return <User className="w-4 h-4" />;
  }
};

const getPersonalityColor = (
  personality: string
): 'primary' | 'success' | 'warning' | 'error' | 'info' => {
  switch (personality) {
    case 'helpful':
      return 'primary';
    case 'strict':
      return 'error';
    case 'encouraging':
      return 'success';
    case 'detailed':
      return 'info';
    case 'quick':
      return 'warning';
    default:
      return 'primary';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'ready':
      return <CheckCircle className="w-4 h-4" />;
    case 'training':
      return <Brain className="w-4 h-4" />;
    case 'testing':
      return <Settings className="w-4 h-4" />;
    case 'needs_review':
      return <AlertCircle className="w-4 h-4" />;
    default:
      return <Clock className="w-4 h-4" />;
  }
};

const getConfidenceLabel = (confidence: 'high' | 'medium' | 'low') => {
  switch (confidence) {
    case 'high':
      return 'Very reliable';
    case 'medium':
      return 'Pretty good';
    case 'low':
      return 'Needs work';
  }
};

export const LLMPersonasShowcaseCLARITY: React.FC = () => {
  const [assistants, setAssistants] = useState<AIAssistant[]>(mockAssistants);
  const [editingAssistant, setEditingAssistant] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'ready' | 'issues'>('all');
  const [testingAssistant, setTestingAssistant] = useState<string | null>(null);

  const updateAssistant = (assistantId: string, field: string, value: string) => {
    setAssistants((prev) =>
      prev.map((assistant) =>
        assistant.id === assistantId
          ? { ...assistant, [field]: value, isUserCustomized: true }
          : assistant
      )
    );
    setEditingAssistant(null);
  };

  const removeAssistant = (assistantId: string) => {
    setAssistants((prev) => prev.filter((assistant) => assistant.id !== assistantId));
  };

  const addAssistant = () => {
    const newAssistant: AIAssistant = {
      id: `new-${Date.now()}`,
      name: 'New Assistant',
      role: 'Custom Helper',
      description: 'Describe what this assistant helps with',
      specialties: ['Custom task'],
      personality: 'helpful',
      status: 'needs_review',
      confidence: 'low',
      requirements: [],
      isUserCustomized: true,
    };
    setAssistants((prev) => [...prev, newAssistant]);
    setEditingAssistant(newAssistant.id);
  };

  const testAssistant = (assistantId: string) => {
    setTestingAssistant(assistantId);
    // Simulate testing
    setTimeout(() => {
      setTestingAssistant(null);
      setAssistants((prev) =>
        prev.map((assistant) =>
          assistant.id === assistantId ? { ...assistant, status: 'ready' } : assistant
        )
      );
    }, 3000);
  };

  const filteredAssistants = assistants.filter((assistant) => {
    if (filter === 'ready') return assistant.status === 'ready';
    if (filter === 'issues')
      return assistant.status === 'needs_review' || assistant.confidence === 'low';
    return true;
  });

  const assistantsWithIssues = assistants.filter(
    (a) => a.status === 'needs_review' || a.confidence === 'low'
  ).length;
  const readyAssistants = assistants.filter((a) => a.status === 'ready').length;
  const customizedAssistants = assistants.filter((a) => a.isUserCustomized).length;

  // Convert assistants to accordion items
  const assistantAccordionItems = filteredAssistants.map((assistant) => ({
    id: assistant.id,
    title: assistant.name,
    icon: getPersonalityIcon(assistant.personality),
    status:
      assistant.status === 'ready'
        ? 'complete'
        : assistant.status === 'needs_review' || assistant.confidence === 'low'
          ? 'incomplete'
          : ('pending' as const),
    badge: assistant.role,
    content: (
      <div className="space-y-4">
        <div className="flex items-center gap-3 text-sm">
          <ClarityBadge variant={getPersonalityColor(assistant.personality)} size="sm">
            {assistant.personality}
          </ClarityBadge>
          <ClarityBadge
            variant={
              assistant.confidence === 'high'
                ? 'success'
                : assistant.confidence === 'medium'
                  ? 'warning'
                  : 'error'
            }
            size="sm"
          >
            {getConfidenceLabel(assistant.confidence)}
          </ClarityBadge>
          <ClarityBadge
            variant={
              assistant.status === 'ready'
                ? 'success'
                : assistant.status === 'needs_review'
                  ? 'error'
                  : 'info'
            }
            size="sm"
            icon={getStatusIcon(assistant.status)}
          >
            {assistant.status.replace('_', ' ')}
          </ClarityBadge>
        </div>

        <p className="text-gray-700">{assistant.description}</p>

        {(assistant.status === 'needs_review' || assistant.confidence === 'low') && (
          <ClarityAlert
            type="warning"
            title="Needs attention"
            message={
              assistant.confidence === 'low'
                ? 'This assistant needs more training before it can help reliably.'
                : 'Please review and approve this assistant before your team can use it.'
            }
            showIcon
          />
        )}

        {/* Specialties */}
        <div>
          <h5 className="text-sm font-medium text-gray-700 mb-2">Specializes in:</h5>
          <div className="flex flex-wrap gap-2">
            {assistant.specialties.map((specialty, idx) => (
              <ClarityBadge
                key={idx}
                variant="secondary"
                size="sm"
                icon={<Lightbulb className="w-3 h-3" />}
              >
                {specialty}
              </ClarityBadge>
            ))}
          </div>
        </div>

        {/* Example Conversation */}
        {assistant.status === 'ready' && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <h5 className="text-sm font-medium text-gray-900 mb-2">Example conversation:</h5>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <span className="font-medium text-purple-600">You:</span>
                <span className="text-gray-700">
                  "How do I check if my annotation is accurate enough?"
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium text-purple-600">{assistant.name}:</span>
                <span className="text-gray-700">
                  {assistant.personality === 'strict' &&
                    'You need to achieve 95% accuracy. Let me check your work against our standards...'}
                  {assistant.personality === 'encouraging' &&
                    "Great question! I'll help you make sure your work meets our 95% accuracy goal. Let's review it together!"}
                  {assistant.personality === 'helpful' &&
                    'I can help you check that! Our accuracy requirement is 95%. Would you like me to review your annotation?'}
                  {assistant.personality === 'detailed' &&
                    "For accuracy validation, you'll need to meet our 95% threshold. I can analyze your annotation against these specific criteria..."}
                  {assistant.personality === 'quick' &&
                    "Quick check: aim for 95% accuracy. Upload your work and I'll verify it meets standards!"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          {assistant.status === 'ready' && (
            <ClarityButton
              variant="secondary"
              size="sm"
              icon={
                testingAssistant === assistant.id ? (
                  <Settings className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )
              }
              onClick={() => testAssistant(assistant.id)}
              disabled={testingAssistant === assistant.id}
              loading={testingAssistant === assistant.id}
            >
              {testingAssistant === assistant.id ? 'Testing...' : 'Test Assistant'}
            </ClarityButton>
          )}
          <ClarityButton
            variant="ghost"
            size="sm"
            icon={<Edit2 className="w-4 h-4" />}
            onClick={() => setEditingAssistant(assistant.id)}
          >
            Edit
          </ClarityButton>
          <ClarityButton
            variant="ghost"
            size="sm"
            icon={<Trash2 className="w-4 h-4" />}
            onClick={() => removeAssistant(assistant.id)}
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
        title="We Created Smart Assistants"
        description={`Built ${mockStats.totalAssistants} AI assistants in ${mockStats.trainingTime} seconds to help your team`}
        icon={<Brain className="w-6 h-6 text-purple-600" />}
        status="complete"
        badge={`${readyAssistants} Ready`}
        helpText={`These AI assistants will guide your team to follow the quality rules perfectly. ${assistantsWithIssues > 0 ? `${assistantsWithIssues} need your review.` : 'All are ready to help!'}`}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-purple-600" />
            <span>Assistants trained on your quality rules</span>
            {assistantsWithIssues > 0 && (
              <>
                <span>•</span>
                <AlertCircle className="w-4 h-4 text-purple-500" />
                <span>{assistantsWithIssues} assistants need your review</span>
              </>
            )}
          </div>

          {/* Progressive Disclosure for Understanding */}
          <ClarityProgressiveDisclosure
            title="How AI Assistants Work"
            description="Learn more about your AI assistant team"
            levels={[
              {
                id: 'basic',
                label: 'Simple Explanation',
                icon: <Info className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>
                      Each assistant is trained to help with specific quality rules from your
                      document.
                    </p>
                    <p>
                      They'll answer questions and guide your team to follow the rules correctly.
                    </p>
                  </div>
                ),
              },
              {
                id: 'detailed',
                label: 'Technical Details',
                icon: <Brain className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>Our assistant creation process includes:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Requirement-to-persona mapping using LLM analysis</li>
                      <li>Personality assignment based on rule types</li>
                      <li>Specialty training on specific domains</li>
                      <li>Confidence scoring through validation</li>
                      <li>Continuous learning from team interactions</li>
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ClarityMetric
          label="Total Assistants"
          value={mockStats.totalAssistants}
          icon={<Users className="w-5 h-5 text-purple-600" />}
          helpText="AI assistants created from your rules"
        />
        <ClarityMetric
          label="Ready to Help"
          value={readyAssistants}
          icon={<CheckCircle className="w-5 h-5 text-purple-600" />}
          helpText="Fully trained and tested assistants"
          emphasis
        />
        <ClarityMetric
          label="Rule Coverage"
          value={`${mockStats.coveragePercentage}%`}
          icon={<Target className="w-5 h-5 text-purple-600" />}
          helpText="Percentage of rules with assigned assistants"
        />
        <ClarityMetric
          label="Training Time"
          value={`${mockStats.trainingTime}s`}
          icon={<Clock className="w-5 h-5 text-purple-600" />}
          helpText="Time taken to create all assistants"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assistants List with ClaritySection */}
        <div className="lg:col-span-2">
          <ClaritySection
            title="Your AI Assistant Team"
            description="Review and customize your assistants"
            icon={<Users className="w-5 h-5 text-purple-600" />}
            action={
              <div className="flex gap-2">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as any)}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
                >
                  <option value="all">All Assistants ({assistants.length})</option>
                  <option value="ready">Ready to Help ({readyAssistants})</option>
                  <option value="issues">Need Work ({assistantsWithIssues})</option>
                </select>
                <ClarityButton
                  variant="primary"
                  size="sm"
                  icon={<Plus className="w-4 h-4" />}
                  onClick={addAssistant}
                >
                  Add Assistant
                </ClarityButton>
              </div>
            }
          >
            <ClarityAlert
              type="info"
              title="How it works"
              message="Each assistant specializes in specific quality rules. Green assistants are ready to help your team. Orange ones need your review first."
              showIcon
            />

            <div className="mt-4">
              <ClarityAccordion
                items={assistantAccordionItems}
                allowMultiple
                showStatusIndicators
              />
            </div>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="flex items-center gap-4">
                {customizedAssistants > 0 && (
                  <ClarityBadge variant="info" icon={<Edit2 className="w-3 h-3" />}>
                    {customizedAssistants} customized
                  </ClarityBadge>
                )}
                {assistantsWithIssues > 0 && (
                  <ClarityBadge variant="warning" icon={<AlertCircle className="w-3 h-3" />}>
                    {assistantsWithIssues} need review
                  </ClarityBadge>
                )}
              </div>

              <div className="flex gap-2">
                <ClarityButton
                  variant="ghost"
                  size="sm"
                  icon={<RotateCcw className="w-4 h-4" />}
                  onClick={() => setAssistants(mockAssistants)}
                >
                  Reset
                </ClarityButton>
                <ClarityButton variant="secondary" size="sm">
                  Export Team
                </ClarityButton>
              </div>
            </div>
          </ClaritySection>
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Team Status with Progress */}
          <ClarityCard title="Team Status" icon={<Users className="w-5 h-5 text-gray-600" />}>
            <ClarityProgress
              steps={[
                {
                  id: 'created',
                  label: `${assistants.length} Assistants Created`,
                  status: 'complete' as const,
                },
                {
                  id: 'trained',
                  label: `${readyAssistants} Fully Trained`,
                  status: readyAssistants === assistants.length ? 'complete' : ('current' as const),
                },
                {
                  id: 'deployed',
                  label: 'Team Deployed',
                  status: assistantsWithIssues === 0 ? 'complete' : ('pending' as const),
                },
              ]}
              orientation="vertical"
              showDescriptions={false}
              compact
            />

            {assistantsWithIssues === 0 ? (
              <ClarityAlert
                type="success"
                title="Team ready!"
                message="All assistants are trained and ready to help your team."
                showIcon
              />
            ) : (
              <ClarityAlert
                type="warning"
                title="Almost ready!"
                message={`${assistantsWithIssues} assistants need your review before going live.`}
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
                icon={<Play className="w-4 h-4" />}
                disabled={assistantsWithIssues > 0}
                tooltip={
                  assistantsWithIssues > 0 ? 'Please review all assistants first' : undefined
                }
              >
                Test All Assistants
              </ClarityButton>
              <ClarityButton
                variant="secondary"
                fullWidth
                size="sm"
                icon={<MessageSquare className="w-4 h-4" />}
              >
                Chat with Team
              </ClarityButton>
              <ClarityButton
                variant="ghost"
                fullWidth
                size="sm"
                icon={<Settings className="w-4 h-4" />}
              >
                Team Settings
              </ClarityButton>
            </div>
          </ClarityCard>

          {/* Rule Coverage */}
          <ClarityCard title="Rule Coverage" icon={<Target className="w-5 h-5 text-purple-600" />}>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Quality rules covered</span>
                <span className="font-medium">{mockStats.coveragePercentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${mockStats.coveragePercentage}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Great coverage! Your assistants can help with almost all quality requirements.
              </p>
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
              Now we'll look for patterns in your quality rules to make the assistants even smarter.
            </p>
            <ClarityButton
              variant="primary"
              fullWidth
              icon={<ChevronRight className="w-4 h-4" />}
              iconPosition="right"
              disabled={assistantsWithIssues > 0}
              tooltip={assistantsWithIssues > 0 ? 'Please review all assistants first' : undefined}
            >
              Find Quality Patterns
            </ClarityButton>
          </ClarityCard>
        </div>
      </div>
    </div>
  );
};

export default LLMPersonasShowcaseCLARITY;
