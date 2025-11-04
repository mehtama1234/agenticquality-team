"""
Medical Work Quality Checker - How Good Is Medical Work
=====================================================

Inherits from crystal clear WorkQualityChecker base class.
Automatically gets everyday language naming - only implements domain-specific logic!
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..', '..', 'system-infrastructure'))

from crystal_clear_base_classes import WorkQualityChecker, OneThingWeChecked, HowGoodIsTheWork, WhatWeFoundOut
from typing import Dict, List, Any
import logging

logger = logging.getLogger(__name__)


class MedicalComplianceError(Exception):
    """Raised when medical compliance requirements are not met"""
    pass


class MedicalWorkQualityChecker(WorkQualityChecker):
    """
    Medical work quality checker that automatically inherits crystal clear naming.

    Extends WorkQualityChecker with strict medical requirements:
    - HIPAA compliance validation
    - Medical accuracy standards (99%+ for diagnoses)
    - Clinical evidence requirements
    - FDA regulatory compliance
    - Medical professional validation

    Only implements check_how_good_domain_work_is() - everything else is automatic!
    """

    def __init__(self):
        # The base class handles all the everyday language setup
        # Medical work requires 95% minimum passing score
        super().__init__("medical_work_quality_checker", "Medical Work Quality Checker", minimum_score_to_pass=0.95)

        # Add medical-specific stats
        self.medical_stats = {
            "medical_work_checked": 0,
            "hipaa_violations": 0,
            "clinical_accuracy_failures": 0,
            "regulatory_compliance_failures": 0,
            "successful_medical_checks": 0
        }

    def check_if_inputs_make_sense(self, work_result: Dict[str, Any], what_client_wants: Dict[str, Any]) -> bool:
        """Medical-specific input validation with strict compliance checks"""
        if not super().check_if_inputs_make_sense(work_result, what_client_wants):
            return False

        # Medical-specific validation - these fields are MANDATORY
        medical_requirements = [
            "medical_accuracy_threshold",    # minimum accuracy for medical content
            "clinical_evidence_required",    # whether clinical evidence is required
            "hipaa_compliance_level",        # HIPAA compliance level required
            "regulatory_approval_needed",    # FDA or other regulatory approval needed
            "medical_professional_review"    # requires medical professional validation
        ]

        medical_reqs = what_client_wants.get("medical_requirements", {})
        missing_reqs = [req for req in medical_requirements if req not in medical_reqs]

        if missing_reqs:
            logger.error(f"Missing medical requirements: {missing_reqs}")
            return False

        return True

    def check_how_good_domain_work_is(self, work_result: Dict[str, Any], what_client_wants: Dict[str, Any]) -> List[OneThingWeChecked]:
        """
        🎯 THE ONLY METHOD I NEED TO IMPLEMENT!

        Medical-specific work quality checking with strict standards:
        1. Medical accuracy validation (99%+ for diagnoses)
        2. HIPAA compliance check
        3. Clinical evidence validation
        4. Regulatory compliance check
        5. Medical professional review validation
        """
        logger.info("Checking medical work with strict standards")

        things_we_checked = []
        medical_requirements = what_client_wants.get("medical_requirements", {})

        # Update medical-specific stats
        self.medical_stats["medical_work_checked"] += 1

        # 1. Medical Accuracy Check (CRITICAL)
        accuracy_check = self._check_medical_accuracy(work_result, medical_requirements)
        things_we_checked.append(accuracy_check)

        # 2. HIPAA Compliance Check (MANDATORY)
        hipaa_check = self._check_hipaa_compliance(work_result, medical_requirements)
        things_we_checked.append(hipaa_check)

        # 3. Clinical Evidence Validation
        evidence_check = self._check_clinical_evidence(work_result, medical_requirements)
        things_we_checked.append(evidence_check)

        # 4. Regulatory Compliance Check
        regulatory_check = self._check_regulatory_compliance(work_result, medical_requirements)
        things_we_checked.append(regulatory_check)

        # 5. Medical Professional Review
        if medical_requirements.get("medical_professional_review", False):
            professional_check = self._check_professional_review(work_result, medical_requirements)
            things_we_checked.append(professional_check)

        # Update success/failure stats
        all_passed = all(check.did_it_pass for check in things_we_checked)
        if all_passed:
            self.medical_stats["successful_medical_checks"] += 1

        return things_we_checked

    def _check_medical_accuracy(self, work_result: Dict[str, Any], medical_requirements: Dict[str, Any]) -> OneThingWeChecked:
        """Check medical accuracy with strict thresholds"""
        required_accuracy = medical_requirements.get("medical_accuracy_threshold", 0.99)
        result_type = work_result.get("metadata", {}).get("result_type", "general")

        # Get accuracy from validation against medical standards
        medical_content = work_result.get("content", {})
        accuracy_data = medical_content.get("accuracy_validation", {})

        if not accuracy_data:
            # No accuracy validation performed
            accuracy_score = 0.0
            details = "No medical accuracy validation performed - CRITICAL FAILURE"
            passed = False
            self.medical_stats["clinical_accuracy_failures"] += 1
        else:
            accuracy_score = accuracy_data.get("accuracy_score", 0.0)
            validation_method = accuracy_data.get("validation_method", "unknown")

            # Apply stricter thresholds based on result type
            if result_type in ["diagnosis", "treatment_recommendation"]:
                # Diagnostic results require 99%+ accuracy
                threshold = 0.99
            elif result_type in ["medical_analysis", "clinical_assessment"]:
                # Clinical analysis requires 95%+ accuracy
                threshold = 0.95
            else:
                # General medical content requires configured threshold
                threshold = required_accuracy

            passed = accuracy_score >= threshold
            details = f"Medical accuracy: {accuracy_score:.1%} (threshold: {threshold:.1%}, method: {validation_method})"

            if not passed:
                self.medical_stats["clinical_accuracy_failures"] += 1

        return OneThingWeChecked(
            what_we_checked="medical_accuracy",
            how_good_it_was=accuracy_score,
            how_important_this_is=0.4,  # Highest weight for medical accuracy
            details=details,
            did_it_pass=passed
        )

    def _check_hipaa_compliance(self, work_result: Dict[str, Any], medical_requirements: Dict[str, Any]) -> OneThingWeChecked:
        """Check HIPAA compliance - MANDATORY for medical content"""
        required_level = medical_requirements.get("hipaa_compliance_level", "strict")

        # Check HIPAA compliance indicators
        metadata = work_result.get("metadata", {})
        hipaa_data = metadata.get("hipaa_compliance", {})

        if not hipaa_data:
            # No HIPAA compliance check performed - FAILURE
            compliance_score = 0.0
            details = "No HIPAA compliance validation performed - VIOLATION"
            passed = False
            self.medical_stats["hipaa_violations"] += 1
        else:
            # Check compliance indicators
            phi_detected = hipaa_data.get("phi_detected", True)  # Default to detected for safety
            phi_removed = hipaa_data.get("phi_properly_handled", False)
            audit_trail = hipaa_data.get("audit_trail_complete", False)
            access_logged = hipaa_data.get("access_properly_logged", False)
            data_encrypted = hipaa_data.get("data_encrypted", False)

            # Calculate compliance score
            compliance_checks = [
                not phi_detected or phi_removed,  # PHI either not present or properly handled
                audit_trail,                       # Complete audit trail
                access_logged,                     # Proper access logging
                data_encrypted                     # Data encryption
            ]

            compliance_score = sum(compliance_checks) / len(compliance_checks)
            passed = compliance_score >= 0.95  # 95% of HIPAA checks must pass

            details = f"HIPAA compliance: {compliance_score:.1%} (PHI handled: {phi_removed}, audit: {audit_trail}, logging: {access_logged}, encrypted: {data_encrypted})"

            if not passed:
                self.medical_stats["hipaa_violations"] += 1

        return OneThingWeChecked(
            what_we_checked="hipaa_compliance",
            how_good_it_was=compliance_score,
            how_important_this_is=0.3,  # High weight - HIPAA is mandatory
            details=details,
            did_it_pass=passed
        )

    def _check_clinical_evidence(self, work_result: Dict[str, Any], medical_requirements: Dict[str, Any]) -> OneThingWeChecked:
        """Check clinical evidence backing the medical content"""
        evidence_required = medical_requirements.get("clinical_evidence_required", True)

        if not evidence_required:
            return OneThingWeChecked(
                what_we_checked="clinical_evidence",
                how_good_it_was=1.0,
                how_important_this_is=0.1,
                details="Clinical evidence not required for this content",
                did_it_pass=True
            )

        # Check for clinical evidence
        content = work_result.get("content", {})
        evidence_data = content.get("clinical_evidence", {})

        if not evidence_data:
            evidence_score = 0.0
            details = "No clinical evidence provided"
            passed = False
        else:
            # Evaluate evidence quality
            evidence_sources = evidence_data.get("sources", [])
            peer_reviewed = evidence_data.get("peer_reviewed_count", 0)
            clinical_trials = evidence_data.get("clinical_trial_count", 0)
            evidence_level = evidence_data.get("evidence_level", "low")

            # Calculate evidence score
            source_score = min(len(evidence_sources) / 3, 1.0)  # Up to 3 sources
            peer_review_score = min(peer_reviewed / 2, 1.0)     # Up to 2 peer-reviewed
            trial_score = min(clinical_trials / 1, 1.0)         # At least 1 clinical trial

            level_scores = {"high": 1.0, "medium": 0.8, "low": 0.4}
            level_score = level_scores.get(evidence_level, 0.4)

            evidence_score = (source_score * 0.3 + peer_review_score * 0.3 +
                            trial_score * 0.2 + level_score * 0.2)

            passed = evidence_score >= 0.8  # High standard for clinical evidence
            details = f"Clinical evidence: {evidence_score:.1%} (sources: {len(evidence_sources)}, peer-reviewed: {peer_reviewed}, trials: {clinical_trials}, level: {evidence_level})"

        return OneThingWeChecked(
            what_we_checked="clinical_evidence",
            how_good_it_was=evidence_score,
            how_important_this_is=0.2,
            details=details,
            did_it_pass=passed
        )

    def _check_regulatory_compliance(self, work_result: Dict[str, Any], medical_requirements: Dict[str, Any]) -> OneThingWeChecked:
        """Check regulatory compliance (FDA, etc.)"""
        approval_needed = medical_requirements.get("regulatory_approval_needed", False)

        if not approval_needed:
            return OneThingWeChecked(
                what_we_checked="regulatory_compliance",
                how_good_it_was=1.0,
                how_important_this_is=0.05,
                details="Regulatory approval not required",
                did_it_pass=True
            )

        # Check regulatory compliance
        metadata = work_result.get("metadata", {})
        regulatory_data = metadata.get("regulatory_compliance", {})

        if not regulatory_data:
            compliance_score = 0.0
            details = "No regulatory compliance validation performed"
            passed = False
            self.medical_stats["regulatory_compliance_failures"] += 1
        else:
            fda_compliant = regulatory_data.get("fda_compliant", False)
            other_approvals = regulatory_data.get("other_regulatory_approvals", [])
            compliance_verified = regulatory_data.get("compliance_verified", False)

            compliance_score = (
                (1.0 if fda_compliant else 0.0) * 0.6 +
                min(len(other_approvals) / 2, 1.0) * 0.2 +
                (1.0 if compliance_verified else 0.0) * 0.2
            )

            passed = compliance_score >= 0.9
            details = f"Regulatory compliance: {compliance_score:.1%} (FDA: {fda_compliant}, other: {len(other_approvals)}, verified: {compliance_verified})"

            if not passed:
                self.medical_stats["regulatory_compliance_failures"] += 1

        return OneThingWeChecked(
            what_we_checked="regulatory_compliance",
            how_good_it_was=compliance_score,
            how_important_this_is=0.1,
            details=details,
            did_it_pass=passed
        )

    def _check_professional_review(self, work_result: Dict[str, Any], medical_requirements: Dict[str, Any]) -> OneThingWeChecked:
        """Check medical professional review requirement"""
        metadata = work_result.get("metadata", {})
        review_data = metadata.get("professional_review", {})

        if not review_data:
            return OneThingWeChecked(
                what_we_checked="professional_review",
                how_good_it_was=0.0,
                how_important_this_is=0.15,
                details="No medical professional review performed",
                did_it_pass=False
            )

        reviewed_by = review_data.get("reviewed_by", [])
        reviewer_credentials = review_data.get("reviewer_credentials", [])
        review_approved = review_data.get("approved", False)
        review_confidence = review_data.get("reviewer_confidence", 0.0)

        # Calculate review score
        reviewer_score = min(len(reviewed_by), 1.0)  # At least 1 reviewer
        credential_score = min(len(reviewer_credentials), 1.0)  # Proper credentials
        approval_score = 1.0 if review_approved else 0.0
        confidence_score = review_confidence

        review_score = (reviewer_score * 0.2 + credential_score * 0.2 +
                       approval_score * 0.4 + confidence_score * 0.2)

        passed = review_score >= 0.8 and review_approved
        details = f"Professional review: {review_score:.1%} (reviewers: {len(reviewed_by)}, approved: {review_approved}, confidence: {review_confidence:.1%})"

        return OneThingWeChecked(
            what_we_checked="professional_review",
            how_good_it_was=review_score,
            how_important_this_is=0.15,
            details=details,
            did_it_pass=passed
        )

    def suggest_how_to_make_work_better(self, things_we_checked: List[OneThingWeChecked], how_good_overall: HowGoodIsTheWork) -> List[str]:
        """Generate medical-specific improvement recommendations"""
        suggestions = super().suggest_how_to_make_work_better(things_we_checked, how_good_overall)

        # Medical-specific recommendations
        failed_checks = [check for check in things_we_checked if not check.did_it_pass]

        for check in failed_checks:
            if check.what_we_checked == "medical_accuracy":
                suggestions.append("CRITICAL: Improve medical accuracy validation - consider additional expert review")
            elif check.what_we_checked == "hipaa_compliance":
                suggestions.append("MANDATORY: Address HIPAA compliance violations immediately")
            elif check.what_we_checked == "clinical_evidence":
                suggestions.append("Strengthen clinical evidence with peer-reviewed sources and clinical trials")
            elif check.what_we_checked == "regulatory_compliance":
                suggestions.append("Ensure proper regulatory approval and compliance verification")
            elif check.what_we_checked == "professional_review":
                suggestions.append("Require review by qualified medical professionals")

        # Overall medical recommendations
        if how_good_overall in [HowGoodIsTheWork.NOT_SO_GOOD, HowGoodIsTheWork.TERRIBLE]:
            suggestions.append("URGENT: Medical content does not meet safety standards - immediate review required")
            suggestions.append("Consider routing to higher-tier medical specialists")

        return suggestions

    def get_medical_stats(self) -> Dict[str, Any]:
        """Get both generic and medical-specific statistics"""
        # The base class provides generic stats automatically
        generic_stats = self.get_our_checking_stats()

        # Add medical-specific stats
        return {**generic_stats, **self.medical_stats}


# For backward compatibility - redirect old imports
MedicalQualityChecker = MedicalWorkQualityChecker  # Old name → New name