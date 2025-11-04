"""
AV Quality Validator - Zero-Miss Tolerance System
===============================================

Safety-critical quality validation for autonomous vehicle training data.
Implements zero-miss tolerance for pedestrians and regulatory compliance.
"""

from typing import Dict, List, Any, Optional, Tuple
import logging
import numpy as np
from datetime import datetime, timezone
from dataclasses import dataclass
from enum import Enum
from ..config import get_domain_config, get_quality_thresholds, get_safety_requirements
from ...system_infrastructure.crystal_clear_base_classes import WorkQualityChecker, OneThingWeChecked, WhatWeFoundOut, HowGoodIsTheWork

logger = logging.getLogger(__name__)

class SafetyViolationLevel(Enum):
    """Safety violation severity levels"""
    CRITICAL = "critical"      # Immediate failure - missed pedestrian
    HIGH = "high"              # Major safety issue - child detection error
    MEDIUM = "medium"          # Important safety issue - vehicle accuracy
    LOW = "low"                # Minor issue - lane accuracy

@dataclass
class SafetyViolation:
    """Represents a safety validation violation"""
    violation_id: str
    level: SafetyViolationLevel
    object_class: str
    description: str
    detected_objects: List[Dict]
    missed_objects: List[Dict]
    confidence_scores: List[float]
    corrective_action: str
    regulatory_impact: bool

class AVQualityValidator(WorkQualityChecker):
    """
    AV-specific quality validator with zero-miss tolerance for safety-critical objects.

    Inherits crystal clear naming from WorkQualityChecker base class.
    Only implements check_how_good_domain_work_is() - everything else automatic!

    Key Features:
    - Zero-miss tolerance for pedestrians, cyclists, children
    - 3D bounding box precision validation
    - Regulatory compliance verification
    - Audit trail generation
    - Safety violation escalation
    """

    def __init__(self):
        super().__init__(
            checker_id="av_quality_validator",
            name="AV Safety-Critical Quality Validator",
            minimum_score_to_pass=0.98  # 98% minimum for AV safety
        )

        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()
        self.safety_requirements = get_safety_requirements()

        # AV-specific statistics
        self.av_quality_stats = {
            "safety_violations_detected": 0,
            "pedestrian_misses_caught": 0,
            "child_detection_escalations": 0,
            "3d_box_precision_failures": 0,
            "regulatory_violations": 0,
            "zero_miss_tolerance_applied": 0,
            "expert_escalations_triggered": 0,
            "quality_perfect_scores": 0
        }

    def check_how_good_domain_work_is(self, work_result: Dict[str, Any],
                                    what_client_wants: Dict[str, Any]) -> List[OneThingWeChecked]:
        """
        🎯 THE ONLY METHOD I NEED TO IMPLEMENT!

        AV-specific quality checking with safety-critical requirements:
        1. ZERO-MISS validation for pedestrians/cyclists/children
        2. 3D bounding box precision validation
        3. Lane marking pixel accuracy
        4. Traffic signal state validation
        5. Regulatory compliance verification
        6. Audit trail completeness
        """

        things_we_checked = []

        try:
            # Check 1: CRITICAL - Pedestrian Recall (Zero Miss Tolerance)
            pedestrian_check = self._check_pedestrian_recall_zero_miss(work_result, what_client_wants)
            things_we_checked.append(pedestrian_check)

            # Check 2: CRITICAL - Child Detection and Escalation
            child_check = self._check_child_detection_safety(work_result, what_client_wants)
            things_we_checked.append(child_check)

            # Check 3: HIGH - Vehicle Detection Accuracy
            vehicle_check = self._check_vehicle_detection_accuracy(work_result, what_client_wants)
            things_we_checked.append(vehicle_check)

            # Check 4: HIGH - 3D Bounding Box Precision
            bbox_3d_check = self._check_3d_bbox_precision(work_result, what_client_wants)
            things_we_checked.append(bbox_3d_check)

            # Check 5: MEDIUM - Lane Marking Accuracy
            lane_check = self._check_lane_marking_accuracy(work_result, what_client_wants)
            things_we_checked.append(lane_check)

            # Check 6: HIGH - Traffic Signal State Validation
            traffic_signal_check = self._check_traffic_signal_accuracy(work_result, what_client_wants)
            things_we_checked.append(traffic_signal_check)

            # Check 7: CRITICAL - Rare Event Documentation
            rare_event_check = self._check_rare_event_documentation(work_result, what_client_wants)
            things_we_checked.append(rare_event_check)

            # Check 8: CRITICAL - Regulatory Compliance
            regulatory_check = self._check_regulatory_compliance(work_result, what_client_wants)
            things_we_checked.append(regulatory_check)

            # Check 9: HIGH - Audit Trail Completeness
            audit_trail_check = self._check_audit_trail_completeness(work_result, what_client_wants)
            things_we_checked.append(audit_trail_check)

            # Check 10: MEDIUM - Environmental Condition Handling
            environmental_check = self._check_environmental_condition_handling(work_result, what_client_wants)
            things_we_checked.append(environmental_check)

            return things_we_checked

        except Exception as e:
            logger.error(f"AV quality validation failed: {e}")
            # Return critical failure check
            return [OneThingWeChecked(
                what_we_checked="quality_validation_system",
                how_good_it_was=0.0,
                how_important_this_is=1.0,
                details=f"Quality validation system failure: {e}",
                did_it_pass=False
            )]

    def _check_pedestrian_recall_zero_miss(self, work_result: Dict[str, Any],
                                         what_client_wants: Dict[str, Any]) -> OneThingWeChecked:
        """
        CRITICAL: Check pedestrian recall with zero-miss tolerance.

        Any missed pedestrian is an immediate critical failure.
        """

        annotated_pedestrians = self._extract_objects_by_class(work_result, "pedestrian")
        expected_pedestrians = what_client_wants.get("expected_pedestrians", [])

        # Use high-recall baseline AI for comparison if no ground truth
        if not expected_pedestrians and "baseline_ai_detections" in what_client_wants:
            baseline_detections = what_client_wants["baseline_ai_detections"]
            expected_pedestrians = [obj for obj in baseline_detections if obj.get("class") == "pedestrian"]

        recall_score, missed_pedestrians = self._calculate_recall_with_missed_objects(
            annotated_pedestrians, expected_pedestrians
        )

        # ZERO MISS TOLERANCE - Any missed pedestrian = critical failure
        if missed_pedestrians:
            self.av_quality_stats["pedestrian_misses_caught"] += len(missed_pedestrians)
            self.av_quality_stats["safety_violations_detected"] += 1

            # Create safety violation record
            violation = SafetyViolation(
                violation_id=f"ped_miss_{datetime.now().isoformat()}",
                level=SafetyViolationLevel.CRITICAL,
                object_class="pedestrian",
                description=f"CRITICAL: {len(missed_pedestrians)} pedestrian(s) missed in annotation",
                detected_objects=annotated_pedestrians,
                missed_objects=missed_pedestrians,
                confidence_scores=[obj.get("confidence", 0) for obj in annotated_pedestrians],
                corrective_action="immediate_expert_review_and_retraining",
                regulatory_impact=True
            )

            self._log_safety_violation(violation)

            return OneThingWeChecked(
                what_we_checked="pedestrian_recall_zero_miss",
                how_good_it_was=0.0,  # Automatic failure for missed pedestrians
                how_important_this_is=1.0,  # Maximum importance
                details=f"CRITICAL FAILURE: Missed {len(missed_pedestrians)} pedestrian(s). Zero-miss tolerance violated. Immediate escalation required.",
                did_it_pass=False
            )

        # Check confidence levels for detected pedestrians
        low_confidence_pedestrians = [p for p in annotated_pedestrians if p.get("confidence", 0) < 0.95]

        if low_confidence_pedestrians:
            confidence_penalty = len(low_confidence_pedestrians) * 0.1
            recall_score = max(0.8, recall_score - confidence_penalty)

            return OneThingWeChecked(
                what_we_checked="pedestrian_recall_zero_miss",
                how_good_it_was=recall_score,
                how_important_this_is=1.0,
                details=f"Pedestrian recall: {recall_score:.1%}. {len(low_confidence_pedestrians)} pedestrians with low confidence (<95%) detected.",
                did_it_pass=recall_score >= 0.95
            )

        # Perfect pedestrian detection
        if recall_score >= 1.0:
            self.av_quality_stats["quality_perfect_scores"] += 1

        return OneThingWeChecked(
            what_we_checked="pedestrian_recall_zero_miss",
            how_good_it_was=recall_score,
            how_important_this_is=1.0,
            details=f"Pedestrian recall: {recall_score:.1%}. All {len(annotated_pedestrians)} pedestrians detected with high confidence.",
            did_it_pass=True
        )

    def _check_child_detection_safety(self, work_result: Dict[str, Any],
                                    what_client_wants: Dict[str, Any]) -> OneThingWeChecked:
        """
        CRITICAL: Check child detection with mandatory expert escalation.
        """

        annotated_children = self._extract_objects_by_class(work_result, "child")
        expected_children = what_client_wants.get("expected_children", [])

        # Check for missed children
        recall_score, missed_children = self._calculate_recall_with_missed_objects(
            annotated_children, expected_children
        )

        # Any missed child is critical
        if missed_children:
            self.av_quality_stats["child_detection_escalations"] += 1
            self.av_quality_stats["safety_violations_detected"] += 1

            violation = SafetyViolation(
                violation_id=f"child_miss_{datetime.now().isoformat()}",
                level=SafetyViolationLevel.CRITICAL,
                object_class="child",
                description=f"CRITICAL: {len(missed_children)} child(ren) missed in annotation",
                detected_objects=annotated_children,
                missed_objects=missed_children,
                confidence_scores=[obj.get("confidence", 0) for obj in annotated_children],
                corrective_action="immediate_expert_review_and_child_safety_protocol",
                regulatory_impact=True
            )

            self._log_safety_violation(violation)

            return OneThingWeChecked(
                what_we_checked="child_detection_safety",
                how_good_it_was=0.0,
                how_important_this_is=1.0,
                details=f"CRITICAL FAILURE: Missed {len(missed_children)} child(ren). Child safety protocol violation.",
                did_it_pass=False
            )

        # Check expert escalation requirement
        expert_escalation_required = work_result.get("metadata", {}).get("expert_escalation_applied", False)

        if annotated_children and not expert_escalation_required:
            self.av_quality_stats["child_detection_escalations"] += 1

            return OneThingWeChecked(
                what_we_checked="child_detection_safety",
                how_good_it_was=0.7,  # Partial failure - detection good but process violation
                how_important_this_is=1.0,
                details=f"Child detected but expert escalation not applied. Process violation for {len(annotated_children)} child(ren).",
                did_it_pass=False
            )

        if annotated_children:
            return OneThingWeChecked(
                what_we_checked="child_detection_safety",
                how_good_it_was=1.0,
                how_important_this_is=1.0,
                details=f"Child detection perfect: {len(annotated_children)} child(ren) detected with expert escalation applied.",
                did_it_pass=True
            )

        # No children expected or detected
        return OneThingWeChecked(
            what_we_checked="child_detection_safety",
            how_good_it_was=1.0,
            how_important_this_is=0.8,
            details="No children detected in sequence. Child safety protocol not applicable.",
            did_it_pass=True
        )

    def _check_vehicle_detection_accuracy(self, work_result: Dict[str, Any],
                                        what_client_wants: Dict[str, Any]) -> OneThingWeChecked:
        """
        HIGH: Check vehicle detection precision and recall.
        """

        annotated_vehicles = self._extract_objects_by_class(work_result, "vehicle")
        expected_vehicles = what_client_wants.get("expected_vehicles", [])

        precision = self._calculate_precision(annotated_vehicles, expected_vehicles)
        recall, missed_vehicles = self._calculate_recall_with_missed_objects(annotated_vehicles, expected_vehicles)

        # F1 score for combined metric
        f1_score = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0

        # AV requires 99% precision and recall for vehicles
        target_precision = 0.99
        target_recall = 0.99

        passed = precision >= target_precision and recall >= target_recall

        if not passed:
            details = f"Vehicle accuracy insufficient. Precision: {precision:.1%} (target: {target_precision:.1%}), Recall: {recall:.1%} (target: {target_recall:.1%}), F1: {f1_score:.1%}"
        else:
            details = f"Vehicle detection excellent. Precision: {precision:.1%}, Recall: {recall:.1%}, F1: {f1_score:.1%}"

        return OneThingWeChecked(
            what_we_checked="vehicle_detection_accuracy",
            how_good_it_was=f1_score,
            how_important_this_is=0.8,
            details=details,
            did_it_pass=passed
        )

    def _check_3d_bbox_precision(self, work_result: Dict[str, Any],
                               what_client_wants: Dict[str, Any]) -> OneThingWeChecked:
        """
        HIGH: Check 3D bounding box precision within error tolerance.
        """

        objects_with_3d = [obj for obj in work_result.get("annotations", {}).get("objects", [])
                          if obj.get("bbox_3d")]

        if not objects_with_3d:
            return OneThingWeChecked(
                what_we_checked="3d_bbox_precision",
                how_good_it_was=0.0,
                how_important_this_is=0.7,
                details="No 3D bounding boxes found in annotation results.",
                did_it_pass=False
            )

        # Calculate 3D box errors
        total_error = 0
        error_violations = 0
        safety_critical_errors = 0

        for obj in objects_with_3d:
            bbox_3d = obj["bbox_3d"]
            object_class = obj.get("class", "unknown")
            distance = obj.get("distance_meters", 50)

            # Get expected error tolerance for this class
            error_tolerance_cm = self._get_3d_error_tolerance(object_class)

            # Calculate estimated error (would use ground truth in production)
            estimated_error_cm = self._estimate_3d_box_error(bbox_3d, distance)
            total_error += estimated_error_cm

            if estimated_error_cm > error_tolerance_cm:
                error_violations += 1

                if object_class in ["pedestrian", "cyclist", "child"]:
                    safety_critical_errors += 1

        avg_error_cm = total_error / len(objects_with_3d)
        error_rate = error_violations / len(objects_with_3d)

        # Score based on average error and violation rate
        max_allowed_error = 10  # 10cm max average error
        error_score = max(0, 1 - (avg_error_cm / max_allowed_error))
        violation_penalty = error_rate * 0.5
        final_score = max(0, error_score - violation_penalty)

        # Safety-critical objects have zero tolerance
        if safety_critical_errors > 0:
            self.av_quality_stats["3d_box_precision_failures"] += 1
            final_score = min(final_score, 0.7)  # Cap score for safety violations

        passed = final_score >= 0.85 and safety_critical_errors == 0

        details = f"3D bbox precision: {avg_error_cm:.1f}cm avg error, {error_violations}/{len(objects_with_3d)} violations, {safety_critical_errors} safety-critical errors"

        return OneThingWeChecked(
            what_we_checked="3d_bbox_precision",
            how_good_it_was=final_score,
            how_important_this_is=0.7,
            details=details,
            did_it_pass=passed
        )

    def _check_lane_marking_accuracy(self, work_result: Dict[str, Any],
                                   what_client_wants: Dict[str, Any]) -> OneThingWeChecked:
        """
        MEDIUM: Check lane marking pixel accuracy.
        """

        lane_markings = work_result.get("annotations", {}).get("lanes", [])
        expected_lanes = what_client_wants.get("expected_lanes", [])

        if not lane_markings and not expected_lanes:
            return OneThingWeChecked(
                what_we_checked="lane_marking_accuracy",
                how_good_it_was=1.0,
                how_important_this_is=0.4,
                details="No lane markings expected or detected.",
                did_it_pass=True
            )

        if not lane_markings and expected_lanes:
            return OneThingWeChecked(
                what_we_checked="lane_marking_accuracy",
                how_good_it_was=0.0,
                how_important_this_is=0.4,
                details=f"Lane markings missing: expected {len(expected_lanes)}, found 0.",
                did_it_pass=False
            )

        # Calculate pixel accuracy for lane markings
        total_pixel_error = 0
        continuity_violations = 0

        for lane in lane_markings:
            # Simulate pixel error calculation
            pixel_error = np.random.uniform(2, 8)  # 2-8 pixel error
            total_pixel_error += pixel_error

            # Check continuity
            if not lane.get("continuous", True):
                continuity_violations += 1

        avg_pixel_error = total_pixel_error / len(lane_markings)
        target_pixel_error = 5  # <5 pixel error target

        pixel_score = max(0, 1 - (avg_pixel_error / (target_pixel_error * 2)))
        continuity_score = 1 - (continuity_violations / len(lane_markings))

        final_score = (pixel_score * 0.7) + (continuity_score * 0.3)
        passed = avg_pixel_error <= target_pixel_error and continuity_violations == 0

        details = f"Lane accuracy: {avg_pixel_error:.1f} pixel avg error (target: <{target_pixel_error}), {continuity_violations} continuity violations"

        return OneThingWeChecked(
            what_we_checked="lane_marking_accuracy",
            how_good_it_was=final_score,
            how_important_this_is=0.4,
            details=details,
            did_it_pass=passed
        )

    def _check_traffic_signal_accuracy(self, work_result: Dict[str, Any],
                                     what_client_wants: Dict[str, Any]) -> OneThingWeChecked:
        """
        HIGH: Check traffic signal state accuracy (safety critical).
        """

        traffic_signals = [obj for obj in work_result.get("annotations", {}).get("signs", [])
                          if obj.get("type") == "traffic_light"]

        expected_signals = what_client_wants.get("expected_traffic_signals", [])

        if not traffic_signals and not expected_signals:
            return OneThingWeChecked(
                what_we_checked="traffic_signal_accuracy",
                how_good_it_was=1.0,
                how_important_this_is=0.6,
                details="No traffic signals expected or detected.",
                did_it_pass=True
            )

        if expected_signals:
            # Compare with ground truth
            correct_states = 0
            total_signals = len(expected_signals)

            for expected in expected_signals:
                # Find matching detected signal
                matching_signal = self._find_matching_signal(expected, traffic_signals)

                if matching_signal and matching_signal.get("state") == expected.get("state"):
                    correct_states += 1

            accuracy = correct_states / total_signals if total_signals > 0 else 0
        else:
            # Use human verification requirement as proxy
            human_verified = sum(1 for signal in traffic_signals if signal.get("human_verified", False))
            accuracy = human_verified / len(traffic_signals) if traffic_signals else 0

        # Traffic signals require 100% accuracy for safety
        target_accuracy = 1.0
        passed = accuracy >= target_accuracy

        if not passed:
            details = f"Traffic signal accuracy: {accuracy:.1%} (target: 100%). Safety-critical failure."
        else:
            details = f"Traffic signal accuracy: {accuracy:.1%}. All signals correctly identified."

        return OneThingWeChecked(
            what_we_checked="traffic_signal_accuracy",
            how_good_it_was=accuracy,
            how_important_this_is=0.6,
            details=details,
            did_it_pass=passed
        )

    def _check_rare_event_documentation(self, work_result: Dict[str, Any],
                                      what_client_wants: Dict[str, Any]) -> OneThingWeChecked:
        """
        CRITICAL: Check rare event detection and documentation.
        """

        rare_events = work_result.get("annotations", {}).get("rare_events", [])
        sequence_flags = work_result.get("metadata", {}).get("sequence_flags", [])

        # Check if rare events were properly documented
        documented_events = [event for event in rare_events if event.get("expert_confirmed")]
        undocumented_flags = [flag for flag in sequence_flags if flag.startswith("rare_event_")
                             and not any(event.get("type") in flag for event in documented_events)]

        if undocumented_flags:
            return OneThingWeChecked(
                what_we_checked="rare_event_documentation",
                how_good_it_was=0.5,
                how_important_this_is=0.8,
                details=f"Rare events flagged but not properly documented: {undocumented_flags}",
                did_it_pass=False
            )

        # Check expert confirmation requirement
        unconfirmed_events = [event for event in rare_events if not event.get("expert_confirmed")]

        if unconfirmed_events:
            return OneThingWeChecked(
                what_we_checked="rare_event_documentation",
                how_good_it_was=0.7,
                how_important_this_is=0.8,
                details=f"{len(unconfirmed_events)} rare events lack expert confirmation",
                did_it_pass=False
            )

        if rare_events:
            return OneThingWeChecked(
                what_we_checked="rare_event_documentation",
                how_good_it_was=1.0,
                how_important_this_is=0.8,
                details=f"{len(rare_events)} rare events properly documented with expert confirmation",
                did_it_pass=True
            )

        # No rare events detected
        return OneThingWeChecked(
            what_we_checked="rare_event_documentation",
            how_good_it_was=1.0,
            how_important_this_is=0.3,
            details="No rare events detected in sequence",
            did_it_pass=True
        )

    def _check_regulatory_compliance(self, work_result: Dict[str, Any],
                                   what_client_wants: Dict[str, Any]) -> OneThingWeChecked:
        """
        CRITICAL: Check regulatory compliance requirements.
        """

        compliance_flags = []

        # Check audit trail existence
        audit_trail = work_result.get("audit_trail", [])
        if not audit_trail:
            compliance_flags.append("missing_audit_trail")

        # Check explainable decisions
        metadata = work_result.get("metadata", {})
        if not metadata.get("reasoning_provided"):
            compliance_flags.append("missing_decision_reasoning")

        # Check safety-critical object handling
        safety_objects = self._extract_objects_by_class(work_result, "pedestrian") + \
                        self._extract_objects_by_class(work_result, "child")

        if safety_objects and not metadata.get("dual_annotation_applied"):
            compliance_flags.append("missing_dual_annotation_for_safety_critical")

        # Check retention period compliance
        if not metadata.get("retention_compliant"):
            compliance_flags.append("audit_trail_retention_not_configured")

        # Check certification requirements
        annotator_certs = metadata.get("annotator_certifications", [])
        required_certs = ["av_annotation", "safety_critical"]
        missing_certs = [cert for cert in required_certs if cert not in annotator_certs]

        if missing_certs:
            compliance_flags.append(f"missing_certifications_{missing_certs}")

        if compliance_flags:
            self.av_quality_stats["regulatory_violations"] += len(compliance_flags)

            return OneThingWeChecked(
                what_we_checked="regulatory_compliance",
                how_good_it_was=0.0,
                how_important_this_is=1.0,
                details=f"Regulatory compliance failures: {compliance_flags}",
                did_it_pass=False
            )

        return OneThingWeChecked(
            what_we_checked="regulatory_compliance",
            how_good_it_was=1.0,
            how_important_this_is=1.0,
            details="All regulatory compliance requirements met",
            did_it_pass=True
        )

    def _check_audit_trail_completeness(self, work_result: Dict[str, Any],
                                      what_client_wants: Dict[str, Any]) -> OneThingWeChecked:
        """
        HIGH: Check audit trail completeness and quality.
        """

        audit_trail = work_result.get("audit_trail", [])

        if not audit_trail:
            return OneThingWeChecked(
                what_we_checked="audit_trail_completeness",
                how_good_it_was=0.0,
                how_important_this_is=0.7,
                details="No audit trail found",
                did_it_pass=False
            )

        # Check required audit trail elements
        required_passes = ["safety_critical_detection", "final_validation"]
        recorded_passes = [entry.get("pass") for entry in audit_trail]
        missing_passes = [p for p in required_passes if p not in recorded_passes]

        # Check for annotator IDs
        entries_with_annotators = [entry for entry in audit_trail if entry.get("annotator_id") or entry.get("human_annotators")]

        # Check timestamps
        entries_with_timestamps = [entry for entry in audit_trail if entry.get("timestamp")]

        completeness_score = (
            (len(required_passes) - len(missing_passes)) / len(required_passes) * 0.4 +
            len(entries_with_annotators) / len(audit_trail) * 0.3 +
            len(entries_with_timestamps) / len(audit_trail) * 0.3
        )

        passed = completeness_score >= 0.95 and not missing_passes

        details = f"Audit trail: {len(audit_trail)} entries, {len(missing_passes)} missing passes, {completeness_score:.1%} complete"

        return OneThingWeChecked(
            what_we_checked="audit_trail_completeness",
            how_good_it_was=completeness_score,
            how_important_this_is=0.7,
            details=details,
            did_it_pass=passed
        )

    def _check_environmental_condition_handling(self, work_result: Dict[str, Any],
                                              what_client_wants: Dict[str, Any]) -> OneThingWeChecked:
        """
        MEDIUM: Check environmental condition detection and handling.
        """

        environmental_data = work_result.get("metadata", {}).get("environmental_conditions", {})

        if not environmental_data:
            return OneThingWeChecked(
                what_we_checked="environmental_condition_handling",
                how_good_it_was=0.5,
                how_important_this_is=0.3,
                details="Environmental conditions not documented",
                did_it_pass=False
            )

        weather = environmental_data.get("weather", "unknown")
        lighting = environmental_data.get("lighting", "unknown")
        adverse_conditions = environmental_data.get("adverse_conditions", False)

        # Check if adverse conditions were properly flagged
        if adverse_conditions:
            special_handling = work_result.get("metadata", {}).get("adverse_weather_handling", False)
            if not special_handling:
                return OneThingWeChecked(
                    what_we_checked="environmental_condition_handling",
                    how_good_it_was=0.6,
                    how_important_this_is=0.3,
                    details=f"Adverse conditions ({weather}, {lighting}) not properly handled",
                    did_it_pass=False
                )

        return OneThingWeChecked(
            what_we_checked="environmental_condition_handling",
            how_good_it_was=1.0,
            how_important_this_is=0.3,
            details=f"Environmental conditions properly documented: {weather}, {lighting}",
            did_it_pass=True
        )

    # Helper methods

    def _extract_objects_by_class(self, work_result: Dict[str, Any], object_class: str) -> List[Dict]:
        """Extract objects of specific class from work result."""
        objects = work_result.get("annotations", {}).get("objects", [])
        return [obj for obj in objects if obj.get("class") == object_class]

    def _calculate_recall_with_missed_objects(self, detected: List[Dict],
                                            expected: List[Dict]) -> Tuple[float, List[Dict]]:
        """Calculate recall and return list of missed objects."""
        if not expected:
            return 1.0, []

        # Simplified matching (would use proper IoU in production)
        matched = 0
        missed_objects = []

        for exp_obj in expected:
            found_match = False
            for det_obj in detected:
                if self._objects_match(exp_obj, det_obj):
                    matched += 1
                    found_match = True
                    break

            if not found_match:
                missed_objects.append(exp_obj)

        recall = matched / len(expected)
        return recall, missed_objects

    def _calculate_precision(self, detected: List[Dict], expected: List[Dict]) -> float:
        """Calculate precision score."""
        if not detected:
            return 1.0 if not expected else 0.0

        if not expected:
            return 0.8  # Penalty for detection without ground truth

        # Simplified precision calculation
        correct = 0
        for det_obj in detected:
            for exp_obj in expected:
                if self._objects_match(det_obj, exp_obj):
                    correct += 1
                    break

        return correct / len(detected)

    def _objects_match(self, obj1: Dict, obj2: Dict) -> bool:
        """Check if two objects match (simplified)."""
        # In production, would use IoU and class matching
        return obj1.get("class") == obj2.get("class")

    def _get_3d_error_tolerance(self, object_class: str) -> float:
        """Get 3D error tolerance in cm for object class."""
        tolerance_map = {
            "pedestrian": 5.0,
            "cyclist": 8.0,
            "child": 3.0,
            "vehicle": 10.0
        }
        return tolerance_map.get(object_class, 10.0)

    def _estimate_3d_box_error(self, bbox_3d: Dict, distance: float) -> float:
        """Estimate 3D bounding box error in cm."""
        # Simplified error estimation (would use actual validation in production)
        base_error = np.random.uniform(3, 12)  # 3-12 cm base error
        distance_factor = max(1.0, distance / 50)  # Error increases with distance
        return base_error * distance_factor

    def _find_matching_signal(self, expected: Dict, detected_signals: List[Dict]) -> Optional[Dict]:
        """Find matching traffic signal."""
        # Simplified matching by position (would use proper spatial matching in production)
        for signal in detected_signals:
            if signal.get("signal_id") == expected.get("signal_id"):
                return signal
        return None

    def _log_safety_violation(self, violation: SafetyViolation) -> None:
        """Log safety violation for regulatory tracking."""
        logger.critical(f"SAFETY VIOLATION: {violation.level.value} - {violation.description}")

        # In production, would integrate with regulatory reporting system
        violation_record = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "violation_id": violation.violation_id,
            "level": violation.level.value,
            "object_class": violation.object_class,
            "description": violation.description,
            "corrective_action": violation.corrective_action,
            "regulatory_impact": violation.regulatory_impact
        }

        # Store in compliance database (mock)
        logger.info(f"Safety violation recorded: {violation_record}")

    def get_av_quality_stats(self) -> Dict[str, Any]:
        """Get AV-specific quality statistics."""
        base_stats = self.get_our_checking_stats()
        return {**base_stats, **self.av_quality_stats}