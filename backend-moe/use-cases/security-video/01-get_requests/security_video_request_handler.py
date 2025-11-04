"""
Security Video Request Handler
=============================

Handles incoming client requests for security video annotation tasks.
Inherits from BaseRequestHandler to ensure consistent pipeline behavior.
"""

import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent.parent.parent / "system-infrastructure"))

from typing import Dict, List, Any, Optional
from datetime import datetime
import uuid
import logging

from pipeline import BaseRequestHandler, ProcessingContext
from ..config import get_domain_config, get_quality_thresholds

logger = logging.getLogger(__name__)

class SecurityVideoRequestHandler(BaseRequestHandler):
    """
    Request handler for security video annotation tasks.

    Handles validation and preparation of video analysis requests with
    security-specific requirements and quality standards.
    """

    def __init__(self):
        super().__init__("security-video")
        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()

    async def validate_domain_request(self, request_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate security video specific requirements.

        Args:
            request_data: The incoming request data

        Returns:
            Dict with 'valid' (bool) and 'errors' (list) keys
        """
        errors = []

        # Security video specific validations
        task_type = request_data.get("task_type")
        data = request_data.get("data", {})

        # Validate task type
        supported_tasks = [
            "face_detection",
            "behavior_analysis",
            "intrusion_detection",
            "object_tracking",
            "crowd_analysis",
            "suspicious_activity"
        ]

        if task_type not in supported_tasks:
            errors.append(f"Unsupported task type: {task_type}. Supported: {supported_tasks}")

        # Validate video data requirements
        if "video_url" not in data and "video_data" not in data:
            errors.append("Either video_url or video_data is required")

        # Validate video metadata
        if "duration_seconds" in data:
            duration = data["duration_seconds"]
            if not isinstance(duration, (int, float)) or duration <= 0:
                errors.append("duration_seconds must be a positive number")
            if duration > 3600:  # 1 hour limit
                errors.append("Video duration cannot exceed 1 hour (3600 seconds)")

        # Validate resolution requirements
        if "resolution" in data:
            resolution = data["resolution"]
            if not isinstance(resolution, dict) or "width" not in resolution or "height" not in resolution:
                errors.append("resolution must include width and height")
            else:
                width, height = resolution["width"], resolution["height"]
                if width < 480 or height < 360:
                    errors.append("Minimum resolution is 480x360 for security analysis")

        # Validate frame rate
        if "fps" in data:
            fps = data["fps"]
            if not isinstance(fps, (int, float)) or fps < 1 or fps > 60:
                errors.append("fps must be between 1 and 60")

        # Validate security level requirements
        if "security_level" in data:
            security_level = data["security_level"]
            valid_levels = ["standard", "high", "critical"]
            if security_level not in valid_levels:
                errors.append(f"security_level must be one of: {valid_levels}")

        # Validate detection zones if provided
        if "detection_zones" in data:
            zones = data["detection_zones"]
            if not isinstance(zones, list):
                errors.append("detection_zones must be a list")
            else:
                for i, zone in enumerate(zones):
                    if not isinstance(zone, dict) or "coordinates" not in zone:
                        errors.append(f"detection_zone[{i}] must have coordinates")

        # Validate privacy settings
        if "privacy_settings" in data:
            privacy = data["privacy_settings"]
            if not isinstance(privacy, dict):
                errors.append("privacy_settings must be an object")
            else:
                if "blur_faces" in privacy and not isinstance(privacy["blur_faces"], bool):
                    errors.append("privacy_settings.blur_faces must be boolean")
                if "mask_identities" in privacy and not isinstance(privacy["mask_identities"], bool):
                    errors.append("privacy_settings.mask_identities must be boolean")

        return {
            "valid": len(errors) == 0,
            "errors": errors
        }

    async def prepare_work_context(self, request_data: Dict[str, Any], request_id: str) -> ProcessingContext:
        """
        Prepare the processing context for security video analysis.

        Args:
            request_data: Validated request data
            request_id: Unique request identifier

        Returns:
            ProcessingContext with security video specific settings
        """
        # Extract security-specific metadata
        data = request_data.get("data", {})
        security_level = data.get("security_level", "standard")

        # Adjust quality requirements based on security level
        quality_requirements = self.quality_thresholds.copy()
        if security_level == "critical":
            quality_requirements["min_confidence"] = 0.98
            quality_requirements["human_review_threshold"] = 0.90
        elif security_level == "high":
            quality_requirements["min_confidence"] = 0.95
            quality_requirements["human_review_threshold"] = 0.85

        # Calculate timeout based on video duration
        duration = data.get("duration_seconds", 60)
        base_timeout = self.domain_config["performance"]["timeout_seconds"]
        adjusted_timeout = min(base_timeout * (duration / 60), 3600)  # Max 1 hour

        # Prepare enhanced metadata
        enhanced_metadata = {
            "video_duration": duration,
            "security_level": security_level,
            "detection_zones": data.get("detection_zones", []),
            "privacy_settings": data.get("privacy_settings", {}),
            "resolution": data.get("resolution", {}),
            "fps": data.get("fps", 30),
            "analysis_type": request_data.get("task_type"),
            "original_request": request_data
        }

        return ProcessingContext(
            request_id=request_id,
            domain=self.domain_name,
            client_id=request_data["client_id"],
            priority=request_data.get("priority", "normal"),
            start_time=datetime.now(),
            timeout_seconds=int(adjusted_timeout),
            metadata=enhanced_metadata,
            quality_requirements=quality_requirements
        )

# Convenience function to get the handler instance
def get_security_video_request_handler() -> SecurityVideoRequestHandler:
    """Get a configured SecurityVideoRequestHandler instance."""
    return SecurityVideoRequestHandler()

# Example usage and testing
if __name__ == "__main__":
    import asyncio

    async def test_security_video_request_handler():
        """Test the security video request handler with sample data."""
        handler = SecurityVideoRequestHandler()

        # Sample security video request
        test_request = {
            "task_type": "intrusion_detection",
            "data": {
                "video_url": "https://example.com/security_cam_1.mp4",
                "duration_seconds": 300,
                "resolution": {"width": 1920, "height": 1080},
                "fps": 30,
                "security_level": "high",
                "detection_zones": [
                    {
                        "name": "entrance",
                        "coordinates": [[0, 0], [100, 0], [100, 100], [0, 100]]
                    }
                ],
                "privacy_settings": {
                    "blur_faces": True,
                    "mask_identities": False
                }
            },
            "priority": "high",
            "client_id": "security_team_001"
        }

        # Test request handling
        try:
            success, context = await handler.handle_request(test_request)
            if success:
                print("✅ Security video request handled successfully!")
                print(f"   Request ID: {context.request_id}")
                print(f"   Domain: {context.domain}")
                print(f"   Security Level: {context.metadata['security_level']}")
                print(f"   Video Duration: {context.metadata['video_duration']}s")
                print(f"   Timeout: {context.timeout_seconds}s")
            else:
                print("❌ Request handling failed")

        except Exception as e:
            print(f"❌ Request handling error: {e}")

        # Test with invalid request
        invalid_request = {
            "task_type": "invalid_task",
            "data": {"video_url": "bad_url"},
            "client_id": "test"
        }

        try:
            success, context = await handler.handle_request(invalid_request)
            if not success:
                print("✅ Invalid request correctly rejected")
            else:
                print("❌ Invalid request incorrectly accepted")
        except Exception as e:
            print(f"Expected validation failure: {e}")

    # Run test
    asyncio.run(test_security_video_request_handler())