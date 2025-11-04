"""
Security Video Work Quality Checker
===================================

Domain-specific quality validation for security video annotation tasks.
Implements multi-dimensional quality assessment for video annotations.
"""

import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent.parent.parent / "system-infrastructure"))

from typing import Dict, List, Any, Optional, Tuple
import numpy as np
import cv2
from ..config import get_domain_config, get_quality_thresholds
from pipeline import BaseQualityValidator, ProcessingResult, ProcessingContext, QualityAssessment

class SecurityVideoWorkQualityChecker(BaseQualityValidator):
    """
    Security video quality checker that validates video annotation quality.

    Implements comprehensive quality validation including:
    - Bounding box IoU accuracy
    - Temporal tracking consistency
    - Behavior classification accuracy
    - Completeness of person detection
    - Format and metadata validation
    """

    def __init__(self):
        super().__init__("security-video", min_quality_threshold=0.85)
        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()

        # Video-specific quality thresholds
        self.video_thresholds = self.domain_config.get("quality", {})

    async def validate_domain_quality(self, result: ProcessingResult, context: ProcessingContext) -> List[Dict[str, Any]]:
        """
        Perform security video specific quality validation.

        Args:
            result: Processing result to validate
            context: Processing context

        Returns:
            List of quality check results
        """
        checks = []

        work_result = result.output
        task_type = work_result.get("task_type")

        # Check 1: Bounding box accuracy (for face detection and object tracking)
        if task_type in ["face_detection", "object_tracking"]:
            bbox_check = await self._check_bounding_box_quality(work_result, context)
            checks.append(bbox_check)

        # Check 2: Temporal consistency (for tracking tasks)
        if task_type in ["object_tracking", "behavior_analysis"]:
            temporal_check = await self._check_temporal_consistency(work_result, context)
            checks.append(temporal_check)

        # Check 3: Detection completeness
        completeness_check = await self._check_detection_completeness(work_result, context)
        checks.append(completeness_check)

        # Check 4: Behavior accuracy (for behavior analysis)
        if task_type == "behavior_analysis":
            behavior_check = await self._check_behavior_accuracy(work_result, context)
            checks.append(behavior_check)

        # Check 5: Privacy compliance
        privacy_check = await self._check_privacy_compliance(work_result, context)
        checks.append(privacy_check)

        # Check 6: Processing time validation
        time_check = await self._check_processing_time(work_result, context)
        checks.append(time_check)

        return checks

    async def _check_bounding_box_quality(self, work_result: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Check bounding box accuracy and quality."""
        detected_faces = work_result.get("detected_faces", [])

        if not detected_faces:
            return {
                "check_name": "bbox_quality",
                "score": 0.5,  # Partial score if no detections
                "weight": 0.3,
                "details": "No faces detected to validate bounding box quality",
                "passed": False
            }

        # Simulate bbox quality assessment
        avg_confidence = sum(face.get("confidence", 0) for face in detected_faces) / len(detected_faces)
        bbox_quality_score = min(avg_confidence * 1.1, 1.0)  # Boost slightly for good detections

        return {
            "check_name": "bbox_quality",
            "score": bbox_quality_score,
            "weight": 0.3,
            "details": f"Average detection confidence: {avg_confidence:.2f}, {len(detected_faces)} faces detected",
            "passed": bbox_quality_score >= 0.8
        }

    async def _check_temporal_consistency(self, work_result: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Check temporal consistency of tracking."""
        tracked_objects = work_result.get("tracked_objects", [])

        if not tracked_objects:
            return {
                "check_name": "temporal_consistency",
                "score": 0.6,  # Neutral score if no tracking data
                "weight": 0.25,
                "details": "No tracking data to validate temporal consistency",
                "passed": True  # Not applicable, so pass
            }

        # Simulate temporal consistency check
        total_confidence = sum(obj.get("track_confidence", 0) for obj in tracked_objects)
        avg_track_confidence = total_confidence / len(tracked_objects) if tracked_objects else 0

        return {
            "check_name": "temporal_consistency",
            "score": avg_track_confidence,
            "weight": 0.25,
            "details": f"Average tracking confidence: {avg_track_confidence:.2f} across {len(tracked_objects)} objects",
            "passed": avg_track_confidence >= 0.85
        }

    async def _check_detection_completeness(self, work_result: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Check completeness of detections."""
        task_type = work_result.get("task_type")

        # Expected minimum detections based on task type
        expected_minimums = {
            "face_detection": 1,
            "object_tracking": 1,
            "behavior_analysis": 1,
            "intrusion_detection": 0,  # May legitimately have zero intrusions
            "crowd_analysis": 1,
            "suspicious_activity": 0  # May legitimately have zero suspicious activities
        }

        expected_min = expected_minimums.get(task_type, 1)

        # Count actual detections
        actual_count = 0
        if task_type == "face_detection":
            actual_count = len(work_result.get("detected_faces", []))
        elif task_type == "object_tracking":
            actual_count = len(work_result.get("tracked_objects", []))
        elif task_type == "behavior_analysis":
            actual_count = len(work_result.get("detected_behaviors", []))
        elif task_type == "crowd_analysis":
            actual_count = work_result.get("crowd_metrics", {}).get("people_count", 0)

        completeness_score = min(actual_count / max(expected_min, 1), 1.0) if expected_min > 0 else 1.0

        return {
            "check_name": "detection_completeness",
            "score": completeness_score,
            "weight": 0.2,
            "details": f"Detected {actual_count} items (expected minimum: {expected_min})",
            "passed": actual_count >= expected_min
        }

    async def _check_behavior_accuracy(self, work_result: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Check accuracy of behavior classification."""
        behaviors = work_result.get("detected_behaviors", [])

        if not behaviors:
            return {
                "check_name": "behavior_accuracy",
                "score": 0.5,
                "weight": 0.15,
                "details": "No behaviors detected for accuracy validation",
                "passed": False
            }

        # Calculate average behavior confidence
        avg_confidence = sum(behavior.get("confidence", 0) for behavior in behaviors) / len(behaviors)

        return {
            "check_name": "behavior_accuracy",
            "score": avg_confidence,
            "weight": 0.15,
            "details": f"Average behavior confidence: {avg_confidence:.2f} across {len(behaviors)} behaviors",
            "passed": avg_confidence >= 0.8
        }

    async def _check_privacy_compliance(self, work_result: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Check privacy compliance."""
        privacy_settings = context.metadata.get("privacy_settings", {})
        blur_faces_required = privacy_settings.get("blur_faces", False)

        privacy_score = 1.0
        details = "Privacy compliance verified"
        passed = True

        if blur_faces_required:
            detected_faces = work_result.get("detected_faces", [])
            privacy_applied = work_result.get("privacy_applied", False)

            if detected_faces and not privacy_applied:
                privacy_score = 0.0
                details = "Face blurring required but not applied"
                passed = False
            elif privacy_applied:
                details = f"Face blurring applied to {len(detected_faces)} detected faces"

        return {
            "check_name": "privacy_compliance",
            "score": privacy_score,
            "weight": 0.1,
            "details": details,
            "passed": passed
        }

    async def _check_processing_time(self, work_result: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Check if processing time is within acceptable limits."""
        processing_metadata = work_result.get("processing_metadata", {})
        processing_time_ms = processing_metadata.get("processing_time_ms", 0)

        # Get video duration for time limit calculation
        video_duration = context.metadata.get("video_duration", 60)
        security_level = context.metadata.get("security_level", "standard")

        # Calculate acceptable processing time (max 2x video duration for standard, 3x for critical)
        max_time_multiplier = 3 if security_level == "critical" else 2
        max_processing_ms = video_duration * 1000 * max_time_multiplier

        time_score = min(max_processing_ms / max(processing_time_ms, 1), 1.0)

        return {
            "check_name": "processing_time",
            "score": time_score,
            "weight": 0.1,
            "details": f"Processing time: {processing_time_ms}ms (limit: {max_processing_ms}ms)",
            "passed": processing_time_ms <= max_processing_ms
        }
            quality_dimensions,
            overall_score,
            passes_quality,
            auto_qa_issues
        )

        # Step 7: Determine required actions
        required_actions = await self._determine_video_actions(
            passes_quality,
            quality_dimensions,
            auto_qa_issues,
            requirements
        )

        return QualityResult(
            overall_score=overall_score,
            passes_quality=passes_quality,
            quality_dimensions=quality_dimensions,
            feedback=feedback,
            required_actions=required_actions,
            domain=self.domain_name,
            metadata={
                "auto_qa_issues": auto_qa_issues,
                "video_analysis": await self._get_video_analysis_metadata(work_result),
                "quality_breakdown": self._create_quality_breakdown(quality_dimensions)
            }
        )

    async def _perform_auto_qa_checks(
        self,
        work_result: Dict[str, Any],
        original_request: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """
        Perform automated quality assurance checks on video annotations.
        """
        issues = []

        # Check 1: Bounding box IoU validation
        bbox_issues = await self._check_bbox_quality(work_result)
        issues.extend(bbox_issues)

        # Check 2: Temporal consistency validation
        temporal_issues = await self._check_temporal_consistency(work_result)
        issues.extend(temporal_issues)

        # Check 3: Behavior label consistency
        behavior_issues = await self._check_behavior_consistency(work_result)
        issues.extend(behavior_issues)

        # Check 4: Completeness validation
        completeness_issues = await self._check_annotation_completeness(work_result, original_request)
        issues.extend(completeness_issues)

        # Check 5: Format validation
        format_issues = await self._check_format_compliance(work_result)
        issues.extend(format_issues)

        return issues

    async def _check_bbox_quality(self, work_result: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Check bounding box quality against AI baseline and standards."""
        issues = []

        annotations = work_result.get("annotations", {})
        bboxes_by_frame = annotations.get("bboxes", {})

        if not bboxes_by_frame:
            issues.append({
                "type": "missing_bboxes",
                "severity": "high",
                "message": "No bounding boxes found in annotations"
            })
            return issues

        # Check IoU against AI baseline (if available)
        ai_baseline = work_result.get("ai_baseline_bboxes", {})
        if ai_baseline:
            iou_scores = []

            for frame_idx, frame_bboxes in bboxes_by_frame.items():
                if frame_idx in ai_baseline:
                    frame_iou = self._calculate_frame_bbox_iou(
                        frame_bboxes,
                        ai_baseline[frame_idx]
                    )
                    iou_scores.extend(frame_iou)

            if iou_scores:
                avg_iou = np.mean(iou_scores)
                min_iou_threshold = self.video_thresholds["bbox_iou_min"]

                if avg_iou < min_iou_threshold:
                    issues.append({
                        "type": "low_bbox_iou",
                        "severity": "high",
                        "message": f"Average IoU {avg_iou:.3f} below threshold {min_iou_threshold}",
                        "details": {"avg_iou": avg_iou, "threshold": min_iou_threshold}
                    })

        # Check for impossible bounding boxes
        for frame_idx, frame_bboxes in bboxes_by_frame.items():
            for bbox in frame_bboxes:
                if not self._is_valid_bbox(bbox):
                    issues.append({
                        "type": "invalid_bbox",
                        "severity": "medium",
                        "message": f"Invalid bounding box in frame {frame_idx}",
                        "details": {"frame": frame_idx, "bbox": bbox}
                    })

        return issues

    def _calculate_frame_bbox_iou(self, human_bboxes: List[Dict], ai_bboxes: List[Dict]) -> List[float]:
        """Calculate IoU scores between human and AI bounding boxes for a frame."""
        iou_scores = []

        # Match bboxes using Hungarian algorithm (simplified for demo)
        for human_bbox in human_bboxes:
            best_iou = 0.0
            for ai_bbox in ai_bboxes:
                iou = self._calculate_bbox_iou(human_bbox, ai_bbox)
                best_iou = max(best_iou, iou)
            iou_scores.append(best_iou)

        return iou_scores

    def _calculate_bbox_iou(self, bbox1: Dict, bbox2: Dict) -> float:
        """Calculate IoU between two bounding boxes."""
        # Extract coordinates
        x1_min, y1_min = bbox1["x"], bbox1["y"]
        x1_max, y1_max = x1_min + bbox1["width"], y1_min + bbox1["height"]

        x2_min, y2_min = bbox2["x"], bbox2["y"]
        x2_max, y2_max = x2_min + bbox2["width"], y2_min + bbox2["height"]

        # Calculate intersection
        intersect_x_min = max(x1_min, x2_min)
        intersect_y_min = max(y1_min, y2_min)
        intersect_x_max = min(x1_max, x2_max)
        intersect_y_max = min(y1_max, y2_max)

        if intersect_x_max <= intersect_x_min or intersect_y_max <= intersect_y_min:
            return 0.0

        intersection = (intersect_x_max - intersect_x_min) * (intersect_y_max - intersect_y_min)

        # Calculate union
        area1 = bbox1["width"] * bbox1["height"]
        area2 = bbox2["width"] * bbox2["height"]
        union = area1 + area2 - intersection

        return intersection / union if union > 0 else 0.0

    def _is_valid_bbox(self, bbox: Dict) -> bool:
        """Check if bounding box has valid coordinates."""
        try:
            x, y = bbox["x"], bbox["y"]
            width, height = bbox["width"], bbox["height"]

            # Check for positive dimensions
            if width <= 0 or height <= 0:
                return False

            # Check for reasonable coordinates (not negative, not extremely large)
            if x < 0 or y < 0 or x > 10000 or y > 10000:
                return False

            return True
        except (KeyError, TypeError):
            return False

    async def _check_temporal_consistency(self, work_result: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Check temporal tracking consistency across frames."""
        issues = []

        annotations = work_result.get("annotations", {})
        person_tracks = annotations.get("person_tracks", [])

        if not person_tracks:
            issues.append({
                "type": "missing_tracking",
                "severity": "high",
                "message": "No person tracking information found"
            })
            return issues

        min_consistency = self.video_thresholds["tracking_consistency_min"]

        for track in person_tracks:
            track_id = track.get("person_id")
            track_frames = track.get("frames", {})

            if len(track_frames) < 2:
                continue  # Can't measure consistency with < 2 frames

            # Measure coordinate drift
            drift_score = self._measure_tracking_drift(track_frames)

            if drift_score > 0.05:  # >5% coordinate drift
                issues.append({
                    "type": "excessive_tracking_drift",
                    "severity": "medium",
                    "message": f"Track {track_id} has excessive coordinate drift: {drift_score:.3f}",
                    "details": {"track_id": track_id, "drift": drift_score}
                })

            # Check for tracking breaks
            breaks = self._detect_tracking_breaks(track_frames)
            if breaks:
                issues.append({
                    "type": "tracking_breaks",
                    "severity": "medium",
                    "message": f"Track {track_id} has {len(breaks)} tracking breaks",
                    "details": {"track_id": track_id, "breaks": breaks}
                })

        return issues

    def _measure_tracking_drift(self, track_frames: Dict) -> float:
        """Measure coordinate drift across frames for a person track."""
        frame_indices = sorted([int(f) for f in track_frames.keys()])
        if len(frame_indices) < 2:
            return 0.0

        total_drift = 0.0
        comparisons = 0

        for i in range(len(frame_indices) - 1):
            curr_frame = str(frame_indices[i])
            next_frame = str(frame_indices[i + 1])

            if curr_frame in track_frames and next_frame in track_frames:
                curr_bbox = track_frames[curr_frame].get("bbox", {})
                next_bbox = track_frames[next_frame].get("bbox", {})

                drift = self._calculate_bbox_drift(curr_bbox, next_bbox)
                total_drift += drift
                comparisons += 1

        return total_drift / comparisons if comparisons > 0 else 0.0

    def _calculate_bbox_drift(self, bbox1: Dict, bbox2: Dict) -> float:
        """Calculate normalized drift between two bounding boxes."""
        try:
            # Calculate center points
            center1_x = bbox1["x"] + bbox1["width"] / 2
            center1_y = bbox1["y"] + bbox1["height"] / 2

            center2_x = bbox2["x"] + bbox2["width"] / 2
            center2_y = bbox2["y"] + bbox2["height"] / 2

            # Calculate distance
            distance = np.sqrt((center2_x - center1_x)**2 + (center2_y - center1_y)**2)

            # Normalize by bbox size
            avg_size = (bbox1["width"] + bbox1["height"] + bbox2["width"] + bbox2["height"]) / 4

            return distance / avg_size if avg_size > 0 else 0.0

        except (KeyError, TypeError, ZeroDivisionError):
            return 1.0  # High drift for invalid bboxes

    def _detect_tracking_breaks(self, track_frames: Dict) -> List[int]:
        """Detect frames where tracking was broken/inconsistent."""
        breaks = []
        frame_indices = sorted([int(f) for f in track_frames.keys()])

        for i in range(len(frame_indices) - 1):
            gap = frame_indices[i + 1] - frame_indices[i]
            if gap > 5:  # Gap of more than 5 frames suggests tracking break
                breaks.append(frame_indices[i])

        return breaks

    async def _check_behavior_consistency(self, work_result: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Check behavior label consistency and validity."""
        issues = []

        annotations = work_result.get("annotations", {})
        person_tracks = annotations.get("person_tracks", [])

        valid_behaviors = self.domain_config["domain_settings"]["security_video"]["annotation_types"]["behavior"]
        valid_postures = self.domain_config["domain_settings"]["security_video"]["annotation_types"]["posture"]

        for track in person_tracks:
            track_id = track.get("person_id")
            track_frames = track.get("frames", {})

            for frame_idx, frame_data in track_frames.items():
                # Check behavior validity
                behavior = frame_data.get("behavior")
                if behavior and behavior not in valid_behaviors:
                    issues.append({
                        "type": "invalid_behavior_label",
                        "severity": "medium",
                        "message": f"Invalid behavior '{behavior}' in track {track_id}, frame {frame_idx}",
                        "details": {"track_id": track_id, "frame": frame_idx, "behavior": behavior}
                    })

                # Check posture validity
                posture = frame_data.get("posture")
                if posture and posture not in valid_postures:
                    issues.append({
                        "type": "invalid_posture_label",
                        "severity": "medium",
                        "message": f"Invalid posture '{posture}' in track {track_id}, frame {frame_idx}",
                        "details": {"track_id": track_id, "frame": frame_idx, "posture": posture}
                    })

                # Check behavior-posture consistency
                if behavior and posture:
                    if not self._is_behavior_posture_consistent(behavior, posture):
                        issues.append({
                            "type": "behavior_posture_mismatch",
                            "severity": "low",
                            "message": f"Inconsistent behavior-posture: {behavior}-{posture} in track {track_id}, frame {frame_idx}",
                            "details": {"track_id": track_id, "frame": frame_idx, "behavior": behavior, "posture": posture}
                        })

        return issues

    def _is_behavior_posture_consistent(self, behavior: str, posture: str) -> bool:
        """Check if behavior and posture labels are consistent."""
        # Define consistent combinations
        consistent_combinations = {
            "standing_still": ["standing"],
            "walking": ["walking"],
            "running": ["running"],
            "suspicious_looking": ["standing", "walking"],
            "concealing": ["standing", "crouching", "reaching"],
            "aggressive": ["standing", "walking", "running"],
            "loitering": ["standing", "standing_still"],
            "normal": ["standing", "walking", "standing_still"]
        }

        allowed_postures = consistent_combinations.get(behavior, [])
        return posture in allowed_postures

    async def _check_annotation_completeness(
        self,
        work_result: Dict[str, Any],
        original_request: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Check if annotations are complete according to requirements."""
        issues = []

        annotations = work_result.get("annotations", {})
        requirements = original_request.get("annotation_requirements", {})

        # Check if all required annotation types are present
        if requirements.get("annotate_faces", True):
            if "bboxes" not in annotations or not annotations["bboxes"]:
                issues.append({
                    "type": "missing_face_annotations",
                    "severity": "high",
                    "message": "Face detection was required but no bounding boxes found"
                })

        if requirements.get("track_bodies", True):
            if "person_tracks" not in annotations or not annotations["person_tracks"]:
                issues.append({
                    "type": "missing_tracking",
                    "severity": "high",
                    "message": "Body tracking was required but no tracking data found"
                })

        # Estimate expected person count and compare
        estimated_people = self._estimate_expected_people_count(original_request)
        actual_people = len(annotations.get("person_tracks", []))

        completeness_threshold = self.video_thresholds["completeness_min"]
        actual_completeness = actual_people / estimated_people if estimated_people > 0 else 1.0

        if actual_completeness < completeness_threshold:
            issues.append({
                "type": "low_person_detection_completeness",
                "severity": "medium",
                "message": f"Detected {actual_people} people but expected ~{estimated_people} ({actual_completeness:.2%} completeness)",
                "details": {"actual": actual_people, "expected": estimated_people, "completeness": actual_completeness}
            })

        return issues

    def _estimate_expected_people_count(self, original_request: Dict[str, Any]) -> int:
        """Estimate expected number of people based on video characteristics."""
        # In production, would analyze video or use metadata
        # For now, use simple heuristics
        video_duration = original_request.get("video_duration_seconds", 60)
        scene_complexity = original_request.get("scene_complexity", "moderate")

        complexity_multipliers = {"simple": 1, "moderate": 2, "complex": 4}
        base_people = complexity_multipliers.get(scene_complexity, 2)

        # Longer videos might have more people
        duration_factor = min(2.0, video_duration / 300)  # Cap at 2x for 5+ minute videos

        return max(1, int(base_people * duration_factor))

    async def _check_format_compliance(self, work_result: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Check if annotation format complies with standards."""
        issues = []

        # Check required top-level keys
        required_keys = ["annotations", "metadata", "processing_info"]
        for key in required_keys:
            if key not in work_result:
                issues.append({
                    "type": "missing_required_field",
                    "severity": "high",
                    "message": f"Missing required field: {key}"
                })

        # Check annotation structure
        annotations = work_result.get("annotations", {})
        if annotations:
            # Check bbox format
            bboxes = annotations.get("bboxes", {})
            for frame_idx, frame_bboxes in bboxes.items():
                for i, bbox in enumerate(frame_bboxes):
                    if not all(key in bbox for key in ["x", "y", "width", "height"]):
                        issues.append({
                            "type": "invalid_bbox_format",
                            "severity": "medium",
                            "message": f"Bbox {i} in frame {frame_idx} missing required coordinates"
                        })

            # Check person tracks format
            person_tracks = annotations.get("person_tracks", [])
            for track in person_tracks:
                if "person_id" not in track:
                    issues.append({
                        "type": "missing_person_id",
                        "severity": "medium",
                        "message": "Person track missing required person_id"
                    })

        return issues

    async def _evaluate_video_quality_dimensions(
        self,
        work_result: Dict[str, Any],
        original_request: Dict[str, Any],
        requirements: Dict[str, Any]
    ) -> List[QualityDimension]:
        """Evaluate video-specific quality dimensions."""
        dimensions = []

        # Video-specific quality dimensions
        dimensions.append(await self._check_bbox_accuracy(work_result, original_request))
        dimensions.append(await self._check_temporal_consistency_score(work_result, original_request))
        dimensions.append(await self._check_behavior_accuracy(work_result, original_request))
        dimensions.append(await self._check_completeness_score(work_result, original_request))

        return dimensions

    async def _check_bbox_accuracy(
        self,
        work_result: Dict[str, Any],
        original_request: Dict[str, Any]
    ) -> QualityDimension:
        """Evaluate bounding box accuracy quality dimension."""
        issues = []
        suggestions = []

        # Calculate IoU score if AI baseline available
        ai_baseline = work_result.get("ai_baseline_bboxes", {})
        annotations = work_result.get("annotations", {})
        bboxes = annotations.get("bboxes", {})

        if ai_baseline and bboxes:
            all_iou_scores = []

            for frame_idx in bboxes.keys():
                if frame_idx in ai_baseline:
                    frame_iou_scores = self._calculate_frame_bbox_iou(
                        bboxes[frame_idx],
                        ai_baseline[frame_idx]
                    )
                    all_iou_scores.extend(frame_iou_scores)

            if all_iou_scores:
                avg_iou = np.mean(all_iou_scores)
                score = min(1.0, avg_iou / self.video_thresholds["bbox_iou_min"])

                if avg_iou < self.video_thresholds["bbox_iou_min"]:
                    issues.append(f"Average IoU {avg_iou:.3f} below minimum {self.video_thresholds['bbox_iou_min']}")
                    suggestions.append("Review bounding box tightness and accuracy")
            else:
                score = 0.8  # Default if no comparison available
        else:
            score = 0.8  # Default if no AI baseline

        return QualityDimension(
            name="bbox_accuracy",
            score=score,
            weight=self.quality_thresholds["quality_dimensions"]["bbox_accuracy"],
            description="IoU accuracy of bounding boxes around faces and bodies",
            issues=issues,
            suggestions=suggestions
        )

    async def _check_temporal_consistency_score(
        self,
        work_result: Dict[str, Any],
        original_request: Dict[str, Any]
    ) -> QualityDimension:
        """Evaluate temporal tracking consistency quality dimension."""
        issues = []
        suggestions = []

        annotations = work_result.get("annotations", {})
        person_tracks = annotations.get("person_tracks", [])

        if not person_tracks:
            score = 0.0
            issues.append("No person tracking data found")
        else:
            consistency_scores = []

            for track in person_tracks:
                track_frames = track.get("frames", {})
                if len(track_frames) >= 2:
                    drift = self._measure_tracking_drift(track_frames)
                    # Convert drift to consistency score (lower drift = higher consistency)
                    consistency = max(0.0, 1.0 - drift * 10)  # Scale drift to consistency
                    consistency_scores.append(consistency)

            if consistency_scores:
                score = np.mean(consistency_scores)

                if score < self.video_thresholds["tracking_consistency_min"]:
                    issues.append(f"Tracking consistency {score:.3f} below minimum {self.video_thresholds['tracking_consistency_min']}")
                    suggestions.append("Review tracking accuracy and fix breaks in person trajectories")
            else:
                score = 0.0
                issues.append("No trackable sequences found")

        return QualityDimension(
            name="temporal_consistency",
            score=score,
            weight=self.quality_thresholds["quality_dimensions"]["temporal_consistency"],
            description="Consistency of person tracking across video frames",
            issues=issues,
            suggestions=suggestions
        )

    async def _check_behavior_accuracy(
        self,
        work_result: Dict[str, Any],
        original_request: Dict[str, Any]
    ) -> QualityDimension:
        """Evaluate behavior classification accuracy quality dimension."""
        issues = []
        suggestions = []

        # For now, use confidence scores and validation
        annotations = work_result.get("annotations", {})
        person_tracks = annotations.get("person_tracks", [])

        behavior_confidence_scores = []
        invalid_labels = 0
        total_labels = 0

        valid_behaviors = self.domain_config["domain_settings"]["security_video"]["annotation_types"]["behavior"]

        for track in person_tracks:
            track_frames = track.get("frames", {})

            for frame_data in track_frames.values():
                behavior = frame_data.get("behavior")
                behavior_confidence = frame_data.get("behavior_confidence", 0.8)

                if behavior:
                    total_labels += 1

                    if behavior not in valid_behaviors:
                        invalid_labels += 1
                    else:
                        behavior_confidence_scores.append(behavior_confidence)

        if total_labels > 0:
            # Calculate score based on confidence and validity
            avg_confidence = np.mean(behavior_confidence_scores) if behavior_confidence_scores else 0.5
            validity_rate = 1.0 - (invalid_labels / total_labels)
            score = avg_confidence * validity_rate

            if score < self.video_thresholds["behavior_accuracy_min"]:
                issues.append(f"Behavior accuracy {score:.3f} below minimum {self.video_thresholds['behavior_accuracy_min']}")
                suggestions.append("Review behavior classifications for accuracy and consistency")

            if invalid_labels > 0:
                issues.append(f"{invalid_labels} invalid behavior labels out of {total_labels}")
                suggestions.append("Ensure all behavior labels use valid categories")
        else:
            score = 0.8  # Default if no behavior labels

        return QualityDimension(
            name="behavior_accuracy",
            score=score,
            weight=self.quality_thresholds["quality_dimensions"]["behavior_accuracy"],
            description="Accuracy of behavior and posture classifications",
            issues=issues,
            suggestions=suggestions
        )

    async def _check_completeness_score(
        self,
        work_result: Dict[str, Any],
        original_request: Dict[str, Any]
    ) -> QualityDimension:
        """Evaluate annotation completeness quality dimension."""
        issues = []
        suggestions = []

        # Check person detection completeness
        estimated_people = self._estimate_expected_people_count(original_request)
        annotations = work_result.get("annotations", {})
        actual_people = len(annotations.get("person_tracks", []))

        completeness_rate = actual_people / estimated_people if estimated_people > 0 else 1.0
        score = min(1.0, completeness_rate)

        if score < self.video_thresholds["completeness_min"]:
            issues.append(f"Person detection completeness {score:.3f} below minimum {self.video_thresholds['completeness_min']}")
            suggestions.append("Review video to ensure all people are detected and tracked")

        # Check annotation completeness for detected people
        missing_annotations = 0
        total_required = 0

        requirements = original_request.get("annotation_requirements", {})
        person_tracks = annotations.get("person_tracks", [])

        for track in person_tracks:
            track_frames = track.get("frames", {})

            for frame_data in track_frames.values():
                if requirements.get("classify_postures", True):
                    total_required += 1
                    if not frame_data.get("posture"):
                        missing_annotations += 1

                if requirements.get("analyze_behavior", True):
                    total_required += 1
                    if not frame_data.get("behavior"):
                        missing_annotations += 1

        if total_required > 0:
            annotation_completeness = 1.0 - (missing_annotations / total_required)
            score = (score + annotation_completeness) / 2  # Average with detection completeness

            if missing_annotations > 0:
                issues.append(f"{missing_annotations} missing annotations out of {total_required} required")
                suggestions.append("Complete all required posture and behavior annotations")

        return QualityDimension(
            name="completeness",
            score=score,
            weight=self.quality_thresholds["quality_dimensions"]["completeness"],
            description="Completeness of person detection and annotation",
            issues=issues,
            suggestions=suggestions
        )

    def _calculate_video_overall_score(self, quality_dimensions: List[QualityDimension]) -> float:
        """Calculate weighted overall quality score for video annotations."""
        if not quality_dimensions:
            return 0.0

        total_weighted_score = 0.0
        total_weight = 0.0

        for dimension in quality_dimensions:
            weighted_score = dimension.score * dimension.weight
            total_weighted_score += weighted_score
            total_weight += dimension.weight

        return total_weighted_score / total_weight if total_weight > 0 else 0.0

    async def _determine_video_quality_pass(
        self,
        overall_score: float,
        quality_dimensions: List[QualityDimension],
        auto_qa_issues: List[Dict[str, Any]],
        requirements: Dict[str, Any]
    ) -> bool:
        """Determine if video annotation work passes quality gate."""
        min_score = requirements.get("min_confidence", 0.95)

        # Check overall score
        if overall_score < min_score:
            return False

        # Check for high-severity auto QA issues
        high_severity_issues = [issue for issue in auto_qa_issues if issue.get("severity") == "high"]
        if high_severity_issues:
            return False

        # Check critical dimension failures
        for dimension in quality_dimensions:
            if dimension.name == "bbox_accuracy" and dimension.score < 0.7:
                return False  # Bounding box accuracy is critical
            if dimension.name == "temporal_consistency" and dimension.score < 0.7:
                return False  # Tracking consistency is critical

        # Video-specific pass criteria
        return await self._check_video_specific_pass_criteria(
            overall_score,
            quality_dimensions,
            auto_qa_issues,
            requirements
        )

    async def _check_video_specific_pass_criteria(
        self,
        overall_score: float,
        quality_dimensions: List[QualityDimension],
        auto_qa_issues: List[Dict[str, Any]],
        requirements: Dict[str, Any]
    ) -> bool:
        """Check video-specific pass/fail criteria."""

        # Check for too many tracking breaks
        tracking_break_issues = [issue for issue in auto_qa_issues if issue.get("type") == "tracking_breaks"]
        if len(tracking_break_issues) > 3:  # More than 3 tracks with breaks
            return False

        # Check for invalid behavior labels
        invalid_behavior_issues = [issue for issue in auto_qa_issues if issue.get("type") == "invalid_behavior_label"]
        if len(invalid_behavior_issues) > 5:  # More than 5 invalid labels
            return False

        # All checks passed
        return True

    async def _generate_video_quality_feedback(
        self,
        quality_dimensions: List[QualityDimension],
        overall_score: float,
        passes_quality: bool,
        auto_qa_issues: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Generate comprehensive video quality feedback."""
        feedback = {
            "overall_assessment": self._get_video_assessment(overall_score, passes_quality),
            "dimension_feedback": {},
            "auto_qa_summary": self._summarize_auto_qa_issues(auto_qa_issues),
            "improvement_suggestions": [],
            "strengths": [],
            "video_specific_notes": []
        }

        # Feedback for each dimension
        for dimension in quality_dimensions:
            feedback["dimension_feedback"][dimension.name] = {
                "score": dimension.score,
                "assessment": self._get_dimension_assessment(dimension.score),
                "issues": dimension.issues,
                "suggestions": dimension.suggestions
            }

            # Collect improvement suggestions
            feedback["improvement_suggestions"].extend(dimension.suggestions)

            # Identify strengths
            if dimension.score > 0.9:
                feedback["strengths"].append(f"Excellent {dimension.name.replace('_', ' ')}")

        # Video-specific feedback
        video_notes = []

        # IoU-specific feedback
        bbox_dim = next((d for d in quality_dimensions if d.name == "bbox_accuracy"), None)
        if bbox_dim and bbox_dim.score > 0.95:
            video_notes.append("Exceptional bounding box precision")
        elif bbox_dim and bbox_dim.score < 0.8:
            video_notes.append("Bounding box accuracy needs improvement - review annotation guidelines")

        # Tracking-specific feedback
        tracking_dim = next((d for d in quality_dimensions if d.name == "temporal_consistency"), None)
        if tracking_dim and tracking_dim.score > 0.95:
            video_notes.append("Excellent person tracking consistency")
        elif tracking_dim and tracking_dim.score < 0.8:
            video_notes.append("Tracking consistency issues detected - review person ID assignments")

        feedback["video_specific_notes"] = video_notes

        return feedback

    def _get_video_assessment(self, score: float, passes: bool) -> str:
        """Get video-specific overall assessment."""
        if not passes:
            return "Video annotation does not meet security quality standards"
        elif score >= 0.95:
            return "Exceptional video annotation quality - ready for security model training"
        elif score >= 0.90:
            return "High quality video annotation - meets security requirements"
        elif score >= 0.85:
            return "Good video annotation quality - acceptable for most security applications"
        else:
            return "Acceptable video annotation quality - may require review for critical applications"

    def _get_dimension_assessment(self, score: float) -> str:
        """Get human-readable dimension assessment."""
        if score >= 0.95:
            return "Exceptional"
        elif score >= 0.90:
            return "Excellent"
        elif score >= 0.85:
            return "Good"
        elif score >= 0.70:
            return "Acceptable"
        else:
            return "Needs improvement"

    def _summarize_auto_qa_issues(self, auto_qa_issues: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Summarize automated QA issues by type and severity."""
        summary = {
            "total_issues": len(auto_qa_issues),
            "by_severity": {"high": 0, "medium": 0, "low": 0},
            "by_type": {},
            "critical_issues": []
        }

        for issue in auto_qa_issues:
            severity = issue.get("severity", "medium")
            issue_type = issue.get("type", "unknown")

            summary["by_severity"][severity] += 1
            summary["by_type"][issue_type] = summary["by_type"].get(issue_type, 0) + 1

            if severity == "high":
                summary["critical_issues"].append(issue["message"])

        return summary

    async def _determine_video_actions(
        self,
        passes_quality: bool,
        quality_dimensions: List[QualityDimension],
        auto_qa_issues: List[Dict[str, Any]],
        requirements: Dict[str, Any]
    ) -> List[str]:
        """Determine required actions for video annotation work."""
        actions = []

        if not passes_quality:
            actions.append("REJECT_AND_RETRY")

        # Check for human review requirements
        if self._requires_video_human_review(quality_dimensions, auto_qa_issues, requirements):
            actions.append("REQUIRE_HUMAN_REVIEW")

        # Check for specific video improvements needed
        low_bbox_accuracy = any(d.name == "bbox_accuracy" and d.score < 0.8 for d in quality_dimensions)
        if low_bbox_accuracy:
            actions.append("IMPROVE_BBOX_ACCURACY")

        poor_tracking = any(d.name == "temporal_consistency" and d.score < 0.8 for d in quality_dimensions)
        if poor_tracking:
            actions.append("FIX_TRACKING_ISSUES")

        # Check for escalation requirements
        high_severity_issues = [issue for issue in auto_qa_issues if issue.get("severity") == "high"]
        if len(high_severity_issues) >= 3:
            actions.append("ESCALATE_TO_EXPERT")

        return actions if actions else ["ACCEPT"]

    def _requires_video_human_review(
        self,
        quality_dimensions: List[QualityDimension],
        auto_qa_issues: List[Dict[str, Any]],
        requirements: Dict[str, Any]
    ) -> bool:
        """Determine if video work requires human review."""
        # Always require review if configured
        if requirements.get("always_require_human_review", False):
            return True

        # Require review for critical auto QA issues
        critical_issue_types = ["missing_bboxes", "missing_tracking", "invalid_bbox_format"]
        has_critical_issues = any(issue.get("type") in critical_issue_types for issue in auto_qa_issues)
        if has_critical_issues:
            return True

        # Require review for low confidence in critical dimensions
        review_threshold = requirements.get("human_review_threshold", 0.85)
        for dimension in quality_dimensions:
            if dimension.name in ["bbox_accuracy", "temporal_consistency"] and dimension.score < review_threshold:
                return True

        return False

    def _create_quality_breakdown(self, quality_dimensions: List[QualityDimension]) -> Dict[str, Any]:
        """Create detailed quality breakdown for metadata."""
        breakdown = {}

        for dimension in quality_dimensions:
            breakdown[dimension.name] = {
                "score": dimension.score,
                "weight": dimension.weight,
                "weighted_contribution": dimension.score * dimension.weight,
                "issues_count": len(dimension.issues),
                "suggestions_count": len(dimension.suggestions)
            }

        return breakdown

    async def _get_video_analysis_metadata(self, work_result: Dict[str, Any]) -> Dict[str, Any]:
        """Get video-specific analysis metadata."""
        annotations = work_result.get("annotations", {})

        return {
            "total_frames_annotated": len(annotations.get("bboxes", {})),
            "total_people_tracked": len(annotations.get("person_tracks", [])),
            "annotation_types_present": list(annotations.keys()),
            "processing_time_seconds": work_result.get("processing_info", {}).get("total_time_seconds", 0),
            "automated_qa_performed": True,
            "quality_check_timestamp": "2024-01-01T00:00:00Z"  # Would use actual timestamp
        }

# Example usage and testing
if __name__ == "__main__":
    import asyncio

    async def test_security_video_quality_checker():
        """Test the security video quality checker with sample data."""
        checker = SecurityVideoWorkQualityChecker()

        # Sample video annotation result
        work_result = {
            "annotations": {
                "bboxes": {
                    "0": [{"x": 100, "y": 150, "width": 80, "height": 120, "confidence": 0.95}],
                    "1": [{"x": 105, "y": 155, "width": 82, "height": 125, "confidence": 0.93}]
                },
                "person_tracks": [
                    {
                        "person_id": "person_001",
                        "frames": {
                            "0": {
                                "bbox": {"x": 100, "y": 150, "width": 80, "height": 120},
                                "posture": "standing",
                                "behavior": "normal",
                                "behavior_confidence": 0.88
                            },
                            "1": {
                                "bbox": {"x": 105, "y": 155, "width": 82, "height": 125},
                                "posture": "walking",
                                "behavior": "normal",
                                "behavior_confidence": 0.90
                            }
                        }
                    }
                ]
            },
            "metadata": {
                "video_duration_seconds": 10,
                "total_frames": 300,
                "resolution": "1920x1080"
            },
            "processing_info": {
                "total_time_seconds": 45,
                "worker_id": "video_specialist_001"
            }
        }

        # Sample original request
        original_request = {
            "video_path": "/path/to/security_video.mp4",
            "annotation_requirements": {
                "annotate_faces": True,
                "track_bodies": True,
                "classify_postures": True,
                "analyze_behavior": True
            },
            "video_duration_seconds": 10,
            "scene_complexity": "moderate"
        }

        # Test quality checking
        try:
            result = await checker.check_if_work_is_good_enough(
                work_result,
                original_request
            )

            print("✅ Video quality check successful!")
            print(f"   Overall Score: {result.overall_score:.3f}")
            print(f"   Passes Quality: {result.passes_quality}")
            print(f"   Required Actions: {result.required_actions}")
            print(f"   Assessment: {result.feedback['overall_assessment']}")

            print("\n📊 Quality Dimensions:")
            for dimension in result.quality_dimensions:
                print(f"   {dimension.name}: {dimension.score:.3f} (weight: {dimension.weight})")

            if result.metadata.get("auto_qa_issues"):
                print(f"\n🔍 Auto QA Issues: {len(result.metadata['auto_qa_issues'])}")

        except Exception as e:
            print(f"❌ Video quality check failed: {e}")

    # Run test
    asyncio.run(test_security_video_quality_checker())