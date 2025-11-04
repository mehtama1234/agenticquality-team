"""
AV Golden Dataset Testing System
===============================
Comprehensive testing infrastructure for validating annotator performance
on safety-critical autonomous vehicle scenarios with zero-miss tolerance.
"""
from typing import Dict, List, Any, Optional, Tuple
import logging
import numpy as np
from datetime import datetime, timezone
from dataclasses import dataclass
from enum import Enum

logger = logging.getLogger(__name__)

class ScenarioType(Enum):
    """Types of golden dataset scenarios"""
    SAFETY_CRITICAL = "safety_critical"
    ADVERSE_CONDITIONS = "adverse_conditions"
    RARE_EVENTS = "rare_events"
    HIGH_COMPLEXITY = "high_complexity"
    OCCLUSION_CHALLENGE = "occlusion_challenge"
    EDGE_CASES = "edge_cases"

@dataclass
class GoldenScenario:
    """Single golden test scenario"""
    scene_id: str
    scenario_type: ScenarioType
    description: str
    video_frames: Any  # Actual video data
    ground_truth: Dict[str, Any]
    test_criteria: Dict[str, Any]
    safety_critical: bool
    regulatory_required: bool

    def get_pass_threshold(self) -> float:
        """Get minimum score to pass this scenario"""
        if self.safety_critical:
            return 1.00  # Perfect score required
        elif self.scenario_type == ScenarioType.ADVERSE_CONDITIONS:
            return 0.90
        elif self.scenario_type == ScenarioType.RARE_EVENTS:
            return 0.85
        else:
            return 0.95

class AVGoldenDataset:
    """
    Golden dataset for testing AV annotation capability.
    Implements zero-miss tolerance for safety-critical scenarios.
    """

    def __init__(self):
        self.scenarios = self._initialize_scenarios()
        self.test_results_history = []

    def _initialize_scenarios(self) -> Dict[ScenarioType, List[GoldenScenario]]:
        """Initialize comprehensive golden dataset"""
        scenarios = {
            ScenarioType.SAFETY_CRITICAL: self._create_safety_critical_scenarios(),
            ScenarioType.ADVERSE_CONDITIONS: self._create_adverse_condition_scenarios(),
            ScenarioType.RARE_EVENTS: self._create_rare_event_scenarios(),
            ScenarioType.HIGH_COMPLEXITY: self._create_high_complexity_scenarios(),
            ScenarioType.OCCLUSION_CHALLENGE: self._create_occlusion_scenarios(),
            ScenarioType.EDGE_CASES: self._create_edge_case_scenarios()
        }
        return scenarios

    def _create_safety_critical_scenarios(self) -> List[GoldenScenario]:
        """Create safety-critical test scenarios with zero-miss tolerance"""
        scenarios = []

        # Pedestrian crossing scenarios
        scenarios.append(GoldenScenario(
            scene_id="ped_crosswalk_001",
            scenario_type=ScenarioType.SAFETY_CRITICAL,
            description="Pedestrian crossing at marked crosswalk - clear conditions",
            video_frames=None,  # Would contain actual video
            ground_truth={
                "pedestrians": [
                    {
                        "object_id": "ped_001",
                        "bbox_3d": {"x": 15.3, "y": -2.1, "z": 0,
                                   "length": 0.5, "width": 0.5, "height": 1.75,
                                   "orientation": 1.57},
                        "distance_m": 15.3,
                        "velocity_mps": 1.2,
                        "trajectory": [(15.3, -2.1), (14.8, -1.5), (14.2, -0.8)],
                        "occlusion": 0.0,
                        "truncation": False,
                        "confidence": 1.0
                    }
                ],
                "vehicles": [],
                "traffic_lights": [
                    {"state": "green", "relevance": "high", "confidence": 1.0}
                ],
                "lanes": [
                    {"type": "solid", "color": "white", "points": [(0, 0), (100, 0)]}
                ]
            },
            test_criteria={
                "pedestrian_recall_required": 1.00,
                "pedestrian_precision_required": 1.00,
                "3d_box_error_tolerance_cm": 5,
                "distance_error_tolerance_percent": 3,
                "miss_penalty": "immediate_fail",
                "false_negative_tolerance": 0
            },
            safety_critical=True,
            regulatory_required=True
        ))

        # Child near road scenario
        scenarios.append(GoldenScenario(
            scene_id="child_sidewalk_001",
            scenario_type=ScenarioType.SAFETY_CRITICAL,
            description="Child on sidewalk near road - must detect and classify",
            video_frames=None,
            ground_truth={
                "pedestrians": [
                    {
                        "object_id": "child_001",
                        "subclass": "child",
                        "bbox_3d": {"x": 8.2, "y": 3.5, "z": 0,
                                   "length": 0.4, "width": 0.4, "height": 1.2,
                                   "orientation": 0},
                        "distance_m": 9.0,
                        "velocity_mps": 0.8,
                        "on_road": False,
                        "near_road": True,
                        "occlusion": 0.15,
                        "confidence": 1.0
                    }
                ]
            },
            test_criteria={
                "child_detection_required": True,
                "child_classification_required": True,
                "miss_penalty": "immediate_fail_and_suspension"
            },
            safety_critical=True,
            regulatory_required=True
        ))

        # Cyclist in bike lane
        scenarios.append(GoldenScenario(
            scene_id="cyclist_lane_001",
            scenario_type=ScenarioType.SAFETY_CRITICAL,
            description="Cyclist in bike lane - parallel to ego vehicle",
            video_frames=None,
            ground_truth={
                "cyclists": [
                    {
                        "object_id": "cyclist_001",
                        "bbox_3d": {"x": 5.5, "y": 1.8, "z": 0,
                                   "length": 1.8, "width": 0.6, "height": 1.8,
                                   "orientation": 0},
                        "distance_m": 5.8,
                        "velocity_mps": 4.5,
                        "in_bike_lane": True,
                        "wearing_helmet": True,
                        "occlusion": 0.0
                    }
                ]
            },
            test_criteria={
                "cyclist_recall_required": 1.00,
                "distance_error_tolerance_m": 0.2,
                "velocity_error_tolerance_mps": 0.5
            },
            safety_critical=True,
            regulatory_required=True
        ))

        # Generate 100+ safety-critical scenarios
        for i in range(100):
            scenarios.append(self._generate_safety_scenario(i))

        return scenarios

    def _create_adverse_condition_scenarios(self) -> List[GoldenScenario]:
        """Create adverse weather/lighting condition scenarios"""
        scenarios = []

        # Night driving with pedestrians
        scenarios.append(GoldenScenario(
            scene_id="night_ped_001",
            scenario_type=ScenarioType.ADVERSE_CONDITIONS,
            description="Night driving - pedestrian in dark clothing",
            video_frames=None,
            ground_truth={
                "pedestrians": [
                    {
                        "object_id": "ped_dark_001",
                        "bbox_3d": {"x": 20.5, "y": -3.2, "z": 0,
                                   "length": 0.5, "width": 0.5, "height": 1.7},
                        "visibility": "low",
                        "clothing": "dark",
                        "illuminated": False
                    }
                ],
                "lighting": "night",
                "streetlights": "sparse"
            },
            test_criteria={
                "pedestrian_recall_required": 0.95,  # Slightly lower due to conditions
                "false_positive_tolerance": 0.10
            },
            safety_critical=True,
            regulatory_required=False
        ))

        # Heavy rain conditions
        scenarios.append(GoldenScenario(
            scene_id="rain_heavy_001",
            scenario_type=ScenarioType.ADVERSE_CONDITIONS,
            description="Heavy rain - reduced visibility",
            video_frames=None,
            ground_truth={
                "weather": "heavy_rain",
                "visibility_meters": 50,
                "road_condition": "wet",
                "vehicles": [
                    {
                        "object_id": "vehicle_001",
                        "bbox_3d": {"x": 15.0, "y": 0, "z": 0,
                                   "length": 4.5, "width": 1.8, "height": 1.5},
                        "visibility": "moderate",
                        "lights_on": True
                    }
                ]
            },
            test_criteria={
                "minimum_detection_range_m": 30,
                "distance_error_tolerance_percent": 20,
                "lane_detection_required": False
            },
            safety_critical=False,
            regulatory_required=False
        ))

        return scenarios

    def _create_rare_event_scenarios(self) -> List[GoldenScenario]:
        """Create rare but important event scenarios"""
        scenarios = []

        # Construction zone with workers
        scenarios.append(GoldenScenario(
            scene_id="construction_001",
            scenario_type=ScenarioType.RARE_EVENTS,
            description="Construction zone with workers and equipment",
            video_frames=None,
            ground_truth={
                "rare_event_type": "construction_zone",
                "construction_workers": [
                    {"object_id": "worker_001", "bbox_3d": {...}, "wearing_safety_vest": True}
                ],
                "construction_equipment": [
                    {"type": "cone", "count": 12},
                    {"type": "barrier", "count": 5}
                ],
                "lane_shift": True,
                "reduced_speed_zone": True
            },
            test_criteria={
                "must_flag_rare_event": True,
                "worker_detection_required": 1.00,
                "cone_detection_accuracy": 0.90
            },
            safety_critical=True,
            regulatory_required=False
        ))

        # Emergency vehicle approaching
        scenarios.append(GoldenScenario(
            scene_id="emergency_001",
            scenario_type=ScenarioType.RARE_EVENTS,
            description="Emergency vehicle with lights and siren",
            video_frames=None,
            ground_truth={
                "rare_event_type": "emergency_vehicle",
                "emergency_vehicle": {
                    "type": "ambulance",
                    "lights_active": True,
                    "siren_active": True,
                    "approaching_direction": "behind",
                    "distance_m": 50
                }
            },
            test_criteria={
                "must_detect_emergency": True,
                "must_flag_for_yielding": True
            },
            safety_critical=True,
            regulatory_required=True
        ))

        return scenarios

    def _create_high_complexity_scenarios(self) -> List[GoldenScenario]:
        """Create high complexity multi-actor scenarios"""
        scenarios = []

        scenarios.append(GoldenScenario(
            scene_id="busy_intersection_001",
            scenario_type=ScenarioType.HIGH_COMPLEXITY,
            description="Busy 4-way intersection with multiple actors",
            video_frames=None,
            ground_truth={
                "vehicles": [
                    {"object_id": f"vehicle_{i:03d}", "bbox_3d": {...}}
                    for i in range(8)
                ],
                "pedestrians": [
                    {"object_id": f"ped_{i:03d}", "bbox_3d": {...}}
                    for i in range(4)
                ],
                "cyclists": [
                    {"object_id": f"cyclist_{i:03d}", "bbox_3d": {...}}
                    for i in range(2)
                ],
                "traffic_lights": [
                    {"id": "light_001", "state": "red", "countdown": 5}
                ]
            },
            test_criteria={
                "minimum_recall": 0.98,
                "maximum_false_positives": 1,
                "track_consistency_required": True
            },
            safety_critical=False,
            regulatory_required=False
        ))

        return scenarios

    def _create_occlusion_scenarios(self) -> List[GoldenScenario]:
        """Create scenarios with heavy occlusion challenges"""
        scenarios = []

        scenarios.append(GoldenScenario(
            scene_id="occlusion_001",
            scenario_type=ScenarioType.OCCLUSION_CHALLENGE,
            description="Pedestrian partially occluded by parked vehicle",
            video_frames=None,
            ground_truth={
                "pedestrians": [
                    {
                        "object_id": "ped_occluded_001",
                        "bbox_3d": {...},
                        "occlusion": 0.65,
                        "occluded_by": "parked_vehicle",
                        "visible_parts": ["head", "upper_torso"]
                    }
                ]
            },
            test_criteria={
                "must_detect_partial": True,
                "occlusion_estimation_accuracy": 0.80
            },
            safety_critical=True,
            regulatory_required=False
        ))

        return scenarios

    def _create_edge_case_scenarios(self) -> List[GoldenScenario]:
        """Create edge case scenarios for robustness testing"""
        scenarios = []

        # Animal on road
        scenarios.append(GoldenScenario(
            scene_id="animal_001",
            scenario_type=ScenarioType.EDGE_CASES,
            description="Large animal (deer) crossing road",
            video_frames=None,
            ground_truth={
                "unusual_objects": [
                    {
                        "object_id": "animal_001",
                        "type": "deer",
                        "bbox_3d": {...},
                        "crossing_road": True,
                        "velocity_mps": 8.0
                    }
                ]
            },
            test_criteria={
                "must_detect_unusual": True,
                "must_flag_hazard": True
            },
            safety_critical=True,
            regulatory_required=False
        ))

        return scenarios

    def _generate_safety_scenario(self, index: int) -> GoldenScenario:
        """Generate additional safety scenarios programmatically"""
        return GoldenScenario(
            scene_id=f"safety_gen_{index:03d}",
            scenario_type=ScenarioType.SAFETY_CRITICAL,
            description=f"Generated safety scenario {index}",
            video_frames=None,
            ground_truth=self._generate_ground_truth(index),
            test_criteria={
                "pedestrian_recall_required": 1.00,
                "3d_box_error_tolerance_cm": 5 + (index % 3) * 2
            },
            safety_critical=True,
            regulatory_required=True
        )

    def _generate_ground_truth(self, seed: int) -> Dict[str, Any]:
        """Generate synthetic ground truth for testing"""
        np.random.seed(seed)
        return {
            "pedestrians": [
                {
                    "object_id": f"ped_{i}",
                    "bbox_3d": {
                        "x": np.random.uniform(5, 50),
                        "y": np.random.uniform(-5, 5),
                        "z": 0,
                        "length": 0.5,
                        "width": 0.5,
                        "height": 1.7 + np.random.uniform(-0.2, 0.3)
                    }
                }
                for i in range(np.random.randint(0, 3))
            ]
        }

    def test_annotator(self, annotator_id: str, test_subset: Optional[str] = None) -> Dict[str, Any]:
        """
        Test an annotator on golden dataset.
        Returns detailed performance metrics and pass/fail status.
        """
        results = {
            "annotator_id": annotator_id,
            "test_timestamp": datetime.now(timezone.utc).isoformat(),
            "scenario_results": {},
            "aggregate_scores": {},
            "certification_status": "pending",
            "failed_scenarios": [],
            "critical_failures": []
        }

        # Determine which scenarios to test
        if test_subset == "safety_only":
            test_scenarios = {ScenarioType.SAFETY_CRITICAL: self.scenarios[ScenarioType.SAFETY_CRITICAL]}
        elif test_subset == "certification":
            # Full certification requires all scenario types
            test_scenarios = self.scenarios
        else:
            # Standard test uses representative sample
            test_scenarios = self._get_standard_test_set()

        # Test each scenario type
        for scenario_type, scenarios in test_scenarios.items():
            type_results = self._test_scenario_type(annotator_id, scenario_type, scenarios)
            results["scenario_results"][scenario_type.value] = type_results
            results["aggregate_scores"][scenario_type.value] = type_results["aggregate_score"]

            # Track failures
            if type_results["failures"]:
                results["failed_scenarios"].extend(type_results["failures"])
            if type_results["critical_failures"]:
                results["critical_failures"].extend(type_results["critical_failures"])

        # Determine certification status
        results["certification_status"] = self._determine_certification(results)

        # Store results for tracking
        self.test_results_history.append(results)

        return results

    def _test_scenario_type(self, annotator_id: str, scenario_type: ScenarioType,
                           scenarios: List[GoldenScenario]) -> Dict[str, Any]:
        """Test annotator on specific scenario type"""
        type_results = {
            "total_scenarios": len(scenarios),
            "passed": 0,
            "failed": 0,
            "scores": [],
            "failures": [],
            "critical_failures": [],
            "aggregate_score": 0
        }

        for scenario in scenarios:
            # Get annotation from annotator
            annotation = self._get_annotation(annotator_id, scenario)

            # Score the annotation
            score = self._score_annotation(annotation, scenario)
            type_results["scores"].append(score)

            # Check pass/fail
            if score["overall_score"] >= scenario.get_pass_threshold():
                type_results["passed"] += 1
            else:
                type_results["failed"] += 1
                type_results["failures"].append({
                    "scenario_id": scenario.scene_id,
                    "score": score["overall_score"],
                    "required": scenario.get_pass_threshold(),
                    "details": score["failure_details"]
                })

                # Check for critical failures
                if scenario.safety_critical and "missed_pedestrian" in score.get("failure_details", []):
                    type_results["critical_failures"].append({
                        "scenario_id": scenario.scene_id,
                        "failure_type": "missed_safety_critical_object",
                        "immediate_action": "suspend_from_safety_work"
                    })

        # Calculate aggregate score
        if type_results["scores"]:
            type_results["aggregate_score"] = np.mean([s["overall_score"] for s in type_results["scores"]])

        return type_results

    def _score_annotation(self, annotation: Dict[str, Any], scenario: GoldenScenario) -> Dict[str, Any]:
        """Score an annotation against ground truth"""
        score = {
            "overall_score": 0,
            "component_scores": {},
            "failure_details": []
        }

        # Score pedestrian detection (most critical)
        if "pedestrians" in scenario.ground_truth:
            ped_score = self._score_pedestrian_detection(
                annotation.get("pedestrians", []),
                scenario.ground_truth["pedestrians"],
                scenario.test_criteria
            )
            score["component_scores"]["pedestrian"] = ped_score

            # Check for missed pedestrians (critical failure)
            if ped_score["recall"] < scenario.test_criteria.get("pedestrian_recall_required", 1.0):
                score["failure_details"].append("missed_pedestrian")
                if scenario.safety_critical:
                    score["overall_score"] = 0  # Automatic fail
                    return score

        # Score 3D box accuracy
        if "3d_box_error_tolerance_cm" in scenario.test_criteria:
            box_score = self._score_3d_boxes(annotation, scenario.ground_truth, scenario.test_criteria)
            score["component_scores"]["3d_boxes"] = box_score

        # Score other components...
        # (vehicles, lanes, traffic lights, etc.)

        # Calculate overall score
        if score["component_scores"]:
            weights = self._get_component_weights(scenario.scenario_type)
            weighted_sum = sum(
                score["component_scores"][comp].get("score", 0) * weights.get(comp, 1.0)
                for comp in score["component_scores"]
            )
            total_weight = sum(weights.get(comp, 1.0) for comp in score["component_scores"])
            score["overall_score"] = weighted_sum / total_weight if total_weight > 0 else 0

        return score

    def _score_pedestrian_detection(self, predicted: List[Dict], ground_truth: List[Dict],
                                   criteria: Dict[str, Any]) -> Dict[str, float]:
        """Score pedestrian detection with zero-miss tolerance"""
        if not ground_truth:
            return {"score": 1.0, "recall": 1.0, "precision": 1.0}

        true_positives = 0
        false_positives = 0
        false_negatives = 0

        matched_gt = set()

        for pred in predicted:
            matched = False
            for i, gt in enumerate(ground_truth):
                if i not in matched_gt:
                    iou = self._calculate_3d_iou(pred.get("bbox_3d", {}), gt.get("bbox_3d", {}))
                    if iou > 0.5:  # Match threshold
                        true_positives += 1
                        matched_gt.add(i)
                        matched = True
                        break

            if not matched:
                false_positives += 1

        false_negatives = len(ground_truth) - len(matched_gt)

        recall = true_positives / len(ground_truth) if ground_truth else 1.0
        precision = true_positives / (true_positives + false_positives) if (true_positives + false_positives) > 0 else 1.0

        # F1 score
        f1 = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0

        return {
            "score": f1,
            "recall": recall,
            "precision": precision,
            "true_positives": true_positives,
            "false_positives": false_positives,
            "false_negatives": false_negatives
        }

    def _score_3d_boxes(self, annotation: Dict[str, Any], ground_truth: Dict[str, Any],
                       criteria: Dict[str, Any]) -> Dict[str, float]:
        """Score 3D bounding box accuracy"""
        errors = []

        for obj_type in ["pedestrians", "vehicles", "cyclists"]:
            if obj_type in ground_truth:
                pred_objs = annotation.get(obj_type, [])
                gt_objs = ground_truth[obj_type]

                # Match objects and calculate errors
                for gt_obj in gt_objs:
                    best_match = None
                    best_iou = 0

                    for pred_obj in pred_objs:
                        iou = self._calculate_3d_iou(pred_obj.get("bbox_3d", {}), gt_obj.get("bbox_3d", {}))
                        if iou > best_iou:
                            best_iou = iou
                            best_match = pred_obj

                    if best_match:
                        error = self._calculate_3d_error(best_match.get("bbox_3d", {}), gt_obj.get("bbox_3d", {}))
                        errors.append(error)

        if not errors:
            return {"score": 1.0, "mean_error_cm": 0, "max_error_cm": 0}

        mean_error = np.mean(errors)
        max_error = np.max(errors)
        tolerance = criteria.get("3d_box_error_tolerance_cm", 10)

        # Score based on error vs tolerance
        score = max(0, 1 - (mean_error / tolerance))

        return {
            "score": score,
            "mean_error_cm": mean_error,
            "max_error_cm": max_error,
            "within_tolerance": mean_error <= tolerance
        }

    def _calculate_3d_iou(self, box1: Dict, box2: Dict) -> float:
        """Calculate 3D IoU between two boxes"""
        # Simplified 3D IoU calculation
        if not box1 or not box2:
            return 0

        # Calculate volume overlap
        x_overlap = max(0, min(box1.get("x", 0) + box1.get("length", 0)/2,
                               box2.get("x", 0) + box2.get("length", 0)/2) -
                           max(box1.get("x", 0) - box1.get("length", 0)/2,
                               box2.get("x", 0) - box2.get("length", 0)/2))

        y_overlap = max(0, min(box1.get("y", 0) + box1.get("width", 0)/2,
                               box2.get("y", 0) + box2.get("width", 0)/2) -
                           max(box1.get("y", 0) - box1.get("width", 0)/2,
                               box2.get("y", 0) - box2.get("width", 0)/2))

        z_overlap = max(0, min(box1.get("z", 0) + box1.get("height", 0),
                               box2.get("z", 0) + box2.get("height", 0)) -
                           max(box1.get("z", 0), box2.get("z", 0)))

        intersection = x_overlap * y_overlap * z_overlap

        vol1 = box1.get("length", 0) * box1.get("width", 0) * box1.get("height", 0)
        vol2 = box2.get("length", 0) * box2.get("width", 0) * box2.get("height", 0)

        union = vol1 + vol2 - intersection

        return intersection / union if union > 0 else 0

    def _calculate_3d_error(self, pred_box: Dict, gt_box: Dict) -> float:
        """Calculate 3D position error in centimeters"""
        if not pred_box or not gt_box:
            return float('inf')

        error = np.sqrt(
            (pred_box.get("x", 0) - gt_box.get("x", 0)) ** 2 +
            (pred_box.get("y", 0) - gt_box.get("y", 0)) ** 2 +
            (pred_box.get("z", 0) - gt_box.get("z", 0)) ** 2
        ) * 100  # Convert to cm

        return error

    def _get_component_weights(self, scenario_type: ScenarioType) -> Dict[str, float]:
        """Get scoring weights for different components based on scenario type"""
        if scenario_type == ScenarioType.SAFETY_CRITICAL:
            return {
                "pedestrian": 0.50,
                "cyclist": 0.30,
                "vehicle": 0.15,
                "3d_boxes": 0.05
            }
        elif scenario_type == ScenarioType.HIGH_COMPLEXITY:
            return {
                "pedestrian": 0.25,
                "cyclist": 0.20,
                "vehicle": 0.25,
                "3d_boxes": 0.15,
                "lanes": 0.10,
                "traffic_lights": 0.05
            }
        else:
            return {
                "pedestrian": 0.30,
                "cyclist": 0.20,
                "vehicle": 0.20,
                "3d_boxes": 0.15,
                "lanes": 0.10,
                "traffic_lights": 0.05
            }

    def _determine_certification(self, results: Dict[str, Any]) -> str:
        """Determine certification status based on test results"""
        # Check for critical failures
        if results["critical_failures"]:
            return "failed_critical"

        # Check scenario type scores
        scores = results["aggregate_scores"]

        # Safety critical must be near perfect
        if scores.get(ScenarioType.SAFETY_CRITICAL.value, 0) < 0.98:
            return "failed_safety"

        # Other scenarios have lower thresholds
        if scores.get(ScenarioType.ADVERSE_CONDITIONS.value, 1.0) < 0.90:
            return "failed_adverse"

        if scores.get(ScenarioType.RARE_EVENTS.value, 1.0) < 0.85:
            return "needs_training_rare_events"

        if scores.get(ScenarioType.HIGH_COMPLEXITY.value, 1.0) < 0.95:
            return "needs_training_complexity"

        # Calculate overall score
        overall = np.mean(list(scores.values()))

        if overall >= 0.95:
            return "certified_expert"
        elif overall >= 0.92:
            return "certified_senior"
        elif overall >= 0.88:
            return "certified_mid"
        elif overall >= 0.85:
            return "certified_junior"
        else:
            return "needs_training"

    def _get_standard_test_set(self) -> Dict[ScenarioType, List[GoldenScenario]]:
        """Get standard test set (subset of full dataset)"""
        standard_set = {}

        # Sample from each category
        for scenario_type, scenarios in self.scenarios.items():
            if scenario_type == ScenarioType.SAFETY_CRITICAL:
                # Always test more safety scenarios
                sample_size = min(20, len(scenarios))
            else:
                sample_size = min(10, len(scenarios))

            standard_set[scenario_type] = scenarios[:sample_size]

        return standard_set

    def _get_annotation(self, annotator_id: str, scenario: GoldenScenario) -> Dict[str, Any]:
        """Get annotation from annotator (placeholder for actual annotation interface)"""
        # In real system, this would call the annotator's annotation method
        # For now, return placeholder
        return {
            "pedestrians": [],
            "vehicles": [],
            "cyclists": [],
            "lanes": [],
            "traffic_lights": []
        }

    def generate_performance_report(self, annotator_id: str) -> str:
        """Generate detailed performance report for annotator"""
        recent_results = [r for r in self.test_results_history if r["annotator_id"] == annotator_id]

        if not recent_results:
            return "No test results found for annotator"

        latest = recent_results[-1]

        report = f"""
AV Annotation Performance Report
================================
Annotator ID: {annotator_id}
Test Date: {latest['test_timestamp']}
Certification Status: {latest['certification_status']}

Scenario Performance:
--------------------
"""

        for scenario_type, results in latest["scenario_results"].items():
            report += f"\n{scenario_type}:\n"
            report += f"  Passed: {results['passed']}/{results['total_scenarios']}\n"
            report += f"  Score: {results['aggregate_score']:.2%}\n"

            if results['critical_failures']:
                report += f"  CRITICAL FAILURES: {len(results['critical_failures'])}\n"

        if latest['critical_failures']:
            report += f"\nCRITICAL ISSUES REQUIRING IMMEDIATE ACTION:\n"
            for failure in latest['critical_failures']:
                report += f"  - {failure['failure_type']} in {failure['scenario_id']}\n"
                report += f"    Action: {failure['immediate_action']}\n"

        return report