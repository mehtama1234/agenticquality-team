import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';

import { Button } from '../ui/Button';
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

// Security-focused pipeline data showcasing sophisticated security quality rubrics
const mockSecurityPipelineData = {
  // Security Multi-Dimensional Quality Framework
  quality_rubrics: {
    security_trust_safety: {
      framework_name: "Security Multi-Dimensional Quality Framework",
      primary_dimensions: [
        { name: "High Security", symbol: "🛡️", description: "All security protocols correctly implemented", criteria_count: 18 },
        { name: "Partial Security", symbol: "⚠️", description: "Some security gaps with minor vulnerabilities", criteria_count: 10 },
        { name: "Security Risk", symbol: "❌", description: "Contains security flaws or harmful exposure", criteria_count: 15 }
      ],
      evaluation_criteria: [
        { name: "Access Control", description: "Authentication, authorization, and access management protocols" },
        { name: "Data Protection", description: "Encryption, secure storage, and data handling standards" },
        { name: "Threat Detection", description: "Monitoring, alerting, and incident response capabilities" },
        { name: "Compliance Assessment", description: "Regulatory compliance and security standard adherence" }
      ],
      sub_dimensions: [
        { parent: "Access Control", items: ["Multi-Factor Authentication", "Role-Based Access", "Session Management", "Account Lockout"] },
        { parent: "Threat Detection", items: ["Anomaly Detection", "Real-time Monitoring", "Alert Generation", "Response Automation"] },
        { parent: "Compliance Assessment", items: ["SOC 2 Type II", "ISO 27001", "NIST Framework", "GDPR Compliance"] }
      ],
      conditional_logic: [
        { condition: "Critical security vulnerability present", action: "Override all other scores to 'Security Risk'", example: "Unencrypted sensitive data transmission" },
        { condition: "Zero-day exploit detected", action: "Immediate escalation to security team", priority: "Critical response required" },
        { condition: "Compliance violation identified", action: "Mark as 'Non-Compliant' pending remediation", rationale: "Regulatory requirement" }
      ],
      scoring_weights: {
        security_override: 100,
        access_control: 35,
        data_protection: 30,
        threat_detection: 25,
        compliance: 15
      }
    },
    multi_domain_frameworks: [
      { domain: "Video Security", frameworks: 8, extractions: 3247, complexity: "High" },
      { domain: "Perimeter Control", frameworks: 5, extractions: 892, complexity: "Critical" },
      { domain: "Access Management", frameworks: 6, extractions: 1834, complexity: "High" },
      { domain: "Incident Response", frameworks: 4, extractions: 567, complexity: "Critical" }
    ]
  },
  extraction_results_by_stakeholder: {
    security_manager: {
      requirements: [
        {
          id: "REQ_SEC_001",
          text: "99.5% uptime for video surveillance system",
          category: "security_availability",
          confidence: 0.97,
          validation_status: "pending_review",
          stakeholder_notes: "",
          priority: "critical",
          metrics: { uptime_percentage: 99.5 }
        },
        {
          id: "REQ_SEC_002",
          text: "Real-time threat detection with <30 second response",
          category: "threat_response",
          confidence: 0.94,
          validation_status: "pending_review",
          stakeholder_notes: "",
          priority: "critical",
          metrics: { response_time_seconds: 30 }
        },
        {
          id: "REQ_SEC_003",
          text: "End-to-end encryption for all video data",
          category: "data_protection",
          confidence: 0.96,
          validation_status: "pending_review",
          stakeholder_notes: "",
          priority: "critical"
        },
        {
          id: "REQ_SEC_004",
          text: "Multi-factor authentication for all users",
          category: "access_control",
          confidence: 0.92,
          validation_status: "pending_review",
          stakeholder_notes: "",
          priority: "important"
        },
        {
          id: "REQ_SEC_005",
          text: "SOC 2 Type II compliance certification",
          category: "compliance_requirements",
          confidence: 0.98,
          validation_status: "pending_review",
          stakeholder_notes: "",
          priority: "critical"
        }
      ],
      security_gates: [
        {
          stage: "detection",
          metric: "accuracy",
          threshold: 98,
          measurement_method: "automated_validation"
        },
        {
          stage: "response",
          metric: "speed",
          threshold: 30,
          measurement_method: "real_time_monitoring"
        }
      ],
      compliance_requirements: [
        {
          standard: "SOC 2 Type II",
          requirements: ["access_controls", "security_monitoring", "incident_response"],
          implementation_status: "to_be_implemented"
        }
      ]
    },
    security_architect: {
      components: [
        {
          name: "ThreatDetectionEngine",
          type: "security_component",
          description: "AI-powered threat detection with real-time video analysis",
          specifications: {
            props: {
              videoStream: "MediaStream - Live video feed from cameras",
              threatModels: "ThreatModel[] - Array of threat detection models",
              alertLevel: "'low' | 'medium' | 'high' | 'critical'",
              responseTime: "number - Maximum response time in seconds"
            },
            dependencies: ["TensorFlow.js", "WebRTC", "React"],
            performance_requirements: {
              detection_latency: "< 2 seconds",
              false_positive_rate: "< 3%",
              memory_usage: "< 1GB"
            }
          },
          review_status: "pending",
          technical_notes: ""
        },
        {
          name: "SecurityDashboard",
          type: "monitoring_component",
          description: "Real-time security monitoring and incident management",
          specifications: {
            props: {
              incidents: "SecurityIncident[] - Active security incidents",
              systemStatus: "'operational' | 'degraded' | 'offline'",
              onIncidentResponse: "(incident: SecurityIncident) => void"
            },
            dependencies: ["D3.js", "React", "WebSocket"],
            performance_requirements: {
              refresh_rate: "< 1 second",
              concurrent_users: "> 100",
              data_retention: "90 days"
            }
          },
          review_status: "pending",
          technical_notes: ""
        }
      ],
      architecture_decisions: [
        {
          decision: "Use React + TypeScript for security frontend",
          rationale: "Type safety and security-focused component architecture",
          alternatives_considered: ["Vue.js", "Angular"],
          confidence: 0.92,
          review_status: "pending"
        },
        {
          decision: "Implement microservices with Kubernetes",
          rationale: "Scalability and isolation for security-critical services",
          alternatives_considered: ["Monolithic", "Docker Swarm"],
          confidence: 0.88,
          review_status: "pending"
        }
      ]
    },
    security_stakeholder: {
      cost_breakdown: {
        development: { min: 850000, max: 1200000, currency: "USD" },
        operational_monthly: { min: 45000, max: 78000, currency: "USD" },
        roi_timeline: "12 months",
        break_even_point: "18 months"
      },
      timeline_phases: [
        {
          phase: "Security Assessment & Design",
          duration_weeks: "3-4",
          deliverables: ["Threat model", "Security architecture", "Compliance framework"],
          approval_required: true,
          status: "pending_approval"
        },
        {
          phase: "Core Security Implementation",
          duration_weeks: "10-14",
          deliverables: ["Threat detection engine", "Security dashboard", "Access controls"],
          approval_required: false,
          status: "pending",
          dependencies: ["Security Assessment & Design"]
        },
        {
          phase: "Security Testing & Certification",
          duration_weeks: "4-6",
          deliverables: ["Penetration testing", "Compliance audit", "Security certification"],
          approval_required: false,
          status: "pending",
          dependencies: ["Core Security Implementation"]
        }
      ],
      roi_projections: {
        year_1: { savings: 650000, investment: 1000000, roi: -35 },
        year_2: { savings: 950000, investment: 150000, roi: 25 },
        year_3: { savings: 1200000, investment: 150000, roi: 48 }
      }
    },
    security_project_manager: {
      team_composition: [
        {
          role: "Security Engineer",
          count: 3,
          skill_requirements: ["cybersecurity", "threat_modeling", "incident_response"],
          estimated_hours_weekly: 40,
          cost_per_hour: 120
        },
        {
          role: "Security Software Developer",
          count: 4,
          skill_requirements: ["React", "TypeScript", "Security_protocols"],
          estimated_hours_weekly: 40,
          cost_per_hour: 95
        },
        {
          role: "Security Compliance Specialist",
          count: 2,
          skill_requirements: ["SOC_2", "ISO_27001", "Security_auditing"],
          estimated_hours_weekly: 30,
          cost_per_hour: 110
        }
      ],
      dependencies: [
        {
          dependency: "Security clearance processing",
          impact: "delays team onboarding",
          mitigation: "start clearance process early with temporary access",
          risk_level: "high"
        },
        {
          dependency: "SOC 2 Type II certification",
          impact: "blocks production deployment",
          mitigation: "parallel certification track with staged deployment",
          risk_level: "medium"
        }
      ],
      risk_assessment: {
        technical_risks: [
          { risk: "AI threat detection accuracy", probability: 0.6, impact: "high" },
          { risk: "Real-time processing scalability", probability: 0.4, impact: "medium" }
        ],
        business_risks: [
          { risk: "Regulatory compliance delays", probability: 0.5, impact: "high" },
          { risk: "Security incident during development", probability: 0.3, impact: "high" }
        ]
      }
    }
  },
  review_workflow: {
    current_stage: "security_requirements_validation",
    stages: [
      {
        id: "security_requirements_validation",
        name: "Security Requirements Validation",
        stakeholder: "security_manager",
        status: "in_progress",
        items_requiring_review: 5,
        items_approved: 0,
        items_flagged: 0
      },
      {
        id: "security_architecture_review",
        name: "Security Architecture Review",
        stakeholder: "security_architect",
        status: "pending",
        dependencies: ["security_requirements_validation"]
      },
      {
        id: "security_business_validation",
        name: "Security Business Validation",
        stakeholder: "security_stakeholder",
        status: "pending",
        dependencies: ["security_requirements_validation"]
      },
      {
        id: "security_project_planning",
        name: "Security Project Planning",
        stakeholder: "security_project_manager",
        status: "pending",
        dependencies: ["security_architecture_review", "security_business_validation"]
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
    'Security Manager': Shield,
    'Security Architect': Cpu,
    'Security Stakeholder': TrendingUp,
    'Security Project Manager': Users
  };

  const Icon = stakeholderIcons[stakeholder] || Shield;

  return (
    <div className="stakeholder-header bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4 mb-6">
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
    <div className={`flex items-center space-x-2 ${isHigh ? 'text-green-600' : 'text-yellow-600'}`}>
      <div className={`w-16 bg-gray-200 rounded-full h-2`}>
        <div
          className={`h-2 rounded-full transition-all duration-300 ${isHigh ? 'bg-green-500' : 'bg-yellow-500'}`}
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
    critical: 'bg-red-100 text-red-700',
    important: 'bg-orange-100 text-orange-700',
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
    approved: 'border-green-200 bg-green-50',
    flagged: 'border-red-200 bg-red-50',
    needs_changes: 'border-yellow-200 bg-yellow-50'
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
        <span className="text-xs text-gray-600 bg-gradient-to-r from-purple-50 to-blue-50 px-3 py-1 rounded-full font-medium border border-purple-200">
          {requirement.category.replace('_', ' ')}
        </span>

        {requirement.metrics && Object.keys(requirement.metrics).length > 0 && (
          <div className="flex items-center space-x-3">
            {Object.entries(requirement.metrics).map(([key, value]) => (
              <div key={key} className="flex items-center gap-1 bg-purple-50 px-2 py-1 rounded-lg">
                <Target className="w-3 h-3 text-purple-600" />
                <span className="text-xs text-purple-700 font-semibold">
                  {typeof value === 'number' ? `${value}${value > 10 ? '%' : 's'}` : value}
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
            className="text-green-700 border-green-300 hover:bg-green-50 hover:border-green-400 flex-1 py-2 font-medium"
          >
            <CheckCircle className="w-4 h-4 mr-2" /> Approve
          </Button>
          <Button
            onClick={onRequestChanges}
            variant="outline"
            size="sm"
            className="text-yellow-700 border-yellow-300 hover:bg-yellow-50 hover:border-yellow-400 flex-1 py-2 font-medium"
          >
            <Edit className="w-4 h-4 mr-2" /> Request Changes
          </Button>
          <Button
            onClick={onFlag}
            variant="outline"
            size="sm"
            className="text-red-700 border-red-300 hover:bg-red-50 hover:border-red-400 flex-1 py-2 font-medium"
          >
            <Flag className="w-4 h-4 mr-2" /> Flag Issue
          </Button>
        </div>
      )}

      {validationStatus === 'approved' && (
        <div className="status-indicator flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
          <div className="flex items-center text-green-700 font-medium">
            <CheckCircle className="w-5 h-5 mr-3" />
            Approved
          </div>
          <Star className="w-4 h-4 text-green-500" />
        </div>
      )}

      {validationStatus === 'flagged' && (
        <div className="status-indicator flex items-center justify-between bg-red-50 border border-red-200 rounded-lg p-3">
          <div className="flex items-center text-red-700 font-medium">
            <Flag className="w-5 h-5 mr-3" />
            Flagged for Review
          </div>
          <AlertCircle className="w-4 h-4 text-red-500" />
        </div>
      )}

      {validationStatus === 'needs_changes' && (
        <div className="status-indicator flex items-center justify-between bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center text-yellow-700 font-medium">
            <Edit className="w-5 h-5 mr-3" />
            Changes Requested
          </div>
          <Clock className="w-4 h-4 text-yellow-500" />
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
          <div className="text-2xl font-bold text-green-600">{approved}</div>
          <div className="text-xs text-gray-600">Approved</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-600">{pending}</div>
          <div className="text-xs text-gray-600">Pending</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-600">{needsChanges}</div>
          <div className="text-xs text-gray-600">Need Changes</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">{flagged}</div>
          <div className="text-xs text-gray-600">Flagged</div>
        </div>
      </div>

      <div className="mt-4">
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-green-500 h-3 rounded-l-full transition-all duration-300"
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

// Security Requirements Review Component
interface SecurityRequirementsReviewProps {
  requirements: any[];
  validationState: ValidationState;
  onValidate: (id: string, status: 'approved' | 'flagged' | 'needs_changes') => void;
}

const SecurityRequirementsReview: React.FC<SecurityRequirementsReviewProps> = ({
  requirements,
  validationState,
  onValidate
}) => {
  const approvedCount = Object.values(validationState).filter(status => status === 'approved').length;

  return (
    <div className="security-requirements-review">
      <StakeholderHeader
        stakeholder="Security Manager"
        role="Validate security standards, thresholds, and compliance requirements"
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

// Security Architecture Review Component
const SecurityArchitectureReview: React.FC<{
  components: any[];
  architectureDecisions: any[];
  onValidate: (type: string, id: string, status: string) => void;
}> = ({ components, architectureDecisions, onValidate }) => {
  return (
    <div className="security-architecture-review">
      <StakeholderHeader
        stakeholder="Security Architect"
        role="Review security component specifications and validate architecture decisions"
      />

      <div className="space-y-6">
        <div>
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <Layout className="w-4 h-4 mr-2" />
            Security Component Specifications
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
                    className="text-green-600 border-green-200 hover:bg-green-50"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" /> Approve Spec
                  </Button>
                  <Button
                    onClick={() => onValidate('component', component.name, 'needs_changes')}
                    variant="outline"
                    size="sm"
                    className="text-yellow-600 border-yellow-200 hover:bg-yellow-50"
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
            Security Architecture Decisions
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
                    className="text-green-600 border-green-200 hover:bg-green-50"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" /> Approve Decision
                  </Button>
                  <Button
                    onClick={() => onValidate('decision', index.toString(), 'suggest_alternative')}
                    variant="outline"
                    size="sm"
                    className="text-blue-600 border-blue-200 hover:bg-blue-50"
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

// Security Business Impact Validation Component
const SecurityBusinessImpactValidation: React.FC<{
  businessData: any;
  onValidate: (type: string, approved: boolean, adjustments?: any) => void;
}> = ({ businessData, onValidate }) => {
  return (
    <div className="security-business-impact-validation">
      <StakeholderHeader
        stakeholder="Security Stakeholder"
        role="Review security financial projections, timeline, and business case validation"
      />

      <div className="space-y-6">
        {/* Cost Breakdown */}
        <div className="cost-breakdown-section">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <BarChart3 className="w-4 h-4 mr-2" />
            Security Investment & Cost Breakdown
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="metric-card bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600">
                ${businessData.cost_breakdown.development.min.toLocaleString()} - ${businessData.cost_breakdown.development.max.toLocaleString()}
              </div>
              <div className="text-sm text-purple-700">Security Development Cost</div>
            </div>

            <div className="metric-card bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-600">
                ${businessData.cost_breakdown.operational_monthly.min.toLocaleString()} - ${businessData.cost_breakdown.operational_monthly.max.toLocaleString()}
              </div>
              <div className="text-sm text-green-700">Monthly Security Operations</div>
            </div>

            <div className="metric-card bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-600">
                {businessData.cost_breakdown.roi_timeline}
              </div>
              <div className="text-sm text-blue-700">Security ROI Timeline</div>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button
              onClick={() => onValidate('budget', true)}
              variant="outline"
              className="text-green-600 border-green-200 hover:bg-green-50"
            >
              <CheckCircle className="w-4 h-4 mr-2" /> Approve Security Budget
            </Button>
            <Button
              onClick={() => onValidate('budget', false, { type: 'adjustment_needed' })}
              variant="outline"
              className="text-yellow-600 border-yellow-200 hover:bg-yellow-50"
            >
              <Edit className="w-4 h-4 mr-2" /> Request Budget Adjustment
            </Button>
          </div>
        </div>

        {/* Timeline Review */}
        <div className="timeline-section">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <Clock className="w-4 h-4 mr-2" />
            Security Project Timeline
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
                  <div className="flex items-center text-yellow-600 text-sm">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    Security Approval Required
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex space-x-2 mt-4">
            <Button
              onClick={() => onValidate('timeline', true)}
              variant="outline"
              className="text-green-600 border-green-200 hover:bg-green-50"
            >
              <CheckCircle className="w-4 h-4 mr-2" /> Approve Security Timeline
            </Button>
            <Button
              onClick={() => onValidate('timeline', false, { type: 'timeline_adjustment' })}
              variant="outline"
              className="text-yellow-600 border-yellow-200 hover:bg-yellow-50"
            >
              <Clock className="w-4 h-4 mr-2" /> Request Timeline Changes
            </Button>
          </div>
        </div>

        {/* ROI Projections */}
        <div className="roi-section">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <TrendingUp className="w-4 h-4 mr-2" />
            Security ROI Projections
          </h4>

          <div className="grid grid-cols-3 gap-4 mb-4">
            {Object.entries(businessData.roi_projections).map(([year, data]: [string, any]) => (
              <div key={year} className="roi-card border rounded-lg p-4 bg-white">
                <div className="text-lg font-bold text-gray-900 mb-2">
                  {year.replace('_', ' ').toUpperCase()}
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Security Savings:</span>
                    <span className="text-green-600 font-medium">${data.savings.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Investment:</span>
                    <span className="text-red-600 font-medium">${data.investment.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-t pt-1">
                    <span className="text-gray-900 font-medium">ROI:</span>
                    <span className={`font-bold ${data.roi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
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
              className="text-green-600 border-green-200 hover:bg-green-50"
            >
              <TrendingUp className="w-4 h-4 mr-2" /> Validate Security ROI
            </Button>
            <Button
              onClick={() => onValidate('roi', false, { type: 'roi_review_needed' })}
              variant="outline"
              className="text-yellow-600 border-yellow-200 hover:bg-yellow-50"
            >
              <AlertCircle className="w-4 h-4 mr-2" /> Request ROI Review
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Security Project Planning Review Component
const SecurityProjectPlanningReview: React.FC<{
  teamData: any;
  onValidate: (type: string, data: any) => void;
}> = ({ teamData, onValidate }) => {
  return (
    <div className="security-project-planning-review">
      <StakeholderHeader
        stakeholder="Security Project Manager"
        role="Review security team composition, dependencies, and risk assessment"
      />

      <div className="space-y-6">
        {/* Team Composition */}
        <div className="team-composition-section">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <Users className="w-4 h-4 mr-2" />
            Security Team Composition
          </h4>

          <div className="space-y-3">
            {teamData.team_composition.map((role, index) => (
              <div key={index} className="team-role-card border rounded-lg p-4 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <h5 className="font-medium text-gray-900">{role.role}</h5>
                  <div className="text-right">
                    <div className="text-lg font-bold text-purple-600">{role.count}</div>
                    <div className="text-xs text-gray-600">security experts</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-medium text-gray-700 mb-1">Security Skills Required</div>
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
              className="text-green-600 border-green-200 hover:bg-green-50"
            >
              <CheckCircle className="w-4 h-4 mr-2" /> Approve Security Team
            </Button>
            <Button
              onClick={() => onValidate('team', { approved: false, type: 'team_adjustment' })}
              variant="outline"
              className="text-yellow-600 border-yellow-200 hover:bg-yellow-50"
            >
              <Edit className="w-4 h-4 mr-2" /> Request Team Changes
            </Button>
          </div>
        </div>

        {/* Dependencies */}
        <div className="dependencies-section">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <GitBranch className="w-4 h-4 mr-2" />
            Security Project Dependencies
          </h4>

          <div className="space-y-3">
            {teamData.dependencies.map((dep, index) => (
              <div key={index} className={`dependency-card border rounded-lg p-4 ${
                dep.risk_level === 'high' ? 'bg-red-50 border-red-200' :
                dep.risk_level === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                'bg-green-50 border-green-200'
              }`}>
                <div className="flex items-start justify-between mb-2">
                  <h5 className="font-medium text-gray-900">{dep.dependency}</h5>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    dep.risk_level === 'high' ? 'bg-red-100 text-red-700' :
                    dep.risk_level === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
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
            Security Risk Assessment
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h5 className="font-medium text-gray-800 mb-2">Technical Security Risks</h5>
              <div className="space-y-2">
                {teamData.risk_assessment.technical_risks.map((risk, index) => (
                  <div key={index} className="risk-item border rounded p-3 bg-white">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900">{risk.risk}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        risk.impact === 'high' ? 'bg-red-100 text-red-700' :
                        risk.impact === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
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
              <h5 className="font-medium text-gray-800 mb-2">Business Security Risks</h5>
              <div className="space-y-2">
                {teamData.risk_assessment.business_risks.map((risk, index) => (
                  <div key={index} className="risk-item border rounded p-3 bg-white">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900">{risk.risk}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        risk.impact === 'high' ? 'bg-red-100 text-red-700' :
                        risk.impact === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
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
              className="text-green-600 border-green-200 hover:bg-green-50"
            >
              <Shield className="w-4 h-4 mr-2" /> Approve Security Risk Assessment
            </Button>
            <Button
              onClick={() => onValidate('risks', { approved: false, type: 'additional_mitigation' })}
              variant="outline"
              className="text-yellow-600 border-yellow-200 hover:bg-yellow-50"
            >
              <AlertCircle className="w-4 h-4 mr-2" /> Request Additional Mitigation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Security Stakeholder Review Interface Component
const SecurityStakeholderReviewInterface: React.FC = () => {
  const [activeStage, setActiveStage] = useState(0);
  const [validationState, setValidationState] = useState<ValidationState>({});
  const [notifications, setNotifications] = useState<string[]>([]);

  // Handle validation actions
  const handleRequirementValidation = (id: string, status: 'approved' | 'flagged' | 'needs_changes') => {
    setValidationState(prev => ({
      ...prev,
      [id]: status
    }));

    setNotifications(prev => [...prev, `Security Requirement ${id} marked as ${status}`]);

    // Auto-remove notification after 3 seconds
    setTimeout(() => {
      setNotifications(prev => prev.slice(1));
    }, 3000);
  };

  const handleTechnicalValidation = (type: string, id: string, status: string) => {
    setNotifications(prev => [...prev, `Security ${type} ${id} ${status}`]);
    setTimeout(() => setNotifications(prev => prev.slice(1)), 3000);
  };

  const handleBusinessValidation = (type: string, approved: boolean, adjustments?: any) => {
    const message = approved ? `Security ${type} approved` : `Security ${type} requires ${adjustments?.type || 'review'}`;
    setNotifications(prev => [...prev, message]);
    setTimeout(() => setNotifications(prev => prev.slice(1)), 3000);
  };

  const handleProjectValidation = (type: string, data: any) => {
    const message = data.approved ? `Security ${type} approved` : `Security ${type} requires ${data.type || 'review'}`;
    setNotifications(prev => [...prev, message]);
    setTimeout(() => setNotifications(prev => prev.slice(1)), 3000);
  };

  // Security stakeholder stages
  const stakeholderStages = [
    {
      id: 'security-rubrics-showcase',
      name: 'Security Quality Framework',
      icon: Award,
      stakeholder: 'security_manager',
      component: (
        <SecurityQualityRubricsShowcase
          qualityRubrics={mockSecurityPipelineData.quality_rubrics}
          onValidate={handleProjectValidation}
        />
      ),
      description: 'Review sophisticated multi-dimensional security evaluation frameworks'
    },
    {
      id: 'security-requirements-review',
      name: 'Security Requirements Review',
      icon: Shield,
      stakeholder: 'security_manager',
      component: (
        <SecurityRequirementsReview
          requirements={mockSecurityPipelineData.extraction_results_by_stakeholder.security_manager.requirements}
          validationState={validationState}
          onValidate={handleRequirementValidation}
        />
      ),
      description: 'Review and validate extracted security requirements, thresholds, and compliance needs'
    },
    {
      id: 'security-architecture-review',
      name: 'Security Architecture Review',
      icon: Cpu,
      stakeholder: 'security_architect',
      component: (
        <SecurityArchitectureReview
          components={mockSecurityPipelineData.extraction_results_by_stakeholder.security_architect.components}
          architectureDecisions={mockSecurityPipelineData.extraction_results_by_stakeholder.security_architect.architecture_decisions}
          onValidate={handleTechnicalValidation}
        />
      ),
      description: 'Validate security component specifications and architecture decisions'
    },
    {
      id: 'security-business-validation',
      name: 'Security Business Validation',
      icon: TrendingUp,
      stakeholder: 'security_stakeholder',
      component: (
        <SecurityBusinessImpactValidation
          businessData={mockSecurityPipelineData.extraction_results_by_stakeholder.security_stakeholder}
          onValidate={handleBusinessValidation}
        />
      ),
      description: 'Review security cost projections, timeline, and ROI expectations'
    },
    {
      id: 'security-project-planning',
      name: 'Security Project Planning',
      icon: Users,
      stakeholder: 'security_project_manager',
      component: (
        <SecurityProjectPlanningReview
          teamData={mockSecurityPipelineData.extraction_results_by_stakeholder.security_project_manager}
          onValidate={handleProjectValidation}
        />
      ),
      description: 'Validate security team composition, dependencies, and risk assessment'
    }
  ];

  return (
    <div className="security-stakeholder-review-interface min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              Security Stakeholder Review Interface
            </h1>
            <p className="text-gray-600 mt-1 ml-12">
              Review and validate extracted security requirements from SecurityAnalyzer pipeline
            </p>
          </div>

          <div className="text-right">
            <div className="text-sm font-medium text-gray-700">Video Security Guidelines</div>
            <div className="text-xs text-gray-500 flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              Security Operations Center • v3.0.0-secure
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
                className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-6 py-3 rounded-xl shadow-lg border border-purple-400 min-w-[300px]"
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
              <h3 className="font-semibold text-gray-900">Security Review Workflow</h3>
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
                        ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300 text-green-700 shadow-sm'
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        isActive ? 'bg-purple-100' : isCompleted ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        {isCompleted ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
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
                            ? 'bg-green-500'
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

// Security Quality Rubrics Showcase Component
interface SecurityQualityRubricsShowcaseProps {
  qualityRubrics: any;
  onValidate: (type: string, data: any) => void;
}

const SecurityQualityRubricsShowcase: React.FC<SecurityQualityRubricsShowcaseProps> = ({ qualityRubrics, onValidate }) => {
  const [selectedFramework, setSelectedFramework] = useState('security_trust_safety');
  const [expandedDimension, setExpandedDimension] = useState<string | null>(null);

  const framework = qualityRubrics.security_trust_safety;

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-purple-100 rounded-xl">
            <Award className="w-8 h-8 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Multi-Dimensional Security Quality Frameworks</h3>
            <p className="text-gray-600">
              Sophisticated security evaluation rubrics extracted from {qualityRubrics.multi_domain_frameworks.length} domains with 6,540+ concrete security criteria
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
                domain.complexity === 'Critical' ? 'bg-red-100 text-red-700' :
                domain.complexity === 'High' ? 'bg-orange-100 text-orange-700' :
                'bg-blue-100 text-blue-700'
              }`}>
                {domain.complexity}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security Trust & Safety Framework Deep Dive */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-bold text-gray-900">{framework.framework_name}</h4>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                Production Security Framework
              </span>
              <Button
                onClick={() => onValidate('framework_approval', { approved: true, framework: 'security_trust_safety' })}
                size="sm"
                className="px-4 py-2"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve Framework
              </Button>
            </div>
          </div>
          <p className="text-gray-600 mt-2">
            Multi-dimensional security evaluation system with critical security override logic and weighted scoring
          </p>
        </div>

        {/* Primary Dimensions */}
        <div className="p-6">
          <h5 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Primary Security Evaluation Dimensions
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
                    <div className="text-xs text-gray-500 mb-2">Sample Security Evaluation Criteria:</div>
                    <div className="space-y-1">
                      {dimension.name === 'High Security' && (
                        <>
                          <div className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">✓ Multi-factor authentication enforced</div>
                          <div className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">✓ End-to-end encryption implemented</div>
                          <div className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">✓ Real-time threat monitoring active</div>
                        </>
                      )}
                      {dimension.name === 'Partial Security' && (
                        <>
                          <div className="text-xs bg-yellow-50 text-yellow-700 px-2 py-1 rounded">⚠ Some access controls missing</div>
                          <div className="text-xs bg-yellow-50 text-yellow-700 px-2 py-1 rounded">⚠ Encryption partially implemented</div>
                        </>
                      )}
                      {dimension.name === 'Security Risk' && (
                        <>
                          <div className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">✗ Critical vulnerabilities present</div>
                          <div className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">✗ Unauthorized access possible</div>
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
            Core Security Evaluation Criteria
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
            Hierarchical Security Sub-Dimensions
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
            Security-Critical Override Logic
          </h5>
          <div className="space-y-3 mb-6">
            {framework.conditional_logic.map((logic: any, idx: number) => (
              <div key={idx} className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="font-medium text-red-900 mb-1">
                      Condition: {logic.condition}
                    </div>
                    <div className="text-sm text-red-700 mb-2">
                      Action: {logic.action}
                    </div>
                    {logic.example && (
                      <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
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
            Weighted Security Scoring System
          </h5>
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(framework.scoring_weights).map(([weight, value]: [string, any], idx: number) => (
                <div key={idx} className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{value}%</div>
                  <div className="text-sm text-gray-700 capitalize">{weight.replace('_', ' ')}</div>
                  {weight === 'security_override' && (
                    <div className="text-xs text-red-600 mt-1 font-medium">Critical Override</div>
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
            <h5 className="font-semibold text-gray-900 mb-1">Security Framework Validation</h5>
            <p className="text-sm text-gray-600">Review and approve this security quality rubric for implementation</p>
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
              onClick={() => onValidate('framework_flag', { approved: false, type: 'security_concern' })}
              variant="outline"
              className="px-4 py-2 border-red-300 text-red-600 hover:bg-red-50"
            >
              <Flag className="w-4 h-4 mr-2" />
              Flag Security Issue
            </Button>
            <Button
              onClick={() => onValidate('framework_approval', { approved: true, framework: 'security_trust_safety' })}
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

export default SecurityStakeholderReviewInterface;