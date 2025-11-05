import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Workflow,
  Bot,
  CheckCircle2,
  Users,
  Clock,
  DollarSign,
  AlertTriangle,
  FileText,
  Target,
  TrendingUp,
  Shield,
  ChevronRight,
  Play,
  Calendar,
  Award
} from 'lucide-react';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

interface WorkflowStep {
  id: string;
  name: string;
  description: string;
  duration: string;
  owner: string;
  deliverables: string[];
  gates: string[];
}

interface AIAgent {
  id: string;
  name: string;
  type: string;
  description: string;
  capabilities: string[];
  justification: string;
  estimatedTimeSavings: string;
  confidence: number;
}

interface QualityRequirement {
  id: string;
  title: string;
  category: string;
  description: string;
  measurementMethod: string;
  threshold: string;
  priority: string;
  sourceEvidence: string;
  implementationNotes: string[];
}

interface TeamMember {
  role: string;
  count: number;
  responsibilities: string[];
  skillsRequired: string[];
  estimatedHours: string;
}

interface BusinessOutputsProps {
  data: {
    workflowSteps: WorkflowStep[];
    aiAgents: AIAgent[];
    qualityRequirements: QualityRequirement[];
    teamRecommendations: {
      coreTeam: TeamMember[];
      totalTeamSize: number;
      totalHours: number;
      estimatedCost: string;
    };
    riskAssessment: {
      overallRiskLevel: string;
      keyRisks: Array<{
        type: string;
        level: string;
        description: string;
        probability: number;
        impact: string;
        mitigation: string[];
      }>;
    };
    deliverables: Array<{
      name: string;
      description: string;
      format: string;
      qualityStandards: string;
      deliveryWeek: number;
    }>;
  };
}

export const BusinessOutputsShowcase: React.FC<BusinessOutputsProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<string>('workflow');
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  const tabs = [
    {
      id: 'workflow',
      name: 'Workflow Steps',
      icon: <Workflow className="w-5 h-5" />,
      count: data.workflowSteps.length,
      color: 'purple'
    },
    {
      id: 'agents',
      name: 'AI Agents',
      icon: <Bot className="w-5 h-5" />,
      count: data.aiAgents.length,
      color: 'blue'
    },
    {
      id: 'quality',
      name: 'Quality Requirements',
      icon: <Shield className="w-5 h-5" />,
      count: data.qualityRequirements.length,
      color: 'green'
    },
    {
      id: 'team',
      name: 'Team & Resources',
      icon: <Users className="w-5 h-5" />,
      count: data.teamRecommendations.totalTeamSize,
      color: 'orange'
    },
    {
      id: 'risks',
      name: 'Risk Management',
      icon: <AlertTriangle className="w-5 h-5" />,
      count: data.riskAssessment.keyRisks.length,
      color: 'red'
    },
    {
      id: 'deliverables',
      name: 'Deliverables',
      icon: <FileText className="w-5 h-5" />,
      count: data.deliverables.length,
      color: 'indigo'
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskLevelColor = (level: string) => {
    if (level.includes('High')) return 'bg-red-100 text-red-800';
    if (level.includes('Medium')) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const renderWorkflowSteps = () => (
    <div className="space-y-4">
      {data.workflowSteps.map((step, index) => (
        <Card key={step.id} className="border-purple-200 hover:border-purple-300 transition-colors">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-semibold">
                  {index + 1}
                </div>
                <div>
                  <CardTitle className="text-lg text-gray-900">{step.name}</CardTitle>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{step.duration}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{step.owner}</span>
                    </div>
                  </div>
                </div>
              </div>
              <Button
                onClick={() => setExpandedItem(expandedItem === step.id ? null : step.id)}
                variant="ghost"
                size="sm"
                className="text-purple-600"
              >
                <ChevronRight className={`w-4 h-4 transition-transform ${
                  expandedItem === step.id ? 'rotate-90' : ''
                }`} />
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-gray-700 mb-3">{step.description}</p>

            {expandedItem === step.id && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Deliverables</h5>
                  <div className="flex flex-wrap gap-2">
                    {step.deliverables.map((deliverable, idx) => (
                      <Badge key={idx} variant="secondary" className="bg-purple-50 text-purple-700">
                        {deliverable}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Quality Gates</h5>
                  <div className="space-y-1">
                    {step.gates.map((gate, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <span>{gate}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderAIAgents = () => (
    <div className="space-y-4">
      {data.aiAgents.map((agent) => (
        <Card key={agent.id} className="border-blue-200 hover:border-blue-300 transition-colors">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                  <Bot className="w-5 h-5 text-blue-600" />
                  {agent.name}
                </CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="bg-blue-50 text-blue-700">
                    {agent.type}
                  </Badge>
                  <span className="text-sm text-gray-600">
                    {Math.round(agent.confidence * 100)}% confidence
                  </span>
                </div>
              </div>
              <Button
                onClick={() => setExpandedItem(expandedItem === agent.id ? null : agent.id)}
                variant="ghost"
                size="sm"
                className="text-blue-600"
              >
                <ChevronRight className={`w-4 h-4 transition-transform ${
                  expandedItem === agent.id ? 'rotate-90' : ''
                }`} />
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-gray-700 mb-3">{agent.description}</p>

            <div className="bg-blue-50 rounded-lg p-3 mb-3">
              <div className="flex items-center gap-2 text-sm text-blue-800">
                <TrendingUp className="w-4 h-4" />
                <span className="font-medium">Expected Impact: {agent.estimatedTimeSavings}</span>
              </div>
            </div>

            {expandedItem === agent.id && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Capabilities</h5>
                  <div className="grid grid-cols-2 gap-2">
                    {agent.capabilities.map((capability, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle2 className="w-3 h-3 text-green-500" />
                        <span>{capability}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-3">
                  <h5 className="font-medium text-gray-900 mb-2">Business Justification</h5>
                  <p className="text-sm text-gray-700">{agent.justification}</p>
                </div>
              </motion.div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderQualityRequirements = () => (
    <div className="space-y-4">
      {data.qualityRequirements.map((req) => (
        <Card key={req.id} className="border-green-200 hover:border-green-300 transition-colors">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                  <Target className="w-5 h-5 text-green-600" />
                  {req.title}
                </CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className={getPriorityColor(req.priority)}>
                    {req.priority}
                  </Badge>
                  <Badge variant="secondary" className="bg-green-50 text-green-700">
                    {req.category}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-green-600">{req.threshold}</div>
                <div className="text-xs text-gray-500">Target</div>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-gray-700 mb-3">{req.description}</p>

            <div className="bg-green-50 rounded-lg p-3 mb-3">
              <div className="text-sm text-green-800">
                <strong>Measurement:</strong> {req.measurementMethod}
              </div>
            </div>

            <div className="space-y-2">
              <h5 className="font-medium text-gray-900">Implementation Notes</h5>
              {req.implementationNotes.map((note, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                  <div className="w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                  <span>{note}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderTeamRecommendations = () => (
    <div className="space-y-4">
      <Card className="border-orange-200">
        <CardHeader>
          <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-orange-600" />
            Team Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{data.teamRecommendations.totalTeamSize}</div>
              <div className="text-sm text-gray-600">Team Members</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{data.teamRecommendations.totalHours}</div>
              <div className="text-sm text-gray-600">Total Hours</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{data.teamRecommendations.estimatedCost}</div>
              <div className="text-sm text-gray-600">Est. Cost</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {data.teamRecommendations.coreTeam.map((member) => (
        <Card key={member.role} className="border-orange-200 hover:border-orange-300 transition-colors">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg text-gray-900">{member.role}</CardTitle>
                <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                  <span>Count: {member.count}</span>
                  <span>•</span>
                  <span>{member.estimatedHours}</span>
                </div>
              </div>
              <Button
                onClick={() => setExpandedItem(expandedItem === member.role ? null : member.role)}
                variant="ghost"
                size="sm"
                className="text-orange-600"
              >
                <ChevronRight className={`w-4 h-4 transition-transform ${
                  expandedItem === member.role ? 'rotate-90' : ''
                }`} />
              </Button>
            </div>
          </CardHeader>

          {expandedItem === member.role && (
            <CardContent>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Key Responsibilities</h5>
                  <div className="space-y-1">
                    {member.responsibilities.map((resp, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle2 className="w-3 h-3 text-green-500" />
                        <span>{resp}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Required Skills</h5>
                  <div className="flex flex-wrap gap-2">
                    {member.skillsRequired.map((skill, idx) => (
                      <Badge key={idx} variant="secondary" className="bg-orange-50 text-orange-700">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </motion.div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );

  const renderRiskAssessment = () => (
    <div className="space-y-4">
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            Overall Risk Level: {data.riskAssessment.overallRiskLevel}
          </CardTitle>
        </CardHeader>
      </Card>

      {data.riskAssessment.keyRisks.map((risk, index) => (
        <Card key={index} className="border-red-200 hover:border-red-300 transition-colors">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg text-gray-900">{risk.type}</CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className={getRiskLevelColor(risk.level)}>
                    {risk.level}
                  </Badge>
                  <span className="text-sm text-gray-600">{risk.probability}% probability</span>
                </div>
              </div>
              <Badge variant="secondary" className="bg-red-50 text-red-700">
                {risk.impact} Impact
              </Badge>
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-gray-700 mb-4">{risk.description}</p>

            <div>
              <h5 className="font-medium text-gray-900 mb-2">Mitigation Strategies</h5>
              <div className="space-y-2">
                {risk.mitigation.map((strategy, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                    <Shield className="w-4 h-4 text-green-500 mt-0.5" />
                    <span>{strategy}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderDeliverables = () => (
    <div className="space-y-4">
      {data.deliverables.map((deliverable, index) => (
        <Card key={index} className="border-indigo-200 hover:border-indigo-300 transition-colors">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  {deliverable.name}
                </CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="bg-indigo-50 text-indigo-700">
                    {deliverable.format}
                  </Badge>
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Week {deliverable.deliveryWeek}</span>
                  </div>
                </div>
              </div>
              <Badge variant="secondary" className="bg-green-50 text-green-700">
                <Award className="w-3 h-3 mr-1" />
                {deliverable.qualityStandards}
              </Badge>
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-gray-700">{deliverable.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'workflow': return renderWorkflowSteps();
      case 'agents': return renderAIAgents();
      case 'quality': return renderQualityRequirements();
      case 'team': return renderTeamRecommendations();
      case 'risks': return renderRiskAssessment();
      case 'deliverables': return renderDeliverables();
      default: return renderWorkflowSteps();
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              variant="ghost"
              size="sm"
              leftIcon={tab.icon}
              className={`${
                activeTab === tab.id
                  ? 'bg-purple-100 text-purple-700 border border-purple-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              } whitespace-nowrap`}
            >
              {tab.name}
              <Badge variant="secondary" className="ml-2 bg-gray-100 text-gray-600">
                {tab.count}
              </Badge>
            </Button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};