"""
Autonomous Vehicle Annotation Specialist
=======================================

Multi-pass annotation workflow for safety-critical AV training data.
Implements zero-miss tolerance for pedestrians and regulatory compliance.
"""

from typing import Dict, List, Any, Optional, Tuple
import asyncio
import logging
import numpy as np
from datetime import datetime, timezone
from dataclasses import dataclass
from enum import Enum
from ..config import get_domain_config, get_quality_thresholds

logger = logging.getLogger(__name__)

class AnnotationPass(Enum):
    """Annotation workflow passes"""
    SAFETY_CRITICAL_DETECTION = "safety_critical_detection"
    VEHICLE_OBJECT_DETECTION = "vehicle_object_detection"
    BBOX_3D_REFINEMENT = "bbox_3d_refinement"
    LANE_SIGN_ANNOTATION = "lane_sign_annotation"
    RARE_EVENT_FLAGGING = "rare_event_flagging"
    FINAL_VALIDATION = "final_validation"

@dataclass
class AnnotationResult:
    """Result of a single annotation pass"""
    pass_type: AnnotationPass
    objects_detected: List[Dict[str, Any]]
    confidence_scores: Dict[str, float]
    annotations: Dict[str, Any]
    processing_time_ms: int
    annotator_id: str
    quality_metrics: Dict[str, float]
    flags: List[str]
    requires_review: bool

@dataclass
class SafetyCriticalObject:
    """Safety-critical object with validation requirements"""
    object_id: str
    object_class: str
    bbox_3d: Dict[str, float]
    confidence: float
    annotator_votes: List[str]
    validation_status: str
    safety_critical_level: int  # 1=critical, 2=high, 3=medium

class AVSafetyCriticalError(Exception):
    """Raised when safety requirements are violated"""
    pass

class AVAnnotationSpecialist:
    """
    AV annotation specialist implementing multi-pass safety-critical workflow.

    Workflow:
    1. Safety-Critical Object Detection (Zero Miss)
    2. Vehicle and Object Detection
    3. 3D Bounding Box Refinement
    4. Lane and Sign Annotation
    5. Rare Event Flagging
    6. Final Validation and Compliance Check
    """

    def __init__(self):
        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()
        self.safety_requirements = self.domain_config["domain_settings"]["autonomous_vehicle"]["safety_requirements"]

        # Statistics tracking
        self.stats = {
            "sequences_processed": 0,
            "safety_critical_objects_detected": 0,
            "pedestrian_detections": 0,
            "child_detections": 0,
            "zero_miss_violations": 0,
            "expert_escalations": 0,
            "regulatory_flags": 0,
            "dual_annotations_performed": 0,
            "quality_failures": 0
        }

    async def annotate_sequence(self, video_sequence: Dict[str, Any],
                              annotators: List[Any], ai_agents: List[Any]) -> Dict[str, Any]:
        """
        Execute complete multi-pass annotation workflow for AV sequence.

        Args:
            video_sequence: Video data and metadata
            annotators: Available human annotators
            ai_agents: Available AI agents

        Returns:
            Complete annotation results with safety validation
        """
        sequence_id = video_sequence.get("sequence_id", f"seq_{datetime.now().isoformat()}")

        logger.info(f"Starting AV annotation workflow for sequence {sequence_id}")
        start_time = datetime.now(timezone.utc)

        try:
            # Initialize results tracking
            workflow_results = {
                "sequence_id": sequence_id,
                "start_time": start_time.isoformat(),
                "pass_results": {},
                "safety_critical_objects": [],
                "final_annotations": {},
                "quality_metrics": {},
                "regulatory_compliance": {},
                "audit_trail": []
            }

            # Pass 1: Safety-Critical Object Detection (ZERO MISS TOLERANCE)
            safety_pass_result = await self._execute_safety_critical_pass(
                video_sequence, annotators, ai_agents, workflow_results
            )
            workflow_results["pass_results"]["safety_critical"] = safety_pass_result

            # Pass 2: Vehicle and Object Detection
            vehicle_pass_result = await self._execute_vehicle_detection_pass(
                video_sequence, annotators, ai_agents, workflow_results
            )
            workflow_results["pass_results"]["vehicle_detection"] = vehicle_pass_result

            # Pass 3: 3D Bounding Box Refinement
            bbox_pass_result = await self._execute_3d_bbox_refinement_pass(
                video_sequence, annotators, ai_agents, workflow_results
            )
            workflow_results["pass_results"]["bbox_refinement"] = bbox_pass_result

            # Pass 4: Lane and Sign Annotation
            lane_pass_result = await self._execute_lane_sign_annotation_pass(
                video_sequence, annotators, ai_agents, workflow_results
            )
            workflow_results["pass_results"]["lane_sign"] = lane_pass_result

            # Pass 5: Rare Event Flagging
            rare_event_result = await self._execute_rare_event_flagging_pass(
                video_sequence, annotators, ai_agents, workflow_results
            )
            workflow_results["pass_results"]["rare_events"] = rare_event_result

            # Pass 6: Final Validation and Compliance Check
            validation_result = await self._execute_final_validation_pass(
                workflow_results, annotators
            )
            workflow_results["pass_results"]["final_validation"] = validation_result

            # Aggregate final results
            final_results = await self._aggregate_final_results(workflow_results)

            # Update statistics
            self._update_stats(workflow_results)

            logger.info(f"Completed AV annotation workflow for sequence {sequence_id}")
            return final_results

        except Exception as e:
            logger.error(f"AV annotation workflow failed for sequence {sequence_id}: {e}")
            await self._handle_workflow_failure(sequence_id, e, workflow_results)
            raise

    async def _execute_safety_critical_pass(self, video_sequence: Dict[str, Any],
                                          annotators: List[Any], ai_agents: List[Any],
                                          workflow_results: Dict[str, Any]) -> AnnotationResult:
        """
        Pass 1: Safety-Critical Object Detection with zero-miss tolerance.

        Strategy:
        - AI agent + dual human annotation for pedestrians/cyclists/children
        - Union of all detections for maximum recall
        - Expert review for any conflicts or uncertainties
        """
        logger.info("Executing safety-critical object detection pass")

        # Filter for safety-critical specialists
        safety_annotators = [a for a in annotators if getattr(a, 'safety_critical_certified', False)]
        cv_ai_agents = [a for a in ai_agents if getattr(a, 'computer_vision_specialized', False)]

        if len(safety_annotators) < 2:
            raise AVSafetyCriticalError("Insufficient safety-critical annotators for dual annotation")

        if not cv_ai_agents:
            raise AVSafetyCriticalError("No CV AI agents available for safety detection")

        # Execute parallel annotations
        ai_detections = await self._ai_safety_detection(cv_ai_agents[0], video_sequence)
        human1_detections = await self._human_safety_detection(safety_annotators[0], video_sequence)
        human2_detections = await self._human_safety_detection(safety_annotators[1], video_sequence)

        # Combine detections with union approach (zero-miss tolerance)
        combined_detections = await self._combine_safety_detections(
            ai_detections, human1_detections, human2_detections, video_sequence
        )

        # Validate safety requirements
        await self._validate_safety_detection_requirements(combined_detections, video_sequence)

        # Create audit trail entry
        workflow_results["audit_trail"].append({
            "pass": "safety_critical_detection",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "ai_agent": cv_ai_agents[0].id,
            "human_annotators": [safety_annotators[0].id, safety_annotators[1].id],
            "detections_count": len(combined_detections["objects"]),
            "pedestrians_detected": len([obj for obj in combined_detections["objects"] if obj["class"] == "pedestrian"]),
            "children_detected": len([obj for obj in combined_detections["objects"] if obj["class"] == "child"])
        })

        return AnnotationResult(
            pass_type=AnnotationPass.SAFETY_CRITICAL_DETECTION,
            objects_detected=combined_detections["objects"],
            confidence_scores=combined_detections["confidence_scores"],
            annotations=combined_detections["annotations"],
            processing_time_ms=combined_detections["processing_time_ms"],
            annotator_id="dual_human_ai_consensus",
            quality_metrics=combined_detections["quality_metrics"],
            flags=combined_detections["flags"],
            requires_review=combined_detections["requires_expert_review"]
        )

    async def _execute_vehicle_detection_pass(self, video_sequence: Dict[str, Any],
                                            annotators: List[Any], ai_agents: List[Any],
                                            workflow_results: Dict[str, Any]) -> AnnotationResult:
        """
        Pass 2: Vehicle and non-safety-critical object detection.

        Strategy:
        - AI-first approach with confidence-based human validation
        - High confidence auto-approval, medium confidence human review
        """
        logger.info("Executing vehicle and object detection pass")

        # Get AI agent for vehicle detection
        cv_ai_agents = [a for a in ai_agents if getattr(a, 'vehicle_detection_specialized', False)]
        if not cv_ai_agents:
            cv_ai_agents = [a for a in ai_agents if getattr(a, 'computer_vision_specialized', False)]

        if not cv_ai_agents:
            raise AVSafetyCriticalError("No AI agents available for vehicle detection")

        # AI performs bulk detection
        ai_results = await self._ai_vehicle_detection(cv_ai_agents[0], video_sequence)

        # Categorize by confidence
        high_confidence = [obj for obj in ai_results["objects"] if obj["confidence"] > 0.90]
        medium_confidence = [obj for obj in ai_results["objects"] if 0.75 < obj["confidence"] <= 0.90]
        low_confidence = [obj for obj in ai_results["objects"] if obj["confidence"] <= 0.75]

        # Auto-approve high confidence detections
        approved_objects = high_confidence.copy()

        # Human validation for medium confidence
        if medium_confidence:
            vehicle_annotators = [a for a in annotators if getattr(a, 'vehicle_annotation_certified', False)]
            if vehicle_annotators:
                validated_medium = await self._human_validate_objects(
                    vehicle_annotators[0], medium_confidence, video_sequence
                )
                approved_objects.extend(validated_medium)

        # Expert review for low confidence
        if low_confidence:
            expert_annotators = [a for a in annotators if getattr(a, 'expertise_level', '') == 'expert']
            if expert_annotators:
                validated_low = await self._expert_review_objects(
                    expert_annotators[0], low_confidence, video_sequence
                )
                approved_objects.extend(validated_low)

        # Calculate quality metrics
        quality_metrics = {
            "total_objects": len(ai_results["objects"]),
            "high_confidence_count": len(high_confidence),
            "human_validated_count": len(medium_confidence),
            "expert_reviewed_count": len(low_confidence),
            "final_approved_count": len(approved_objects)
        }

        return AnnotationResult(
            pass_type=AnnotationPass.VEHICLE_OBJECT_DETECTION,
            objects_detected=approved_objects,
            confidence_scores={obj["object_id"]: obj["confidence"] for obj in approved_objects},
            annotations={"vehicles": approved_objects},
            processing_time_ms=ai_results["processing_time_ms"],
            annotator_id=cv_ai_agents[0].id,
            quality_metrics=quality_metrics,
            flags=ai_results.get("flags", []),
            requires_review=len(low_confidence) > 0
        )

    async def _execute_3d_bbox_refinement_pass(self, video_sequence: Dict[str, Any],
                                             annotators: List[Any], ai_agents: List[Any],
                                             workflow_results: Dict[str, Any]) -> AnnotationResult:
        """
        Pass 3: 3D Bounding Box Refinement for spatial accuracy.

        Strategy:
        - AI provides initial 3D boxes
        - Human refinement based on error tolerance
        - Priority given to safety-critical objects
        """
        logger.info("Executing 3D bounding box refinement pass")

        # Collect all objects from previous passes
        all_objects = []
        all_objects.extend(workflow_results["pass_results"]["safety_critical"].objects_detected)
        all_objects.extend(workflow_results["pass_results"]["vehicle_detection"].objects_detected)

        # Get 3D annotation specialists
        bbox_3d_agents = [a for a in ai_agents if getattr(a, '3d_bbox_specialized', False)]
        bbox_annotators = [a for a in annotators if getattr(a, '3d_annotation_certified', False)]

        if not bbox_3d_agents:
            raise AVSafetyCriticalError("No 3D bbox AI agents available")

        refined_objects = []

        for obj in all_objects:
            # AI provides initial 3D box
            ai_3d_box = await self._ai_estimate_3d_box(bbox_3d_agents[0], obj, video_sequence)

            # Check if within error tolerance
            estimated_error = self._predict_3d_box_error(ai_3d_box, obj)
            error_tolerance = self._get_error_tolerance_for_class(obj["class"])

            if estimated_error <= error_tolerance:
                # AI estimate is good enough
                refined_obj = {**obj, "bbox_3d": ai_3d_box, "refinement_method": "ai_approved"}
                refined_objects.append(refined_obj)
            else:
                # Needs human refinement
                if obj["class"] in ["pedestrian", "cyclist", "child"]:
                    # Safety critical - require expert
                    expert_annotators = [a for a in bbox_annotators if getattr(a, 'expertise_level', '') in ['expert', 'senior']]
                    if expert_annotators:
                        human_3d_box = await self._human_refine_3d_box(
                            expert_annotators[0], ai_3d_box, obj, video_sequence
                        )
                        refined_obj = {**obj, "bbox_3d": human_3d_box, "refinement_method": "expert_refined"}
                        refined_objects.append(refined_obj)
                else:
                    # Non-critical - mid-level annotator sufficient
                    if bbox_annotators:
                        human_3d_box = await self._human_refine_3d_box(
                            bbox_annotators[0], ai_3d_box, obj, video_sequence
                        )
                        refined_obj = {**obj, "bbox_3d": human_3d_box, "refinement_method": "human_refined"}
                        refined_objects.append(refined_obj)

        # Calculate 3D accuracy metrics
        quality_metrics = {
            "objects_processed": len(all_objects),
            "ai_approved": len([obj for obj in refined_objects if obj.get("refinement_method") == "ai_approved"]),
            "human_refined": len([obj for obj in refined_objects if "refined" in obj.get("refinement_method", "")]),
            "average_estimated_error_cm": np.mean([self._predict_3d_box_error(obj.get("bbox_3d", {}), obj) for obj in refined_objects])
        }

        return AnnotationResult(
            pass_type=AnnotationPass.BBOX_3D_REFINEMENT,
            objects_detected=refined_objects,
            confidence_scores={obj["object_id"]: obj.get("3d_confidence", 0.8) for obj in refined_objects},
            annotations={"3d_refined_objects": refined_objects},
            processing_time_ms=len(all_objects) * 1000,  # Estimated 1 second per object
            annotator_id="3d_refinement_pipeline",
            quality_metrics=quality_metrics,
            flags=[],
            requires_review=False
        )

    async def _execute_lane_sign_annotation_pass(self, video_sequence: Dict[str, Any],
                                               annotators: List[Any], ai_agents: List[Any],
                                               workflow_results: Dict[str, Any]) -> AnnotationResult:
        """
        Pass 4: Lane marking and traffic sign annotation.

        Strategy:
        - AI detects lane markings and signs
        - Human validates state-critical elements (traffic lights)
        - Pixel-level accuracy validation for lanes
        """
        logger.info("Executing lane marking and traffic sign annotation pass")

        # Get specialized AI agents
        lane_ai_agents = [a for a in ai_agents if getattr(a, 'lane_detection_specialized', False)]
        sign_ai_agents = [a for a in ai_agents if getattr(a, 'sign_detection_specialized', False)]

        if not lane_ai_agents:
            lane_ai_agents = [a for a in ai_agents if getattr(a, 'computer_vision_specialized', False)]
        if not sign_ai_agents:
            sign_ai_agents = lane_ai_agents

        # AI detects lane markings
        ai_lanes = await self._ai_detect_lane_markings(lane_ai_agents[0], video_sequence)

        # AI detects traffic signs and signals
        ai_signs = await self._ai_detect_traffic_signs(sign_ai_agents[0], video_sequence)

        # Human validation for critical elements
        lane_annotators = [a for a in annotators if getattr(a, 'lane_annotation_certified', False)]

        validated_lanes = ai_lanes.copy()
        validated_signs = []

        # Validate lane markings (pixel accuracy critical)
        if lane_annotators:
            for lane in ai_lanes:
                if lane.get("visibility", 1.0) < 0.7 or lane.get("type") == "construction_marking":
                    # Poor visibility or unusual - human review
                    validated_lane = await self._human_validate_lane(
                        lane_annotators[0], lane, video_sequence
                    )
                    # Update the lane in validated_lanes
                    for i, vl in enumerate(validated_lanes):
                        if vl["lane_id"] == lane["lane_id"]:
                            validated_lanes[i] = validated_lane
                            break

        # Validate traffic signs (state critical for safety)
        for sign in ai_signs:
            if sign.get("type") == "traffic_light":
                # Traffic light state is safety critical - human must verify
                if lane_annotators:
                    validated_state = await self._human_verify_light_state(
                        lane_annotators[0], sign, video_sequence
                    )
                    sign["state"] = validated_state["state"]
                    sign["human_verified"] = True
                validated_signs.append(sign)
            elif sign.get("relevance_to_ego") == "high":
                # High relevance signs get human review
                if lane_annotators:
                    validated_sign = await self._human_validate_sign(
                        lane_annotators[0], sign, video_sequence
                    )
                    validated_signs.append(validated_sign)
                else:
                    validated_signs.append(sign)
            else:
                validated_signs.append(sign)

        # Calculate lane/sign quality metrics
        quality_metrics = {
            "lanes_detected": len(validated_lanes),
            "signs_detected": len(validated_signs),
            "traffic_lights_detected": len([s for s in validated_signs if s.get("type") == "traffic_light"]),
            "human_validated_lanes": len([l for l in validated_lanes if l.get("human_reviewed", False)]),
            "human_validated_signs": len([s for s in validated_signs if s.get("human_verified", False)])
        }

        return AnnotationResult(
            pass_type=AnnotationPass.LANE_SIGN_ANNOTATION,
            objects_detected=validated_lanes + validated_signs,
            confidence_scores={},
            annotations={"lanes": validated_lanes, "signs": validated_signs},
            processing_time_ms=2000,  # Estimated
            annotator_id="lane_sign_pipeline",
            quality_metrics=quality_metrics,
            flags=[],
            requires_review=False
        )

    async def _execute_rare_event_flagging_pass(self, video_sequence: Dict[str, Any],
                                              annotators: List[Any], ai_agents: List[Any],
                                              workflow_results: Dict[str, Any]) -> AnnotationResult:
        """
        Pass 5: Rare event detection and flagging.

        Strategy:
        - AI scans for anomalies and rare events
        - Human expert confirmation for all potential rare events
        - Special handling for accidents and emergency vehicles
        """
        logger.info("Executing rare event flagging pass")

        # Get anomaly detection AI agents
        anomaly_ai_agents = [a for a in ai_agents if getattr(a, 'anomaly_detection_specialized', False)]
        if not anomaly_ai_agents:
            anomaly_ai_agents = [a for a in ai_agents if getattr(a, 'computer_vision_specialized', False)]

        # AI scans for anomalies
        ai_anomalies = await self._ai_detect_anomalies(anomaly_ai_agents[0], video_sequence)

        confirmed_rare_events = []
        expert_annotators = [a for a in annotators if getattr(a, 'expertise_level', '') == 'expert']

        # Always escalate potential rare events to expert review
        for anomaly in ai_anomalies:
            if anomaly["type"] in ["accident", "unusual_object", "sensor_failure", "emergency_vehicle"]:
                if expert_annotators:
                    expert_review = await self._expert_review_rare_event(
                        expert_annotators[0], anomaly, video_sequence
                    )

                    if expert_review["confirmed"]:
                        confirmed_rare_events.append({
                            **anomaly,
                            "expert_confirmed": True,
                            "expert_id": expert_annotators[0].id,
                            "confirmation_confidence": expert_review["confidence"],
                            "description": expert_review["description"]
                        })

                        # Flag entire sequence for high-priority events
                        if anomaly["type"] in ["accident", "emergency_vehicle"]:
                            workflow_results["sequence_flags"] = workflow_results.get("sequence_flags", [])
                            workflow_results["sequence_flags"].append(f"rare_event_{anomaly['type']}")

                        # Mark as valuable training data
                        workflow_results["high_value_training"] = True

        # Update regulatory flags
        if confirmed_rare_events:
            workflow_results["regulatory_compliance"]["rare_events_detected"] = True
            workflow_results["regulatory_compliance"]["expert_reviewed"] = True

        return AnnotationResult(
            pass_type=AnnotationPass.RARE_EVENT_FLAGGING,
            objects_detected=confirmed_rare_events,
            confidence_scores={event["event_id"]: event.get("confirmation_confidence", 0.9) for event in confirmed_rare_events},
            annotations={"rare_events": confirmed_rare_events},
            processing_time_ms=1500,  # Estimated
            annotator_id="rare_event_pipeline",
            quality_metrics={"rare_events_detected": len(confirmed_rare_events)},
            flags=[f"rare_event_{event['type']}" for event in confirmed_rare_events],
            requires_review=len(confirmed_rare_events) > 0
        )

    async def _execute_final_validation_pass(self, workflow_results: Dict[str, Any],
                                           annotators: List[Any]) -> AnnotationResult:
        """
        Pass 6: Final validation and regulatory compliance check.

        Strategy:
        - Comprehensive quality validation across all passes
        - Regulatory compliance verification
        - Audit trail completion
        """
        logger.info("Executing final validation and compliance check")

        # Aggregate all annotations
        all_objects = []
        for pass_name, pass_result in workflow_results["pass_results"].items():
            if hasattr(pass_result, 'objects_detected'):
                all_objects.extend(pass_result.objects_detected)

        # Perform comprehensive validation
        validation_results = await self._comprehensive_quality_validation(all_objects, workflow_results)

        # Check regulatory compliance
        compliance_results = await self._verify_regulatory_compliance(workflow_results)

        # Final safety check - CRITICAL
        safety_validation = await self._final_safety_validation(workflow_results)

        if not safety_validation["passed"]:
            raise AVSafetyCriticalError(f"Final safety validation failed: {safety_validation['failures']}")

        # Complete audit trail
        workflow_results["audit_trail"].append({
            "pass": "final_validation",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "validation_passed": validation_results["passed"],
            "compliance_verified": compliance_results["verified"],
            "safety_validated": safety_validation["passed"],
            "total_objects": len(all_objects),
            "quality_score": validation_results["overall_quality_score"]
        })

        return AnnotationResult(
            pass_type=AnnotationPass.FINAL_VALIDATION,
            objects_detected=all_objects,
            confidence_scores=validation_results["confidence_scores"],
            annotations=validation_results["final_annotations"],
            processing_time_ms=1000,
            annotator_id="final_validation_pipeline",
            quality_metrics=validation_results["quality_metrics"],
            flags=validation_results["flags"] + compliance_results["flags"],
            requires_review=not (validation_results["passed"] and compliance_results["verified"])
        )

    # Helper methods for multi-pass workflow

    async def _ai_safety_detection(self, ai_agent: Any, video_sequence: Dict[str, Any]) -> Dict[str, Any]:
        """AI agent performs safety-critical object detection."""
        # Simulate AI detection (would call actual AI model in production)
        await asyncio.sleep(0.1)  # Simulate processing time

        return {
            "objects": [
                {"object_id": "ped_1", "class": "pedestrian", "confidence": 0.92, "bbox_2d": [100, 100, 50, 150]},
                {"object_id": "veh_1", "class": "vehicle", "confidence": 0.95, "bbox_2d": [200, 50, 100, 80]}
            ],
            "processing_time_ms": 800,
            "agent_id": ai_agent.id
        }

    async def _human_safety_detection(self, annotator: Any, video_sequence: Dict[str, Any]) -> Dict[str, Any]:
        """Human annotator performs safety-critical object detection."""
        # Simulate human annotation (would be actual human work in production)
        await asyncio.sleep(0.2)  # Simulate annotation time

        return {
            "objects": [
                {"object_id": "ped_1", "class": "pedestrian", "confidence": 0.98, "bbox_2d": [105, 105, 45, 145]},
                {"object_id": "cyc_1", "class": "cyclist", "confidence": 0.89, "bbox_2d": [300, 80, 30, 100]}
            ],
            "processing_time_ms": 15000,  # 15 seconds human time
            "annotator_id": annotator.id
        }

    async def _combine_safety_detections(self, ai_detections: Dict, human1_detections: Dict,
                                       human2_detections: Dict, video_sequence: Dict) -> Dict[str, Any]:
        """Combine detections using union approach for zero-miss tolerance."""

        # Union all detections
        all_detections = []
        all_detections.extend(ai_detections["objects"])
        all_detections.extend(human1_detections["objects"])
        all_detections.extend(human2_detections["objects"])

        # Remove duplicates and validate consensus
        unique_detections = []
        detection_votes = {}

        for detection in all_detections:
            # Group similar detections (simplified IoU matching)
            similar_found = False
            for existing in unique_detections:
                if (detection["class"] == existing["class"] and
                    self._calculate_iou(detection["bbox_2d"], existing["bbox_2d"]) > 0.5):
                    # Update votes
                    detection_votes[existing["object_id"]] = detection_votes.get(existing["object_id"], 1) + 1
                    # Use highest confidence box
                    if detection["confidence"] > existing["confidence"]:
                        existing.update(detection)
                    similar_found = True
                    break

            if not similar_found:
                unique_detections.append(detection)
                detection_votes[detection["object_id"]] = 1

        # Apply conservative safety logic
        final_detections = []
        requires_expert_review = False

        for detection in unique_detections:
            votes = detection_votes.get(detection["object_id"], 1)

            if votes >= 2:
                # Multiple annotators agreed - high confidence
                detection["consensus_votes"] = votes
                detection["validation_status"] = "consensus_confirmed"
                final_detections.append(detection)
            elif votes == 1 and detection["class"] in ["pedestrian", "cyclist", "child"]:
                # Safety-critical object seen by only one - include but flag for review
                detection["consensus_votes"] = votes
                detection["validation_status"] = "single_annotator_needs_review"
                detection["requires_expert_review"] = True
                final_detections.append(detection)
                requires_expert_review = True
            elif votes == 1:
                # Non-safety-critical single detection - needs verification
                detection["consensus_votes"] = votes
                detection["validation_status"] = "needs_verification"
                final_detections.append(detection)

        return {
            "objects": final_detections,
            "confidence_scores": {obj["object_id"]: obj["confidence"] for obj in final_detections},
            "annotations": {"safety_critical_objects": final_detections},
            "processing_time_ms": max(ai_detections["processing_time_ms"],
                                    human1_detections["processing_time_ms"],
                                    human2_detections["processing_time_ms"]),
            "quality_metrics": {
                "total_detections": len(final_detections),
                "consensus_confirmed": len([obj for obj in final_detections if obj.get("consensus_votes", 0) >= 2]),
                "single_annotator": len([obj for obj in final_detections if obj.get("consensus_votes", 0) == 1])
            },
            "flags": ["dual_annotation_applied", "zero_miss_tolerance"],
            "requires_expert_review": requires_expert_review
        }

    async def _validate_safety_detection_requirements(self, combined_detections: Dict, video_sequence: Dict):
        """Validate that safety detection meets zero-miss requirements."""

        safety_objects = combined_detections["objects"]
        pedestrians = [obj for obj in safety_objects if obj["class"] == "pedestrian"]
        children = [obj for obj in safety_objects if obj["class"] == "child"]

        # Check for any safety violations
        violations = []

        # Validate pedestrian detection quality
        for ped in pedestrians:
            if ped.get("confidence", 0) < 0.8:
                violations.append(f"Low confidence pedestrian detection: {ped['object_id']}")

            if ped.get("consensus_votes", 0) < 2 and not ped.get("requires_expert_review"):
                violations.append(f"Pedestrian lacks consensus without expert review: {ped['object_id']}")

        # Children always require expert review
        for child in children:
            if not child.get("requires_expert_review"):
                child["requires_expert_review"] = True
                child["child_safety_protocol"] = True

        if violations:
            raise AVSafetyCriticalError(f"Safety detection validation failed: {violations}")

    # Additional helper methods (simplified implementations)

    def _calculate_iou(self, bbox1: List[float], bbox2: List[float]) -> float:
        """Calculate Intersection over Union for bounding boxes."""
        # Simplified IoU calculation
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

    def _predict_3d_box_error(self, bbox_3d: Dict, obj: Dict) -> float:
        """Predict 3D bounding box error in centimeters."""
        # Simplified error prediction (would use actual model in production)
        return np.random.uniform(5, 15)  # 5-15 cm error

    def _get_error_tolerance_for_class(self, object_class: str) -> float:
        """Get error tolerance for object class."""
        tolerance_map = {
            "pedestrian": 5.0,    # 5cm tolerance for pedestrians
            "cyclist": 8.0,       # 8cm tolerance for cyclists
            "child": 3.0,         # 3cm tolerance for children
            "vehicle": 10.0       # 10cm tolerance for vehicles
        }
        return tolerance_map.get(object_class, 10.0)

    async def _comprehensive_quality_validation(self, all_objects: List[Dict],
                                              workflow_results: Dict) -> Dict[str, Any]:
        """Perform comprehensive quality validation across all passes."""

        validation_results = {
            "passed": True,
            "overall_quality_score": 0.0,
            "confidence_scores": {},
            "final_annotations": {},
            "quality_metrics": {},
            "flags": []
        }

        # Validate pedestrian recall (most critical)
        pedestrians = [obj for obj in all_objects if obj.get("class") == "pedestrian"]
        if pedestrians:
            pedestrian_quality = sum(obj.get("confidence", 0) for obj in pedestrians) / len(pedestrians)
            if pedestrian_quality < 0.95:  # Require 95%+ quality for pedestrians
                validation_results["passed"] = False
                validation_results["flags"].append("pedestrian_quality_below_threshold")

        # Calculate overall quality score
        if all_objects:
            avg_confidence = sum(obj.get("confidence", 0) for obj in all_objects) / len(all_objects)
            validation_results["overall_quality_score"] = avg_confidence
        else:
            validation_results["overall_quality_score"] = 0.0

        return validation_results

    async def _verify_regulatory_compliance(self, workflow_results: Dict) -> Dict[str, Any]:
        """Verify regulatory compliance requirements."""

        compliance_results = {
            "verified": True,
            "flags": []
        }

        # Check audit trail completeness
        if not workflow_results.get("audit_trail"):
            compliance_results["verified"] = False
            compliance_results["flags"].append("missing_audit_trail")

        # Check safety-critical object handling
        safety_pass = workflow_results["pass_results"].get("safety_critical")
        if safety_pass and not getattr(safety_pass, 'requires_review', True):
            if any(obj.get("class") in ["pedestrian", "child"] for obj in getattr(safety_pass, 'objects_detected', [])):
                compliance_results["flags"].append("safety_critical_requires_human_review")

        return compliance_results

    async def _final_safety_validation(self, workflow_results: Dict) -> Dict[str, Any]:
        """Perform final safety validation."""

        safety_results = {
            "passed": True,
            "failures": []
        }

        # Check zero-miss compliance for pedestrians
        safety_pass = workflow_results["pass_results"].get("safety_critical")
        if safety_pass:
            pedestrians = [obj for obj in getattr(safety_pass, 'objects_detected', [])
                          if obj.get("class") == "pedestrian"]

            for ped in pedestrians:
                if ped.get("consensus_votes", 0) < 1:
                    safety_results["passed"] = False
                    safety_results["failures"].append(f"Pedestrian detection lacks validation: {ped.get('object_id')}")

        return safety_results

    async def _aggregate_final_results(self, workflow_results: Dict) -> Dict[str, Any]:
        """Aggregate final results from all passes."""

        end_time = datetime.now(timezone.utc)
        start_time = datetime.fromisoformat(workflow_results["start_time"])
        total_time = (end_time - start_time).total_seconds() * 1000  # milliseconds

        # Collect all objects
        all_objects = []
        all_annotations = {}

        for pass_name, pass_result in workflow_results["pass_results"].items():
            if hasattr(pass_result, 'objects_detected'):
                all_objects.extend(pass_result.objects_detected)
            if hasattr(pass_result, 'annotations'):
                all_annotations[pass_name] = pass_result.annotations

        return {
            "sequence_id": workflow_results["sequence_id"],
            "success": True,
            "total_processing_time_ms": total_time,
            "total_objects_annotated": len(all_objects),
            "annotations": all_annotations,
            "quality_score": workflow_results["pass_results"]["final_validation"].quality_metrics.get("quality_score", 0.9),
            "safety_validated": True,
            "regulatory_compliant": workflow_results.get("regulatory_compliance", {}).get("verified", True),
            "audit_trail": workflow_results["audit_trail"],
            "flags": workflow_results.get("sequence_flags", []),
            "high_value_training": workflow_results.get("high_value_training", False)
        }

    def _update_stats(self, workflow_results: Dict) -> None:
        """Update statistics from workflow results."""
        self.stats["sequences_processed"] += 1

        # Count safety-critical objects
        safety_pass = workflow_results["pass_results"].get("safety_critical")
        if safety_pass:
            objects = getattr(safety_pass, 'objects_detected', [])
            pedestrians = [obj for obj in objects if obj.get("class") == "pedestrian"]
            children = [obj for obj in objects if obj.get("class") == "child"]

            self.stats["safety_critical_objects_detected"] += len(objects)
            self.stats["pedestrian_detections"] += len(pedestrians)
            self.stats["child_detections"] += len(children)

            if getattr(safety_pass, 'requires_review', False):
                self.stats["expert_escalations"] += 1

        # Count rare events
        rare_pass = workflow_results["pass_results"].get("rare_events")
        if rare_pass and getattr(rare_pass, 'objects_detected', []):
            self.stats["rare_events_detected"] += len(getattr(rare_pass, 'objects_detected', []))

        # Count dual annotations
        if workflow_results.get("dual_annotation_applied"):
            self.stats["dual_annotations_performed"] += 1

    async def _handle_workflow_failure(self, sequence_id: str, error: Exception,
                                     workflow_results: Dict) -> None:
        """Handle workflow failure with proper error logging."""
        logger.error(f"AV annotation workflow failed for {sequence_id}: {error}")

        # Create failure audit trail entry
        failure_entry = {
            "event": "workflow_failure",
            "sequence_id": sequence_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "error": str(error),
            "error_type": type(error).__name__,
            "passes_completed": list(workflow_results.get("pass_results", {}).keys())
        }

        workflow_results.setdefault("audit_trail", []).append(failure_entry)

        # Update failure statistics
        self.stats["quality_failures"] += 1

        if isinstance(error, AVSafetyCriticalError):
            self.stats["zero_miss_violations"] += 1

    # Placeholder methods for AI/human operations (would be implemented with actual models/UI)

    async def _ai_vehicle_detection(self, ai_agent: Any, video_sequence: Dict) -> Dict[str, Any]:
        """AI vehicle detection."""
        await asyncio.sleep(0.1)
        return {
            "objects": [
                {"object_id": "veh_2", "class": "vehicle", "confidence": 0.93},
                {"object_id": "veh_3", "class": "vehicle", "confidence": 0.78}
            ],
            "processing_time_ms": 1200
        }

    async def _human_validate_objects(self, annotator: Any, objects: List[Dict], video_sequence: Dict) -> List[Dict]:
        """Human validation of objects."""
        await asyncio.sleep(0.5)
        return [obj for obj in objects if obj["confidence"] > 0.8]  # Simplified validation

    async def _expert_review_objects(self, expert: Any, objects: List[Dict], video_sequence: Dict) -> List[Dict]:
        """Expert review of low-confidence objects."""
        await asyncio.sleep(1.0)
        return [obj for obj in objects if obj["confidence"] > 0.7]  # Expert validation

    async def _ai_estimate_3d_box(self, ai_agent: Any, obj: Dict, video_sequence: Dict) -> Dict[str, float]:
        """AI 3D bounding box estimation."""
        await asyncio.sleep(0.05)
        return {"x": 10.5, "y": 2.3, "z": 1.2, "length": 1.8, "width": 0.6, "height": 1.7, "orientation": 45.0}

    async def _human_refine_3d_box(self, annotator: Any, ai_box: Dict, obj: Dict, video_sequence: Dict) -> Dict[str, float]:
        """Human refinement of 3D bounding box."""
        await asyncio.sleep(2.0)
        # Simulate small improvements
        return {k: v + np.random.uniform(-0.1, 0.1) for k, v in ai_box.items()}

    async def _ai_detect_lane_markings(self, ai_agent: Any, video_sequence: Dict) -> List[Dict]:
        """AI lane marking detection."""
        await asyncio.sleep(0.2)
        return [
            {"lane_id": "lane_1", "type": "solid_white", "confidence": 0.95, "visibility": 0.9},
            {"lane_id": "lane_2", "type": "dashed_yellow", "confidence": 0.88, "visibility": 0.7}
        ]

    async def _ai_detect_traffic_signs(self, ai_agent: Any, video_sequence: Dict) -> List[Dict]:
        """AI traffic sign detection."""
        await asyncio.sleep(0.15)
        return [
            {"sign_id": "light_1", "type": "traffic_light", "state": "green", "confidence": 0.92, "relevance_to_ego": "high"},
            {"sign_id": "sign_1", "type": "stop_sign", "confidence": 0.89, "relevance_to_ego": "medium"}
        ]

    async def _human_validate_lane(self, annotator: Any, lane: Dict, video_sequence: Dict) -> Dict:
        """Human validation of lane marking."""
        await asyncio.sleep(1.5)
        lane["human_reviewed"] = True
        return lane

    async def _human_verify_light_state(self, annotator: Any, sign: Dict, video_sequence: Dict) -> Dict:
        """Human verification of traffic light state."""
        await asyncio.sleep(2.0)
        return {"state": sign["state"], "confidence": 0.99}  # Human verification

    async def _human_validate_sign(self, annotator: Any, sign: Dict, video_sequence: Dict) -> Dict:
        """Human validation of traffic sign."""
        await asyncio.sleep(1.0)
        sign["human_verified"] = True
        return sign

    async def _ai_detect_anomalies(self, ai_agent: Any, video_sequence: Dict) -> List[Dict]:
        """AI anomaly/rare event detection."""
        await asyncio.sleep(0.3)
        return [
            {"event_id": "anomaly_1", "type": "unusual_object", "confidence": 0.75, "description": "debris_on_road"}
        ]

    async def _expert_review_rare_event(self, expert: Any, anomaly: Dict, video_sequence: Dict) -> Dict:
        """Expert review of rare event."""
        await asyncio.sleep(3.0)
        return {
            "confirmed": anomaly["confidence"] > 0.7,
            "confidence": 0.95,
            "description": f"Expert confirmed: {anomaly['description']}"
        }