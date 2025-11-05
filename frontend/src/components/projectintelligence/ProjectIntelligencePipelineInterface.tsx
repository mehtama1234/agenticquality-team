import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';
import { Badge } from '../ui/badge';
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
  Play,
  Sparkles
} from 'lucide-react';

interface PipelineStage {
  id: number;
  title: string;
  icon: React.ReactNode;
  description: string;
  whatWeExtract: string;
  amazonExample: string;
  llmReasoning: string;
  concreteOutputs: string[];
  color: string;
}

const ProjectIntelligencePipelineInterface: React.FC = () => {
  const [activeStage, setActiveStage] = useState<number>(1);

  const stages: PipelineStage[] = [
    {
      id: 1,
      title: "Document Type Recognition",
      icon: <FileText className="w-5 h-5" />,
      description: "Figure out what kind of instruction document this is",
      whatWeExtract: "Document category, purpose, target audience, and format type",
      amazonExample: "Amazon 3P SOP = Work instruction manual for checking AI responses",
      llmReasoning: "I analyze the document structure, headers, and language patterns. When I see 'SOP' (Standard Operating Procedure), evaluation forms, and step-by-step instructions, I recognize this as a work manual. The repetitive use of 'evaluator must' and 'response should' tells me this teaches workers specific tasks.",
      concreteOutputs: [
        "Document type: Work instruction manual",
        "Purpose: Quality evaluation of AI responses",
        "Target audience: Human evaluators and reviewers",
        "Format: Step-by-step procedural guide with forms"
      ],
      color: "bg-purple-50 border-purple-200 text-purple-700"
    },
    {
      id: 2,
      title: "Work Tasks Identification",
      icon: <CheckCircle className="w-5 h-5" />,
      description: "Find the specific jobs workers do every day",
      whatWeExtract: "Daily tasks, work steps, time requirements, and deliverables",
      amazonExample: "Workers read AI responses, answer 16 questions, give scores 1-5, write explanations",
      llmReasoning: "I scan for action verbs and numbered lists. When I see 'evaluate', 'score', 'review', and specific numbers like '16 questions' or '1-5 scale', these are concrete tasks. Time phrases like '15-20 minutes' show work requirements. Lists starting with 'must', 'should', or 'evaluate' indicate daily work.",
      concreteOutputs: [
        "Task 1: Read user's original question (1-2 minutes)",
        "Task 2: Read AI's response carefully (3-4 minutes)",
        "Task 3: Check response against sources (5-7 minutes)",
        "Task 4: Complete 16-question evaluation form (8-10 minutes)",
        "Task 5: Assign 1-5 quality score (1 minute)",
        "Task 6: Write explanation for score (2-3 minutes)"
      ],
      color: "bg-blue-50 border-blue-200 text-blue-700"
    },
    {
      id: 3,
      title: "Quality Rules Discovery",
      icon: <Target className="w-5 h-5" />,
      description: "Find rules about what makes work good or bad",
      whatWeExtract: "Quality standards, acceptance criteria, and evaluation rules",
      amazonExample: "AI must answer the question, use real sources, stay on topic, no made-up facts",
      llmReasoning: "I look for phrases like 'must not', 'should be', 'criteria', and 'acceptable'. Negative words like 'hallucination', 'fabricated', 'inaccurate' reveal what's forbidden. Positive words like 'factual', 'relevant', 'complete' show requirements. When I see scoring rubrics, these define quality levels.",
      concreteOutputs: [
        "Rule 1: Response must directly address user's question",
        "Rule 2: No fabricated or hallucinated information allowed",
        "Rule 3: All claims must have source verification",
        "Rule 4: Response must be complete and comprehensive",
        "Rule 5: Content must stay focused on the query topic"
      ],
      color: "bg-green-50 border-green-200 text-green-700"
    },
    {
      id: 4,
      title: "Step-by-Step Process",
      icon: <Settings className="w-5 h-5" />,
      description: "Find the exact workflow workers follow",
      whatWeExtract: "Sequential steps, timing, dependencies, and workflow order",
      amazonExample: "7-step evaluation process taking 15-20 minutes each, with specific order required",
      llmReasoning: "I identify numbered steps, sequential language like 'first', 'then', 'next', and time indicators. Phrases like 'before proceeding' or 'only after' show dependencies. When I see estimated times per step, this reveals the expected workflow pace and structure.",
      concreteOutputs: [
        "Step 1: Open evaluation interface (30 seconds)",
        "Step 2: Review source materials thoroughly (5-7 minutes)",
        "Step 3: Read AI response with attention to detail (3-4 minutes)",
        "Step 4: Complete evaluation questions sequentially (8-10 minutes)",
        "Step 5: Calculate and assign final score (1 minute)",
        "Step 6: Write detailed justification notes (2-3 minutes)",
        "Step 7: Submit completed evaluation (30 seconds)"
      ],
      color: "bg-orange-50 border-orange-200 text-orange-700"
    },
    {
      id: 5,
      title: "Team Roles and Skills",
      icon: <Users className="w-5 h-5" />,
      description: "Find what kinds of people and skills are needed",
      whatWeExtract: "Job roles, required expertise, team structure, and responsibilities",
      amazonExample: "Need evaluators who read technical docs, reviewers who check work, subject experts",
      llmReasoning: "I look for role titles, skill requirements, and team hierarchy indicators. Words like 'evaluator', 'reviewer', 'expert' define roles. Phrases about experience, qualifications, or 'familiarity with' reveal skill needs. Numbers like 'team of 5' show structure.",
      concreteOutputs: [
        "Role 1: Quality Evaluators (5 people) - Core evaluation work",
        "Role 2: Senior Reviewer (1 person) - Quality assurance oversight",
        "Role 3: Subject Matter Expert (1 person) - Complex case resolution",
        "Role 4: Quality Analyst (1 person) - Performance tracking",
        "Required skills: Technical reading, attention to detail, fact-checking ability"
      ],
      color: "bg-indigo-50 border-indigo-200 text-indigo-700"
    },
    {
      id: 6,
      title: "Tools and Resources",
      icon: <BarChart className="w-5 h-5" />,
      description: "Find what tools, forms, and materials workers need",
      whatWeExtract: "Software tools, forms, templates, reference materials, and equipment",
      amazonExample: "16-question form, 5-point scoring scale, source checklist, quality tracking spreadsheet",
      llmReasoning: "I scan for mentions of forms, software, templates, and reference materials. Words like 'interface', 'system', 'form', 'checklist' indicate tools. Numbers in forms (like '16 questions') and scales (like '1-5') show specific tool requirements. Training materials and documentation needs are also identified.",
      concreteOutputs: [
        "Tool 1: Digital evaluation form with 16 standardized questions",
        "Tool 2: 5-point quality scoring interface (1=poor to 5=excellent)",
        "Tool 3: Source verification checklist template",
        "Tool 4: Quality metrics tracking dashboard",
        "Tool 5: Training documentation and reference guides",
        "Tool 6: Weekly calibration meeting materials"
      ],
      color: "bg-teal-50 border-teal-200 text-teal-700"
    },
    {
      id: 7,
      title: "Success Measurements",
      icon: <TrendingUp className="w-5 h-5" />,
      description: "Find how to know if the work is going well",
      whatWeExtract: "KPIs, targets, deadlines, quality thresholds, and success metrics",
      amazonExample: "90% completion in 24 hours, 80% agreement between workers, under 5% escalations",
      llmReasoning: "I identify percentage targets, time limits, and measurable outcomes. Words like 'target', 'goal', 'within', 'less than', 'minimum' indicate metrics. Agreement rates, completion times, and quality thresholds show how success is measured. SLA terms reveal performance expectations.",
      concreteOutputs: [
        "Metric 1: 90% task completion within 24-hour SLA",
        "Metric 2: Minimum 80% inter-evaluator agreement rate",
        "Metric 3: Less than 5% of cases requiring escalation",
        "Metric 4: 100% source verification for all factual claims",
        "Metric 5: Average 15-20 minutes per evaluation task",
        "Metric 6: Weekly team calibration sessions with 95% attendance"
      ],
      color: "bg-purple-50 border-purple-200 text-purple-700"
    }
  ];

  const currentStage = stages.find(s => s.id === activeStage);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Brain className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">ProjectIntelligence</h1>
              <p className="text-sm text-gray-600">Pipeline Stages</p>
            </div>
          </div>
          <Badge variant="outline" className="text-purple-600 border-purple-200">
            7 Extraction Stages
          </Badge>
        </div>

        {/* Stage Navigation */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {stages.map((stage) => (
            <button
              key={stage.id}
              onClick={() => setActiveStage(stage.id)}
              className={`w-full text-left p-3 rounded-lg border transition-all duration-200 ${
                activeStage === stage.id
                  ? 'bg-purple-50 border-purple-200 shadow-sm'
                  : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg ${
                  activeStage === stage.id ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  {stage.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-medium ${
                      activeStage === stage.id ? 'text-purple-600' : 'text-gray-500'
                    }`}>
                      Stage {stage.id}
                    </span>
                    {activeStage === stage.id && (
                      <Play className="w-3 h-3 text-purple-500" />
                    )}
                  </div>
                  <h3 className={`font-medium text-sm leading-tight ${
                    activeStage === stage.id ? 'text-purple-900' : 'text-gray-900'
                  }`}>
                    {stage.title}
                  </h3>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                    {stage.description}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {currentStage && (
          <div className="p-8">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-purple-100 rounded-xl">
                  {currentStage.icon}
                  <span className="sr-only">{currentStage.title}</span>
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-purple-600 border-purple-200">
                      Stage {currentStage.id} of 7
                    </Badge>
                    <Badge variant="secondary">
                      Active
                    </Badge>
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 mt-1">
                    {currentStage.title}
                  </h1>
                  <p className="text-gray-600 mt-1">
                    {currentStage.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Content Cards */}
            <div className="grid gap-6">
              {/* What We Extract */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                    <span>What We Extract</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">{currentStage.whatWeExtract}</p>
                </CardContent>
              </Card>

              {/* Amazon Example */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <span>Amazon 3P SOP Example</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-blue-800 font-medium">{currentStage.amazonExample}</p>
                  </div>
                </CardContent>
              </Card>

              {/* LLM Reasoning */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Lightbulb className="w-5 h-5 text-yellow-600" />
                    <span>How AI Figures This Out</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-yellow-800">{currentStage.llmReasoning}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Concrete Outputs */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span>Concrete Outputs</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {currentStage.concreteOutputs.map((output, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div className="w-6 h-6 bg-green-200 text-green-700 rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
                          {index + 1}
                        </div>
                        <p className="text-green-800 text-sm">{output}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Navigation */}
              <div className="flex justify-between items-center pt-6">
                <Button
                  variant="outline"
                  onClick={() => setActiveStage(Math.max(1, activeStage - 1))}
                  disabled={activeStage === 1}
                >
                  Previous Stage
                </Button>

                <div className="text-sm text-gray-500">
                  Stage {activeStage} of {stages.length}
                </div>

                <Button
                  onClick={() => setActiveStage(Math.min(stages.length, activeStage + 1))}
                  disabled={activeStage === stages.length}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Next Stage
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectIntelligencePipelineInterface;