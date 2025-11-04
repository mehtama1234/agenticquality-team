"""
Medical Work Quality Checker - Example of Automatic Crystal Clear Naming
=======================================================================

This example shows how use-case implementors can inherit from the
crystal clear base classes and automatically get everyday language naming.

YOU ONLY NEED TO IMPLEMENT ONE METHOD!
Everything else (stats, validation, naming) is automatic!
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..', 'system-infrastructure'))

from crystal_clear_base_classes import WorkQualityChecker, OneThingWeChecked, WhatWeFoundOut, HowGoodIsTheWork
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)


class MedicalWorkQualityChecker(WorkQualityChecker):
    """
    Medical work quality checker that automatically inherits crystal clear naming.

    Notice how I ONLY need to implement one method - everything else is automatic!
    """

    def __init__(self):
        # The base class handles all the everyday language setup
        # Medical work requires 95% minimum to pass
        super().__init__("medical_work_quality_checker", "Medical Work Quality Checker", minimum_score_to_pass=0.95)

        # I can add my own medical-specific stats if I want
        self.medical_stats = {
            "medical_work_checked": 0,
            "hipaa_violations_found": 0,
            "accuracy_failures": 0,
            "successful_medical_checks": 0
        }

    def check_how_good_domain_work_is(self, work_result: Dict[str, Any], what_client_wants: Dict[str, Any]) -> List[OneThingWeChecked]:
        """
        🎯 THE ONLY METHOD I NEED TO IMPLEMENT!

        All the everyday language naming, stats tracking, validation, etc.
        is handled automatically by the base class!
        """
        logger.info("Checking medical work with strict standards")

        things_we_checked = []
        medical_requirements = what_client_wants.get("medical_requirements", {})

        # Update my medical-specific stats
        self.medical_stats["medical_work_checked"] += 1

        # 1. Check Medical Accuracy (CRITICAL for medical work)
        accuracy_check = self._check_medical_accuracy(work_result, medical_requirements)
        things_we_checked.append(accuracy_check)

        # 2. Check HIPAA Compliance (MANDATORY for medical work)
        hipaa_check = self._check_hipaa_compliance(work_result, medical_requirements)
        things_we_checked.append(hipaa_check)

        # 3. Check Clinical Evidence (Important for medical decisions)
        evidence_check = self._check_clinical_evidence(work_result, medical_requirements)
        things_we_checked.append(evidence_check)

        # 4. Check if Medical Professional Reviewed (If required)
        if medical_requirements.get("needs_doctor_review", False):
            doctor_check = self._check_doctor_review(work_result, medical_requirements)
            things_we_checked.append(doctor_check)

        # Update success/failure stats
        all_passed = all(check.did_it_pass for check in things_we_checked)
        if all_passed:
            self.medical_stats["successful_medical_checks"] += 1

        return things_we_checked

    def _check_medical_accuracy(self, work_result: Dict[str, Any], medical_requirements: Dict[str, Any]) -> OneThingWeChecked:
        """Check medical accuracy with strict 99% threshold for diagnoses"""
        required_accuracy = medical_requirements.get("how_accurate_it_needs_to_be", 0.99)
        result_type = work_result.get("metadata", {}).get("result_type", "general")

        # Get accuracy from medical validation
        medical_content = work_result.get("content", {})
        accuracy_data = medical_content.get("accuracy_validation", {})

        if not accuracy_data:
            accuracy_score = 0.0
            details = "No medical accuracy validation performed - CRITICAL FAILURE"
            passed = False
            self.medical_stats["accuracy_failures"] += 1
        else:
            accuracy_score = accuracy_data.get("accuracy_score", 0.0)
            validation_method = accuracy_data.get("validation_method", "unknown")

            # Medical work has stricter thresholds
            if result_type in ["diagnosis", "treatment_recommendation"]:
                threshold = 0.99  # 99% for diagnoses
            elif result_type in ["medical_analysis", "clinical_assessment"]:
                threshold = 0.95  # 95% for analysis
            else:
                threshold = required_accuracy

            passed = accuracy_score >= threshold
            details = f"Medical accuracy: {accuracy_score:.1%} (required: {threshold:.1%}, method: {validation_method})"

            if not passed:
                self.medical_stats["accuracy_failures"] += 1

        return OneThingWeChecked(
            what_we_checked="medical_accuracy",
            how_good_it_was=accuracy_score,
            how_important_this_is=0.4,  # Highest importance for medical accuracy
            details=details,
            did_it_pass=passed
        )

    def _check_hipaa_compliance(self, work_result: Dict[str, Any], medical_requirements: Dict[str, Any]) -> OneThingWeChecked:
        """Check HIPAA compliance - MANDATORY for all medical work"""
        required_level = medical_requirements.get("privacy_level_required", "hipaa_compliant")

        # Check HIPAA compliance indicators
        metadata = work_result.get("metadata", {})
        hipaa_data = metadata.get("hipaa_compliance", {})

        if not hipaa_data:
            compliance_score = 0.0
            details = "No HIPAA compliance check performed - VIOLATION"
            passed = False
            self.medical_stats["hipaa_violations_found"] += 1
        else:
            # Check specific HIPAA requirements
            phi_properly_handled = hipaa_data.get("phi_properly_handled", False)
            audit_trail_complete = hipaa_data.get("audit_trail_complete", False)
            access_logged = hipaa_data.get("access_properly_logged", False)
            encryption_used = hipaa_data.get("data_encrypted", False)

            # Calculate compliance score
            compliance_checks = [phi_properly_handled, audit_trail_complete, access_logged, encryption_used]
            compliance_score = sum(compliance_checks) / len(compliance_checks)

            passed = compliance_score >= 0.95  # 95% of HIPAA checks must pass
            details = f"HIPAA compliance: {compliance_score:.1%} (PHI handled: {phi_properly_handled}, audit: {audit_trail_complete}, logging: {access_logged}, encrypted: {encryption_used})"

            if not passed:
                self.medical_stats["hipaa_violations_found"] += 1

        return OneThingWeChecked(
            what_we_checked="hipaa_compliance",
            how_good_it_was=compliance_score,
            how_important_this_is=0.3,  # High importance - HIPAA is mandatory
            details=details,
            did_it_pass=passed
        )

    def _check_clinical_evidence(self, work_result: Dict[str, Any], medical_requirements: Dict[str, Any]) -> OneThingWeChecked:
        """Check clinical evidence backing the medical conclusions"""
        evidence_required = medical_requirements.get("clinical_evidence_required", True)

        if not evidence_required:
            return OneThingWeChecked(
                what_we_checked="clinical_evidence",
                how_good_it_was=1.0,
                how_important_this_is=0.1,
                details="Clinical evidence not required for this medical work",
                did_it_pass=True
            )

        # Check for clinical evidence
        content = work_result.get("content", {})
        evidence_data = content.get("clinical_evidence", {})

        if not evidence_data:
            evidence_score = 0.0
            details = "No clinical evidence provided for medical conclusions"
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

    def _check_doctor_review(self, work_result: Dict[str, Any], medical_requirements: Dict[str, Any]) -> OneThingWeChecked:
        """Check if qualified medical professional reviewed the work"""
        metadata = work_result.get("metadata", {})
        review_data = metadata.get("professional_review", {})

        if not review_data:
            return OneThingWeChecked(
                what_we_checked="doctor_review",
                how_good_it_was=0.0,
                how_important_this_is=0.2,
                details="No medical professional review performed",
                did_it_pass=False
            )

        reviewed_by = review_data.get("reviewed_by", [])
        reviewer_credentials = review_data.get("reviewer_credentials", [])
        review_approved = review_data.get("approved", False)
        reviewer_confidence = review_data.get("reviewer_confidence", 0.0)

        # Calculate review score
        reviewer_score = 1.0 if len(reviewed_by) >= 1 else 0.0  # At least 1 reviewer
        credential_score = 1.0 if len(reviewer_credentials) >= 1 else 0.0  # Proper credentials
        approval_score = 1.0 if review_approved else 0.0
        confidence_score = reviewer_confidence

        review_score = (reviewer_score * 0.2 + credential_score * 0.2 +
                       approval_score * 0.4 + confidence_score * 0.2)

        passed = review_score >= 0.8 and review_approved
        details = f"Doctor review: {review_score:.1%} (reviewers: {len(reviewed_by)}, approved: {review_approved}, confidence: {reviewer_confidence:.1%})"

        return OneThingWeChecked(
            what_we_checked="doctor_review",
            how_good_it_was=review_score,
            how_important_this_is=0.2,
            details=details,
            did_it_pass=passed
        )

    def get_medical_stats(self) -> Dict[str, Any]:
        """Get both generic and medical-specific stats"""
        # The base class provides generic stats automatically
        generic_stats = self.get_our_checking_stats()

        # I can add my own medical-specific stats
        return {**generic_stats, **self.medical_stats}


# ===== DEMONSTRATION =====

if __name__ == "__main__":
    print("🏥 Medical Work Quality Checker - Automatic Crystal Clear Naming Example")
    print("=" * 80)
    print()

    # Create a medical work quality checker
    medical_checker = MedicalWorkQualityChecker()

    print(f"✅ Created: {medical_checker.name}")
    print(f"   ID: {medical_checker.checker_id}")
    print(f"   Minimum score to pass: {medical_checker.minimum_score_to_pass:.1%}")
    print()

    # Notice how ALL the method names are in everyday language automatically!
    print("🌟 Notice the everyday language method names (automatic from inheritance):")
    print(f"   • {medical_checker.check_how_good_work_is.__name__}() - main method clients call")
    print(f"   • {medical_checker.check_if_inputs_make_sense.__name__}() - validation")
    print(f"   • {medical_checker.check_basic_things_about_work.__name__}() - basic checks")
    print(f"   • {medical_checker.check_how_good_domain_work_is.__name__}() - MY implementation")
    print(f"   • {medical_checker.get_our_checking_stats.__name__}() - stats")
    print()

    # Create some mock medical work results
    medical_work_result = {
        "result_id": "medical_analysis_001",
        "content": {
            "diagnosis": "Patient shows signs of hypertension",
            "confidence": 0.94,
            "recommendations": ["Monitor blood pressure", "Lifestyle changes"],
            "accuracy_validation": {
                "accuracy_score": 0.96,
                "validation_method": "peer_review_validation"
            },
            "clinical_evidence": {
                "sources": ["American Heart Association Guidelines", "Recent Clinical Study", "Medical Textbook"],
                "peer_reviewed_count": 2,
                "clinical_trial_count": 1,
                "evidence_level": "high"
            }
        },
        "metadata": {
            "result_type": "medical_analysis",
            "processing_time_seconds": 300,
            "hipaa_compliance": {
                "phi_properly_handled": True,
                "audit_trail_complete": True,
                "access_properly_logged": True,
                "data_encrypted": True
            },
            "professional_review": {
                "reviewed_by": ["Dr. Sarah Johnson"],
                "reviewer_credentials": ["MD", "Board Certified Internal Medicine"],
                "approved": True,
                "reviewer_confidence": 0.95
            }
        },
        "timestamp": "2024-01-15T10:30:00Z"
    }

    # What the client wants for medical work
    what_client_wants = {
        "medical_requirements": {
            "how_accurate_it_needs_to_be": 0.95,
            "privacy_level_required": "hipaa_compliant",
            "clinical_evidence_required": True,
            "needs_doctor_review": True
        }
    }

    print("📋 Medical Work Result:")
    print(f"   • Diagnosis: {medical_work_result['content']['diagnosis']}")
    print(f"   • Confidence: {medical_work_result['content']['confidence']:.1%}")
    print(f"   • Has clinical evidence: Yes")
    print(f"   • HIPAA compliant: Yes")
    print(f"   • Doctor reviewed: Yes")
    print()

    print("📋 Client Requirements:")
    reqs = what_client_wants["medical_requirements"]
    print(f"   • Accuracy needed: {reqs['how_accurate_it_needs_to_be']:.1%}")
    print(f"   • Privacy level: {reqs['privacy_level_required']}")
    print(f"   • Clinical evidence required: {reqs['clinical_evidence_required']}")
    print(f"   • Needs doctor review: {reqs['needs_doctor_review']}")
    print()

    # Use the medical quality checker - notice the everyday language method name!
    print("🔍 Checking how good the medical work is...")
    result = medical_checker.check_how_good_work_is(medical_work_result, what_client_wants)

    print("📊 Results:")
    print(f"   🎯 Overall score: {result.overall_score:.1%}")
    print(f"   ⭐ How good overall: {result.how_good_overall}")
    print(f"   ✅ Is work good enough: {'YES' if result.is_work_good_enough else 'NO'}")
    print(f"   💬 What we think: {result.what_we_think}")
    print()

    if result.individual_things_we_checked:
        print("   📋 Individual checks:")
        for check in result.individual_things_we_checked:
            status = "✅ PASSED" if check.did_it_pass else "❌ FAILED"
            print(f"      • {check.what_we_checked}: {check.how_good_it_was:.1%} {status}")
            print(f"        {check.details}")
    print()

    if result.how_to_make_it_better:
        print("   💡 How to make it better:")
        for suggestion in result.how_to_make_it_better:
            print(f"      • {suggestion}")
        print()

    # Show automatic stats tracking
    stats = medical_checker.get_medical_stats()
    print("📈 Automatic Stats (inherited from base class):")
    print(f"   • Times we checked work: {stats['how_many_times_we_checked_work']}")
    print(f"   • Work that was good enough: {stats['how_many_times_work_was_good_enough']}")
    print(f"   • Medical work checked: {stats['medical_work_checked']}")
    print(f"   • HIPAA violations found: {stats['hipaa_violations_found']}")
    print(f"   • Accuracy failures: {stats['accuracy_failures']}")
    print(f"   • Successful medical checks: {stats['successful_medical_checks']}")
    print()

    print("🎉 SUCCESS!")
    print("=" * 80)
    print("✅ The MedicalWorkQualityChecker automatically inherited ALL the everyday language naming!")
    print("✅ I only had to implement ONE method: check_how_good_domain_work_is()")
    print("✅ Everything else (validation, stats, method names) came automatically!")
    print("✅ This is how ALL use-case implementors should inherit from the base classes!")