// Surgical Robotics Types
// Following standardization framework type definitions

export interface SurgicalRoboticsData {
  // Core metrics
  surgicalPrecision: number;
  instrumentsTracked: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  surgeonReviewStatus: 'monitoring' | 'triggered' | 'pending' | 'completed';
  surgeonReviewReason?: string;

  // Pipeline processing
  pipeline: {
    currentStage: string;
    stages: PipelineStage[];
    stageResults: Record<string, StageResult>;
  };

  // Quality assessment
  quality: {
    dimensions: QualityDimension[];
    scores: Record<string, number>;
    thresholds: Record<string, number>;
    overallScore: number;
  };

  // AI analysis results
  aiResults: {
    instrumentDetection: {
      instruments: SurgicalInstrument[];
      confidence: number;
      processingTime: number;
    };
    techniqueClassification: {
      technique: string;
      confidence: number;
      reasoning: string;
    };
  };

  // Human review
  surgeonReview: {
    assignedTo: string;
    status: 'monitoring' | 'pending' | 'in_progress' | 'completed';
    findings?: string;
    recommendations?: string;
  };

  // Current procedure data
  currentProcedure: {
    url: string;
    timestamp: string;
    annotations: ProcedureAnnotation[];
  };

  // Risk assessment
  risks: SurgicalRisk[];

  // Medical compliance
  complianceStatus: {
    overall: 'compliant' | 'warning' | 'violation';
    checks: {
      sterilization: boolean;
      patientConsent: boolean;
      equipmentCalibration: boolean;
      procedureDocumentation: boolean;
    };
    lastAudit: string;
    concerns: string[];
  };
}

export interface PipelineStage {
  key: string;
  name: string;
  type: 'ai' | 'quality' | 'routing' | 'human' | 'system';
  icon: string;
  status?: 'pending' | 'running' | 'completed' | 'error';
  processingTime?: number;
}

export interface StageResult {
  agentName: string;
  confidence: number;
  processingTimeMs: number;
  output: Record<string, any>;
}

export interface QualityDimension {
  key: string;
  name: string;
  weight: number;
  threshold: number;
  score?: number;
  status?: 'pass' | 'fail' | 'pending';
}

export interface SurgicalInstrument {
  id: string;
  type: 'laparoscope' | 'grasper' | 'cautery' | 'suction' | 'retractor' | 'scissors' | 'needle_driver';
  position: { x: number; y: number; z: number };
  confidence: number;
  status: 'optimal' | 'suboptimal' | 'concerning';
}

export interface ProcedureAnnotation {
  id: string;
  type: 'instrument' | 'anatomy' | 'risk_area' | 'landmark';
  coordinates: { x: number; y: number; width: number; height: number };
  label: string;
  confidence: number;
  color: string;
}

export interface SurgicalRisk {
  id: string;
  type: 'technique' | 'equipment' | 'patient' | 'environmental';
  level: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: string;
  location: { x: number; y: number };
  confidence: number;
  status: 'monitored' | 'active' | 'resolved';
}

// Quality agent types
export interface SurgicalQualityAgent {
  id: string;
  name: string;
  type: 'instrument_tracker' | 'technique_analyzer' | 'risk_assessor' | 'compliance_checker';
  status: 'active' | 'inactive' | 'error';
  confidence: number;
  lastUpdate: string;
  metrics: {
    accuracy: number;
    processingSpeed: number;
    reliability: number;
  };
}

// Surgical procedure types
export interface SurgicalProcedure {
  id: string;
  type: 'laparoscopic' | 'robotic' | 'open' | 'endoscopic';
  specialty: 'general' | 'cardiac' | 'orthopedic' | 'neurosurgery' | 'urology' | 'gynecology';
  complexity: 'routine' | 'moderate' | 'complex' | 'high_risk';
  duration: number; // in minutes
  status: 'prep' | 'in_progress' | 'completed' | 'emergency_stop';
}

// Equipment monitoring
export interface RoboticSystem {
  id: string;
  model: string;
  status: 'operational' | 'maintenance' | 'error' | 'offline';
  calibration: {
    lastCalibrated: string;
    nextDue: string;
    status: 'current' | 'due_soon' | 'overdue';
  };
  performance: {
    precision: number;
    reliability: number;
    uptime: number;
  };
}

// Patient monitoring
export interface PatientVitals {
  heartRate: number;
  bloodPressure: { systolic: number; diastolic: number };
  oxygenSaturation: number;
  temperature: number;
  respiratoryRate: number;
  timestamp: string;
  status: 'stable' | 'concerning' | 'critical';
}

// Medical team
export interface SurgicalTeamMember {
  id: string;
  name: string;
  role: 'attending_surgeon' | 'resident' | 'nurse' | 'anesthesiologist' | 'technician';
  certification: string[];
  experience: number; // years
  specialization: string;
}

// Compliance and audit
export interface MedicalCompliance {
  standard: 'HIPAA' | 'FDA' | 'ISO_13485' | 'Joint_Commission';
  status: 'compliant' | 'pending' | 'violation';
  lastAudit: string;
  nextAudit: string;
  findings: string[];
  corrective_actions: string[];
}