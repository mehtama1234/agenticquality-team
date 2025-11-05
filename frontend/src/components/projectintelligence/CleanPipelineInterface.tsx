import React, { useState } from 'react';
import {
  FileText,
  CheckCircle,
  Target,
  Settings,
  Users,
  BarChart,
  TrendingUp,
  Brain,
  Lightbulb,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Bot,
  DollarSign,
  Clock
} from 'lucide-react';

interface PipelineStage {
  id: number;
  title: string;
  icon: React.ReactNode;
  description: string;
  whatWeExtract: string;
  amazonExample: string;
  aiReasoning: string;
  concreteOutputs: string[];
}

const CleanPipelineInterface: React.FC = () => {
  const [activeStage, setActiveStage] = useState<number>(1);

  const stages: PipelineStage[] = [
    {
      id: 1,
      title: "Document Type Recognition",
      icon: <FileText className="w-6 h-6" />,
      description: "Figure out what kind of instruction document this is",
      whatWeExtract: "Document category, purpose, target audience, and format type",
      amazonExample: "Amazon 3P SOP = Work instruction manual for checking AI responses",
      aiReasoning: "I analyze the document structure, headers, and language patterns. When I see 'SOP' (Standard Operating Procedure), evaluation forms, and step-by-step instructions, I recognize this as a work manual. The repetitive use of 'evaluator must' and 'response should' tells me this teaches workers specific tasks.",
      concreteOutputs: [
        "Document type: Work instruction manual",
        "Purpose: Quality evaluation of AI responses",
        "Target audience: Human evaluators and reviewers",
        "Format: Step-by-step procedural guide with forms"
      ]
    },
    {
      id: 2,
      title: "Work Tasks Identification",
      icon: <CheckCircle className="w-6 h-6" />,
      description: "Find the specific jobs workers do every day",
      whatWeExtract: "Daily tasks, work steps, time requirements, and deliverables",
      amazonExample: "Workers read AI responses, answer 16 questions, give scores 1-5, write explanations",
      aiReasoning: "I scan for action verbs and numbered lists. When I see 'evaluate', 'score', 'review', and specific numbers like '16 questions' or '1-5 scale', these are concrete tasks. Time phrases like '15-20 minutes' show work requirements. Lists starting with 'must', 'should', or 'evaluate' indicate daily work.",
      concreteOutputs: [
        "Task 1: Read user's original question (1-2 minutes)",
        "Task 2: Read AI's response carefully (3-4 minutes)",
        "Task 3: Check response against sources (5-7 minutes)",
        "Task 4: Complete 16-question evaluation form (8-10 minutes)",
        "Task 5: Assign 1-5 quality score (1 minute)",
        "Task 6: Write explanation for score (2-3 minutes)"
      ]
    },
    {
      id: 3,
      title: "Quality Rules Discovery",
      icon: <Target className="w-6 h-6" />,
      description: "Find rules about what makes work good or bad",
      whatWeExtract: "Quality standards, acceptance criteria, and evaluation rules",
      amazonExample: "AI must answer the question, use real sources, stay on topic, no made-up facts",
      aiReasoning: "I look for phrases like 'must not', 'should be', 'criteria', and 'acceptable'. Negative words like 'hallucination', 'fabricated', 'inaccurate' reveal what's forbidden. Positive words like 'factual', 'relevant', 'complete' show requirements. When I see scoring rubrics, these define quality levels.",
      concreteOutputs: [
        "Rule 1: Response must directly address user's question",
        "Rule 2: No fabricated or hallucinated information allowed",
        "Rule 3: All claims must have source verification",
        "Rule 4: Response must be complete and comprehensive",
        "Rule 5: Content must stay focused on the query topic"
      ]
    },
    {
      id: 4,
      title: "Step-by-Step Process",
      icon: <Settings className="w-6 h-6" />,
      description: "Find the exact workflow workers follow",
      whatWeExtract: "Sequential steps, timing, dependencies, and workflow order",
      amazonExample: "7-step evaluation process taking 15-20 minutes each, with specific order required",
      aiReasoning: "I identify numbered steps, sequential language like 'first', 'then', 'next', and time indicators. Phrases like 'before proceeding' or 'only after' show dependencies. When I see estimated times per step, this reveals the expected workflow pace and structure.",
      concreteOutputs: [
        "Step 1: Open evaluation interface (30 seconds)",
        "Step 2: Review source materials thoroughly (5-7 minutes)",
        "Step 3: Read AI response with attention to detail (3-4 minutes)",
        "Step 4: Complete evaluation questions sequentially (8-10 minutes)",
        "Step 5: Calculate and assign final score (1 minute)",
        "Step 6: Write detailed justification notes (2-3 minutes)",
        "Step 7: Submit completed evaluation (30 seconds)"
      ]
    },
    {
      id: 5,
      title: "Team Roles and Skills",
      icon: <Users className="w-6 h-6" />,
      description: "Find what kinds of people and skills are needed",
      whatWeExtract: "Job roles, required expertise, team structure, and responsibilities",
      amazonExample: "Need evaluators who read technical docs, reviewers who check work, subject experts",
      aiReasoning: "I look for role titles, skill requirements, and team hierarchy indicators. Words like 'evaluator', 'reviewer', 'expert' define roles. Phrases about experience, qualifications, or 'familiarity with' reveal skill needs. Numbers like 'team of 5' show structure.",
      concreteOutputs: [
        "Role 1: Quality Evaluators (5 people) - Core evaluation work",
        "Role 2: Senior Reviewer (1 person) - Quality assurance oversight",
        "Role 3: Subject Matter Expert (1 person) - Complex case resolution",
        "Role 4: Quality Analyst (1 person) - Performance tracking",
        "Required skills: Technical reading, attention to detail, fact-checking ability"
      ]
    },
    {
      id: 6,
      title: "Tools and Resources",
      icon: <BarChart className="w-6 h-6" />,
      description: "Find what tools, forms, and materials workers need",
      whatWeExtract: "Software tools, forms, templates, reference materials, and equipment",
      amazonExample: "16-question form, 5-point scoring scale, source checklist, quality tracking spreadsheet",
      aiReasoning: "I scan for mentions of forms, software, templates, and reference materials. Words like 'interface', 'system', 'form', 'checklist' indicate tools. Numbers in forms (like '16 questions') and scales (like '1-5') show specific tool requirements. Training materials and documentation needs are also identified.",
      concreteOutputs: [
        "Tool 1: Digital evaluation form with 16 standardized questions",
        "Tool 2: 5-point quality scoring interface (1=poor to 5=excellent)",
        "Tool 3: Source verification checklist template",
        "Tool 4: Quality metrics tracking dashboard",
        "Tool 5: Training documentation and reference guides",
        "Tool 6: Weekly calibration meeting materials"
      ]
    },
    {
      id: 7,
      title: "Success Measurements",
      icon: <TrendingUp className="w-6 h-6" />,
      description: "Find how to know if the work is going well",
      whatWeExtract: "KPIs, targets, deadlines, quality thresholds, and success metrics",
      amazonExample: "90% completion in 24 hours, 80% agreement between workers, under 5% escalations",
      aiReasoning: "I identify percentage targets, time limits, and measurable outcomes. Words like 'target', 'goal', 'within', 'less than', 'minimum' indicate metrics. Agreement rates, completion times, and quality thresholds show how success is measured. SLA terms reveal performance expectations.",
      concreteOutputs: [
        "Metric 1: 90% task completion within 24-hour SLA",
        "Metric 2: Minimum 80% inter-evaluator agreement rate",
        "Metric 3: Less than 5% of cases requiring escalation",
        "Metric 4: 100% source verification for all factual claims",
        "Metric 5: Average 15-20 minutes per evaluation task",
        "Metric 6: Weekly team calibration sessions with 95% attendance"
      ]
    }
  ];

  const currentStage = stages.find(s => s.id === activeStage);

  const nextStage = () => {
    if (activeStage < stages.length) {
      setActiveStage(activeStage + 1);
    }
  };

  const prevStage = () => {
    if (activeStage > 1) {
      setActiveStage(activeStage - 1);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white py-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Brain className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">ProjectIntelligence Pipeline</h1>
              <p className="text-purple-100 mt-1">See exactly what gets extracted from client documents</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-8">
          {/* Sidebar */}
          <div className="w-80 flex-shrink-0">
            <div className="bg-gray-50 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Sparkles className="w-5 h-5 text-purple-600 mr-2" />
                Pipeline Stages
              </h2>

              <div className="space-y-3">
                {stages.map((stage) => (
                  <button
                    key={stage.id}
                    onClick={() => setActiveStage(stage.id)}
                    className={`w-full text-left p-4 rounded-lg transition-all duration-200 ${
                      activeStage === stage.id
                        ? 'bg-purple-600 text-white shadow-lg'
                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-lg ${
                        activeStage === stage.id ? 'bg-white/20' : 'bg-purple-100'
                      }`}>
                        <div className={activeStage === stage.id ? 'text-white' : 'text-purple-600'}>
                          {stage.icon}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-xs font-medium ${
                            activeStage === stage.id ? 'text-purple-200' : 'text-purple-600'
                          }`}>
                            Stage {stage.id}
                          </span>
                        </div>
                        <h3 className={`font-medium text-sm leading-tight ${
                          activeStage === stage.id ? 'text-white' : 'text-gray-900'
                        }`}>
                          {stage.title}
                        </h3>
                        <p className={`text-xs mt-1 line-clamp-2 ${
                          activeStage === stage.id ? 'text-purple-100' : 'text-gray-600'
                        }`}>
                          {stage.description}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {currentStage && (
              <div className="space-y-6">
                {/* Stage Header */}
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="p-3 bg-purple-100 rounded-xl">
                        <div className="text-purple-600">
                          {currentStage.icon}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
                            Stage {currentStage.id} of {stages.length}
                          </span>
                          <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                            Active
                          </span>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">
                          {currentStage.title}
                        </h1>
                        <p className="text-gray-600 mt-1">
                          {currentStage.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Content Cards */}
                <div className="grid gap-6">
                  {/* What We Extract */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <Sparkles className="w-5 h-5 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900">What We Extract</h2>
                    </div>
                    <p className="text-gray-700 leading-relaxed">{currentStage.whatWeExtract}</p>
                  </div>

                  {/* Amazon Example */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <FileText className="w-5 h-5 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900">Amazon 3P SOP Example</h2>
                    </div>
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <p className="text-purple-800 font-medium">{currentStage.amazonExample}</p>
                    </div>
                  </div>

                  {/* AI Reasoning */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <Lightbulb className="w-5 h-5 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900">How AI Figures This Out</h2>
                    </div>
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <p className="text-purple-800 leading-relaxed">{currentStage.aiReasoning}</p>
                    </div>
                  </div>

                  {/* Stage-specific content */}
                  {currentStage.id === 2 && (
                    <div className="bg-white border border-gray-200 rounded-xl p-6">
                      <div className="flex items-center space-x-2 mb-4">
                        <Bot className="w-5 h-5 text-purple-600" />
                        <h2 className="text-lg font-semibold text-gray-900">AI Agents Portfolio</h2>
                      </div>

                      <div className="space-y-4">
                        {/* Quality Assurance Agent */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">Quality Assurance Agent</h3>
                          <p className="text-sm text-purple-700 mb-3">Monitors annotation accuracy in real-time and flags quality issues</p>

                          <div className="flex items-center gap-4 mb-4">
                            <div className="bg-blue-50 rounded-lg p-3">
                              <div className="text-lg font-bold text-blue-600">94.2%</div>
                              <div className="text-xs text-gray-600">Accuracy</div>
                            </div>
                            <div className="bg-green-50 rounded-lg p-3">
                              <div className="text-lg font-bold text-green-600">90%</div>
                              <div className="text-xs text-gray-600">Automation</div>
                            </div>
                            <div className="bg-purple-50 rounded-lg p-3">
                              <div className="text-sm font-medium text-purple-600">40% reduction in QA review time</div>
                              <div className="text-xs text-gray-600">Time Savings</div>
                            </div>
                          </div>

                          <div className="bg-white rounded-lg p-4">
                            <h5 className="font-medium text-gray-900 mb-2">Capabilities</h5>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Real-time accuracy tracking</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Consensus validation</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Quality trend analysis</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Automated reporting</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Cultural Sensitivity Agent */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">Cultural Sensitivity Agent</h3>
                          <p className="text-sm text-purple-700 mb-3">Detects potential cultural bias and inappropriate characterizations</p>

                          <div className="flex items-center gap-4 mb-4">
                            <div className="bg-blue-50 rounded-lg p-3">
                              <div className="text-lg font-bold text-blue-600">87.3%</div>
                              <div className="text-xs text-gray-600">Accuracy</div>
                            </div>
                            <div className="bg-green-50 rounded-lg p-3">
                              <div className="text-lg font-bold text-green-600">85%</div>
                              <div className="text-xs text-gray-600">Automation</div>
                            </div>
                            <div className="bg-purple-50 rounded-lg p-3">
                              <div className="text-sm font-medium text-purple-600">60% faster cultural review process</div>
                              <div className="text-xs text-gray-600">Time Savings</div>
                            </div>
                          </div>

                          <div className="bg-white rounded-lg p-4">
                            <h5 className="font-medium text-gray-900 mb-2">Capabilities</h5>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Cultural bias detection</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Inappropriate content flagging</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Diversity guidelines enforcement</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Cultural expert escalation</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Progress Tracking Agent */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">Progress Tracking Agent</h3>
                          <p className="text-sm text-purple-700 mb-3">Tracks project progress, predicts delays, and optimizes resource allocation</p>

                          <div className="flex items-center gap-4 mb-4">
                            <div className="bg-blue-50 rounded-lg p-3">
                              <div className="text-lg font-bold text-blue-600">91.8%</div>
                              <div className="text-xs text-gray-600">Accuracy</div>
                            </div>
                            <div className="bg-green-50 rounded-lg p-3">
                              <div className="text-lg font-bold text-green-600">95%</div>
                              <div className="text-xs text-gray-600">Automation</div>
                            </div>
                            <div className="bg-purple-50 rounded-lg p-3">
                              <div className="text-sm font-medium text-purple-600">30% reduction in project management overhead</div>
                              <div className="text-xs text-gray-600">Time Savings</div>
                            </div>
                          </div>

                          <div className="bg-white rounded-lg p-4">
                            <h5 className="font-medium text-gray-900 mb-2">Capabilities</h5>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Real-time progress monitoring</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Delay prediction</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Resource optimization</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Automated client updates</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStage.id === 4 && (
                    <div className="bg-white border border-gray-200 rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold text-gray-900">Workflow Stages</h2>
                        <div className="text-sm text-gray-600">
                          Total Duration: 4 weeks
                        </div>
                      </div>

                      <div className="space-y-4">
                        {/* Video Review & Setup */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">1. Video Review & Setup</h3>
                          <p className="text-sm text-purple-700 mb-3">Initial video quality check and annotation workspace setup</p>

                          <div className="flex items-center gap-4 mb-4">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">2 hours</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">1 roles</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Bot className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">1 AI agents</span>
                            </div>
                          </div>

                          <div className="bg-white rounded-lg p-3">
                            <h5 className="font-medium text-gray-900 mb-2">Deliverables</h5>
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">Quality checklist</span>
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">Annotation workspace</span>
                            </div>
                          </div>
                        </div>

                        {/* Training & Calibration */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">2. Annotator Training & Calibration</h3>
                          <p className="text-sm text-purple-700 mb-3">Train team on character identification guidelines and cultural sensitivity</p>

                          <div className="flex items-center gap-4 mb-4">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">1 week</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">2 roles</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Bot className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">2 AI agents</span>
                            </div>
                          </div>

                          <div className="bg-white rounded-lg p-3">
                            <h5 className="font-medium text-gray-900 mb-2">Deliverables</h5>
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">Training materials</span>
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">Calibration test results</span>
                            </div>
                          </div>
                        </div>

                        {/* Primary Annotation */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">3. Primary Annotation Phase</h3>
                          <p className="text-sm text-purple-700 mb-3">Character identification and labeling with quality monitoring</p>

                          <div className="flex items-center gap-4 mb-4">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">3 weeks</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">2 roles</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Bot className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">3 AI agents</span>
                            </div>
                          </div>

                          <div className="bg-white rounded-lg p-3">
                            <h5 className="font-medium text-gray-900 mb-2">Deliverables</h5>
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">Annotated video segments</span>
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">Quality reports</span>
                            </div>
                          </div>
                        </div>

                        {/* Quality Assurance */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">4. Quality Assurance Review</h3>
                          <p className="text-sm text-purple-700 mb-3">Independent QA review with consensus resolution</p>

                          <div className="flex items-center gap-4 mb-4">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">3 days</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">1 roles</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Bot className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">1 AI agents</span>
                            </div>
                          </div>

                          <div className="bg-white rounded-lg p-3">
                            <h5 className="font-medium text-gray-900 mb-2">Deliverables</h5>
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">QA report</span>
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">Final annotations</span>
                            </div>
                          </div>
                        </div>

                        {/* Delivery & Handoff */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">5. Client Delivery & Handoff</h3>
                          <p className="text-sm text-purple-700 mb-3">Final delivery with documentation and post-project review</p>

                          <div className="flex items-center gap-4 mb-4">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">2 days</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">1 roles</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Bot className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">1 AI agents</span>
                            </div>
                          </div>

                          <div className="bg-white rounded-lg p-3">
                            <h5 className="font-medium text-gray-900 mb-2">Deliverables</h5>
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">Final deliverables</span>
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">Project retrospective</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStage.id === 5 && (
                    <div className="bg-white border border-gray-200 rounded-xl p-6">
                      <div className="flex items-center space-x-2 mb-4">
                        <Users className="w-5 h-5 text-purple-600" />
                        <h2 className="text-lg font-semibold text-gray-900">Team & Resources</h2>
                      </div>

                      <div className="mb-6">
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                          <h3 className="text-xl font-semibold text-gray-900 mb-4">Team Overview</h3>
                          <div className="grid grid-cols-3 gap-4">
                            <div className="text-center">
                              <div className="text-3xl font-bold text-purple-600">13</div>
                              <div className="text-sm text-gray-600">Team Members</div>
                            </div>
                            <div className="text-center">
                              <div className="text-3xl font-bold text-blue-600">960</div>
                              <div className="text-sm text-gray-600">Total Hours</div>
                            </div>
                            <div className="text-center">
                              <div className="text-3xl font-bold text-green-600">$48,000 - $52,000</div>
                              <div className="text-sm text-gray-600">Est. Cost</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {/* Project Manager */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">Project Manager (1)</h3>
                          <p className="text-sm text-purple-700 mb-3">80 hours over 4 weeks</p>

                          <div className="mb-3">
                            <h5 className="font-medium text-gray-900 mb-2">Key Responsibilities</h5>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Timeline management</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Client communication</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Risk mitigation</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h5 className="font-medium text-gray-900 mb-2">Required Skills</h5>
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">Entertainment project experience</span>
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">Quality management</span>
                            </div>
                          </div>
                        </div>

                        {/* Lead Annotator */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">Lead Annotator (1)</h3>
                          <p className="text-sm text-purple-700 mb-3">120 hours over 4 weeks</p>

                          <div className="mb-3">
                            <h5 className="font-medium text-gray-900 mb-2">Key Responsibilities</h5>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Team training</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Quality calibration</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Consensus resolution</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h5 className="font-medium text-gray-900 mb-2">Required Skills</h5>
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">Character identification expertise</span>
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">Cultural awareness</span>
                            </div>
                          </div>
                        </div>

                        {/* Annotators */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">Annotators (8)</h3>
                          <p className="text-sm text-purple-700 mb-3">640 hours total (80 hours each)</p>

                          <div className="mb-3">
                            <h5 className="font-medium text-gray-900 mb-2">Key Responsibilities</h5>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Primary character identification</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Cultural sensitivity</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Quality maintenance</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h5 className="font-medium text-gray-900 mb-2">Required Skills</h5>
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">Entertainment content knowledge</span>
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">Cultural sensitivity</span>
                            </div>
                          </div>
                        </div>

                        {/* QA Reviewers */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">QA Reviewers (2)</h3>
                          <p className="text-sm text-purple-700 mb-3">80 hours total (40 hours each)</p>

                          <div className="mb-3">
                            <h5 className="font-medium text-gray-900 mb-2">Key Responsibilities</h5>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Independent quality review</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Consensus validation</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Final approval</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h5 className="font-medium text-gray-900 mb-2">Required Skills</h5>
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">Quality assurance</span>
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">Entertainment domain expertise</span>
                            </div>
                          </div>
                        </div>

                        {/* Cultural Expert */}
                        <div className="p-6 bg-purple-50 border border-purple-200 rounded-lg">
                          <h3 className="font-medium text-purple-900 mb-2">Cultural Expert (1)</h3>
                          <p className="text-sm text-purple-700 mb-3">40 hours over 4 weeks</p>

                          <div className="mb-3">
                            <h5 className="font-medium text-gray-900 mb-2">Key Responsibilities</h5>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Cultural appropriateness review</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Bias detection</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span>Training support</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h5 className="font-medium text-gray-900 mb-2">Required Skills</h5>
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">Cultural diversity expertise</span>
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">Entertainment industry knowledge</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Concrete Outputs */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <CheckCircle className="w-5 h-5 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900">Concrete Outputs</h2>
                    </div>
                    <div className="space-y-3">
                      {currentStage.concreteOutputs.map((output, index) => (
                        <div key={index} className="flex items-start space-x-3 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                          <div className="w-8 h-8 bg-purple-200 text-purple-700 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">
                            {index + 1}
                          </div>
                          <p className="text-purple-800 leading-relaxed">{output}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between items-center pt-8">
                  <button
                    onClick={prevStage}
                    disabled={activeStage === 1}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${
                      activeStage === 1
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous Stage</span>
                  </button>

                  <div className="text-sm text-gray-500 font-medium">
                    Stage {activeStage} of {stages.length}
                  </div>

                  <button
                    onClick={nextStage}
                    disabled={activeStage === stages.length}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${
                      activeStage === stages.length
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-purple-600 text-white hover:bg-purple-700'
                    }`}
                  >
                    <span>Next Stage</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CleanPipelineInterface;