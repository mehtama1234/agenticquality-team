import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '../ui/buttons/Button';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  Brain,
  CheckCircle,
  ChevronRight,
  Clock,
  Cpu,
  Eye,
  FileImage,
  FileVideo,
  Flag,
  Heart,
  Layers,
  Mic,
  MonitorSpeaker,
  Network,
  Play,
  Settings,
  Shield,
  Stethoscope,
  Target,
  TrendingUp,
  Users,
  Volume2,
  Waveform,
  Zap,
  AlertCircle,
  Timer,
  UserCheck,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Microscope,
  ScanLine,
  Headphones,
  Bookmark,
  Clipboard
} from 'lucide-react';

// Healthcare annotation quality system data
const healthcareQualitySystem = {
  medical_center: {
    name: "Regional Medical Center",
    departments: ["Radiology", "Cardiology", "Pulmonology", "Speech Therapy"],
    total_cases_today: 1247,
    completed_cases: 892,
    quality_score: 98.7,
    critical_alerts: 3,
    regulatory_compliance: 99.2
  },

  // DICOM and X-ray annotation quality framework
  medical_imaging_rubrics: {
    dicom_framework: {
      framework_name: "DICOM Medical Imaging Quality Framework",
      regulatory_standard: "FDA 21 CFR Part 820, HIPAA Compliance",
      primary_dimensions: [
        {
          name: "Diagnostic Accuracy",
          symbol: "🎯",
          description: "Precise identification of pathological findings",
          current_score: 98.9,
          threshold: 95.0,
          regulatory_requirement: true,
          criteria_count: 24
        },
        {
          name: "Anatomical Precision",
          symbol: "🔬",
          description: "Accurate organ and tissue boundary delineation",
          current_score: 97.3,
          threshold: 92.0,
          regulatory_requirement: false,
          criteria_count: 18
        },
        {
          name: "Safety Critical Assessment",
          symbol: "⚠️",
          description: "Life-threatening condition identification",
          current_score: 99.8,
          threshold: 98.0,
          regulatory_requirement: true,
          criteria_count: 12,
          override_priority: "critical"
        }
      ],
      evaluation_criteria: [
        { name: "Pneumonia Detection Accuracy", weight: 30, current: 98.7, safety_critical: true },
        { name: "Tumor Boundary Precision", weight: 25, current: 97.2, safety_critical: true },
        { name: "Bone Fracture Identification", weight: 20, current: 99.1, safety_critical: true },
        { name: "Organ Segmentation Quality", weight: 15, current: 96.8, safety_critical: false },
        { name: "DICOM Metadata Compliance", weight: 10, current: 99.9, safety_critical: false }
      ]
    },

    // Speech annotation quality for medical dictation
    speech_framework: {
      framework_name: "Medical Speech Annotation Quality Framework",
      regulatory_standard: "HIPAA Audio Processing, Medical Terminology Standards",
      primary_dimensions: [
        {
          name: "Medical Terminology Accuracy",
          symbol: "🗣️",
          description: "Correct transcription of medical terms and drug names",
          current_score: 97.8,
          threshold: 96.0,
          criteria_count: 15
        },
        {
          name: "Patient Privacy Protection",
          symbol: "🔒",
          description: "PHI detection and redaction compliance",
          current_score: 99.6,
          threshold: 99.0,
          regulatory_requirement: true,
          criteria_count: 8
        },
        {
          name: "Clinical Context Preservation",
          symbol: "📋",
          description: "Maintaining clinical meaning and context",
          current_score: 96.4,
          threshold: 94.0,
          criteria_count: 12
        }
      ],
      evaluation_criteria: [
        { name: "Drug Name Accuracy", weight: 35, current: 98.1, safety_critical: true },
        { name: "Dosage Transcription", weight: 25, current: 97.9, safety_critical: true },
        { name: "PHI Redaction", weight: 20, current: 99.8, safety_critical: true },
        { name: "Medical Procedure Names", weight: 15, current: 96.7, safety_critical: false },
        { name: "Audio Quality Assessment", weight: 5, current: 94.2, safety_critical: false }
      ]
    }
  },

  // Specialized AI agents for healthcare
  healthcare_ai_agents: [
    {
      id: "dicom_analysis_agent",
      name: "DICOM Analysis Agent",
      type: "Medical Imaging Specialist",
      status: "active",
      processed_today: 423,
      accuracy_rate: 98.7,
      specialization: "Chest X-ray, CT scan, and MRI annotation validation with FDA compliance",
      current_task: "Processing chest X-ray batch #34 - Pneumonia screening protocol",
      confidence_level: 0.97,
      safety_certifications: ["FDA 510(k)", "HIPAA Compliant", "CE Marked"],
      performance_metrics: {
        throughput: "32 DICOM studies/hour",
        false_positive_rate: 0.8,
        false_negative_rate: 0.3,
        critical_finding_detection: 99.7,
        radiologist_agreement: 97.2
      }
    },
    {
      id: "pathology_detection_agent",
      name: "Pathology Detection Agent",
      type: "Critical Finding Specialist",
      status: "active",
      processed_today: 156,
      accuracy_rate: 99.2,
      specialization: "Life-threatening condition identification and emergency escalation",
      current_task: "Emergency scan review - Possible pulmonary embolism",
      confidence_level: 0.99,
      safety_certifications: ["Emergency Protocol Certified", "Critical Alert System"],
      performance_metrics: {
        throughput: "18 critical reviews/hour",
        emergency_detection_time: "< 2 minutes",
        escalation_accuracy: 99.8,
        life_saving_interventions: 12
      }
    },
    {
      id: "speech_transcription_agent",
      name: "Medical Speech Agent",
      type: "Clinical Dictation Specialist",
      status: "active",
      processed_today: 267,
      accuracy_rate: 97.8,
      specialization: "Medical dictation transcription with terminology validation",
      current_task: "Processing cardiology consultation notes - Dr. Martinez",
      confidence_level: 0.96,
      safety_certifications: ["HIPAA Audio Processing", "Medical Terminology Certified"],
      performance_metrics: {
        throughput: "45 minutes audio/hour",
        medical_term_accuracy: 98.1,
        phi_detection_rate: 99.6,
        clinician_satisfaction: 96.4
      }
    },
    {
      id: "quality_assurance_agent",
      name: "Medical QA Orchestrator",
      type: "Quality Oversight System",
      status: "monitoring",
      processed_today: 1247,
      accuracy_rate: 99.4,
      specialization: "Cross-modal quality validation and regulatory compliance monitoring",
      current_task: "Monitoring overall system quality and compliance metrics",
      confidence_level: 0.98,
      safety_certifications: ["Quality Management System", "Regulatory Compliance Monitor"],
      performance_metrics: {
        compliance_monitoring: "100% coverage",
        cross_validation_accuracy: 99.1,
        regulatory_alert_precision: 98.7,
        audit_readiness_score: 99.8
      }
    }
  ],

  // Live healthcare workflow
  medical_workflow: {
    current_stage: "quality_validation",
    patient_privacy_level: "HIPAA_STRICT",
    stages: [
      {
        id: "dicom_intake",
        name: "DICOM Image Intake",
        status: "completed",
        agent: "dicom_intake_processor",
        quality_check: "DICOM compliance validation & anonymization",
        duration: "30-90 seconds",
        regulatory_checkpoint: true
      },
      {
        id: "initial_ai_screening",
        name: "AI Initial Screening",
        status: "completed",
        agent: "dicom_analysis_agent",
        quality_check: "Primary pathology detection scan",
        duration: "2-5 minutes",
        safety_critical: true
      },
      {
        id: "critical_finding_review",
        name: "Critical Finding Assessment",
        status: "in_progress",
        agent: "pathology_detection_agent",
        quality_check: "Life-threatening condition screening",
        duration: "1-3 minutes",
        progress: 78,
        emergency_protocol: true
      },
      {
        id: "radiologist_validation",
        name: "Radiologist Review",
        status: "pending",
        agent: "senior_radiologist",
        quality_check: "Medical professional validation",
        duration: "5-15 minutes",
        human_required: true
      },
      {
        id: "final_report_generation",
        name: "Clinical Report Generation",
        status: "pending",
        agent: "report_generation_system",
        quality_check: "Clinical documentation compliance",
        duration: "2-4 minutes",
        regulatory_checkpoint: true
      }
    ]
  },

  // Real-time healthcare quality dashboard
  healthcare_dashboard: {
    overall_quality_score: 98.7,
    patient_safety_score: 99.8,
    regulatory_compliance: 99.2,
    cases_processed_today: 892,
    critical_alerts_today: 3,
    emergency_escalations: 1,
    radiologist_agreement_rate: 97.2,
    efficiency_metrics: {
      avg_processing_time: "8.5 minutes",
      automation_rate: 87.3,
      human_validation_rate: 12.7,
      same_day_reporting: 98.9,
      emergency_response_time: "< 2 minutes"
    },
    compliance_status: {
      hipaa_compliance: 100,
      fda_guidelines: 99.8,
      quality_management: 99.1,
      audit_readiness: 99.8
    }
  },

  // Speech processing specific data
  speech_processing: {
    active_sessions: 23,
    completed_today: 267,
    avg_session_length: "12.3 minutes",
    languages_supported: ["English", "Spanish", "Mandarin"],
    medical_specialties: ["Cardiology", "Radiology", "Pathology", "Surgery"],
    real_time_metrics: {
      transcription_accuracy: 97.8,
      medical_term_detection: 98.1,
      phi_redaction_rate: 99.6,
      processing_latency: "1.2 seconds",
      quality_flags_today: 8
    }
  }
};

interface HealthcareAnnotationQualityCenterProps {
  className?: string;
}

const HealthcareAnnotationQualityCenter: React.FC<HealthcareAnnotationQualityCenterProps> = ({ className = '' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'imaging' | 'speech' | 'agents' | 'workflow'>('overview');
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [selectedModality, setSelectedModality] = useState<'dicom' | 'speech'>('dicom');

  return (
    <div className={`max-w-7xl mx-auto space-y-8 ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 via-green-50 to-purple-50 border border-purple-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Stethoscope className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{healthcareQualitySystem.medical_center.name}</h1>
              <p className="text-gray-600">Healthcare Annotation Quality Center - HIPAA Compliant</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-purple-600">{healthcareQualitySystem.healthcare_dashboard.patient_safety_score}%</div>
            <div className="text-sm text-gray-600">Patient Safety Score</div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg p-4 border border-purple-200">
            <div className="text-lg font-bold text-gray-900">{healthcareQualitySystem.medical_center.completed_cases}</div>
            <div className="text-sm text-gray-600">Cases Completed</div>
            <div className="text-xs text-purple-600 mt-1">
              {Math.round((healthcareQualitySystem.medical_center.completed_cases / healthcareQualitySystem.medical_center.total_cases_today) * 100)}% today
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-purple-200">
            <div className="text-lg font-bold text-gray-900">{healthcareQualitySystem.healthcare_ai_agents.length}</div>
            <div className="text-sm text-gray-600">Medical AI Agents</div>
            <div className="text-xs text-purple-600 mt-1">All certified</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-purple-200">
            <div className="text-lg font-bold text-gray-900">{healthcareQualitySystem.healthcare_dashboard.regulatory_compliance}%</div>
            <div className="text-sm text-gray-600">Regulatory Compliance</div>
            <div className="text-xs text-purple-600 mt-1">FDA & HIPAA</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-purple-200">
            <div className="text-lg font-bold text-gray-900">{healthcareQualitySystem.medical_center.critical_alerts}</div>
            <div className="text-sm text-gray-600">Critical Alerts</div>
            <div className="text-xs text-purple-400 mt-1">{healthcareQualitySystem.healthcare_dashboard.emergency_escalations} emergency</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-purple-200">
            <div className="text-lg font-bold text-gray-900">{healthcareQualitySystem.healthcare_dashboard.efficiency_metrics.emergency_response_time}</div>
            <div className="text-sm text-gray-600">Emergency Response</div>
            <div className="text-xs text-purple-600 mt-1">Target: &lt;5 min</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border border-gray-200 rounded-xl p-2">
        <div className="flex space-x-1">
          {[
            { id: 'overview', label: 'Medical Dashboard', icon: Activity },
            { id: 'imaging', label: 'DICOM & X-ray Quality', icon: FileImage },
            { id: 'speech', label: 'Medical Speech Processing', icon: Mic },
            { id: 'agents', label: 'Healthcare AI Agents', icon: Brain },
            { id: 'workflow', label: 'Clinical Workflow', icon: Clipboard }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-purple-100 text-purple-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && <MedicalDashboardTab data={healthcareQualitySystem} />}
          {activeTab === 'imaging' && <DicomQualityTab data={healthcareQualitySystem.medical_imaging_rubrics.dicom_framework} />}
          {activeTab === 'speech' && <SpeechQualityTab data={healthcareQualitySystem.medical_imaging_rubrics.speech_framework} speechMetrics={healthcareQualitySystem.speech_processing} />}
          {activeTab === 'agents' && <HealthcareAgentsTab agents={healthcareQualitySystem.healthcare_ai_agents} selectedAgent={selectedAgent} setSelectedAgent={setSelectedAgent} />}
          {activeTab === 'workflow' && <ClinicalWorkflowTab workflow={healthcareQualitySystem.medical_workflow} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

// Medical Dashboard Tab Component
const MedicalDashboardTab: React.FC<{ data: any }> = ({ data }) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
    {/* Patient Safety Metrics */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Shield className="w-5 h-5 text-purple-600" />
        Patient Safety Metrics
      </h3>

      <div className="space-y-4">
        <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-gray-900">Critical Finding Detection</span>
            <span className="text-lg font-bold text-purple-600">99.7%</span>
          </div>
          <div className="text-sm text-gray-600">Life-threatening condition identification rate</div>
        </div>

        <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-gray-900">Emergency Response Time</span>
            <span className="text-lg font-bold text-purple-600">&lt; 2 min</span>
          </div>
          <div className="text-sm text-gray-600">Average critical alert response time</div>
        </div>

        <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-gray-900">Radiologist Agreement</span>
            <span className="text-lg font-bold text-purple-600">97.2%</span>
          </div>
          <div className="text-sm text-gray-600">AI-Human diagnostic concordance</div>
        </div>
      </div>
    </div>

    {/* Compliance Status */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Bookmark className="w-5 h-5 text-purple-600" />
        Regulatory Compliance
      </h3>

      <div className="space-y-3">
        {Object.entries(data.healthcare_dashboard.compliance_status).map(([key, value]: [string, any], idx) => (
          <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-900 capitalize">{key.replace('_', ' ')}</div>
              <div className="text-sm text-gray-600">
                {key === 'hipaa_compliance' && 'Patient privacy protection'}
                {key === 'fda_guidelines' && 'Medical device regulations'}
                {key === 'quality_management' && 'ISO 13485 compliance'}
                {key === 'audit_readiness' && 'Documentation completeness'}
              </div>
            </div>
            <div className={`text-lg font-bold ${value >= 99 ? 'text-purple-600' : value >= 95 ? 'text-purple-400' : 'text-purple-600'}`}>
              {value}%
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Real-time Processing Status */}
    <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Activity className="w-5 h-5" />
        Live Processing Status
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="text-center p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">423</div>
          <div className="text-sm text-gray-600">DICOM Studies</div>
          <div className="text-xs text-purple-600 mt-1">Processed Today</div>
        </div>
        <div className="text-center p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">267</div>
          <div className="text-sm text-gray-600">Speech Sessions</div>
          <div className="text-xs text-purple-600 mt-1">Transcribed Today</div>
        </div>
        <div className="text-center p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">8.5 min</div>
          <div className="text-sm text-gray-600">Avg Processing</div>
          <div className="text-xs text-purple-600 mt-1">Per Medical Case</div>
        </div>
        <div className="text-center p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="text-2xl font-bold text-purple-400">87.3%</div>
          <div className="text-sm text-gray-600">Automation Rate</div>
          <div className="text-xs text-purple-400 mt-1">Human-AI Balance</div>
        </div>
      </div>
    </div>
  </div>
);

// DICOM Quality Tab Component
const DicomQualityTab: React.FC<{ data: any }> = ({ data }) => (
  <div className="space-y-6">
    {/* Framework Header */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{data.framework_name}</h3>
          <p className="text-gray-600">{data.regulatory_standard}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
            FDA Compliant
          </span>
          <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
            HIPAA Secure
          </span>
        </div>
      </div>
    </div>

    {/* Primary Dimensions */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {data.primary_dimensions.map((dimension: any, idx: number) => (
        <div key={idx} className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">{dimension.symbol}</span>
            <div>
              <h4 className="font-bold text-gray-900">{dimension.name}</h4>
              <div className="flex items-center gap-2">
                <p className="text-sm text-gray-600">{dimension.criteria_count} criteria</p>
                {dimension.regulatory_requirement && (
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">Required</span>
                )}
                {dimension.override_priority === 'critical' && (
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-400 text-xs rounded-full">Override</span>
                )}
              </div>
            </div>
          </div>
          <p className="text-gray-700 mb-4">{dimension.description}</p>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Current Score</span>
              <span className="font-medium">{dimension.current_score}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  dimension.current_score >= dimension.threshold ? 'bg-purple-500' : 'bg-purple-500'
                }`}
                style={{ width: `${dimension.current_score}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Threshold: {dimension.threshold}%</span>
              <span className={dimension.current_score >= dimension.threshold ? 'text-purple-600' : 'text-purple-600'}>
                {dimension.current_score >= dimension.threshold ? '✓ Compliant' : '⚠ Below threshold'}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>

    {/* Detailed Evaluation Criteria */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Microscope className="w-5 h-5" />
        Medical Imaging Evaluation Criteria
      </h4>

      <div className="space-y-3">
        {data.evaluation_criteria.map((criteria: any, idx: number) => (
          <div key={idx} className={`flex items-center justify-between p-4 rounded-lg border-2 ${
            criteria.safety_critical ? 'border-purple-200 bg-purple-50' : 'border-gray-200 bg-gray-50'
          }`}>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <div className="font-medium text-gray-900">{criteria.name}</div>
                {criteria.safety_critical && (
                  <AlertTriangle className="w-4 h-4 text-purple-600" />
                )}
              </div>
              <div className="text-sm text-gray-600">Weight: {criteria.weight}%</div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${criteria.safety_critical ? 'bg-purple-500' : 'bg-purple-500'}`}
                  style={{ width: `${criteria.current}%` }}
                ></div>
              </div>
              <div className="text-sm font-medium text-gray-900 w-12 text-right">
                {criteria.current}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Speech Quality Tab Component
const SpeechQualityTab: React.FC<{ data: any, speechMetrics: any }> = ({ data, speechMetrics }) => (
  <div className="space-y-6">
    {/* Speech Framework Header */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{data.framework_name}</h3>
          <p className="text-gray-600">{data.regulatory_standard}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
            HIPAA Audio
          </span>
          <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
            Medical Certified
          </span>
        </div>
      </div>

      {/* Live Speech Processing Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-purple-600">{speechMetrics.active_sessions}</div>
          <div className="text-sm text-gray-600">Active Sessions</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-purple-600">{speechMetrics.real_time_metrics.transcription_accuracy}%</div>
          <div className="text-sm text-gray-600">Transcription Accuracy</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-purple-600">{speechMetrics.real_time_metrics.processing_latency}</div>
          <div className="text-sm text-gray-600">Processing Latency</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-purple-400">{speechMetrics.real_time_metrics.phi_redaction_rate}%</div>
          <div className="text-sm text-gray-600">PHI Redaction Rate</div>
        </div>
      </div>
    </div>

    {/* Speech Quality Dimensions */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {data.primary_dimensions.map((dimension: any, idx: number) => (
        <div key={idx} className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">{dimension.symbol}</span>
            <div>
              <h4 className="font-bold text-gray-900">{dimension.name}</h4>
              <div className="flex items-center gap-2">
                <p className="text-sm text-gray-600">{dimension.criteria_count} criteria</p>
                {dimension.regulatory_requirement && (
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">HIPAA</span>
                )}
              </div>
            </div>
          </div>
          <p className="text-gray-700 mb-4">{dimension.description}</p>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Current Score</span>
              <span className="font-medium">{dimension.current_score}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  dimension.current_score >= dimension.threshold ? 'bg-purple-500' : 'bg-purple-500'
                }`}
                style={{ width: `${dimension.current_score}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Threshold: {dimension.threshold}%</span>
              <span className={dimension.current_score >= dimension.threshold ? 'text-purple-600' : 'text-purple-400'}>
                {dimension.current_score >= dimension.threshold ? '✓ Compliant' : '⚠ Needs attention'}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>

    {/* Speech Evaluation Criteria */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Headphones className="w-5 h-5" />
        Medical Speech Processing Criteria
      </h4>

      <div className="space-y-3">
        {data.evaluation_criteria.map((criteria: any, idx: number) => (
          <div key={idx} className={`flex items-center justify-between p-4 rounded-lg border-2 ${
            criteria.safety_critical ? 'border-purple-200 bg-purple-50' : 'border-gray-200 bg-gray-50'
          }`}>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <div className="font-medium text-gray-900">{criteria.name}</div>
                {criteria.safety_critical && (
                  <AlertTriangle className="w-4 h-4 text-purple-600" />
                )}
              </div>
              <div className="text-sm text-gray-600">Weight: {criteria.weight}%</div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${criteria.safety_critical ? 'bg-purple-500' : 'bg-purple-500'}`}
                  style={{ width: `${criteria.current}%` }}
                ></div>
              </div>
              <div className="text-sm font-medium text-gray-900 w-12 text-right">
                {criteria.current}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Healthcare AI Agents Tab Component
const HealthcareAgentsTab: React.FC<{ agents: any[], selectedAgent: string | null, setSelectedAgent: (id: string | null) => void }> = ({
  agents, selectedAgent, setSelectedAgent
}) => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    {/* Agents List */}
    <div className="lg:col-span-1 space-y-4">
      <h3 className="font-bold text-gray-900">Healthcare AI Agents</h3>
      {agents.map((agent) => (
        <motion.div
          key={agent.id}
          className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
            selectedAgent === agent.id
              ? 'border-purple-500 bg-purple-50'
              : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
          onClick={() => setSelectedAgent(agent.id)}
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="font-medium text-gray-900">{agent.name}</div>
            <div className={`w-3 h-3 rounded-full ${
              agent.status === 'active' ? 'bg-purple-500' : 'bg-purple-500'
            }`}></div>
          </div>
          <div className="text-sm text-gray-600 mb-2">{agent.type}</div>
          <div className="text-xs text-gray-500">{agent.current_task}</div>
          <div className="flex items-center gap-1 mt-2">
            {agent.safety_certifications.slice(0, 2).map((cert: string, idx: number) => (
              <span key={idx} className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">
                {cert.split(' ')[0]}
              </span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>

    {/* Agent Details */}
    <div className="lg:col-span-2">
      {selectedAgent ? (
        <HealthcareAgentDetailView agent={agents.find(a => a.id === selectedAgent)} />
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
          <Stethoscope className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="font-medium text-gray-900 mb-2">Select a Healthcare AI Agent</h3>
          <p className="text-gray-600">Choose an agent to view detailed medical performance metrics and certifications</p>
        </div>
      )}
    </div>
  </div>
);

// Healthcare Agent Detail View Component
const HealthcareAgentDetailView: React.FC<{ agent: any }> = ({ agent }) => (
  <div className="bg-white border border-gray-200 rounded-xl p-6">
    <div className="flex items-center justify-between mb-6">
      <div>
        <h3 className="text-xl font-bold text-gray-900">{agent.name}</h3>
        <p className="text-gray-600">{agent.specialization}</p>
      </div>
      <div className="flex items-center gap-2">
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
          agent.status === 'active' ? 'bg-purple-100 text-purple-700' : 'bg-purple-100 text-purple-400'
        }`}>
          {agent.status}
        </div>
        <Heart className="w-5 h-5 text-purple-500" />
      </div>
    </div>

    {/* Safety Certifications */}
    <div className="mb-6">
      <h4 className="font-medium text-gray-900 mb-3">Safety Certifications</h4>
      <div className="flex flex-wrap gap-2">
        {agent.safety_certifications.map((cert: string, idx: number) => (
          <span key={idx} className="px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full border border-purple-300">
            {cert}
          </span>
        ))}
      </div>
    </div>

    {/* Performance Metrics */}
    <div className="grid grid-cols-2 gap-4 mb-6">
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="text-2xl font-bold text-purple-600">{agent.accuracy_rate}%</div>
        <div className="text-sm text-gray-600">Medical Accuracy</div>
      </div>
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="text-2xl font-bold text-purple-600">{agent.processed_today}</div>
        <div className="text-sm text-gray-600">Cases Today</div>
      </div>
    </div>

    {/* Current Medical Task */}
    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
      <h4 className="font-medium text-purple-900 mb-2 flex items-center gap-2">
        <AlertCircle className="w-4 h-4" />
        Current Medical Task
      </h4>
      <p className="text-purple-700">{agent.current_task}</p>
      <div className="mt-3 flex items-center gap-2">
        <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
        <span className="text-sm text-purple-600">Processing Medical Data</span>
      </div>
    </div>

    {/* Detailed Medical Performance */}
    <div>
      <h4 className="font-medium text-gray-900 mb-3">Medical Performance Metrics</h4>
      <div className="space-y-3">
        {Object.entries(agent.performance_metrics).map(([key, value]: [string, any], idx) => (
          <div key={idx} className="flex justify-between items-center">
            <span className="text-sm text-gray-600 capitalize">{key.replace(/_/g, ' ')}</span>
            <span className="text-sm font-medium text-gray-900">{value}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Clinical Workflow Tab Component
const ClinicalWorkflowTab: React.FC<{ workflow: any }> = ({ workflow }) => (
  <div className="space-y-6">
    {/* Workflow Header */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Clinical Quality Workflow</h3>
          <p className="text-gray-600">HIPAA-compliant medical annotation pipeline with regulatory checkpoints</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
            {workflow.patient_privacy_level}
          </span>
        </div>
      </div>
    </div>

    {/* Clinical Workflow Stages */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <div className="space-y-6">
        {workflow.stages.map((stage: any, idx: number) => (
          <div key={idx} className="relative">
            {/* Connecting Line */}
            {idx < workflow.stages.length - 1 && (
              <div className="absolute left-6 top-16 w-0.5 h-16 bg-gray-300"></div>
            )}

            <div className="flex items-start space-x-4">
              {/* Stage Icon */}
              <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                stage.status === 'completed' ? 'bg-purple-500 text-white border-purple-500' :
                stage.status === 'in_progress' ? 'bg-purple-500 text-white border-purple-500' :
                stage.human_required ? 'bg-purple-500 text-white border-purple-500' :
                'bg-gray-300 text-gray-600 border-gray-300'
              }`}>
                {stage.status === 'completed' ? <CheckCircle className="w-6 h-6" /> :
                 stage.status === 'in_progress' ? <Clock className="w-6 h-6" /> :
                 stage.human_required ? <Users className="w-6 h-6" /> :
                 <Timer className="w-6 h-6" />}
              </div>

              {/* Stage Content */}
              <div className="flex-1">
                <div className={`p-6 rounded-lg border-2 ${
                  stage.status === 'completed' ? 'border-purple-200 bg-purple-50' :
                  stage.status === 'in_progress' ? 'border-purple-200 bg-purple-50' :
                  stage.human_required ? 'border-purple-200 bg-purple-50' :
                  'border-gray-200 bg-gray-50'
                }`}>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-gray-900">{stage.name}</h4>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        stage.status === 'completed' ? 'bg-purple-100 text-purple-700' :
                        stage.status === 'in_progress' ? 'bg-purple-100 text-purple-700' :
                        stage.human_required ? 'bg-purple-100 text-purple-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {stage.status.replace('_', ' ')}
                      </span>
                      {stage.regulatory_checkpoint && (
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">
                          Regulatory
                        </span>
                      )}
                      {stage.safety_critical && (
                        <span className="px-2 py-1 bg-purple-100 text-purple-400 text-xs rounded-full font-medium">
                          Safety Critical
                        </span>
                      )}
                      {stage.emergency_protocol && (
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">
                          Emergency
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-4">
                    <div>
                      <span className="text-gray-600">Agent: </span>
                      <span className="font-medium text-gray-900">{stage.agent}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Quality Check: </span>
                      <span className="font-medium text-gray-900">{stage.quality_check}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Duration: </span>
                      <span className="font-medium text-gray-900">{stage.duration}</span>
                    </div>
                  </div>

                  {stage.progress && (
                    <div className="mt-4">
                      <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{stage.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-500 h-2 rounded-full transition-all duration-300" style={{ width: `${stage.progress}%` }}></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default HealthcareAnnotationQualityCenter;