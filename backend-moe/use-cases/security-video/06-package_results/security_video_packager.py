"""
Security Video Result Packager
==============================

Packages security video processing results for client delivery.
Inherits from BaseResultPackager to ensure consistent pipeline behavior.
"""

import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent.parent.parent / "system-infrastructure"))

from typing import Dict, List, Any, Optional
import logging
from datetime import datetime

from pipeline import BaseResultPackager, ProcessingResult, QualityAssessment, ProcessingContext, AggregationResult, DeliveryPackage
from ..config import get_domain_config

logger = logging.getLogger(__name__)

class SecurityVideoPackager(BaseResultPackager):
    """
    Result packager for security video processing.

    Formats video analysis results for client delivery with appropriate
    security-level formatting and privacy considerations.
    """

    def __init__(self):
        super().__init__("security-video")
        self.domain_config = get_domain_config()

    async def package_for_client(self,
                               processing_result: ProcessingResult,
                               quality_assessment: QualityAssessment,
                               context: ProcessingContext,
                               aggregation_result: Optional[AggregationResult] = None) -> Dict[str, Any]:
        """
        Package security video results for client delivery.

        Args:
            processing_result: Core processing result
            quality_assessment: Quality validation results
            context: Processing context
            aggregation_result: Aggregation result if applicable

        Returns:
            Dict with client-formatted output
        """
        # Use aggregated result if available, otherwise use processing result
        work_output = aggregation_result.aggregated_output if aggregation_result else processing_result.output

        task_type = work_output.get("task_type")
        security_level = context.metadata.get("security_level", "standard")

        logger.info(f"Packaging {task_type} results for security level {security_level}")

        # Route to appropriate packaging method based on task type
        if task_type == "face_detection":
            formatted_results = await self._package_face_detection_results(work_output, context)
        elif task_type == "behavior_analysis":
            formatted_results = await self._package_behavior_analysis_results(work_output, context)
        elif task_type == "intrusion_detection":
            formatted_results = await self._package_intrusion_detection_results(work_output, context)
        elif task_type == "object_tracking":
            formatted_results = await self._package_object_tracking_results(work_output, context)
        elif task_type == "crowd_analysis":
            formatted_results = await self._package_crowd_analysis_results(work_output, context)
        elif task_type == "suspicious_activity":
            formatted_results = await self._package_suspicious_activity_results(work_output, context)
        else:
            formatted_results = await self._package_generic_results(work_output, context)

        # Add common security video metadata
        formatted_results.update({
            "analysis_metadata": {
                "task_type": task_type,
                "security_level": security_level,
                "video_duration_seconds": context.metadata.get("video_duration", 0),
                "processing_timestamp": datetime.now().isoformat(),
                "privacy_settings_applied": context.metadata.get("privacy_settings", {}),
                "detection_zones": len(context.metadata.get("detection_zones", []))
            },
            "quality_summary": {
                "overall_score": quality_assessment.overall_score,
                "quality_passed": quality_assessment.passed,
                "checks_performed": len(quality_assessment.checks_performed),
                "recommendations": quality_assessment.recommendations[:3]  # Limit to top 3
            }
        })

        # Add aggregation info if applicable
        if aggregation_result:
            formatted_results["aggregation_summary"] = {
                "source_count": aggregation_result.source_count,
                "aggregation_method": aggregation_result.aggregation_method,
                "consistency_score": aggregation_result.consistency_score
            }

        # Apply security-level specific formatting
        formatted_results = await self._apply_security_formatting(formatted_results, security_level, context)

        return formatted_results

    async def _package_face_detection_results(self, work_output: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Package face detection results for client delivery."""
        detected_faces = work_output.get("detected_faces", [])
        privacy_settings = context.metadata.get("privacy_settings", {})

        # Format face detections for client
        formatted_faces = []
        for face in detected_faces:
            formatted_face = {
                "face_id": face.get("face_id"),
                "bounding_box": face.get("bbox"),
                "detection_confidence": round(face.get("confidence", 0), 3),
                "privacy_applied": face.get("blurred", False)
            }

            # Only include tracking info if privacy allows
            if not privacy_settings.get("mask_identities", False):
                formatted_face["tracking_status"] = face.get("tracked", False)

            formatted_faces.append(formatted_face)

        return {
            "results": {
                "detected_faces": formatted_faces,
                "summary": {
                    "total_faces_detected": len(formatted_faces),
                    "privacy_protection_enabled": privacy_settings.get("blur_faces", False),
                    "high_confidence_detections": len([f for f in formatted_faces if f["detection_confidence"] > 0.9])
                }
            }
        }

    async def _package_behavior_analysis_results(self, work_output: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Package behavior analysis results for client delivery."""
        behaviors = work_output.get("detected_behaviors", [])

        formatted_behaviors = []
        for behavior in behaviors:
            formatted_behavior = {
                "person_id": behavior.get("person_id"),
                "behavior_type": behavior.get("behavior_type"),
                "confidence": round(behavior.get("confidence", 0), 3),
                "time_range": behavior.get("time_range"),
                "location": behavior.get("location"),
                "risk_level": self._assess_behavior_risk(behavior.get("behavior_type"))
            }
            formatted_behaviors.append(formatted_behavior)

        analysis_summary = work_output.get("analysis_summary", {})

        return {
            "results": {
                "detected_behaviors": formatted_behaviors,
                "summary": {
                    "total_behaviors_analyzed": len(formatted_behaviors),
                    "normal_behaviors": analysis_summary.get("normal_behavior_count", 0),
                    "suspicious_behaviors": analysis_summary.get("suspicious_behavior_count", 0),
                    "overall_activity_level": analysis_summary.get("overall_activity_level", "unknown"),
                    "risk_assessment": self._calculate_overall_risk(formatted_behaviors)
                }
            }
        }

    async def _package_intrusion_detection_results(self, work_output: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Package intrusion detection results for client delivery."""
        intrusions = work_output.get("detected_intrusions", [])
        alert_level = work_output.get("alert_level", "green")

        formatted_intrusions = []
        for intrusion in intrusions:
            formatted_intrusion = {
                "zone_name": intrusion.get("zone_name"),
                "intrusion_detected": intrusion.get("intrusion_detected", False),
                "confidence": round(intrusion.get("confidence", 0), 3),
                "timestamp": intrusion.get("timestamp"),
                "severity": self._assess_intrusion_severity(intrusion)
            }
            formatted_intrusions.append(formatted_intrusion)

        return {
            "results": {
                "zone_status": formatted_intrusions,
                "summary": {
                    "overall_alert_level": alert_level,
                    "zones_monitored": len(formatted_intrusions),
                    "active_intrusions": len([i for i in formatted_intrusions if i["intrusion_detected"]]),
                    "security_assessment": self._generate_security_assessment(alert_level, formatted_intrusions)
                }
            }
        }

    async def _package_object_tracking_results(self, work_output: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Package object tracking results for client delivery."""
        tracked_objects = work_output.get("tracked_objects", [])

        formatted_objects = []
        for obj in tracked_objects:
            formatted_object = {
                "object_id": obj.get("object_id"),
                "object_type": obj.get("object_type"),
                "tracking_confidence": round(obj.get("track_confidence", 0), 3),
                "trajectory_points": len(obj.get("trajectory", [])),
                "status": obj.get("status"),
                "path_summary": self._summarize_object_path(obj.get("trajectory", []))
            }
            formatted_objects.append(formatted_object)

        tracking_summary = work_output.get("tracking_summary", {})

        return {
            "results": {
                "tracked_objects": formatted_objects,
                "summary": {
                    "total_objects_tracked": tracking_summary.get("total_objects", 0),
                    "active_tracks": tracking_summary.get("active_tracks", 0),
                    "lost_tracks": tracking_summary.get("lost_tracks", 0),
                    "tracking_performance": self._assess_tracking_performance(tracking_summary)
                }
            }
        }

    async def _package_crowd_analysis_results(self, work_output: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Package crowd analysis results for client delivery."""
        crowd_metrics = work_output.get("crowd_metrics", {})
        safety_assessment = work_output.get("safety_assessment", {})

        return {
            "results": {
                "crowd_metrics": {
                    "people_count": crowd_metrics.get("people_count", 0),
                    "density_level": crowd_metrics.get("density_level", "unknown"),
                    "flow_direction": crowd_metrics.get("flow_direction", "unknown"),
                    "estimated_wait_time_minutes": crowd_metrics.get("estimated_wait_time", 0),
                    "congestion_points": crowd_metrics.get("congestion_points", [])
                },
                "safety_assessment": {
                    "safety_level": safety_assessment.get("safety_level", "unknown"),
                    "crowd_behavior": safety_assessment.get("crowd_behavior", "unknown"),
                    "risk_factors": safety_assessment.get("risk_factors", []),
                    "recommendations": self._generate_crowd_recommendations(crowd_metrics, safety_assessment)
                }
            }
        }

    async def _package_suspicious_activity_results(self, work_output: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Package suspicious activity detection results for client delivery."""
        detected_activities = work_output.get("detected_activities", [])
        activity_analysis = work_output.get("activity_analysis", {})

        formatted_activities = []
        for activity in detected_activities:
            formatted_activity = {
                "activity_id": activity.get("activity_id"),
                "activity_type": activity.get("activity_type"),
                "suspicion_level": activity.get("suspicion_level"),
                "confidence": round(activity.get("confidence", 0), 3),
                "location": activity.get("location"),
                "timestamp": activity.get("timestamp"),
                "requires_immediate_attention": activity.get("urgent", False)
            }
            formatted_activities.append(formatted_activity)

        return {
            "results": {
                "suspicious_activities": formatted_activities,
                "summary": {
                    "threat_level": activity_analysis.get("overall_threat_level", "low"),
                    "normal_activities": activity_analysis.get("normal_activities", 0),
                    "flagged_activities": activity_analysis.get("flagged_activities", 0),
                    "immediate_attention_required": len([a for a in formatted_activities if a["requires_immediate_attention"]]),
                    "recommendations": work_output.get("recommendations", [])
                }
            }
        }

    async def _package_generic_results(self, work_output: Dict[str, Any], context: ProcessingContext) -> Dict[str, Any]:
        """Package generic results for unknown task types."""
        return {
            "results": {
                "task_type": work_output.get("task_type", "unknown"),
                "raw_output": work_output,
                "note": "Generic packaging applied for unknown task type"
            }
        }

    async def _apply_security_formatting(self, results: Dict[str, Any], security_level: str, context: ProcessingContext) -> Dict[str, Any]:
        """Apply security-level specific formatting to results."""
        if security_level == "critical":
            # Add additional metadata for critical security level
            results["security_notice"] = {
                "level": "CRITICAL",
                "compliance_note": "Results processed under critical security protocols",
                "audit_trail_id": f"audit_{context.request_id}",
                "requires_verification": True
            }

        elif security_level == "high":
            results["security_notice"] = {
                "level": "HIGH",
                "compliance_note": "Results processed under high security protocols",
                "audit_trail_id": f"audit_{context.request_id}"
            }

        # Add client-specific identifiers
        results["client_metadata"] = {
            "client_id": context.client_id,
            "request_id": context.request_id,
            "processing_priority": context.priority,
            "timestamp": datetime.now().isoformat()
        }

        return results

    # Helper methods for result formatting

    def _assess_behavior_risk(self, behavior_type: str) -> str:
        """Assess risk level of a behavior."""
        high_risk_behaviors = ["running", "aggressive", "loitering"]
        medium_risk_behaviors = ["standing", "gesturing"]

        if behavior_type in high_risk_behaviors:
            return "high"
        elif behavior_type in medium_risk_behaviors:
            return "medium"
        else:
            return "low"

    def _calculate_overall_risk(self, behaviors: List[Dict[str, Any]]) -> str:
        """Calculate overall risk assessment from all behaviors."""
        risk_counts = {"high": 0, "medium": 0, "low": 0}

        for behavior in behaviors:
            risk_level = behavior.get("risk_level", "low")
            risk_counts[risk_level] += 1

        if risk_counts["high"] > 0:
            return "high"
        elif risk_counts["medium"] > risk_counts["low"]:
            return "medium"
        else:
            return "low"

    def _assess_intrusion_severity(self, intrusion: Dict[str, Any]) -> str:
        """Assess severity of an intrusion."""
        if intrusion.get("intrusion_detected", False):
            confidence = intrusion.get("confidence", 0)
            if confidence > 0.9:
                return "high"
            elif confidence > 0.7:
                return "medium"
            else:
                return "low"
        return "none"

    def _generate_security_assessment(self, alert_level: str, intrusions: List[Dict[str, Any]]) -> str:
        """Generate overall security assessment."""
        if alert_level == "red":
            return "SECURITY BREACH DETECTED - Immediate response required"
        elif alert_level == "yellow":
            return "Potential security concern - Monitor closely"
        else:
            return "All zones secure - Normal monitoring"

    def _summarize_object_path(self, trajectory: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Summarize an object's movement path."""
        if not trajectory:
            return {"status": "no_movement_data"}

        start_point = trajectory[0]
        end_point = trajectory[-1]

        return {
            "start_location": {"x": start_point.get("x"), "y": start_point.get("y")},
            "end_location": {"x": end_point.get("x"), "y": end_point.get("y")},
            "duration_seconds": end_point.get("time", 0) - start_point.get("time", 0),
            "path_length": len(trajectory)
        }

    def _assess_tracking_performance(self, tracking_summary: Dict[str, Any]) -> str:
        """Assess overall tracking performance."""
        total_objects = tracking_summary.get("total_objects", 0)
        lost_tracks = tracking_summary.get("lost_tracks", 0)

        if total_objects == 0:
            return "no_objects_to_track"

        success_rate = (total_objects - lost_tracks) / total_objects

        if success_rate >= 0.95:
            return "excellent"
        elif success_rate >= 0.85:
            return "good"
        elif success_rate >= 0.7:
            return "fair"
        else:
            return "poor"

    def _generate_crowd_recommendations(self, crowd_metrics: Dict[str, Any], safety_assessment: Dict[str, Any]) -> List[str]:
        """Generate recommendations for crowd management."""
        recommendations = []

        people_count = crowd_metrics.get("people_count", 0)
        density_level = crowd_metrics.get("density_level", "low")
        safety_level = safety_assessment.get("safety_level", "safe")

        if density_level == "high":
            recommendations.append("Consider crowd control measures")

        if people_count > 50:
            recommendations.append("Monitor for congestion points")

        if safety_level != "safe":
            recommendations.append("Implement additional safety protocols")

        if not recommendations:
            recommendations.append("Continue normal monitoring")

        return recommendations

# Convenience function to get the packager instance
def get_security_video_packager() -> SecurityVideoPackager:
    """Get a configured SecurityVideoPackager instance."""
    return SecurityVideoPackager()