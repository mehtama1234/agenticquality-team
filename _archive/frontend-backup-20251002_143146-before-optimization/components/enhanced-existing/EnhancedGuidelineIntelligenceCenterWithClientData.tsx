// @ts-nocheck
import React, { useCallback, useState } from 'react';

import {
  AlertCircle,
  ArrowRight,
  Award,
  Brain,
  CheckCircle,
  Clock,
  Database,
  Download,
  Eye,
  FileText,
  Filter,
  MessageSquare,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Upload,
  Users,
  Zap,
} from 'lucide-react';

import { Button } from '../ui/buttons/Button';
import {
  ClientDataProvider,
  ClientProjectSelector,
  useClientData,
} from '../contexts/ClientDataContext';
// Import centralized client data
import { ECOMMERCE_PROJECTS, ENHANCED_QUICK_ACTIONS } from '../data/enhancedClientData';
import {
  AssumptionValidation,
  AssumptionValidationPanel,
} from '../explainability/AssumptionValidationPanel';
import {
  ConfidenceAnalysis,
  ConfidenceBreakdownPanel,
} from '../explainability/ConfidenceBreakdownPanel';
// Import learning intelligence components
import {
  DecisionTrace,
  DecisionTraceVisualization,
} from '../explainability/DecisionTraceVisualization';

// import { PatternGapVisualization, PatternGapAnalysis } from '../patterns/PatternGapVisualization';

export interface EnhancedUploadStatus {
  stage: 'idle' | 'uploading' | 'processing' | 'extracting' | 'analyzing' | 'completed' | 'error';
  progress: number;
  currentOperation: string;
  documentId?: string;
  error?: string;
  agentsInvolved?: string[];
  decisionsMade?: number;
  patternsApplied?: string[];
  confidenceScore?: number;
}

export interface EnhancedExtractionResult {
  documentId: string;
  overallConfidenceScore: number;
  extractionCategories: any;
  humanReviewRequired: boolean;
  humanReviewReasons: string[];
  decisionTrace: DecisionTrace;
  confidenceAnalysis: ConfidenceAnalysis;
  assumptionValidation: AssumptionValidation;
  aiInsights: {
    potentialGaps: string[];
    recommendedClarifications: string[];
    domainSpecificObservations: string[];
    crossProjectComparisons: string[];
    predictiveInsights: string[];
  };
  patternAnalysis: {
    identifiedPatterns: string[];
    missingPatterns: string[];
    newPatterns: string[];
    similarDocuments: string[];
  };
  learningImpact: {
    errorPreventionScore: number;
    timeReductionScore: number;
    qualityImprovementScore: number;
    transferPotential: number;
  };
}

interface EnhancedGuidelineIntelligenceCenterProps {
  onUploadComplete?: (result: EnhancedExtractionResult) => void;
  onExtractionComplete?: (result: EnhancedExtractionResult) => void;
  onPatternTransfer?: (fromProject: string, patterns: string[]) => void;
  onViewSimilarProjects?: () => void;
  className?: string;
}

function EnhancedGuidelineIntelligenceCenterContent({
  onUploadComplete,
  onExtractionComplete,
  onPatternTransfer,
  onViewSimilarProjects,
  className,
}: EnhancedGuidelineIntelligenceCenterProps) {
  const { activeProject, switchToProject, availableProjects } = useClientData();

  // Debug: Log the active project data
  React.useEffect(() => {
    console.log('🔍 DEBUG: Active Project Data:', {
      id: activeProject?.id,
      name: activeProject?.name,
      workflowSteps: activeProject?.extractedSections?.workflowSteps?.map((s) => s.title),
      agents: activeProject?.workflow?.steps?.flatMap((s) => s.agents?.map((a) => a.name)),
    });
  }, [activeProject]);

  // Check for project context from localStorage (set by PriorProjects)
  React.useEffect(() => {
    const storedProjectId = localStorage.getItem('activeProjectId');
    if (storedProjectId && storedProjectId !== activeProject?.id) {
      switchToProject(storedProjectId);
      // Clear it so it doesn't affect other navigations
      localStorage.removeItem('activeProjectId');
    }
  }, [switchToProject, activeProject?.id]);
  const [uploadStatus, setUploadStatus] = useState<EnhancedUploadStatus>({
    stage: 'idle',
    progress: 0,
    currentOperation: 'Ready for upload',
  });
  const [selectedTab, setSelectedTab] = useState('upload');

  const handleFileUpload = useCallback(
    async (file: File) => {
      if (!activeProject) return;

      const stages = [
        { stage: 'uploading' as const, operation: 'Uploading document...', progress: 15 },
        { stage: 'processing' as const, operation: 'Processing with AI agents...', progress: 35 },
        {
          stage: 'extracting' as const,
          operation: 'Extracting quality requirements...',
          progress: 65,
        },
        {
          stage: 'analyzing' as const,
          operation: 'Analyzing patterns and generating insights...',
          progress: 85,
        },
        {
          stage: 'completed' as const,
          operation: 'Extraction completed successfully!',
          progress: 100,
        },
      ];

      for (const { stage, operation, progress } of stages) {
        setUploadStatus({
          stage,
          progress,
          currentOperation: operation,
          agentsInvolved: activeProject.workflow.steps
            .flatMap((s) => s.agents?.map((a) => a.name) || [])
            .slice(0, 3),
          decisionsMade: Math.floor(Math.random() * 50) + 20,
          confidenceScore: 0.85 + Math.random() * 0.1,
        });
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }

      // Simulate extraction result based on active project
      const mockResult: EnhancedExtractionResult = {
        documentId: `doc-${Date.now()}`,
        overallConfidenceScore: 0.91,
        extractionCategories: activeProject.extractedSections,
        humanReviewRequired: false,
        humanReviewReasons: [],
        decisionTrace: {
          id: 'trace-001',
          processName: `${activeProject.name} Guidelines Extraction`,
          startTime: new Date().toISOString(),
          endTime: new Date().toISOString(),
          totalSteps: activeProject.workflow.expectedSteps,
          finalOutcome: 'High Quality Guidelines Extracted',
          overallConfidence: 0.91,
          steps: [],
        },
        confidenceAnalysis: {
          overallConfidence: 0.91,
          factors: [],
          uncertaintyAreas: [],
          riskFactors: [],
          strengthAreas: [],
          recommendedActions: [],
        },
        assumptionValidation: {
          assumptions: [],
          validationSummary: { total: 0, validated: 0, rejected: 0, pending: 0, needsReview: 0 },
          riskAssessment: { highRisk: 0, mediumRisk: 0, lowRisk: 0 },
        },
        aiInsights: {
          potentialGaps: [
            'Consider adding specific quality thresholds for seasonal products',
            'Edge case handling for international marketplace standards',
          ],
          recommendedClarifications: [
            'Define specific accuracy requirements for product categories',
            'Clarify reviewer escalation procedures',
          ],
          domainSpecificObservations: [
            `${activeProject.industry} standards align with industry best practices`,
            'Workflow complexity matches project requirements',
          ],
          crossProjectComparisons: [
            'Similar accuracy targets found in E-commerce projects',
            'Agent allocation patterns match successful deployments',
          ],
          predictiveInsights: [
            `Projected ${activeProject.businessMetrics.timeReduction} time reduction achievable`,
            `Quality targets of ${activeProject.workflow.accuracy} realistic based on historical data`,
          ],
        },
        patternAnalysis: {
          identifiedPatterns: activeProject.extractedSections.workflowSteps.map((s) => s.title),
          missingPatterns: ['Real-time quality monitoring', 'Automated escalation triggers'],
          newPatterns: ['Amazon-specific compliance checks', 'Holiday season workflow adjustments'],
          similarDocuments: availableProjects
            .filter((p) => p.id !== activeProject.id)
            .map((p) => p.name)
            .slice(0, 3),
        },
        learningImpact: {
          errorPreventionScore: 85,
          timeReductionScore: parseInt(activeProject.businessMetrics.timeReduction.split('%')[0]),
          qualityImprovementScore: 92,
          transferPotential: 78,
        },
      };

      onExtractionComplete?.(mockResult);
    },
    [activeProject, onExtractionComplete, availableProjects]
  );

  const handleSampleUpload = (sampleId: string) => {
    const mockFile = new File(
      ['sample content'],
      `${activeProject?.name || 'sample'}-guidelines.pdf`,
      {
        type: 'application/pdf',
      }
    );
    handleFileUpload(mockFile);
  };

  // Get sample projects for quick testing
  const sampleProjects = [
    {
      id: 'ecommerce-retail-q4',
      name: 'E-commerce Q4 Guidelines',
      description: 'Holiday season product quality standards',
      confidence: 0.94,
    },
    {
      id: 'ecommerce-seller-onboarding',
      name: 'Seller Onboarding Rules',
      description: 'Marketplace compliance requirements',
      confidence: 0.89,
    },
    {
      id: 'ecommerce-product-reviews',
      name: 'Review Quality Standards',
      description: 'Authenticity and helpfulness criteria',
      confidence: 0.92,
    },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with Project Context */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Brain className="w-7 h-7 text-purple-600" />
              Guidelines Intelligence Center
            </h1>
            <p className="text-gray-600 mt-1">
              Transform client guidelines into intelligent quality workflows
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm text-gray-500">Active Project</div>
              <div className="font-semibold text-gray-900">
                {activeProject?.name || 'No project selected'}
              </div>
            </div>
          </div>
        </div>

        {/* Project Selector */}
        <ClientProjectSelector />
      </div>

      {/* Current Project Overview */}
      {activeProject && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-100">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                {activeProject.isRealProject && <Award className="w-5 h-5 text-purple-600" />}
                Processing Guidelines for: {activeProject.name}
              </h2>
              <p className="text-gray-600 mt-1">{activeProject.description}</p>
              <div className="flex items-center gap-4 mt-3">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                  {activeProject.industry}
                </span>
                <span className="text-sm text-gray-600">{activeProject.complexity} Complexity</span>
                <span className="text-sm text-gray-600">
                  {activeProject.workflow.expectedAgents} Agents Required
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">
                {activeProject.businessMetrics.costSavings.split(' ')[0]}
              </div>
              <div className="text-sm text-gray-500">Expected Savings</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'upload', label: 'Upload & Extract', icon: Upload },
              { id: 'insights', label: 'AI Insights', icon: Brain },
              { id: 'patterns', label: 'Pattern Analysis', icon: Target },
              { id: 'samples', label: 'Sample Projects', icon: Database },
            ].map((tab) => (
              <Button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                variant="ghost"
                className={`h-auto py-4 px-2 border-b-2 font-medium text-sm rounded-none ${
                  selectedTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                leftIcon={<tab.icon className="w-4 h-4" />}
              >
                {tab.label}
              </Button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Upload Tab */}
          {selectedTab === 'upload' && (
            <div className="space-y-6">
              {/* Upload Area */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-purple-400 transition-colors">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Upload Guidelines Document
                </h3>
                <p className="text-gray-600 mb-4">
                  Drop your PDF, Word, or text file here, or click to browse
                </p>
                <input
                  type="file"
                  className="hidden"
                  id="file-upload"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                />
                <label
                  htmlFor="file-upload"
                  className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 cursor-pointer transition-colors"
                >
                  Choose File
                </label>
              </div>

              {/* Upload Progress */}
              {uploadStatus.stage !== 'idle' && (
                <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-medium text-blue-900">Processing Guidelines</h3>
                    <span className="text-blue-600 font-medium">{uploadStatus.progress}%</span>
                  </div>

                  <div className="w-full bg-blue-200 rounded-full h-2 mb-4">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${uploadStatus.progress}%` }}
                    />
                  </div>

                  <p className="text-blue-800 mb-3">{uploadStatus.currentOperation}</p>

                  {uploadStatus.agentsInvolved && (
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        <span className="text-blue-700">
                          Agents: {uploadStatus.agentsInvolved.join(', ')}
                        </span>
                      </div>
                      {uploadStatus.decisionsMade && (
                        <div className="flex items-center gap-2">
                          <Brain className="w-4 h-4 text-blue-600" />
                          <span className="text-blue-700">
                            Decisions: {uploadStatus.decisionsMade}
                          </span>
                        </div>
                      )}
                      {uploadStatus.confidenceScore && (
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4 text-blue-600" />
                          <span className="text-blue-700">
                            Confidence: {Math.round(uploadStatus.confidenceScore * 100)}%
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Sample Projects Tab */}
          {selectedTab === 'samples' && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Try Sample Guidelines</h3>
                <p className="text-gray-600">
                  Test the extraction pipeline with pre-configured client guidelines
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {sampleProjects.map((sample) => (
                  <div
                    key={sample.id}
                    className="border border-gray-200 rounded-lg p-6 hover:border-purple-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <FileText className="w-8 h-8 text-purple-600" />
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                        {Math.round(sample.confidence * 100)}% Ready
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-900 mb-2">{sample.name}</h3>
                    <p className="text-sm text-gray-600 mb-4">{sample.description}</p>
                    <Button
                      onClick={() => {
                        switchToProject(sample.id);
                        handleSampleUpload(sample.id);
                      }}
                      variant="primary"
                      size="sm"
                      fullWidth
                    >
                      Process Sample
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Insights Tab */}
          {selectedTab === 'insights' && activeProject && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                  <h3 className="text-lg font-medium text-green-900 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Predictive Insights
                  </h3>
                  <ul className="space-y-2 text-sm text-green-800">
                    <li>
                      • Projected {activeProject.businessMetrics.timeReduction} time reduction
                      achievable
                    </li>
                    <li>
                      • Quality targets of {activeProject.workflow.accuracy} realistic based on
                      historical data
                    </li>
                    <li>
                      • Agent allocation optimal for {activeProject.complexity.toLowerCase()}{' '}
                      complexity projects
                    </li>
                  </ul>
                </div>

                <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                  <h3 className="text-lg font-medium text-blue-900 mb-3 flex items-center gap-2">
                    <Eye className="w-5 h-5" />
                    Cross-Project Analysis
                  </h3>
                  <ul className="space-y-2 text-sm text-blue-800">
                    <li>• Similar accuracy targets found in E-commerce projects</li>
                    <li>• Agent allocation patterns match successful deployments</li>
                    <li>• {activeProject.industry} standards align with industry best practices</li>
                  </ul>
                </div>
              </div>

              <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-200">
                <h3 className="text-lg font-medium text-yellow-900 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Recommended Improvements
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-yellow-800">
                  <div>
                    <h4 className="font-medium mb-2">Quality Enhancements</h4>
                    <ul className="space-y-1">
                      <li>• Add specific quality thresholds for seasonal products</li>
                      <li>• Consider edge case handling for international standards</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Process Clarifications</h4>
                    <ul className="space-y-1">
                      <li>• Define specific accuracy requirements for categories</li>
                      <li>• Clarify reviewer escalation procedures</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Pattern Analysis Tab */}
          {selectedTab === 'patterns' && activeProject && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    Identified Patterns
                  </h3>
                  <ul className="space-y-2 text-sm">
                    {activeProject.extractedSections.workflowSteps.slice(0, 4).map((step, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        {step.title}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    Missing Patterns
                  </h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full" />
                      Real-time quality monitoring
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full" />
                      Automated escalation triggers
                    </li>
                  </ul>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                    New Patterns
                  </h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full" />
                      Amazon-specific compliance
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full" />
                      Holiday season adjustments
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-medium text-gray-900 mb-3">Pattern Transfer Opportunities</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Similar patterns found in these projects that could enhance current workflow:
                </p>
                <div className="flex gap-2">
                  {availableProjects
                    .filter((p) => p.id !== activeProject?.id)
                    .slice(0, 3)
                    .map((project) => (
                      <Button
                        key={project.id}
                        onClick={() =>
                          onPatternTransfer?.(project.id, ['Quality patterns', 'Workflow steps'])
                        }
                        variant="outline"
                        size="sm"
                        className="hover:border-purple-300"
                      >
                        {project.name}
                      </Button>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export const EnhancedGuidelineIntelligenceCenterWithClientData: React.FC<
  EnhancedGuidelineIntelligenceCenterProps
> = (props) => {
  return (
    <ClientDataProvider defaultProjectId="marketplace-product-categorization">
      <EnhancedGuidelineIntelligenceCenterContent {...props} />
    </ClientDataProvider>
  );
};

export default EnhancedGuidelineIntelligenceCenterWithClientData;
