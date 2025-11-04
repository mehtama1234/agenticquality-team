import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BarChart2,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  Edit2,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  Info,
  Lightbulb,
  MessageSquare,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shield,
  Star,
  Target,
  Trash2,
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

interface QualityTest {
  id: string;
  name: string;
  type: 'completeness' | 'clarity' | 'accuracy' | 'helpfulness';
  description: string;
  questions: string[];
  passCriteria: string;
  confidence: 'very_sure' | 'pretty_sure' | 'please_check';
  source: string;
}

interface QualityMetric {
  id: string;
  name: string;
  type: 'percentage' | 'rating' | 'count';
  description: string;
  howMeasured: string;
  target: string;
  importance: 'high' | 'medium' | 'low';
  confidence: 'very_sure' | 'pretty_sure' | 'please_check';
}

const getConfidenceLabel = (confidence: 'very_sure' | 'pretty_sure' | 'please_check') => {
  switch (confidence) {
    case 'very_sure':
      return "We're very sure";
    case 'pretty_sure':
      return 'Pretty confident';
    case 'please_check':
      return 'Please double-check';
  }
};

const getConfidenceVariant = (
  confidence: 'very_sure' | 'pretty_sure' | 'please_check'
): 'success' | 'warning' | 'error' => {
  switch (confidence) {
    case 'very_sure':
      return 'success';
    case 'pretty_sure':
      return 'warning';
    case 'please_check':
      return 'error';
  }
};

const getTypeIcon = (type: string) => {
  const icons = {
    completeness: <Target className="h-4 w-4" />,
    clarity: <Eye className="h-4 w-4" />,
    accuracy: <CheckCircle className="h-4 w-4" />,
    helpfulness: <Star className="h-4 w-4" />,
    percentage: <BarChart2 className="h-4 w-4" />,
    rating: <Star className="h-4 w-4" />,
    count: <Target className="h-4 w-4" />,
  };
  return icons[type] || <Info className="h-4 w-4" />;
};

const getTypeLabel = (type: string) => {
  const labels = {
    completeness: 'Completeness Check',
    clarity: 'Clarity Check',
    accuracy: 'Accuracy Check',
    helpfulness: 'Helpfulness Check',
    percentage: 'Percentage',
    rating: 'Rating',
    count: 'Count',
  };
  return labels[type] || type;
};

const getTypeVariant = (
  type: string
): 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' => {
  const variants = {
    completeness: 'primary' as const,
    clarity: 'info' as const,
    accuracy: 'success' as const,
    helpfulness: 'warning' as const,
    percentage: 'primary' as const,
    rating: 'warning' as const,
    count: 'success' as const,
  };
  return variants[type] || 'secondary';
};

const getImportanceVariant = (importance: string): 'error' | 'warning' | 'success' => {
  switch (importance) {
    case 'high':
      return 'error';
    case 'medium':
      return 'warning';
    case 'low':
      return 'success';
    default:
      return 'warning';
  }
};

const getImportanceLabel = (importance: string) => {
  switch (importance) {
    case 'high':
      return 'Very Important';
    case 'medium':
      return 'Important';
    case 'low':
      return 'Nice to Have';
    default:
      return importance;
  }
};

const QualityFrameworkShowcaseCLARITY: React.FC = () => {
  const [autoRunTests, setAutoRunTests] = useState(true);
  const [editingTest, setEditingTest] = useState<string | null>(null);
  const [editingMetric, setEditingMetric] = useState<string | null>(null);

  const [tests, setTests] = useState<QualityTest[]>([
    {
      id: 'test1',
      name: 'Everything There?',
      type: 'completeness',
      description: "We'll check if all the parts are there",
      questions: [
        'Are all requirements addressed?',
        'Is every section filled out?',
        'Are examples provided where needed?',
      ],
      passCriteria: 'All sections complete, no blanks',
      confidence: 'very_sure',
      source: 'Page 12, Section 3',
    },
    {
      id: 'test2',
      name: 'Crystal Clear?',
      type: 'clarity',
      description: "We'll see if everything makes sense",
      questions: [
        'Can anyone understand this easily?',
        'Are there confusing parts?',
        'Are instructions step-by-step?',
      ],
      passCriteria: 'Easy to understand on first read',
      confidence: 'pretty_sure',
      source: 'Page 18, Quality Standards',
    },
    {
      id: 'test3',
      name: 'Spot On?',
      type: 'accuracy',
      description: "We'll check if information is correct",
      questions: [
        'Are facts and figures right?',
        'Do examples match reality?',
        'Are references up to date?',
      ],
      passCriteria: 'No errors or outdated info',
      confidence: 'please_check',
      source: 'Inferred from context',
    },
  ]);

  const [metrics, setMetrics] = useState<QualityMetric[]>([
    {
      id: 'metric1',
      name: 'Happy Score',
      type: 'rating',
      description: 'How satisfied people are',
      howMeasured: 'Ask them to rate 1-5 stars',
      target: '4+ stars',
      importance: 'high',
      confidence: 'very_sure',
    },
    {
      id: 'metric2',
      name: 'Fix-It Rate',
      type: 'percentage',
      description: 'How often we need to fix things',
      howMeasured: 'Count fixes needed vs total work',
      target: 'Less than 10%',
      importance: 'medium',
      confidence: 'pretty_sure',
    },
    {
      id: 'metric3',
      name: 'Speed Score',
      type: 'count',
      description: 'How fast work gets done',
      howMeasured: 'Items completed per day',
      target: '20+ items daily',
      importance: 'medium',
      confidence: 'please_check',
    },
  ]);

  // Convert tests to accordion items
  const testAccordionItems = tests.map((test) => ({
    id: test.id,
    title: test.name,
    icon: getTypeIcon(test.type),
    status:
      test.confidence === 'very_sure'
        ? 'complete'
        : test.confidence === 'please_check'
          ? 'incomplete'
          : ('pending' as const),
    badge: (
      <div className="flex gap-2">
        <ClarityBadge variant={getTypeVariant(test.type)} size="sm" icon={getTypeIcon(test.type)}>
          {getTypeLabel(test.type)}
        </ClarityBadge>
        <ClarityBadge variant={getConfidenceVariant(test.confidence)} size="sm">
          {getConfidenceLabel(test.confidence)}
        </ClarityBadge>
      </div>
    ),
    content: (
      <div className="space-y-4">
        <p className="text-gray-700">{test.description}</p>

        {/* Test Questions */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h5 className="text-sm font-medium text-gray-700 mb-2">What We Check:</h5>
          <ul className="space-y-1">
            {test.questions.map((question, idx) => (
              <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                <span className="text-gray-400 mt-0.5">•</span>
                {question}
              </li>
            ))}
          </ul>
        </div>

        {/* Pass Criteria */}
        <ClarityAlert
          type="success"
          title="How to Pass"
          message={test.passCriteria}
          showIcon={false}
        />

        {/* Source */}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FileText className="h-3 w-3" />
          <span>From {test.source}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <ClarityButton variant="secondary" size="sm" icon={<Play className="h-4 w-4" />}>
            Run Test
          </ClarityButton>
          <ClarityButton
            variant="ghost"
            size="sm"
            icon={<Edit2 className="h-4 w-4" />}
            onClick={() => setEditingTest(test.id)}
          >
            Edit
          </ClarityButton>
          <ClarityButton variant="ghost" size="sm" icon={<Trash2 className="h-4 w-4" />}>
            Remove
          </ClarityButton>
        </div>
      </div>
    ),
  }));

  // Convert metrics to accordion items
  const metricAccordionItems = metrics.map((metric) => ({
    id: metric.id,
    title: metric.name,
    icon: getTypeIcon(metric.type),
    status:
      metric.confidence === 'very_sure'
        ? 'complete'
        : metric.confidence === 'please_check'
          ? 'incomplete'
          : ('pending' as const),
    badge: (
      <div className="flex gap-2">
        <ClarityBadge variant={getImportanceVariant(metric.importance)} size="sm">
          {getImportanceLabel(metric.importance)}
        </ClarityBadge>
        <ClarityBadge
          variant={getTypeVariant(metric.type)}
          size="sm"
          icon={getTypeIcon(metric.type)}
        >
          {getTypeLabel(metric.type)}
        </ClarityBadge>
      </div>
    ),
    content: (
      <div className="space-y-4">
        <p className="text-gray-700">{metric.description}</p>

        {/* How It's Measured */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h5 className="text-sm font-medium text-gray-700 mb-1">How We Measure:</h5>
          <p className="text-sm text-gray-600">{metric.howMeasured}</p>
        </div>

        {/* Target */}
        <ClarityAlert
          type="success"
          title="Success Looks Like"
          message={metric.target}
          showIcon={false}
        />

        {/* Confidence */}
        <ClarityAlert
          type={
            metric.confidence === 'very_sure'
              ? 'success'
              : metric.confidence === 'pretty_sure'
                ? 'warning'
                : 'error'
          }
          title="Our Confidence"
          message={getConfidenceLabel(metric.confidence)}
          showIcon={false}
        />

        {/* Actions */}
        <div className="flex gap-2">
          <ClarityButton variant="secondary" size="sm" icon={<BarChart2 className="h-4 w-4" />}>
            View Trends
          </ClarityButton>
          <ClarityButton
            variant="ghost"
            size="sm"
            icon={<Edit2 className="h-4 w-4" />}
            onClick={() => setEditingMetric(metric.id)}
          >
            Edit
          </ClarityButton>
          <ClarityButton variant="ghost" size="sm" icon={<Trash2 className="h-4 w-4" />}>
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
        title="We Created Your Quality Scorecard"
        description="Clear ways to measure if work is good"
        icon={<Award className="w-6 h-6 text-purple-600" />}
        status="complete"
        badge={`${tests.length + metrics.length} Measures`}
        helpText="We've turned your guidelines into a simple scorecard. Think of it like a report card - it tells you exactly what 'good work' looks like and how to check it."
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-purple-600" />
            <span>Quality framework created</span>
          </div>

          {/* Progressive Disclosure for Understanding */}
          <ClarityProgressiveDisclosure
            title="Understanding Your Quality Scorecard"
            description="Learn how this helps maintain quality"
            levels={[
              {
                id: 'basic',
                label: 'Simple Explanation',
                icon: <Info className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>Your scorecard has two parts: tests and metrics.</p>
                    <p>
                      <strong>Tests</strong> check if work meets your quality rules.
                    </p>
                    <p>
                      <strong>Metrics</strong> measure how well things are going over time.
                    </p>
                  </div>
                ),
              },
              {
                id: 'detailed',
                label: 'How It Works',
                icon: <Award className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>Quality Tests include:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>
                        <strong>Completeness:</strong> Is everything there?
                      </li>
                      <li>
                        <strong>Clarity:</strong> Is it easy to understand?
                      </li>
                      <li>
                        <strong>Accuracy:</strong> Is the information correct?
                      </li>
                      <li>
                        <strong>Helpfulness:</strong> Does it solve the problem?
                      </li>
                    </ul>
                    <p className="mt-3">Success Metrics track:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>
                        <strong>Ratings:</strong> How happy people are
                      </li>
                      <li>
                        <strong>Percentages:</strong> Error rates and success rates
                      </li>
                      <li>
                        <strong>Counts:</strong> How much work gets done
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
      <div className="grid grid-cols-3 gap-4">
        <ClarityMetric
          label="Quality Tests"
          value={tests.length}
          icon={<Shield className="w-5 h-5 text-purple-600" />}
          helpText="Checks to ensure work quality"
          emphasis
        />
        <ClarityMetric
          label="Success Metrics"
          value={metrics.length}
          icon={<Target className="w-5 h-5 text-purple-600" />}
          helpText="Ways to measure progress"
          emphasis
        />
        <ClarityMetric
          label="Confidence"
          value="85%"
          icon={<CheckCircle className="w-5 h-5 text-purple-600" />}
          helpText="How confident we are in the framework"
        />
      </div>

      {/* Quality Tests Section with ClaritySection */}
      <ClaritySection
        title="Quality Tests"
        description="Simple checks to make sure work is good"
        icon={<Shield className="w-5 w-5 text-purple-600" />}
        action={
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={autoRunTests}
                onChange={(e) => setAutoRunTests(e.target.checked)}
                className="rounded"
              />
              Auto-run tests
            </label>
            <ClarityButton variant="primary" size="sm" icon={<Plus className="w-4 h-4" />}>
              Add Test
            </ClarityButton>
          </div>
        }
      >
        <ClarityAlert
          type="info"
          title="How tests work"
          message="Each test checks specific aspects of quality. Green badges mean we're confident about the test. Orange means please review it."
          showIcon
        />

        <div className="mt-4">
          <ClarityAccordion items={testAccordionItems} allowMultiple showStatusIndicators />
        </div>

        <div className="mt-4 flex justify-end">
          <ClarityButton variant="secondary" icon={<Play className="w-4 h-4" />}>
            Run All Tests
          </ClarityButton>
        </div>
      </ClaritySection>

      {/* Success Metrics Section with ClaritySection */}
      <ClaritySection
        title="Success Metrics"
        description="How we'll measure if things are going well"
        icon={<Target className="w-5 w-5 text-purple-600" />}
        action={
          <ClarityButton variant="primary" size="sm" icon={<Plus className="w-4 h-4" />}>
            Add Metric
          </ClarityButton>
        }
      >
        <ClarityAlert
          type="info"
          title="Understanding metrics"
          message="Red badges are very important metrics. Yellow are important. Green are nice to have but not critical."
          showIcon
        />

        <div className="mt-4">
          <ClarityAccordion items={metricAccordionItems} allowMultiple showStatusIndicators />
        </div>
      </ClaritySection>

      {/* Next Steps with ClarityCard */}
      <ClarityCard
        title="Ready to Start Testing?"
        description="Your quality scorecard is ready!"
        icon={<Zap className="w-6 h-6 text-purple-600" />}
        status="pending"
        highlight
      >
        <p className="text-sm text-gray-700 mb-4">
          Your quality scorecard is ready! You can start using these tests and metrics right away,
          or adjust them to better fit your needs. We'll help you track progress over time.
        </p>
        <div className="flex items-center gap-3">
          <ClarityButton variant="primary" icon={<Play className="w-4 h-4" />}>
            Run All Tests
          </ClarityButton>
          <ClarityButton variant="secondary" icon={<MessageSquare className="w-4 h-4" />}>
            Tell Us What You Think
          </ClarityButton>
        </div>
      </ClarityCard>
    </div>
  );
};

export default QualityFrameworkShowcaseCLARITY;
