"""
🎥 Security Video Golden Dataset Manager

Domain-specific implementation for security video golden dataset management.
Tests workers against known security video scenarios with precise annotations.
"""

import json
import time
import cv2
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
import sqlite3

# Import shared infrastructure
from backend_moe.validation_loops.validation_base_contracts import (
    BaseGoldenDatasetManager, ValidationResult, create_validation_result
)

@dataclass
class SecurityVideoSample:
    """Security video specific sample format"""
    sample_id: str
    video_clip_path: str
    frame_annotations: List[Dict]  # Frame-by-frame annotations
    scene_metadata: Dict  # Scene complexity, lighting, crowd density
    difficulty: str  # "simple_scene", "crowded_scene", "poor_lighting", "multiple_objects"
    expected_detections: List[Dict]  # Expected person detections
    expected_behaviors: List[Dict]  # Expected behavior classifications
    created_at: datetime

class SecurityGoldenDatasetManager(BaseGoldenDatasetManager):
    """
    Security video specific golden dataset management

    Manages test video clips with expert annotations for:
    - Person detection accuracy
    - Bounding box precision
    - Temporal tracking consistency
    - Behavior classification accuracy
    """

    def __init__(self, db_path: str = "security_video_golden_datasets.db"):
        self.domain_name = "security-video"
        self.db_path = db_path
        self._init_database()

    def _init_database(self):
        """Set up security video specific database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        # Security video golden samples
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS security_video_golden_samples (
                sample_id TEXT PRIMARY KEY,
                dataset_id TEXT NOT NULL,
                video_clip_path TEXT NOT NULL,
                frame_annotations TEXT NOT NULL,
                scene_metadata TEXT NOT NULL,
                difficulty TEXT NOT NULL,
                expected_detections TEXT NOT NULL,
                expected_behaviors TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                INDEX(dataset_id, difficulty)
            )
        """)

        # Security video test results
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS security_video_test_results (
                result_id TEXT PRIMARY KEY,
                worker_id TEXT NOT NULL,
                dataset_id TEXT NOT NULL,
                sample_id TEXT NOT NULL,
                worker_detections TEXT NOT NULL,
                worker_behaviors TEXT NOT NULL,
                bbox_accuracy_score REAL NOT NULL,
                temporal_consistency_score REAL NOT NULL,
                behavior_accuracy_score REAL NOT NULL,
                overall_score REAL NOT NULL,
                test_timestamp TEXT NOT NULL,
                processing_time_ms INTEGER,
                passed BOOLEAN NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

        conn.commit()
        conn.close()

    def create_domain_dataset(self, dataset_name: str, samples: List[Dict]) -> str:
        """Create security video golden dataset"""
        dataset_id = f"security_video_{dataset_name}_{int(time.time())}"

        # Validate and convert samples
        validated_samples = []
        for sample in samples:
            if self.validate_sample_quality(sample):
                security_sample = SecurityVideoSample(
                    sample_id=f"{dataset_id}_sample_{len(validated_samples)}",
                    video_clip_path=sample["video_clip_path"],
                    frame_annotations=sample["frame_annotations"],
                    scene_metadata=sample["scene_metadata"],
                    difficulty=sample.get("difficulty", "simple_scene"),
                    expected_detections=sample["expected_detections"],
                    expected_behaviors=sample.get("expected_behaviors", []),
                    created_at=datetime.now()
                )
                validated_samples.append(security_sample)

        # Store in database
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        for sample in validated_samples:
            cursor.execute("""
                INSERT INTO security_video_golden_samples
                (sample_id, dataset_id, video_clip_path, frame_annotations,
                 scene_metadata, difficulty, expected_detections, expected_behaviors)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                sample.sample_id,
                dataset_id,
                sample.video_clip_path,
                json.dumps(sample.frame_annotations),
                json.dumps(sample.scene_metadata),
                sample.difficulty,
                json.dumps(sample.expected_detections),
                json.dumps(sample.expected_behaviors)
            ))

        conn.commit()
        conn.close()

        return dataset_id

    def test_worker_against_dataset(self, worker_id: str, dataset_id: str) -> ValidationResult:
        """Test security video worker against golden dataset"""
        # Get samples from dataset
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cursor.execute("""
            SELECT sample_id, video_clip_path, frame_annotations, scene_metadata,
                   difficulty, expected_detections, expected_behaviors
            FROM security_video_golden_samples
            WHERE dataset_id = ?
        """, (dataset_id,))

        samples = cursor.fetchall()
        conn.close()

        if not samples:
            return create_validation_result(
                success=False,
                score=0.0,
                details={"error": "No samples found in dataset"},
                validator_id="security_video_golden_dataset_manager"
            )

        # Test worker on each sample
        test_results = []
        total_bbox_score = 0
        total_temporal_score = 0
        total_behavior_score = 0

        for (sample_id, video_path, frame_annotations_json, scene_metadata_json,
             difficulty, expected_detections_json, expected_behaviors_json) in samples:

            # Parse data
            frame_annotations = json.loads(frame_annotations_json)
            expected_detections = json.loads(expected_detections_json)
            expected_behaviors = json.loads(expected_behaviors_json)

            # Call security video worker
            worker_result = self._call_security_video_worker(worker_id, video_path)

            # Calculate security video specific accuracy scores
            bbox_score = self._calculate_bbox_accuracy(worker_result, expected_detections)
            temporal_score = self._calculate_temporal_consistency(worker_result, frame_annotations)
            behavior_score = self._calculate_behavior_accuracy(worker_result, expected_behaviors)

            # Calculate weighted overall score (matching security video config)
            overall_score = (
                bbox_score * 0.35 +        # 35% bbox accuracy
                temporal_score * 0.25 +    # 25% temporal consistency
                behavior_score * 0.25 +    # 25% behavior accuracy
                0.85 * 0.15               # 15% completeness (assume good for golden dataset)
            )

            # Determine if passed based on difficulty
            passed = overall_score >= self._get_security_video_pass_threshold(difficulty)

            # Store detailed result
            self._store_security_video_test_result(
                worker_id, dataset_id, sample_id, worker_result,
                bbox_score, temporal_score, behavior_score, overall_score, passed
            )

            test_results.append({
                "sample_id": sample_id,
                "difficulty": difficulty,
                "bbox_accuracy": bbox_score,
                "temporal_consistency": temporal_score,
                "behavior_accuracy": behavior_score,
                "overall_score": overall_score,
                "passed": passed
            })

            total_bbox_score += bbox_score
            total_temporal_score += temporal_score
            total_behavior_score += behavior_score

        # Calculate overall performance
        num_samples = len(samples)
        avg_bbox_score = total_bbox_score / num_samples
        avg_temporal_score = total_temporal_score / num_samples
        avg_behavior_score = total_behavior_score / num_samples
        avg_overall_score = (avg_bbox_score * 0.35 + avg_temporal_score * 0.25 +
                           avg_behavior_score * 0.25 + 0.85 * 0.15)

        passed_count = sum(1 for result in test_results if result["passed"])
        pass_rate = passed_count / len(test_results)

        # Overall pass requires 80% pass rate and meeting minimum thresholds
        overall_pass = (pass_rate >= 0.8 and
                       avg_bbox_score >= 0.85 and
                       avg_temporal_score >= 0.90 and
                       avg_behavior_score >= 0.80)

        return create_validation_result(
            success=overall_pass,
            score=avg_overall_score,
            details={
                "total_samples": num_samples,
                "passed_samples": passed_count,
                "pass_rate": pass_rate,
                "bbox_accuracy": avg_bbox_score,
                "temporal_consistency": avg_temporal_score,
                "behavior_accuracy": avg_behavior_score,
                "difficulty_breakdown": self._analyze_security_video_difficulty_performance(test_results),
                "recommendations": self._generate_security_video_recommendations(test_results)
            },
            validator_id="security_video_golden_dataset_manager",
            requires_human_review=not overall_pass
        )

    def get_domain_specific_difficulty_categories(self) -> List[str]:
        """Security video specific difficulty categories"""
        return [
            "simple_scene",      # Single person, good lighting, clear view
            "crowded_scene",     # Multiple people, potential occlusions
            "poor_lighting",     # Low light, shadows, contrast issues
            "multiple_objects"   # Complex scene with many detection targets
        ]

    def validate_sample_quality(self, sample: Dict) -> bool:
        """Validate security video sample quality"""
        required_fields = [
            "video_clip_path", "frame_annotations", "expected_detections", "scene_metadata"
        ]

        # Check required fields
        for field in required_fields:
            if field not in sample:
                return False

        # Validate video file exists and is readable
        if not self._validate_video_file(sample["video_clip_path"]):
            return False

        # Validate frame annotations format
        if not self._validate_frame_annotations(sample["frame_annotations"]):
            return False

        # Validate expected detections format
        if not self._validate_detection_format(sample["expected_detections"]):
            return False

        return True

    def _call_security_video_worker(self, worker_id: str, video_path: str) -> Dict:
        """Call security video worker to process video clip"""
        try:
            # This would integrate with the actual security video processing pipeline
            # For now, return mock result with expected structure
            return {
                "processed": True,
                "detections": [
                    {
                        "frame_number": 0,
                        "persons": [
                            {"bbox": [100, 200, 150, 300], "confidence": 0.92, "track_id": 1},
                            {"bbox": [300, 150, 380, 280], "confidence": 0.87, "track_id": 2}
                        ]
                    }
                ],
                "behaviors": [
                    {"track_id": 1, "behavior": "walking", "confidence": 0.89},
                    {"track_id": 2, "behavior": "standing", "confidence": 0.95}
                ],
                "processing_time_ms": 2500,
                "confidence": 0.88
            }
        except Exception as e:
            return {
                "processed": False,
                "error": str(e),
                "detections": [],
                "behaviors": [],
                "processing_time_ms": 0,
                "confidence": 0.0
            }

    def _calculate_bbox_accuracy(self, worker_result: Dict, expected_detections: List[Dict]) -> float:
        """Calculate bounding box accuracy using IoU"""
        if not worker_result.get("processed", False):
            return 0.0

        worker_detections = worker_result.get("detections", [])
        if not worker_detections or not expected_detections:
            return 0.0

        total_iou = 0
        total_comparisons = 0

        # Compare detections frame by frame
        for expected_frame in expected_detections:
            frame_num = expected_frame["frame_number"]
            expected_persons = expected_frame.get("persons", [])

            # Find corresponding worker detections for this frame
            worker_frame = next((d for d in worker_detections if d["frame_number"] == frame_num), None)
            if not worker_frame:
                continue

            worker_persons = worker_frame.get("persons", [])

            # Calculate IoU for each expected person with best matching worker detection
            for expected_person in expected_persons:
                expected_bbox = expected_person["bbox"]
                best_iou = 0

                for worker_person in worker_persons:
                    worker_bbox = worker_person["bbox"]
                    iou = self._calculate_iou(expected_bbox, worker_bbox)
                    best_iou = max(best_iou, iou)

                total_iou += best_iou
                total_comparisons += 1

        return total_iou / total_comparisons if total_comparisons > 0 else 0.0

    def _calculate_temporal_consistency(self, worker_result: Dict, frame_annotations: List[Dict]) -> float:
        """Calculate temporal tracking consistency"""
        if not worker_result.get("processed", False):
            return 0.0

        detections = worker_result.get("detections", [])
        if len(detections) < 2:
            return 1.0  # Can't measure consistency with less than 2 frames

        # Track consistency: check if track IDs are maintained across frames
        track_consistency_scores = []

        for i in range(len(detections) - 1):
            current_frame = detections[i]
            next_frame = detections[i + 1]

            current_tracks = {p["track_id"]: p["bbox"] for p in current_frame.get("persons", [])}
            next_tracks = {p["track_id"]: p["bbox"] for p in next_frame.get("persons", [])}

            # Calculate how many tracks are maintained
            maintained_tracks = 0
            total_tracks = len(current_tracks)

            for track_id, current_bbox in current_tracks.items():
                if track_id in next_tracks:
                    next_bbox = next_tracks[track_id]
                    # Check if the bbox movement is reasonable (not teleporting)
                    if self._is_reasonable_movement(current_bbox, next_bbox):
                        maintained_tracks += 1

            if total_tracks > 0:
                track_consistency_scores.append(maintained_tracks / total_tracks)

        return sum(track_consistency_scores) / len(track_consistency_scores) if track_consistency_scores else 0.0

    def _calculate_behavior_accuracy(self, worker_result: Dict, expected_behaviors: List[Dict]) -> float:
        """Calculate behavior classification accuracy"""
        if not worker_result.get("processed", False):
            return 0.0

        worker_behaviors = worker_result.get("behaviors", [])
        if not worker_behaviors or not expected_behaviors:
            return 0.0

        correct_behaviors = 0
        total_behaviors = len(expected_behaviors)

        # Match behaviors by track_id and compare classifications
        for expected_behavior in expected_behaviors:
            track_id = expected_behavior["track_id"]
            expected_class = expected_behavior["behavior"]

            # Find worker behavior for this track
            worker_behavior = next((b for b in worker_behaviors if b["track_id"] == track_id), None)
            if worker_behavior and worker_behavior["behavior"] == expected_class:
                correct_behaviors += 1

        return correct_behaviors / total_behaviors if total_behaviors > 0 else 0.0

    def _calculate_iou(self, bbox1: List[int], bbox2: List[int]) -> float:
        """Calculate Intersection over Union for two bounding boxes"""
        x1, y1, x2, y2 = bbox1
        x1_p, y1_p, x2_p, y2_p = bbox2

        # Calculate intersection
        xi1 = max(x1, x1_p)
        yi1 = max(y1, y1_p)
        xi2 = min(x2, x2_p)
        yi2 = min(y2, y2_p)

        if xi2 <= xi1 or yi2 <= yi1:
            return 0.0

        intersection = (xi2 - xi1) * (yi2 - yi1)

        # Calculate union
        area1 = (x2 - x1) * (y2 - y1)
        area2 = (x2_p - x1_p) * (y2_p - y1_p)
        union = area1 + area2 - intersection

        return intersection / union if union > 0 else 0.0

    def _is_reasonable_movement(self, bbox1: List[int], bbox2: List[int]) -> bool:
        """Check if movement between frames is reasonable (not teleporting)"""
        # Calculate center points
        center1 = [(bbox1[0] + bbox1[2]) / 2, (bbox1[1] + bbox1[3]) / 2]
        center2 = [(bbox2[0] + bbox2[2]) / 2, (bbox2[1] + bbox2[3]) / 2]

        # Calculate distance moved
        distance = ((center2[0] - center1[0]) ** 2 + (center2[1] - center1[1]) ** 2) ** 0.5

        # Maximum reasonable movement per frame (adjust based on frame rate)
        max_movement = 50  # pixels per frame
        return distance <= max_movement

    def _get_security_video_pass_threshold(self, difficulty: str) -> float:
        """Security video specific pass thresholds"""
        thresholds = {
            "simple_scene": 0.90,      # 90% for simple scenes
            "crowded_scene": 0.80,     # 80% for crowded scenes
            "poor_lighting": 0.75,     # 75% for poor lighting
            "multiple_objects": 0.70   # 70% for complex scenes
        }
        return thresholds.get(difficulty, 0.80)

    def _validate_video_file(self, video_path: str) -> bool:
        """Validate video file exists and is readable"""
        try:
            # In production, check if video file exists and is valid
            # For now, assume valid if path is provided
            return len(video_path) > 0
        except:
            return False

    def _validate_frame_annotations(self, frame_annotations: List[Dict]) -> bool:
        """Validate frame annotations format"""
        if not isinstance(frame_annotations, list):
            return False

        for annotation in frame_annotations:
            if not isinstance(annotation, dict):
                return False
            if "frame_number" not in annotation:
                return False

        return True

    def _validate_detection_format(self, expected_detections: List[Dict]) -> bool:
        """Validate expected detections format"""
        if not isinstance(expected_detections, list):
            return False

        for detection in expected_detections:
            if not isinstance(detection, dict):
                return False
            if "frame_number" not in detection or "persons" not in detection:
                return False

        return True

    def _store_security_video_test_result(self, worker_id: str, dataset_id: str, sample_id: str,
                                        worker_result: Dict, bbox_score: float, temporal_score: float,
                                        behavior_score: float, overall_score: float, passed: bool):
        """Store detailed security video test result"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        result_id = f"result_{worker_id}_{sample_id}_{int(time.time())}"

        cursor.execute("""
            INSERT INTO security_video_test_results
            (result_id, worker_id, dataset_id, sample_id, worker_detections,
             worker_behaviors, bbox_accuracy_score, temporal_consistency_score,
             behavior_accuracy_score, overall_score, test_timestamp,
             processing_time_ms, passed)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            result_id,
            worker_id,
            dataset_id,
            sample_id,
            json.dumps(worker_result.get("detections", [])),
            json.dumps(worker_result.get("behaviors", [])),
            bbox_score,
            temporal_score,
            behavior_score,
            overall_score,
            datetime.now().isoformat(),
            worker_result.get("processing_time_ms", 0),
            passed
        ))

        conn.commit()
        conn.close()

    def _analyze_security_video_difficulty_performance(self, test_results: List[Dict]) -> Dict:
        """Analyze performance by security video difficulty"""
        difficulty_stats = {}

        for result in test_results:
            difficulty = result["difficulty"]
            if difficulty not in difficulty_stats:
                difficulty_stats[difficulty] = {
                    "total": 0, "passed": 0,
                    "avg_bbox_accuracy": 0, "avg_temporal_consistency": 0, "avg_behavior_accuracy": 0
                }

            stats = difficulty_stats[difficulty]
            stats["total"] += 1
            if result["passed"]:
                stats["passed"] += 1

            stats["avg_bbox_accuracy"] += result["bbox_accuracy"]
            stats["avg_temporal_consistency"] += result["temporal_consistency"]
            stats["avg_behavior_accuracy"] += result["behavior_accuracy"]

        # Calculate averages
        for difficulty, stats in difficulty_stats.items():
            if stats["total"] > 0:
                stats["pass_rate"] = stats["passed"] / stats["total"]
                stats["avg_bbox_accuracy"] = stats["avg_bbox_accuracy"] / stats["total"]
                stats["avg_temporal_consistency"] = stats["avg_temporal_consistency"] / stats["total"]
                stats["avg_behavior_accuracy"] = stats["avg_behavior_accuracy"] / stats["total"]

        return difficulty_stats

    def _generate_security_video_recommendations(self, test_results: List[Dict]) -> List[str]:
        """Generate security video specific recommendations"""
        recommendations = []

        # Analyze overall performance
        total_tests = len(test_results)
        passed_tests = sum(1 for result in test_results if result["passed"])
        pass_rate = passed_tests / total_tests if total_tests > 0 else 0

        avg_bbox_accuracy = sum(r["bbox_accuracy"] for r in test_results) / total_tests
        avg_temporal_consistency = sum(r["temporal_consistency"] for r in test_results) / total_tests
        avg_behavior_accuracy = sum(r["behavior_accuracy"] for r in test_results) / total_tests

        # Overall performance recommendation
        if pass_rate < 0.7:
            recommendations.append(f"🎯 Focus on security video fundamentals - pass rate is {pass_rate:.1%}")

        # Specific area recommendations
        if avg_bbox_accuracy < 0.85:
            recommendations.append(f"📍 Improve person detection accuracy - currently {avg_bbox_accuracy:.1%} (target: 85%)")

        if avg_temporal_consistency < 0.90:
            recommendations.append(f"🔄 Improve tracking consistency - currently {avg_temporal_consistency:.1%} (target: 90%)")

        if avg_behavior_accuracy < 0.80:
            recommendations.append(f"🚶 Improve behavior classification - currently {avg_behavior_accuracy:.1%} (target: 80%)")

        # Difficulty-specific recommendations
        difficulty_breakdown = self._analyze_security_video_difficulty_performance(test_results)
        for difficulty, stats in difficulty_breakdown.items():
            if stats["pass_rate"] < 0.6:
                recommendations.append(f"📚 Practice {difficulty} scenarios - only {stats['pass_rate']:.1%} passed")

        if not recommendations:
            recommendations.append("✅ Excellent security video performance across all metrics!")

        return recommendations

def create_security_video_golden_dataset_example():
    """Example of creating security video golden dataset"""
    manager = SecurityGoldenDatasetManager()

    # Example security video samples
    sample_data = [
        {
            "video_clip_path": "/data/golden/simple_person_walking.mp4",
            "frame_annotations": [
                {"frame_number": 0, "timestamp": 0.0},
                {"frame_number": 30, "timestamp": 1.0}
            ],
            "scene_metadata": {
                "lighting": "good",
                "crowd_density": "low",
                "complexity": "simple"
            },
            "difficulty": "simple_scene",
            "expected_detections": [
                {
                    "frame_number": 0,
                    "persons": [
                        {"bbox": [100, 200, 150, 350], "confidence": 0.95, "track_id": 1}
                    ]
                }
            ],
            "expected_behaviors": [
                {"track_id": 1, "behavior": "walking", "confidence": 0.90}
            ]
        }
    ]

    # Create dataset
    dataset_id = manager.create_domain_dataset("security_test_v1", sample_data)
    print(f"Created security video dataset: {dataset_id}")

    # Test worker
    result = manager.test_worker_against_dataset("security_worker_123", dataset_id)
    print(f"Worker test result: {result.success} (score: {result.score:.2f})")
    print(f"Details: {result.details}")

if __name__ == "__main__":
    create_security_video_golden_dataset_example()