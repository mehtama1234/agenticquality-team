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

const QualityFrameworkShowcaseNew: React.FC = () => {
  const [expandedTest, setExpandedTest] = useState<string | null>('test1');
  const [expandedMetric, setExpandedMetric] = useState<string | null>('metric1');
  const [editingTest, setEditingTest] = useState<string | null>(null);
  const [editingMetric, setEditingMetric] = useState<string | null>(null);
  const [showGuidance, setShowGuidance] = useState(true);
  const [autoRunTests, setAutoRunTests] = useState(true);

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

  const getConfidenceIcon = (confidence: 'very_sure' | 'pretty_sure' | 'please_check') => {
    switch (confidence) {
      case 'very_sure':
        return <CheckCircle className="h-4 w-4 text-purple-500" />;
      case 'pretty_sure':
        return <AlertCircle className="h-4 w-4 text-purple-500" />;
      case 'please_check':
        return <AlertTriangle className="h-4 w-4 text-purple-500" />;
    }
  };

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

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'high':
        return 'text-purple-600 bg-purple-50';
      case 'medium':
        return 'text-purple-600 bg-purple-50';
      case 'low':
        return 'text-purple-600 bg-purple-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 p-3 rounded-full">
              <Award className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                🏆 We Created Your Quality Scorecard
              </h2>
              <p className="text-gray-600 mt-1">Clear ways to measure if work is good</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <Download className="h-4 w-4" />
              Export
            </button>
            <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <RotateCcw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Quality Tests</p>
                <p className="text-2xl font-bold text-purple-700">{tests.length}</p>
              </div>
              <Shield className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Success Metrics</p>
                <p className="text-2xl font-bold text-purple-700">{metrics.length}</p>
              </div>
              <Target className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Confidence</p>
                <p className="text-2xl font-bold text-purple-700">85%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-200" />
            </div>
          </div>
        </div>
      </div>

      {/* Guidance */}
      <AnimatePresence>
        {showGuidance && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-purple-50 rounded-xl p-6 border border-purple-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-purple-900 mb-1">How This Helps You</h3>
                  <p className="text-sm text-purple-700">
                    We've turned your guidelines into a simple scorecard. Think of it like a report
                    card - it tells you exactly what "good work" looks like and how to check it. You
                    can edit everything to match what matters most to you.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuidance(false)}
                className="text-purple-600 hover:text-purple-700"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quality Tests Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Shield className="h-5 w-5 text-purple-600" />
                Quality Tests
              </h3>
              <p className="text-sm text-gray-600 mt-1">Simple checks to make sure work is good</p>
            </div>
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
              <button className="btn-primary text-sm flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Test
              </button>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {tests.map((test) => (
            <div key={test.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div
                className="flex items-start justify-between cursor-pointer"
                onClick={() => setExpandedTest(expandedTest === test.id ? null : test.id)}
              >
                <div className="flex items-start gap-3 flex-1">
                  <div
                    className={`p-2 rounded-lg ${
                      test.type === 'completeness'
                        ? 'bg-purple-100'
                        : test.type === 'clarity'
                          ? 'bg-purple-100'
                          : test.type === 'accuracy'
                            ? 'bg-purple-100'
                            : 'bg-purple-100'
                    }`}
                  >
                    {getTypeIcon(test.type)}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 flex items-center gap-2">
                      {test.name}
                      {getConfidenceIcon(test.confidence)}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{test.description}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Info className="h-3 w-3" />
                        {getTypeLabel(test.type)}
                      </span>
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        From {test.source}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`h-5 w-5 text-gray-400 transition-transform ${
                    expandedTest === test.id ? 'transform rotate-180' : ''
                  }`}
                />
              </div>

              <AnimatePresence>
                {expandedTest === test.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 space-y-4"
                  >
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
                    <div className="bg-purple-50 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-purple-700 mb-1">How to Pass:</h5>
                      <p className="text-sm text-purple-600">{test.passCriteria}</p>
                    </div>

                    {/* Confidence */}
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="text-sm font-medium text-purple-700">Our Confidence:</h5>
                          <p className="text-sm text-purple-600 mt-1">
                            {getConfidenceLabel(test.confidence)}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            // Toggle confidence logic here
                          }}
                          className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
                        >
                          Change
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2">
                        <button className="btn-ghost text-sm flex items-center gap-1">
                          <Play className="h-4 w-4" />
                          Run Test
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingTest(test.id);
                          }}
                          className="btn-ghost text-sm flex items-center gap-1"
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </button>
                      </div>
                      <button className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1">
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* Success Metrics Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-600" />
                Success Metrics
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                How we'll measure if things are going well
              </p>
            </div>
            <button className="btn-primary text-sm flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Metric
            </button>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {metrics.map((metric) => (
            <div key={metric.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div
                className="flex items-start justify-between cursor-pointer"
                onClick={() => setExpandedMetric(expandedMetric === metric.id ? null : metric.id)}
              >
                <div className="flex items-start gap-3 flex-1">
                  <div
                    className={`p-2 rounded-lg ${
                      metric.type === 'percentage'
                        ? 'bg-purple-100'
                        : metric.type === 'rating'
                          ? 'bg-purple-100'
                          : 'bg-purple-100'
                    }`}
                  >
                    {getTypeIcon(metric.type)}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 flex items-center gap-2">
                      {metric.name}
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${getImportanceColor(metric.importance)}`}
                      >
                        {metric.importance === 'high'
                          ? 'Very Important'
                          : metric.importance === 'medium'
                            ? 'Important'
                            : 'Nice to Have'}
                      </span>
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{metric.description}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <BarChart2 className="h-3 w-3" />
                        {getTypeLabel(metric.type)}
                      </span>
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        Goal: {metric.target}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`h-5 w-5 text-gray-400 transition-transform ${
                    expandedMetric === metric.id ? 'transform rotate-180' : ''
                  }`}
                />
              </div>

              <AnimatePresence>
                {expandedMetric === metric.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 space-y-4"
                  >
                    {/* How It's Measured */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-gray-700 mb-1">How We Measure:</h5>
                      <p className="text-sm text-gray-600">{metric.howMeasured}</p>
                    </div>

                    {/* Target */}
                    <div className="bg-purple-50 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-purple-700 mb-1">
                        Success Looks Like:
                      </h5>
                      <p className="text-sm text-purple-600">{metric.target}</p>
                    </div>

                    {/* Confidence */}
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="text-sm font-medium text-purple-700">Our Confidence:</h5>
                          <p className="text-sm text-purple-600 mt-1">
                            {getConfidenceLabel(metric.confidence)}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            // Toggle confidence logic here
                          }}
                          className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
                        >
                          Change
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingMetric(metric.id);
                          }}
                          className="btn-ghost text-sm flex items-center gap-1"
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </button>
                        <button className="btn-ghost text-sm flex items-center gap-1">
                          <BarChart2 className="h-4 w-4" />
                          View Trends
                        </button>
                      </div>
                      <button className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1">
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-8 border border-purple-100">
        <div className="flex items-start gap-4">
          <div className="bg-white p-3 rounded-full shadow-sm">
            <Zap className="h-6 w-6 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">Ready to Start Testing?</h3>
            <p className="text-sm text-gray-600 mb-4">
              Your quality scorecard is ready! You can start using these tests and metrics right
              away, or adjust them to better fit your needs. We'll help you track progress over
              time.
            </p>
            <div className="flex items-center gap-3">
              <button className="btn-primary flex items-center gap-2">
                <Play className="h-4 w-4" />
                Run All Tests
              </button>
              <button className="btn-secondary flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Tell Us What You Think
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default QualityFrameworkShowcaseNew;
