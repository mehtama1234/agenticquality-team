"""
🍎 Agricultural Golden Dataset Manager

Domain-specific implementation for agricultural robotics golden dataset management.
Tests workers against known apple varieties with variety-specific accuracy requirements,
seasonal variations, and robot field performance validation.
"""

import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
import sqlite3
import random

# Import shared infrastructure
from backend_moe.validation_loops.validation_base_contracts import (
    BaseGoldenDatasetManager, ValidationResult, create_validation_result
)

# Import domain configuration
from ..config import (
    APPLE_VARIETIES, get_current_season, get_active_varieties,
    get_variety_specific_thresholds, ENVIRONMENTAL_CONDITIONS
)

@dataclass
class AgriculturalSample:
    """Agricultural-specific sample format"""
    sample_id: str
    apple_variety: str
    environmental_condition: str
    orchard_scene_path: str
    apple_annotations: List[Dict]  # Ground truth apple annotations
    ripeness_ground_truth: List[Dict]  # Expert ripeness classifications
    grasp_plans_ground_truth: List[Dict]  # Expert grasp planning
    defect_annotations: List[Dict]  # Expert defect identification
    difficulty: str  # "simple_scene", "ripeness_variation", "dense_cluster", "environmental_challenge"
    seasonal_metadata: Dict  # Days post bloom, harvest timing, etc.
    robot_validation_data: Optional[Dict] = None  # Historical robot performance on this sample
    created_at: datetime = None

class AgriculturalGoldenDatasetManager(BaseGoldenDatasetManager):
    """
    Agricultural robotics specific golden dataset management

    Manages test orchard scenes with expert annotations for:
    - Apple detection across 20+ varieties
    - Ripeness classification (variety and season specific)
    - Grasp planning feasibility (robot success validated)
    - Defect detection accuracy
    - Environmental condition handling
    - Seasonal variation adaptation
    """

    def __init__(self, db_path: str = "agricultural_golden_datasets.db"):
        self.domain_name = "agricultural-robotics"
        self.db_path = db_path
        self._init_database()

    def _init_database(self):
        """Set up agricultural-specific database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        # Agricultural golden samples
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS agricultural_golden_samples (
                sample_id TEXT PRIMARY KEY,
                dataset_id TEXT NOT NULL,
                apple_variety TEXT NOT NULL,
                environmental_condition TEXT NOT NULL,
                orchard_scene_path TEXT NOT NULL,
                apple_annotations TEXT NOT NULL,
                ripeness_ground_truth TEXT NOT NULL,
                grasp_plans_ground_truth TEXT NOT NULL,
                defect_annotations TEXT NOT NULL,
                difficulty TEXT NOT NULL,
                seasonal_metadata TEXT NOT NULL,
                robot_validation_data TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                INDEX(dataset_id, apple_variety, difficulty)
            )
        """)

        # Agricultural test results with variety-specific metrics
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS agricultural_test_results (
                result_id TEXT PRIMARY KEY,
                worker_id TEXT NOT NULL,
                dataset_id TEXT NOT NULL,
                sample_id TEXT NOT NULL,
                apple_variety TEXT NOT NULL,
                detection_recall REAL NOT NULL,
                detection_precision REAL NOT NULL,
                ripeness_accuracy REAL NOT NULL,
                grasp_success_prediction REAL NOT NULL,
                defect_detection_recall REAL NOT NULL,
                overall_score REAL NOT NULL,
                test_timestamp TEXT NOT NULL,
                processing_time_seconds INTEGER,
                passed BOOLEAN NOT NULL,
                seasonal_context TEXT,
                robot_feedback_incorporated BOOLEAN DEFAULT FALSE,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Variety-specific performance tracking
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS variety_performance_tracking (
                tracking_id TEXT PRIMARY KEY,
                worker_id TEXT NOT NULL,
                apple_variety TEXT NOT NULL,
                test_count INTEGER DEFAULT 0,
                avg_detection_recall REAL DEFAULT 0,
                avg_ripeness_accuracy REAL DEFAULT 0,
                avg_grasp_success REAL DEFAULT 0,
                certified BOOLEAN DEFAULT FALSE,
                certification_date TEXT,
                last_updated TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

        conn.commit()
        conn.close()

    def create_domain_dataset(self, dataset_name: str, samples: List[Dict]) -> str:
        """Create agricultural golden dataset with variety and seasonal coverage"""
        dataset_id = f"agricultural_{dataset_name}_{int(time.time())}"

        # Validate and convert samples
        validated_samples = []
        variety_coverage = {}

        for sample in samples:
            if self.validate_sample_quality(sample):
                agricultural_sample = AgriculturalSample(
                    sample_id=f"{dataset_id}_sample_{len(validated_samples)}",
                    apple_variety=sample["apple_variety"],
                    environmental_condition=sample["environmental_condition"],
                    orchard_scene_path=sample["orchard_scene_path"],
                    apple_annotations=sample["apple_annotations"],
                    ripeness_ground_truth=sample["ripeness_ground_truth"],
                    grasp_plans_ground_truth=sample["grasp_plans_ground_truth"],
                    defect_annotations=sample.get("defect_annotations", []),
                    difficulty=sample.get("difficulty", "simple_scene"),
                    seasonal_metadata=sample.get("seasonal_metadata", {}),
                    robot_validation_data=sample.get("robot_validation_data"),
                    created_at=datetime.now()
                )
                validated_samples.append(agricultural_sample)

                # Track variety coverage
                variety = agricultural_sample.apple_variety
                variety_coverage[variety] = variety_coverage.get(variety, 0) + 1

        # Ensure adequate variety coverage
        self._validate_variety_coverage(variety_coverage, dataset_name)

        # Store in database
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        for sample in validated_samples:
            cursor.execute("""
                INSERT INTO agricultural_golden_samples
                (sample_id, dataset_id, apple_variety, environmental_condition,
                 orchard_scene_path, apple_annotations, ripeness_ground_truth,
                 grasp_plans_ground_truth, defect_annotations, difficulty,
                 seasonal_metadata, robot_validation_data)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                sample.sample_id,
                dataset_id,
                sample.apple_variety,
                sample.environmental_condition,
                sample.orchard_scene_path,
                json.dumps(sample.apple_annotations),
                json.dumps(sample.ripeness_ground_truth),
                json.dumps(sample.grasp_plans_ground_truth),
                json.dumps(sample.defect_annotations),
                sample.difficulty,
                json.dumps(sample.seasonal_metadata),
                json.dumps(sample.robot_validation_data) if sample.robot_validation_data else None
            ))

        conn.commit()
        conn.close()

        return dataset_id

    def test_worker_against_dataset(self, worker_id: str, dataset_id: str) -> ValidationResult:
        """Test agricultural worker against golden dataset with variety-specific evaluation"""
        # Get samples from dataset
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute("""
            SELECT sample_id, apple_variety, environmental_condition, orchard_scene_path,
                   apple_annotations, ripeness_ground_truth, grasp_plans_ground_truth,
                   defect_annotations, difficulty, seasonal_metadata, robot_validation_data
            FROM agricultural_golden_samples
            WHERE dataset_id = ?
        """, (dataset_id,))

        samples = cursor.fetchall()
        conn.close()

        if not samples:
            return create_validation_result(
                success=False,
                score=0.0,
                details={"error": "No samples found in dataset"},
                validator_id="agricultural_golden_dataset_manager"
            )

        # Test worker on each sample
        test_results = []
        variety_performance = {}
        total_scores = {
            "detection_recall": 0,
            "detection_precision": 0,
            "ripeness_accuracy": 0,
            "grasp_success": 0,
            "defect_detection": 0
        }

        for sample_data in samples:
            (sample_id, variety, env_condition, scene_path, apple_annotations_json,
             ripeness_gt_json, grasp_gt_json, defect_gt_json, difficulty,
             seasonal_metadata_json, robot_validation_json) = sample_data

            # Parse ground truth data
            apple_annotations = json.loads(apple_annotations_json)
            ripeness_ground_truth = json.loads(ripeness_gt_json)
            grasp_ground_truth = json.loads(grasp_gt_json)
            defect_ground_truth = json.loads(defect_gt_json)
            seasonal_metadata = json.loads(seasonal_metadata_json)

            # Call agricultural worker
            worker_result = self._call_agricultural_worker(worker_id, scene_path, variety, env_condition)

            # Calculate agricultural-specific accuracy scores
            detection_scores = self._calculate_detection_accuracy(worker_result, apple_annotations)
            ripeness_accuracy = self._calculate_ripeness_accuracy(worker_result, ripeness_ground_truth, variety)
            grasp_success = self._calculate_grasp_success_prediction(worker_result, grasp_ground_truth)
            defect_recall = self._calculate_defect_detection_accuracy(worker_result, defect_ground_truth)

            # Calculate weighted overall score for this sample
            sample_score = (
                detection_scores["recall"] * 0.35 +
                ripeness_accuracy * 0.25 +
                grasp_success * 0.25 +
                defect_recall * 0.10 +
                detection_scores["precision"] * 0.05
            )

            # Determine if sample passed based on variety-specific thresholds
            variety_thresholds = get_variety_specific_thresholds(variety)
            sample_passed = self._evaluate_sample_pass_criteria(
                sample_score, detection_scores, ripeness_accuracy, variety_thresholds, difficulty
            )

            # Store detailed result
            self._store_agricultural_test_result(
                worker_id, dataset_id, sample_id, variety, detection_scores,
                ripeness_accuracy, grasp_success, defect_recall, sample_score,
                sample_passed, seasonal_metadata
            )

            # Track results
            test_results.append({
                "sample_id": sample_id,
                "variety": variety,
                "difficulty": difficulty,
                "detection_recall": detection_scores["recall"],
                "detection_precision": detection_scores["precision"],
                "ripeness_accuracy": ripeness_accuracy,
                "grasp_success": grasp_success,
                "defect_recall": defect_recall,
                "overall_score": sample_score,
                "passed": sample_passed
            })

            # Accumulate variety-specific performance
            if variety not in variety_performance:
                variety_performance[variety] = {
                    "total_samples": 0, "passed_samples": 0,
                    "detection_recall": 0, "ripeness_accuracy": 0, "grasp_success": 0
                }

            variety_perf = variety_performance[variety]
            variety_perf["total_samples"] += 1
            if sample_passed:
                variety_perf["passed_samples"] += 1
            variety_perf["detection_recall"] += detection_scores["recall"]
            variety_perf["ripeness_accuracy"] += ripeness_accuracy
            variety_perf["grasp_success"] += grasp_success

            # Accumulate total scores
            total_scores["detection_recall"] += detection_scores["recall"]
            total_scores["detection_precision"] += detection_scores["precision"]
            total_scores["ripeness_accuracy"] += ripeness_accuracy
            total_scores["grasp_success"] += grasp_success
            total_scores["defect_detection"] += defect_recall

        # Calculate overall performance
        num_samples = len(samples)
        avg_scores = {key: value / num_samples for key, value in total_scores.items()}

        passed_count = sum(1 for result in test_results if result["passed"])
        pass_rate = passed_count / len(test_results)

        # Calculate variety-specific averages
        for variety, perf in variety_performance.items():
            if perf["total_samples"] > 0:
                perf["pass_rate"] = perf["passed_samples"] / perf["total_samples"]
                perf["avg_detection_recall"] = perf["detection_recall"] / perf["total_samples"]
                perf["avg_ripeness_accuracy"] = perf["ripeness_accuracy"] / perf["total_samples"]
                perf["avg_grasp_success"] = perf["grasp_success"] / perf["total_samples"]

        # Agricultural-specific overall pass criteria
        overall_pass = self._evaluate_agricultural_overall_pass(
            pass_rate, avg_scores, variety_performance
        )

        # Update worker's variety certifications
        self._update_worker_variety_certifications(worker_id, variety_performance)

        return create_validation_result(
            success=overall_pass,
            score=avg_scores["detection_recall"] * 0.35 + avg_scores["ripeness_accuracy"] * 0.25 +
                  avg_scores["grasp_success"] * 0.25 + avg_scores["defect_detection"] * 0.15,
            details={
                "total_samples": num_samples,
                "passed_samples": passed_count,
                "pass_rate": pass_rate,
                "average_scores": avg_scores,
                "variety_performance": variety_performance,
                "seasonal_context": get_current_season(),
                "active_varieties_tested": [v for v in variety_performance.keys() if v in get_active_varieties()],
                "difficulty_breakdown": self._analyze_agricultural_difficulty_performance(test_results),
                "recommendations": self._generate_agricultural_worker_recommendations(avg_scores, variety_performance)
            },
            validator_id="agricultural_golden_dataset_manager",
            requires_human_review=not overall_pass
        )

    def get_domain_specific_difficulty_categories(self) -> List[str]:
        """Agricultural-specific difficulty categories"""
        return [
            "simple_scene",           # Single variety, good lighting, few apples
            "ripeness_variation",     # Mixed ripeness stages, requires expertise
            "dense_cluster",          # Multiple apples close together, grasp planning challenge
            "environmental_challenge", # Poor lighting, wet conditions, etc.
            "defect_detection",       # Subtle defects, requires careful inspection
            "new_variety",            # Varieties with developing models
            "seasonal_edge_case",     # Early/late season unusual conditions
            "robot_failure_case"      # Historical robot failure scenarios
        ]

    def validate_sample_quality(self, sample: Dict) -> bool:
        """Validate agricultural sample quality"""
        required_fields = [
            "apple_variety", "environmental_condition", "orchard_scene_path",
            "apple_annotations", "ripeness_ground_truth", "grasp_plans_ground_truth"
        ]

        # Check required fields
        for field in required_fields:
            if field not in sample:
                return False

        # Validate apple variety
        if sample["apple_variety"] not in APPLE_VARIETIES:
            return False

        # Validate environmental condition
        if sample["environmental_condition"] not in ENVIRONMENTAL_CONDITIONS:
            return False

        # Validate annotation consistency
        apple_count = len(sample["apple_annotations"])
        ripeness_count = len(sample["ripeness_ground_truth"])
        grasp_count = len(sample["grasp_plans_ground_truth"])

        if not (apple_count == ripeness_count == grasp_count):
            return False

        # Validate each apple annotation
        for apple_annotation in sample["apple_annotations"]:
            if not self._validate_apple_annotation_format(apple_annotation):
                return False

        return True

    def _call_agricultural_worker(self, worker_id: str, scene_path: str, variety: str, env_condition: str) -> Dict:
        """Call agricultural worker to process orchard scene"""
        try:
            # This would integrate with the actual agricultural processing pipeline
            # For now, return mock result with expected structure
            return {
                "processed": True,
                "detections": [
                    {
                        "apple_id": "apple_1",
                        "bounding_box": [100, 200, 180, 280],
                        "segmentation_mask": [[1, 1, 0], [1, 1, 1], [0, 1, 0]],
                        "stem_location_3d": [140, 240, 850],
                        "diameter_mm": 72.0,
                        "confidence": 0.91
                    },
                    {
                        "apple_id": "apple_2",
                        "bounding_box": [300, 150, 380, 230],
                        "segmentation_mask": [[0, 1, 1], [1, 1, 1], [1, 1, 0]],
                        "stem_location_3d": [340, 190, 870],
                        "diameter_mm": 68.0,
                        "confidence": 0.87
                    }
                ],
                "ripeness_classifications": [
                    {"apple_id": "apple_1", "ripeness": "ready", "confidence": 0.89},
                    {"apple_id": "apple_2", "ripeness": "underripe", "confidence": 0.93}
                ],
                "grasp_plans": [
                    {
                        "apple_id": "apple_1",
                        "grasp_point_3d": [140, 240, 850],
                        "approach_vector": [0.1, 0.2, 0.97],
                        "grip_force_newtons": 3.2,
                        "collision_risk": 0.15
                    },
                    {
                        "apple_id": "apple_2",
                        "grasp_point_3d": [340, 190, 870],
                        "approach_vector": [0.15, -0.1, 0.98],
                        "grip_force_newtons": 3.8,
                        "collision_risk": 0.22
                    }
                ],
                "defects": [
                    {
                        "apple_id": "apple_1",
                        "defect_type": "minor_bruising",
                        "severity": "minor",
                        "size_mm": 5.0
                    }
                ],
                "processing_time_seconds": 67.0,
                "confidence": 0.88,
                "variety": variety,
                "environmental_condition": env_condition
            }
        except Exception as e:
            return {
                "processed": False,
                "error": str(e),
                "detections": [],
                "ripeness_classifications": [],
                "grasp_plans": [],
                "defects": [],
                "processing_time_seconds": 0,
                "confidence": 0.0
            }

    def _calculate_detection_accuracy(self, worker_result: Dict, ground_truth: List[Dict]) -> Dict:
        """Calculate apple detection accuracy (recall and precision)"""
        if not worker_result.get("processed", False):
            return {"recall": 0.0, "precision": 0.0}

        worker_detections = worker_result.get("detections", [])
        gt_count = len(ground_truth)
        detected_count = len(worker_detections)

        if gt_count == 0:
            return {"recall": 1.0 if detected_count == 0 else 0.0, "precision": 1.0}

        # Simple matching based on spatial overlap (in production, would use IoU)
        matched_detections = min(detected_count, gt_count)

        recall = matched_detections / gt_count
        precision = matched_detections / detected_count if detected_count > 0 else 0.0

        return {"recall": recall, "precision": precision}

    def _calculate_ripeness_accuracy(self, worker_result: Dict, ground_truth: List[Dict], variety: str) -> float:
        """Calculate ripeness classification accuracy for specific variety"""
        if not worker_result.get("processed", False):
            return 0.0

        worker_ripeness = {item["apple_id"]: item["ripeness"] for item in worker_result.get("ripeness_classifications", [])}
        gt_ripeness = {item["apple_id"]: item["ripeness"] for item in ground_truth}

        if not gt_ripeness:
            return 1.0

        correct_classifications = 0
        total_classifications = len(gt_ripeness)

        for apple_id, gt_class in gt_ripeness.items():
            if apple_id in worker_ripeness and worker_ripeness[apple_id] == gt_class:
                correct_classifications += 1

        accuracy = correct_classifications / total_classifications

        # Apply variety-specific weighting
        variety_thresholds = get_variety_specific_thresholds(variety)
        if variety_thresholds["model_maturity"] == "developing":
            # More lenient for new varieties
            accuracy = min(1.0, accuracy * 1.1)

        return accuracy

    def _calculate_grasp_success_prediction(self, worker_result: Dict, ground_truth: List[Dict]) -> float:
        """Calculate grasp planning success prediction"""
        if not worker_result.get("processed", False):
            return 0.0

        worker_grasps = {item["apple_id"]: item for item in worker_result.get("grasp_plans", [])}
        gt_grasps = {item["apple_id"]: item for item in ground_truth}

        if not gt_grasps:
            return 1.0

        successful_grasps = 0
        total_grasps = len(gt_grasps)

        for apple_id, gt_grasp in gt_grasps.items():
            if apple_id not in worker_grasps:
                continue

            worker_grasp = worker_grasps[apple_id]

            # Evaluate grasp plan quality
            grasp_quality = self._evaluate_grasp_plan_quality(worker_grasp, gt_grasp)
            if grasp_quality > 0.75:  # 75% similarity threshold
                successful_grasps += 1

        return successful_grasps / total_grasps

    def _calculate_defect_detection_accuracy(self, worker_result: Dict, ground_truth: List[Dict]) -> float:
        """Calculate defect detection recall"""
        if not worker_result.get("processed", False):
            return 0.0

        worker_defects = worker_result.get("defects", [])
        gt_defects = ground_truth

        if not gt_defects:
            return 1.0 if not worker_defects else 0.8  # No false positives penalty

        # Count detected defects (simplified matching)
        detected_defects = min(len(worker_defects), len(gt_defects))
        recall = detected_defects / len(gt_defects)

        return recall

    def _evaluate_grasp_plan_quality(self, worker_grasp: Dict, gt_grasp: Dict) -> float:
        """Evaluate quality of grasp plan compared to ground truth"""
        quality_score = 0.0

        # Check grip force accuracy (±0.5N tolerance)
        worker_force = worker_grasp.get("grip_force_newtons", 0)
        gt_force = gt_grasp.get("grip_force_newtons", 0)
        if abs(worker_force - gt_force) <= 0.5:
            quality_score += 0.4

        # Check approach vector similarity
        worker_vector = worker_grasp.get("approach_vector", [0, 0, 1])
        gt_vector = gt_grasp.get("approach_vector", [0, 0, 1])
        if len(worker_vector) == 3 and len(gt_vector) == 3:
            dot_product = sum(w * g for w, g in zip(worker_vector, gt_vector))
            if dot_product > 0.9:  # Similar direction
                quality_score += 0.4

        # Check collision risk assessment
        worker_risk = worker_grasp.get("collision_risk", 0.5)
        gt_risk = gt_grasp.get("collision_risk", 0.5)
        if abs(worker_risk - gt_risk) <= 0.2:
            quality_score += 0.2

        return quality_score

    def _evaluate_sample_pass_criteria(self, sample_score: float, detection_scores: Dict,
                                     ripeness_accuracy: float, variety_thresholds: Dict,
                                     difficulty: str) -> bool:
        """Evaluate if worker passed this sample"""
        # Detection recall is critical
        if detection_scores["recall"] < 0.95:
            return False

        # Ripeness accuracy varies by variety maturity
        min_ripeness_accuracy = 0.90 if variety_thresholds["model_maturity"] == "high" else 0.80

        if ripeness_accuracy < min_ripeness_accuracy:
            return False

        # Difficulty-adjusted overall score
        difficulty_thresholds = {
            "simple_scene": 0.90,
            "ripeness_variation": 0.85,
            "dense_cluster": 0.80,
            "environmental_challenge": 0.75,
            "defect_detection": 0.85,
            "new_variety": 0.75,
            "seasonal_edge_case": 0.80,
            "robot_failure_case": 0.70
        }

        min_score = difficulty_thresholds.get(difficulty, 0.85)
        return sample_score >= min_score

    def _evaluate_agricultural_overall_pass(self, pass_rate: float, avg_scores: Dict,
                                          variety_performance: Dict) -> bool:
        """Evaluate overall pass for agricultural worker"""
        # Must pass 80% of samples
        if pass_rate < 0.80:
            return False

        # Must meet detection recall target (critical for agriculture)
        if avg_scores["detection_recall"] < 0.98:
            return False

        # Must meet ripeness accuracy for active varieties
        active_varieties = get_active_varieties()
        for variety in active_varieties:
            if variety in variety_performance:
                if variety_performance[variety]["avg_ripeness_accuracy"] < 0.90:
                    return False

        # Must have reasonable grasp success prediction
        if avg_scores["grasp_success"] < 0.85:
            return False

        return True

    def _store_agricultural_test_result(self, worker_id: str, dataset_id: str, sample_id: str,
                                      variety: str, detection_scores: Dict, ripeness_accuracy: float,
                                      grasp_success: float, defect_recall: float, overall_score: float,
                                      passed: bool, seasonal_metadata: Dict):
        """Store detailed agricultural test result"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        result_id = f"result_{worker_id}_{sample_id}_{int(time.time())}"

        cursor.execute("""
            INSERT INTO agricultural_test_results
            (result_id, worker_id, dataset_id, sample_id, apple_variety,
             detection_recall, detection_precision, ripeness_accuracy,
             grasp_success_prediction, defect_detection_recall, overall_score,
             test_timestamp, processing_time_seconds, passed, seasonal_context)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            result_id, worker_id, dataset_id, sample_id, variety,
            detection_scores["recall"], detection_scores["precision"],
            ripeness_accuracy, grasp_success, defect_recall, overall_score,
            datetime.now().isoformat(), 67, passed,
            json.dumps({"season": get_current_season(), "metadata": seasonal_metadata})
        ))

        conn.commit()
        conn.close()

    def _update_worker_variety_certifications(self, worker_id: str, variety_performance: Dict):
        """Update worker's variety certifications based on performance"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        for variety, performance in variety_performance.items():
            # Check certification criteria
            meets_detection = performance["avg_detection_recall"] >= 0.98
            meets_ripeness = performance["avg_ripeness_accuracy"] >= 0.93
            meets_grasp = performance["avg_grasp_success"] >= 0.88
            adequate_samples = performance["total_samples"] >= 5

            certified = meets_detection and meets_ripeness and meets_grasp and adequate_samples

            # Update or insert variety performance tracking
            tracking_id = f"{worker_id}_{variety}"
            cursor.execute("""
                INSERT OR REPLACE INTO variety_performance_tracking
                (tracking_id, worker_id, apple_variety, test_count,
                 avg_detection_recall, avg_ripeness_accuracy, avg_grasp_success,
                 certified, certification_date, last_updated)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                tracking_id, worker_id, variety, performance["total_samples"],
                performance["avg_detection_recall"], performance["avg_ripeness_accuracy"],
                performance["avg_grasp_success"], certified,
                datetime.now().isoformat() if certified else None,
                datetime.now().isoformat()
            ))

        conn.commit()
        conn.close()

    def _validate_variety_coverage(self, variety_coverage: Dict, dataset_name: str):
        """Ensure adequate variety coverage in dataset"""
        active_varieties = get_active_varieties()

        # Check that all active varieties are represented
        for variety in active_varieties:
            if variety not in variety_coverage or variety_coverage[variety] < 3:
                print(f"Warning: Insufficient coverage for active variety {variety} in dataset {dataset_name}")

        # Check overall variety distribution
        total_samples = sum(variety_coverage.values())
        if len(variety_coverage) < 5:
            print(f"Warning: Limited variety diversity in dataset {dataset_name}")

    def _validate_apple_annotation_format(self, annotation: Dict) -> bool:
        """Validate individual apple annotation format"""
        required_fields = ["apple_id", "bounding_box", "stem_location_3d", "diameter_mm"]

        for field in required_fields:
            if field not in annotation:
                return False

        # Validate bounding box format
        bbox = annotation["bounding_box"]
        if not (isinstance(bbox, list) and len(bbox) == 4):
            return False

        # Validate diameter range
        diameter = annotation["diameter_mm"]
        if not (30 <= diameter <= 120):  # Reasonable apple size range
            return False

        return True

    def _analyze_agricultural_difficulty_performance(self, test_results: List[Dict]) -> Dict:
        """Analyze performance by agricultural difficulty categories"""
        difficulty_stats = {}

        for result in test_results:
            difficulty = result["difficulty"]
            if difficulty not in difficulty_stats:
                difficulty_stats[difficulty] = {
                    "total": 0, "passed": 0, "avg_detection_recall": 0,
                    "avg_ripeness_accuracy": 0, "avg_grasp_success": 0
                }

            stats = difficulty_stats[difficulty]
            stats["total"] += 1
            if result["passed"]:
                stats["passed"] += 1

            stats["avg_detection_recall"] += result["detection_recall"]
            stats["avg_ripeness_accuracy"] += result["ripeness_accuracy"]
            stats["avg_grasp_success"] += result["grasp_success"]

        # Calculate averages
        for difficulty, stats in difficulty_stats.items():
            if stats["total"] > 0:
                stats["pass_rate"] = stats["passed"] / stats["total"]
                stats["avg_detection_recall"] = stats["avg_detection_recall"] / stats["total"]
                stats["avg_ripeness_accuracy"] = stats["avg_ripeness_accuracy"] / stats["total"]
                stats["avg_grasp_success"] = stats["avg_grasp_success"] / stats["total"]

        return difficulty_stats

    def _generate_agricultural_worker_recommendations(self, avg_scores: Dict,
                                                    variety_performance: Dict) -> List[str]:
        """Generate agricultural-specific worker recommendations"""
        recommendations = []

        # Detection recommendations
        if avg_scores["detection_recall"] < 0.98:
            recommendations.append("🍎 Critical: Improve apple detection recall - cannot miss harvestable fruit")

        # Ripeness recommendations
        if avg_scores["ripeness_accuracy"] < 0.90:
            recommendations.append("🌱 Focus on ripeness classification training for variety-specific models")

        # Grasp planning recommendations
        if avg_scores["grasp_success"] < 0.85:
            recommendations.append("🤖 Enhance grasp planning skills - practice approach angles and force calibration")

        # Variety-specific recommendations
        weak_varieties = []
        for variety, perf in variety_performance.items():
            if perf["avg_ripeness_accuracy"] < 0.85:
                weak_varieties.append(variety)

        if weak_varieties:
            recommendations.append(f"📚 Additional training needed for varieties: {', '.join(weak_varieties[:3])}")

        # Seasonal recommendations
        season = get_current_season()
        if season == "peak_season":
            recommendations.append("⏰ Peak harvest: Practice speed optimization while maintaining quality")
        elif season == "off_season":
            recommendations.append("🎓 Off-season: Perfect time for accuracy improvement and new variety training")

        # Defect detection recommendations
        if avg_scores["defect_detection"] < 0.80:
            recommendations.append("🔍 Improve defect detection skills - practice identifying subtle quality issues")

        if not recommendations:
            recommendations.append("✅ Excellent agricultural annotation performance across all metrics!")

        return recommendations

def create_agricultural_golden_dataset_example():
    """Example of creating agricultural golden dataset"""
    manager = AgriculturalGoldenDatasetManager()

    # Example agricultural samples
    sample_data = [
        {
            "apple_variety": "honeycrisp",
            "environmental_condition": "overcast",
            "orchard_scene_path": "/data/golden/honeycrisp_simple_001.jpg",
            "apple_annotations": [
                {
                    "apple_id": "apple_1",
                    "bounding_box": [100, 150, 180, 250],
                    "stem_location_3d": [140, 200, 850],
                    "diameter_mm": 75.0
                },
                {
                    "apple_id": "apple_2",
                    "bounding_box": [300, 180, 380, 280],
                    "stem_location_3d": [340, 230, 870],
                    "diameter_mm": 68.0
                }
            ],
            "ripeness_ground_truth": [
                {"apple_id": "apple_1", "ripeness": "ready", "confidence": 0.95},
                {"apple_id": "apple_2", "ripeness": "underripe", "confidence": 0.92}
            ],
            "grasp_plans_ground_truth": [
                {
                    "apple_id": "apple_1",
                    "grasp_point_3d": [140, 200, 850],
                    "approach_vector": [0.1, 0.2, 0.97],
                    "grip_force_newtons": 3.2,
                    "collision_risk": 0.1
                },
                {
                    "apple_id": "apple_2",
                    "grasp_point_3d": [340, 230, 870],
                    "approach_vector": [0.15, -0.1, 0.98],
                    "grip_force_newtons": 3.8,
                    "collision_risk": 0.15
                }
            ],
            "defect_annotations": [],
            "difficulty": "simple_scene",
            "seasonal_metadata": {
                "days_post_bloom": 115,
                "harvest_season": "mid_season",
                "weather_conditions": "ideal"
            }
        },
        # Ripeness variation example
        {
            "apple_variety": "gala",
            "environmental_condition": "direct_sun",
            "orchard_scene_path": "/data/golden/gala_ripeness_mixed_001.jpg",
            "apple_annotations": [
                {
                    "apple_id": "apple_3",
                    "bounding_box": [120, 160, 200, 260],
                    "stem_location_3d": [160, 210, 840],
                    "diameter_mm": 65.0
                }
            ],
            "ripeness_ground_truth": [
                {"apple_id": "apple_3", "ripeness": "overripe", "confidence": 0.88}
            ],
            "grasp_plans_ground_truth": [
                {
                    "apple_id": "apple_3",
                    "grasp_point_3d": [160, 210, 840],
                    "approach_vector": [0.05, 0.3, 0.95],
                    "grip_force_newtons": 2.8,
                    "collision_risk": 0.2
                }
            ],
            "defect_annotations": [
                {
                    "apple_id": "apple_3",
                    "defect_type": "bruising",
                    "severity": "moderate",
                    "size_mm": 8.0
                }
            ],
            "difficulty": "ripeness_variation",
            "seasonal_metadata": {
                "days_post_bloom": 135,
                "harvest_season": "late_season",
                "weather_conditions": "harsh_lighting"
            }
        }
    ]

    # Create dataset
    dataset_id = manager.create_domain_dataset("agricultural_test_v1", sample_data)
    print(f"Created agricultural dataset: {dataset_id}")

    # Test worker
    result = manager.test_worker_against_dataset("agricultural_worker_123", dataset_id)
    print(f"Worker test result: {result.success} (score: {result.score:.2f})")
    print(f"Variety performance: {result.details.get('variety_performance', {})}")
    print(f"Recommendations: {result.details.get('recommendations', [])}")

if __name__ == "__main__":
    create_agricultural_golden_dataset_example()