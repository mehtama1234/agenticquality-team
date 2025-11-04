"""
Medical Imaging Person Finder with Radiologist Qualification
===========================================================
Routes medical images to qualified radiologists based on
credentials, expertise, and regulatory requirements.
"""
from typing import Dict, List, Any, Optional, Tuple
import logging
from datetime import datetime, timezone, timedelta
from dataclasses import dataclass
from enum import Enum
import numpy as np

from ..config import (
    MedicalImagingConfig,
    PathologyPriority,
    AnnotatorCredential
)

logger = logging.getLogger(__name__)

@dataclass
class DicomMetadata:
    """DICOM image metadata"""
    modality: str  # CT, CR (X-ray), MR, etc.
    body_part: str
    view_position: str  # PA, AP, LATERAL
    slice_count: Optional[int]
    contrast_agent: Optional[str]
    study_description: str
    image_quality_flags: List[str]

@dataclass
class ClinicalContext:
    """Clinical context for the imaging study"""
    age: int
    sex: str
    indication: str
    symptoms: List[str]
    relevant_history: List[str]
    prior_imaging_available: bool
    urgent: bool
    post_operative: bool
    icu_patient: bool
    cancer_history: bool

@dataclass
class RadiologistProfile:
    """Qualified radiologist profile"""
    radiologist_id: str
    credentials: AnnotatorCredential
    board_certification: Optional[str]
    years_experience: int
    subspecialties: List[str]

    # Performance metrics
    diagnostic_accuracy: Dict[str, float]
    cohen_kappa: float
    critical_finding_miss_rate: float
    average_read_time_minutes: Dict[str, float]

    # Regulatory compliance
    license_active: bool
    last_calibration_date: datetime
    hipaa_certified: bool
    fda_training_complete: bool

    # Availability
    current_workload: int
    max_daily_cases: int
    available_now: bool

    # Cost
    hourly_rate: float

class MedicalPersonFinder:
    """
    Finds qualified radiologists for medical image annotation.
    Ensures regulatory compliance and appropriate expertise matching.
    """

    def __init__(self):
        self.config = MedicalImagingConfig()
        self.on_call_radiologists = []
        self.emergency_escalation_active = False

    def assess_image_difficulty(self, image: Any, metadata: DicomMetadata,
                               clinical_context: ClinicalContext) -> Dict[str, Any]:
        """
        Assess medical image difficulty and requirements.
        Determines required expertise level and urgency.
        """
        difficulty_score = 0
        requires_board_certified = False
        subspecialty_needed = None
        priority = PathologyPriority.STANDARD

        # Image quality assessment
        quality_issues = self._assess_image_quality(image, metadata)
        if quality_issues["inadequate_inspiration"]:
            difficulty_score += 2
        if quality_issues["motion_artifact"]:
            difficulty_score += 2
        if quality_issues["poor_positioning"]:
            difficulty_score += 1
        if quality_issues["suboptimal_exposure"]:
            difficulty_score += 1

        # Patient complexity factors
        if clinical_context.post_operative:
            difficulty_score += 3
            subspecialty_needed = "postoperative_imaging"

        if clinical_context.icu_patient:
            difficulty_score += 2  # Lines and tubes obscure findings

        if clinical_context.cancer_history:
            difficulty_score += 2
            subspecialty_needed = "oncologic_imaging"

        # Age-based complexity
        if clinical_context.age < 18:
            difficulty_score += 2
            subspecialty_needed = "pediatric_radiology"
            requires_board_certified = True  # Pediatric requires special certification
        elif clinical_context.age > 80:
            difficulty_score += 1  # More comorbidities

        # AI preliminary scan for critical findings
        ai_prescreening = self._run_ai_prescreening(image, metadata)

        if ai_prescreening["detected_critical_finding"]:
            difficulty_score += 5
            requires_board_certified = True
            priority = PathologyPriority.CRITICAL
        elif ai_prescreening["detected_urgent_finding"]:
            difficulty_score += 3
            priority = PathologyPriority.URGENT

        # Modality complexity
        if metadata.modality == "CT":
            if metadata.slice_count and metadata.slice_count > 200:
                difficulty_score += 2
            if metadata.contrast_agent:
                difficulty_score += 1
        elif metadata.modality == "MR":
            difficulty_score += 3  # MRI generally more complex
            subspecialty_needed = "mri_interpretation"

        # Multiple findings increase complexity
        if len(ai_prescreening.get("findings", [])) > 3:
            difficulty_score += 1

        # Prior imaging comparison needed
        if not clinical_context.prior_imaging_available:
            difficulty_score += 1  # Harder without comparison

        # Determine minimum credential required
        min_credential = self._determine_minimum_credential(
            priority,
            requires_board_certified,
            difficulty_score
        )

        return {
            "difficulty_score": difficulty_score,
            "priority": priority,
            "min_credential": min_credential,
            "requires_board_certified": requires_board_certified,
            "subspecialty_needed": subspecialty_needed,
            "estimated_read_time": self._estimate_read_time(
                metadata.modality,
                difficulty_score,
                priority
            ),
            "ai_findings": ai_prescreening.get("findings", []),
            "quality_issues": quality_issues,
            "requires_consensus": priority == PathologyPriority.CRITICAL
        }

    def route_to_radiologist(self, image: Any, metadata: DicomMetadata,
                           clinical_context: ClinicalContext,
                           available_radiologists: List[RadiologistProfile]) -> Dict[str, Any]:
        """
        Route medical image to appropriate radiologist.
        Considers credentials, expertise, and regulatory requirements.
        """
        # Check HIPAA compliance first
        if not self.config.validate_hipaa_compliance(metadata.__dict__):
            return {
                "status": "blocked",
                "reason": "PHI_detected",
                "action": "quarantine_for_deidentification"
            }

        # Assess requirements
        assessment = self.assess_image_difficulty(image, metadata, clinical_context)

        # Filter qualified radiologists
        qualified = self._filter_qualified_radiologists(
            available_radiologists,
            assessment["min_credential"],
            assessment["subspecialty_needed"],
            assessment["priority"]
        )

        if not qualified:
            # No qualified radiologist available
            if assessment["priority"] == PathologyPriority.CRITICAL:
                return self._escalate_to_emergency_service(image, assessment)
            else:
                return {
                    "status": "queued",
                    "reason": "no_qualified_radiologist_available",
                    "retry_in_minutes": 30
                }

        # Select best radiologist
        selected_radiologist = self._select_best_radiologist(
            qualified,
            assessment,
            clinical_context
        )

        # Determine workflow
        workflow = self._determine_workflow(
            selected_radiologist,
            assessment,
            clinical_context
        )

        return {
            "status": "routed",
            "radiologist": selected_radiologist,
            "workflow": workflow,
            "priority": assessment["priority"],
            "estimated_turnaround_minutes": workflow["estimated_time"],
            "quality_checks": workflow["quality_checks"],
            "regulatory_requirements": workflow["regulatory_requirements"]
        }

    def _assess_image_quality(self, image: Any, metadata: DicomMetadata) -> Dict[str, bool]:
        """Assess technical quality of medical image"""
        quality_issues = {}

        if metadata.modality in ["CR", "DX"]:  # Chest X-ray
            # Check inspiration adequacy
            quality_issues["inadequate_inspiration"] = self._check_inspiration(image)

            # Check positioning
            quality_issues["poor_positioning"] = self._check_positioning(image)

            # Check exposure
            quality_issues["suboptimal_exposure"] = self._check_exposure(image)

            # Check for motion
            quality_issues["motion_artifact"] = self._check_motion(image)

        elif metadata.modality == "CT":
            # Check for artifacts
            quality_issues["beam_hardening"] = self._check_beam_hardening(image)
            quality_issues["motion_artifact"] = self._check_ct_motion(image)

        return quality_issues

    def _run_ai_prescreening(self, image: Any, metadata: DicomMetadata) -> Dict[str, Any]:
        """Run AI prescreening to detect potential findings"""
        # Placeholder for AI detection
        # In production, this would call actual AI model

        ai_results = {
            "detected_critical_finding": False,
            "detected_urgent_finding": False,
            "findings": [],
            "confidence_scores": {}
        }

        # Simulate AI detection based on image characteristics
        # This would be replaced with actual AI model inference

        return ai_results

    def _determine_minimum_credential(self, priority: PathologyPriority,
                                    requires_board_certified: bool,
                                    difficulty_score: int) -> AnnotatorCredential:
        """Determine minimum credential level required"""

        if requires_board_certified or priority == PathologyPriority.CRITICAL:
            return AnnotatorCredential.BOARD_CERTIFIED_RADIOLOGIST

        if priority == PathologyPriority.URGENT:
            if difficulty_score > 8:
                return AnnotatorCredential.BOARD_CERTIFIED_RADIOLOGIST
            else:
                return AnnotatorCredential.RADIOLOGY_RESIDENT_PGY4

        # Standard cases
        if difficulty_score > 10:
            return AnnotatorCredential.RADIOLOGY_FELLOW
        elif difficulty_score > 6:
            return AnnotatorCredential.RADIOLOGY_RESIDENT_PGY4
        else:
            return AnnotatorCredential.RADIOLOGY_RESIDENT_PGY3

    def _filter_qualified_radiologists(self, radiologists: List[RadiologistProfile],
                                      min_credential: AnnotatorCredential,
                                      subspecialty: Optional[str],
                                      priority: PathologyPriority) -> List[RadiologistProfile]:
        """Filter radiologists by qualifications"""
        qualified = []

        for radiologist in radiologists:
            # Check credential level
            if not self._credential_meets_minimum(radiologist.credentials, min_credential):
                continue

            # Check license and compliance
            if not radiologist.license_active:
                continue

            if not radiologist.hipaa_certified:
                continue

            if not radiologist.fda_training_complete:
                continue

            # Check calibration recency
            days_since_calibration = (datetime.now(timezone.utc) - radiologist.last_calibration_date).days
            if days_since_calibration > self.config.REGULATORY.calibration_frequency_days:
                logger.warning(f"Radiologist {radiologist.radiologist_id} overdue for calibration")
                continue

            # Check Cohen's kappa meets FDA requirement
            if radiologist.cohen_kappa < self.config.REGULATORY.inter_rater_reliability_minimum:
                continue

            # Check critical finding performance
            if priority == PathologyPriority.CRITICAL:
                if radiologist.critical_finding_miss_rate > 0.01:  # Max 1% miss rate
                    continue

            # Check subspecialty if required
            if subspecialty and subspecialty not in radiologist.subspecialties:
                # Allow general radiologists for non-critical cases
                if priority == PathologyPriority.CRITICAL:
                    continue

            # Check availability
            if not radiologist.available_now:
                continue

            if radiologist.current_workload >= radiologist.max_daily_cases:
                continue

            qualified.append(radiologist)

        return qualified

    def _credential_meets_minimum(self, credential: AnnotatorCredential,
                                 minimum: AnnotatorCredential) -> bool:
        """Check if credential meets minimum requirement"""
        credential_hierarchy = [
            AnnotatorCredential.RADIOLOGY_RESIDENT_PGY3,
            AnnotatorCredential.RADIOLOGY_RESIDENT_PGY4,
            AnnotatorCredential.RADIOLOGY_RESIDENT_PGY5,
            AnnotatorCredential.RADIOLOGY_FELLOW,
            AnnotatorCredential.BOARD_CERTIFIED_RADIOLOGIST
        ]

        try:
            credential_level = credential_hierarchy.index(credential)
            minimum_level = credential_hierarchy.index(minimum)
            return credential_level >= minimum_level
        except ValueError:
            return False

    def _select_best_radiologist(self, qualified: List[RadiologistProfile],
                                assessment: Dict[str, Any],
                                clinical_context: ClinicalContext) -> RadiologistProfile:
        """Select best radiologist from qualified pool"""

        # Score each radiologist
        scored_radiologists = []

        for radiologist in qualified:
            score = 0

            # Credential level bonus
            if radiologist.credentials == AnnotatorCredential.BOARD_CERTIFIED_RADIOLOGIST:
                score += 20
            elif radiologist.credentials == AnnotatorCredential.RADIOLOGY_FELLOW:
                score += 15

            # Experience bonus
            score += min(radiologist.years_experience, 20)

            # Subspecialty match bonus
            if assessment["subspecialty_needed"] in radiologist.subspecialties:
                score += 25

            # Performance metrics
            score += radiologist.cohen_kappa * 50  # Up to 50 points
            score += (1 - radiologist.critical_finding_miss_rate) * 30  # Up to 30 points

            # Diagnostic accuracy for relevant pathologies
            relevant_accuracy = self._get_relevant_accuracy(
                radiologist,
                assessment.get("ai_findings", [])
            )
            score += relevant_accuracy * 20

            # Workload penalty (prefer less loaded radiologists)
            workload_ratio = radiologist.current_workload / radiologist.max_daily_cases
            score -= workload_ratio * 10

            scored_radiologists.append((score, radiologist))

        # Sort by score and select best
        scored_radiologists.sort(key=lambda x: x[0], reverse=True)

        return scored_radiologists[0][1]

    def _get_relevant_accuracy(self, radiologist: RadiologistProfile,
                              ai_findings: List[Dict]) -> float:
        """Get radiologist's accuracy for relevant pathologies"""
        if not ai_findings:
            # Return general accuracy
            return np.mean(list(radiologist.diagnostic_accuracy.values())) if radiologist.diagnostic_accuracy else 0.90

        relevant_accuracies = []
        for finding in ai_findings:
            pathology = finding.get("pathology_type")
            if pathology in radiologist.diagnostic_accuracy:
                relevant_accuracies.append(radiologist.diagnostic_accuracy[pathology])
            else:
                # Default accuracy if specific pathology not tracked
                relevant_accuracies.append(0.85)

        return np.mean(relevant_accuracies) if relevant_accuracies else 0.85

    def _determine_workflow(self, radiologist: RadiologistProfile,
                          assessment: Dict[str, Any],
                          clinical_context: ClinicalContext) -> Dict[str, Any]:
        """Determine annotation workflow based on case"""

        workflow = {
            "mode": "standard",
            "ai_assistance": {},
            "quality_checks": [],
            "regulatory_requirements": [],
            "estimated_time": 0
        }

        # Determine annotation mode
        if assessment["priority"] == PathologyPriority.CRITICAL:
            workflow["mode"] = "stat_critical"
            workflow["quality_checks"].append("immediate_peer_review")
            workflow["regulatory_requirements"].append("immediate_notification")
            workflow["estimated_time"] = 15

        elif assessment["priority"] == PathologyPriority.URGENT:
            workflow["mode"] = "urgent"
            workflow["quality_checks"].append("attending_review_30_percent")
            workflow["regulatory_requirements"].append("report_within_60_minutes")
            workflow["estimated_time"] = 10

        else:
            workflow["mode"] = "routine"
            workflow["quality_checks"].append("random_qa_10_percent")
            workflow["estimated_time"] = 8

        # AI assistance configuration
        if assessment.get("ai_findings"):
            workflow["ai_assistance"] = {
                "show_ai_suggestions": True,
                "ai_confidence_threshold": 0.70,
                "highlight_critical_findings": True,
                "satisfaction_of_search_check": True
            }

        # Add consensus requirement for critical cases
        if assessment.get("requires_consensus"):
            workflow["quality_checks"].append("multi_radiologist_consensus")
            workflow["estimated_time"] += 10

        # Prior comparison required
        if clinical_context.prior_imaging_available:
            workflow["quality_checks"].append("prior_comparison_required")
            workflow["estimated_time"] += 5

        # Regulatory requirements
        workflow["regulatory_requirements"].extend([
            "maintain_audit_trail",
            "document_time_spent",
            "record_systematic_review",
            "structured_reporting"
        ])

        # Adjust time for complexity
        if assessment["difficulty_score"] > 10:
            workflow["estimated_time"] *= 1.5
        elif assessment["difficulty_score"] > 8:
            workflow["estimated_time"] *= 1.2

        return workflow

    def _escalate_to_emergency_service(self, image: Any,
                                      assessment: Dict[str, Any]) -> Dict[str, Any]:
        """Escalate critical case to emergency radiology service"""
        logger.critical(f"Escalating critical case to emergency service")

        # Page on-call radiologist
        on_call = self._page_on_call_radiologist()

        if on_call:
            return {
                "status": "escalated",
                "radiologist": on_call,
                "workflow": {
                    "mode": "emergency_stat",
                    "estimated_time": 15,
                    "notification": "pager_activated"
                },
                "priority": PathologyPriority.CRITICAL
            }
        else:
            # Activate emergency protocol
            self._activate_emergency_protocol()

            return {
                "status": "emergency_protocol",
                "action": "notifying_department_chief",
                "priority": PathologyPriority.CRITICAL
            }

    def _page_on_call_radiologist(self) -> Optional[RadiologistProfile]:
        """Page on-call radiologist for emergency"""
        # Implementation would integrate with hospital paging system
        if self.on_call_radiologists:
            return self.on_call_radiologists[0]
        return None

    def _activate_emergency_protocol(self):
        """Activate emergency protocol for critical findings"""
        self.emergency_escalation_active = True
        logger.critical("Emergency protocol activated - no radiologist available for critical finding")
        # Would trigger hospital emergency response

    # Placeholder quality check methods
    def _check_inspiration(self, image: Any) -> bool:
        """Check if inspiration is adequate"""
        # Count posterior ribs visible above diaphragm
        # Should be 9-10 for adequate inspiration
        return False  # Placeholder

    def _check_positioning(self, image: Any) -> bool:
        """Check if patient positioning is correct"""
        # Check medial clavicle symmetry
        return False  # Placeholder

    def _check_exposure(self, image: Any) -> bool:
        """Check if exposure is adequate"""
        # Check if spine visible through heart
        return False  # Placeholder

    def _check_motion(self, image: Any) -> bool:
        """Check for motion artifact"""
        # Check sharpness of vascular markings
        return False  # Placeholder

    def _check_beam_hardening(self, image: Any) -> bool:
        """Check for beam hardening artifact in CT"""
        return False  # Placeholder

    def _check_ct_motion(self, image: Any) -> bool:
        """Check for motion artifact in CT"""
        return False  # Placeholder

    def _estimate_read_time(self, modality: str, difficulty: int,
                          priority: PathologyPriority) -> int:
        """Estimate time needed to read study"""
        base_times = {
            "CR": 5,  # Chest X-ray
            "DX": 5,  # Digital radiography
            "CT": 15,  # CT scan
            "MR": 20,  # MRI
            "US": 10   # Ultrasound
        }

        base_time = base_times.get(modality, 10)

        # Adjust for difficulty
        if difficulty > 10:
            base_time *= 1.5
        elif difficulty > 6:
            base_time *= 1.2

        # Adjust for priority
        if priority == PathologyPriority.CRITICAL:
            base_time *= 1.3  # More careful review

        return int(base_time)