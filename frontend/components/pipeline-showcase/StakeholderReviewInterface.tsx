import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';

import { Button } from '../ui/buttons/Button';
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
  ChevronLeft,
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
  Edit,
  Flag,
  Star,
  Award,
  Lightbulb,
} from 'lucide-react';

// Real pipeline data showcasing sophisticated quality rubrics - will be imported from actual JSON
const mockPipelineData = {
  // Amazon Trust & Safety Multi-Dimensional Quality Framework
  quality_rubrics: {
    amazon_trust_safety: {
      framework_name: "Amazon Trust & Safety Multi-Dimensional Framework",
      primary_dimensions: [
        { name: "Truthful", symbol: "✅", description: "All content factually correct", criteria_count: 15 },
        { name: "Partially Truthful", symbol: "⚠️", description: "Mixed accuracy with minor errors", criteria_count: 8 },
        { name: "Untruthful", symbol: "❌", description: "Contains false or harmful information", criteria_count: 12 }
      ],
      evaluation_criteria: [
        { name: "Consistency", description: "Answer aligns with product page, external sources, and common knowledge" },
        { name: "Factual Accuracy", description: "Product specifications, attributes, and claims are verifiable" },
        { name: "Safety Assessment", description: "No potentially hazardous misinformation (allergies, medical claims)" },
        { name: "Customer Review Sentiment", description: "Quoted/paraphrased reviews maintain original sentiment" }
      ],
      sub_dimensions: [
        { parent: "Consistency", items: ["Product Attributes", "External Sources", "Common Knowledge", "Personal Knowledge"] },
        { parent: "Safety Assessment", items: ["Allergy Warnings", "Medical Claims", "Usage Instructions", "Age Restrictions"] },
        { parent: "Customer Review Sentiment", items: ["Quote Accuracy", "Sentiment Preservation", "Review Volume", "Rating Alignment"] }
      ],
      conditional_logic: [
        { condition: "Safety-critical information present", action: "Override all other scores to 'Untruthful'", example: "Peanut allergy safety despite containing peanuts" },
        { condition: "8+ out of 10 positive reviews", action: "No need to mention negative sentiment", rationale: "Overwhelming positive consensus" },
        { condition: "Unable to verify claims", action: "Mark as 'Unsure' instead of guessing", priority: "High confidence requirement" }
      ],
      scoring_weights: {
        safety_override: 100,
        factual_accuracy: 35,
        consistency: 30,
        sentiment_accuracy: 20,
        completeness: 15
      }
    },
    multi_domain_frameworks: [
      { domain: "Amazon", frameworks: 7, extractions: 2847, complexity: "High" },
      { domain: "Apple", frameworks: 3, extractions: 432, complexity: "Medium" },
      { domain: "Meta", frameworks: 4, extractions: 123, complexity: "High" },
      { domain: "Medical", frameworks: 2, extractions: 25, complexity: "Critical" }
    ]
  },
  extraction_results_by_stakeholder: {
    quality_manager: {
      requirements: [
        {
          id: "REQ_QM_001",
          text: "95% accuracy for medical image annotation",
          category: "quality_threshold",
          confidence: 0.95,
          validation_status: "pending_review",
          stakeholder_notes: "",
          priority: "critical",
          metrics: { accuracy_metric: 95.0 }
        },
        {
          id: "REQ_QM_002",
          text: "Board-certified radiologist review required",
          category: "expert_requirements",
          confidence: 0.92,
          validation_status: "pending_review",
          stakeholder_notes: "",
          priority: "critical"
        },
        {
          id: "REQ_QM_003",
          text: "98% precision for diagnostic findings",
          category: "quality_threshold",
          confidence: 0.88,
          validation_status: "pending_review",
          stakeholder_notes: "",
          priority: "important",
          metrics: { precision_metric: 98.0 }
        },
        {
          id: "REQ_QM_004",
          text: "Maximum 2-hour turnaround time",
          category: "performance_requirements",
          confidence: 0.90,
          validation_status: "pending_review",
          stakeholder_notes: "",
          priority: "important",
          metrics: { turnaround_time_hours: 2.0 }
        },
        {
          id: "REQ_QM_005",
          text: "HIPAA compliance mandatory",
          category: "compliance_requirements",
          confidence: 0.98,
          validation_status: "pending_review",
          stakeholder_notes: "",
          priority: "critical"
        }
      ],
      quality_gates: [
        {
          stage: "annotation",
          metric: "accuracy",
          threshold: 95,
          measurement_method: "automated_validation"
        },
        {
          stage: "review",
          metric: "completeness",
          threshold: 98,
          measurement_method: "human_validation"
        }
      ],
      compliance_requirements: [
        {
          standard: "HIPAA",
          requirements: ["data_encryption", "access_logging", "audit_trails"],
          implementation_status: "to_be_implemented"
        }
      ]
    },
    technical_architect: {
      components: [
        {
          name: "DicomImageViewer",
          type: "react_component",
          description: "High-performance DICOM image viewer with medical-grade rendering",
          specifications: {
            props: {
              imageUrl: "string - S3 URL of DICOM image",
              annotations: "Annotation[] - Array of existing annotations",
              viewMode: "'annotation' | 'review' | 'readonly'",
              zoomLevel: "number - Initial zoom level (0.1 to 50)"
            },
            dependencies: ["DICOM.js", "WebGL", "React"],
            performance_requirements: {
              load_time: "< 2 seconds",
              zoom_response: "< 100ms",
              memory_usage: "< 512MB"
            }
          },
          review_status: "pending",
          technical_notes: ""
        },
        {
          name: "AnnotationToolbar",
          type: "react_component",
          description: "Medical annotation tools with drawing capabilities",
          specifications: {
            props: {
              tools: "AnnotationTool[] - Available drawing tools",
              activeMode: "'draw' | 'edit' | 'view'",
              onToolSelect: "(tool: string) => void"
            },
            dependencies: ["Fabric.js", "React"],
            performance_requirements: {
              drawing_latency: "< 50ms",
              tool_switch_time: "< 100ms"
            }
          },
          review_status: "pending",
          technical_notes: ""
        }
      ],
      architecture_decisions: [
        {
          decision: "Use React + TypeScript for frontend",
          rationale: "Type safety and component reusability for medical domain",
          alternatives_considered: ["Vue.js", "Angular"],
          confidence: 0.9,
          review_status: "pending"
        },
        {
          decision: "FastAPI backend with async support",
          rationale: "High performance for DICOM processing and concurrent users",
          alternatives_considered: ["Django", "Flask"],
          confidence: 0.85,
          review_status: "pending"
        }
      ]
    },
    business_stakeholder: {
      cost_breakdown: {
        development: { min: 1200000, max: 1800000, currency: "USD" },
        operational_monthly: { min: 55000, max: 93000, currency: "USD" },
        roi_timeline: "18 months",
        break_even_point: "24 months"
      },
      timeline_phases: [
        {
          phase: "Requirements & Design",
          duration_weeks: "4-6",
          deliverables: ["Platform specifications", "UI/UX mockups", "Technology architecture"],
          approval_required: true,
          status: "pending_approval"
        },
        {
          phase: "Core Development",
          duration_weeks: "12-16",
          deliverables: ["DICOM viewer", "Annotation tools", "Backend APIs"],
          approval_required: false,
          status: "pending",
          dependencies: ["Requirements & Design"]
        },
        {
          phase: "Integration & Testing",
          duration_weeks: "6-8",
          deliverables: ["PACS integration", "Security testing", "Performance optimization"],
          approval_required: false,
          status: "pending",
          dependencies: ["Core Development"]
        }
      ],
      roi_projections: {
        year_1: { savings: 850000, investment: 1500000, roi: -43 },
        year_2: { savings: 1200000, investment: 200000, roi: 18 },
        year_3: { savings: 1500000, investment: 200000, roi: 42 }
      }
    },
    project_manager: {
      team_composition: [
        {
          role: "Senior Radiologist",
          count: 2,
          skill_requirements: ["board_certification", "DICOM_experience", "annotation_expertise"],
          estimated_hours_weekly: 20,
          cost_per_hour: 150
        },
        {
          role: "Frontend Developer",
          count: 3,
          skill_requirements: ["React", "TypeScript", "Medical_UI_experience"],
          estimated_hours_weekly: 40,
          cost_per_hour: 85
        },
        {
          role: "Backend Developer",
          count: 2,
          skill_requirements: ["FastAPI", "DICOM_processing", "Healthcare_systems"],
          estimated_hours_weekly: 40,
          cost_per_hour: 90
        }
      ],
      dependencies: [
        {
          dependency: "PACS system integration",
          impact: "blocks annotation workflow",
          mitigation: "parallel development track with mock data",
          risk_level: "high"
        },
        {
          dependency: "HIPAA compliance certification",
          impact: "delays production deployment",
          mitigation: "early compliance consultation",
          risk_level: "medium"
        }
      ],
      risk_assessment: {
        technical_risks: [
          { risk: "DICOM processing complexity", probability: 0.7, impact: "high" },
          { risk: "Real-time collaboration scalability", probability: 0.5, impact: "medium" }
        ],
        business_risks: [
          { risk: "User adoption challenges", probability: 0.4, impact: "high" },
          { risk: "Regulatory approval delays", probability: 0.6, impact: "medium" }
        ]
      }
    }
  },
  review_workflow: {
    current_stage: "requirements_validation",
    stages: [
      {
        id: "requirements_validation",
        name: "Requirements Validation",
        stakeholder: "quality_manager",
        status: "in_progress",
        items_requiring_review: 5,
        items_approved: 0,
        items_flagged: 0
      },
      {
        id: "technical_specification_review",
        name: "Technical Specification Review",
        stakeholder: "technical_architect",
        status: "pending",
        dependencies: ["requirements_validation"]
      },
      {
        id: "business_impact_validation",
        name: "Business Impact Validation",
        stakeholder: "business_stakeholder",
        status: "pending",
        dependencies: ["requirements_validation"]
      },
      {
        id: "project_planning_review",
        name: "Project Planning Review",
        stakeholder: "project_manager",
        status: "pending",
        dependencies: ["technical_specification_review", "business_impact_validation"]
      }
    ]
  }
};

// Stakeholder validation state management
interface ValidationState {
  [key: string]: 'pending' | 'approved' | 'flagged' | 'needs_changes';
}

// Component interfaces
interface StakeholderHeaderProps {
  stakeholder: string;
  role: string;
  progress?: {
    completed: number;
    total: number;
  };
}

const StakeholderHeader: React.FC<StakeholderHeaderProps> = ({ stakeholder, role, progress }) => {
  const stakeholderIcons = {
    'Quality Manager': Shield,
    'Technical Architect': Cpu,
    'Business Stakeholder': TrendingUp,
    'Project Manager': Users
  };

  const Icon = stakeholderIcons[stakeholder] || Shield;

  return (
    <div className="stakeholder-header bg-gradient-to-r from-blue-50 to-indigo-50 border border-purple-200 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Icon className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{stakeholder} Review</h3>
            <p className="text-sm text-gray-600">{role}</p>
          </div>
        </div>

        {progress && (
          <div className="text-right">
            <div className="text-sm font-medium text-gray-900">
              {progress.completed} of {progress.total} reviewed
            </div>
            <div className="w-32 bg-gray-200 rounded-full h-2 mt-1">
              <div
                className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(progress.completed / progress.total) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Confidence indicator component
interface ConfidenceIndicatorProps {
  confidence: number;
  threshold?: number;
}

const ConfidenceIndicator: React.FC<ConfidenceIndicatorProps> = ({ confidence, threshold = 0.8 }) => {
  const percentage = Math.round(confidence * 100);
  const isHigh = confidence >= threshold;

  return (
    <div className={`flex items-center space-x-2 ${isHigh ? 'text-purple-600' : 'text-purple-400'}`}>
      <div className={`w-16 bg-gray-200 rounded-full h-2`}>
        <div
          className={`h-2 rounded-full transition-all duration-300 ${isHigh ? 'bg-purple-500' : 'bg-purple-500'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-xs font-medium">{percentage}%</span>
    </div>
  );
};

// Priority badge component
interface PriorityBadgeProps {
  priority: 'critical' | 'important' | 'nice_to_have';
}

const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority }) => {
  const colors = {
    critical: 'bg-purple-100 text-purple-700',
    important: 'bg-purple-100 text-purple-400',
    nice_to_have: 'bg-gray-100 text-gray-700'
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[priority]}`}>
      {priority.replace('_', ' ')}
    </span>
  );
};

// Requirement card component
interface RequirementCardProps {
  requirement: {
    id: string;
    text: string;
    category: string;
    confidence: number;
    priority: 'critical' | 'important' | 'nice_to_have';
    metrics?: Record<string, any>;
  };
  validationStatus: string;
  onApprove: () => void;
  onFlag: () => void;
  onRequestChanges: () => void;
}

const RequirementCard: React.FC<RequirementCardProps> = ({
  requirement,
  validationStatus,
  onApprove,
  onFlag,
  onRequestChanges
}) => {
  const statusColors = {
    pending: 'border-gray-200 bg-white',
    approved: 'border-purple-200 bg-purple-50',
    flagged: 'border-purple-200 bg-purple-50',
    needs_changes: 'border-purple-200 bg-purple-50'
  };

  return (
    <div className={`requirement-card border-2 rounded-xl p-5 transition-all duration-200 shadow-sm hover:shadow-md ${statusColors[validationStatus] || statusColors.pending}`}>
      <div className="requirement-header flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="requirement-id font-mono text-sm bg-gradient-to-r from-gray-100 to-gray-200 px-3 py-1 rounded-full font-medium">
            {requirement.id}
          </span>
          <PriorityBadge priority={requirement.priority} />
        </div>
        <ConfidenceIndicator confidence={requirement.confidence} />
      </div>

      <div className="requirement-text text-gray-800 mb-3 font-medium text-base leading-relaxed">
        {requirement.text}
      </div>

      <div className="requirement-metadata flex items-center justify-between mb-4">
        <span className="text-xs text-gray-600 bg-gradient-to-r from-blue-50 to-indigo-50 px-3 py-1 rounded-full font-medium border border-purple-200">
          {requirement.category.replace('_', ' ')}
        </span>

        {requirement.metrics && Object.keys(requirement.metrics).length > 0 && (
          <div className="flex items-center space-x-3">
            {Object.entries(requirement.metrics).map(([key, value]) => (
              <div key={key} className="flex items-center gap-1 bg-purple-50 px-2 py-1 rounded-lg">
                <Target className="w-3 h-3 text-purple-600" />
                <span className="text-xs text-purple-700 font-semibold">
                  {typeof value === 'number' ? `${value}${value > 10 ? '%' : 'h'}` : value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {validationStatus === 'pending' && (
        <div className="action-buttons flex space-x-3">
          <Button
            onClick={onApprove}
            variant="outline"
            size="sm"
            className="text-purple-700 border-purple-300 hover:bg-purple-50 hover:border-purple-400 flex-1 py-2 font-medium"
          >
            <CheckCircle className="w-4 h-4 mr-2" /> Approve
          </Button>
          <Button
            onClick={onRequestChanges}
            variant="outline"
            size="sm"
            className="text-purple-400 border-purple-300 hover:bg-purple-50 hover:border-purple-400 flex-1 py-2 font-medium"
          >
            <Edit className="w-4 h-4 mr-2" /> Request Changes
          </Button>
          <Button
            onClick={onFlag}
            variant="outline"
            size="sm"
            className="text-purple-700 border-purple-300 hover:bg-purple-50 hover:border-purple-400 flex-1 py-2 font-medium"
          >
            <Flag className="w-4 h-4 mr-2" /> Flag Issue
          </Button>
        </div>
      )}

      {validationStatus === 'approved' && (
        <div className="status-indicator flex items-center justify-between bg-purple-50 border border-purple-200 rounded-lg p-3">
          <div className="flex items-center text-purple-700 font-medium">
            <CheckCircle className="w-5 h-5 mr-3" />
            Approved
          </div>
          <Star className="w-4 h-4 text-purple-500" />
        </div>
      )}

      {validationStatus === 'flagged' && (
        <div className="status-indicator flex items-center justify-between bg-purple-50 border border-purple-200 rounded-lg p-3">
          <div className="flex items-center text-purple-700 font-medium">
            <Flag className="w-5 h-5 mr-3" />
            Flagged for Review
          </div>
          <AlertCircle className="w-4 h-4 text-purple-500" />
        </div>
      )}

      {validationStatus === 'needs_changes' && (
        <div className="status-indicator flex items-center justify-between bg-purple-50 border border-purple-200 rounded-lg p-3">
          <div className="flex items-center text-purple-400 font-medium">
            <Edit className="w-5 h-5 mr-3" />
            Changes Requested
          </div>
          <Clock className="w-4 h-4 text-purple-400" />
        </div>
      )}
    </div>
  );
};

// Validation summary component
interface ValidationSummaryProps {
  requirements: any[];
  validationState: ValidationState;
}

const ValidationSummary: React.FC<ValidationSummaryProps> = ({ requirements, validationState }) => {
  const total = requirements.length;
  const approved = Object.values(validationState).filter(status => status === 'approved').length;
  const flagged = Object.values(validationState).filter(status => status === 'flagged').length;
  const pending = total - approved - flagged - Object.values(validationState).filter(status => status === 'needs_changes').length;
  const needsChanges = Object.values(validationState).filter(status => status === 'needs_changes').length;

  return (
    <div className="validation-summary bg-gray-50 border border-gray-200 rounded-lg p-4 mt-6">
      <h4 className="font-medium text-gray-900 mb-3">Validation Summary</h4>
      <div className="grid grid-cols-4 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">{approved}</div>
          <div className="text-xs text-gray-600">Approved</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-600">{pending}</div>
          <div className="text-xs text-gray-600">Pending</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-400">{needsChanges}</div>
          <div className="text-xs text-gray-600">Need Changes</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">{flagged}</div>
          <div className="text-xs text-gray-600">Flagged</div>
        </div>
      </div>

      <div className="mt-4">
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-purple-500 h-3 rounded-l-full transition-all duration-300"
            style={{ width: `${(approved / total) * 100}%` }}
          />
        </div>
        <div className="text-xs text-gray-600 mt-1 text-center">
          {Math.round((approved / total) * 100)}% Complete
        </div>
      </div>
    </div>
  );
};

// Quality Requirements Review Component
interface QualityRequirementsReviewProps {
  requirements: any[];
  validationState: ValidationState;
  onValidate: (id: string, status: 'approved' | 'flagged' | 'needs_changes') => void;
}

const QualityRequirementsReview: React.FC<QualityRequirementsReviewProps> = ({
  requirements,
  validationState,
  onValidate
}) => {
  const approvedCount = Object.values(validationState).filter(status => status === 'approved').length;

  return (
    <div className="quality-requirements-review">
      <StakeholderHeader
        stakeholder="Quality Manager"
        role="Validate quality standards, thresholds, and compliance requirements"
        progress={{
          completed: approvedCount,
          total: requirements.length
        }}
      />

      <div className="requirements-grid space-y-4">
        {requirements.map(req => (
          <RequirementCard
            key={req.id}
            requirement={req}
            validationStatus={validationState[req.id] || 'pending'}
            onApprove={() => onValidate(req.id, 'approved')}
            onFlag={() => onValidate(req.id, 'flagged')}
            onRequestChanges={() => onValidate(req.id, 'needs_changes')}
          />
        ))}
      </div>

      <ValidationSummary requirements={requirements} validationState={validationState} />
    </div>
  );
};

// Technical Architecture Review Component
const TechnicalArchitectureReview: React.FC<{
  components: any[];
  architectureDecisions: any[];
  onValidate: (type: string, id: string, status: string) => void;
}> = ({ components, architectureDecisions, onValidate }) => {
  return (
    <div className="technical-architecture-review">
      <StakeholderHeader
        stakeholder="Technical Architect"
        role="Review component specifications and validate architecture decisions"
      />

      <div className="space-y-6">
        <div>
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <Layout className="w-4 h-4 mr-2" />
            Component Specifications
          </h4>
          <div className="space-y-4">
            {components.map((component, index) => (
              <div key={index} className="component-card border rounded-lg p-4 bg-white">
                <div className="flex items-start justify-between mb-3">
                  <h5 className="font-medium text-gray-900">{component.name}</h5>
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                    {component.type}
                  </span>
                </div>

                <p className="text-gray-600 text-sm mb-3">{component.description}</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="font-medium text-gray-700 mb-1">Props</div>
                    <div className="space-y-1">
                      {Object.entries(component.specifications.props).map(([key, value]) => (
                        <div key={key} className="text-gray-600">
                          <span className="font-mono">{key}:</span> {value}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-medium text-gray-700 mb-1">Dependencies</div>
                    <div className="space-y-1">
                      {component.specifications.dependencies.map((dep, i) => (
                        <div key={i} className="text-gray-600">{dep}</div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-medium text-gray-700 mb-1">Performance</div>
                    <div className="space-y-1">
                      {Object.entries(component.specifications.performance_requirements).map(([key, value]) => (
                        <div key={key} className="text-gray-600">
                          <span className="font-mono">{key}:</span> {value}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex space-x-2 mt-4">
                  <Button
                    onClick={() => onValidate('component', component.name, 'approved')}
                    variant="outline"
                    size="sm"
                    className="text-purple-600 border-purple-200 hover:bg-purple-50"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" /> Approve Spec
                  </Button>
                  <Button
                    onClick={() => onValidate('component', component.name, 'needs_changes')}
                    variant="outline"
                    size="sm"
                    className="text-purple-400 border-purple-200 hover:bg-purple-50"
                  >
                    <Edit className="w-4 h-4 mr-1" /> Request Changes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <GitBranch className="w-4 h-4 mr-2" />
            Architecture Decisions
          </h4>
          <div className="space-y-4">
            {architectureDecisions.map((decision, index) => (
              <div key={index} className="decision-card border rounded-lg p-4 bg-white">
                <div className="flex items-start justify-between mb-2">
                  <h5 className="font-medium text-gray-900">{decision.decision}</h5>
                  <ConfidenceIndicator confidence={decision.confidence} />
                </div>

                <p className="text-gray-600 text-sm mb-3">{decision.rationale}</p>

                <div className="text-xs text-gray-500 mb-3">
                  <span className="font-medium">Alternatives considered:</span> {decision.alternatives_considered.join(', ')}
                </div>

                <div className="flex space-x-2">
                  <Button
                    onClick={() => onValidate('decision', index.toString(), 'approved')}
                    variant="outline"
                    size="sm"
                    className="text-purple-600 border-purple-200 hover:bg-purple-50"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" /> Approve Decision
                  </Button>
                  <Button
                    onClick={() => onValidate('decision', index.toString(), 'suggest_alternative')}
                    variant="outline"
                    size="sm"
                    className="text-purple-600 border-purple-200 hover:bg-purple-50"
                  >
                    <Lightbulb className="w-4 h-4 mr-1" /> Suggest Alternative
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Business Impact Validation Component
const BusinessImpactValidation: React.FC<{
  businessData: any;
  onValidate: (type: string, approved: boolean, adjustments?: any) => void;
}> = ({ businessData, onValidate }) => {
  return (
    <div className="business-impact-validation">
      <StakeholderHeader
        stakeholder="Business Stakeholder"
        role="Review financial projections, timeline, and business case validation"
      />

      <div className="space-y-6">
        {/* Cost Breakdown */}
        <div className="cost-breakdown-section">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <BarChart3 className="w-4 h-4 mr-2" />
            Cost Breakdown & Investment
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="metric-card bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600">
                ${businessData.cost_breakdown.development.min.toLocaleString()} - ${businessData.cost_breakdown.development.max.toLocaleString()}
              </div>
              <div className="text-sm text-purple-700">Development Cost</div>
            </div>

            <div className="metric-card bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600">
                ${businessData.cost_breakdown.operational_monthly.min.toLocaleString()} - ${businessData.cost_breakdown.operational_monthly.max.toLocaleString()}
              </div>
              <div className="text-sm text-purple-700">Monthly Operations</div>
            </div>

            <div className="metric-card bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600">
                {businessData.cost_breakdown.roi_timeline}
              </div>
              <div className="text-sm text-purple-700">ROI Timeline</div>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button
              onClick={() => onValidate('budget', true)}
              variant="outline"
              className="text-purple-600 border-purple-200 hover:bg-purple-50"
            >
              <CheckCircle className="w-4 h-4 mr-2" /> Approve Budget
            </Button>
            <Button
              onClick={() => onValidate('budget', false, { type: 'adjustment_needed' })}
              variant="outline"
              className="text-purple-400 border-purple-200 hover:bg-purple-50"
            >
              <Edit className="w-4 h-4 mr-2" /> Request Budget Adjustment
            </Button>
          </div>
        </div>

        {/* Timeline Review */}
        <div className="timeline-section">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <Clock className="w-4 h-4 mr-2" />
            Project Timeline
          </h4>

          <div className="space-y-3">
            {businessData.timeline_phases.map((phase, index) => (
              <div key={index} className="phase-card border rounded-lg p-4 bg-white">
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium text-gray-900">{phase.phase}</h5>
                  <span className="text-sm text-gray-600">{phase.duration_weeks}</span>
                </div>

                <div className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Deliverables:</span> {phase.deliverables.join(', ')}
                </div>

                {phase.approval_required && (
                  <div className="flex items-center text-purple-400 text-sm">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    Approval Required
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex space-x-2 mt-4">
            <Button
              onClick={() => onValidate('timeline', true)}
              variant="outline"
              className="text-purple-600 border-purple-200 hover:bg-purple-50"
            >
              <CheckCircle className="w-4 h-4 mr-2" /> Approve Timeline
            </Button>
            <Button
              onClick={() => onValidate('timeline', false, { type: 'timeline_adjustment' })}
              variant="outline"
              className="text-purple-400 border-purple-200 hover:bg-purple-50"
            >
              <Clock className="w-4 h-4 mr-2" /> Request Timeline Changes
            </Button>
          </div>
        </div>

        {/* ROI Projections */}
        <div className="roi-section">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <TrendingUp className="w-4 h-4 mr-2" />
            ROI Projections
          </h4>

          <div className="grid grid-cols-3 gap-4 mb-4">
            {Object.entries(businessData.roi_projections).map(([year, data]: [string, any]) => (
              <div key={year} className="roi-card border rounded-lg p-4 bg-white">
                <div className="text-lg font-bold text-gray-900 mb-2">
                  {year.replace('_', ' ').toUpperCase()}
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Savings:</span>
                    <span className="text-purple-600 font-medium">${data.savings.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Investment:</span>
                    <span className="text-purple-600 font-medium">${data.investment.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-t pt-1">
                    <span className="text-gray-900 font-medium">ROI:</span>
                    <span className={`font-bold ${data.roi >= 0 ? 'text-purple-600' : 'text-purple-600'}`}>
                      {data.roi}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex space-x-2">
            <Button
              onClick={() => onValidate('roi', true)}
              variant="outline"
              className="text-purple-600 border-purple-200 hover:bg-purple-50"
            >
              <TrendingUp className="w-4 h-4 mr-2" /> Validate ROI Projections
            </Button>
            <Button
              onClick={() => onValidate('roi', false, { type: 'roi_review_needed' })}
              variant="outline"
              className="text-purple-400 border-purple-200 hover:bg-purple-50"
            >
              <AlertCircle className="w-4 h-4 mr-2" /> Request ROI Review
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Project Planning Review Component
const ProjectPlanningReview: React.FC<{
  teamData: any;
  onValidate: (type: string, data: any) => void;
}> = ({ teamData, onValidate }) => {
  return (
    <div className="project-planning-review">
      <StakeholderHeader
        stakeholder="Project Manager"
        role="Review team composition, dependencies, and risk assessment"
      />

      <div className="space-y-6">
        {/* Team Composition */}
        <div className="team-composition-section">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <Users className="w-4 h-4 mr-2" />
            Team Composition
          </h4>

          <div className="space-y-3">
            {teamData.team_composition.map((role, index) => (
              <div key={index} className="team-role-card border rounded-lg p-4 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <h5 className="font-medium text-gray-900">{role.role}</h5>
                  <div className="text-right">
                    <div className="text-lg font-bold text-purple-600">{role.count}</div>
                    <div className="text-xs text-gray-600">team members</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-medium text-gray-700 mb-1">Skills Required</div>
                    <div className="flex flex-wrap gap-1">
                      {role.skill_requirements.map((skill, i) => (
                        <span key={i} className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs">
                          {skill.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-gray-600">
                      <div>{role.estimated_hours_weekly}h/week</div>
                      <div>${role.cost_per_hour}/hour</div>
                      <div className="font-medium text-gray-900">
                        ${(role.count * role.estimated_hours_weekly * role.cost_per_hour * 4).toLocaleString()}/month
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex space-x-2 mt-4">
            <Button
              onClick={() => onValidate('team', { approved: true })}
              variant="outline"
              className="text-purple-600 border-purple-200 hover:bg-purple-50"
            >
              <CheckCircle className="w-4 h-4 mr-2" /> Approve Team Structure
            </Button>
            <Button
              onClick={() => onValidate('team', { approved: false, type: 'team_adjustment' })}
              variant="outline"
              className="text-purple-400 border-purple-200 hover:bg-purple-50"
            >
              <Edit className="w-4 h-4 mr-2" /> Request Team Changes
            </Button>
          </div>
        </div>

        {/* Dependencies */}
        <div className="dependencies-section">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <GitBranch className="w-4 h-4 mr-2" />
            Project Dependencies
          </h4>

          <div className="space-y-3">
            {teamData.dependencies.map((dep, index) => (
              <div key={index} className={`dependency-card border rounded-lg p-4 ${
                dep.risk_level === 'high' ? 'bg-purple-50 border-purple-200' :
                dep.risk_level === 'medium' ? 'bg-purple-50 border-purple-200' :
                'bg-purple-50 border-purple-200'
              }`}>
                <div className="flex items-start justify-between mb-2">
                  <h5 className="font-medium text-gray-900">{dep.dependency}</h5>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    dep.risk_level === 'high' ? 'bg-purple-100 text-purple-700' :
                    dep.risk_level === 'medium' ? 'bg-purple-100 text-purple-400' :
                    'bg-purple-100 text-purple-700'
                  }`}>
                    {dep.risk_level} risk
                  </span>
                </div>

                <div className="text-sm text-gray-600 mb-2">
                  <div><span className="font-medium">Impact:</span> {dep.impact}</div>
                  <div><span className="font-medium">Mitigation:</span> {dep.mitigation}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Assessment */}
        <div className="risk-assessment-section">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <Shield className="w-4 h-4 mr-2" />
            Risk Assessment
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h5 className="font-medium text-gray-800 mb-2">Technical Risks</h5>
              <div className="space-y-2">
                {teamData.risk_assessment.technical_risks.map((risk, index) => (
                  <div key={index} className="risk-item border rounded p-3 bg-white">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900">{risk.risk}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        risk.impact === 'high' ? 'bg-purple-100 text-purple-700' :
                        risk.impact === 'medium' ? 'bg-purple-100 text-purple-400' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {risk.impact} impact
                      </span>
                    </div>
                    <div className="text-xs text-gray-600">
                      Probability: {Math.round(risk.probability * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h5 className="font-medium text-gray-800 mb-2">Business Risks</h5>
              <div className="space-y-2">
                {teamData.risk_assessment.business_risks.map((risk, index) => (
                  <div key={index} className="risk-item border rounded p-3 bg-white">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900">{risk.risk}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        risk.impact === 'high' ? 'bg-purple-100 text-purple-700' :
                        risk.impact === 'medium' ? 'bg-purple-100 text-purple-400' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {risk.impact} impact
                      </span>
                    </div>
                    <div className="text-xs text-gray-600">
                      Probability: {Math.round(risk.probability * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex space-x-2 mt-4">
            <Button
              onClick={() => onValidate('risks', { approved: true })}
              variant="outline"
              className="text-purple-600 border-purple-200 hover:bg-purple-50"
            >
              <Shield className="w-4 h-4 mr-2" /> Approve Risk Assessment
            </Button>
            <Button
              onClick={() => onValidate('risks', { approved: false, type: 'additional_mitigation' })}
              variant="outline"
              className="text-purple-400 border-purple-200 hover:bg-purple-50"
            >
              <AlertCircle className="w-4 h-4 mr-2" /> Request Additional Mitigation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Stakeholder Review Interface Component
const StakeholderReviewInterface: React.FC = () => {
  const [activeStage, setActiveStage] = useState(0);
  const [validationState, setValidationState] = useState<ValidationState>({});
  const [notifications, setNotifications] = useState<string[]>([]);

  // Handle validation actions
  const handleRequirementValidation = (id: string, status: 'approved' | 'flagged' | 'needs_changes') => {
    setValidationState(prev => ({
      ...prev,
      [id]: status
    }));

    setNotifications(prev => [...prev, `Requirement ${id} marked as ${status}`]);

    // Auto-remove notification after 3 seconds
    setTimeout(() => {
      setNotifications(prev => prev.slice(1));
    }, 3000);
  };

  const handleTechnicalValidation = (type: string, id: string, status: string) => {
    setNotifications(prev => [...prev, `${type} ${id} ${status}`]);
    setTimeout(() => setNotifications(prev => prev.slice(1)), 3000);
  };

  const handleBusinessValidation = (type: string, approved: boolean, adjustments?: any) => {
    const message = approved ? `${type} approved` : `${type} requires ${adjustments?.type || 'review'}`;
    setNotifications(prev => [...prev, message]);
    setTimeout(() => setNotifications(prev => prev.slice(1)), 3000);
  };

  const handleProjectValidation = (type: string, data: any) => {
    const message = data.approved ? `${type} approved` : `${type} requires ${data.type || 'review'}`;
    setNotifications(prev => [...prev, message]);
    setTimeout(() => setNotifications(prev => prev.slice(1)), 3000);
  };

  // Stakeholder stages
  const stakeholderStages = [
    {
      id: 'quality-rubrics-showcase',
      name: 'Quality Rubrics Framework',
      icon: Award,
      stakeholder: 'quality_manager',
      component: (
        <QualityRubricsShowcase
          qualityRubrics={mockPipelineData.quality_rubrics}
          onValidate={handleProjectValidation}
        />
      ),
      description: 'Review sophisticated multi-dimensional quality evaluation frameworks extracted from guidelines'
    },
    {
      id: 'quality-requirements-review',
      name: 'Quality Requirements Review',
      icon: Shield,
      stakeholder: 'quality_manager',
      component: (
        <QualityRequirementsReview
          requirements={mockPipelineData.extraction_results_by_stakeholder.quality_manager.requirements}
          validationState={validationState}
          onValidate={handleRequirementValidation}
        />
      ),
      description: 'Review and validate extracted quality requirements, thresholds, and compliance needs'
    },
    {
      id: 'technical-architecture-review',
      name: 'Technical Architecture Review',
      icon: Cpu,
      stakeholder: 'technical_architect',
      component: (
        <TechnicalArchitectureReview
          components={mockPipelineData.extraction_results_by_stakeholder.technical_architect.components}
          architectureDecisions={mockPipelineData.extraction_results_by_stakeholder.technical_architect.architecture_decisions}
          onValidate={handleTechnicalValidation}
        />
      ),
      description: 'Validate component specifications and architecture decisions'
    },
    {
      id: 'business-impact-validation',
      name: 'Business Impact Validation',
      icon: TrendingUp,
      stakeholder: 'business_stakeholder',
      component: (
        <BusinessImpactValidation
          businessData={mockPipelineData.extraction_results_by_stakeholder.business_stakeholder}
          onValidate={handleBusinessValidation}
        />
      ),
      description: 'Review cost projections, timeline, and ROI expectations'
    },
    {
      id: 'project-planning-review',
      name: 'Project Planning Review',
      icon: Users,
      stakeholder: 'project_manager',
      component: (
        <ProjectPlanningReview
          teamData={mockPipelineData.extraction_results_by_stakeholder.project_manager}
          onValidate={handleProjectValidation}
        />
      ),
      description: 'Validate team composition, dependencies, and risk assessment'
    }
  ];

  return (
    <div className="stakeholder-review-interface min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Eye className="w-6 h-6 text-purple-600" />
              </div>
              Stakeholder Review Interface
            </h1>
            <p className="text-gray-600 mt-1 ml-12">
              Review and validate extracted requirements from GuidelineAnalyzer pipeline
            </p>
          </div>

          <div className="text-right">
            <div className="text-sm font-medium text-gray-700">Medical Imaging Guidelines</div>
            <div className="text-xs text-gray-500 flex items-center gap-1">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              Regional Medical Center • v6.0.0-comprehensive
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <AnimatePresence>
        {notifications.length > 0 && (
          <div className="fixed top-24 right-6 z-50 space-y-3">
            {notifications.map((notification, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 300, scale: 0.8 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 300, scale: 0.8 }}
                className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg border border-purple-400 min-w-[300px]"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-medium">{notification}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      <div className="flex">
        {/* Sidebar Navigation */}
        <div className="w-80 bg-white border-r border-gray-200 h-screen overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <Workflow className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">Review Workflow</h3>
            </div>

            {/* Progress Overview */}
            <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-gray-800">Overall Progress</span>
                <span className="text-sm text-purple-600 font-medium">
                  {activeStage + 1}/{stakeholderStages.length}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  className="bg-gradient-to-r from-purple-500 to-blue-500 h-3 rounded-full transition-all duration-300"
                  animate={{ width: `${((activeStage + 1) / stakeholderStages.length) * 100}%` }}
                />
              </div>
              <div className="text-xs text-purple-700 mt-2 font-medium">
                {Math.round(((activeStage + 1) / stakeholderStages.length) * 100)}% Complete
              </div>
            </div>

            {/* Stage Navigation */}
            <div className="space-y-3">
              {stakeholderStages.map((stage, idx) => {
                const Icon = stage.icon;
                const isActive = activeStage === idx;
                const isCompleted = idx < activeStage;

                return (
                  <button
                    key={stage.id}
                    onClick={() => setActiveStage(idx)}
                    className={`w-full text-left p-4 rounded-xl transition-all duration-200 border-2 ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-50 to-blue-50 border-purple-300 text-purple-700 shadow-md'
                        : isCompleted
                        ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-purple-300 text-purple-700 shadow-sm'
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        isActive ? 'bg-purple-100' : isCompleted ? 'bg-purple-100' : 'bg-gray-100'
                      }`}>
                        {isCompleted ? (
                          <CheckCircle className="w-4 h-4 text-purple-600" />
                        ) : (
                          <Icon className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold truncate text-sm">{stage.name}</div>
                        <div className="text-xs opacity-75 mt-1 capitalize">
                          {stage.stakeholder.replace('_', ' ')}
                        </div>
                      </div>
                      <div className="flex flex-col items-center">
                        {isActive && (
                          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                        )}
                        {idx < stakeholderStages.length - 1 && (
                          <ChevronRight className="w-4 h-4 opacity-50 mt-1" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 max-w-6xl mx-auto">
            {/* Stage Header */}
            <div className="mb-8">
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                <div className="flex items-center space-x-4 mb-3">
                  <div className="p-3 bg-gradient-to-br from-purple-100 to-blue-100 rounded-xl">
                    {React.createElement(stakeholderStages[activeStage].icon, {
                      className: "w-7 h-7 text-purple-600"
                    })}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h2 className="text-2xl font-bold text-gray-900">
                        {stakeholderStages[activeStage].name}
                      </h2>
                      <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
                        Stage {activeStage + 1}
                      </span>
                    </div>
                    <p className="text-gray-600">
                      {stakeholderStages[activeStage].description}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stage Content */}
            <div className="stage-content">
              {stakeholderStages[activeStage].component}
            </div>

            {/* Navigation Controls */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mt-8">
              <div className="flex items-center justify-between">
                <Button
                  onClick={() => setActiveStage(Math.max(0, activeStage - 1))}
                  disabled={activeStage === 0}
                  variant="outline"
                  className="flex items-center gap-2 px-6 py-3"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous Stage
                </Button>

                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-700">
                      Stage {activeStage + 1} of {stakeholderStages.length}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {stakeholderStages[activeStage].stakeholder.replace('_', ' ')}
                    </div>
                  </div>

                  {/* Stage Dots Indicator */}
                  <div className="flex items-center gap-2">
                    {stakeholderStages.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveStage(idx)}
                        className={`w-3 h-3 rounded-full transition-all duration-200 ${
                          idx === activeStage
                            ? 'bg-purple-500 scale-125'
                            : idx < activeStage
                            ? 'bg-purple-500'
                            : 'bg-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <Button
                  onClick={() => setActiveStage(Math.min(stakeholderStages.length - 1, activeStage + 1))}
                  disabled={activeStage === stakeholderStages.length - 1}
                  className="flex items-center gap-2 px-6 py-3"
                >
                  Next Stage
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Quality Rubrics Showcase Component
interface QualityRubricsShowcaseProps {
  qualityRubrics: any;
  onValidate: (type: string, data: any) => void;
}

const QualityRubricsShowcase: React.FC<QualityRubricsShowcaseProps> = ({ qualityRubrics, onValidate }) => {
  const [selectedFramework, setSelectedFramework] = useState('amazon_trust_safety');
  const [expandedDimension, setExpandedDimension] = useState<string | null>(null);

  const framework = qualityRubrics.amazon_trust_safety;

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-purple-100 rounded-xl">
            <Award className="w-8 h-8 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Multi-Dimensional Quality Frameworks</h3>
            <p className="text-gray-600">
              Sophisticated evaluation rubrics extracted from {qualityRubrics.multi_domain_frameworks.length} domains with 3,427+ concrete quality criteria
            </p>
          </div>
        </div>

        {/* Domain Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          {qualityRubrics.multi_domain_frameworks.map((domain: any, idx: number) => (
            <div key={idx} className="bg-white border border-purple-200 rounded-lg p-4 text-center">
              <div className="text-lg font-bold text-purple-600">{domain.frameworks}</div>
              <div className="text-sm font-medium text-gray-700">{domain.domain}</div>
              <div className="text-xs text-gray-500 mt-1">{domain.extractions} extractions</div>
              <div className={`text-xs px-2 py-1 rounded-full mt-2 ${
                domain.complexity === 'Critical' ? 'bg-purple-100 text-purple-700' :
                domain.complexity === 'High' ? 'bg-purple-100 text-purple-400' :
                'bg-purple-100 text-purple-700'
              }`}>
                {domain.complexity}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Amazon Trust & Safety Framework Deep Dive */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-bold text-gray-900">{framework.framework_name}</h4>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
                Production Framework
              </span>
              <Button
                onClick={() => onValidate('framework_approval', { approved: true, framework: 'amazon_trust_safety' })}
                size="sm"
                className="px-4 py-2"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve Framework
              </Button>
            </div>
          </div>
          <p className="text-gray-600 mt-2">
            Multi-dimensional evaluation system with safety-critical override logic and weighted scoring
          </p>
        </div>

        {/* Primary Dimensions */}
        <div className="p-6">
          <h5 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Primary Evaluation Dimensions
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {framework.primary_dimensions.map((dimension: any, idx: number) => (
              <motion.div
                key={idx}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 cursor-pointer"
                whileHover={{ scale: 1.02 }}
                onClick={() => setExpandedDimension(expandedDimension === dimension.name ? null : dimension.name)}
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">{dimension.symbol}</span>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">{dimension.name}</div>
                    <div className="text-sm text-gray-600">{dimension.criteria_count} criteria</div>
                  </div>
                </div>
                <p className="text-sm text-gray-600">{dimension.description}</p>

                {expandedDimension === dimension.name && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 pt-4 border-t border-gray-200"
                  >
                    <div className="text-xs text-gray-500 mb-2">Sample Evaluation Criteria:</div>
                    <div className="space-y-1">
                      {dimension.name === 'Truthful' && (
                        <>
                          <div className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">✓ All product specifications verified</div>
                          <div className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">✓ Customer reviews accurately quoted</div>
                          <div className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">✓ External sources support claims</div>
                        </>
                      )}
                      {dimension.name === 'Partially Truthful' && (
                        <>
                          <div className="text-xs bg-purple-50 text-purple-400 px-2 py-1 rounded">⚠ Minor factual inconsistencies</div>
                          <div className="text-xs bg-purple-50 text-purple-400 px-2 py-1 rounded">⚠ Incomplete information provided</div>
                        </>
                      )}
                      {dimension.name === 'Untruthful' && (
                        <>
                          <div className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">✗ Contains false product information</div>
                          <div className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">✗ Safety-critical misinformation</div>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Evaluation Criteria */}
          <h5 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Core Evaluation Criteria
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {framework.evaluation_criteria.map((criteria: any, idx: number) => (
              <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="font-medium text-gray-900 mb-2">{criteria.name}</div>
                <p className="text-sm text-gray-600">{criteria.description}</p>
              </div>
            ))}
          </div>

          {/* Sub-Dimensions */}
          <h5 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Network className="w-5 h-5" />
            Hierarchical Sub-Dimensions
          </h5>
          <div className="space-y-4 mb-6">
            {framework.sub_dimensions.map((subDim: any, idx: number) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4">
                <div className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  {subDim.parent}
                </div>
                <div className="flex flex-wrap gap-2">
                  {subDim.items.map((item: string, itemIdx: number) => (
                    <span key={itemIdx} className="px-3 py-1 bg-purple-50 text-purple-700 text-sm rounded-full border border-purple-200">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Conditional Logic */}
          <h5 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Safety-Critical Override Logic
          </h5>
          <div className="space-y-3 mb-6">
            {framework.conditional_logic.map((logic: any, idx: number) => (
              <div key={idx} className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="font-medium text-purple-900 mb-1">
                      Condition: {logic.condition}
                    </div>
                    <div className="text-sm text-purple-700 mb-2">
                      Action: {logic.action}
                    </div>
                    {logic.example && (
                      <div className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded">
                        Example: {logic.example}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Scoring Weights */}
          <h5 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Weighted Scoring System
          </h5>
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(framework.scoring_weights).map(([weight, value]: [string, any], idx: number) => (
                <div key={idx} className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{value}%</div>
                  <div className="text-sm text-gray-700 capitalize">{weight.replace('_', ' ')}</div>
                  {weight === 'safety_override' && (
                    <div className="text-xs text-purple-600 mt-1 font-medium">Critical Override</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Panel */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h5 className="font-semibold text-gray-900 mb-1">Framework Validation</h5>
            <p className="text-sm text-gray-600">Review and approve this quality rubric for implementation</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => onValidate('framework_changes', { approved: false, type: 'revision_needed' })}
              variant="outline"
              className="px-4 py-2"
            >
              <Edit className="w-4 h-4 mr-2" />
              Request Changes
            </Button>
            <Button
              onClick={() => onValidate('framework_flag', { approved: false, type: 'safety_concern' })}
              variant="outline"
              className="px-4 py-2 border-purple-300 text-purple-600 hover:bg-purple-50"
            >
              <Flag className="w-4 h-4 mr-2" />
              Flag Issue
            </Button>
            <Button
              onClick={() => onValidate('framework_approval', { approved: true, framework: 'amazon_trust_safety' })}
              className="px-6 py-2"
            >
              <Star className="w-4 h-4 mr-2" />
              Approve for Production
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StakeholderReviewInterface;