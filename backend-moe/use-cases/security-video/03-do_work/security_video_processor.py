"""
Security Video Processor
========================

Core work processor for security video annotation tasks.
Inherits from BaseWorkProcessor to ensure consistent pipeline behavior.
"""

import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent.parent.parent / "system-infrastructure"))

from typing import Dict, List, Any, Optional
import asyncio
import logging
from datetime import datetime

from pipeline import BaseWorkProcessor, ProcessingContext, WorkerSelection, ProcessingResult
from ..config import get_domain_config, get_quality_thresholds

logger = logging.getLogger(__name__)

class SecurityVideoProcessor(BaseWorkProcessor):
    """
    Core processor for security video annotation tasks.

    Handles video analysis including face detection, behavior analysis,
    intrusion detection, and other security-specific video processing.
    """

    def __init__(self):
        super().__init__("security-video")
        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()

    async def execute_core_logic(self, context: ProcessingContext, worker: WorkerSelection) -> ProcessingResult:
        """
        Execute security video annotation processing.

        Args:
            context: Processing context with request data and metadata
            worker: Selected worker information

        Returns:
            ProcessingResult with annotation results
        """
        try:
            # Extract video processing parameters from context
            metadata = context.metadata
            task_type = metadata.get("analysis_type")
            video_url = metadata.get("original_request", {}).get("data", {}).get("video_url")

            # Security level affects processing parameters
            security_level = metadata.get("security_level", "standard")

            logger.info(f"Processing {task_type} for security level {security_level}")

            # Route to appropriate processing method based on task type
            if task_type == "face_detection":
                result_data = await self._process_face_detection(context, worker)
            elif task_type == "behavior_analysis":
                result_data = await self._process_behavior_analysis(context, worker)
            elif task_type == "intrusion_detection":
                result_data = await self._process_intrusion_detection(context, worker)
            elif task_type == "object_tracking":
                result_data = await self._process_object_tracking(context, worker)
            elif task_type == "crowd_analysis":
                result_data = await self._process_crowd_analysis(context, worker)
            elif task_type == "suspicious_activity":
                result_data = await self._process_suspicious_activity(context, worker)
            else:
                raise ValueError(f"Unsupported task type: {task_type}")

            # Calculate confidence based on security level and processing quality
            confidence = self._calculate_processing_confidence(result_data, security_level)

            # Determine if human review is needed
            requires_human_review = (
                security_level in ["high", "critical"] and confidence < 0.95
            ) or confidence < 0.8

            return ProcessingResult(
                success=True,
                output=result_data,
                confidence=confidence,
                processing_time_ms=0,  # Will be set by base class
                worker_info={},  # Will be set by base class
                requires_human_review=requires_human_review
            )

        except Exception as e:
            logger.error(f"Security video processing failed: {str(e)}")
            raise

    async def handle_errors(self, error: Exception, context: ProcessingContext, worker: WorkerSelection) -> ProcessingResult:
        """
        Handle processing errors with security video specific recovery strategies.

        Args:
            error: The exception that occurred
            context: Processing context
            worker: Worker information

        Returns:
            ProcessingResult indicating error handling outcome
        """
        error_type = type(error).__name__
        error_message = str(error)

        logger.error(f"Handling security video processing error: {error_type} - {error_message}")

        # Categorize error and determine recovery strategy
        if "timeout" in error_message.lower():
            # Video processing timeout - try with reduced quality
            recovery_result = await self._try_reduced_quality_processing(context, worker)
            if recovery_result:
                return recovery_result

        elif "file not found" in error_message.lower() or "video_url" in error_message.lower():
            # Video access issue
            return ProcessingResult(
                success=False,
                output={"error": "Video file access failed"},
                confidence=0.0,
                processing_time_ms=0,
                worker_info={},
                error_message="Unable to access video file for processing",
                requires_human_review=True
            )

        elif "memory" in error_message.lower() or "resource" in error_message.lower():
            # Resource constraint - suggest retry with different worker
            return ProcessingResult(
                success=False,
                output={"error": "Resource constraint", "retry_recommended": True},
                confidence=0.0,
                processing_time_ms=0,
                worker_info={},
                error_message="Processing failed due to resource constraints",
                requires_human_review=True
            )

        # Default error handling
        return ProcessingResult(
            success=False,
            output={"error": error_type, "details": error_message},
            confidence=0.0,
            processing_time_ms=0,
            worker_info={},
            error_message=f"Security video processing failed: {error_message}",
            requires_human_review=True
        )

    async def _process_face_detection(self, context: ProcessingContext, worker: WorkerSelection) -> Dict[str, Any]:
        """Process face detection task."""
        metadata = context.metadata
        privacy_settings = metadata.get("privacy_settings", {})

        # Simulate face detection processing
        await asyncio.sleep(0.1)  # Simulate processing time

        detected_faces = [
            {
                "face_id": f"face_{i}",
                "bbox": {"x": 100 + i * 50, "y": 100, "width": 80, "height": 100},
                "confidence": 0.92 + (i * 0.01),
                "blurred": privacy_settings.get("blur_faces", False),
                "tracked": True
            }
            for i in range(3)  # Simulate 3 detected faces
        ]

        return {
            "task_type": "face_detection",
            "detected_faces": detected_faces,
            "total_faces": len(detected_faces),
            "privacy_applied": privacy_settings.get("blur_faces", False),
            "processing_metadata": {
                "algorithm": "security_face_detector_v2",
                "model_version": "2.1.0",
                "processing_time_ms": 150
            }
        }

    async def _process_behavior_analysis(self, context: ProcessingContext, worker: WorkerSelection) -> Dict[str, Any]:
        """Process behavior analysis task."""
        # Simulate behavior analysis processing
        await asyncio.sleep(0.2)

        behaviors = [
            {
                "person_id": "person_1",
                "behavior_type": "walking",
                "confidence": 0.94,
                "time_range": {"start": 0, "end": 30},
                "location": {"x": 250, "y": 180}
            },
            {
                "person_id": "person_2",
                "behavior_type": "standing",
                "confidence": 0.89,
                "time_range": {"start": 10, "end": 45},
                "location": {"x": 180, "y": 220}
            }
        ]

        return {
            "task_type": "behavior_analysis",
            "detected_behaviors": behaviors,
            "analysis_summary": {
                "normal_behavior_count": 2,
                "suspicious_behavior_count": 0,
                "overall_activity_level": "moderate"
            },
            "processing_metadata": {
                "algorithm": "behavior_analyzer_v1",
                "model_version": "1.3.0",
                "processing_time_ms": 200
            }
        }

    async def _process_intrusion_detection(self, context: ProcessingContext, worker: WorkerSelection) -> Dict[str, Any]:
        """Process intrusion detection task."""
        metadata = context.metadata
        detection_zones = metadata.get("detection_zones", [])

        # Simulate intrusion detection processing
        await asyncio.sleep(0.15)

        intrusions = []
        if detection_zones:
            # Simulate detection based on zones
            for zone in detection_zones:
                intrusions.append({
                    "zone_name": zone.get("name", "unknown"),
                    "intrusion_detected": False,  # No intrusions in this simulation
                    "confidence": 0.96,
                    "timestamp": datetime.now().isoformat()
                })

        return {
            "task_type": "intrusion_detection",
            "detected_intrusions": intrusions,
            "zones_monitored": len(detection_zones),
            "alert_level": "green",  # green, yellow, red
            "processing_metadata": {
                "algorithm": "intrusion_detector_v3",
                "model_version": "3.0.1",
                "processing_time_ms": 150
            }
        }

    async def _process_object_tracking(self, context: ProcessingContext, worker: WorkerSelection) -> Dict[str, Any]:
        """Process object tracking task."""
        # Simulate object tracking processing
        await asyncio.sleep(0.18)

        tracked_objects = [
            {
                "object_id": "obj_1",
                "object_type": "person",
                "track_confidence": 0.91,
                "trajectory": [
                    {"time": 0, "x": 100, "y": 200},
                    {"time": 5, "x": 120, "y": 190},
                    {"time": 10, "x": 140, "y": 180}
                ],
                "status": "active"
            }
        ]

        return {
            "task_type": "object_tracking",
            "tracked_objects": tracked_objects,
            "tracking_summary": {
                "total_objects": len(tracked_objects),
                "active_tracks": 1,
                "lost_tracks": 0
            },
            "processing_metadata": {
                "algorithm": "multi_object_tracker_v2",
                "model_version": "2.2.0",
                "processing_time_ms": 180
            }
        }

    async def _process_crowd_analysis(self, context: ProcessingContext, worker: WorkerSelection) -> Dict[str, Any]:
        """Process crowd analysis task."""
        # Simulate crowd analysis processing
        await asyncio.sleep(0.12)

        return {
            "task_type": "crowd_analysis",
            "crowd_metrics": {
                "people_count": 15,
                "density_level": "moderate",  # low, moderate, high, critical
                "flow_direction": "north_to_south",
                "estimated_wait_time": 0,
                "congestion_points": []
            },
            "safety_assessment": {
                "safety_level": "safe",
                "crowd_behavior": "normal",
                "risk_factors": []
            },
            "processing_metadata": {
                "algorithm": "crowd_analyzer_v1",
                "model_version": "1.1.0",
                "processing_time_ms": 120
            }
        }

    async def _process_suspicious_activity(self, context: ProcessingContext, worker: WorkerSelection) -> Dict[str, Any]:
        """Process suspicious activity detection task."""
        # Simulate suspicious activity detection
        await asyncio.sleep(0.25)

        return {
            "task_type": "suspicious_activity",
            "detected_activities": [],  # No suspicious activities in simulation
            "activity_analysis": {
                "normal_activities": 8,
                "flagged_activities": 0,
                "overall_threat_level": "low"
            },
            "recommendations": [
                "Continue normal monitoring",
                "No immediate action required"
            ],
            "processing_metadata": {
                "algorithm": "suspicious_activity_detector_v2",
                "model_version": "2.0.3",
                "processing_time_ms": 250
            }
        }

    def _calculate_processing_confidence(self, result_data: Dict[str, Any], security_level: str) -> float:
        """Calculate processing confidence based on results and security level."""
        base_confidence = 0.88

        # Adjust confidence based on security level requirements
        if security_level == "critical":
            # More conservative confidence for critical security
            base_confidence *= 0.95
        elif security_level == "high":
            base_confidence *= 0.97

        # Adjust based on processing results
        processing_metadata = result_data.get("processing_metadata", {})
        processing_time = processing_metadata.get("processing_time_ms", 200)

        # Faster processing might indicate lower accuracy
        if processing_time < 100:
            base_confidence *= 0.95
        elif processing_time > 300:
            base_confidence *= 0.98  # More processing time can mean better accuracy

        return min(0.99, base_confidence)

    async def _try_reduced_quality_processing(self, context: ProcessingContext, worker: WorkerSelection) -> Optional[ProcessingResult]:
        """Attempt processing with reduced quality settings for timeout recovery."""
        try:
            logger.info("Attempting reduced quality processing for timeout recovery")

            # Simulate reduced quality processing
            await asyncio.sleep(0.05)  # Much faster processing

            result_data = {
                "task_type": context.metadata.get("analysis_type"),
                "reduced_quality": True,
                "warning": "Processing completed with reduced quality due to timeout",
                "basic_results": {
                    "status": "completed_reduced_quality",
                    "confidence_reduction": 0.15
                }
            }

            return ProcessingResult(
                success=True,
                output=result_data,
                confidence=0.7,  # Lower confidence for reduced quality
                processing_time_ms=0,  # Will be set by base class
                worker_info={},
                requires_human_review=True  # Always require review for reduced quality
            )

        except Exception as e:
            logger.error(f"Reduced quality processing also failed: {str(e)}")
            return None

# Convenience function to get the processor instance
def get_security_video_processor() -> SecurityVideoProcessor:
    """Get a configured SecurityVideoProcessor instance."""
    return SecurityVideoProcessor()

# Example usage and testing
if __name__ == "__main__":
    import asyncio
    from unittest.mock import Mock

    async def test_security_video_processor():
        """Test the security video processor with sample data."""
        processor = SecurityVideoProcessor()

        # Sample processing context
        context = ProcessingContext(
            request_id="test_001",
            domain="security-video",
            client_id="security_team",
            priority="high",
            start_time=datetime.now(),
            timeout_seconds=300,
            metadata={
                "analysis_type": "face_detection",
                "security_level": "high",
                "video_duration": 60,
                "privacy_settings": {"blur_faces": True},
                "original_request": {
                    "data": {"video_url": "https://example.com/security.mp4"}
                }
            },
            quality_requirements={"min_confidence": 0.9}
        )

        # Sample worker selection
        worker = WorkerSelection(
            worker_id="video_worker_1",
            worker_name="Security Video Expert",
            confidence=0.92,
            reasoning="Selected for high video analysis capability",
            estimated_time_minutes=15,
            capabilities=["security-video", "face-detection"]
        )

        # Test processing
        try:
            result = await processor.process_work(context, worker)
            if result.success:
                print("✅ Security video processing successful!")
                print(f"   Task Type: {result.output.get('task_type')}")
                print(f"   Confidence: {result.confidence:.2f}")
                print(f"   Faces Detected: {result.output.get('total_faces', 0)}")
                print(f"   Requires Review: {result.requires_human_review}")
            else:
                print(f"❌ Processing failed: {result.error_message}")

        except Exception as e:
            print(f"❌ Processing error: {e}")

    # Run test
    asyncio.run(test_security_video_processor())