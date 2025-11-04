"""
AV Result Aggregator - Safety-Critical Consensus System
======================================================

Aggregates annotations from multiple sources with safety-first consensus.
Implements zero-miss tolerance and weighted voting for AV training data.
"""

from typing import Dict, List, Any, Optional, Tuple
import logging
import numpy as np
from datetime import datetime, timezone
from dataclasses import dataclass
from enum import Enum
from ..config import get_domain_config, get_quality_thresholds

logger = logging.getLogger(__name__)

class ConsensusMethod(Enum):
    """Consensus aggregation methods"""
    UNION_FOR_SAFETY = "union_for_safety"          # Zero-miss for safety-critical
    WEIGHTED_MAJORITY = "weighted_majority"        # Weighted voting
    EXPERT_OVERRIDE = "expert_override"            # Expert decision wins
    AI_HUMAN_CONSENSUS = "ai_human_consensus"      # AI + human agreement
    CONSERVATIVE_MERGE = "conservative_merge"       # Most conservative choice

@dataclass
class AnnotationSource:
    """Represents an annotation source with metadata"""
    source_id: str
    source_type: str  # "ai_agent", "human_expert", "human_reviewer"
    confidence: float
    historical_accuracy: float
    safety_critical_accuracy: float
    domain_expertise: float
    annotations: Dict[str, Any]
    processing_time_ms: int
    certification_level: str

@dataclass
class ConsensusResult:
    """Result of consensus aggregation"""
    final_annotations: Dict[str, Any]
    consensus_method: ConsensusMethod
    confidence_score: float
    participating_sources: List[str]
    disagreements: List[Dict[str, Any]]
    safety_escalations: List[str]
    quality_metrics: Dict[str, float]
    requires_expert_review: bool
    audit_trail: List[Dict[str, Any]]

class AVResultAggregator:
    """
    AV-specific result aggregator with safety-critical consensus methods.

    Key Features:
    - Zero-miss aggregation for pedestrians/cyclists/children
    - Weighted voting based on annotator accuracy history
    - Expert override for safety-critical disagreements
    - Conservative bias for ambiguous cases
    - Regulatory audit trail generation
    """

    def __init__(self):
        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()

        # Aggregation statistics
        self.aggregation_stats = {
            "sequences_aggregated": 0,
            "safety_critical_unions": 0,
            "expert_overrides": 0,
            "disagreements_resolved": 0,
            "quality_escalations": 0,
            "zero_miss_applications": 0,
            "consensus_failures": 0
        }

    async def aggregate_annotations(self, annotation_sources: List[AnnotationSource],
                                  sequence_metadata: Dict[str, Any]) -> ConsensusResult:
        """
        Aggregate annotations from multiple sources using safety-first consensus.

        Args:
            annotation_sources: List of annotation sources to aggregate
            sequence_metadata: Video sequence metadata and requirements

        Returns:
            ConsensusResult with aggregated annotations and audit trail
        """
        sequence_id = sequence_metadata.get("sequence_id", "unknown")
        logger.info(f"Aggregating annotations for sequence {sequence_id} from {len(annotation_sources)} sources")

        try:
            # Initialize consensus tracking
            consensus_result = ConsensusResult(
                final_annotations={},
                consensus_method=ConsensusMethod.WEIGHTED_MAJORITY,
                confidence_score=0.0,
                participating_sources=[source.source_id for source in annotation_sources],
                disagreements=[],
                safety_escalations=[],
                quality_metrics={},
                requires_expert_review=False,
                audit_trail=[]
            )

            # Step 1: Safety-Critical Object Aggregation (ZERO MISS)
            safety_critical_result = await self._aggregate_safety_critical_objects(
                annotation_sources, sequence_metadata, consensus_result
            )

            # Step 2: Vehicle and Object Aggregation (Weighted Consensus)
            vehicle_result = await self._aggregate_vehicle_objects(
                annotation_sources, sequence_metadata, consensus_result
            )

            # Step 3: 3D Bounding Box Aggregation (Precision Weighted)
            bbox_3d_result = await self._aggregate_3d_bounding_boxes(
                annotation_sources, sequence_metadata, consensus_result
            )

            # Step 4: Lane and Sign Aggregation (Expert Priority)
            lane_sign_result = await self._aggregate_lanes_and_signs(
                annotation_sources, sequence_metadata, consensus_result
            )

            # Step 5: Rare Event Aggregation (Conservative Union)
            rare_event_result = await self._aggregate_rare_events(
                annotation_sources, sequence_metadata, consensus_result
            )

            # Step 6: Final Consensus Validation
            final_result = await self._validate_and_finalize_consensus(
                consensus_result, annotation_sources, sequence_metadata
            )

            # Update statistics
            self._update_aggregation_stats(final_result)

            logger.info(f"Aggregation complete for sequence {sequence_id}: confidence {final_result.confidence_score:.2f}")
            return final_result

        except Exception as e:
            logger.error(f"Aggregation failed for sequence {sequence_id}: {e}")
            self.aggregation_stats["consensus_failures"] += 1
            raise

    async def _aggregate_safety_critical_objects(self, annotation_sources: List[AnnotationSource],
                                               sequence_metadata: Dict[str, Any],
                                               consensus_result: ConsensusResult) -> Dict[str, Any]:
        """
        Aggregate safety-critical objects (pedestrians, cyclists, children) with ZERO-MISS tolerance.

        Strategy:
        - Union of all detections for maximum recall
        - Conservative bias - include if any annotator detected
        - Expert verification for conflicts
        - Immediate escalation for missed safety objects
        """

        safety_classes = ["pedestrian", "cyclist", "child"]
        aggregated_safety_objects = []
        safety_disagreements = []

        for safety_class in safety_classes:
            # Collect all detections of this class from all sources
            all_detections = []
            source_detections = {}

            for source in annotation_sources:
                objects = source.annotations.get("objects", [])
                class_objects = [obj for obj in objects if obj.get("class") == safety_class]

                all_detections.extend(class_objects)
                source_detections[source.source_id] = class_objects

            if not all_detections:
                continue  # No objects of this class detected

            # Group similar detections (IoU-based clustering)
            detection_clusters = self._cluster_similar_detections(all_detections)

            for cluster in detection_clusters:
                # Apply ZERO-MISS logic: union approach for safety
                consensus_detection = await self._create_safety_consensus_detection(
                    cluster, source_detections, annotation_sources, safety_class
                )

                aggregated_safety_objects.append(consensus_detection)

                # Check for disagreements requiring expert review
                if consensus_detection.get("requires_expert_review"):
                    safety_disagreements.append({
                        "object_class": safety_class,
                        "object_id": consensus_detection["object_id"],
                        "reason": consensus_detection.get("disagreement_reason"),
                        "sources_in_disagreement": consensus_detection.get("conflicting_sources", [])
                    })

        # Special handling for children (always escalate)
        children = [obj for obj in aggregated_safety_objects if obj.get("class") == "child"]
        if children:
            consensus_result.safety_escalations.append("children_detected_expert_review_required")
            consensus_result.requires_expert_review = True

        # Update consensus result
        consensus_result.final_annotations["safety_critical_objects"] = aggregated_safety_objects
        consensus_result.disagreements.extend(safety_disagreements)

        if aggregated_safety_objects:
            consensus_result.consensus_method = ConsensusMethod.UNION_FOR_SAFETY
            self.aggregation_stats["safety_critical_unions"] += 1
            self.aggregation_stats["zero_miss_applications"] += 1

        # Add audit trail entry
        consensus_result.audit_trail.append({
            "step": "safety_critical_aggregation",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "method": "union_for_zero_miss",
            "objects_aggregated": len(aggregated_safety_objects),
            "disagreements": len(safety_disagreements),
            "safety_escalations": len([obj for obj in aggregated_safety_objects if obj.get("requires_expert_review")])
        })

        return {"safety_critical_objects": aggregated_safety_objects}

    async def _aggregate_vehicle_objects(self, annotation_sources: List[AnnotationSource],
                                       sequence_metadata: Dict[str, Any],
                                       consensus_result: ConsensusResult) -> Dict[str, Any]:
        """
        Aggregate vehicle detections using weighted majority voting.

        Strategy:
        - Weight by historical accuracy for vehicle detection
        - Require majority agreement for inclusion
        - Handle edge cases with expert review
        """

        all_vehicles = []
        source_vehicles = {}

        # Collect vehicle detections from all sources
        for source in annotation_sources:
            objects = source.annotations.get("objects", [])
            vehicles = [obj for obj in objects if obj.get("class") == "vehicle"]

            all_vehicles.extend(vehicles)
            source_vehicles[source.source_id] = vehicles

        if not all_vehicles:
            consensus_result.final_annotations["vehicles"] = []
            return {"vehicles": []}

        # Cluster similar vehicle detections
        vehicle_clusters = self._cluster_similar_detections(all_vehicles)
        aggregated_vehicles = []
        vehicle_disagreements = []

        for cluster in vehicle_clusters:
            # Apply weighted majority voting
            consensus_vehicle = await self._create_weighted_consensus_detection(
                cluster, source_vehicles, annotation_sources, "vehicle"
            )

            if consensus_vehicle.get("include_in_result", True):
                aggregated_vehicles.append(consensus_vehicle)

            # Track disagreements
            if consensus_vehicle.get("has_disagreement"):
                vehicle_disagreements.append({
                    "object_class": "vehicle",
                    "object_id": consensus_vehicle["object_id"],
                    "consensus_confidence": consensus_vehicle.get("consensus_confidence", 0),
                    "voting_breakdown": consensus_vehicle.get("voting_breakdown", {})
                })

        consensus_result.final_annotations["vehicles"] = aggregated_vehicles
        consensus_result.disagreements.extend(vehicle_disagreements)

        # Add audit trail
        consensus_result.audit_trail.append({
            "step": "vehicle_aggregation",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "method": "weighted_majority_voting",
            "objects_aggregated": len(aggregated_vehicles),
            "disagreements": len(vehicle_disagreements)
        })

        return {"vehicles": aggregated_vehicles}

    async def _aggregate_3d_bounding_boxes(self, annotation_sources: List[AnnotationSource],
                                         sequence_metadata: Dict[str, Any],
                                         consensus_result: ConsensusResult) -> Dict[str, Any]:
        """
        Aggregate 3D bounding boxes using precision-weighted averaging.

        Strategy:
        - Weight by historical 3D accuracy
        - Average box parameters with error bounds
        - Escalate high disagreement cases
        """

        # Get all objects with 3D annotations
        all_objects_with_3d = []
        source_3d_objects = {}

        for source in annotation_sources:
            objects = source.annotations.get("objects", [])
            objects_3d = [obj for obj in objects if obj.get("bbox_3d")]

            all_objects_with_3d.extend(objects_3d)
            source_3d_objects[source.source_id] = objects_3d

        if not all_objects_with_3d:
            return {"3d_refined_objects": []}

        # Match objects across sources and aggregate 3D boxes
        object_groups = self._group_objects_across_sources(all_objects_with_3d)
        refined_3d_objects = []
        bbox_disagreements = []

        for object_group in object_groups:
            # Aggregate 3D box using weighted averaging
            consensus_3d_object = await self._create_3d_bbox_consensus(
                object_group, annotation_sources
            )

            refined_3d_objects.append(consensus_3d_object)

            # Check for significant 3D disagreements
            if consensus_3d_object.get("bbox_disagreement_level", 0) > 0.2:
                bbox_disagreements.append({
                    "object_id": consensus_3d_object["object_id"],
                    "object_class": consensus_3d_object.get("class"),
                    "disagreement_level": consensus_3d_object.get("bbox_disagreement_level"),
                    "requires_expert_review": True
                })

        consensus_result.final_annotations["3d_refined_objects"] = refined_3d_objects
        consensus_result.disagreements.extend(bbox_disagreements)

        # Add audit trail
        consensus_result.audit_trail.append({
            "step": "3d_bbox_aggregation",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "method": "precision_weighted_averaging",
            "objects_aggregated": len(refined_3d_objects),
            "high_disagreement_cases": len(bbox_disagreements)
        })

        return {"3d_refined_objects": refined_3d_objects}

    async def _aggregate_lanes_and_signs(self, annotation_sources: List[AnnotationSource],
                                       sequence_metadata: Dict[str, Any],
                                       consensus_result: ConsensusResult) -> Dict[str, Any]:
        """
        Aggregate lane markings and traffic signs with expert priority.

        Strategy:
        - Expert annotations override AI for traffic signals
        - Human verification required for critical signs
        - Pixel-level averaging for lane boundaries
        """

        aggregated_lanes = []
        aggregated_signs = []

        # Aggregate lane markings
        all_lanes = []
        for source in annotation_sources:
            lanes = source.annotations.get("lanes", [])
            all_lanes.extend([(lane, source) for lane in lanes])

        if all_lanes:
            lane_groups = self._group_lanes_by_similarity(all_lanes)
            for lane_group in lane_groups:
                consensus_lane = await self._create_lane_consensus(lane_group)
                aggregated_lanes.append(consensus_lane)

        # Aggregate traffic signs with expert priority
        all_signs = []
        expert_sources = [s for s in annotation_sources if s.source_type == "human_expert"]

        for source in annotation_sources:
            signs = source.annotations.get("signs", [])
            all_signs.extend([(sign, source) for sign in signs])

        if all_signs:
            sign_groups = self._group_signs_by_similarity(all_signs)
            for sign_group in sign_groups:
                consensus_sign = await self._create_sign_consensus(sign_group, expert_sources)
                aggregated_signs.append(consensus_sign)

        consensus_result.final_annotations["lanes"] = aggregated_lanes
        consensus_result.final_annotations["signs"] = aggregated_signs

        # Add audit trail
        consensus_result.audit_trail.append({
            "step": "lanes_signs_aggregation",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "method": "expert_priority_consensus",
            "lanes_aggregated": len(aggregated_lanes),
            "signs_aggregated": len(aggregated_signs)
        })

        return {"lanes": aggregated_lanes, "signs": aggregated_signs}

    async def _aggregate_rare_events(self, annotation_sources: List[AnnotationSource],
                                   sequence_metadata: Dict[str, Any],
                                   consensus_result: ConsensusResult) -> Dict[str, Any]:
        """
        Aggregate rare events with conservative union approach.

        Strategy:
        - Include any rare event detected by any source
        - Require expert confirmation for all rare events
        - Conservative bias - better to over-flag than miss
        """

        all_rare_events = []
        expert_confirmed_events = []

        # Collect all rare events from all sources
        for source in annotation_sources:
            rare_events = source.annotations.get("rare_events", [])
            for event in rare_events:
                event["detected_by_source"] = source.source_id
                event["source_type"] = source.source_type
                all_rare_events.append(event)

        # Conservative union - include any rare event detected
        unique_rare_events = self._deduplicate_rare_events(all_rare_events)

        # Require expert confirmation for all rare events
        for event in unique_rare_events:
            if not event.get("expert_confirmed") and event.get("source_type") != "human_expert":
                consensus_result.requires_expert_review = True
                consensus_result.safety_escalations.append(f"rare_event_{event.get('type')}_needs_expert_confirmation")

        consensus_result.final_annotations["rare_events"] = unique_rare_events

        if unique_rare_events:
            consensus_result.consensus_method = ConsensusMethod.CONSERVATIVE_MERGE

        # Add audit trail
        consensus_result.audit_trail.append({
            "step": "rare_events_aggregation",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "method": "conservative_union",
            "events_aggregated": len(unique_rare_events),
            "expert_confirmations_needed": len([e for e in unique_rare_events if not e.get("expert_confirmed")])
        })

        return {"rare_events": unique_rare_events}

    async def _validate_and_finalize_consensus(self, consensus_result: ConsensusResult,
                                             annotation_sources: List[AnnotationSource],
                                             sequence_metadata: Dict[str, Any]) -> ConsensusResult:
        """
        Validate final consensus and compute quality metrics.
        """

        # Calculate overall confidence score
        consensus_result.confidence_score = await self._calculate_overall_confidence(
            consensus_result, annotation_sources
        )

        # Calculate quality metrics
        consensus_result.quality_metrics = await self._calculate_quality_metrics(
            consensus_result, annotation_sources
        )

        # Final safety validation
        safety_validation = await self._final_safety_validation(consensus_result)
        if not safety_validation["passed"]:
            consensus_result.requires_expert_review = True
            consensus_result.safety_escalations.extend(safety_validation["violations"])

        # Determine if expert review is required
        if (consensus_result.confidence_score < 0.95 or
            len(consensus_result.disagreements) > 3 or
            consensus_result.safety_escalations):
            consensus_result.requires_expert_review = True

        # Add final audit trail entry
        consensus_result.audit_trail.append({
            "step": "final_validation",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "confidence_score": consensus_result.confidence_score,
            "requires_expert_review": consensus_result.requires_expert_review,
            "total_disagreements": len(consensus_result.disagreements),
            "safety_escalations": len(consensus_result.safety_escalations)
        })

        self.aggregation_stats["sequences_aggregated"] += 1
        if consensus_result.disagreements:
            self.aggregation_stats["disagreements_resolved"] += len(consensus_result.disagreements)

        return consensus_result

    # Helper methods for consensus creation

    async def _create_safety_consensus_detection(self, cluster: List[Dict], source_detections: Dict,
                                               annotation_sources: List[AnnotationSource],
                                               safety_class: str) -> Dict[str, Any]:
        """Create consensus detection for safety-critical object."""

        # Count votes from each source
        source_votes = {}
        confidence_scores = []
        bbox_candidates = []

        for detection in cluster:
            source_id = detection.get("source_id")
            if source_id:
                source_votes[source_id] = source_votes.get(source_id, 0) + 1
                confidence_scores.append(detection.get("confidence", 0))
                bbox_candidates.append(detection.get("bbox_2d", []))

        # ZERO-MISS logic: include if ANY annotator detected (conservative)
        consensus_detection = {
            "object_id": f"{safety_class}_{datetime.now().microsecond}",
            "class": safety_class,
            "consensus_method": "union_for_safety",
            "source_votes": len(source_votes),
            "confidence": max(confidence_scores) if confidence_scores else 0.8,
            "requires_expert_review": False,
            "zero_miss_applied": True
        }

        # Use highest confidence bounding box
        if bbox_candidates:
            best_detection = cluster[np.argmax(confidence_scores)]
            consensus_detection["bbox_2d"] = best_detection.get("bbox_2d")
            consensus_detection["bbox_3d"] = best_detection.get("bbox_3d")

        # Check for conflicts requiring expert review
        if len(source_votes) == 1 and safety_class in ["pedestrian", "child"]:
            # Single annotator detection for critical class - needs verification
            consensus_detection["requires_expert_review"] = True
            consensus_detection["disagreement_reason"] = "single_annotator_safety_critical"

        # Children always require expert review
        if safety_class == "child":
            consensus_detection["requires_expert_review"] = True
            consensus_detection["child_safety_protocol"] = True

        return consensus_detection

    async def _create_weighted_consensus_detection(self, cluster: List[Dict], source_detections: Dict,
                                                 annotation_sources: List[AnnotationSource],
                                                 object_class: str) -> Dict[str, Any]:
        """Create weighted consensus detection for vehicles."""

        # Weight votes by source accuracy
        weighted_votes = 0
        total_weight = 0
        confidence_sum = 0
        bbox_weighted_sum = np.zeros(4)  # [x, y, w, h]

        source_weights = {}
        for source in annotation_sources:
            if object_class == "vehicle":
                weight = source.historical_accuracy * 0.7 + source.domain_expertise * 0.3
            else:
                weight = source.historical_accuracy
            source_weights[source.source_id] = weight

        for detection in cluster:
            source_id = detection.get("source_id")
            if source_id in source_weights:
                weight = source_weights[source_id]
                weighted_votes += weight
                total_weight += weight
                confidence_sum += detection.get("confidence", 0) * weight

                bbox = detection.get("bbox_2d", [0, 0, 0, 0])
                if len(bbox) == 4:
                    bbox_weighted_sum += np.array(bbox) * weight

        # Require majority weighted vote for inclusion
        consensus_threshold = 0.5
        include_detection = (weighted_votes / total_weight) >= consensus_threshold if total_weight > 0 else False

        consensus_detection = {
            "object_id": f"{object_class}_{datetime.now().microsecond}",
            "class": object_class,
            "consensus_method": "weighted_majority",
            "weighted_vote_score": weighted_votes / total_weight if total_weight > 0 else 0,
            "confidence": confidence_sum / total_weight if total_weight > 0 else 0,
            "include_in_result": include_detection,
            "has_disagreement": (weighted_votes / total_weight) < 0.8 if total_weight > 0 else True
        }

        if total_weight > 0 and include_detection:
            consensus_detection["bbox_2d"] = (bbox_weighted_sum / total_weight).tolist()

        return consensus_detection

    async def _create_3d_bbox_consensus(self, object_group: List[Dict],
                                      annotation_sources: List[AnnotationSource]) -> Dict[str, Any]:
        """Create consensus 3D bounding box using weighted averaging."""

        # Weight by 3D accuracy history
        weights = []
        bbox_3d_params = []
        confidences = []

        source_weights = {}
        for source in annotation_sources:
            # Use safety-critical accuracy for safety objects, general accuracy for others
            weight = getattr(source, 'bbox_3d_accuracy', source.historical_accuracy)
            source_weights[source.source_id] = weight

        for obj in object_group:
            source_id = obj.get("source_id")
            if source_id in source_weights and obj.get("bbox_3d"):
                weight = source_weights[source_id]
                weights.append(weight)
                bbox_3d_params.append(obj["bbox_3d"])
                confidences.append(obj.get("confidence", 0.8))

        if not bbox_3d_params:
            return {}

        # Weighted average of 3D parameters
        weighted_bbox_3d = {}
        total_weight = sum(weights)

        for param in ["x", "y", "z", "length", "width", "height"]:
            values = [bbox.get(param, 0) for bbox in bbox_3d_params]
            weighted_value = sum(v * w for v, w in zip(values, weights)) / total_weight
            weighted_bbox_3d[param] = weighted_value

        # Handle orientation separately (circular averaging)
        orientations = [bbox.get("orientation", 0) for bbox in bbox_3d_params]
        weighted_orientation = self._circular_weighted_average(orientations, weights)
        weighted_bbox_3d["orientation"] = weighted_orientation

        # Calculate disagreement level
        disagreement_level = self._calculate_3d_disagreement(bbox_3d_params)

        consensus_object = {
            "object_id": object_group[0].get("object_id", f"obj_{datetime.now().microsecond}"),
            "class": object_group[0].get("class"),
            "bbox_3d": weighted_bbox_3d,
            "confidence": sum(c * w for c, w in zip(confidences, weights)) / total_weight,
            "consensus_method": "weighted_3d_averaging",
            "bbox_disagreement_level": disagreement_level,
            "sources_count": len(weights)
        }

        return consensus_object

    # Helper methods for grouping and clustering

    def _cluster_similar_detections(self, detections: List[Dict]) -> List[List[Dict]]:
        """Cluster similar detections using IoU-based grouping."""
        clusters = []
        used_indices = set()

        for i, detection1 in enumerate(detections):
            if i in used_indices:
                continue

            cluster = [detection1]
            used_indices.add(i)

            for j, detection2 in enumerate(detections[i+1:], i+1):
                if j in used_indices:
                    continue

                # Check if detections are similar (IoU > 0.5)
                if self._calculate_detection_similarity(detection1, detection2) > 0.5:
                    cluster.append(detection2)
                    used_indices.add(j)

            clusters.append(cluster)

        return clusters

    def _group_objects_across_sources(self, objects: List[Dict]) -> List[List[Dict]]:
        """Group same objects detected across different sources."""
        # Simplified grouping by class and spatial proximity
        groups = []
        used_objects = set()

        for i, obj1 in enumerate(objects):
            if i in used_objects:
                continue

            group = [obj1]
            used_objects.add(i)

            for j, obj2 in enumerate(objects[i+1:], i+1):
                if j in used_objects:
                    continue

                if (obj1.get("class") == obj2.get("class") and
                    self._objects_spatially_similar(obj1, obj2)):
                    group.append(obj2)
                    used_objects.add(j)

            groups.append(group)

        return groups

    def _calculate_detection_similarity(self, det1: Dict, det2: Dict) -> float:
        """Calculate similarity between two detections."""
        if det1.get("class") != det2.get("class"):
            return 0.0

        bbox1 = det1.get("bbox_2d", [])
        bbox2 = det2.get("bbox_2d", [])

        if len(bbox1) != 4 or len(bbox2) != 4:
            return 0.0

        # Calculate IoU
        return self._calculate_iou(bbox1, bbox2)

    def _calculate_iou(self, bbox1: List[float], bbox2: List[float]) -> float:
        """Calculate Intersection over Union for 2D bounding boxes."""
        x1, y1, w1, h1 = bbox1
        x2, y2, w2, h2 = bbox2

        # Calculate intersection
        xi = max(x1, x2)
        yi = max(y1, y2)
        wi = max(0, min(x1 + w1, x2 + w2) - xi)
        hi = max(0, min(y1 + h1, y2 + h2) - yi)

        intersection = wi * hi
        union = w1 * h1 + w2 * h2 - intersection

        return intersection / union if union > 0 else 0

    def _objects_spatially_similar(self, obj1: Dict, obj2: Dict) -> bool:
        """Check if objects are spatially similar."""
        bbox1 = obj1.get("bbox_2d", [])
        bbox2 = obj2.get("bbox_2d", [])

        if len(bbox1) != 4 or len(bbox2) != 4:
            return False

        return self._calculate_iou(bbox1, bbox2) > 0.3

    def _circular_weighted_average(self, angles: List[float], weights: List[float]) -> float:
        """Calculate weighted average of angles (handles 0-360 wraparound)."""
        if not angles or not weights:
            return 0.0

        # Convert to unit vectors and average
        x_sum = sum(w * np.cos(np.radians(a)) for a, w in zip(angles, weights))
        y_sum = sum(w * np.sin(np.radians(a)) for a, w in zip(angles, weights))
        total_weight = sum(weights)

        x_avg = x_sum / total_weight
        y_avg = y_sum / total_weight

        # Convert back to angle
        avg_angle = np.degrees(np.arctan2(y_avg, x_avg))
        return avg_angle % 360

    def _calculate_3d_disagreement(self, bbox_3d_list: List[Dict]) -> float:
        """Calculate level of disagreement between 3D bounding boxes."""
        if len(bbox_3d_list) < 2:
            return 0.0

        # Calculate coefficient of variation for key parameters
        params = ["x", "y", "z", "length", "width", "height"]
        disagreements = []

        for param in params:
            values = [bbox.get(param, 0) for bbox in bbox_3d_list]
            if values:
                mean_val = np.mean(values)
                std_val = np.std(values)
                cv = std_val / mean_val if mean_val != 0 else 0
                disagreements.append(cv)

        return np.mean(disagreements) if disagreements else 0.0

    # Additional helper methods

    def _group_lanes_by_similarity(self, lanes_with_sources: List[Tuple]) -> List[List[Tuple]]:
        """Group similar lanes from different sources."""
        # Simplified grouping by lane type and position
        groups = []
        used_indices = set()

        for i, (lane1, source1) in enumerate(lanes_with_sources):
            if i in used_indices:
                continue

            group = [(lane1, source1)]
            used_indices.add(i)

            for j, (lane2, source2) in enumerate(lanes_with_sources[i+1:], i+1):
                if j in used_indices:
                    continue

                if (lane1.get("type") == lane2.get("type") and
                    lane1.get("lane_id", "").startswith(lane2.get("lane_id", "")[:4])):
                    group.append((lane2, source2))
                    used_indices.add(j)

            groups.append(group)

        return groups

    def _group_signs_by_similarity(self, signs_with_sources: List[Tuple]) -> List[List[Tuple]]:
        """Group similar signs from different sources."""
        # Simplified grouping by sign type and position
        groups = []
        used_indices = set()

        for i, (sign1, source1) in enumerate(signs_with_sources):
            if i in used_indices:
                continue

            group = [(sign1, source1)]
            used_indices.add(i)

            for j, (sign2, source2) in enumerate(signs_with_sources[i+1:], i+1):
                if j in used_indices:
                    continue

                if (sign1.get("type") == sign2.get("type") and
                    sign1.get("sign_id", "").startswith(sign2.get("sign_id", "")[:4])):
                    group.append((sign2, source2))
                    used_indices.add(j)

            groups.append(group)

        return groups

    async def _create_lane_consensus(self, lane_group: List[Tuple]) -> Dict[str, Any]:
        """Create consensus lane marking."""
        # Use the lane with highest confidence
        best_lane = max(lane_group, key=lambda x: x[0].get("confidence", 0))
        consensus_lane = best_lane[0].copy()
        consensus_lane["consensus_method"] = "highest_confidence"
        consensus_lane["sources_count"] = len(lane_group)
        return consensus_lane

    async def _create_sign_consensus(self, sign_group: List[Tuple], expert_sources: List[AnnotationSource]) -> Dict[str, Any]:
        """Create consensus traffic sign with expert priority."""
        # Prioritize expert annotations for traffic lights
        expert_signs = [(sign, source) for sign, source in sign_group
                       if any(source.source_id == exp.source_id for exp in expert_sources)]

        if expert_signs and sign_group[0][0].get("type") == "traffic_light":
            # Use expert annotation for traffic light state
            consensus_sign = expert_signs[0][0].copy()
            consensus_sign["expert_verified"] = True
        else:
            # Use highest confidence for other signs
            best_sign = max(sign_group, key=lambda x: x[0].get("confidence", 0))
            consensus_sign = best_sign[0].copy()

        consensus_sign["consensus_method"] = "expert_priority" if expert_signs else "highest_confidence"
        consensus_sign["sources_count"] = len(sign_group)
        return consensus_sign

    def _deduplicate_rare_events(self, rare_events: List[Dict]) -> List[Dict]:
        """Remove duplicate rare events."""
        unique_events = []
        seen_events = set()

        for event in rare_events:
            event_key = (event.get("type"), event.get("timestamp", "")[:10])  # Type + date
            if event_key not in seen_events:
                unique_events.append(event)
                seen_events.add(event_key)

        return unique_events

    async def _calculate_overall_confidence(self, consensus_result: ConsensusResult,
                                          annotation_sources: List[AnnotationSource]) -> float:
        """Calculate overall confidence score for consensus."""

        # Weight factors
        source_confidence = np.mean([source.confidence for source in annotation_sources])
        disagreement_penalty = len(consensus_result.disagreements) * 0.05
        safety_escalation_penalty = len(consensus_result.safety_escalations) * 0.1

        # Base confidence from sources
        base_confidence = source_confidence

        # Penalty for disagreements and escalations
        final_confidence = max(0.5, base_confidence - disagreement_penalty - safety_escalation_penalty)

        return min(1.0, final_confidence)

    async def _calculate_quality_metrics(self, consensus_result: ConsensusResult,
                                       annotation_sources: List[AnnotationSource]) -> Dict[str, float]:
        """Calculate quality metrics for aggregated result."""

        safety_objects = consensus_result.final_annotations.get("safety_critical_objects", [])
        vehicles = consensus_result.final_annotations.get("vehicles", [])

        return {
            "safety_critical_objects_count": len(safety_objects),
            "vehicles_count": len(vehicles),
            "total_objects": len(safety_objects) + len(vehicles),
            "consensus_confidence": consensus_result.confidence_score,
            "disagreement_rate": len(consensus_result.disagreements) / max(1, len(annotation_sources)),
            "source_agreement_rate": 1.0 - (len(consensus_result.disagreements) / max(1, len(safety_objects) + len(vehicles)))
        }

    async def _final_safety_validation(self, consensus_result: ConsensusResult) -> Dict[str, Any]:
        """Perform final safety validation on consensus result."""

        violations = []

        # Check safety-critical objects have proper handling
        safety_objects = consensus_result.final_annotations.get("safety_critical_objects", [])
        children = [obj for obj in safety_objects if obj.get("class") == "child"]

        if children and not consensus_result.requires_expert_review:
            violations.append("children_detected_without_expert_review")

        # Check for single-source safety detections
        single_source_safety = [obj for obj in safety_objects
                               if obj.get("source_votes", 0) == 1 and obj.get("class") in ["pedestrian", "child"]]

        if single_source_safety:
            violations.append("single_source_safety_critical_detections")

        return {
            "passed": len(violations) == 0,
            "violations": violations
        }

    def _update_aggregation_stats(self, consensus_result: ConsensusResult) -> None:
        """Update aggregation statistics."""

        if consensus_result.consensus_method == ConsensusMethod.EXPERT_OVERRIDE:
            self.aggregation_stats["expert_overrides"] += 1

        if consensus_result.requires_expert_review:
            self.aggregation_stats["quality_escalations"] += 1

    def get_aggregation_stats(self) -> Dict[str, Any]:
        """Get aggregation statistics."""
        return self.aggregation_stats.copy()