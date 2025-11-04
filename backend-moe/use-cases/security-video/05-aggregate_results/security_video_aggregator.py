"""
Security Video Result Aggregator
================================

Aggregates multiple security video processing results when needed.
Inherits from BaseResultAggregator to ensure consistent pipeline behavior.
"""

import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent.parent.parent / "system-infrastructure"))

from typing import Dict, List, Any, Optional
import logging
from datetime import datetime

from pipeline import BaseResultAggregator, ProcessingResult, ProcessingContext, AggregationResult
from ..config import get_domain_config

logger = logging.getLogger(__name__)

class SecurityVideoAggregator(BaseResultAggregator):
    """
    Aggregator for security video processing results.

    Combines multiple video processing results when tasks are split
    across multiple workers or when consensus is needed.
    """

    def __init__(self):
        super().__init__("security-video")
        self.domain_config = get_domain_config()

    async def aggregate_domain_results(self, results: List[ProcessingResult], context: ProcessingContext) -> AggregationResult:
        """
        Aggregate multiple security video processing results.

        Args:
            results: List of processing results to aggregate
            context: Processing context

        Returns:
            AggregationResult with combined output
        """
        if len(results) == 1:
            # Single result - just pass through with aggregation metadata
            return AggregationResult(
                aggregated_output=results[0].output,
                confidence=results[0].confidence,
                source_count=1,
                aggregation_method="single_result_passthrough",
                consistency_score=1.0
            )

        # Get the task type from the first result
        task_type = results[0].output.get("task_type", "unknown")

        logger.info(f"Aggregating {len(results)} security video results for task: {task_type}")

        # Route to appropriate aggregation method based on task type
        if task_type == "face_detection":
            return await self._aggregate_face_detection_results(results, context)
        elif task_type == "behavior_analysis":
            return await self._aggregate_behavior_analysis_results(results, context)
        elif task_type == "intrusion_detection":
            return await self._aggregate_intrusion_detection_results(results, context)
        elif task_type == "object_tracking":
            return await self._aggregate_object_tracking_results(results, context)
        elif task_type == "crowd_analysis":
            return await self._aggregate_crowd_analysis_results(results, context)
        elif task_type == "suspicious_activity":
            return await self._aggregate_suspicious_activity_results(results, context)
        else:
            # Default aggregation for unknown task types
            return await self._aggregate_generic_results(results, context)

    async def _aggregate_face_detection_results(self, results: List[ProcessingResult], context: ProcessingContext) -> AggregationResult:
        """Aggregate face detection results from multiple workers."""
        all_faces = []
        total_confidence = 0.0

        for result in results:
            detected_faces = result.output.get("detected_faces", [])
            all_faces.extend(detected_faces)
            total_confidence += result.confidence

        # Remove duplicate detections (simple bbox overlap check)
        deduplicated_faces = self._deduplicate_face_detections(all_faces)

        # Calculate aggregated confidence
        avg_confidence = total_confidence / len(results)

        aggregated_output = {
            "task_type": "face_detection",
            "detected_faces": deduplicated_faces,
            "total_faces": len(deduplicated_faces),
            "aggregation_info": {
                "source_results": len(results),
                "original_detections": len(all_faces),
                "after_deduplication": len(deduplicated_faces)
            }
        }

        return AggregationResult(
            aggregated_output=aggregated_output,
            confidence=avg_confidence,
            source_count=len(results),
            aggregation_method="face_detection_consensus",
            consistency_score=self._calculate_face_detection_consistency(results)
        )

    async def _aggregate_behavior_analysis_results(self, results: List[ProcessingResult], context: ProcessingContext) -> AggregationResult:
        """Aggregate behavior analysis results from multiple workers."""
        all_behaviors = []
        total_confidence = 0.0

        for result in results:
            behaviors = result.output.get("detected_behaviors", [])
            all_behaviors.extend(behaviors)
            total_confidence += result.confidence

        # Group similar behaviors and take consensus
        consensus_behaviors = self._consensus_behavior_classification(all_behaviors)

        aggregated_output = {
            "task_type": "behavior_analysis",
            "detected_behaviors": consensus_behaviors,
            "analysis_summary": {
                "normal_behavior_count": len([b for b in consensus_behaviors if b.get("behavior_type") in ["walking", "standing", "sitting"]]),
                "suspicious_behavior_count": len([b for b in consensus_behaviors if b.get("suspicious", False)]),
                "overall_activity_level": "moderate"  # Could be calculated from aggregated data
            },
            "aggregation_info": {
                "source_results": len(results),
                "consensus_threshold": 0.6
            }
        }

        return AggregationResult(
            aggregated_output=aggregated_output,
            confidence=total_confidence / len(results),
            source_count=len(results),
            aggregation_method="behavior_consensus",
            consistency_score=self._calculate_behavior_consistency(results)
        )

    async def _aggregate_intrusion_detection_results(self, results: List[ProcessingResult], context: ProcessingContext) -> AggregationResult:
        """Aggregate intrusion detection results from multiple workers."""
        # For security, be conservative - if any worker detects intrusion, flag it
        intrusion_detected = False
        all_intrusions = []
        max_confidence = 0.0

        for result in results:
            intrusions = result.output.get("detected_intrusions", [])
            all_intrusions.extend(intrusions)

            if any(intrusion.get("intrusion_detected", False) for intrusion in intrusions):
                intrusion_detected = True

            max_confidence = max(max_confidence, result.confidence)

        # Determine alert level based on aggregated results
        alert_level = "red" if intrusion_detected else "green"

        aggregated_output = {
            "task_type": "intrusion_detection",
            "detected_intrusions": all_intrusions,
            "zones_monitored": len(set(i.get("zone_name") for i in all_intrusions)),
            "alert_level": alert_level,
            "aggregation_info": {
                "source_results": len(results),
                "consensus_method": "conservative_or"
            }
        }

        return AggregationResult(
            aggregated_output=aggregated_output,
            confidence=max_confidence,  # Use highest confidence for security
            source_count=len(results),
            aggregation_method="intrusion_conservative_or",
            consistency_score=self._calculate_intrusion_consistency(results)
        )

    async def _aggregate_generic_results(self, results: List[ProcessingResult], context: ProcessingContext) -> AggregationResult:
        """Generic aggregation for unknown task types."""
        # Simple averaging approach
        total_confidence = sum(result.confidence for result in results)
        avg_confidence = total_confidence / len(results)

        # Combine outputs in a list
        combined_outputs = [result.output for result in results]

        aggregated_output = {
            "task_type": results[0].output.get("task_type", "unknown"),
            "aggregated_results": combined_outputs,
            "aggregation_info": {
                "source_results": len(results),
                "method": "generic_combination"
            }
        }

        return AggregationResult(
            aggregated_output=aggregated_output,
            confidence=avg_confidence,
            source_count=len(results),
            aggregation_method="generic_averaging",
            consistency_score=0.8  # Conservative default
        )

    def _deduplicate_face_detections(self, all_faces: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Remove duplicate face detections based on bounding box overlap."""
        if not all_faces:
            return []

        # Simple deduplication based on bbox center proximity
        deduplicated = []
        overlap_threshold = 50  # pixels

        for face in all_faces:
            bbox = face.get("bbox", {})
            center_x = bbox.get("x", 0) + bbox.get("width", 0) / 2
            center_y = bbox.get("y", 0) + bbox.get("height", 0) / 2

            # Check if this face is too close to any existing face
            is_duplicate = False
            for existing_face in deduplicated:
                existing_bbox = existing_face.get("bbox", {})
                existing_center_x = existing_bbox.get("x", 0) + existing_bbox.get("width", 0) / 2
                existing_center_y = existing_bbox.get("y", 0) + existing_bbox.get("height", 0) / 2

                distance = ((center_x - existing_center_x) ** 2 + (center_y - existing_center_y) ** 2) ** 0.5
                if distance < overlap_threshold:
                    is_duplicate = True
                    # Keep the one with higher confidence
                    if face.get("confidence", 0) > existing_face.get("confidence", 0):
                        deduplicated.remove(existing_face)
                        deduplicated.append(face)
                    break

            if not is_duplicate:
                deduplicated.append(face)

        return deduplicated

    def _consensus_behavior_classification(self, all_behaviors: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Create consensus for behavior classifications."""
        # Group behaviors by person and time
        behavior_groups = {}

        for behavior in all_behaviors:
            person_id = behavior.get("person_id", "unknown")
            time_range = behavior.get("time_range", {})
            start_time = time_range.get("start", 0)

            key = f"{person_id}_{start_time}"
            if key not in behavior_groups:
                behavior_groups[key] = []
            behavior_groups[key].append(behavior)

        # For each group, take the behavior with highest confidence
        consensus_behaviors = []
        for group in behavior_groups.values():
            best_behavior = max(group, key=lambda b: b.get("confidence", 0))
            consensus_behaviors.append(best_behavior)

        return consensus_behaviors

    def _calculate_face_detection_consistency(self, results: List[ProcessingResult]) -> float:
        """Calculate consistency score for face detection results."""
        if len(results) <= 1:
            return 1.0

        face_counts = [len(result.output.get("detected_faces", [])) for result in results]
        avg_count = sum(face_counts) / len(face_counts)

        # Lower variance = higher consistency
        variance = sum((count - avg_count) ** 2 for count in face_counts) / len(face_counts)
        consistency = max(0.0, 1.0 - (variance / max(avg_count, 1)))

        return consistency

    def _calculate_behavior_consistency(self, results: List[ProcessingResult]) -> float:
        """Calculate consistency score for behavior analysis results."""
        if len(results) <= 1:
            return 1.0

        # Check consistency of behavior types across results
        all_behavior_types = []
        for result in results:
            behaviors = result.output.get("detected_behaviors", [])
            behavior_types = [b.get("behavior_type") for b in behaviors]
            all_behavior_types.append(set(behavior_types))

        # Calculate intersection over union of behavior types
        if not all_behavior_types:
            return 1.0

        intersection = set.intersection(*all_behavior_types)
        union = set.union(*all_behavior_types)

        consistency = len(intersection) / len(union) if union else 1.0
        return consistency

    def _calculate_intrusion_consistency(self, results: List[ProcessingResult]) -> float:
        """Calculate consistency score for intrusion detection results."""
        if len(results) <= 1:
            return 1.0

        # Check if all results agree on intrusion detection
        intrusion_flags = []
        for result in results:
            intrusions = result.output.get("detected_intrusions", [])
            has_intrusion = any(i.get("intrusion_detected", False) for i in intrusions)
            intrusion_flags.append(has_intrusion)

        # Perfect consistency if all agree, 0.5 if mixed, somewhere in between
        true_count = sum(intrusion_flags)
        if true_count == 0 or true_count == len(intrusion_flags):
            return 1.0  # All agree
        else:
            return 0.5  # Mixed results

# Convenience function to get the aggregator instance
def get_security_video_aggregator() -> SecurityVideoAggregator:
    """Get a configured SecurityVideoAggregator instance."""
    return SecurityVideoAggregator()