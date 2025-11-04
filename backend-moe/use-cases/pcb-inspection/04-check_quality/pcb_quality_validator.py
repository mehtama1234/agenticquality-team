"""
🔧 PCB Inspection Quality Validator
Validates PCB inspection annotations for manufacturing requirements
"""

import json
from datetime import datetime
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass
import numpy as np

from ..config import (
    CRITICAL_DEFECTS, MAJOR_DEFECTS, MINOR_DEFECTS,
    PERFORMANCE_TARGETS, QUALITY_CONFIG,
    calculate_defect_cost, get_component_difficulty
)

@dataclass
class PCBAnnotation:
    """PCB inspection annotation data"""
    board_id: str
    annotator_id: str
    ai_agent_id: Optional[str]
    timestamp: datetime
    defects_found: List[Dict]
    component_annotations: List[Dict]
    solder_measurements: Dict
    grasp_points: Dict
    inspection_time_seconds: float
    confidence_scores: Dict

@dataclass
class ValidationResult:
    """Quality validation result"""
    passed: bool
    issues: List[str]
    critical_issues: List[str]
    warnings: List[str]
    metrics: Dict
    requires_review: bool
    review_priority: str  # "immediate", "high", "standard", "low"

class PCBQualityValidator:
    """
    Validates PCB inspection quality against manufacturing requirements

    Checks:
    - Critical defect detection completeness
    - Measurement accuracy and precision
    - Robot action feasibility
    - Inter-annotator agreement
    - Production line requirements
    """

    def __init__(self):
        self.performance_targets = PERFORMANCE_TARGETS
        self.quality_config = QUALITY_CONFIG

    def validate_annotation(self, annotation: PCBAnnotation,
                          board_metadata: Dict,
                          ai_baseline: Optional[Dict] = None) -> ValidationResult:
        """
        Comprehensive validation of PCB annotation

        Args:
            annotation: The annotation to validate
            board_metadata: PCB design and component information
            ai_baseline: Optional AI detection baseline for comparison

        Returns:
            ValidationResult with pass/fail and detailed issues
        """
        issues = []
        critical_issues = []
        warnings = []
        metrics = {}

        # Check 1: Critical defect completeness
        critical_check = self._check_critical_defect_coverage(
            annotation, board_metadata, ai_baseline
        )
        if critical_check["missed_critical"] > 0:
            critical_issues.append(
                f"Potentially missed {critical_check['missed_critical']} critical defects"
            )
        metrics["critical_coverage"] = critical_check["coverage"]

        # Check 2: Component detection completeness
        component_check = self._check_component_completeness(
            annotation, board_metadata
        )
        if component_check["missing_components"] > 0:
            critical_issues.append(
                f"Missing {component_check['missing_components']} components from BOM"
            )
        metrics["component_coverage"] = component_check["coverage"]

        # Check 3: Measurement precision
        measurement_check = self._check_measurement_precision(
            annotation.solder_measurements
        )
        if measurement_check["out_of_spec"] > 0:
            issues.append(
                f"{measurement_check['out_of_spec']} measurements outside precision specs"
            )
        metrics["measurement_precision"] = measurement_check["precision"]

        # Check 4: Robot action feasibility
        robot_check = self._check_robot_feasibility(
            annotation.grasp_points, annotation.defects_found
        )
        if not robot_check["feasible"]:
            issues.extend(robot_check["infeasible_actions"])
        metrics["robot_feasibility"] = robot_check["feasibility_rate"]

        # Check 5: Inspection speed vs accuracy tradeoff
        speed_check = self._check_speed_accuracy_tradeoff(
            annotation, board_metadata
        )
        if speed_check["too_fast"]:
            warnings.append(
                f"Inspection completed in {annotation.inspection_time_seconds}s "
                f"(very fast for complexity)"
            )
        elif speed_check["too_slow"]:
            warnings.append(
                f"Inspection took {annotation.inspection_time_seconds}s "
                f"(exceeds target by {speed_check['excess_time']}s)"
            )
        metrics["speed_efficiency"] = speed_check["efficiency"]

        # Check 6: Defect classification consistency
        classification_check = self._check_defect_classification(
            annotation.defects_found
        )
        if classification_check["inconsistencies"] > 0:
            issues.extend(classification_check["inconsistent_defects"])
        metrics["classification_consistency"] = classification_check["consistency"]

        # Check 7: Confidence score validity
        confidence_check = self._check_confidence_scores(
            annotation.confidence_scores, annotation.defects_found
        )
        if confidence_check["suspicious_confidence"]:
            warnings.extend(confidence_check["suspicious_items"])
        metrics["confidence_validity"] = confidence_check["validity_score"]

        # Check 8: 3D measurement sanity
        if annotation.solder_measurements:
            solder_check = self._check_solder_measurements(
                annotation.solder_measurements, board_metadata
            )
            if solder_check["physically_impossible"] > 0:
                critical_issues.append(
                    f"{solder_check['physically_impossible']} physically impossible measurements"
                )
            metrics["solder_measurement_validity"] = solder_check["validity"]

        # Determine overall pass/fail
        passed = len(critical_issues) == 0 and len(issues) <= 2

        # Determine review priority
        if critical_issues:
            review_priority = "immediate"
        elif len(issues) > 5:
            review_priority = "high"
        elif len(issues) > 2:
            review_priority = "standard"
        else:
            review_priority = "low"

        # Check if manual review required
        requires_review = (
            len(critical_issues) > 0 or
            len(issues) > 3 or
            metrics.get("critical_coverage", 1.0) < 0.995
        )

        return ValidationResult(
            passed=passed,
            issues=issues,
            critical_issues=critical_issues,
            warnings=warnings,
            metrics=metrics,
            requires_review=requires_review,
            review_priority=review_priority
        )

    def _check_critical_defect_coverage(self, annotation: PCBAnnotation,
                                       board_metadata: Dict,
                                       ai_baseline: Optional[Dict]) -> Dict:
        """Check if all potential critical defects are detected"""
        result = {
            "coverage": 1.0,
            "missed_critical": 0,
            "details": []
        }

        # Get critical defects found
        critical_found = [d for d in annotation.defects_found
                         if d["type"] in CRITICAL_DEFECTS]

        # Compare with AI baseline if available
        if ai_baseline:
            ai_critical = ai_baseline.get("critical_defects", [])

            # Check if AI found critical defects not in annotation
            for ai_defect in ai_critical:
                matching = False
                for ann_defect in critical_found:
                    if self._defects_match(ai_defect, ann_defect):
                        matching = True
                        break

                if not matching:
                    result["missed_critical"] += 1
                    result["details"].append(f"AI detected {ai_defect['type']} not in annotation")

        # Check BOM completeness (missing components are critical)
        bom_components = board_metadata.get("bill_of_materials", [])
        annotated_components = annotation.component_annotations

        for bom_component in bom_components:
            found = False
            for ann_component in annotated_components:
                if ann_component.get("id") == bom_component.get("id"):
                    found = True
                    break

            if not found and bom_component.get("required", True):
                result["missed_critical"] += 1
                result["details"].append(f"Missing component {bom_component.get('id')}")

        # Calculate coverage
        expected_critical = len(ai_baseline.get("critical_defects", [])) if ai_baseline else 0
        if expected_critical > 0:
            result["coverage"] = len(critical_found) / (len(critical_found) + result["missed_critical"])

        return result

    def _check_component_completeness(self, annotation: PCBAnnotation,
                                     board_metadata: Dict) -> Dict:
        """Check if all BOM components are annotated"""
        bom_components = board_metadata.get("bill_of_materials", [])
        annotated_components = annotation.component_annotations

        missing = []
        for bom_comp in bom_components:
            found = False
            for ann_comp in annotated_components:
                if ann_comp.get("reference") == bom_comp.get("reference"):
                    found = True
                    break
            if not found:
                missing.append(bom_comp.get("reference"))

        coverage = len(annotated_components) / len(bom_components) if bom_components else 1.0

        return {
            "coverage": coverage,
            "missing_components": len(missing),
            "missing_list": missing
        }

    def _check_measurement_precision(self, measurements: Dict) -> Dict:
        """Check if measurements meet precision requirements"""
        out_of_spec = 0
        total_measurements = 0
        issues = []

        for measurement_id, data in measurements.items():
            total_measurements += 1

            # Check 3D height precision (must be ±0.05mm)
            if "height_mm" in data:
                precision = data.get("precision_mm", 0.1)
                if precision > 0.05:
                    out_of_spec += 1
                    issues.append(f"Measurement {measurement_id}: precision {precision}mm > 0.05mm")

            # Check alignment measurements
            if "alignment_offset" in data:
                offset_precision = data.get("offset_precision_percent", 10)
                if offset_precision > 5:
                    out_of_spec += 1
                    issues.append(f"Alignment {measurement_id}: precision {offset_precision}% > 5%")

        precision_rate = 1 - (out_of_spec / total_measurements) if total_measurements > 0 else 1.0

        return {
            "out_of_spec": out_of_spec,
            "precision": precision_rate,
            "issues": issues
        }

    def _check_robot_feasibility(self, grasp_points: Dict, defects: List[Dict]) -> Dict:
        """Check if robot actions are feasible"""
        infeasible = []
        total_actions = 0
        feasible_count = 0

        # Check rework actions for major/critical defects
        reworkable_defects = [d for d in defects
                             if d["severity"] in ["critical", "major"]]

        for defect in reworkable_defects:
            total_actions += 1
            rework_plan = defect.get("rework_plan")

            if not rework_plan:
                infeasible.append(f"No rework plan for {defect['type']}")
                continue

            # Check gripper approach feasibility
            if rework_plan.get("gripper_approach"):
                approach = rework_plan["gripper_approach"]
                if not self._is_approach_feasible(approach):
                    infeasible.append(f"Infeasible approach for {defect['type']}")
                    continue

            # Check force parameters
            if rework_plan.get("force_required"):
                force = rework_plan["force_required"]
                if force < 0.5 or force > 10:
                    infeasible.append(f"Force {force}N out of robot range for {defect['type']}")
                    continue

            feasible_count += 1

        feasibility_rate = feasible_count / total_actions if total_actions > 0 else 1.0

        return {
            "feasible": len(infeasible) == 0,
            "infeasible_actions": infeasible,
            "feasibility_rate": feasibility_rate
        }

    def _check_speed_accuracy_tradeoff(self, annotation: PCBAnnotation,
                                      board_metadata: Dict) -> Dict:
        """Check if inspection speed is appropriate for complexity"""
        component_count = len(board_metadata.get("bill_of_materials", []))
        has_bga = "BGA" in board_metadata.get("component_types", [])

        # Calculate expected time based on complexity
        expected_time = 30  # Base time
        expected_time += (component_count / 10)  # Add time for components
        if has_bga:
            expected_time += 60  # BGA requires careful inspection

        actual_time = annotation.inspection_time_seconds

        # Check if too fast (might miss defects)
        too_fast = actual_time < expected_time * 0.5

        # Check if too slow (efficiency issue)
        too_slow = actual_time > expected_time * 1.5

        efficiency = min(1.0, expected_time / actual_time) if actual_time > 0 else 0

        return {
            "too_fast": too_fast,
            "too_slow": too_slow,
            "expected_time": expected_time,
            "actual_time": actual_time,
            "excess_time": max(0, actual_time - expected_time * 1.5),
            "efficiency": efficiency
        }

    def _check_defect_classification(self, defects: List[Dict]) -> Dict:
        """Check defect classification consistency"""
        inconsistencies = []

        for defect in defects:
            defect_type = defect.get("type")
            severity = defect.get("severity")

            # Check if severity matches defect type
            if defect_type in CRITICAL_DEFECTS and severity != "critical":
                inconsistencies.append(
                    f"{defect_type} must be classified as critical, not {severity}"
                )
            elif defect_type in MAJOR_DEFECTS and severity not in ["major", "critical"]:
                inconsistencies.append(
                    f"{defect_type} should be major or critical, not {severity}"
                )
            elif defect_type in MINOR_DEFECTS and severity == "critical":
                inconsistencies.append(
                    f"{defect_type} should not be critical"
                )

            # Check size-severity consistency
            if defect_type == "scratch":
                size = defect.get("size_mm", 0)
                if size > 2 and severity == "minor":
                    inconsistencies.append(
                        f"Scratch {size}mm should not be minor"
                    )

        consistency_rate = 1 - (len(inconsistencies) / len(defects)) if defects else 1.0

        return {
            "inconsistencies": len(inconsistencies),
            "inconsistent_defects": inconsistencies,
            "consistency": consistency_rate
        }

    def _check_confidence_scores(self, confidence_scores: Dict,
                                defects: List[Dict]) -> Dict:
        """Check if confidence scores are reasonable"""
        suspicious = []

        # Check overall confidence
        overall = confidence_scores.get("overall", 0)
        if overall > 0.99:
            suspicious.append(f"Overall confidence {overall} unrealistically high")
        elif overall < 0.5:
            suspicious.append(f"Overall confidence {overall} too low for production")

        # Check critical defect confidence
        critical_defects = [d for d in defects if d["severity"] == "critical"]
        if critical_defects:
            critical_confidence = confidence_scores.get("critical_confidence", 0)
            if critical_confidence < 0.9:
                suspicious.append(
                    f"Critical defect confidence {critical_confidence} below threshold"
                )

        validity_score = 1 - (len(suspicious) / 10)  # Normalize to 0-1

        return {
            "suspicious_confidence": len(suspicious) > 0,
            "suspicious_items": suspicious,
            "validity_score": max(0, validity_score)
        }

    def _check_solder_measurements(self, measurements: Dict,
                                  board_metadata: Dict) -> Dict:
        """Check if solder measurements are physically possible"""
        impossible = 0
        issues = []

        for joint_id, measurement in measurements.items():
            volume = measurement.get("volume_mm3", 0)
            height = measurement.get("height_mm", 0)

            # Check physical constraints
            if volume < 0:
                impossible += 1
                issues.append(f"Joint {joint_id}: negative volume {volume}")
            elif volume > 10:  # >10mm³ is huge for single joint
                impossible += 1
                issues.append(f"Joint {joint_id}: volume {volume}mm³ impossibly large")

            if height < 0:
                impossible += 1
                issues.append(f"Joint {joint_id}: negative height {height}")
            elif height > 5:  # >5mm height unusual
                impossible += 1
                issues.append(f"Joint {joint_id}: height {height}mm unusual")

        validity = 1 - (impossible / len(measurements)) if measurements else 1.0

        return {
            "physically_impossible": impossible,
            "issues": issues,
            "validity": validity
        }

    def _defects_match(self, defect1: Dict, defect2: Dict) -> bool:
        """Check if two defects are the same"""
        # Same type and location (within tolerance)
        if defect1.get("type") != defect2.get("type"):
            return False

        loc1 = defect1.get("location", {})
        loc2 = defect2.get("location", {})

        # Check if locations are within 5mm
        distance = np.sqrt(
            (loc1.get("x", 0) - loc2.get("x", 0))**2 +
            (loc1.get("y", 0) - loc2.get("y", 0))**2
        )

        return distance < 5

    def _is_approach_feasible(self, approach: Dict) -> bool:
        """Check if robot approach is feasible"""
        angle = approach.get("angle_degrees", 0)
        clearance = approach.get("clearance_mm", 0)

        # Check approach constraints
        if angle < 0 or angle > 90:
            return False
        if clearance < 10:  # Need at least 10mm clearance
            return False

        return True

    def calculate_quality_score(self, validation_result: ValidationResult) -> float:
        """Calculate overall quality score from validation"""
        metrics = validation_result.metrics

        # Weighted scoring
        score = 0.0
        score += metrics.get("critical_coverage", 0) * 0.40  # 40% weight
        score += metrics.get("component_coverage", 0) * 0.20  # 20% weight
        score += metrics.get("measurement_precision", 0) * 0.15  # 15% weight
        score += metrics.get("robot_feasibility", 0) * 0.15  # 15% weight
        score += metrics.get("classification_consistency", 0) * 0.10  # 10% weight

        # Apply penalties
        if validation_result.critical_issues:
            score *= 0.5  # 50% penalty for critical issues
        elif len(validation_result.issues) > 3:
            score *= 0.8  # 20% penalty for multiple issues

        return max(0, min(1.0, score))

def create_validation_example():
    """Example validation of PCB annotation"""
    validator = PCBQualityValidator()

    # Example annotation
    annotation = PCBAnnotation(
        board_id="PCB_2024_001",
        annotator_id="pcb_001",
        ai_agent_id="pcb_ai_v2",
        timestamp=datetime.now(),
        defects_found=[
            {
                "type": "missing_component",
                "severity": "critical",
                "location": {"x": 100, "y": 50},
                "component_ref": "U1",
                "rework_plan": {
                    "action": "place_component",
                    "gripper_approach": {"angle_degrees": 45, "clearance_mm": 15},
                    "force_required": 2.0
                }
            },
            {
                "type": "solder_bridge",
                "severity": "major",
                "location": {"x": 150, "y": 75},
                "nets": ["VCC", "GND"],
                "rework_plan": {
                    "action": "remove_solder",
                    "method": "solder_wick"
                }
            }
        ],
        component_annotations=[
            {"reference": "U1", "id": "IC_001", "placed": False},
            {"reference": "R1", "id": "RES_001", "placed": True},
            {"reference": "C1", "id": "CAP_001", "placed": True}
        ],
        solder_measurements={
            "J1": {"volume_mm3": 0.5, "height_mm": 0.3, "precision_mm": 0.03},
            "J2": {"volume_mm3": 0.4, "height_mm": 0.25, "precision_mm": 0.04}
        },
        grasp_points={
            "U1": {"x": 100, "y": 50, "z": 5, "approach_vector": [0, 0, -1]}
        },
        inspection_time_seconds=75,
        confidence_scores={
            "overall": 0.94,
            "critical_confidence": 0.98,
            "measurement_confidence": 0.91
        }
    )

    # Board metadata
    board_metadata = {
        "bill_of_materials": [
            {"reference": "U1", "type": "BGA", "required": True},
            {"reference": "R1", "type": "SMT_passive", "required": True},
            {"reference": "C1", "type": "SMT_passive", "required": True},
            {"reference": "U2", "type": "QFN", "required": True}  # Will be flagged as missing
        ],
        "component_types": ["BGA", "QFN", "SMT_passive"]
    }

    # AI baseline
    ai_baseline = {
        "critical_defects": [
            {"type": "missing_component", "location": {"x": 100, "y": 50}},
            {"type": "reversed_polarity", "location": {"x": 200, "y": 100}}  # Will be flagged as missed
        ]
    }

    # Validate
    result = validator.validate_annotation(annotation, board_metadata, ai_baseline)

    print("Validation Result:")
    print(f"  Passed: {result.passed}")
    print(f"  Critical Issues: {len(result.critical_issues)}")
    for issue in result.critical_issues:
        print(f"    - {issue}")
    print(f"  Issues: {len(result.issues)}")
    for issue in result.issues[:3]:  # Show first 3
        print(f"    - {issue}")
    print(f"  Review Priority: {result.review_priority}")
    print(f"  Quality Score: {validator.calculate_quality_score(result):.2%}")

if __name__ == "__main__":
    create_validation_example()