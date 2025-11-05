import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';
import { Badge } from '../ui/badge';
import { ChevronRight, ChevronDown, FileText, Users, CheckCircle, Settings, Target, BarChart } from 'lucide-react';

interface StageData {
  id: number;
  title: string;
  icon: React.ReactNode;
  description: string;
  whatWeExtract: string;
  example: string;
  concreteOutput: string[];
}

const ProjectIntelligenceStageInterface: React.FC = () => {
  const [activeStage, setActiveStage] = useState<number>(1);
  const [expandedStages, setExpandedStages] = useState<number[]>([1]);

  const stages: StageData[] = [
    {
      id: 1,
      title: "Document Type Recognition",
      icon: <FileText className="w-5 h-5" />,
      description: "We figure out what kind of instruction document this is",
      whatWeExtract: "Whether this is a work manual, quality guide, training document, or procedure checklist",
      example: "Amazon 3P SOP = Work instruction manual for checking AI responses",
      concreteOutput: [
        "Document type: Work instruction manual",
        "Purpose: Teaches workers how to check AI responses",
        "Target audience: Quality evaluators",
        "Format: Step-by-step procedure guide"
      ]
    },
    {
      id: 2,
      title: "Work Tasks Identification",
      icon: <CheckCircle className="w-5 h-5" />,
      description: "We find the specific jobs workers need to do every day",
      whatWeExtract: "The actual tasks, steps, and activities that workers perform",
      example: "Workers read AI responses, answer 16 questions, give scores 1-5, write explanations",
      concreteOutput: [
        "Task 1: Read user's original question",
        "Task 2: Read AI's response to question",
        "Task 3: Check AI response against source materials",
        "Task 4: Answer 16 yes/no evaluation questions",
        "Task 5: Give overall score from 1-5",
        "Task 6: Write explanation for the score"
      ]
    },
    {
      id: 3,
      title: "Quality Rules Discovery",
      icon: <Target className="w-5 h-5" />,
      description: "We find the rules about what makes work good or bad",
      whatWeExtract: "The standards, requirements, and criteria that define quality",
      example: "AI must answer the question, use real sources, stay on topic, no made-up facts",
      concreteOutput: [
        "Rule 1: AI must directly answer the user's question",
        "Rule 2: AI cannot make up facts not in sources",
        "Rule 3: AI must use reliable, verified sources only",
        "Rule 4: AI response must be complete and comprehensive",
        "Rule 5: AI must stay focused on the topic asked"
      ]
    },
    {
      id: 4,
      title: "Step-by-Step Process",
      icon: <Settings className="w-5 h-5" />,
      description: "We find the exact workflow workers follow for each piece of work",
      whatWeExtract: "The sequence of steps, timing, and procedures for completing work",
      example: "7-step evaluation process taking 15-20 minutes each, with specific order required",
      concreteOutput: [
        "Step 1: Open evaluation form (1 minute)",
        "Step 2: Read source materials (5-7 minutes)",
        "Step 3: Read AI response carefully (3-4 minutes)",
        "Step 4: Answer 16 questions one by one (8-10 minutes)",
        "Step 5: Calculate overall score (1 minute)",
        "Step 6: Write explanation notes (2-3 minutes)",
        "Step 7: Submit evaluation (1 minute)"
      ]
    },
    {
      id: 5,
      title: "Team Roles and Skills",
      icon: <Users className="w-5 h-5" />,
      description: "We find what kinds of people are needed and what they do",
      whatWeExtract: "Job roles, required skills, team structure, and responsibilities",
      example: "Need evaluators who read technical docs, reviewers who check work, subject experts",
      concreteOutput: [
        "Role 1: Quality Evaluators (5 people) - Read and score AI responses",
        "Role 2: Senior Reviewer (1 person) - Check evaluators' work for accuracy",
        "Role 3: Subject Expert (1 person) - Handle complex technical questions",
        "Role 4: Quality Analyst (1 person) - Track patterns and performance",
        "Required: Ability to read technical documents, fact-checking skills"
      ]
    },
    {
      id: 6,
      title: "Tools and Resources",
      icon: <BarChart className="w-5 h-5" />,
      description: "We find what tools, forms, and materials workers need",
      whatWeExtract: "Software, forms, checklists, templates, and reference materials needed",
      example: "16-question form, 5-point scoring scale, source checklist, quality tracking spreadsheet",
      concreteOutput: [
        "Tool 1: 16-question evaluation form (digital)",
        "Tool 2: 5-point scoring scale (1=poor, 5=excellent)",
        "Tool 3: Source validation checklist",
        "Tool 4: Quality tracking spreadsheet",
        "Tool 5: Training materials for new evaluators",
        "Tool 6: Weekly calibration meeting templates"
      ]
    },
    {
      id: 7,
      title: "Success Measurements",
      icon: <Target className="w-5 h-5" />,
      description: "We find how to know if the work is going well",
      whatWeExtract: "Metrics, targets, deadlines, and quality standards to track",
      example: "90% completion in 24 hours, 80% agreement between workers, under 5% escalations",
      concreteOutput: [
        "Target 1: 90% of evaluations completed within 24 hours",
        "Target 2: 80% agreement rate between different evaluators",
        "Target 3: Less than 5% of cases need manager escalation",
        "Target 4: All source claims must be verified",
        "Target 5: Average 15-20 minutes per evaluation",
        "Target 6: Weekly team calibration meetings held"
      ]
    }
  ];

  const toggleStageExpansion = (stageId: number) => {
    setExpandedStages(prev =>
      prev.includes(stageId)
        ? prev.filter(id => id !== stageId)
        : [...prev, stageId]
    );
  };

  const isStageExpanded = (stageId: number) => expandedStages.includes(stageId);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          ProjectIntelligence Extraction Process
        </h1>
        <p className="text-lg text-gray-600">
          See exactly what gets extracted from client documents at each stage
        </p>
        <Badge variant="secondary" className="mt-2">
          Amazon 3P SOP Example
        </Badge>
      </div>

      <div className="space-y-4">
        {stages.map((stage, index) => (
          <Card
            key={stage.id}
            className={`border-2 transition-all duration-200 ${
              activeStage === stage.id
                ? 'border-purple-500 shadow-lg'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <CardHeader
              className="cursor-pointer"
              onClick={() => {
                setActiveStage(stage.id);
                toggleStageExpansion(stage.id);
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    activeStage === stage.id ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {stage.icon}
                  </div>
                  <div>
                    <CardTitle className="text-lg font-semibold">
                      Stage {stage.id}: {stage.title}
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1">
                      {stage.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={activeStage === stage.id ? "default" : "secondary"}>
                    Stage {stage.id}
                  </Badge>
                  {isStageExpanded(stage.id) ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </div>
            </CardHeader>

            {isStageExpanded(stage.id) && (
              <CardContent className="pt-0 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">What We Extract:</h4>
                      <p className="text-gray-700 text-sm">
                        {stage.whatWeExtract}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Example from Amazon SOP:</h4>
                      <p className="text-purple-700 text-sm font-medium bg-purple-50 p-3 rounded-lg">
                        {stage.example}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Concrete Output:</h4>
                    <ul className="space-y-1">
                      {stage.concreteOutput.map((output, idx) => (
                        <li key={idx} className="text-sm text-gray-700 flex items-start">
                          <span className="text-green-500 mr-2">•</span>
                          {output}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {stage.id < stages.length && (
                  <div className="pt-4 flex justify-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setActiveStage(stage.id + 1);
                        setExpandedStages(prev => [...prev, stage.id + 1]);
                      }}
                    >
                      Next: {stages[stage.id]?.title} <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="font-bold text-gray-900 mb-3">What This Means for Your Project</h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Workers Get Clear Instructions</h4>
            <p className="text-gray-600">
              Instead of vague guidelines, workers know exactly what to do: read documents, answer specific questions, give scores.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Quality Is Measurable</h4>
            <p className="text-gray-600">
              Success is defined with numbers: 90% completion in 24 hours, 80% agreement between workers.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Team Setup Is Planned</h4>
            <p className="text-gray-600">
              You know exactly who to hire: 5 evaluators, 1 reviewer, 1 subject expert, 1 quality analyst.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectIntelligenceStageInterface;