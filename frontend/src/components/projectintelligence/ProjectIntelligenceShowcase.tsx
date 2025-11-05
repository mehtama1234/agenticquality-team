import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Brain,
  FileText,
  Target,
  Users,
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  ChevronRight,
  Sparkles,
  Eye,
  Download
} from 'lucide-react';

import { transformProjectIntelligenceOutput, type ProjectIntelligenceRawOutput } from '../../utils/projectIntelligenceTransform';

// Example data that would come from ProjectIntelligence backend
const mockData: ProjectIntelligenceRawOutput = {
  metadata: {
    projectId: "pi-2024-001",
    timestamp: "2024-10-07T14:30:00Z",
    version: "1.0.0",
    overallConfidence: 0.87,
    analysisType: "comprehensive_guideline_analysis",
    guidelineSources: ["client_sop_v3.pdf", "quality_requirements.doc"]
  },
  phases: [
    {
      id: "phase_1",
      name: "Document Type Recognition",
      description: "Analyze document structure and purpose",
      status: "completed",
      confidence: 0.92,
      processingTime: "2.3s",
      output: {
        documentType: "work_instruction_manual",
        purpose: "quality_evaluation_guidelines",
        targetAudience: "human_evaluators",
        complexity: "high"
      },
      explainability: {
        reasoning: "Document contains structured evaluation criteria, step-by-step procedures, and quality scoring rubrics typical of work instruction manuals.",
        evidence: [
          {
            text: "SOP outlines process for evaluating consistency in AI-generated responses",
            source: "Document header",
            confidence: 0.95
          },
          {
            text: "Evaluators must answer 16 questions about each AI response",
            source: "Section 3.2",
            confidence: 0.89
          }
        ],
        alternatives: [
          {
            option: "training_manual",
            reasoning: "Could be training material due to detailed procedures",
            confidence: 0.23
          }
        ]
      }
    }
  ],
  summary: {
    workflowSteps: 12,
    aiAgentsRecommended: 6,
    qualityCriteria: 8,
    riskLevel: "medium",
    estimatedTimeline: "4 weeks",
    teamSize: 10,
    keyRecommendations: [
      "Implement quality evaluator training program",
      "Set up automated consistency checking",
      "Establish regular calibration meetings"
    ]
  }
};

export const ProjectIntelligenceShowcase: React.FC = () => {
  const [data, setData] = useState(transformProjectIntelligenceOutput(mockData));
  const [activePhase, setActivePhase] = useState<string>('phase_1');
  const [isLoading, setIsLoading] = useState(false);

  const currentPhase = data.phases.find(p => p.id === activePhase);

  const handleLoadExample = async () => {
    setIsLoading(true);
    // Simulate loading real ProjectIntelligence output
    setTimeout(() => {
      setData(transformProjectIntelligenceOutput(mockData));
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Brain className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">ProjectIntelligence Showcase</h1>
              <p className="text-gray-600">7-phase AI analysis with explainability and validation</p>
            </div>
          </div>
          <div className="flex items-center justify-center space-x-4">
            <Badge variant="outline" className="text-purple-600 border-purple-200">
              {data.metadata.overallConfidence * 100}% Confidence
            </Badge>
            <Badge variant="secondary">
              Version {data.metadata.version}
            </Badge>
            <Button onClick={handleLoadExample} disabled={isLoading} className="bg-purple-600 hover:bg-purple-700">
              {isLoading ? 'Loading...' : 'Load Example Analysis'}
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Sidebar - Phase Navigation */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="w-5 h-5 text-purple-600" />
                  <span>Analysis Phases</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.phases.map((phase) => (
                  <button
                    key={phase.id}
                    onClick={() => setActivePhase(phase.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${
                      activePhase === phase.id
                        ? 'bg-purple-50 border-purple-200 shadow-sm'
                        : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className={`font-medium text-sm ${
                          activePhase === phase.id ? 'text-purple-900' : 'text-gray-900'
                        }`}>
                          {phase.name}
                        </h3>
                        <p className="text-xs text-gray-600 mt-1">{phase.description}</p>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge
                            variant={phase.status === 'completed' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {phase.status}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {Math.round(phase.confidence * 100)}%
                          </span>
                        </div>
                      </div>
                      {activePhase === phase.id && (
                        <ChevronRight className="w-4 h-4 text-purple-500 mt-1" />
                      )}
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Summary Card */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  <span>Analysis Summary</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{data.summary.workflowSteps}</div>
                    <div className="text-xs text-blue-700">Workflow Steps</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{data.summary.aiAgentsRecommended}</div>
                    <div className="text-xs text-purple-700">AI Agents</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{data.summary.qualityCriteria}</div>
                    <div className="text-xs text-green-700">Quality Criteria</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">{data.summary.teamSize}</div>
                    <div className="text-xs text-orange-700">Team Size</div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center space-x-2 mb-2">
                    <Clock className="w-4 h-4 text-gray-600" />
                    <span className="text-sm font-medium">Timeline</span>
                  </div>
                  <div className="text-sm text-gray-700">{data.summary.estimatedTimeline}</div>
                </div>

                <div className="pt-2">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm font-medium">Risk Level</span>
                  </div>
                  <Badge
                    variant={data.summary.riskLevel === 'low' ? 'default' :
                            data.summary.riskLevel === 'medium' ? 'secondary' : 'destructive'}
                  >
                    {data.summary.riskLevel.toUpperCase()}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            {currentPhase && (
              <>
                {/* Phase Details */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center space-x-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <span>{currentPhase.name}</span>
                      </CardTitle>
                      <Badge variant="outline">
                        {Math.round(currentPhase.confidence * 100)}% confidence
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-4">{currentPhase.description}</p>

                    <Tabs defaultValue="output" className="w-full">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="output">Output</TabsTrigger>
                        <TabsTrigger value="explainability">Explainability</TabsTrigger>
                        <TabsTrigger value="evidence">Evidence</TabsTrigger>
                      </TabsList>

                      <TabsContent value="output" className="space-y-4">
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <pre className="text-sm text-gray-800 whitespace-pre-wrap">
                            {JSON.stringify(currentPhase.output, null, 2)}
                          </pre>
                        </div>
                      </TabsContent>

                      <TabsContent value="explainability" className="space-y-4">
                        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                          <h4 className="font-semibold text-yellow-900 mb-2">AI Reasoning</h4>
                          <p className="text-yellow-800">{currentPhase.explainability.reasoning}</p>
                        </div>

                        {currentPhase.explainability.alternatives.length > 0 && (
                          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                            <h4 className="font-semibold text-blue-900 mb-2">Alternative Considerations</h4>
                            <div className="space-y-2">
                              {currentPhase.explainability.alternatives.map((alt, index) => (
                                <div key={index} className="text-sm">
                                  <span className="font-medium text-blue-800">{alt.option}</span>
                                  <span className="text-blue-700"> ({Math.round(alt.confidence * 100)}%): </span>
                                  <span className="text-blue-600">{alt.reasoning}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="evidence" className="space-y-4">
                        <div className="space-y-3">
                          {currentPhase.explainability.evidence.map((evidence, index) => (
                            <div key={index} className="bg-green-50 border border-green-200 p-4 rounded-lg">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className="text-green-800 font-medium text-sm">{evidence.text}</p>
                                  <p className="text-green-600 text-xs mt-1">Source: {evidence.source}</p>
                                </div>
                                <Badge variant="outline" className="text-green-600 border-green-300">
                                  {Math.round(evidence.confidence * 100)}%
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};