import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Brain, User, MessageCircle, FileText, CheckCircle2, AlertTriangle,
  Edit3, Save, X, Plus, ArrowRight, Eye, Clock, Shield, Target,
  Zap, RefreshCw, History, Settings, ChevronDown, ChevronRight,
  ThumbsUp, ThumbsDown, HelpCircle, Lightbulb, Star, Search,
  BarChart3, Users, TrendingUp, GitBranch, Bell, Play, Cpu
} from 'lucide-react';

import { Button } from '../ui/buttons/Button';

// Project context and stages
type QualityStage = 'discovery' | 'completion' | 'refinement' | 'deploy';

interface ProjectContext {
  name: string;
  type: string;
  clientName: string;
  domain: string;
  guidelinesProcessed: boolean;
}

// AI-extracted rules (from guidelines)
const aiExtractedRules = [
  {
    id: 'ai-rule-001',
    source: 'extracted',
    name: 'High-Quality X-Ray Images',
    userFriendlyName: 'High-Quality X-Ray Images',
    userFriendlyDescription: 'Make sure X-ray images are clear enough for diagnosis',
    description: 'Make sure X-ray images are clear enough for diagnosis',
    whatItChecks: 'Image resolution and clarity',
    whenItApplies: 'Every X-ray image uploaded to the system',
    businessImpact: 'Prevents misdiagnosis due to poor image quality',
    validationType: 'Binary (Pass/Fail)',
    automationLevel: '70%',
    simpleRule: 'If image is at least 1024x1024 pixels → PASS, otherwise → FAIL',
    priority: 'high',
    category: 'image_quality',
    domain: 'Medical Imaging',
    userFeedback: null,
    examples: [
      { scenario: '2048x2048 pixel chest X-ray', result: 'PASS', reason: 'Meets minimum resolution' },
      { scenario: '512x512 pixel dental X-ray', result: 'FAIL', reason: 'Too low resolution for diagnosis' }
    ]
  },
  {
    id: 'ai-rule-002',
    source: 'extracted',
    name: 'Patient Privacy Protection',
    userFriendlyName: 'Patient Privacy Protection',
    userFriendlyDescription: 'Ensure patient names and IDs are removed from medical images',
    description: 'Ensure patient names and IDs are removed from medical images',
    whatItChecks: 'Personal information in image metadata',
    whenItApplies: 'Before any image is stored or shared',
    businessImpact: 'Prevents HIPAA violations and protects patient privacy',
    validationType: 'Binary (Pass/Fail)',
    automationLevel: '98%',
    simpleRule: 'If patient name or ID found in image data → REJECT, otherwise → PASS',
    priority: 'critical',
    category: 'compliance',
    domain: 'Medical Imaging',
    userFeedback: null,
    examples: [
      { scenario: 'Image with clean metadata', result: 'PASS', reason: 'No personal information detected' },
      { scenario: 'Image with "John Smith" in header', result: 'REJECT', reason: 'Patient name must be removed' }
    ]
  },
  {
    id: 'ai-rule-003',
    source: 'extracted',
    name: 'Financial Document Accuracy',
    userFriendlyName: 'Financial Document Accuracy',
    userFriendlyDescription: 'Check that scanned financial documents are readable and accurate',
    description: 'Check that scanned financial documents are readable and accurate',
    whatItChecks: 'Text recognition accuracy in financial documents',
    whenItApplies: 'When processing invoices, receipts, or financial statements',
    businessImpact: 'Prevents financial errors and ensures accurate bookkeeping',
    validationType: 'Threshold-based',
    automationLevel: '85%',
    simpleRule: 'If text accuracy ≥95% → Auto-approve, 90-94% → Quick review, <90% → Full review',
    priority: 'high',
    category: 'accuracy',
    domain: 'Financial Documents',
    userFeedback: null,
    examples: [
      { scenario: 'Clear invoice scan (96% accuracy)', result: 'AUTO-APPROVE', reason: 'Exceeds quality threshold' },
      { scenario: 'Blurry receipt (92% accuracy)', result: 'QUICK REVIEW', reason: 'Needs human verification' },
      { scenario: 'Damaged document (85% accuracy)', result: 'FULL REVIEW', reason: 'Too many unclear sections' }
    ]
  },
  {
    id: 'ai-rule-004',
    source: 'extracted',
    name: 'Product Listing Quality',
    userFriendlyName: 'Product Listing Quality',
    userFriendlyDescription: 'Ensure e-commerce product listings have all required information',
    description: 'Ensure e-commerce product listings have all required information',
    whatItChecks: 'Completeness of product title, description, price, and images',
    whenItApplies: 'When new products are added to the online store',
    businessImpact: 'Improves customer experience and reduces returns',
    validationType: 'Multi-criteria',
    automationLevel: '90%',
    simpleRule: 'Must have: Title + Description + Price + At least 1 image + Valid category',
    priority: 'medium',
    category: 'completeness',
    domain: 'E-commerce',
    userFeedback: null,
    examples: [
      { scenario: 'Complete product listing', result: 'PUBLISH', reason: 'All required fields present' },
      { scenario: 'Missing product price', result: 'HOLD', reason: 'Price is required for publication' },
      { scenario: 'No product images', result: 'REJECT', reason: 'At least one image is mandatory' }
    ]
  },
  {
    id: 'ai-rule-005',
    source: 'extracted',
    name: 'Customer Support Quality',
    userFriendlyName: 'Customer Support Quality',
    userFriendlyDescription: 'Make sure customer support responses are helpful and professional',
    description: 'Make sure customer support responses are helpful and professional',
    whatItChecks: 'Tone, helpfulness, and resolution of customer support responses',
    whenItApplies: 'Before sending responses to customers',
    businessImpact: 'Maintains customer satisfaction and brand reputation',
    validationType: 'Multi-criteria',
    automationLevel: '65%',
    simpleRule: 'Must pass ALL checks: Professional tone + Addresses issue + No inappropriate content',
    priority: 'medium',
    category: 'communication',
    domain: 'Customer Support',
    userFeedback: null,
    examples: [
      { scenario: 'Polite, helpful response', result: 'SEND', reason: 'Meets all quality criteria' },
      { scenario: 'Rude or dismissive tone', result: 'REVISE', reason: 'Tone needs improvement' },
      { scenario: 'Inappropriate language detected', result: 'BLOCK', reason: 'Violates communication policy' }
    ]
  }
];

// Smart suggestions based on project domain
const smartSuggestions = [
  {
    id: 'suggestion-001',
    name: 'Team Consensus Validation',
    description: 'Require multiple radiologist agreement for complex cases',
    category: 'Team Quality',
    icon: <Users className="w-6 h-6 text-purple-600" />,
    businessImpact: 'Reduces individual bias in diagnostic annotations',
    reasoning: 'Medical imaging projects typically need consensus validation for edge cases',
    confidence: 'High',
    industryStandard: true,
    automationLevel: '80%',
    components: ['Team Input', 'Consensus Logic', 'Expert Escalation']
  },
  {
    id: 'suggestion-002',
    name: 'Performance Monitoring',
    description: 'Track annotation speed and quality trends over time',
    category: 'Performance',
    icon: <TrendingUp className="w-6 h-6 text-purple-600" />,
    businessImpact: 'Prevents quality degradation through early intervention',
    reasoning: 'Large medical annotation projects benefit from continuous performance monitoring',
    confidence: 'Medium',
    industryStandard: true,
    automationLevel: '95%',
    components: ['Time Tracking', 'Trend Analysis', 'Alert System']
  },
  {
    id: 'suggestion-003',
    name: 'Data Completeness Check',
    description: 'Ensure all required medical annotations are present',
    category: 'Data Quality',
    icon: <CheckCircle2 className="w-6 h-6 text-purple-600" />,
    businessImpact: 'Prevents incomplete deliverables to medical AI teams',
    reasoning: 'Medical AI training requires complete annotation sets',
    confidence: 'High',
    industryStandard: true,
    automationLevel: '98%',
    components: ['Field Validation', 'Completeness Gate', 'Missing Data Alert']
  }
];

const mockProjectContext: ProjectContext = {
  name: 'Medical Imaging Quality System',
  type: 'Medical Image Annotation',
  clientName: 'Johns Hopkins Medical AI',
  domain: 'Medical Imaging',
  guidelinesProcessed: true
};

export const QualitySystemBuilder: React.FC = () => {
  const [currentStage, setCurrentStage] = useState<QualityStage>('discovery');
  const [projectContext] = useState(mockProjectContext);
  const [aiRules, setAiRules] = useState(aiExtractedRules);
  const [selectedSuggestions, setSelectedSuggestions] = useState<string[]>([]);
  const [customRules, setCustomRules] = useState<any[]>([]);
  const [hoveredRule, setHoveredRule] = useState<string | null>(null);
  const [hoveredSuggestion, setHoveredSuggestion] = useState<string | null>(null);
  const [selectedRule, setSelectedRule] = useState<string | null>(null);
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(null);
  const [showSidePanel, setShowSidePanel] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRule, setEditingRule] = useState<{ id: string; type: 'ai' | 'suggestion' } | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePosition({ x: e.clientX, y: e.clientY });
  };

  const handleRuleHover = (ruleId: string, e: React.MouseEvent) => {
    setHoveredRule(ruleId);
    handleMouseMove(e);
  };

  const handleSuggestionHover = (suggestionId: string, e: React.MouseEvent) => {
    setHoveredSuggestion(suggestionId);
    handleMouseMove(e);
  };

  const handleRuleClick = (ruleId: string) => {
    setSelectedRule(ruleId);
    setSelectedSuggestion(null);
    setShowSidePanel(true);
  };

  const handleSuggestionClick = (suggestionId: string) => {
    setSelectedSuggestion(suggestionId);
    setSelectedRule(null);
    setShowSidePanel(true);
  };

  const approveAiRule = (ruleId: string) => {
    setAiRules(prev => prev.map(rule =>
      rule.id === ruleId ? { ...rule, userFeedback: 'approve' } : rule
    ));
  };

  const addSuggestion = (suggestionId: string) => {
    setSelectedSuggestions(prev => [...prev, suggestionId]);
  };

  const customizeRule = (ruleId: string, ruleType: 'ai' | 'suggestion') => {
    setEditingRule({ id: ruleId, type: ruleType });
    setShowEditModal(true);
  };

  const createCustomRule = () => {
    alert(`Opening Visual Quality Rule Designer\n\nThis would launch a drag-and-drop interface to create custom rules:\n\n🎯 Rule Designer Features:\n- Visual workflow builder\n- Condition logic editor\n- Threshold configuration\n- Automation settings\n- Test simulation\n- Preview & validation\n\nYou'd be able to build rules like:\n- "Flag if accuracy < 95% AND difficulty > 7"\n- "Escalate if confidence score below threshold"\n- "Custom quality gates for client requirements"`);
  };

  const getStageProgress = () => {
    const approvedRules = aiRules.filter(r => r.userFeedback === 'approve').length;
    const totalAiRules = aiRules.length;

    switch (currentStage) {
      case 'discovery':
        return (approvedRules / totalAiRules) * 100;
      case 'completion':
        return selectedSuggestions.length > 0 ? 100 : 0;
      case 'refinement':
        return 100; // Assume refinement is complete for demo
      case 'deploy':
        return 100;
      default:
        return 0;
    }
  };

  const canProceedToNext = () => {
    switch (currentStage) {
      case 'discovery':
        return aiRules.some(r => r.userFeedback === 'approve');
      case 'completion':
        return true; // Can proceed even without adding suggestions
      case 'refinement':
        return true;
      case 'deploy':
        return false; // Final stage
      default:
        return false;
    }
  };

  const proceedToNextStage = () => {
    const stages: QualityStage[] = ['discovery', 'completion', 'refinement', 'deploy'];
    const currentIndex = stages.indexOf(currentStage);
    if (currentIndex < stages.length - 1) {
      setCurrentStage(stages[currentIndex + 1]);
      setShowSidePanel(false);
    }
  };

  const getResultIcon = (result: string) => {
    const resultLower = result.toLowerCase();
    if (resultLower.includes('pass') || resultLower.includes('send') || resultLower.includes('publish') || resultLower.includes('auto-approve')) {
      return <CheckCircle2 className="w-4 h-4 text-green-600" />;
    } else if (resultLower.includes('review') || resultLower.includes('quick') || resultLower.includes('full')) {
      return <Eye className="w-4 h-4 text-blue-600" />;
    } else if (resultLower.includes('revise') || resultLower.includes('hold')) {
      return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
    } else if (resultLower.includes('fail') || resultLower.includes('reject') || resultLower.includes('block')) {
      return <X className="w-4 h-4 text-red-600" />;
    }
    return <Clock className="w-4 h-4 text-gray-600" />;
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden" onMouseMove={handleMouseMove}>
      {/* Header with Progress */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Shield className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">{projectContext.name}</h1>
              <p className="text-sm text-gray-600">{projectContext.clientName} • {projectContext.type}</p>
            </div>
          </div>

          {/* Stage Progress */}
          <div className="flex items-center gap-6">
            {/* Stage Indicators */}
            <div className="flex items-center gap-2">
              {[
                { key: 'discovery', label: 'Discovery', icon: Search },
                { key: 'completion', label: 'Completion', icon: Plus },
                { key: 'refinement', label: 'Refinement', icon: Edit3 },
                { key: 'deploy', label: 'Deploy', icon: Play }
              ].map((stage, index) => {
                const isActive = currentStage === stage.key;
                const isCompleted = ['discovery', 'completion', 'refinement', 'deploy'].indexOf(currentStage) > index;

                return (
                  <React.Fragment key={stage.key}>
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                        isActive ? 'bg-purple-600 text-white' :
                        isCompleted ? 'bg-gray-600 text-white' :
                        'bg-gray-200 text-gray-400'
                      }`}>
                        {React.createElement(stage.icon, { className: 'w-4 h-4' })}
                      </div>
                      <span className={`text-sm font-medium ${
                        isActive ? 'text-purple-600' :
                        isCompleted ? 'text-gray-600' :
                        'text-gray-400'
                      }`}>
                        {stage.label}
                      </span>
                    </div>
                    {index < 3 && (
                      <ArrowRight className="w-4 h-4 text-gray-300" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Next Stage Button */}
            {canProceedToNext() && (
              <Button
                onClick={proceedToNextStage}
                variant="primary"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Continue
              </Button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
            <span>Stage Progress</span>
            <span>{Math.round(getStageProgress())}% complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-purple-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${getStageProgress()}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {/* Stage 1: Smart Quality Assistant */}
            {currentStage === 'discovery' && (
              <motion.div
                key="discovery"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full flex"
              >
                {/* Left Panel: Rules List */}
                <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Lightbulb className="h-6 w-6 text-purple-600" />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold text-gray-900">Smart Quality Review</h2>
                        <p className="text-sm text-gray-600">Review AI-extracted rules</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6">
                    <div className="mb-4">
                      <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Brain className="w-4 h-4 text-purple-600" />
                        Quality Rules from Your Guidelines
                      </h3>
                      <p className="text-xs text-gray-600 mb-4">
                        Hover to see preview, click to review in detail
                      </p>

                      {/* Rules with Purple Line Icons */}
                      <div className="relative">
                        {/* Progress Line */}
                        <div className="absolute left-6 top-0 w-0.5 h-full bg-gray-200" />
                        <div
                          className="absolute left-6 top-0 w-0.5 bg-purple-600 transition-all duration-500"
                          style={{ height: `${((aiRules.filter(r => r.userFeedback === 'approve').length) / aiRules.length) * 100}%` }}
                        />

                        <div className="space-y-4">
                          {aiRules.map((rule, idx) => (
                            <div
                              key={rule.id}
                              className="relative flex items-start gap-4 cursor-pointer group"
                              onMouseEnter={(e) => handleRuleHover(rule.id, e)}
                              onMouseLeave={() => setHoveredRule(null)}
                              onClick={() => handleRuleClick(rule.id)}
                            >
                              {/* Purple Circle Icon */}
                              <div className={`
                                relative z-10 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0
                                ${rule.userFeedback === 'approve' ? 'bg-purple-600' : 'bg-white border-2 border-purple-300'}
                                group-hover:scale-110 transition-all duration-200 group-hover:border-purple-600
                                ${selectedRule === rule.id ? 'bg-purple-600 border-purple-600' : ''}
                              `}>
                                {rule.priority === 'critical' ? (
                                  <Shield className={`w-6 h-6 ${rule.userFeedback === 'approve' || selectedRule === rule.id ? 'text-white' : 'text-purple-600'}`} />
                                ) : rule.category === 'image_quality' ? (
                                  <Eye className={`w-6 h-6 ${rule.userFeedback === 'approve' || selectedRule === rule.id ? 'text-white' : 'text-purple-600'}`} />
                                ) : rule.category === 'accuracy' ? (
                                  <Target className={`w-6 h-6 ${rule.userFeedback === 'approve' || selectedRule === rule.id ? 'text-white' : 'text-purple-600'}`} />
                                ) : rule.category === 'completeness' ? (
                                  <CheckCircle2 className={`w-6 h-6 ${rule.userFeedback === 'approve' || selectedRule === rule.id ? 'text-white' : 'text-purple-600'}`} />
                                ) : (
                                  <MessageCircle className={`w-6 h-6 ${rule.userFeedback === 'approve' || selectedRule === rule.id ? 'text-white' : 'text-purple-600'}`} />
                                )}
                              </div>

                              {/* Rule Content */}
                              <div className={`
                                flex-1 min-w-0 p-3 rounded-lg border transition-all duration-200
                                ${selectedRule === rule.id ? 'bg-purple-50 border-purple-300 shadow-sm' : 'bg-white border-gray-200 group-hover:border-purple-300 group-hover:bg-purple-50'}
                              `}>
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-gray-900 text-sm truncate">{rule.userFriendlyName || rule.name}</h4>
                                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">{rule.userFriendlyDescription || rule.description}</p>
                                  </div>

                                  {/* Status Badge */}
                                  {rule.userFeedback && (
                                    <div className="ml-2 flex-shrink-0">
                                      {rule.userFeedback === 'approve' && (
                                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                                          <CheckCircle2 className="w-3 h-3" />
                                          Approved
                                        </span>
                                      )}
                                      {rule.userFeedback === 'needs_work' && (
                                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                                          <AlertTriangle className="w-3 h-3" />
                                          Revision
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>

                                {/* Domain & Automation */}
                                <div className="flex items-center justify-between">
                                  <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">
                                    {rule.domain || rule.category}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {rule.automationLevel} automated
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

                {/* Right Panel: Detailed Review */}
                <div className="flex-1 bg-white relative">
                    {selectedRule ? (
                      (() => {
                        const rule = aiRules.find(r => r.id === selectedRule);
                        if (!rule) return null;

                        return (
                          <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                              <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-1">{rule.userFriendlyName || rule.name}</h2>
                                <p className="text-gray-600">{rule.userFriendlyDescription || rule.description}</p>
                              </div>
                              <Button
                                onClick={() => setSelectedRule(null)}
                                variant="ghost"
                                size="icon"
                                className="h-9 w-9"
                              >
                                <X className="w-5 h-5 text-gray-400" />
                              </Button>
                            </div>

                            {/* What This Rule Does */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                              <div className="p-4 bg-purple-50 rounded-lg">
                                <h3 className="text-sm font-semibold text-purple-900 mb-2 flex items-center gap-2">
                                  <Search className="w-4 h-4" />
                                  What it checks
                                </h3>
                                <p className="text-sm text-purple-800">{rule.whatItChecks || 'Validates rule compliance'}</p>
                              </div>
                              <div className="p-4 bg-purple-50 rounded-lg">
                                <h3 className="text-sm font-semibold text-purple-900 mb-2 flex items-center gap-2">
                                  <Clock className="w-4 h-4" />
                                  When it applies
                                </h3>
                                <p className="text-sm text-purple-800">{rule.whenItApplies || 'During quality validation'}</p>
                              </div>
                            </div>

                            {/* Business Impact */}
                            <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                              <h3 className="text-sm font-semibold text-purple-900 mb-2 flex items-center gap-2">
                                <Target className="w-4 h-4" />
                                Why this matters
                              </h3>
                              <p className="text-sm text-purple-800">{rule.businessImpact || 'Ensures quality standards are maintained'}</p>
                            </div>

                            {/* Simple Rule Logic */}
                            <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                              <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                How it works (in plain English)
                              </h3>
                              <p className="text-sm text-gray-800 font-mono bg-white p-3 rounded border">{rule.simpleRule || 'Automated validation logic based on your guidelines'}</p>
                            </div>

                            {/* Examples */}
                            <div className="mb-6">
                              <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                <Lightbulb className="w-4 h-4" />
                                Examples
                              </h3>
                              <div className="space-y-3">
                                {(rule.examples || [
                                  { scenario: 'Standard case', result: 'PASS', reason: 'Meets all criteria' },
                                  { scenario: 'Edge case', result: 'REVIEW', reason: 'Requires human verification' }
                                ]).map((example, idx) => (
                                  <div key={idx} className="p-3 border border-gray-200 rounded-lg">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-sm font-medium text-gray-900">{example.scenario}</span>
                                      <div className="flex items-center gap-2">
                                        {getResultIcon(example.result)}
                                        <span className="text-sm font-medium">{example.result}</span>
                                      </div>
                                    </div>
                                    <p className="text-xs text-gray-600">{example.reason}</p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Review Actions */}
                            <div className="flex items-center gap-3">
                              <Button
                                onClick={() => approveAiRule(rule.id)}
                                variant="primary"
                                leftIcon={<ThumbsUp className="w-4 h-4" />}
                              >
                                This looks perfect!
                              </Button>
                              <Button
                                onClick={() => setShowChat(true)}
                                variant="outline"
                                leftIcon={<MessageCircle className="w-4 h-4" />}
                              >
                                Let me suggest changes
                              </Button>

                              <Button
                                onClick={() => {
                                  setAiRules(prev => prev.map(r =>
                                    r.id === rule.id ? { ...r, userFeedback: 'confused' } : r
                                  ));
                                }}
                                variant="outline"
                                leftIcon={<HelpCircle className="w-4 h-4" />}
                                className="border-purple-300 text-purple-700 hover:bg-purple-50"
                              >
                                I'm confused about this
                              </Button>
                            </div>

                            {/* Suggestion Input (if needs work or confused) */}
                            {(rule.userFeedback === 'needs_work' || rule.userFeedback === 'confused') && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="mt-4 p-4 bg-white border border-gray-200 rounded-lg"
                              >
                                <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                                  <MessageCircle className="w-4 h-4 text-purple-600" />
                                  Tell me what you'd like to change in plain English:
                                </h4>
                                <textarea
                                  placeholder="e.g., 'This should also check for blur, not just size' or 'Make it less strict for emergency cases' or 'Add an exception for pediatric patients'"
                                  className="w-full p-3 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                  rows={3}
                                />
                                <div className="flex items-center gap-2 mt-3">
                                  <Button variant="primary" size="sm">
                                    Submit Feedback
                                  </Button>
                                  <Button
                                    onClick={() => {
                                      setAiRules(prev => prev.map(r =>
                                        r.id === rule.id ? { ...r, userFeedback: null } : r
                                      ));
                                    }}
                                    variant="secondary"
                                    size="sm"
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </motion.div>
                            )}
                          </div>
                        );
                      })()
                    ) : (
                      <div className="p-8 text-center">
                        <div className="max-w-md mx-auto">
                          <Lightbulb className="w-16 h-16 text-purple-600 mx-auto mb-4" />
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            Review Your Quality Rules
                          </h3>
                          <p className="text-gray-600 mb-6">
                            Select any rule from the left to review it in plain English.
                            We'll show you exactly what each rule does and provide real examples.
                          </p>
                          <div className="text-sm text-gray-600 space-y-2">
                            <p>• Check if the examples match your expectations</p>
                            <p>• Make sure the business impact is correct</p>
                            <p>• Approve rules that look good to you</p>
                          </div>
                        </div>
                      </div>
                    )}
                </div>
              </motion.div>
            )}

            {/* Stage 2: Missing Rules */}
            {currentStage === 'missing' && (
              <motion.div
                key="missing"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Add Missing Quality Rules</h2>
                  <p className="text-gray-600">
                    Review your approved rules and add any missing checks based on industry best practices.
                  </p>
                </div>

                {/* Approved Rules Summary */}
                <div className="mb-8 p-6 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-purple-900">Your Approved Rules</h3>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-purple-600" />
                      <span className="text-sm font-medium text-purple-700">
                        {aiRules.filter(r => r.userFeedback === 'approve').length} approved
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {aiRules.filter(r => r.userFeedback === 'approve').map((rule) => (
                      <div key={rule.id} className="flex items-center gap-3 text-sm text-purple-800">
                        <CheckCircle2 className="w-4 h-4 text-purple-600 flex-shrink-0" />
                        <span>{rule.userFriendlyName || rule.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action to proceed */}
                <div className="flex items-center justify-between p-6 bg-white rounded-lg border border-gray-200">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">Ready to Build Your System</h3>
                    <p className="text-sm text-purple-700 mt-1">
                      {canProceedToNext()
                        ? "Ready to complete your quality system with additional checks"
                        : "Approve at least one rule to continue"
                      }
                    </p>
                  </div>
                  {canProceedToNext() && (
                    <Button
                      onClick={proceedToNextStage}
                      variant="primary"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Add Missing Rules
                    </Button>
                  )}
                </div>

                {/* Stage Summary */}
                <div className="mt-8 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-purple-900">
                        {aiRules.filter(r => r.userFeedback === 'approve').length} of {aiRules.length} rules approved
                      </h3>
                      <p className="text-sm text-purple-700 mt-1">
                        {canProceedToNext()
                          ? "Ready to complete your quality system with additional checks"
                          : "Approve at least one rule to continue"
                        }
                      </p>
                    </div>
                    {canProceedToNext() && (
                      <Button
                        onClick={proceedToNextStage}
                        variant="primary"
                        rightIcon={<ArrowRight className="w-4 h-4" />}
                      >
                        Add Missing Rules
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Stage 3: System Completion */}
            {currentStage === 'completion' && (
              <motion.div
                key="completion"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Quality System</h2>
                  <p className="text-gray-600">
                    Based on {projectContext.domain.toLowerCase()} projects, here are additional quality checks you might need.
                    Add any that make sense for your workflow.
                  </p>
                </div>

                {/* Smart Suggestions */}
                <div className="space-y-4 mb-8">
                  {smartSuggestions.map((suggestion) => {
                    const isSelected = selectedSuggestions.includes(suggestion.id);

                    return (
                      <div
                        key={suggestion.id}
                        className="relative flex items-start gap-4 cursor-pointer group"
                        onMouseEnter={(e) => handleSuggestionHover(suggestion.id, e)}
                        onMouseLeave={() => setHoveredSuggestion(null)}
                        onClick={() => handleSuggestionClick(suggestion.id)}
                      >
                        {/* Suggestion Icon */}
                        <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                          isSelected
                            ? 'bg-purple-600 text-white'
                            : 'bg-white border-2 border-purple-300 group-hover:border-purple-600 group-hover:scale-110'
                        }`}>
                          {suggestion.icon}
                        </div>

                        {/* Suggestion Content */}
                        <div className={`flex-1 min-w-0 p-4 rounded-lg border transition-all duration-200 ${
                          selectedSuggestion === suggestion.id
                            ? 'bg-purple-50 border-purple-300 shadow-sm'
                            : 'bg-white border-gray-200 group-hover:border-purple-300 group-hover:bg-purple-50'
                        }`}>
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-gray-900 text-sm">{suggestion.name}</h4>
                                {suggestion.industryStandard && (
                                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">
                                    Industry Standard
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-600 line-clamp-2">{suggestion.description}</p>
                            </div>

                            {/* Quick Add Button */}
                            {!isSelected ? (
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addSuggestion(suggestion.id);
                                }}
                                variant="secondary"
                                size="sm"
                                leftIcon={<Plus className="w-3 h-3" />}
                                className="ml-2 flex-shrink-0 text-xs bg-purple-100 text-purple-700 hover:bg-purple-200"
                              >
                                Add
                              </Button>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                                <CheckCircle2 className="w-3 h-3" />
                                Added
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>{suggestion.category}</span>
                            <span>•</span>
                            <span>{suggestion.confidence} confidence</span>
                            <span>•</span>
                            <span className="text-purple-600 font-medium">Click for details →</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Custom Rule Option */}
                <div className="mb-8">
                  <Button
                    onClick={createCustomRule}
                    variant="outline"
                    className="w-full p-4 border-2 border-dashed border-purple-300 text-purple-600 hover:border-purple-600 hover:bg-purple-50 flex-col h-auto"
                  >
                    <Plus className="w-5 h-5 mx-auto mb-2" />
                    <span className="text-sm font-medium">Create Custom Quality Rule</span>
                    <p className="text-xs text-gray-500 mt-1">Build your own rule with the visual designer</p>
                  </Button>
                </div>

                {/* Stage Summary */}
                <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-purple-900">
                        System Enhancement: {selectedSuggestions.length} additional rules added
                      </h3>
                      <p className="text-sm text-purple-700 mt-1">
                        Your quality system is ready for refinement and deployment
                      </p>
                    </div>
                    <Button
                      onClick={proceedToNextStage}
                      variant="primary"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Refine Rules
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Stage 4: Rule Refinement */}
            {currentStage === 'refinement' && (
              <motion.div
                key="refinement"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Rule Refinement</h2>
                  <p className="text-gray-600">
                    Fine-tune your quality rules. Simple adjustments can be made inline,
                    while complex logic changes open the visual designer.
                  </p>
                </div>

                {/* Rule List for Refinement */}
                <div className="space-y-6">
                  {/* AI Rules */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Brain className="w-5 h-5 text-purple-600" />
                      Rules from Guidelines ({aiRules.filter(r => r.userFeedback === 'approve').length})
                    </h3>

                    <div className="space-y-3">
                      {aiRules.filter(r => r.userFeedback === 'approve').map((rule) => (
                        <div key={rule.id} className="p-4 bg-white border border-gray-200 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{rule.name}</h4>
                            <div className="flex items-center gap-2">
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  customizeRule(rule.id, 'ai');
                                }}
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-gray-400 hover:text-purple-600"
                                title="Customize this rule"
                              >
                                <Edit3 className="w-4 h-4" />
                              </Button>
                              <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                                Ready
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{rule.simpleRule}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>{rule.validationType}</span>
                            <span>•</span>
                            <span>{rule.automationLevel} automated</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Added Suggestions */}
                  {selectedSuggestions.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Plus className="w-5 h-5 text-purple-600" />
                        Added Quality Checks ({selectedSuggestions.length})
                      </h3>

                      <div className="space-y-3">
                        {selectedSuggestions.map((suggestionId) => {
                          const suggestion = smartSuggestions.find(s => s.id === suggestionId);
                          if (!suggestion) return null;

                          return (
                            <div key={suggestion.id} className="p-4 bg-white border border-gray-200 rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium text-gray-900">{suggestion.name}</h4>
                                <div className="flex items-center gap-2">
                                  <Button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      customizeRule(suggestion.id, 'suggestion');
                                    }}
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 text-gray-400 hover:text-purple-600"
                                    title="Configure this quality check"
                                  >
                                    <Settings className="w-4 h-4" />
                                  </Button>
                                  <span className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded-full">
                                    Configurable
                                  </span>
                                </div>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{suggestion.description}</p>
                              <div className="flex items-center gap-4 text-xs text-gray-500">
                                <span>{suggestion.category}</span>
                                <span>•</span>
                                <span>{suggestion.automationLevel} automated</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Stage Summary */}
                <div className="mt-8 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-purple-900">
                        Quality System Ready for Deployment
                      </h3>
                      <p className="text-sm text-purple-700 mt-1">
                        {aiRules.filter(r => r.userFeedback === 'approve').length + selectedSuggestions.length} total rules configured and tested
                      </p>
                    </div>
                    <Button
                      onClick={proceedToNextStage}
                      variant="primary"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Deploy System
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Stage 5: Deploy */}
            {currentStage === 'deploy' && (
              <motion.div
                key="deploy"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="mb-8 text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-purple-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Quality System Deployment</h2>
                  <p className="text-gray-600">
                    Your complete quality management system is ready to ensure consistent,
                    high-quality annotations for {projectContext.clientName}.
                  </p>
                </div>

                {/* System Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="p-6 bg-white border border-gray-200 rounded-lg text-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <Brain className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-medium text-gray-900 mb-1">From Guidelines</h3>
                    <p className="text-2xl font-bold text-purple-600">{aiRules.filter(r => r.userFeedback === 'approve').length}</p>
                    <p className="text-xs text-gray-500">AI-extracted rules</p>
                  </div>

                  <div className="p-6 bg-white border border-gray-200 rounded-lg text-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <Target className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-medium text-gray-900 mb-1">Industry Standard</h3>
                    <p className="text-2xl font-bold text-purple-600">{selectedSuggestions.length}</p>
                    <p className="text-xs text-gray-500">Additional quality checks</p>
                  </div>

                  <div className="p-6 bg-white border border-gray-200 rounded-lg text-center">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <Shield className="w-6 h-6 text-gray-600" />
                    </div>
                    <h3 className="font-medium text-gray-900 mb-1">Total System</h3>
                    <p className="text-2xl font-bold text-gray-700">
                      {aiRules.filter(r => r.userFeedback === 'approve').length + selectedSuggestions.length}
                    </p>
                    <p className="text-xs text-gray-500">Quality rules active</p>
                  </div>
                </div>

                {/* Deployment Actions */}
                <div className="space-y-4">
                  <Button
                    variant="primary"
                    size="lg"
                    leftIcon={<Play className="w-5 h-5" />}
                    className="w-full text-lg"
                  >
                    Deploy to Annotation Workflow
                  </Button>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button
                      variant="outline"
                      leftIcon={<FileText className="w-4 h-4" />}
                      className="w-full"
                    >
                      Export Quality Documentation
                    </Button>
                    <Button
                      variant="outline"
                      leftIcon={<Users className="w-4 h-4" />}
                      className="w-full"
                    >
                      Share with Team
                    </Button>
                  </div>
                </div>

                {/* Success Message */}
                <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-purple-600 mt-0.5" />
                    <div>
                      <h3 className="font-medium text-gray-900">
                        Quality System Successfully Built
                      </h3>
                      <p className="text-sm text-gray-700 mt-1">
                        Your annotation workflow now has comprehensive quality controls that will ensure
                        consistent, high-quality results for {projectContext.clientName}.
                        All rules are configured, tested, and ready for production use.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Side Panel */}
        <AnimatePresence>
          {showSidePanel && (selectedRule || selectedSuggestion) && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black z-40"
                onClick={() => setShowSidePanel(false)}
              />

              {/* Side Panel */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="fixed right-0 top-0 h-full w-96 bg-white shadow-xl z-50 overflow-hidden"
              >
                {/* Animated background pattern */}
                <div className="absolute inset-0 opacity-5">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 2px 2px, #9333ea 1px, transparent 1px)`,
                    backgroundSize: '32px 32px'
                  }} />
                </div>

                <div className="relative h-full overflow-y-auto">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-bold text-gray-900">
                        {selectedRule ? 'Rule Details' : 'Suggestion Details'}
                      </h2>
                      <Button
                        onClick={() => setShowSidePanel(false)}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    </div>

                    {selectedRule && (() => {
                      const rule = aiRules.find(r => r.id === selectedRule);
                      if (!rule) return null;

                      return (
                        <div className="space-y-6">
                          <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-lg bg-purple-100 flex items-center justify-center">
                              {rule.priority === 'critical' ? (
                                <Shield className="w-7 h-7 text-purple-600" />
                              ) : rule.category === 'accuracy' ? (
                                <Target className="w-7 h-7 text-purple-600" />
                              ) : (
                                <Eye className="w-7 h-7 text-purple-600" />
                              )}
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">{rule.name}</h3>
                              <p className="text-sm text-gray-600 mt-1">{rule.description}</p>
                              <div className="mt-3 flex items-center gap-2">
                                <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">{rule.category}</span>
                                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">{rule.validationType}</span>
                              </div>
                            </div>
                          </div>

                          {/* What it checks / When it applies */}
                          <div className="grid grid-cols-1 gap-4">
                            <div className="p-4 bg-purple-50 rounded-lg">
                              <h3 className="text-sm font-semibold text-purple-900 mb-2 flex items-center gap-2">
                                <Search className="w-4 h-4" />
                                What it checks
                              </h3>
                              <p className="text-sm text-purple-800">{rule.whatItChecks}</p>
                            </div>
                            <div className="p-4 bg-purple-50 rounded-lg">
                              <h3 className="text-sm font-semibold text-purple-900 mb-2 flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                When it applies
                              </h3>
                              <p className="text-sm text-purple-800">{rule.whenItApplies}</p>
                            </div>
                          </div>

                          {/* Business Impact */}
                          <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                            <h3 className="text-sm font-semibold text-purple-900 mb-2 flex items-center gap-2">
                              <Target className="w-4 h-4" />
                              Business Impact
                            </h3>
                            <p className="text-sm text-purple-800">{rule.businessImpact}</p>
                          </div>

                          {/* Examples */}
                          <div>
                            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                              <Lightbulb className="w-4 h-4" />
                              Examples
                            </h3>
                            <div className="space-y-2">
                              {rule.examples.map((example, idx) => (
                                <div key={idx} className="p-3 border border-gray-200 rounded-lg">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm font-medium text-gray-900">{example.scenario}</span>
                                    <div className="flex items-center gap-2">
                                      {getResultIcon(example.result)}
                                      <span className="text-sm font-medium">{example.result}</span>
                                    </div>
                                  </div>
                                  <p className="text-xs text-gray-600">{example.reason}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="space-y-3">
                            {rule.userFeedback !== 'approve' ? (
                              <Button
                                onClick={() => approveAiRule(rule.id)}
                                variant="primary"
                                leftIcon={<ThumbsUp className="w-4 h-4" />}
                                className="w-full"
                              >
                                Approve This Rule
                              </Button>
                            ) : (
                              <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-center">
                                <CheckCircle2 className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                                <p className="text-sm font-medium text-gray-900">Rule Approved</p>
                              </div>
                            )}
                            <Button
                              onClick={() => customizeRule(selectedRule!, 'ai')}
                              variant="outline"
                              leftIcon={<Edit3 className="w-4 h-4" />}
                              className="w-full"
                            >
                              Customize Rule
                            </Button>
                          </div>
                        </div>
                      );
                    })()}

                    {selectedSuggestion && (() => {
                      const suggestion = smartSuggestions.find(s => s.id === selectedSuggestion);
                      if (!suggestion) return null;

                      const isAdded = selectedSuggestions.includes(suggestion.id);

                      return (
                        <div className="space-y-6">
                          <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-lg bg-purple-100 flex items-center justify-center">
                              {suggestion.icon}
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">{suggestion.name}</h3>
                              <p className="text-sm text-gray-600 mt-1">{suggestion.description}</p>
                              <div className="mt-3 flex items-center gap-2">
                                <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">{suggestion.category}</span>
                                {suggestion.industryStandard && (
                                  <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">Industry Standard</span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Why we suggest this */}
                          <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                            <h3 className="text-sm font-semibold text-purple-900 mb-2 flex items-center gap-2">
                              <Lightbulb className="w-4 h-4" />
                              Why we suggest this
                            </h3>
                            <p className="text-sm text-purple-800">{suggestion.reasoning}</p>
                          </div>

                          {/* Business Impact */}
                          <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                            <h3 className="text-sm font-semibold text-purple-900 mb-2 flex items-center gap-2">
                              <Target className="w-4 h-4" />
                              Business Impact
                            </h3>
                            <p className="text-sm text-purple-800">{suggestion.businessImpact}</p>
                          </div>

                          {/* Components */}
                          <div>
                            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                              <Cpu className="w-4 h-4" />
                              Components
                            </h3>
                            <div className="space-y-2">
                              {suggestion.components.map((component, idx) => (
                                <div key={idx} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                                  <div className="w-6 h-6 bg-purple-100 rounded flex items-center justify-center">
                                    <span className="text-xs font-bold text-purple-600">{idx + 1}</span>
                                  </div>
                                  <span className="text-sm text-gray-900">{component}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="space-y-3">
                            {!isAdded ? (
                              <Button
                                onClick={() => addSuggestion(suggestion.id)}
                                variant="primary"
                                leftIcon={<Plus className="w-4 h-4" />}
                                className="w-full"
                              >
                                Add to My Project
                              </Button>
                            ) : (
                              <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-center">
                                <CheckCircle2 className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                                <p className="text-sm font-medium text-gray-900">Added to Project</p>
                              </div>
                            )}
                            <Button
                              onClick={() => customizeRule(selectedSuggestion!, 'suggestion')}
                              variant="outline"
                              leftIcon={<Eye className="w-4 h-4" />}
                              className="w-full"
                            >
                              Preview Configuration
                            </Button>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Hover Tooltips */}
      <AnimatePresence>
        {hoveredRule && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed pointer-events-none z-50 bg-white/95 backdrop-blur-sm rounded-xl border border-purple-200 shadow-2xl p-4 max-w-80"
            style={{
              left: Math.min(mousePosition.x + 10, window.innerWidth - 320),
              top: Math.min(mousePosition.y - 100, window.innerHeight - 350),
            }}
          >
            {(() => {
              const rule = aiRules.find(r => r.id === hoveredRule);
              if (!rule) return null;

              return (
                <div>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                      {rule.priority === 'critical' ? (
                        <Shield className="w-5 h-5 text-purple-600" />
                      ) : rule.category === 'accuracy' ? (
                        <Target className="w-5 h-5 text-purple-600" />
                      ) : (
                        <Eye className="w-5 h-5 text-purple-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{rule.name}</h4>
                      <p className="text-sm text-gray-600">{rule.description}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <h5 className="text-xs font-medium text-gray-700 mb-1 flex items-center gap-1">
                        <Search className="w-3 h-3" />
                        What it checks:
                      </h5>
                      <p className="text-xs text-gray-600">{rule.whatItChecks}</p>
                    </div>

                    <div>
                      <h5 className="text-xs font-medium text-gray-700 mb-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        When it applies:
                      </h5>
                      <p className="text-xs text-gray-600">{rule.whenItApplies}</p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">Type: {rule.validationType}</span>
                      <span className="text-gray-500">{rule.automationLevel} automated</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}

        {hoveredSuggestion && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed pointer-events-none z-50 bg-white/95 backdrop-blur-sm rounded-xl border border-purple-200 shadow-2xl p-4 max-w-80"
            style={{
              left: Math.min(mousePosition.x + 10, window.innerWidth - 320),
              top: Math.min(mousePosition.y - 100, window.innerHeight - 350),
            }}
          >
            {(() => {
              const suggestion = smartSuggestions.find(s => s.id === hoveredSuggestion);
              if (!suggestion) return null;

              return (
                <div>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                      {suggestion.icon}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{suggestion.name}</h4>
                      <p className="text-sm text-gray-600">{suggestion.description}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <h5 className="text-xs font-medium text-gray-700 mb-1">Why we suggest this:</h5>
                      <p className="text-xs text-gray-600">{suggestion.reasoning}</p>
                    </div>

                    <div>
                      <h5 className="text-xs font-medium text-gray-700 mb-1">Business impact:</h5>
                      <p className="text-xs text-gray-600">{suggestion.businessImpact}</p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">{suggestion.confidence} confidence</span>
                      <span className="text-gray-500">{suggestion.automationLevel} automated</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Rule Modal */}
      <AnimatePresence>
        {showEditModal && editingRule && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-50"
              onClick={() => setShowEditModal(false)}
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 bg-white rounded-lg shadow-xl z-50"
            >
              {(() => {
                if (editingRule.type === 'ai') {
                  const rule = aiRules.find(r => r.id === editingRule.id);
                  if (!rule) return null;

                  return (
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">Customize Rule</h3>
                        <Button
                          onClick={() => setShowEditModal(false)}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-5 h-5" />
                        </Button>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium text-purple-900 mb-2">{rule.name}</h4>
                          <p className="text-sm text-gray-600 mb-4">{rule.simpleRule}</p>
                        </div>

                        {/* Threshold Adjustment */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Quality Threshold
                          </label>
                          <div className="flex items-center space-x-3">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              defaultValue="85"
                              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                              style={{
                                background: `linear-gradient(to right, #9333ea 0%, #9333ea 85%, #e5e7eb 85%, #e5e7eb 100%)`
                              }}
                            />
                            <span className="text-sm font-medium text-purple-600 w-12">85%</span>
                          </div>
                        </div>

                        {/* Automation Level */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Automation Level
                          </label>
                          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                            <option>Fully Automated</option>
                            <option>Semi-Automated</option>
                            <option>Manual Review Required</option>
                          </select>
                        </div>

                        {/* Severity */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Severity Level
                          </label>
                          <div className="flex space-x-2">
                            {['Warning', 'Error', 'Critical'].map((severity) => (
                              <Button
                                key={severity}
                                variant="ghost"
                                size="sm"
                                className={`text-xs ${
                                  severity === 'Error'
                                    ? 'bg-purple-100 text-purple-700 border border-purple-300'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                              >
                                {severity}
                              </Button>
                            ))}
                          </div>
                        </div>

                        {/* Active Toggle */}
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Active</span>
                          <div className="relative">
                            <input type="checkbox" defaultChecked className="sr-only" />
                            <div className="block bg-purple-600 w-14 h-8 rounded-full"></div>
                            <div className="absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform translate-x-6"></div>
                          </div>
                        </div>
                      </div>

                      <div className="flex space-x-3 mt-6">
                        <Button
                          onClick={() => setShowEditModal(false)}
                          variant="outline"
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => setShowEditModal(false)}
                          variant="primary"
                          className="flex-1"
                        >
                          Save Changes
                        </Button>
                      </div>
                    </div>
                  );
                } else {
                  const suggestion = smartSuggestions.find(s => s.id === editingRule.id);
                  if (!suggestion) return null;

                  return (
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">Configure Quality Check</h3>
                        <Button
                          onClick={() => setShowEditModal(false)}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-5 h-5" />
                        </Button>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium text-purple-900 mb-2">{suggestion.name}</h4>
                          <p className="text-sm text-gray-600 mb-4">{suggestion.description}</p>
                        </div>

                        {/* Enable/Disable */}
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Enable this check</span>
                          <div className="relative">
                            <input type="checkbox" defaultChecked className="sr-only" />
                            <div className="block bg-purple-600 w-14 h-8 rounded-full"></div>
                            <div className="absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform translate-x-6"></div>
                          </div>
                        </div>

                        {/* Confidence Threshold */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Confidence Threshold
                          </label>
                          <div className="flex items-center space-x-3">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              defaultValue="75"
                              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <span className="text-sm font-medium text-purple-600 w-12">75%</span>
                          </div>
                        </div>

                        {/* Notification Method */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Notification Method
                          </label>
                          <div className="space-y-2">
                            {['In-app notification', 'Email alert', 'Slack message'].map((method) => (
                              <label key={method} className="flex items-center">
                                <input type="checkbox" defaultChecked={method === 'In-app notification'} className="rounded border-gray-300 text-purple-600" />
                                <span className="ml-2 text-sm text-gray-700">{method}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        {/* Auto-action */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            When triggered
                          </label>
                          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                            <option>Flag for review</option>
                            <option>Auto-escalate to manager</option>
                            <option>Block submission</option>
                            <option>Show warning only</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex space-x-3 mt-6">
                        <Button
                          onClick={() => setShowEditModal(false)}
                          variant="outline"
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => setShowEditModal(false)}
                          variant="primary"
                          className="flex-1"
                        >
                          Save Settings
                        </Button>
                      </div>
                    </div>
                  );
                }
              })()}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Chat Interface for Suggestions */}
      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg p-6 w-[500px] max-h-[400px]"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-purple-600" />
                  Suggest Changes
                </h3>
                <Button
                  onClick={() => setShowChat(false)}
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-gray-100"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </Button>
              </div>

              <div className="space-y-3 mb-4">
                <p className="text-sm text-gray-600">
                  Tell me what you'd like to change about this rule in plain English:
                </p>
                <textarea
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="e.g., 'This should also check for blur, not just size' or 'Make it less strict for emergency cases' or 'Add an exception for pediatric patients'"
                  className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  rows={4}
                />

                <div className="text-xs text-gray-500">
                  <p className="mb-1 flex items-center gap-1">
                    <Lightbulb className="w-3 h-3" />
                    Example suggestions:
                  </p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>"Make the threshold higher/lower"</li>
                    <li>"Add an exception for special cases"</li>
                    <li>"Check for something additional"</li>
                    <li>"This rule is too strict/lenient"</li>
                  </ul>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    // Handle chat submission - mark rule as needs work
                    if (selectedRule) {
                      setAiRules(prev => prev.map(r =>
                        r.id === selectedRule ? { ...r, userFeedback: 'needs_work' } : r
                      ));
                    }
                    setShowChat(false);
                    setChatInput('');
                  }}
                  variant="primary"
                  className="flex-1"
                >
                  Send Suggestion
                </Button>
                <Button
                  onClick={() => setShowChat(false)}
                  variant="outline"
                  className="border-purple-300 text-purple-700 hover:bg-purple-50"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};