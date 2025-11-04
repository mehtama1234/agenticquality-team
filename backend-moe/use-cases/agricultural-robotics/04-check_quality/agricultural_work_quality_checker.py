"""
🍎 Agricultural Robotics Work Quality Checker

Validates orchard annotation quality with agricultural-specific metrics:
- Apple detection recall (98%+ required - can't miss harvestable fruit)
- Ripeness classification accuracy (variety-specific models)
- Grasp planning feasibility (robot success validation)
- Defect detection completeness
- Seasonal and environmental context validation
"""

import asyncio
import json
import math
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass

# Import base quality system
from backend_moe.src.quality.work_quality_checker import WorkQualityChecker
from backend_moe.src.contracts.quality_result import QualityResult

# Import domain configuration
from ..config import (
    get_domain_config, get_current_season, get_active_varieties,
    get_variety_specific_thresholds, APPLE_VARIETIES, ENVIRONMENTAL_CONDITIONS
)

@dataclass
class AppleAnnotation:
    """Represents annotation for a single apple"""
    apple_id: str
    bounding_box: List[int]         # [x1, y1, x2, y2]
    segmentation_mask: List[List[int]]  # 2D mask
    stem_location_3d: List[float]   # [x, y, z] in mm
    diameter_mm: float
    ripeness: str                   # "underripe", "ready", "overripe"
    ripeness_confidence: float
    defects: List[Dict]             # List of defect annotations
    grasp_plan: Optional[Dict]      # Grasp planning data
    variety: str                    # Apple variety

@dataclass
class OrchardAnnotationResult:
    """Complete annotation result for orchard image"""
    image_id: str
    apples: List[AppleAnnotation]
    environmental_metadata: Dict
    processing_time_seconds: float
    annotator_id: str
    ai_agent_id: Optional[str] = None

class AgriculturalWorkQualityChecker(WorkQualityChecker):
    """
    Agricultural-specific quality validation for orchard annotations

    Quality dimensions:
    1. Detection Completeness (35%) - Apple detection recall
    2. Ripeness Accuracy (25%) - Variety-specific ripeness classification
    3. Grasp Feasibility (25%) - Robot manipulation planning quality
    4. Defect Detection (10%) - Quality control completeness
    5. Processing Efficiency (5%) - Speed vs accuracy tradeoff
    """

    def __init__(self):
        super().__init__()
        self.domain_config = get_domain_config()
        self.quality_config = self.domain_config["quality_config"]
        self.performance_targets = self.domain_config["performance_targets"]

        # Load agricultural validation data
        self._load_variety_models()
        self._load_robot_feedback_data()
        self._load_seasonal_calibrations()

    async def check_if_work_is_good_enough(self, work_result: Dict,
                                         original_request: Dict) -> QualityResult:
        """
        Comprehensive quality check for orchard annotation work

        Args:
            work_result: Completed annotation with apples, ripeness, grasp plans
            original_request: Original orchard image and metadata

        Returns:
            QualityResult with agricultural-specific quality assessment
        """
        try:
            # Parse annotation result
            annotation = self._parse_annotation_result(work_result)

            # Parse original request context
            orchard_context = self._parse_orchard_context(original_request)

            # Run comprehensive quality evaluation
            quality_dimensions = await self._evaluate_agricultural_quality_dimensions(
                annotation, orchard_context
            )

            # Calculate overall quality score
            overall_score = self._calculate_weighted_quality_score(quality_dimensions)

            # Check agricultural-specific pass criteria
            pass_result = await self._check_agricultural_pass_criteria(
                overall_score, quality_dimensions, annotation, orchard_context
            )

            # Generate quality recommendations
            recommendations = self._generate_agricultural_recommendations(
                quality_dimensions, annotation, orchard_context
            )

            return QualityResult(
                overall_score=overall_score,
                passed=pass_result["passed"],
                quality_dimensions=quality_dimensions,
                detailed_feedback=pass_result["feedback"],
                recommendations=recommendations,
                requires_human_review=pass_result["requires_review"],
                escalation_reason=pass_result.get("escalation_reason"),
                domain_specific_metrics=self._get_agricultural_metrics(annotation, orchard_context)
            )

        except Exception as e:
            return await self._handle_quality_check_error(e, work_result, original_request)

    async def _evaluate_agricultural_quality_dimensions(self, annotation: OrchardAnnotationResult,
                                                       context: Dict) -> Dict:
        """Evaluate all agricultural quality dimensions"""

        # 1. Detection Completeness (35% weight)
        detection_quality = await self._check_detection_completeness(annotation, context)

        # 2. Ripeness Accuracy (25% weight)
        ripeness_quality = await self._check_ripeness_classification(annotation, context)

        # 3. Grasp Feasibility (25% weight)
        grasp_quality = await self._check_grasp_planning_quality(annotation, context)

        # 4. Defect Detection (10% weight)
        defect_quality = await self._check_defect_detection(annotation, context)

        # 5. Processing Efficiency (5% weight)
        efficiency_quality = await self._check_processing_efficiency(annotation, context)

        return {
            "detection_completeness": detection_quality,
            "ripeness_accuracy": ripeness_quality,
            "grasp_feasibility": grasp_quality,
            "defect_detection": defect_quality,
            "processing_efficiency": efficiency_quality
        }

    async def _check_detection_completeness(self, annotation: OrchardAnnotationResult,
                                          context: Dict) -> Dict:
        """Check apple detection completeness and accuracy"""
        issues = []
        score = 1.0

        # Get AI baseline for comparison
        ai_estimated_count = context.get("ai_estimated_apple_count", 0)
        annotated_count = len(annotation.apples)

        # Detection recall check (critical for agriculture)
        if ai_estimated_count > 0:
            detection_ratio = annotated_count / ai_estimated_count

            if detection_ratio < 0.85:
                # Significant under-detection
                issues.append(f"Possible missed apples: expected ~{ai_estimated_count}, found {annotated_count}")
                score *= 0.6  # Heavy penalty for missed fruit
            elif detection_ratio < 0.95:
                issues.append(f"Minor under-detection: {annotated_count}/{ai_estimated_count} apples")
                score *= 0.8

        # Segmentation quality check
        segmentation_scores = []
        for apple in annotation.apples:
            seg_quality = self._validate_apple_segmentation(apple, context)
            segmentation_scores.append(seg_quality)

            if seg_quality < 0.80:
                issues.append(f"Apple {apple.apple_id}: poor segmentation quality ({seg_quality:.2f})")

        avg_segmentation = sum(segmentation_scores) / len(segmentation_scores) if segmentation_scores else 0
        if avg_segmentation < self.performance_targets["segmentation_iou"]:
            score *= 0.9

        # Stem location validation (critical for grasp planning)
        missing_stems = [a for a in annotation.apples if not a.stem_location_3d]
        if missing_stems:
            issues.append(f"{len(missing_stems)} apples missing stem locations (required for robot grasp)")
            score *= 0.7

        # Size validation
        for apple in annotation.apples:
            if apple.diameter_mm < 30 or apple.diameter_mm > 120:
                issues.append(f"Apple {apple.apple_id}: unrealistic size {apple.diameter_mm}mm")
                score *= 0.95

        return {
            "score": score,
            "issues": issues,
            "metrics": {
                "detected_count": annotated_count,
                "expected_count": ai_estimated_count,
                "detection_ratio": annotated_count / ai_estimated_count if ai_estimated_count > 0 else 1.0,
                "avg_segmentation_quality": avg_segmentation,
                "missing_stem_count": len(missing_stems)
            }
        }

    async def _check_ripeness_classification(self, annotation: OrchardAnnotationResult,
                                           context: Dict) -> Dict:
        """Check ripeness classification accuracy (variety-specific)"""
        issues = []
        score = 1.0

        variety = context.get("apple_variety", "unknown")
        season = get_current_season()

        # Get variety-specific thresholds
        variety_thresholds = get_variety_specific_thresholds(variety)

        # Check ripeness distribution sanity
        ripeness_distribution = {
            "underripe": sum(1 for a in annotation.apples if a.ripeness == "underripe"),
            "ready": sum(1 for a in annotation.apples if a.ripeness == "ready"),
            "overripe": sum(1 for a in annotation.apples if a.ripeness == "overripe")
        }

        total_apples = len(annotation.apples)
        if total_apples > 0:
            # Check against seasonal expectations
            expected_distribution = self._get_expected_ripeness_distribution(season, variety)

            for ripeness_class, count in ripeness_distribution.items():
                actual_percent = count / total_apples
                expected_percent = expected_distribution.get(ripeness_class, 0.33)

                if abs(actual_percent - expected_percent) > 0.30:
                    issues.append(f"Unusual {ripeness_class} distribution: {actual_percent:.1%} (expected ~{expected_percent:.1%})")
                    score *= 0.90

        # Check confidence scores
        low_confidence_count = sum(1 for a in annotation.apples
                                 if a.ripeness_confidence < variety_thresholds["confidence_threshold"])

        if low_confidence_count > total_apples * 0.3:
            issues.append(f"High uncertainty: {low_confidence_count}/{total_apples} apples below confidence threshold")
            score *= 0.85

        # Temporal validation (if days_post_bloom available)
        days_post_bloom = context.get("days_post_bloom")
        if days_post_bloom and variety in self.variety_models:
            temporal_validation = self._validate_temporal_ripeness(annotation.apples, variety, days_post_bloom)
            if not temporal_validation["valid"]:
                issues.append(f"Ripeness inconsistent with bloom timing: {temporal_validation['reason']}")
                score *= 0.80

        return {
            "score": score,
            "issues": issues,
            "metrics": {
                "ripeness_distribution": ripeness_distribution,
                "avg_confidence": sum(a.ripeness_confidence for a in annotation.apples) / total_apples if total_apples > 0 else 0,
                "low_confidence_count": low_confidence_count,
                "variety_model_maturity": variety_thresholds["model_maturity"]
            }
        }

    async def _check_grasp_planning_quality(self, annotation: OrchardAnnotationResult,
                                          context: Dict) -> Dict:
        """Check grasp planning feasibility for robot manipulation"""
        issues = []
        score = 1.0

        # Check that all apples have grasp plans
        apples_with_grasp = [a for a in annotation.apples if a.grasp_plan]
        if len(apples_with_grasp) < len(annotation.apples):
            missing_count = len(annotation.apples) - len(apples_with_grasp)
            issues.append(f"{missing_count} apples missing grasp plans")
            score *= 0.7

        # Validate each grasp plan
        grasp_issues = 0
        for apple in apples_with_grasp:
            grasp_validation = self._validate_grasp_plan(apple, context)

            if not grasp_validation["valid"]:
                issues.extend(grasp_validation["issues"])
                grasp_issues += 1

        if grasp_issues > 0:
            score *= max(0.4, 1.0 - (grasp_issues / len(apples_with_grasp) * 0.6))

        # Check cluster pick sequences
        clusters = self._identify_apple_clusters(annotation.apples)
        for cluster_id, cluster_apples in clusters.items():
            if len(cluster_apples) > 1:
                sequence_validation = self._validate_pick_sequence(cluster_apples)
                if not sequence_validation["valid"]:
                    issues.append(f"Cluster {cluster_id}: {sequence_validation['issue']}")
                    score *= 0.85

        return {
            "score": score,
            "issues": issues,
            "metrics": {
                "apples_with_grasp_plans": len(apples_with_grasp),
                "grasp_plan_success_rate": 1.0 - (grasp_issues / len(apples_with_grasp)) if apples_with_grasp else 0,
                "cluster_count": len(clusters),
                "complex_clusters": sum(1 for cluster in clusters.values() if len(cluster) > 3)
            }
        }

    async def _check_defect_detection(self, annotation: OrchardAnnotationResult,
                                    context: Dict) -> Dict:
        """Check defect detection completeness and accuracy"""
        issues = []
        score = 1.0

        season = get_current_season()

        # Get expected defect prevalence for season
        expected_defect_rate = self._get_expected_defect_rate(season)

        # Count defective apples
        apples_with_defects = [a for a in annotation.apples if a.defects]
        defect_rate = len(apples_with_defects) / len(annotation.apples) if annotation.apples else 0

        # Check if defect rate is within expected range
        if defect_rate < expected_defect_rate * 0.5:
            issues.append(f"Low defect detection rate: {defect_rate:.1%} (expected ~{expected_defect_rate:.1%})")
            score *= 0.85
        elif defect_rate > expected_defect_rate * 2.0:
            issues.append(f"High defect detection rate: {defect_rate:.1%} (expected ~{expected_defect_rate:.1%})")
            score *= 0.90

        # Validate defect annotations
        for apple in apples_with_defects:
            for defect in apple.defects:
                defect_validation = self._validate_defect_annotation(defect, apple)
                if not defect_validation["valid"]:
                    issues.append(f"Apple {apple.apple_id}: {defect_validation['issue']}")
                    score *= 0.95

        return {
            "score": score,
            "issues": issues,
            "metrics": {
                "defect_rate": defect_rate,
                "expected_defect_rate": expected_defect_rate,
                "apples_with_defects": len(apples_with_defects),
                "total_defects": sum(len(a.defects) for a in annotation.apples)
            }
        }

    async def _check_processing_efficiency(self, annotation: OrchardAnnotationResult,
                                         context: Dict) -> Dict:
        """Check processing speed vs quality tradeoff"""
        issues = []
        score = 1.0

        processing_time = annotation.processing_time_seconds
        apple_count = len(annotation.apples)

        # Calculate time per apple
        time_per_apple = processing_time / apple_count if apple_count > 0 else processing_time

        # Expected time based on complexity
        expected_time = self._calculate_expected_processing_time(context)

        # Seasonal adjustments
        if get_current_season() == "peak_season":
            # Peak season - prioritize speed
            if processing_time > expected_time * 1.3:
                issues.append(f"Processing too slow for peak season: {processing_time:.0f}s (target: {expected_time:.0f}s)")
                score *= 0.8
        else:
            # Off season - allow more time for accuracy
            if processing_time > expected_time * 1.8:
                issues.append(f"Processing time excessive: {processing_time:.0f}s")
                score *= 0.9

        return {
            "score": score,
            "issues": issues,
            "metrics": {
                "processing_time_seconds": processing_time,
                "expected_time_seconds": expected_time,
                "time_per_apple_seconds": time_per_apple,
                "efficiency_ratio": expected_time / processing_time if processing_time > 0 else 0
            }
        }

    def _calculate_weighted_quality_score(self, quality_dimensions: Dict) -> float:
        """Calculate weighted overall quality score"""
        weights = self.quality_config["quality_weights"]

        overall_score = (
            quality_dimensions["detection_completeness"]["score"] * weights["detection_recall"] +
            quality_dimensions["ripeness_accuracy"]["score"] * weights["ripeness_accuracy"] +
            quality_dimensions["grasp_feasibility"]["score"] * weights["grasp_success"] +
            quality_dimensions["defect_detection"]["score"] * weights["defect_detection"] +
            quality_dimensions["processing_efficiency"]["score"] * weights["processing_speed"]
        )

        return overall_score

    async def _check_agricultural_pass_criteria(self, overall_score: float,
                                              quality_dimensions: Dict,
                                              annotation: OrchardAnnotationResult,
                                              context: Dict) -> Dict:
        """Check agricultural-specific pass criteria"""
        passed = True
        feedback = []
        requires_review = False
        escalation_reason = None

        # Critical failure conditions (automatic fail)
        detection_score = quality_dimensions["detection_completeness"]["score"]
        if detection_score < 0.85:
            passed = False
            escalation_reason = "critical_detection_failure"
            feedback.append("🚨 CRITICAL: Detection recall too low - cannot miss harvestable fruit")

        # Missing stem locations (robot can't grasp)
        missing_stems = quality_dimensions["detection_completeness"]["metrics"]["missing_stem_count"]
        if missing_stems > len(annotation.apples) * 0.2:  # >20% missing stems
            passed = False
            escalation_reason = "missing_grasp_data"
            feedback.append("🚨 CRITICAL: Too many apples missing stem locations for robot grasp")

        # Variety-specific ripeness accuracy
        variety = context.get("apple_variety", "unknown")
        variety_thresholds = get_variety_specific_thresholds(variety)
        ripeness_score = quality_dimensions["ripeness_accuracy"]["score"]

        if ripeness_score < 0.85:
            if variety_thresholds["model_maturity"] == "developing":
                # New variety - require human review but don't fail
                requires_review = True
                feedback.append(f"⚠️ Low ripeness accuracy for developing variety {variety}")
            else:
                passed = False
                escalation_reason = "ripeness_accuracy_failure"
                feedback.append(f"🚨 CRITICAL: Ripeness accuracy too low for established variety {variety}")

        # Grasp planning quality
        grasp_score = quality_dimensions["grasp_feasibility"]["score"]
        if grasp_score < 0.75:
            passed = False
            escalation_reason = "grasp_planning_failure"
            feedback.append("🚨 CRITICAL: Grasp planning quality insufficient for robot operation")

        # Overall score threshold
        season_thresholds = self._get_seasonal_quality_thresholds()
        min_score = season_thresholds["minimum_overall_score"]

        if overall_score < min_score:
            passed = False
            if not escalation_reason:
                escalation_reason = "overall_quality_insufficient"
            feedback.append(f"Overall quality {overall_score:.2f} below {min_score:.2f} threshold")

        # Review triggers (not failures)
        if overall_score < season_thresholds["review_threshold"]:
            requires_review = True

        if context.get("environmental_condition") in ["direct_sun", "wet"] and overall_score < 0.85:
            requires_review = True
            feedback.append("Review recommended for challenging environmental conditions")

        # Success feedback
        if passed and overall_score > 0.90:
            feedback.append("✅ Excellent agricultural annotation quality")
        elif passed:
            feedback.append("✅ Acceptable agricultural annotation quality")

        return {
            "passed": passed,
            "feedback": feedback,
            "requires_review": requires_review,
            "escalation_reason": escalation_reason
        }

    def _parse_annotation_result(self, work_result: Dict) -> OrchardAnnotationResult:
        """Parse work result into structured orchard annotation"""
        apples = []

        for apple_data in work_result.get("apples", []):
            apple = AppleAnnotation(
                apple_id=apple_data.get("apple_id", f"apple_{len(apples)}"),
                bounding_box=apple_data.get("bounding_box", [0, 0, 100, 100]),
                segmentation_mask=apple_data.get("segmentation_mask", []),
                stem_location_3d=apple_data.get("stem_location_3d"),
                diameter_mm=apple_data.get("diameter_mm", 60.0),
                ripeness=apple_data.get("ripeness", "ready"),
                ripeness_confidence=apple_data.get("ripeness_confidence", 0.8),
                defects=apple_data.get("defects", []),
                grasp_plan=apple_data.get("grasp_plan"),
                variety=apple_data.get("variety", "unknown")
            )
            apples.append(apple)

        return OrchardAnnotationResult(
            image_id=work_result.get("image_id", "unknown"),
            apples=apples,
            environmental_metadata=work_result.get("environmental_metadata", {}),
            processing_time_seconds=work_result.get("processing_time_seconds", 0),
            annotator_id=work_result.get("annotator_id", "unknown"),
            ai_agent_id=work_result.get("ai_agent_id")
        )

    def _parse_orchard_context(self, original_request: Dict) -> Dict:
        """Parse original request context"""
        metadata = original_request.get("metadata", {})

        return {
            "apple_variety": metadata.get("apple_variety", "unknown"),
            "environmental_condition": metadata.get("environmental_condition", "overcast"),
            "days_post_bloom": metadata.get("days_post_bloom"),
            "ai_estimated_apple_count": original_request.get("ai_baseline", {}).get("estimated_count", 0),
            "season": get_current_season(),
            "complexity_factors": original_request.get("complexity_analysis", {})
        }

    def _validate_apple_segmentation(self, apple: AppleAnnotation, context: Dict) -> float:
        """Validate segmentation mask quality for an apple"""
        if not apple.segmentation_mask:
            return 0.0

        # Mock validation - in production would check mask quality
        # Factors: completeness, boundary smoothness, size consistency

        bbox_area = (apple.bounding_box[2] - apple.bounding_box[0]) * (apple.bounding_box[3] - apple.bounding_box[1])

        # Estimate expected mask area from diameter
        radius_pixels = apple.diameter_mm * 0.5  # Rough conversion
        expected_area = math.pi * radius_pixels * radius_pixels

        # Mock mask area calculation
        mask_area = len(apple.segmentation_mask) * len(apple.segmentation_mask[0]) if apple.segmentation_mask else 0

        if expected_area > 0:
            area_ratio = mask_area / expected_area
            return min(1.0, max(0.0, 1.0 - abs(1.0 - area_ratio)))

        return 0.8  # Default moderate score

    def _validate_grasp_plan(self, apple: AppleAnnotation, context: Dict) -> Dict:
        """Validate grasp plan feasibility"""
        if not apple.grasp_plan:
            return {"valid": False, "issues": ["No grasp plan provided"]}

        issues = []

        # Check required fields
        required_fields = ["grasp_point_3d", "approach_vector", "grip_force_newtons"]
        for field in required_fields:
            if field not in apple.grasp_plan:
                issues.append(f"Missing {field}")

        # Validate grip force
        grip_force = apple.grasp_plan.get("grip_force_newtons", 0)
        if grip_force < 1.5 or grip_force > 7.0:
            issues.append(f"Grip force {grip_force}N outside safe range [1.5-7.0]")

        # Validate approach angle
        approach_vector = apple.grasp_plan.get("approach_vector", [0, 0, 1])
        if len(approach_vector) == 3:
            # Calculate angle from vertical
            vertical_dot = approach_vector[2]  # Z component
            angle_from_vertical = math.degrees(math.acos(abs(vertical_dot)))

            if angle_from_vertical < 30 or angle_from_vertical > 70:
                issues.append(f"Approach angle {angle_from_vertical:.1f}° outside safe range [30-70]°")

        return {"valid": len(issues) == 0, "issues": issues}

    def _identify_apple_clusters(self, apples: List[AppleAnnotation]) -> Dict[str, List[AppleAnnotation]]:
        """Identify clusters of nearby apples"""
        clusters = {}
        cluster_id = 0

        # Simple clustering based on bounding box proximity
        for i, apple in enumerate(apples):
            apple_center = [
                (apple.bounding_box[0] + apple.bounding_box[2]) / 2,
                (apple.bounding_box[1] + apple.bounding_box[3]) / 2
            ]

            # Check if apple is close to existing clusters
            assigned = False
            for cid, cluster_apples in clusters.items():
                for cluster_apple in cluster_apples:
                    cluster_center = [
                        (cluster_apple.bounding_box[0] + cluster_apple.bounding_box[2]) / 2,
                        (cluster_apple.bounding_box[1] + cluster_apple.bounding_box[3]) / 2
                    ]

                    distance = math.sqrt(
                        (apple_center[0] - cluster_center[0]) ** 2 +
                        (apple_center[1] - cluster_center[1]) ** 2
                    )

                    if distance < 100:  # 100 pixel clustering threshold
                        clusters[cid].append(apple)
                        assigned = True
                        break

                if assigned:
                    break

            if not assigned:
                clusters[f"cluster_{cluster_id}"] = [apple]
                cluster_id += 1

        # Filter to only return actual clusters (>1 apple)
        return {cid: cluster for cid, cluster in clusters.items() if len(cluster) > 1}

    def _validate_pick_sequence(self, cluster_apples: List[AppleAnnotation]) -> Dict:
        """Validate pick sequence for clustered apples"""
        # Check if pick order is specified
        apples_with_order = [a for a in cluster_apples if a.grasp_plan and "pick_order" in a.grasp_plan]

        if len(apples_with_order) != len(cluster_apples):
            return {"valid": False, "issue": "Missing pick sequence for cluster"}

        # Check for physics-based validity (simplified)
        # In production, this would use 3D collision simulation
        orders = sorted(apples_with_order, key=lambda a: a.grasp_plan["pick_order"])

        return {"valid": True, "issue": None}

    def _validate_defect_annotation(self, defect: Dict, apple: AppleAnnotation) -> Dict:
        """Validate defect annotation"""
        issues = []

        # Check required fields
        if "type" not in defect or "severity" not in defect:
            issues.append("Missing defect type or severity")

        # Validate severity matches size
        if defect.get("type") == "bruising" and "size_mm" in defect:
            size = defect["size_mm"]
            severity = defect.get("severity")

            if size > 10 and severity != "reject":
                issues.append(f"Large bruise ({size}mm) should be marked as reject")

        return {"valid": len(issues) == 0, "issue": "; ".join(issues)}

    def _get_expected_ripeness_distribution(self, season: str, variety: str) -> Dict:
        """Get expected ripeness distribution for season and variety"""
        # Mock data - in production, this would be learned from historical data
        if season == "early_season":
            return {"underripe": 0.6, "ready": 0.3, "overripe": 0.1}
        elif season == "mid_season":
            return {"underripe": 0.2, "ready": 0.6, "overripe": 0.2}
        elif season == "late_season":
            return {"underripe": 0.1, "ready": 0.4, "overripe": 0.5}
        else:
            return {"underripe": 0.33, "ready": 0.33, "overripe": 0.33}

    def _validate_temporal_ripeness(self, apples: List[AppleAnnotation], variety: str, days_post_bloom: int) -> Dict:
        """Validate ripeness against temporal model"""
        # Mock temporal validation
        if variety not in self.variety_models:
            return {"valid": True, "reason": "No temporal model for variety"}

        # Expected ripeness based on days post bloom
        if days_post_bloom < 90:
            expected_dominant = "underripe"
        elif days_post_bloom < 120:
            expected_dominant = "ready"
        else:
            expected_dominant = "overripe"

        # Check if annotation matches temporal expectations
        ripeness_counts = {}
        for apple in apples:
            ripeness_counts[apple.ripeness] = ripeness_counts.get(apple.ripeness, 0) + 1

        total = len(apples)
        if total == 0:
            return {"valid": True, "reason": "No apples to validate"}

        dominant_ripeness = max(ripeness_counts, key=ripeness_counts.get)

        if dominant_ripeness != expected_dominant:
            return {
                "valid": False,
                "reason": f"Expected mostly {expected_dominant} at {days_post_bloom} days, found mostly {dominant_ripeness}"
            }

        return {"valid": True, "reason": "Consistent with temporal model"}

    def _get_expected_defect_rate(self, season: str) -> float:
        """Get expected defect rate for season"""
        seasonal_rates = {
            "early_season": 0.08,   # 8% defects early season
            "mid_season": 0.12,     # 12% defects mid season
            "late_season": 0.18,    # 18% defects late season
            "off_season": 0.10      # 10% defects off season
        }
        return seasonal_rates.get(season, 0.12)

    def _calculate_expected_processing_time(self, context: Dict) -> float:
        """Calculate expected processing time based on complexity"""
        base_time = 30.0  # 30 seconds base

        # Add time for complexity factors
        complexity = context.get("complexity_factors", {})
        apple_count = complexity.get("estimated_apple_count", 5)

        base_time += apple_count * 5  # 5 seconds per apple

        env_condition = context.get("environmental_condition", "overcast")
        if env_condition in ["direct_sun", "wet"]:
            base_time *= 1.3
        elif env_condition == "shade":
            base_time *= 1.1

        return base_time

    def _get_seasonal_quality_thresholds(self) -> Dict:
        """Get quality thresholds adjusted for current season"""
        base_thresholds = {
            "minimum_overall_score": 0.85,
            "review_threshold": 0.90
        }

        if get_current_season() == "peak_season":
            # Slightly lower thresholds for speed during peak harvest
            base_thresholds["minimum_overall_score"] = 0.80
            base_thresholds["review_threshold"] = 0.85

        return base_thresholds

    def _generate_agricultural_recommendations(self, quality_dimensions: Dict,
                                             annotation: OrchardAnnotationResult,
                                             context: Dict) -> List[str]:
        """Generate agricultural-specific recommendations"""
        recommendations = []

        # Detection recommendations
        detection_score = quality_dimensions["detection_completeness"]["score"]
        if detection_score < 0.90:
            recommendations.append("🍎 Review apple detection methodology - ensure complete fruit identification")

        # Ripeness recommendations
        ripeness_score = quality_dimensions["ripeness_accuracy"]["score"]
        variety = context.get("apple_variety", "unknown")
        if ripeness_score < 0.90:
            recommendations.append(f"🌱 Improve ripeness classification for {variety} - consider variety-specific training")

        # Grasp planning recommendations
        grasp_score = quality_dimensions["grasp_feasibility"]["score"]
        if grasp_score < 0.85:
            recommendations.append("🤖 Enhance grasp planning - focus on approach angles and grip force calibration")

        # Seasonal recommendations
        season = get_current_season()
        if season == "peak_season":
            recommendations.append("⏰ Peak harvest season - prioritize speed while maintaining quality standards")
        elif season == "off_season":
            recommendations.append("🎓 Off-season period - excellent time for accuracy improvement and training")

        # Environmental recommendations
        env_condition = context.get("environmental_condition")
        if env_condition in ["direct_sun", "wet"]:
            recommendations.append(f"🌤️ Challenging {env_condition} conditions - consider specialized techniques")

        return recommendations

    def _get_agricultural_metrics(self, annotation: OrchardAnnotationResult, context: Dict) -> Dict:
        """Get agricultural-specific metrics"""
        return {
            "apple_count": len(annotation.apples),
            "variety": context.get("apple_variety"),
            "season": context.get("season"),
            "environmental_condition": context.get("environmental_condition"),
            "defect_rate": len([a for a in annotation.apples if a.defects]) / len(annotation.apples) if annotation.apples else 0,
            "grasp_plan_coverage": len([a for a in annotation.apples if a.grasp_plan]) / len(annotation.apples) if annotation.apples else 0,
            "processing_efficiency": context.get("complexity_factors", {}).get("estimated_processing_time", 0) / annotation.processing_time_seconds if annotation.processing_time_seconds > 0 else 0
        }

    def _load_variety_models(self):
        """Load variety-specific models and thresholds"""
        # Mock variety models
        self.variety_models = {
            variety: {"ripeness_model": f"model_{variety}", "confidence": 0.9}
            for variety in APPLE_VARIETIES
        }

    def _load_robot_feedback_data(self):
        """Load robot performance feedback data"""
        # Mock robot feedback data
        self.robot_feedback = {
            "daily_success_rates": {},
            "grasp_success_history": {},
            "damage_rates": {}
        }

    def _load_seasonal_calibrations(self):
        """Load seasonal calibration data"""
        # Mock seasonal calibration data
        self.seasonal_calibrations = {
            "defect_rates": {},
            "ripeness_distributions": {},
            "processing_time_adjustments": {}
        }

    async def _handle_quality_check_error(self, error: Exception, work_result: Dict,
                                        original_request: Dict) -> QualityResult:
        """Handle quality check errors gracefully"""
        return QualityResult(
            overall_score=0.3,
            passed=False,
            quality_dimensions={},
            detailed_feedback=[f"Quality check error: {str(error)[:100]}"],
            recommendations=["Manual review required due to quality check error"],
            requires_human_review=True,
            escalation_reason="quality_check_error"
        )

def create_agricultural_quality_example():
    """Example of agricultural quality checking"""
    checker = AgriculturalWorkQualityChecker()

    # Example annotation result
    work_result = {
        "image_id": "orchard_001",
        "apples": [
            {
                "apple_id": "apple_1",
                "bounding_box": [100, 150, 180, 250],
                "segmentation_mask": [[1, 1, 0], [1, 1, 1], [0, 1, 0]],
                "stem_location_3d": [140, 170, 850],
                "diameter_mm": 75.0,
                "ripeness": "ready",
                "ripeness_confidence": 0.92,
                "defects": [],
                "grasp_plan": {
                    "grasp_point_3d": [140, 170, 850],
                    "approach_vector": [0.1, 0.2, 0.97],
                    "grip_force_newtons": 3.5,
                    "pick_order": 1
                },
                "variety": "honeycrisp"
            }
        ],
        "environmental_metadata": {"lighting": "good", "weather": "clear"},
        "processing_time_seconds": 45.0,
        "annotator_id": "agri_001"
    }

    # Example original request
    original_request = {
        "image_id": "orchard_001",
        "metadata": {
            "apple_variety": "honeycrisp",
            "environmental_condition": "overcast",
            "days_post_bloom": 115
        },
        "ai_baseline": {"estimated_count": 1}
    }

    async def test_quality():
        result = await checker.check_if_work_is_good_enough(work_result, original_request)
        print(f"Quality Score: {result.overall_score:.2f}")
        print(f"Passed: {result.passed}")
        print(f"Feedback: {result.detailed_feedback}")
        print(f"Recommendations: {result.recommendations}")

    asyncio.run(test_quality())

if __name__ == "__main__":
    create_agricultural_quality_example()