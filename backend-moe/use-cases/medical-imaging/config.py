"""
Medical Imaging Annotation Configuration
========================================
FDA-compliant configuration for medical image annotation.
HIPAA requirements, regulatory compliance, and clinical quality standards.
"""
from typing import Dict, List, Any, Optional
from enum import Enum
from dataclasses import dataclass

class PathologyPriority(Enum):
    """FDA-defined priority levels for pathology findings"""
    CRITICAL = "critical"  # Life-threatening, immediate action
    URGENT = "urgent"  # Report within 1 hour
    STANDARD = "standard"  # Routine reporting
    INCIDENTAL = "incidental"  # Non-urgent findings

class AnnotatorCredential(Enum):
    """Required credentials for medical image annotation"""
    BOARD_CERTIFIED_RADIOLOGIST = "board_certified_radiologist"
    RADIOLOGY_FELLOW = "radiology_fellow"
    RADIOLOGY_RESIDENT_PGY5 = "radiology_resident_pgy5"
    RADIOLOGY_RESIDENT_PGY4 = "radiology_resident_pgy4"
    RADIOLOGY_RESIDENT_PGY3 = "radiology_resident_pgy3"
    NOT_QUALIFIED = "not_qualified"

@dataclass
class RegulatoryRequirements:
    """FDA and regulatory requirements for medical annotation"""
    inter_rater_reliability_minimum: float = 0.90  # Cohen's kappa
    critical_finding_sensitivity: float = 0.99  # Cannot miss critical
    audit_trail_required: bool = True
    hipaa_compliance: bool = True
    calibration_frequency_days: int = 30
    fda_510k_submission: bool = True

class MedicalImagingConfig:
    """Configuration for medical imaging annotation system"""

    # Regulatory requirements
    REGULATORY = RegulatoryRequirements()

    # Critical pathologies that require immediate escalation
    CRITICAL_PATHOLOGY_LIST = [
        "tension_pneumothorax",
        "massive_hemothorax",
        "large_pulmonary_embolism",
        "aortic_dissection",
        "perforated_viscus",
        "intracranial_hemorrhage",
        "acute_stroke",
        "cervical_spine_fracture"
    ]

    # Urgent pathologies requiring quick reporting
    URGENT_PATHOLOGY_LIST = [
        "simple_pneumothorax",
        "moderate_pleural_effusion",
        "large_lung_nodule",  # >3cm
        "displaced_fracture",
        "acute_pulmonary_edema",
        "free_air",
        "bowel_obstruction"
    ]

    # Standard pathologies for routine reporting
    STANDARD_PATHOLOGY_LIST = [
        "pneumonia",
        "cardiomegaly",
        "atelectasis",
        "small_pleural_effusion",
        "calcified_granuloma",
        "degenerative_changes",
        "small_lung_nodule",  # <1cm
        "chronic_changes"
    ]

    # Annotator requirements by priority level
    ANNOTATOR_REQUIREMENTS = {
        PathologyPriority.CRITICAL: [
            AnnotatorCredential.BOARD_CERTIFIED_RADIOLOGIST,
            AnnotatorCredential.RADIOLOGY_FELLOW
        ],
        PathologyPriority.URGENT: [
            AnnotatorCredential.BOARD_CERTIFIED_RADIOLOGIST,
            AnnotatorCredential.RADIOLOGY_FELLOW,
            AnnotatorCredential.RADIOLOGY_RESIDENT_PGY5,
            AnnotatorCredential.RADIOLOGY_RESIDENT_PGY4
        ],
        PathologyPriority.STANDARD: [
            AnnotatorCredential.BOARD_CERTIFIED_RADIOLOGIST,
            AnnotatorCredential.RADIOLOGY_FELLOW,
            AnnotatorCredential.RADIOLOGY_RESIDENT_PGY5,
            AnnotatorCredential.RADIOLOGY_RESIDENT_PGY4,
            AnnotatorCredential.RADIOLOGY_RESIDENT_PGY3  # With supervision
        ]
    }

    # Quality thresholds for different case types
    QUALITY_THRESHOLDS = {
        "clear_cases_agreement": 0.95,
        "difficult_cases_agreement": 0.90,
        "critical_findings_agreement": 0.99,
        "cohen_kappa_minimum": 0.90,
        "localization_iou_minimum": 0.80,
        "severity_agreement": 0.85
    }

    # Annotation precision requirements
    ANNOTATION_PRECISION = {
        "bbox_tolerance_mm": 5,
        "segmentation_required_for": [
            "lung_nodules",
            "masses",
            "pleural_effusions",
            "pneumothorax",
            "consolidation"
        ],
        "pixel_accurate_boundaries": True,
        "3d_measurement_required": ["nodules", "masses"],
        "longest_diameter_measurement": True
    }

    # Review requirements by finding type
    REVIEW_REQUIREMENTS = {
        PathologyPriority.CRITICAL: {
            "review_rate": 1.00,  # 100% review
            "reviewer_credential": AnnotatorCredential.BOARD_CERTIFIED_RADIOLOGIST,
            "consensus_required": True,
            "immediate_notification": True
        },
        PathologyPriority.URGENT: {
            "review_rate": 0.30,  # 30% review
            "reviewer_credential": AnnotatorCredential.BOARD_CERTIFIED_RADIOLOGIST,
            "consensus_required": False,
            "notification_time_minutes": 60
        },
        PathologyPriority.STANDARD: {
            "review_rate": 0.10,  # 10% review
            "reviewer_credential": AnnotatorCredential.RADIOLOGY_FELLOW,
            "consensus_required": False,
            "notification_time_minutes": 480  # 8 hours
        }
    }

    # HIPAA compliance requirements
    HIPAA_REQUIREMENTS = {
        "phi_elements_to_remove": [
            "patient_name",
            "medical_record_number",
            "date_of_birth",
            "accession_number",
            "study_date",
            "institution_name",
            "referring_physician",
            "patient_id"
        ],
        "deidentification_verification": True,
        "audit_logging": True,
        "access_control": True,
        "encryption_required": True
    }

    # Image quality requirements for annotation
    IMAGE_QUALITY_REQUIREMENTS = {
        "chest_xray": {
            "adequate_inspiration": "posterior_rib_count >= 9",
            "proper_positioning": "clavicle_symmetry_mm < 5",
            "adequate_penetration": "spine_visible_through_heart",
            "no_motion": "vascular_sharpness > 0.8",
            "acceptable_artifacts": ["grid_lines", "ecg_leads"]
        },
        "ct_chest": {
            "slice_thickness_mm": 5,
            "contrast_phases": ["non_contrast", "arterial", "venous"],
            "reconstruction_kernel": ["soft_tissue", "lung", "bone"],
            "coverage": "apex_to_costophrenic_angles"
        }
    }

    # Time requirements for annotation
    TIME_BUDGET_MINUTES = {
        "chest_xray_simple": 5,
        "chest_xray_complex": 10,
        "chest_xray_critical": 15,
        "ct_chest_simple": 15,
        "ct_chest_complex": 25,
        "ct_chest_critical": 30
    }

    # Training requirements for annotators
    TRAINING_REQUIREMENTS = {
        "initial_training_hours": 40,
        "supervised_cases_required": 500,
        "monthly_calibration_cases": 50,
        "continuing_education_hours_annual": 24,
        "subspecialty_certification": ["cardiothoracic", "pediatric", "emergency"]
    }

    # Cost structure (much higher than other domains)
    COST_STRUCTURE = {
        "board_certified_radiologist_hourly": 300,
        "radiology_fellow_hourly": 200,
        "radiology_resident_hourly": 100,
        "cost_per_chest_xray": 40,
        "cost_per_ct_scan": 125,
        "cost_per_critical_review": 75,
        "liability_insurance_annual": 50000
    }

    # Systematic review checklist (ABCDEFGHI approach)
    SYSTEMATIC_REVIEW_CHECKLIST = [
        "Airways",  # Trachea, bronchi
        "Bones",  # Ribs, clavicles, spine
        "Cardiac",  # Heart size, borders
        "Diaphragm",  # Position, angles
        "Effusion",  # Costophrenic angles
        "Fields",  # Lung parenchyma
        "Great_vessels",  # Aorta, pulmonary arteries
        "Hila",  # Lymph nodes, vessels
        "Instrumentation"  # Lines, tubes, devices
    ]

    # Differential diagnosis requirements
    DIFFERENTIAL_REQUIREMENTS = {
        "required_when_confidence_below": 0.80,
        "minimum_differentials": 2,
        "maximum_differentials": 5,
        "include_confidence_levels": True,
        "clinical_correlation_required": True
    }

    # Comparison to prior imaging
    PRIOR_COMPARISON_REQUIREMENTS = {
        "required_if_available": True,
        "comparison_window_days": 365,
        "document_changes": ["new", "stable", "improved", "worsened"],
        "quantify_changes": True  # e.g., "30% larger"
    }

    # Reporting standards (ACR/FDA compliant)
    REPORTING_STANDARDS = {
        "structured_reporting_required": True,
        "sections": ["findings", "impression", "recommendations"],
        "lung_nodule_guidelines": "fleischner_criteria",
        "incidental_findings_guidelines": "acr_white_papers",
        "critical_results_communication": "within_60_minutes"
    }

    # AI assistance configuration
    AI_CONFIGURATION = {
        "ai_can_prescreen": True,
        "ai_can_suggest_findings": True,
        "ai_cannot_auto_approve": True,  # Never auto-approve medical
        "ai_confidence_threshold_display": 0.70,
        "ai_critical_finding_threshold": 0.60,  # Lower threshold for safety
        "ai_requires_human_validation": True
    }

    # Audit trail requirements (FDA/legal)
    AUDIT_REQUIREMENTS = {
        "track_all_changes": True,
        "record_annotator_credentials": True,
        "record_time_spent": True,
        "record_ai_involvement": True,
        "record_quality_checks": True,
        "record_disagreements": True,
        "retention_years": 7,
        "immutable_storage": True
    }

    @classmethod
    def get_pathology_priority(cls, pathology: str) -> PathologyPriority:
        """Determine priority level for a pathology"""
        if pathology in cls.CRITICAL_PATHOLOGY_LIST:
            return PathologyPriority.CRITICAL
        elif pathology in cls.URGENT_PATHOLOGY_LIST:
            return PathologyPriority.URGENT
        elif pathology in cls.STANDARD_PATHOLOGY_LIST:
            return PathologyPriority.STANDARD
        else:
            return PathologyPriority.INCIDENTAL

    @classmethod
    def can_annotator_handle_priority(cls, credential: AnnotatorCredential,
                                     priority: PathologyPriority) -> bool:
        """Check if annotator is qualified for priority level"""
        return credential in cls.ANNOTATOR_REQUIREMENTS.get(priority, [])

    @classmethod
    def get_review_requirement(cls, priority: PathologyPriority) -> Dict[str, Any]:
        """Get review requirements for priority level"""
        return cls.REVIEW_REQUIREMENTS.get(priority, {})

    @classmethod
    def validate_hipaa_compliance(cls, image_metadata: Dict[str, Any]) -> bool:
        """Check if image is HIPAA compliant (PHI removed)"""
        for phi_element in cls.HIPAA_REQUIREMENTS["phi_elements_to_remove"]:
            if phi_element in image_metadata and image_metadata[phi_element]:
                return False
        return True