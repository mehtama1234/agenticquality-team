/**
 * Surgical Quality System Builder
 *
 * Adapted from Quality System Builder for Surgical Procedure Quality Rubrics
 * Interactive system for building and customizing surgical quality rules
 */

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Brain, User, MessageCircle, FileText, CheckCircle2, AlertTriangle,
  Edit3, Save, X, Plus, ArrowRight, Eye, Clock, Shield, Target,
  Zap, RefreshCw, History, Settings, ChevronDown, ChevronRight,
  ThumbsUp, ThumbsDown, HelpCircle, Lightbulb, Star, Search,
  BarChart3, Users, TrendingUp, GitBranch, Bell, Play, Cpu,
  Camera, Lock, UserCheck, Radar, Procedure, Activity
} from 'lucide-react';

// Surgical Quality System Types
type SurgicalQualityStage = 'discovery' | 'completion' | 'refinement' | 'deploy';

interface SurgicalQualityRule {
  id: string;
  name: string;
  description: string;
  simpleRule: string;
  category: string;
  validationType: string;
  automationLevel: string;
  businessImpact: string;
  userFeedback?: 'approve' | 'needs_work' | 'confused' | null;
  surgicalLevel: 'low' | 'medium' | 'high' | 'critical';
  examples?: Array<{
    scenario: string;
    result: string;
    reason: string;
  }>;
  conditions?: Array<{
    field: string;
    operator: string;
    value: string;
  }>;
}

interface SurgicalSuggestion {
  id: string;
  name: string;
  description: string;
  category: string;
  confidence: string;
  industryStandard: boolean;
  icon: React.ReactNode;
  surgicalDomain: string;
  riskTypes: string[];
}

interface SurgicalProjectContext {
  name: string;
  type: string;
  clientName: string;
  domain: string;
  surgicalLevel: string;
  complianceRequirements: string[];
  guidelinesProcessed: boolean;
}

export const SurgicalQualitySystemBuilder: React.FC = () => {
  const [currentStage, setCurrentStage] = useState<SurgicalQualityStage>('discovery');
  const [projectContext, setProjectContext] = useState<SurgicalProjectContext>({
    name: 'Surgical Procedure Monitoring System',
    type: 'Procedure Analytics',
    clientName: 'Enterprise Surgical',
    domain: 'Surgical & Surveillance',
    surgicalLevel: 'High',
    complianceRequirements: ['GDPR', 'HIPAA', 'SOC2'],
    guidelinesProcessed: true
  });

  const [surgicalRules, setSurgicalRules] = useState<SurgicalQualityRule[]>([]);
  const [surgicalSuggestions, setSurgicalSuggestions] = useState<SurgicalSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSuggestions, setSelectedSuggestions] = useState<string[]>([]);
  const [customRules, setCustomRules] = useState<any[]>([]);
  const [hoveredRule, setHoveredRule] = useState<string | null>(null);
  const [hoveredSuggestion, setHoveredSuggestion] = useState<string | null>(null);
  const [selectedRule, setSelectedRule] = useState<string | null>(null);
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(null);
  const [showSidePanel, setShowSidePanel] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRule, setEditingRule] = useState<{ id: string; type: 'surgical' | 'suggestion' } | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');

  // Initialize surgical rules from surgical procedure guidelines
  useEffect(() => {
    const initializeSurgicalRules = () => {
      const rules: SurgicalQualityRule[] = [
        {
          id: 'risk-detection-accuracy',
          name: 'Risk Detection Accuracy Validation',
          description: 'Ensures accurate identification of legitimate surgical risks',
          simpleRule: 'If risk_level is HIGH or CRITICAL, confidence_score must be ≥ 85% and require human verification',
          category: 'Risk Assessment',
          validationType: 'Automated + Human',
          automationLevel: 'Semi-automated',
          businessImpact: 'Critical - prevents false alarms and missed risks',
          surgicalLevel: 'critical',
          examples: [
            {
              scenario: 'Person climbing perimeter fence detected',
              result: 'HIGH risk with 92% confidence → Human verification required',
              reason: 'Meets accuracy threshold, proper escalation'
            },
            {
              scenario: 'Maintenance worker in restricted area',
              result: 'MEDIUM risk with 68% confidence → Additional context needed',
              reason: 'Below threshold, requires authorization verification'
            }
          ],
          conditions: [
            { field: 'risk_level', operator: 'in', value: 'HIGH,CRITICAL' },
            { field: 'confidence_score', operator: '>=', value: '85' }
          ]
        },
        {
          id: 'access-control-verification',
          name: 'Access Control Verification Protocol',
          description: 'Validates proper access authorization and identity verification',
          simpleRule: 'All access attempts must have both valid badge AND facial verification, except for emergency overrides',
          category: 'Access Control',
          validationType: 'Automated',
          automationLevel: 'Fully automated',
          businessImpact: 'High - prevents unauthorized facility access',
          surgicalLevel: 'high',
          examples: [
            {
              scenario: 'Employee badge scan with face match',
              result: 'PASS - Access granted',
              reason: 'Both badge and biometric verification successful'
            },
            {
              scenario: 'Badge scan without face verification',
              result: 'REVIEW - Manual verification required',
              reason: 'Missing biometric component'
            }
          ],
          conditions: [
            { field: 'badge_verified', operator: '==', value: 'true' },
            { field: 'face_verified', operator: '==', value: 'true' }
          ]
        },
        {
          id: 'response-time-compliance',
          name: 'Surgical Response Time Compliance',
          description: 'Ensures critical alerts are processed within required timeframes',
          simpleRule: 'CRITICAL alerts must be processed within 2 minutes, HIGH alerts within 5 minutes',
          category: 'Response Management',
          validationType: 'Automated',
          automationLevel: 'Fully automated',
          businessImpact: 'Critical - legal and safety compliance',
          surgicalLevel: 'critical',
          examples: [
            {
              scenario: 'Weapon detection alert processed in 90 seconds',
              result: 'PASS - Within SLA',
              reason: 'Critical alert processed under 2-minute threshold'
            },
            {
              scenario: 'Unauthorized access alert processed in 6 minutes',
              result: 'FAIL - SLA violation',
              reason: 'HIGH alert exceeded 5-minute threshold'
            }
          ],
          conditions: [
            { field: 'alert_severity', operator: '==', value: 'CRITICAL' },
            { field: 'response_time_minutes', operator: '<=', value: '2' }
          ]
        },
        {
          id: 'behavioral-analysis-validation',
          name: 'Behavioral Analysis Quality Check',
          description: 'Validates accuracy of behavioral pattern recognition',
          simpleRule: 'Aggressive or suspicious behavior detection must have ≥ 80% confidence with multiple behavioral indicators',
          category: 'Behavioral Analysis',
          validationType: 'AI + Human',
          automationLevel: 'Semi-automated',
          businessImpact: 'High - violence prevention and safety',
          surgicalLevel: 'high',
          examples: [
            {
              scenario: 'Multiple aggressive indicators detected',
              result: 'REVIEW - Potential risk identified',
              reason: 'High confidence with multiple supporting indicators'
            },
            {
              scenario: 'Single behavioral indicator with low confidence',
              result: 'MONITOR - Continue observation',
              reason: 'Insufficient confidence for immediate action'
            }
          ],
          conditions: [
            { field: 'behavior_confidence', operator: '>=', value: '80' },
            { field: 'indicator_count', operator: '>=', value: '2' }
          ]
        },
        {
          id: 'privacy-compliance-check',
          name: 'Privacy Compliance Verification',
          description: 'Ensures recording and monitoring comply with privacy regulations',
          simpleRule: 'Recording in privacy zones must be disabled unless emergency override is active with proper authorization',
          category: 'Privacy & Compliance',
          validationType: 'Automated',
          automationLevel: 'Fully automated',
          businessImpact: 'Critical - legal compliance and liability',
          surgicalLevel: 'critical',
          examples: [
            {
              scenario: 'Recording disabled in conference room privacy zone',
              result: 'PASS - Privacy compliance maintained',
              reason: 'Automatic recording disable in designated privacy area'
            },
            {
              scenario: 'Emergency override active with authorization',
              result: 'PASS - Emergency exception documented',
              reason: 'Proper authorization for emergency recording'
            }
          ],
          conditions: [
            { field: 'zone_type', operator: '==', value: 'privacy' },
            { field: 'recording_active', operator: '==', value: 'false' }
          ]
        }
      ];

      const suggestions: SurgicalSuggestion[] = [
        {
          id: 'weapon-detection-enhancement',
          name: 'Advanced Weapon Detection',
          description: 'Enhanced AI models for detecting concealed weapons and dangerous objects',
          category: 'Risk Detection',
          confidence: 'High',
          industryStandard: true,
          icon: <Shield className="w-4 h-4" />,
          surgicalDomain: 'Physical Surgical',
          riskTypes: ['Weapons', 'Explosives', 'Dangerous Objects']
        },
        {
          id: 'crowd-behavior-analysis',
          name: 'Crowd Behavior Analytics',
          description: 'Monitor crowd dynamics for early detection of riots, stampedes, or panic situations',
          category: 'Behavioral Analysis',
          confidence: 'Medium',
          industryStandard: false,
          icon: <Users className="w-4 h-4" />,
          surgicalDomain: 'Public Safety',
          riskTypes: ['Crowd Control', 'Public Disorder', 'Emergency Evacuation']
        },
        {
          id: 'vehicle-tracking-system',
          name: 'Advanced Vehicle Tracking',
          description: 'Track vehicles across multiple camera zones with license plate recognition',
          category: 'Perimeter Surgical',
          confidence: 'High',
          industryStandard: true,
          icon: <Camera className="w-4 h-4" />,
          surgicalDomain: 'Perimeter Control',
          riskTypes: ['Unauthorized Vehicles', 'Vehicle-based Risks', 'Parking Violations']
        },
        {
          id: 'biometric-authentication',
          name: 'Multi-Modal Biometric Authentication',
          description: 'Combine facial recognition, fingerprint, and iris scanning for enhanced surgical',
          category: 'Access Control',
          confidence: 'High',
          industryStandard: true,
          icon: <UserCheck className="w-4 h-4" />,
          surgicalDomain: 'Access Control',
          riskTypes: ['Identity Spoofing', 'Unauthorized Access', 'Credential Theft']
        },
        {
          id: 'anomaly-detection-ai',
          name: 'AI-Powered Anomaly Detection',
          description: 'Machine learning system to identify unusual patterns and behaviors',
          category: 'Intelligence Analysis',
          confidence: 'Medium',
          industryStandard: false,
          icon: <Brain className="w-4 h-4" />,
          surgicalDomain: 'Predictive Surgical',
          riskTypes: ['Unknown Risks', 'Pattern Anomalies', 'Behavioral Deviations']
        },
        {
          id: 'cyber-physical-integration',
          name: 'Cyber-Physical Surgical Integration',
          description: 'Link physical surgical events with cybersurgical monitoring',
          category: 'Integrated Surgical',
          confidence: 'Medium',
          industryStandard: false,
          icon: <Cpu className="w-4 h-4" />,
          surgicalDomain: 'Hybrid Surgical',
          riskTypes: ['Cyber-Physical Attacks', 'System Infiltration', 'IoT Risks']
        }
      ];

      setSurgicalRules(rules);
      setSurgicalSuggestions(suggestions);
    };

    initializeSurgicalRules();
  }, []);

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

  const approveSurgicalRule = (ruleId: string) => {
    setSurgicalRules(prev => prev.map(rule =>
      rule.id === ruleId ? { ...rule, userFeedback: 'approve' } : rule
    ));
  };

  const addSuggestion = (suggestionId: string) => {
    setSelectedSuggestions(prev => [...prev, suggestionId]);
  };

  const customizeRule = (ruleId: string, ruleType: 'surgical' | 'suggestion') => {
    setEditingRule({ id: ruleId, type: ruleType });
    setShowEditModal(true);
  };

  const createCustomSurgicalRule = () => {
    alert(`Opening Surgical Quality Rule Designer\n\nThis would launch a specialized interface for surgical rules:\n\n🛡️ Surgical Rule Designer Features:\n- Risk-level condition builder\n- Response time thresholds\n- Compliance requirement templates\n- Multi-modal verification logic\n- Emergency override protocols\n- Privacy zone configurations\n\nYou'd be able to build rules like:\n- "Flag if weapon confidence > 90% AND person_count > 1"\n- "Escalate if access_denied AND retry_count > 3"\n- "Emergency override if fire_alarm AND evacuation_active"`);
  };

  const getStageProgress = () => {
    const approvedRules = surgicalRules.filter(r => r.userFeedback === 'approve').length;
    const totalRules = surgicalRules.length;

    switch (currentStage) {
      case 'discovery':
        return (approvedRules / totalRules) * 100;
      case 'completion':
        return selectedSuggestions.length > 0 ? 100 : 0;
      case 'refinement':
        return 100;
      case 'deploy':
        return 100;
      default:
        return 0;
    }
  };

  const canProceedToNext = () => {
    switch (currentStage) {
      case 'discovery':
        return surgicalRules.some(r => r.userFeedback === 'approve');
      case 'completion':
        return true;
      case 'refinement':
        return true;
      case 'deploy':
        return false;
      default:
        return false;
    }
  };

  const proceedToNextStage = () => {
    const stages: SurgicalQualityStage[] = ['discovery', 'completion', 'refinement', 'deploy'];
    const currentIndex = stages.indexOf(currentStage);
    if (currentIndex < stages.length - 1) {
      setCurrentStage(stages[currentIndex + 1]);
      setShowSidePanel(false);
    }
  };

  const getResultIcon = (result: string) => {
    const resultLower = result.toLowerCase();
    if (resultLower.includes('pass') || resultLower.includes('granted') || resultLower.includes('authorized')) {
      return <CheckCircle2 className="w-4 h-4 text-green-600" />;
    } else if (resultLower.includes('review') || resultLower.includes('manual') || resultLower.includes('verification')) {
      return <Eye className="w-4 h-4 text-blue-600" />;
    } else if (resultLower.includes('monitor') || resultLower.includes('watch')) {
      return <Activity className="w-4 h-4 text-yellow-600" />;
    } else if (resultLower.includes('fail') || resultLower.includes('violation') || resultLower.includes('denied')) {
      return <X className="w-4 h-4 text-red-600" />;
    }
    return <Clock className="w-4 h-4 text-gray-600" />;
  };

  const getSurgicalLevelColor = (level: string) => {
    switch (level) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-gradient-to-br from-red-500 to-purple-600 rounded-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Surgical Quality System Builder</h1>
              <p className="text-sm text-gray-600">
                Building quality rules for {projectContext.name} • Surgical Level: {projectContext.surgicalLevel}
              </p>
            </div>
          </div>

          {/* Stage Progress */}
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">
                Stage {['discovery', 'completion', 'refinement', 'deploy'].indexOf(currentStage) + 1} of 4
              </div>
              <div className="text-xs text-gray-500 capitalize">{currentStage} phase</div>
            </div>
            <div className="w-32 bg-gray-200 rounded-full h-2">
              <div
                className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${getStageProgress()}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stage Navigation */}
        <div className="flex items-center gap-1 mt-4">
          {(['discovery', 'completion', 'refinement', 'deploy'] as SurgicalQualityStage[]).map((stage, index) => (
            <div
              key={stage}
              className={`flex-1 h-1 rounded-full transition-all duration-300 ${
                ['discovery', 'completion', 'refinement', 'deploy'].indexOf(currentStage) >= index
                  ? 'bg-purple-600'
                  : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex">
        {/* Main Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <AnimatePresence mode="wait">
            {/* Stage 1: Surgical Rule Discovery */}
            {currentStage === 'discovery' && (
              <motion.div
                key="discovery"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-6xl mx-auto"
              >
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Review Surgical Quality Rules</h2>
                  <p className="text-gray-600">
                    We've analyzed your surgical requirements and created {surgicalRules.length} quality rules.
                    Review each rule to ensure it matches your surgical protocols.
                  </p>
                </div>

                {/* Surgical Rules Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                  {surgicalRules.map((rule) => (
                    <motion.div
                      key={rule.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ scale: 1.02 }}
                      className="relative cursor-pointer group"
                      onMouseEnter={(e) => handleRuleHover(rule.id, e)}
                      onMouseLeave={() => setHoveredRule(null)}
                      onClick={() => handleRuleClick(rule.id)}
                    >
                      <div className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                        selectedRule === rule.id
                          ? 'bg-purple-50 border-purple-300 shadow-md'
                          : rule.userFeedback === 'approve'
                          ? 'bg-green-50 border-green-300'
                          : 'bg-white border-gray-200 group-hover:border-purple-300 group-hover:shadow-sm'
                      }`}>
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-gray-900 text-sm">{rule.name}</h4>
                              <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${getSurgicalLevelColor(rule.surgicalLevel)}`}>
                                {rule.surgicalLevel.toUpperCase()}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 mb-2">{rule.category}</p>
                            <p className="text-xs text-gray-700 line-clamp-2">{rule.simpleRule}</p>
                          </div>

                          {rule.userFeedback === 'approve' && (
                            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                          )}
                        </div>

                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{rule.automationLevel}</span>
                          <span className="text-purple-600 font-medium">Review →</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Progress Summary */}
                <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-purple-900">
                        Surgical Rules Review: {surgicalRules.filter(r => r.userFeedback === 'approve').length} of {surgicalRules.length} approved
                      </h3>
                      <p className="text-sm text-purple-700 mt-1">
                        Review and approve surgical rules that match your requirements
                      </p>
                    </div>
                    {canProceedToNext() && (
                      <button
                        onClick={proceedToNextStage}
                        className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        <span>Continue to Enhancement</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Stage 2: Surgical System Enhancement */}
            {currentStage === 'completion' && (
              <motion.div
                key="completion"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Enhance Your Surgical System</h2>
                  <p className="text-gray-600">
                    Based on {projectContext.surgicalLevel.toLowerCase()} surgical requirements, here are additional protection measures you might need.
                    Add any that strengthen your surgical posture.
                  </p>
                </div>

                {/* Surgical Enhancement Suggestions */}
                <div className="space-y-4 mb-8">
                  {surgicalSuggestions.map((suggestion) => {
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
                                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                                    Industry Standard
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-600 line-clamp-2">{suggestion.description}</p>
                            </div>

                            {/* Quick Add Button */}
                            {!isSelected ? (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addSuggestion(suggestion.id);
                                }}
                                className="ml-2 flex-shrink-0 flex items-center gap-1 px-3 py-1 text-xs bg-purple-100 text-purple-700 hover:bg-purple-200 rounded-lg transition-colors"
                              >
                                <Plus className="w-3 h-3" />
                                Add
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                                <CheckCircle2 className="w-3 h-3" />
                                Added
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>{suggestion.surgicalDomain}</span>
                            <span>•</span>
                            <span>{suggestion.confidence} confidence</span>
                            <span>•</span>
                            <span className="text-purple-600 font-medium">Click for details →</span>
                          </div>

                          {/* Risk Types */}
                          <div className="mt-2 flex flex-wrap gap-1">
                            {suggestion.riskTypes.map((risk, idx) => (
                              <span key={idx} className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded">
                                {risk}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Custom Surgical Rule Option */}
                <div className="mb-8">
                  <button
                    onClick={createCustomSurgicalRule}
                    className="w-full p-4 border-2 border-dashed border-purple-300 text-purple-600 hover:border-purple-600 hover:bg-purple-50 flex-col h-auto rounded-lg transition-colors"
                  >
                    <Plus className="w-5 h-5 mx-auto mb-2" />
                    <span className="text-sm font-medium">Create Custom Surgical Rule</span>
                    <p className="text-xs text-gray-500 mt-1">Build specialized surgical rules with the visual designer</p>
                  </button>
                </div>

                {/* Enhancement Summary */}
                <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-purple-900">
                        Surgical Enhancement: {selectedSuggestions.length} additional protections added
                      </h3>
                      <p className="text-sm text-purple-700 mt-1">
                        Your surgical system is ready for final customization
                      </p>
                    </div>
                    <button
                      onClick={proceedToNextStage}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      <span>Customize Rules</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Stage 3: Surgical Rule Refinement */}
            {currentStage === 'refinement' && (
              <motion.div
                key="refinement"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Surgical Rule Refinement</h2>
                  <p className="text-gray-600">
                    Fine-tune your surgical rules. Adjust thresholds, response times, and escalation procedures
                    to match your specific operational requirements.
                  </p>
                </div>

                {/* Approved Surgical Rules for Refinement */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Shield className="w-5 h-5 text-purple-600" />
                      Active Surgical Rules ({surgicalRules.filter(r => r.userFeedback === 'approve').length})
                    </h3>

                    <div className="space-y-3">
                      {surgicalRules.filter(r => r.userFeedback === 'approve').map((rule) => (
                        <div key={rule.id} className="p-4 bg-white border border-gray-200 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{rule.name}</h4>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  customizeRule(rule.id, 'surgical');
                                }}
                                className="p-1 text-gray-400 hover:text-purple-600 transition-colors"
                                title="Customize this rule"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <span className={`text-xs px-2 py-1 rounded-full ${getSurgicalLevelColor(rule.surgicalLevel)}`}>
                                {rule.surgicalLevel.toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{rule.simpleRule}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>{rule.category}</span>
                            <span>•</span>
                            <span>{rule.automationLevel}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Enhanced Surgical Features */}
                  {selectedSuggestions.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Zap className="w-5 h-5 text-blue-600" />
                        Enhanced Surgical Features ({selectedSuggestions.length})
                      </h3>

                      <div className="space-y-3">
                        {surgicalSuggestions.filter(s => selectedSuggestions.includes(s.id)).map((suggestion) => (
                          <div key={suggestion.id} className="p-4 bg-white border border-gray-200 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium text-gray-900">{suggestion.name}</h4>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    customizeRule(suggestion.id, 'suggestion');
                                  }}
                                  className="p-1 text-gray-400 hover:text-purple-600 transition-colors"
                                  title="Configure this feature"
                                >
                                  <Settings className="w-4 h-4" />
                                </button>
                                <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                                  Enhanced
                                </span>
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{suggestion.description}</p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span>{suggestion.surgicalDomain}</span>
                              <span>•</span>
                              <span>{suggestion.confidence} confidence</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Refinement Complete */}
                <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-green-900">Surgical System Ready for Deployment</h3>
                      <p className="text-sm text-green-700 mt-1">
                        All rules configured and optimized for your surgical requirements
                      </p>
                    </div>
                    <button
                      onClick={proceedToNextStage}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <span>Deploy System</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Stage 4: Surgical System Deployment */}
            {currentStage === 'deploy' && (
              <motion.div
                key="deploy"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto text-center"
              >
                <div className="mb-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Surgical Quality System Deployed!</h2>
                  <p className="text-gray-600">
                    Your surgical quality system is now active and monitoring all procedure feeds
                    with your customized rules and enhanced protection measures.
                  </p>
                </div>

                {/* Deployment Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="p-6 bg-white border border-gray-200 rounded-lg">
                    <Shield className="w-8 h-8 text-purple-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-gray-900 mb-2">Surgical Rules</h3>
                    <p className="text-2xl font-bold text-purple-600 mb-1">
                      {surgicalRules.filter(r => r.userFeedback === 'approve').length}
                    </p>
                    <p className="text-sm text-gray-600">Active monitoring rules</p>
                  </div>

                  <div className="p-6 bg-white border border-gray-200 rounded-lg">
                    <Zap className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-gray-900 mb-2">Enhanced Features</h3>
                    <p className="text-2xl font-bold text-blue-600 mb-1">{selectedSuggestions.length}</p>
                    <p className="text-sm text-gray-600">Advanced protections</p>
                  </div>

                  <div className="p-6 bg-white border border-gray-200 rounded-lg">
                    <Target className="w-8 h-8 text-green-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-gray-900 mb-2">Surgical Level</h3>
                    <p className="text-2xl font-bold text-green-600 mb-1">{projectContext.surgicalLevel}</p>
                    <p className="text-sm text-gray-600">Protection rating</p>
                  </div>
                </div>

                {/* Next Steps */}
                <div className="text-left p-6 bg-blue-50 border border-blue-200 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-3">Next Steps</h3>
                  <ul className="space-y-2 text-sm text-blue-800">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-600" />
                      Monitor system performance and adjust thresholds as needed
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-600" />
                      Review quality metrics weekly and refine rules based on incidents
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-600" />
                      Train surgical staff on new automated alerts and escalation procedures
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-600" />
                      Schedule compliance audits to ensure regulatory requirements are met
                    </li>
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Side Panel for Rule Details */}
        <AnimatePresence>
          {showSidePanel && (selectedRule || selectedSuggestion) && (
            <motion.div
              initial={{ opacity: 0, x: 400 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 400 }}
              className="w-96 bg-white border-l border-gray-200 p-6 overflow-y-auto"
            >
              {selectedRule && (() => {
                const rule = surgicalRules.find(r => r.id === selectedRule);
                if (!rule) return null;

                return (
                  <div>
                    {/* Rule Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{rule.name}</h3>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSurgicalLevelColor(rule.surgicalLevel)}`}>
                            {rule.surgicalLevel.toUpperCase()} SECURITY
                          </span>
                          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full">
                            {rule.category}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowSidePanel(false)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Rule Description */}
                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">What this rule does:</h4>
                      <p className="text-sm text-gray-700 mb-3">{rule.description}</p>
                      <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-800 font-medium">{rule.simpleRule}</p>
                      </div>
                    </div>

                    {/* Business Impact */}
                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">Surgical Impact:</h4>
                      <p className="text-sm text-gray-700">{rule.businessImpact}</p>
                    </div>

                    {/* Examples */}
                    {rule.examples && (
                      <div className="mb-6">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <Lightbulb className="w-4 h-4" />
                          Surgical Scenarios
                        </h3>
                        <div className="space-y-3">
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
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3">
                      <button
                        onClick={() => approveSurgicalRule(rule.id)}
                        className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                          rule.userFeedback === 'approve'
                            ? 'bg-green-100 text-green-700 border border-green-300'
                            : 'bg-purple-600 text-white hover:bg-purple-700'
                        }`}
                        disabled={rule.userFeedback === 'approve'}
                      >
                        <ThumbsUp className="w-4 h-4" />
                        {rule.userFeedback === 'approve' ? 'Approved for Surgical System' : 'Approve This Surgical Rule'}
                      </button>

                      <button
                        onClick={() => setShowChat(true)}
                        className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Suggest Surgical Improvements
                      </button>

                      <button
                        onClick={() => {
                          setSurgicalRules(prev => prev.map(r =>
                            r.id === rule.id ? { ...r, userFeedback: 'confused' } : r
                          ));
                        }}
                        className="flex items-center justify-center gap-2 px-4 py-2 border border-purple-300 text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
                      >
                        <HelpCircle className="w-4 h-4" />
                        I need clarification on this rule
                      </button>
                    </div>
                  </div>
                );
              })()}

              {selectedSuggestion && (() => {
                const suggestion = surgicalSuggestions.find(s => s.id === selectedSuggestion);
                if (!suggestion) return null;

                return (
                  <div>
                    {/* Suggestion Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{suggestion.name}</h3>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
                            {suggestion.surgicalDomain}
                          </span>
                          {suggestion.industryStandard && (
                            <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">
                              Industry Standard
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => setShowSidePanel(false)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Suggestion Description */}
                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">Enhanced Protection:</h4>
                      <p className="text-sm text-gray-700">{suggestion.description}</p>
                    </div>

                    {/* Risk Types */}
                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">Addresses These Risks:</h4>
                      <div className="flex flex-wrap gap-2">
                        {suggestion.riskTypes.map((risk, idx) => (
                          <span key={idx} className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded">
                            {risk}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Confidence Level */}
                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">Implementation Confidence:</h4>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${
                          suggestion.confidence === 'High' ? 'bg-green-500' :
                          suggestion.confidence === 'Medium' ? 'bg-yellow-500' : 'bg-red-500'
                        }`}></div>
                        <span className="text-sm text-gray-700">{suggestion.confidence}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3">
                      <button
                        onClick={() => addSuggestion(suggestion.id)}
                        className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                          selectedSuggestions.includes(suggestion.id)
                            ? 'bg-green-100 text-green-700 border border-green-300'
                            : 'bg-purple-600 text-white hover:bg-purple-700'
                        }`}
                        disabled={selectedSuggestions.includes(suggestion.id)}
                      >
                        <Plus className="w-4 h-4" />
                        {selectedSuggestions.includes(suggestion.id) ? 'Added to Surgical System' : 'Add This Protection'}
                      </button>

                      <button
                        onClick={() => customizeRule(suggestion.id, 'suggestion')}
                        className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        Configure Parameters
                      </button>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SurgicalQualitySystemBuilder;