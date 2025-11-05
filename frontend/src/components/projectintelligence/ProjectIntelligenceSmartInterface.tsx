import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Building2,
  CheckCircle,
  ChevronRight,
  Clock,
  Cpu,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  GitBranch,
  Info,
  Layers,
  Layout,
  Link,
  Loader2,
  MapPin,
  Network,
  Settings,
  Shield,
  Target,
  TrendingUp,
  Upload,
  Users,
  Workflow,
  Zap,
  DollarSign,
  Bot
} from 'lucide-react';

import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

// Simple Progressive Disclosure Component
const SimpleProgressiveDisclosure = ({ title, children, clarityLevel = 'executive' }: {
  title: string;
  children: React.ReactNode;
  clarityLevel?: string;
}) => {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
};

// ProjectIntelligence workflow data (populated from backend)
const projectIntelligenceWorkflowData = {
  domain: "Entertainment Video Annotation",
  clientName: "Entertainment Content Analytics",
  guidelines: "Character Identification Guidelines v2.0",
  workflow: {
    name: "Character Identification Annotation Workflow",
    totalDuration: "4 weeks",
    expectedThroughput: "200 videos/week",
    stages: [
      {
        id: "video-review-setup",
        name: "Video Review & Setup",
        description: "Initial video quality check and annotation workspace setup",
        estimatedDuration: "2 hours",
        humanAgents: [
          { roleName: "Project Manager", skillLevel: "Expert", timeAllocation: "100%" }
        ],
        aiAgents: [
          { agentName: "Video Quality Checker", accuracy: 98.5, automationLevel: 95 }
        ],
        qualityGates: [
          { name: "Video Quality Approval", threshold: 100 },
          { name: "Workspace Setup", threshold: 95 }
        ],
        deliverables: ["Quality checklist", "Annotation workspace"]
      },
      {
        id: "training-calibration",
        name: "Annotator Training & Calibration",
        description: "Train team on character identification guidelines and cultural sensitivity",
        estimatedDuration: "1 week",
        humanAgents: [
          { roleName: "Lead Annotator", skillLevel: "Expert", timeAllocation: "80%" },
          { roleName: "Cultural Expert", skillLevel: "Expert", timeAllocation: "60%" }
        ],
        aiAgents: [
          { agentName: "Training Assessment AI", accuracy: 92.3, automationLevel: 75 },
          { agentName: "Cultural Sensitivity Checker", accuracy: 89.7, automationLevel: 85 }
        ],
        qualityGates: [
          { name: "Calibration Accuracy", threshold: 90 },
          { name: "Cultural Sensitivity Test", threshold: 95 }
        ],
        deliverables: ["Training materials", "Calibration test results"]
      },
      {
        id: "primary-annotation",
        name: "Primary Annotation Phase",
        description: "Character identification and labeling with quality monitoring",
        estimatedDuration: "3 weeks",
        humanAgents: [
          { roleName: "Senior Annotators", skillLevel: "Expert", timeAllocation: "80%" },
          { roleName: "Annotators", skillLevel: "Advanced", timeAllocation: "100%" }
        ],
        aiAgents: [
          { agentName: "Quality Assurance Agent", accuracy: 96.8, automationLevel: 90 },
          { agentName: "Cultural Sensitivity Agent", accuracy: 94.2, automationLevel: 85 },
          { agentName: "Progress Tracking Agent", accuracy: 98.1, automationLevel: 95 }
        ],
        qualityGates: [
          { name: "Character ID Accuracy", threshold: 95 },
          { name: "Cultural Appropriateness", threshold: 100 }
        ],
        deliverables: ["Annotated video segments", "Quality reports"]
      },
      {
        id: "quality-assurance",
        name: "Quality Assurance Review",
        description: "Independent QA review with consensus resolution",
        estimatedDuration: "3 days",
        humanAgents: [
          { roleName: "QA Reviewers", skillLevel: "Expert", timeAllocation: "50%" }
        ],
        aiAgents: [
          { agentName: "Consensus Validator", accuracy: 99.2, automationLevel: 95 }
        ],
        qualityGates: [
          { name: "Final Quality Check", threshold: 95 },
          { name: "Client Standards Met", threshold: 98 }
        ],
        deliverables: ["QA report", "Final annotations"]
      },
      {
        id: "delivery-handoff",
        name: "Client Delivery & Handoff",
        description: "Final delivery with documentation and post-project review",
        estimatedDuration: "2 days",
        humanAgents: [
          { roleName: "Project Manager", skillLevel: "Expert", timeAllocation: "25%" }
        ],
        aiAgents: [
          { agentName: "Export Validator", accuracy: 99.8, automationLevel: 100 }
        ],
        qualityGates: [
          { name: "Client Acceptance", threshold: 100 },
          { name: "Documentation Complete", threshold: 100 }
        ],
        deliverables: ["Final deliverables", "Project retrospective"]
      }
    ]
  }
};

// ProjectIntelligence quality requirements (from analysis)
const projectIntelligenceQualityRequirements = [
  {
    id: 'req-001',
    title: '95% Character Identification Accuracy',
    description: 'All character identifications must achieve 95% accuracy as measured by consensus validation',
    category: 'accuracy' as const,
    priority: 'critical' as const,
    confidence: 0.96,
    sourceTraces: [
      {
        extractedElement: "Accuracy must be above 95%",
        sourceDocument: "entertainment_annotation_guidelines.pdf",
        pageNumber: 1,
        paragraph: "Quality Standards Section",
        confidence: 0.96,
        extractionMethod: "Direct text extraction",
        validationStatus: 'validated' as const
      }
    ],
    automationLevel: 85,
    estimatedImpact: "Critical for client satisfaction and project success",
    implementationNotes: [
      "Requires double annotation for all characters",
      "Weekly calibration sessions needed",
      "Real-time accuracy monitoring system"
    ]
  },
  {
    id: 'req-002',
    title: 'Cultural Appropriateness Validation',
    description: 'All character identifications must be culturally appropriate and avoid stereotypes',
    category: 'compliance' as const,
    priority: 'critical' as const,
    confidence: 0.88,
    sourceTraces: [
      {
        extractedElement: "Cultural appropriateness must be maintained",
        sourceDocument: "entertainment_annotation_guidelines.pdf",
        pageNumber: 2,
        paragraph: "Cultural Guidelines Section",
        confidence: 0.88,
        extractionMethod: "Contextual inference",
        validationStatus: 'validated' as const
      }
    ],
    automationLevel: 70,
    estimatedImpact: "Essential for diverse audience acceptance",
    implementationNotes: [
      "Cultural sensitivity training required",
      "Expert review for flagged content",
      "Bias detection algorithm integration"
    ]
  },
  {
    id: 'req-003',
    title: '4-Week Project Timeline',
    description: 'Project must be completed within 4-week timeline with weekly milestones',
    category: 'consistency' as const,
    priority: 'high' as const,
    confidence: 0.92,
    sourceTraces: [
      {
        extractedElement: "Timeline: 4 weeks for completion",
        sourceDocument: "project_requirements.pdf",
        pageNumber: 1,
        paragraph: "Timeline Requirements",
        confidence: 0.92,
        extractionMethod: "Direct text extraction",
        validationStatus: 'validated' as const
      }
    ],
    automationLevel: 90,
    estimatedImpact: "Critical for resource planning and client expectations",
    implementationNotes: [
      "Weekly progress reviews",
      "Risk mitigation planning",
      "Resource flexibility planning"
    ]
  }
];

// ProjectIntelligence AI Agents (from analysis)
const projectIntelligenceAIAgents = [
  {
    id: 'agent-001',
    name: 'Quality Assurance Agent',
    type: 'Quality Monitoring',
    description: 'Monitors annotation accuracy in real-time and flags quality issues',
    capabilities: [
      'Real-time accuracy tracking',
      'Consensus validation',
      'Quality trend analysis',
      'Automated reporting'
    ],
    accuracy: 94.2,
    automationLevel: 90,
    estimatedTimeSavings: '40% reduction in QA review time',
    costSavings: '$8,000 per project',
    confidence: 0.94,
    businessJustification: '95% accuracy requirement needs continuous monitoring to catch quality drift early'
  },
  {
    id: 'agent-002',
    name: 'Cultural Sensitivity Agent',
    type: 'Bias Detection & Prevention',
    description: 'Detects potential cultural bias and inappropriate characterizations',
    capabilities: [
      'Cultural bias detection',
      'Inappropriate content flagging',
      'Diversity guidelines enforcement',
      'Cultural expert escalation'
    ],
    accuracy: 87.3,
    automationLevel: 85,
    estimatedTimeSavings: '60% faster cultural review process',
    costSavings: '$12,000 per project',
    confidence: 0.87,
    businessJustification: 'Entertainment content requires cultural appropriateness validation across diverse audiences'
  },
  {
    id: 'agent-003',
    name: 'Progress Tracking Agent',
    type: 'Project Coordination',
    description: 'Tracks project progress, predicts delays, and optimizes resource allocation',
    capabilities: [
      'Real-time progress monitoring',
      'Delay prediction',
      'Resource optimization',
      'Automated client updates'
    ],
    accuracy: 91.8,
    automationLevel: 95,
    estimatedTimeSavings: '30% reduction in project management overhead',
    costSavings: '$5,000 per project',
    confidence: 0.91,
    businessJustification: '4-week timeline with multiple quality gates requires precise coordination'
  }
];

// Team composition (from ProjectIntelligence analysis)
const projectIntelligenceTeamComposition = {
  totalTeamSize: 13,
  totalHours: 960,
  estimatedCost: '$48,000 - $52,000',
  roles: [
    {
      role: 'Project Manager',
      count: 1,
      responsibilities: ['Timeline management', 'Client communication', 'Risk mitigation'],
      skillsRequired: ['Entertainment project experience', 'Quality management'],
      estimatedHours: '80 hours over 4 weeks'
    },
    {
      role: 'Lead Annotator',
      count: 1,
      responsibilities: ['Team training', 'Quality calibration', 'Consensus resolution'],
      skillsRequired: ['Character identification expertise', 'Cultural awareness'],
      estimatedHours: '120 hours over 4 weeks'
    },
    {
      role: 'Annotators',
      count: 8,
      responsibilities: ['Primary character identification', 'Cultural sensitivity', 'Quality maintenance'],
      skillsRequired: ['Entertainment content knowledge', 'Cultural sensitivity'],
      estimatedHours: '640 hours total (80 hours each)'
    },
    {
      role: 'QA Reviewers',
      count: 2,
      responsibilities: ['Independent quality review', 'Consensus validation', 'Final approval'],
      skillsRequired: ['Quality assurance', 'Entertainment domain expertise'],
      estimatedHours: '80 hours total (40 hours each)'
    },
    {
      role: 'Cultural Expert',
      count: 1,
      responsibilities: ['Cultural appropriateness review', 'Bias detection', 'Training support'],
      skillsRequired: ['Cultural diversity expertise', 'Entertainment industry knowledge'],
      estimatedHours: '40 hours over 4 weeks'
    }
  ]
};

type ViewMode = 'quality' | 'agents' | 'workflow' | 'team' | 'requirements' | 'overview';

interface ClarityLevel {
  id: 'beginner' | 'intermediate' | 'expert';
  label: string;
  description: string;
}

const clarityLevels: ClarityLevel[] = [
  { id: 'beginner', label: 'Executive Summary', description: 'High-level overview for decision makers' },
  { id: 'intermediate', label: 'Manager Details', description: 'Operational details for project managers' },
  { id: 'expert', label: 'Technical Specs', description: 'Complete technical implementation details' }
];

const ProjectIntelligenceSmartInterface: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [clarityLevel, setClarityLevel] = useState<'beginner' | 'intermediate' | 'expert'>('beginner');
  const [activeStage, setActiveStage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  // Load ProjectIntelligence data
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/data/projectintelligence/analysis_output.json');
        if (response.ok) {
          const jsonData = await response.json();
          setData(jsonData);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load ProjectIntelligence data:', error);
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const viewModes = [
    { id: 'overview', label: 'Project Overview', icon: <Target className="w-5 h-5" />, description: 'Complete project summary and key metrics' },
    { id: 'workflow', label: 'Workflow Stages', icon: <Workflow className="w-5 h-5" />, description: '5-stage workflow with timeline and deliverables' },
    { id: 'agents', label: 'AI Agents', icon: <Bot className="w-5 h-5" />, description: '3 specialized AI agents with capabilities' },
    { id: 'requirements', label: 'Quality Requirements', icon: <Shield className="w-5 h-5" />, description: 'Quality criteria and measurement standards' },
    { id: 'team', label: 'Team & Resources', icon: <Users className="w-5 h-5" />, description: '13-person team structure and cost estimates' },
    { id: 'quality', label: 'Quality System', icon: <CheckCircle className="w-5 h-5" />, description: 'Quality gates and monitoring systems' }
  ];

  const getProgressiveContent = (content: any, level: 'beginner' | 'intermediate' | 'expert') => {
    const levelMappings = {
      beginner: {
        workflow: `${projectIntelligenceWorkflowData.workflow.stages.length} key stages over ${projectIntelligenceWorkflowData.workflow.totalDuration}`,
        agents: `${projectIntelligenceAIAgents.length} AI agents providing automated quality monitoring`,
        team: `${projectIntelligenceTeamComposition.totalTeamSize} team members, ${projectIntelligenceTeamComposition.estimatedCost}`,
        requirements: `${projectIntelligenceQualityRequirements.length} critical quality requirements including 95% accuracy`
      },
      intermediate: {
        workflow: `Detailed ${projectIntelligenceWorkflowData.workflow.stages.length}-stage process: ${projectIntelligenceWorkflowData.workflow.stages.map(s => s.name).join(' → ')}`,
        agents: `AI agents: ${projectIntelligenceAIAgents.map(a => `${a.name} (${a.accuracy}% accuracy)`).join(', ')}`,
        team: `Team breakdown: ${projectIntelligenceTeamComposition.roles.map(r => `${r.count} ${r.role}`).join(', ')}`,
        requirements: `Quality standards: ${projectIntelligenceQualityRequirements.map(r => r.title).join(', ')}`
      },
      expert: {
        workflow: `Complete technical workflow with ${projectIntelligenceWorkflowData.workflow.stages.reduce((acc, stage) => acc + stage.aiAgents.length, 0)} AI agents and ${projectIntelligenceWorkflowData.workflow.stages.reduce((acc, stage) => acc + stage.qualityGates.length, 0)} quality gates`,
        agents: `Technical specs: ${projectIntelligenceAIAgents.map(a => `${a.name} (${a.automationLevel}% automation, ${a.estimatedTimeSavings})`).join('; ')}`,
        team: `Resource allocation: ${projectIntelligenceTeamComposition.totalHours} total hours across ${projectIntelligenceTeamComposition.roles.length} specialized roles`,
        requirements: `Implementation details: ${projectIntelligenceQualityRequirements.map(r => `${r.title} (${Math.round(r.confidence * 100)}% confidence)`).join('; ')}`
      }
    };
    return levelMappings[level][content] || 'Content not available';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96 bg-white">
        <div className="flex items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
          <span className="text-purple-700 font-medium">Loading ProjectIntelligence Analysis...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-purple-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Brain className="w-6 h-6 text-purple-600" />
              ProjectIntelligence Smart Interface
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {projectIntelligenceWorkflowData.domain} • {projectIntelligenceWorkflowData.clientName}
            </p>
          </div>

          {/* Clarity Level Selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Clarity Level:</span>
            <div className="flex bg-purple-50 rounded-lg p-1">
              {clarityLevels.map((level) => (
                <button
                  key={level.id}
                  onClick={() => setClarityLevel(level.id)}
                  className={`px-3 py-1 text-xs rounded-md transition-colors ${
                    clarityLevel === level.id
                      ? 'bg-purple-600 text-white'
                      : 'text-purple-600 hover:bg-purple-100'
                  }`}
                  title={level.description}
                >
                  {level.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-purple-200 px-6 py-3">
        <div className="flex items-center gap-1 overflow-x-auto">
          {viewModes.map((mode) => (
            <Button
              key={mode.id}
              onClick={() => setViewMode(mode.id as ViewMode)}
              variant="ghost"
              size="sm"
              leftIcon={mode.icon}
              className={`${
                viewMode === mode.id
                  ? 'bg-purple-100 text-purple-700 border border-purple-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              } whitespace-nowrap`}
              title={mode.description}
            >
              {mode.label}
            </Button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={viewMode}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Project Overview */}
            {viewMode === 'overview' && (
              <div className="space-y-6">
                <SimpleProgressiveDisclosure
                  title="Project Summary"
                  description="Entertainment video character identification with 95% accuracy requirement"
                  clarityLevel={clarityLevel}
                  levels={[
                    {
                      id: 'summary',
                      label: 'Key Metrics',
                      content: (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="bg-purple-50 rounded-lg p-4 text-center">
                            <div className="text-2xl font-bold text-purple-600">4 weeks</div>
                            <div className="text-sm text-gray-600">Timeline</div>
                          </div>
                          <div className="bg-blue-50 rounded-lg p-4 text-center">
                            <div className="text-2xl font-bold text-blue-600">13</div>
                            <div className="text-sm text-gray-600">Team Members</div>
                          </div>
                          <div className="bg-green-50 rounded-lg p-4 text-center">
                            <div className="text-2xl font-bold text-green-600">95%</div>
                            <div className="text-sm text-gray-600">Accuracy Target</div>
                          </div>
                          <div className="bg-orange-50 rounded-lg p-4 text-center">
                            <div className="text-2xl font-bold text-orange-600">$50K</div>
                            <div className="text-sm text-gray-600">Est. Budget</div>
                          </div>
                        </div>
                      )
                    }
                  ]}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SimpleProgressiveDisclosure
                    title="Workflow Overview"
                    clarityLevel={clarityLevel}
                    levels={[
                      {
                        id: 'workflow-summary',
                        label: 'Process',
                        content: <div className="text-gray-700">{getProgressiveContent('workflow', clarityLevel)}</div>
                      }
                    ]}
                  />

                  <SimpleProgressiveDisclosure
                    title="AI Agents"
                    clarityLevel={clarityLevel}
                    levels={[
                      {
                        id: 'agents-summary',
                        label: 'Automation',
                        content: <div className="text-gray-700">{getProgressiveContent('agents', clarityLevel)}</div>
                      }
                    ]}
                  />
                </div>
              </div>
            )}

            {/* Workflow Stages */}
            {viewMode === 'workflow' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">Workflow Stages</h2>
                  <div className="text-sm text-gray-600">
                    Total Duration: {projectIntelligenceWorkflowData.workflow.totalDuration}
                  </div>
                </div>

                {projectIntelligenceWorkflowData.workflow.stages.map((stage, index) => (
                  <SimpleProgressiveDisclosure
                    key={stage.id}
                    title={`${index + 1}. ${stage.name}`}
                    description={stage.description}
                    clarityLevel={clarityLevel}
                    levels={[
                      {
                        id: 'stage-overview',
                        label: 'Overview',
                        content: (
                          <div className="space-y-3">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-gray-500" />
                                <span className="text-sm">{stage.estimatedDuration}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-gray-500" />
                                <span className="text-sm">{stage.humanAgents.length} roles</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Bot className="w-4 h-4 text-gray-500" />
                                <span className="text-sm">{stage.aiAgents.length} AI agents</span>
                              </div>
                            </div>

                            {clarityLevel !== 'beginner' && (
                              <div className="bg-gray-50 rounded-lg p-3">
                                <h5 className="font-medium text-gray-900 mb-2">Deliverables</h5>
                                <div className="flex flex-wrap gap-2">
                                  {stage.deliverables.map((deliverable, idx) => (
                                    <span key={idx} className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">
                                      {deliverable}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {clarityLevel === 'expert' && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <h5 className="font-medium text-gray-900 mb-2">Human Agents</h5>
                                  {stage.humanAgents.map((agent, idx) => (
                                    <div key={idx} className="text-sm text-gray-700">
                                      {agent.roleName} ({agent.skillLevel}, {agent.timeAllocation})
                                    </div>
                                  ))}
                                </div>
                                <div>
                                  <h5 className="font-medium text-gray-900 mb-2">AI Agents</h5>
                                  {stage.aiAgents.map((agent, idx) => (
                                    <div key={idx} className="text-sm text-gray-700">
                                      {agent.agentName} ({agent.accuracy}% accuracy)
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      }
                    ]}
                  />
                ))}
              </div>
            )}

            {/* AI Agents */}
            {viewMode === 'agents' && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">AI Agents Portfolio</h2>

                {projectIntelligenceAIAgents.map((agent) => (
                  <SimpleProgressiveDisclosure
                    key={agent.id}
                    title={agent.name}
                    description={agent.description}
                    clarityLevel={clarityLevel}
                    levels={[
                      {
                        id: 'agent-details',
                        label: 'Details',
                        content: (
                          <div className="space-y-4">
                            <div className="flex items-center gap-4">
                              <div className="bg-blue-50 rounded-lg p-3">
                                <div className="text-lg font-bold text-blue-600">{agent.accuracy}%</div>
                                <div className="text-xs text-gray-600">Accuracy</div>
                              </div>
                              <div className="bg-green-50 rounded-lg p-3">
                                <div className="text-lg font-bold text-green-600">{agent.automationLevel}%</div>
                                <div className="text-xs text-gray-600">Automation</div>
                              </div>
                              {clarityLevel !== 'beginner' && (
                                <div className="bg-purple-50 rounded-lg p-3">
                                  <div className="text-sm font-medium text-purple-600">{agent.estimatedTimeSavings}</div>
                                  <div className="text-xs text-gray-600">Time Savings</div>
                                </div>
                              )}
                            </div>

                            {clarityLevel === 'expert' && (
                              <div className="bg-gray-50 rounded-lg p-4">
                                <h5 className="font-medium text-gray-900 mb-2">Capabilities</h5>
                                <div className="grid grid-cols-2 gap-2">
                                  {agent.capabilities.map((capability, idx) => (
                                    <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                                      <CheckCircle className="w-3 h-3 text-green-500" />
                                      <span>{capability}</span>
                                    </div>
                                  ))}
                                </div>

                                <div className="mt-3 pt-3 border-t border-gray-200">
                                  <h6 className="font-medium text-gray-900 mb-1">Business Justification</h6>
                                  <p className="text-sm text-gray-700">{agent.businessJustification}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      }
                    ]}
                  />
                ))}
              </div>
            )}

            {/* Quality Requirements */}
            {viewMode === 'requirements' && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">Quality Requirements</h2>

                {projectIntelligenceQualityRequirements.map((req) => (
                  <SimpleProgressiveDisclosure
                    key={req.id}
                    title={req.title}
                    description={req.description}
                    clarityLevel={clarityLevel}
                    levels={[
                      {
                        id: 'requirement-details',
                        label: 'Details',
                        content: (
                          <div className="space-y-4">
                            <div className="flex items-center gap-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                req.priority === 'critical' ? 'bg-red-100 text-red-800' :
                                req.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                                {req.priority.toUpperCase()}
                              </span>
                              <span className="text-sm text-gray-600">
                                {Math.round(req.confidence * 100)}% confidence
                              </span>
                            </div>

                            {clarityLevel !== 'beginner' && (
                              <div className="bg-blue-50 rounded-lg p-3">
                                <h5 className="font-medium text-gray-900 mb-2">Implementation Notes</h5>
                                {req.implementationNotes.map((note, idx) => (
                                  <div key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                                    <div className="w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                                    <span>{note}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {clarityLevel === 'expert' && req.sourceTraces.length > 0 && (
                              <div className="bg-gray-50 rounded-lg p-4">
                                <h5 className="font-medium text-gray-900 mb-2">Source Evidence</h5>
                                {req.sourceTraces.map((trace, idx) => (
                                  <div key={idx} className="border-l-4 border-purple-500 pl-3 py-2">
                                    <div className="text-sm font-medium text-gray-900">"{trace.extractedElement}"</div>
                                    <div className="text-xs text-gray-600 mt-1">
                                      {trace.sourceDocument} • Page {trace.pageNumber} • {Math.round(trace.confidence * 100)}% confidence
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )
                      }
                    ]}
                  />
                ))}
              </div>
            )}

            {/* Team & Resources */}
            {viewMode === 'team' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Team Overview</h2>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600">{projectIntelligenceTeamComposition.totalTeamSize}</div>
                      <div className="text-sm text-gray-600">Team Members</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600">{projectIntelligenceTeamComposition.totalHours}</div>
                      <div className="text-sm text-gray-600">Total Hours</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600">{projectIntelligenceTeamComposition.estimatedCost}</div>
                      <div className="text-sm text-gray-600">Est. Cost</div>
                    </div>
                  </div>
                </div>

                {projectIntelligenceTeamComposition.roles.map((role) => (
                  <SimpleProgressiveDisclosure
                    key={role.role}
                    title={`${role.role} (${role.count})`}
                    description={role.estimatedHours}
                    clarityLevel={clarityLevel}
                    levels={[
                      {
                        id: 'role-details',
                        label: 'Details',
                        content: (
                          <div className="space-y-4">
                            {clarityLevel !== 'beginner' && (
                              <div>
                                <h5 className="font-medium text-gray-900 mb-2">Key Responsibilities</h5>
                                {role.responsibilities.map((resp, idx) => (
                                  <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                                    <CheckCircle className="w-3 h-3 text-green-500" />
                                    <span>{resp}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {clarityLevel === 'expert' && (
                              <div>
                                <h5 className="font-medium text-gray-900 mb-2">Required Skills</h5>
                                <div className="flex flex-wrap gap-2">
                                  {role.skillsRequired.map((skill, idx) => (
                                    <span key={idx} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      }
                    ]}
                  />
                ))}
              </div>
            )}

            {/* Quality System */}
            {viewMode === 'quality' && (
              <div className="space-y-6">
                <div className="text-center py-8">
                  <Shield className="w-16 h-16 mx-auto mb-4 text-purple-400" />
                  <h2 className="text-xl font-semibold text-gray-700 mb-2">Quality System Builder</h2>
                  <p className="text-gray-500 max-w-md mx-auto">
                    The quality system builder provides comprehensive quality monitoring
                    and assurance tools integrated with the ProjectIntelligence workflow.
                  </p>
                  <Button className="mt-4 bg-purple-600 hover:bg-purple-700">
                    Open Quality System Builder
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default ProjectIntelligenceSmartInterface;