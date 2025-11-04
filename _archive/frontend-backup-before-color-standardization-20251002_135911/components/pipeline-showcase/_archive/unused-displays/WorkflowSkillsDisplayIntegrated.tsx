import React, { useMemo, useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Award,
  BarChart2,
  Bot,
  Briefcase,
  CheckCircle,
  ChevronRight,
  Clock,
  GraduationCap,
  Info,
  Shield,
  Target,
  Users,
  Zap,
} from 'lucide-react';

import { ClarityBadge, ClarityCard, ClarityMetric, ClaritySection } from '@components/ui/clarity';

interface WorkflowSkillsDisplayIntegratedProps {
  backendData?: any;
  showMockData?: boolean;
}

// Transform backend workflow data to include skill requirements
const transformWorkflowDataWithSkills = (backendData: any) => {
  if (!backendData?.generatedWorkflows?.length) return [];

  const workflow = backendData.generatedWorkflows[0];

  return workflow.stages.map((stage: any, index: number) => {
    // Map stage type to skill requirements based on extracted requirements
    const stageSkills = extractSkillsForStage(stage, backendData.qualityRubrics);

    return {
      stageName: stage.name,
      humanRequirements: stageSkills,
      aiAgents: stage.agents.map((agent: any) => ({
        name: agent.name,
        type:
          agent.role === 'primary_validator'
            ? 'Primary'
            : agent.role === 'compliance_validator'
              ? 'Quality'
              : 'Support',
        capabilities: extractAgentCapabilities(agent.name),
        accuracy: agent.confidence * 100,
        specialization: extractAgentSpecialization(agent.name),
      })),
      qualityAgents: stage.qualityGates.map((gate: any) => ({
        name: formatGateName(gate),
        checkType: extractCheckType(gate),
        threshold: 95, // Default threshold
        frequency: 'Every item',
      })),
      estimatedDuration: `${stage.duration} min`,
      complexity: determineComplexity(stage, stageSkills),
    };
  });
};

// Extract skills based on stage type and requirements
const extractSkillsForStage = (stage: any, qualityRubrics: any[]) => {
  const roles = [];
  const criticalSkills = [];

  if (stage.name.toLowerCase().includes('annotation')) {
    // Check for medical/domain expertise requirements
    const hasMedicalReq = qualityRubrics.some(
      (r) =>
        r.description.toLowerCase().includes('medical') ||
        r.description.toLowerCase().includes('clinical')
    );

    if (hasMedicalReq) {
      roles.push({
        title: 'Senior Medical Annotator',
        count: 2,
        level: 'Senior',
        skills: ['Medical Terminology', 'Radiology', 'Annotation Tools'],
        certifications: ['Medical Annotation Certified'],
        experience: '5+ years',
      });
      criticalSkills.push('Clinical Knowledge', 'Medical Expertise');
    } else {
      roles.push({
        title: 'Data Annotator',
        count: 3,
        level: 'Mid',
        skills: ['Data Annotation', 'Quality Standards', 'Tool Proficiency'],
        experience: '2+ years',
      });
    }
    criticalSkills.push('Attention to Detail', '95% Accuracy Track Record');
  } else if (stage.name.toLowerCase().includes('quality')) {
    roles.push({
      title: 'Quality Reviewer',
      count: 1,
      level: 'Senior',
      skills: ['Quality Management', 'Statistical Analysis', 'Audit'],
      certifications: ['Six Sigma Green Belt'],
      experience: '3+ years',
    });
    criticalSkills.push('Statistical Sampling', 'Error Detection');
  } else if (stage.name.toLowerCase().includes('data')) {
    roles.push({
      title: 'Data Engineer',
      count: 1,
      level: 'Mid',
      skills: ['Data Validation', 'Format Conversion', 'Python'],
      experience: '2+ years',
    });

    // Check for DICOM requirements
    const hasDICOM = qualityRubrics.some((r) => r.description.toLowerCase().includes('dicom'));
    if (hasDICOM) {
      criticalSkills.push('DICOM Processing');
    }
  }

  const totalHeadcount = roles.reduce((sum, role) => sum + role.count, 0);

  return {
    roles,
    totalHeadcount,
    criticalSkills,
  };
};

const extractAgentCapabilities = (agentName: string): string[] => {
  const capabilityMap: Record<string, string[]> = {
    DataValidationAgent: ['Format Validation', 'Completeness Check', 'Schema Compliance'],
    AnnotationAssistanceAgent: ['Auto-suggestion', 'Pattern Recognition', 'Quality Hints'],
    QualityAssessmentAgent: ['Accuracy Validation', 'Consistency Check', 'Rubric Scoring'],
    ComplianceCheckAgent: ['Regulatory Validation', 'Audit Trail', 'Documentation'],
  };

  for (const [key, capabilities] of Object.entries(capabilityMap)) {
    if (agentName.includes(key)) {
      return capabilities;
    }
  }

  return ['Task Automation', 'Process Optimization'];
};

const extractAgentSpecialization = (agentName: string): string | undefined => {
  if (agentName.includes('Medical')) return 'Medical Domain';
  if (agentName.includes('Compliance')) return 'Regulatory Compliance';
  if (agentName.includes('Quality')) return 'Quality Assurance';
  if (agentName.includes('Data')) return 'Data Processing';
  return undefined;
};

const formatGateName = (gate: string): string => {
  return gate
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const extractCheckType = (gate: string): string => {
  if (gate.includes('accuracy')) return 'Accuracy';
  if (gate.includes('completeness')) return 'Completeness';
  if (gate.includes('compliance')) return 'Compliance';
  if (gate.includes('format')) return 'Format';
  return 'Validation';
};

const determineComplexity = (stage: any, skills: any): string => {
  const factors = [
    skills.criticalSkills.length > 2,
    skills.totalHeadcount > 3,
    stage.agents.length > 2,
    stage.qualityGates.length > 3,
  ];

  const complexityScore = factors.filter((f) => f).length;

  if (complexityScore >= 3) return 'High';
  if (complexityScore >= 2) return 'Medium';
  return 'Low';
};

export const WorkflowSkillsDisplayIntegrated: React.FC<WorkflowSkillsDisplayIntegratedProps> = ({
  backendData,
  showMockData = false,
}) => {
  const [selectedStage, setSelectedStage] = useState(0);
  const [viewMode, setViewMode] = useState<'overview' | 'detailed'>('overview');

  // Transform backend data or use mock
  const stageSkills = useMemo(() => {
    if (backendData && !showMockData) {
      return transformWorkflowDataWithSkills(backendData);
    }
    return [];
  }, [backendData, showMockData]);

  const currentStage = stageSkills[selectedStage];

  // Calculate totals
  const totals = useMemo(
    () => ({
      humanCount: stageSkills.reduce(
        (acc: number, stage: any) => acc + stage.humanRequirements.totalHeadcount,
        0
      ),
      aiAgentCount: stageSkills.reduce((acc: number, stage: any) => acc + stage.aiAgents.length, 0),
      qualityGates: stageSkills.reduce(
        (acc: number, stage: any) => acc + stage.qualityAgents.length,
        0
      ),
      totalDuration: stageSkills.reduce((acc: number, stage: any) => {
        const minutes = parseInt(stage.estimatedDuration.match(/\d+/)?.[0] || '0');
        return acc + minutes;
      }, 0),
    }),
    [stageSkills]
  );

  if (!stageSkills.length) {
    return (
      <ClaritySection
        title="Workflow Skills & Team Requirements"
        description="Skill requirements will be displayed once workflow is generated"
        icon={<Users />}
      >
        <ClarityCard title="No Data Available">
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No workflow data available yet.</p>
            <p className="text-sm mt-2">Upload a guideline to see skill requirements.</p>
          </div>
        </ClarityCard>
      </ClaritySection>
    );
  }

  return (
    <ClaritySection
      title="Workflow Skills & Team Requirements"
      description="AI-extracted human expertise and agent capabilities for each workflow stage"
      icon={<Users />}
    >
      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <ClarityMetric
          label="Total Team Size"
          value={totals.humanCount.toString()}
          icon={<Users className="w-5 h-5" />}
        />

        <ClarityMetric
          label="AI Agents"
          value={totals.aiAgentCount.toString()}
          icon={<Bot className="w-5 h-5" />}
        />

        <ClarityMetric
          label="Quality Gates"
          value={totals.qualityGates.toString()}
          icon={<Shield className="w-5 h-5" />}
        />

        <ClarityMetric
          label="Total Duration"
          value={`~${totals.totalDuration}`}
          icon={<Clock className="w-5 h-5" />}
        />
      </div>

      {/* View Mode Toggle */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('overview')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewMode === 'overview'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted hover:bg-muted/80'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setViewMode('detailed')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewMode === 'detailed'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted hover:bg-muted/80'
            }`}
          >
            Detailed View
          </button>
        </div>

        <ClarityBadge variant="success">
          <CheckCircle className="w-3 h-3 mr-1" />
          Extracted from your guidelines
        </ClarityBadge>
      </div>

      {viewMode === 'overview' ? (
        /* Overview Mode - All Stages Summary */
        <div className="space-y-4">
          {stageSkills.map((stage: any, index: number) => (
            <motion.div
              key={stage.stageName}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <ClarityCard
                title={stage.stageName}
                onClick={() => {
                  setSelectedStage(index);
                  setViewMode('detailed');
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`
                      w-10 h-10 rounded-lg flex items-center justify-center
                      ${
                        stage.complexity === 'High'
                          ? 'bg-purple-100'
                          : stage.complexity === 'Medium'
                            ? 'bg-purple-100'
                            : 'bg-purple-100'
                      }
                    `}
                    >
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold">{stage.stageName}</h3>
                      <p className="text-sm text-muted-foreground">
                        {stage.estimatedDuration} • Complexity: {stage.complexity}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {/* Human Requirements */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Users className="w-4 h-4 text-primary" />
                      Human Team
                    </div>
                    <div className="text-2xl font-bold">
                      {stage.humanRequirements.totalHeadcount}
                    </div>
                    <div className="text-xs text-muted-foreground space-y-1">
                      {stage.humanRequirements.roles.map((role: any) => (
                        <div key={role.title}>
                          {role.count} {role.title}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Agents */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Bot className="w-4 h-4 text-primary" />
                      AI Agents
                    </div>
                    <div className="text-2xl font-bold">{stage.aiAgents.length}</div>
                    <div className="text-xs text-muted-foreground">
                      Avg accuracy:{' '}
                      {(
                        stage.aiAgents.reduce(
                          (acc: number, agent: any) => acc + agent.accuracy,
                          0
                        ) / stage.aiAgents.length
                      ).toFixed(1)}
                      %
                    </div>
                  </div>

                  {/* Quality Gates */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Shield className="w-4 h-4 text-primary" />
                      Quality Gates
                    </div>
                    <div className="text-2xl font-bold">{stage.qualityAgents.length}</div>
                    <div className="text-xs text-muted-foreground">
                      {stage.qualityAgents[0]?.threshold}% threshold
                    </div>
                  </div>
                </div>

                {/* Critical Skills */}
                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-start gap-2">
                    <GraduationCap className="w-4 h-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Critical Skills Required:</p>
                      <p className="text-sm text-muted-foreground">
                        {stage.humanRequirements.criticalSkills.join(', ')}
                      </p>
                    </div>
                  </div>
                </div>
              </ClarityCard>
            </motion.div>
          ))}
        </div>
      ) : (
        /* Detailed View - Single Stage Deep Dive */
        currentStage && (
          <div className="space-y-6">
            {/* Stage Selector */}
            <div className="flex gap-2 p-1 bg-muted rounded-lg">
              {stageSkills.map((stage: any, index: number) => (
                <button
                  key={stage.stageName}
                  onClick={() => setSelectedStage(index)}
                  className={`
                    flex-1 px-4 py-2 rounded-md transition-colors text-sm
                    ${
                      selectedStage === index ? 'bg-background shadow-sm' : 'hover:bg-background/50'
                    }
                  `}
                >
                  {stage.stageName}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentStage.stageName}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Human Requirements Detail */}
                <ClarityCard title="Human Team Requirements">
                  <div className="flex items-center gap-3 mb-6">
                    <Users className="w-6 h-6 text-primary" />
                    <h3 className="text-lg font-semibold">Human Team Requirements</h3>
                    <ClarityBadge variant="default">
                      {currentStage.humanRequirements.totalHeadcount} people
                    </ClarityBadge>
                  </div>

                  <div className="space-y-4">
                    {currentStage.humanRequirements.roles.map((role: any, idx: number) => (
                      <div key={idx} className="p-4 bg-muted/50 rounded-lg">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-medium flex items-center gap-2">
                              {role.title}
                              <ClarityBadge
                                size="small"
                                variant={
                                  role.level === 'Senior'
                                    ? 'warning'
                                    : role.level === 'Mid'
                                      ? 'info'
                                      : 'secondary'
                                }
                              >
                                {role.level}
                              </ClarityBadge>
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {role.count} {role.count === 1 ? 'person' : 'people'} needed
                            </p>
                          </div>
                          {role.experience && (
                            <span className="text-sm text-muted-foreground">{role.experience}</span>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-2">
                            {role.skills.map((skill: string) => (
                              <span
                                key={skill}
                                className="px-2 py-1 bg-background rounded-md text-xs"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>

                          {role.certifications && (
                            <div className="flex items-center gap-2 mt-2">
                              <Award className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                Certifications: {role.certifications.join(', ')}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ClarityCard>

                {/* AI Agents Detail */}
                <ClarityCard>
                  <div className="flex items-center gap-3 mb-6">
                    <Bot className="w-6 h-6 text-primary" />
                    <h3 className="text-lg font-semibold">AI Agent Assignments</h3>
                    <ClarityBadge variant="default">
                      {currentStage.aiAgents.length} agents
                    </ClarityBadge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentStage.aiAgents.map((agent: any, idx: number) => (
                      <div key={idx} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-medium">{agent.name}</h4>
                            <p className="text-sm text-muted-foreground">{agent.type} Agent</p>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-primary">{agent.accuracy}%</div>
                            <div className="text-xs text-muted-foreground">accuracy</div>
                          </div>
                        </div>

                        {agent.specialization && (
                          <ClarityBadge size="small" variant="info" className="mb-2">
                            {agent.specialization}
                          </ClarityBadge>
                        )}

                        <div className="space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Capabilities:</p>
                          <div className="flex flex-wrap gap-1">
                            {agent.capabilities.map((cap: string) => (
                              <span key={cap} className="px-2 py-0.5 bg-muted rounded text-xs">
                                {cap}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ClarityCard>

                {/* Quality Gates Detail */}
                <ClarityCard>
                  <div className="flex items-center gap-3 mb-6">
                    <Shield className="w-6 h-6 text-primary" />
                    <h3 className="text-lg font-semibold">Quality Control Points</h3>
                    <ClarityBadge variant="default">
                      {currentStage.qualityAgents.length} checkpoints
                    </ClarityBadge>
                  </div>

                  <div className="space-y-3">
                    {currentStage.qualityAgents.map((qa: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-5 h-5 text-success" />
                          <div>
                            <h4 className="font-medium">{qa.name}</h4>
                            <p className="text-sm text-muted-foreground">
                              {qa.checkType} • {qa.frequency}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">{qa.threshold}%</div>
                          <div className="text-xs text-muted-foreground">threshold</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ClarityCard>

                {/* Resource Planning Insight */}
                <div className="p-4 bg-primary/10 rounded-lg flex items-center gap-3">
                  <Target className="w-5 h-5 text-primary" />
                  <div className="flex-1">
                    <p className="font-medium">Resource Planning Insight</p>
                    <p className="text-sm text-muted-foreground">
                      This stage requires {currentStage.humanRequirements.totalHeadcount} skilled
                      professionals supported by {currentStage.aiAgents.length} AI agents to
                      maintain quality standards.
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )
      )}
    </ClaritySection>
  );
};
