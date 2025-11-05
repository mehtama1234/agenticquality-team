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

const getPersonalityColor = (personality: string) => {
  switch (personality) {
    case 'helpful':
      return 'text-purple-600 bg-purple-100';
    case 'strict':
      return 'text-purple-600 bg-purple-100';
    case 'encouraging':
      return 'text-purple-600 bg-purple-100';
    case 'detailed':
      return 'text-purple-600 bg-purple-100';
    case 'quick':
      return 'text-purple-600 bg-purple-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'ready':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    case 'training':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    case 'testing':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    case 'needs_review':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    default:
      return 'text-gray-700 bg-gray-100 border-gray-200';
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

const getConfidenceColor = (confidence: 'high' | 'medium' | 'low') => {
  switch (confidence) {
    case 'high':
      return 'text-purple-600 bg-purple-100';
    case 'medium':
      return 'text-purple-600 bg-purple-100';
    case 'low':
      return 'text-purple-600 bg-purple-100';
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

export const LLMPersonasShowcaseNew: React.FC = () => {
  const [assistants, setAssistants] = useState<AIAssistant[]>(mockAssistants);
  const [editingAssistant, setEditingAssistant] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [filter, setFilter] = useState<'all' | 'ready' | 'issues'>('all');
  const [testingAssistant, setTestingAssistant] = useState<string | null>(null);

  const toggleAssistant = (assistantId: string) => {
    setAssistants((prev) =>
      prev.map((assistant) =>
        assistant.id === assistantId
          ? { ...assistant, isExpanded: !assistant.isExpanded }
          : assistant
      )
    );
  };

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

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-50 to-purple-50 rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              🤖 We Created Smart Assistants
            </h2>
            <p className="text-lg text-gray-700 mb-4">
              Built{' '}
              <span className="font-semibold text-purple-700">
                {mockStats.totalAssistants} AI assistants
              </span>{' '}
              to help your team follow the quality rules perfectly.{' '}
              <span className="font-semibold text-purple-700">
                {readyAssistants} are ready to help
              </span>{' '}
              right now!
            </p>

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
          </div>

          <button
            onClick={() => setShowHelp(!showHelp)}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-colors"
            title="How this works"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>

        {/* Help Panel */}
        <AnimatePresence>
          {showHelp && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 p-4 bg-white rounded-lg border border-purple-200"
            >
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-purple-600 mt-0.5" />
                <div className="text-sm">
                  <h4 className="font-semibold text-purple-900 mb-2">What we did:</h4>
                  <ul className="space-y-1 text-purple-800">
                    <li>• Created specialized AI assistants for each type of quality rule</li>
                    <li>• Trained them on your specific requirements and standards</li>
                    <li>• Gave each assistant a helpful personality and expertise</li>
                    <li>• Made them ready to guide your team in real-time</li>
                  </ul>
                  <p className="mt-2 text-purple-700">
                    <strong>Your turn:</strong> Review the assistants and test them. You can
                    customize their names and roles.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Stats */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Assistant Team Summary</h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Users className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.totalAssistants}</p>
            <p className="text-sm text-gray-600">Total Assistants</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <CheckCircle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{readyAssistants}</p>
            <p className="text-sm text-gray-600">Ready to Help</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.coveragePercentage}%</p>
            <p className="text-sm text-gray-600">Rule Coverage</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Clock className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.trainingTime}s</p>
            <p className="text-sm text-gray-600">Training Time</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assistants List */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Your AI Assistant Team</h3>
            <div className="flex items-center gap-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
              >
                <option value="all">All Assistants ({assistants.length})</option>
                <option value="ready">Ready to Help ({readyAssistants})</option>
                <option value="issues">Need Work ({assistantsWithIssues})</option>
              </select>
              <button
                onClick={addAssistant}
                className="px-3 py-1.5 text-sm bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Assistant
              </button>
            </div>
          </div>

          {/* Helper Text */}
          <div className="mb-4 p-3 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-800">
              💡 <strong>How it works:</strong> Each assistant specializes in specific quality
              rules. Green assistants are ready to help your team. Orange ones need your review
              first.
            </p>
          </div>

          {/* Assistants */}
          <div className="space-y-3">
            {filteredAssistants.map((assistant) => (
              <motion.div
                key={assistant.id}
                layout
                className={`border rounded-lg transition-all ${
                  assistant.status === 'needs_review' || assistant.confidence === 'low'
                    ? 'border-purple-200 bg-purple-50'
                    : assistant.isUserCustomized
                      ? 'border-purple-200 bg-purple-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    {/* Main Content */}
                    <div className="flex items-start gap-3 flex-1">
                      {/* Expand/Collapse */}
                      <button
                        onClick={() => toggleAssistant(assistant.id)}
                        className="p-1 text-gray-400 hover:text-gray-600 mt-0.5"
                      >
                        {assistant.isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>

                      {/* Avatar */}
                      <div
                        className={`p-2 rounded-full ${getPersonalityColor(assistant.personality)} mt-0.5`}
                      >
                        {getPersonalityIcon(assistant.personality)}
                      </div>

                      {/* Name & Role */}
                      <div className="flex-1">
                        {editingAssistant === assistant.id ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              defaultValue={assistant.name}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                              onBlur={(e) => updateAssistant(assistant.id, 'name', e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  updateAssistant(assistant.id, 'name', e.currentTarget.value);
                                }
                              }}
                              autoFocus
                            />
                            <input
                              type="text"
                              defaultValue={assistant.role}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                              onBlur={(e) => updateAssistant(assistant.id, 'role', e.target.value)}
                            />
                            <textarea
                              defaultValue={assistant.description}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                              rows={2}
                              onBlur={(e) =>
                                updateAssistant(assistant.id, 'description', e.target.value)
                              }
                            />
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-center gap-2">
                              <h4
                                className={`font-medium cursor-pointer hover:text-purple-600 ${
                                  assistant.isUserCustomized ? 'text-purple-700' : 'text-gray-900'
                                }`}
                                onDoubleClick={() => setEditingAssistant(assistant.id)}
                              >
                                {assistant.name}
                                {assistant.isUserCustomized && (
                                  <span className="text-purple-500 ml-1">✏️</span>
                                )}
                              </h4>
                              <span className="text-xs text-gray-500">• {assistant.role}</span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{assistant.description}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <div className="flex flex-wrap gap-1">
                                {assistant.specialties.slice(0, 2).map((specialty, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded"
                                  >
                                    {specialty}
                                  </span>
                                ))}
                                {assistant.specialties.length > 2 && (
                                  <span className="text-xs text-gray-500">
                                    +{assistant.specialties.length - 2} more
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Status & Actions */}
                    <div className="flex items-start gap-2 ml-3">
                      {/* Status Badge */}
                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium border flex items-center gap-1 ${getStatusColor(assistant.status)}`}
                        >
                          {getStatusIcon(assistant.status)}
                          {assistant.status.replace('_', ' ')}
                        </span>

                        {/* Confidence Badge */}
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${getConfidenceColor(assistant.confidence)}`}
                        >
                          {getConfidenceLabel(assistant.confidence)}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        {assistant.status === 'ready' && (
                          <button
                            onClick={() => testAssistant(assistant.id)}
                            disabled={testingAssistant === assistant.id}
                            className="p-1 text-gray-400 hover:text-purple-600 disabled:opacity-50"
                            title="Test assistant"
                          >
                            {testingAssistant === assistant.id ? (
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                              >
                                <Settings className="w-3 h-3" />
                              </motion.div>
                            ) : (
                              <Play className="w-3 h-3" />
                            )}
                          </button>
                        )}
                        <button
                          onClick={() => setEditingAssistant(assistant.id)}
                          className="p-1 text-gray-400 hover:text-purple-600"
                          title="Edit assistant"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeAssistant(assistant.id)}
                          className="p-1 text-gray-400 hover:text-purple-600"
                          title="Remove assistant"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  <AnimatePresence>
                    {assistant.isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-3 border-t border-gray-200"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Specialties */}
                          <div>
                            <h5 className="text-sm font-medium text-gray-900 mb-2">
                              Specializes in:
                            </h5>
                            <div className="space-y-1">
                              {assistant.specialties.map((specialty, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-2 text-sm text-gray-600"
                                >
                                  <Lightbulb className="w-3 h-3" />
                                  <span>{specialty}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Personality & Rules */}
                          <div>
                            <h5 className="text-sm font-medium text-gray-900 mb-2">
                              Assistant info:
                            </h5>
                            <div className="space-y-1 text-sm text-gray-600">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded ${getPersonalityColor(assistant.personality)}`}
                                >
                                  {assistant.personality}
                                </span>
                                <span>personality</span>
                              </div>
                              <div>Helps with {assistant.requirements.length} quality rules</div>
                            </div>
                          </div>
                        </div>

                        {/* Test Chat Preview */}
                        {assistant.status === 'ready' && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <h5 className="text-sm font-medium text-gray-900 mb-2">
                              Example conversation:
                            </h5>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-start gap-2">
                                <span className="font-medium text-purple-600">You:</span>
                                <span className="text-gray-700">
                                  "How do I check if my annotation is accurate enough?"
                                </span>
                              </div>
                              <div className="flex items-start gap-2">
                                <span className="font-medium text-purple-600">
                                  {assistant.name}:
                                </span>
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
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Issues Warning */}
                  {(assistant.status === 'needs_review' || assistant.confidence === 'low') && (
                    <div className="mt-3 p-2 bg-purple-100 rounded border border-purple-200">
                      <p className="text-sm text-purple-800">
                        <strong>Needs attention:</strong>{' '}
                        {assistant.confidence === 'low'
                          ? 'This assistant needs more training before it can help reliably.'
                          : 'Please review and approve this assistant before your team can use it.'}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Actions */}
          <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="flex items-center gap-4 text-sm text-gray-600">
              {customizedAssistants > 0 && (
                <span className="flex items-center gap-1">
                  <Edit2 className="w-4 h-4 text-purple-600" />
                  {customizedAssistants} assistants customized
                </span>
              )}
              {assistantsWithIssues > 0 && (
                <span className="flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 text-purple-500" />
                  {assistantsWithIssues} need review
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setAssistants(mockAssistants)}
                className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors">
                Export Team
              </button>
            </div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Team Status */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Team Status</h4>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total assistants</span>
                <span className="font-medium text-gray-900">{assistants.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Ready to help</span>
                <span className="font-medium text-purple-600">{readyAssistants}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">In training</span>
                <span className="font-medium text-purple-600">
                  {
                    assistants.filter((a) => a.status === 'training' || a.status === 'testing')
                      .length
                  }
                </span>
              </div>
              {assistantsWithIssues > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Need review</span>
                  <span className="font-medium text-purple-600">{assistantsWithIssues}</span>
                </div>
              )}
            </div>

            {assistantsWithIssues === 0 ? (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 text-purple-700">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Team ready!</span>
                </div>
                <p className="text-sm text-purple-600 mt-1">
                  All assistants are trained and ready to help your team.
                </p>
              </div>
            ) : (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 text-purple-700">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Almost ready!</span>
                </div>
                <p className="text-sm text-purple-600 mt-1">
                  {assistantsWithIssues} assistants need your review before going live.
                </p>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Quick Actions</h4>

            <div className="space-y-2">
              <button className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2">
                <Play className="w-4 h-4" />
                Test All Assistants
              </button>
              <button className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Chat with Team
              </button>
              <button className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Team Settings
              </button>
            </div>
          </div>

          {/* Coverage Info */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Rule Coverage</h4>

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
          </div>

          {/* Next Steps */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-50 rounded-xl p-6">
            <h4 className="font-semibold text-gray-900 mb-2">What's Next?</h4>
            <p className="text-sm text-gray-700 mb-3">
              Now we'll look for patterns in your quality rules to make the assistants even smarter.
            </p>
            <button className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
              Find Quality Patterns →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LLMPersonasShowcaseNew;
