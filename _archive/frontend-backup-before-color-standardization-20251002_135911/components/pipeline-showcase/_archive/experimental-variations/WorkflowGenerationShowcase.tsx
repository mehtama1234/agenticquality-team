import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  Bot,
  CheckCircle,
  ChevronRight,
  Clock,
  Info,
  Shield,
  Target,
  Users,
  Workflow,
  Zap,
} from 'lucide-react';

import {
  ClarityBadge,
  ClarityButton,
  ClarityCard,
  ClarityMetric,
  ClaritySection,
} from '../../ui/clarity';

interface WorkflowStage {
  id: string;
  name: string;
  description: string;
  duration: string;
  agents: string[];
  humanTouchpoints: string[];
  qualityGates: string[];
  icon: React.ElementType;
  color: string;
}

const WorkflowGenerationShowcase: React.FC = () => {
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(true);

  const generatedWorkflow: WorkflowStage[] = [
    {
      id: 'data-prep',
      name: 'Data Preparation & Validation',
      description: 'Validates input formats and ensures data completeness',
      duration: '10 min',
      agents: ['DataValidationAgent'],
      humanTouchpoints: ['Initial data review'],
      qualityGates: ['Format validation', 'Completeness check'],
      icon: Shield,
      color: 'bg-purple-100',
    },
    {
      id: 'annotation',
      name: 'Annotation Execution',
      description: 'Core annotation work following extracted guidelines',
      duration: '30 min',
      agents: ['AnnotationAssistanceAgent', 'EdgeCaseDetector'],
      humanTouchpoints: ['Complex case resolution'],
      qualityGates: ['Accuracy threshold', 'Completeness'],
      icon: Users,
      color: 'bg-purple-100',
    },
    {
      id: 'quality',
      name: 'Quality Control & Validation',
      description: 'Validates annotations against quality standards',
      duration: '15 min',
      agents: ['QualityAssessmentAgent'],
      humanTouchpoints: ['Quality review decision'],
      qualityGates: ['95% accuracy check', 'Sampling validation'],
      icon: CheckCircle,
      color: 'bg-purple-100',
    },
    {
      id: 'review',
      name: 'Review & Approval',
      description: 'Expert review and compliance validation',
      duration: '20 min',
      agents: ['ComplianceCheckAgent'],
      humanTouchpoints: ['Expert approval', 'Regulatory sign-off'],
      qualityGates: ['Compliance verification'],
      icon: Shield,
      color: 'bg-purple-100',
    },
    {
      id: 'delivery',
      name: 'Delivery & Archival',
      description: 'Final packaging and project archival',
      duration: '5 min',
      agents: ['DeliveryAgent'],
      humanTouchpoints: ['Final verification'],
      qualityGates: ['Completeness check'],
      icon: Target,
      color: 'bg-gray-100',
    },
  ];

  const workflowMetrics = {
    totalStages: generatedWorkflow.length,
    totalAgents: generatedWorkflow.reduce((sum, stage) => sum + stage.agents.length, 0),
    totalQualityGates: generatedWorkflow.reduce((sum, stage) => sum + stage.qualityGates.length, 0),
    estimatedTime: generatedWorkflow.reduce((sum, stage) => {
      const minutes = parseInt(stage.duration.match(/\d+/)?.[0] || '0');
      return sum + minutes;
    }, 0),
  };

  return (
    <ClaritySection
      title="Workflow Generation"
      description="Creating optimized workflows from your quality requirements"
      icon={<Workflow />}
    >
      {/* What We Found */}
      {showExplanation && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl"
        >
          <div className="flex items-start gap-4">
            <Info className="w-6 h-6 text-purple-600 mt-1" />
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-2">What We're Building</h3>
              <p className="text-gray-700 mb-3">
                Based on your quality requirements, we've generated a complete workflow with:
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-500" />
                  <span>
                    <strong>5 workflow stages</strong> from data prep to delivery
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-500" />
                  <span>
                    <strong>{workflowMetrics.totalAgents} AI agents</strong> to assist your team
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-500" />
                  <span>
                    <strong>{workflowMetrics.totalQualityGates} quality checkpoints</strong> to
                    ensure standards
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-500" />
                  <span>
                    <strong>Human decision points</strong> where expertise is needed
                  </span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => setShowExplanation(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
        </motion.div>
      )}

      {/* Workflow Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <ClarityMetric
          label="Workflow Stages"
          value={workflowMetrics.totalStages.toString()}
          icon={<Workflow className="w-5 h-5" />}
        />
        <ClarityMetric
          label="AI Agents"
          value={workflowMetrics.totalAgents.toString()}
          icon={<Bot className="w-5 h-5" />}
        />
        <ClarityMetric
          label="Quality Gates"
          value={workflowMetrics.totalQualityGates.toString()}
          icon={<Shield className="w-5 h-5" />}
        />
        <ClarityMetric
          label="Total Time"
          value={`${workflowMetrics.estimatedTime} min`}
          icon={<Clock className="w-5 h-5" />}
        />
      </div>

      {/* Workflow Visualization */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h3 className="font-semibold mb-6">Generated Workflow</h3>

        <div className="relative">
          {/* Workflow Stages */}
          <div className="space-y-6">
            {generatedWorkflow.map((stage, index) => (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div
                  className={`relative flex items-center gap-4 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                    selectedStage === stage.id
                      ? 'border-purple-400 shadow-lg'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedStage(stage.id === selectedStage ? null : stage.id)}
                >
                  {/* Stage Number */}
                  <div
                    className={`w-12 h-12 rounded-full ${stage.color} flex items-center justify-center`}
                  >
                    <span className="font-bold text-lg">{index + 1}</span>
                  </div>

                  {/* Stage Info */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-lg">{stage.name}</h4>
                      <span className="text-sm text-gray-500">{stage.duration}</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-2">{stage.description}</p>

                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <Bot className="w-4 h-4 text-purple-500" />
                        <span>{stage.agents.length} agents</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-500" />
                        <span>{stage.humanTouchpoints.length} human steps</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-purple-500" />
                        <span>{stage.qualityGates.length} quality checks</span>
                      </div>
                    </div>
                  </div>

                  {/* Arrow */}
                  <ChevronRight
                    className={`w-5 h-5 transition-transform ${
                      selectedStage === stage.id ? 'rotate-90' : ''
                    }`}
                  />
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {selectedStage === stage.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="ml-16 mt-4 grid grid-cols-1 md:grid-cols-3 gap-4"
                    >
                      {/* AI Agents */}
                      <ClarityCard>
                        <h5 className="font-medium mb-3 flex items-center gap-2">
                          <Bot className="w-4 h-4 text-purple-500" />
                          AI Agents
                        </h5>
                        <ul className="space-y-2">
                          {stage.agents.map((agent) => (
                            <li key={agent} className="text-sm flex items-center gap-2">
                              <Zap className="w-3 h-3 text-purple-500" />
                              {agent}
                            </li>
                          ))}
                        </ul>
                      </ClarityCard>

                      {/* Human Touchpoints */}
                      <ClarityCard>
                        <h5 className="font-medium mb-3 flex items-center gap-2">
                          <Users className="w-4 h-4 text-purple-500" />
                          Human Touchpoints
                        </h5>
                        <ul className="space-y-2">
                          {stage.humanTouchpoints.map((touchpoint) => (
                            <li key={touchpoint} className="text-sm flex items-center gap-2">
                              <CheckCircle className="w-3 h-3 text-purple-500" />
                              {touchpoint}
                            </li>
                          ))}
                        </ul>
                      </ClarityCard>

                      {/* Quality Gates */}
                      <ClarityCard>
                        <h5 className="font-medium mb-3 flex items-center gap-2">
                          <Shield className="w-4 h-4 text-purple-500" />
                          Quality Gates
                        </h5>
                        <ul className="space-y-2">
                          {stage.qualityGates.map((gate) => (
                            <li key={gate} className="text-sm flex items-center gap-2">
                              <AlertCircle className="w-3 h-3 text-purple-500" />
                              {gate}
                            </li>
                          ))}
                        </ul>
                      </ClarityCard>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Connector Line */}
                {index < generatedWorkflow.length - 1 && (
                  <div className="absolute left-6 top-16 w-0.5 h-16 bg-gray-300" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <ClarityCard variant="highlighted">
        <div className="flex items-start gap-4">
          <Activity className="w-6 h-6 text-purple-600 mt-1" />
          <div>
            <h3 className="font-semibold mb-2">Workflow Ready for Implementation</h3>
            <p className="text-gray-600 mb-4">
              This workflow is optimized for your specific quality requirements. Each stage has
              assigned AI agents and quality checkpoints to ensure consistent, high-quality results.
            </p>
            <div className="flex gap-3">
              <ClarityButton variant="primary" size="small">
                <Activity className="w-4 h-4 mr-2" />
                View Full Workflow
              </ClarityButton>
              <ClarityButton variant="secondary" size="small">
                Export Workflow
              </ClarityButton>
            </div>
          </div>
        </div>
      </ClarityCard>
    </ClaritySection>
  );
};

export default WorkflowGenerationShowcase;
