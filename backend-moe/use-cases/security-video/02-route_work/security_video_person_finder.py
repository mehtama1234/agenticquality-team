"""
Security Video Person Finder
============================

Domain-specific work router for security video annotation tasks.
Implements video complexity assessment and specialized worker routing.
"""

import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent.parent.parent / "system-infrastructure"))

from typing import Dict, List, Any, Optional
import cv2
import numpy as np
from ..config import get_domain_config, get_quality_thresholds
from pipeline import BaseWorkRouter, ProcessingContext, WorkerSelection

class SecurityVideoPersonFinder(BaseWorkRouter):
    """
    Security video work router that finds the right person for video annotation tasks.

    Implements sophisticated video difficulty assessment and routes to appropriate
    workers based on scene complexity, occlusion, motion patterns, and behavior clarity.
    """

    def __init__(self):
        super().__init__("security-video")
        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()

    async def route_to_best_worker(
        self,
        available_workers: List[Dict[str, Any]],
        context: ProcessingContext
    ) -> WorkerSelection:
        """
        Find the best person to handle this video annotation job.

        Args:
            available_workers: List of available workers
            context: Processing context with request data and metadata

        Returns:
            WorkerSelection with chosen worker details
        """

        # Step 1: Extract video analysis from context metadata
        video_analysis = await self._analyze_video_requirements(context.metadata)

        # Step 2: Filter workers for video annotation capability
        video_workers = await self._filter_video_workers(available_workers)

        # Step 3: Score workers for this specific video
        worker_scores = await self._score_workers_for_video(
            video_workers,
            video_analysis,
            context
        )

        # Step 4: Select best worker with fallback strategies
        best_worker_dict = await self._select_best_worker(worker_scores, video_analysis, context)

        # Step 5: Create WorkerSelection object
        worker_selection = WorkerSelection(
            worker_id=best_worker_dict["worker_id"],
            worker_name=best_worker_dict["name"],
            confidence=best_worker_dict.get("suitability_score", 0.8),
            reasoning=self._create_video_routing_reasoning(best_worker_dict, video_analysis),
            estimated_time_minutes=video_analysis.get("estimated_time_minutes", 30),
            capabilities=best_worker_dict.get("capabilities", ["security-video"])
        )

        return worker_selection

    async def _filter_video_workers(self, available_workers: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Filter workers who can handle video annotation tasks."""
        video_workers = []
        for worker in available_workers:
            capabilities = worker.get("capabilities", [])
            if ("security-video" in capabilities or
                "video" in capabilities or
                "computer-vision" in capabilities or
                "general" in capabilities):
                video_workers.append(worker)
        return video_workers

    async def _analyze_video_requirements(self, job_description: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze video complexity and requirements using the detailed assessment system.
        """
        video_path = job_description.get("video_path")
        if not video_path:
            return {"difficulty_score": 5, "complexity": "moderate", "requires_human": True}

        # Perform comprehensive video analysis
        difficulty_score = await self._assess_video_difficulty(video_path)
        scene_analysis = await self._analyze_scene_characteristics(video_path)
        annotation_requirements = self._extract_annotation_requirements(job_description)

        return {
            "difficulty_score": difficulty_score,
            "complexity": self._map_difficulty_to_complexity(difficulty_score),
            "scene_characteristics": scene_analysis,
            "annotation_requirements": annotation_requirements,
            "estimated_time_minutes": self._estimate_annotation_time(scene_analysis, annotation_requirements),
            "requires_human": difficulty_score >= 5,
            "escalation_factors": self._identify_escalation_factors(scene_analysis)
        }

    async def _assess_video_difficulty(self, video_path: str) -> int:
        """
        Comprehensive video difficulty assessment following the specified algorithm.
        """
        try:
            cap = cv2.VideoCapture(video_path)
            if not cap.isOpened():
                return 8  # High difficulty if can't open video

            difficulty_score = 0

            # Sample frames for analysis
            total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
            sample_frames = min(30, total_frames)  # Sample up to 30 frames
            frame_indices = np.linspace(0, total_frames-1, sample_frames, dtype=int)

            person_counts = []
            occlusion_rates = []
            motion_complexities = []
            lighting_scores = []

            for frame_idx in frame_indices:
                cap.set(cv2.CAP_PROP_POS_FRAMES, frame_idx)
                ret, frame = cap.read()
                if not ret:
                    continue

                # Analyze this frame
                person_count = self._count_people_in_frame(frame)
                occlusion_rate = self._measure_occlusion(frame)
                motion_type = self._analyze_motion_complexity(frame, frame_idx)
                lighting_quality = self._assess_lighting_quality(frame)

                person_counts.append(person_count)
                occlusion_rates.append(occlusion_rate)
                motion_complexities.append(motion_type)
                lighting_scores.append(lighting_quality)

            cap.release()

            # Scene complexity scoring
            avg_person_count = np.mean(person_counts) if person_counts else 0
            if avg_person_count > 5:
                difficulty_score += 2  # Crowded scene
            elif avg_person_count > 2:
                difficulty_score += 1

            # Occlusion level scoring
            avg_occlusion = np.mean(occlusion_rates) if occlusion_rates else 0
            if avg_occlusion > 0.5:
                difficulty_score += 2  # Heavy occlusion
            elif avg_occlusion > 0.3:
                difficulty_score += 1

            # Motion complexity scoring
            complex_motion_ratio = sum(1 for m in motion_complexities if m in ["erratic", "fast"]) / len(motion_complexities) if motion_complexities else 0
            if complex_motion_ratio > 0.3:
                difficulty_score += 2
            elif complex_motion_ratio > 0.1:
                difficulty_score += 1

            # Lighting quality scoring
            avg_lighting = np.mean(lighting_scores) if lighting_scores else 0.5
            if avg_lighting < 0.3:  # Poor lighting
                difficulty_score += 1

            # Check for novel scenarios
            if self._is_novel_scenario(video_path):
                difficulty_score += 2

            return min(10, difficulty_score)  # Cap at 10

        except Exception as e:
            print(f"Error analyzing video difficulty: {e}")
            return 5  # Default moderate difficulty

    def _count_people_in_frame(self, frame) -> int:
        """Count approximate number of people in frame using basic detection."""
        # Simplified people counting - in production would use proper detection
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # Use HOG detector for people detection
        hog = cv2.HOGDescriptor()
        hog.setSVMDetector(cv2.HOGDescriptor_getDefaultPeopleDetector())

        people, _ = hog.detectMultiScale(gray, winStride=(8,8), padding=(32,32), scale=1.05)
        return len(people)

    def _measure_occlusion(self, frame) -> float:
        """Estimate occlusion rate in the frame."""
        # Simplified occlusion measurement
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # Calculate edge density as proxy for occlusion complexity
        edges = cv2.Canny(gray, 50, 150)
        edge_density = np.sum(edges > 0) / edges.size

        # Higher edge density often correlates with more occlusion
        return min(1.0, edge_density * 2)

    def _analyze_motion_complexity(self, frame, frame_idx: int) -> str:
        """Analyze motion patterns in the frame."""
        # Simplified motion analysis - would use optical flow in production
        # For now, return random values for demonstration
        motion_types = ["static", "walking", "fast", "erratic"]
        return motion_types[frame_idx % len(motion_types)]

    def _assess_lighting_quality(self, frame) -> float:
        """Assess lighting quality of the frame."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # Calculate lighting quality based on histogram distribution
        hist = cv2.calcHist([gray], [0], None, [256], [0, 256])

        # Good lighting has balanced histogram
        # Poor lighting is too dark (left-skewed) or too bright (right-skewed)
        mean_brightness = np.mean(gray)
        std_brightness = np.std(gray)

        # Normalize to 0-1 where 1 is good lighting
        if 50 <= mean_brightness <= 200 and std_brightness > 30:
            return 1.0  # Good lighting
        elif 30 <= mean_brightness <= 220 and std_brightness > 20:
            return 0.7  # Acceptable lighting
        else:
            return 0.3  # Poor lighting

    def _is_novel_scenario(self, video_path: str) -> bool:
        """Check if this represents a novel scenario."""
        # In production, would check against database of seen scenarios
        # For now, simple heuristic based on filename
        novel_indicators = ["test", "new", "unusual", "edge_case"]
        return any(indicator in video_path.lower() for indicator in novel_indicators)

    async def _analyze_scene_characteristics(self, video_path: str) -> Dict[str, Any]:
        """Analyze detailed scene characteristics for routing decisions."""
        try:
            cap = cv2.VideoCapture(video_path)
            duration = cap.get(cv2.CAP_PROP_FRAME_COUNT) / cap.get(cv2.CAP_PROP_FPS)
            width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
            height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
            fps = cap.get(cv2.CAP_PROP_FPS)
            cap.release()

            return {
                "duration_seconds": duration,
                "resolution": f"{width}x{height}",
                "fps": fps,
                "file_size_mb": self._get_file_size_mb(video_path),
                "format": video_path.split('.')[-1].lower(),
                "estimated_annotation_complexity": self._estimate_annotation_complexity(duration, width, height)
            }
        except Exception as e:
            return {
                "duration_seconds": 60,  # Default values
                "resolution": "1920x1080",
                "fps": 30,
                "file_size_mb": 100,
                "format": "mp4",
                "estimated_annotation_complexity": "moderate"
            }

    def _get_file_size_mb(self, video_path: str) -> float:
        """Get video file size in MB."""
        try:
            import os
            return os.path.getsize(video_path) / (1024 * 1024)
        except:
            return 100.0  # Default

    def _estimate_annotation_complexity(self, duration: float, width: int, height: int) -> str:
        """Estimate annotation complexity based on video characteristics."""
        complexity_score = 0

        # Duration factor
        if duration > 300:  # 5 minutes
            complexity_score += 2
        elif duration > 60:  # 1 minute
            complexity_score += 1

        # Resolution factor
        if width * height > 1920 * 1080:  # 4K+
            complexity_score += 2
        elif width * height > 1280 * 720:  # HD+
            complexity_score += 1

        if complexity_score >= 3:
            return "high"
        elif complexity_score >= 1:
            return "moderate"
        else:
            return "low"

    def _extract_annotation_requirements(self, job_description: Dict[str, Any]) -> Dict[str, Any]:
        """Extract specific annotation requirements from job description."""
        return {
            "requires_face_detection": job_description.get("annotate_faces", True),
            "requires_body_tracking": job_description.get("track_bodies", True),
            "requires_posture_classification": job_description.get("classify_postures", True),
            "requires_behavior_analysis": job_description.get("analyze_behavior", True),
            "quality_threshold": job_description.get("quality_threshold", 0.95),
            "privacy_protection": job_description.get("privacy_protection", True),
            "real_time_required": job_description.get("real_time", False)
        }

    def _map_difficulty_to_complexity(self, difficulty_score: int) -> str:
        """Map numeric difficulty score to complexity level."""
        if difficulty_score >= 8:
            return "expert_level"
        elif difficulty_score >= 5:
            return "complex"
        elif difficulty_score >= 3:
            return "moderate"
        else:
            return "simple"

    def _estimate_annotation_time(self, scene_analysis: Dict[str, Any], requirements: Dict[str, Any]) -> int:
        """Estimate annotation time in minutes."""
        base_time = scene_analysis.get("duration_seconds", 60) / 60  # Base: 1 minute per minute of video

        # Complexity multipliers
        complexity = scene_analysis.get("estimated_annotation_complexity", "moderate")
        multipliers = {"low": 0.5, "moderate": 1.0, "high": 2.0}

        # Requirement multipliers
        requirement_factor = 1.0
        if requirements.get("requires_behavior_analysis", False):
            requirement_factor *= 1.5
        if requirements.get("requires_posture_classification", False):
            requirement_factor *= 1.3
        if requirements.get("privacy_protection", False):
            requirement_factor *= 1.2

        estimated_minutes = base_time * multipliers.get(complexity, 1.0) * requirement_factor
        return max(1, int(estimated_minutes))

    def _identify_escalation_factors(self, scene_analysis: Dict[str, Any]) -> List[str]:
        """Identify factors that trigger automatic escalation."""
        escalation_factors = []

        # Check domain-specific escalation rules
        auto_escalate = self.domain_config["domain_settings"]["security_video"]["auto_escalate_scenarios"]

        complexity = scene_analysis.get("estimated_annotation_complexity", "moderate")
        if complexity == "high" and "crowded_scene_5plus_people" in auto_escalate:
            escalation_factors.append("crowded_scene")

        if scene_analysis.get("duration_seconds", 0) > 600:  # 10+ minutes
            escalation_factors.append("long_duration")

        if scene_analysis.get("file_size_mb", 0) > 1000:  # 1GB+
            escalation_factors.append("large_file")

        return escalation_factors

    async def _get_video_workers(self, context: RoutingContext) -> List[Dict[str, Any]]:
        """Get workers specialized in video annotation."""
        all_workers = await self.get_available_workers(context)

        video_workers = []
        for worker in all_workers:
            if self._can_handle_video_annotation(worker):
                video_workers.append(worker)

        return video_workers

    def _can_handle_video_annotation(self, worker: Dict[str, Any]) -> bool:
        """Check if worker can handle video annotation tasks."""
        capabilities = worker.get("capabilities", [])
        specializations = worker.get("specializations", [])

        # Required capabilities for video annotation
        video_capabilities = [
            "video_annotation", "face_detection", "object_tracking",
            "behavior_analysis", "computer_vision"
        ]

        # Check if worker has any video-related capabilities
        if any(cap in capabilities for cap in video_capabilities):
            return True

        # Check for video specializations
        if any(spec in specializations for spec in ["video", "security", "behavior_detection"]):
            return True

        # Check if it's a general worker that can learn
        if "general" in capabilities and worker.get("can_learn_video", False):
            return True

        return False

    async def _score_workers_for_video(
        self,
        workers: List[Dict[str, Any]],
        video_analysis: Dict[str, Any],
        context: RoutingContext
    ) -> List[Dict[str, Any]]:
        """Score workers specifically for video annotation tasks."""
        scored_workers = []

        for worker in workers:
            score = await self._calculate_video_worker_score(worker, video_analysis, context)
            worker_with_score = {**worker, "suitability_score": score}
            scored_workers.append(worker_with_score)

        # Sort by score (highest first)
        scored_workers.sort(key=lambda w: w["suitability_score"], reverse=True)

        return scored_workers

    async def _calculate_video_worker_score(
        self,
        worker: Dict[str, Any],
        video_analysis: Dict[str, Any],
        context: RoutingContext
    ) -> float:
        """Calculate video-specific worker suitability score."""
        score = 0.0

        # Video expertise (40% of score)
        video_expertise = self._score_video_expertise(worker, video_analysis)
        score += video_expertise * 0.4

        # Complexity handling (25% of score)
        complexity_score = self._score_complexity_handling(worker, video_analysis)
        score += complexity_score * 0.25

        # Performance history (25% of score)
        performance_score = self._score_video_performance_history(worker)
        score += performance_score * 0.25

        # Availability and speed (10% of score)
        availability_score = self._score_video_availability(worker, context)
        score += availability_score * 0.1

        return min(1.0, max(0.0, score))

    def _score_video_expertise(self, worker: Dict[str, Any], video_analysis: Dict[str, Any]) -> float:
        """Score worker's video annotation expertise."""
        capabilities = worker.get("capabilities", [])
        specializations = worker.get("specializations", [])

        expertise_score = 0.0

        # Core video capabilities
        core_capabilities = ["face_detection", "object_tracking", "behavior_analysis"]
        for cap in core_capabilities:
            if cap in capabilities:
                expertise_score += 0.25

        # Security video specialization
        if "security_video" in specializations:
            expertise_score += 0.3
        elif "video_annotation" in specializations:
            expertise_score += 0.2

        # AI vs Human considerations
        if worker.get("type") == "ai_agent":
            # AI agents good for consistent, high-volume work
            if video_analysis.get("complexity") in ["simple", "moderate"]:
                expertise_score += 0.1
        else:
            # Human workers better for complex scenarios
            if video_analysis.get("complexity") in ["complex", "expert_level"]:
                expertise_score += 0.2

        return min(1.0, expertise_score)

    def _score_complexity_handling(self, worker: Dict[str, Any], video_analysis: Dict[str, Any]) -> float:
        """Score worker's ability to handle video complexity."""
        complexity = video_analysis.get("complexity", "moderate")
        escalation_factors = video_analysis.get("escalation_factors", [])

        # Worker complexity ratings
        worker_complexity_rating = worker.get("complexity_rating", "moderate")

        complexity_levels = {"simple": 1, "moderate": 2, "complex": 3, "expert_level": 4}
        required_level = complexity_levels.get(complexity, 2)
        worker_level = complexity_levels.get(worker_complexity_rating, 2)

        if worker_level >= required_level:
            base_score = 1.0
        else:
            base_score = worker_level / required_level

        # Penalty for escalation factors if worker can't handle them
        penalty = 0.0
        for factor in escalation_factors:
            if factor not in worker.get("can_handle", []):
                penalty += 0.1

        return max(0.0, base_score - penalty)

    def _score_video_performance_history(self, worker: Dict[str, Any]) -> float:
        """Score worker's historical video annotation performance."""
        metrics = worker.get("video_metrics", {})

        # Video-specific metrics
        bbox_accuracy = metrics.get("bbox_iou_avg", 0.8)
        tracking_consistency = metrics.get("tracking_consistency", 0.8)
        behavior_accuracy = metrics.get("behavior_accuracy", 0.8)
        completion_rate = metrics.get("completion_rate", 0.9)

        # Weighted combination of video metrics
        performance_score = (
            bbox_accuracy * 0.35 +
            tracking_consistency * 0.25 +
            behavior_accuracy * 0.25 +
            completion_rate * 0.15
        )

        return performance_score

    def _score_video_availability(self, worker: Dict[str, Any], context: RoutingContext) -> float:
        """Score worker's availability for video tasks."""
        load_factor = worker.get("current_load", 0.0)
        is_available = worker.get("is_available", True)

        if not is_available:
            return 0.0

        # Video annotation can be time-consuming
        if load_factor > 0.8:
            return 0.2  # Too busy for video work
        elif load_factor > 0.5:
            return 0.6  # Moderately available
        else:
            return 1.0  # Highly available

    def _check_escalation_triggers(self, video_analysis: Dict[str, Any]) -> List[str]:
        """Check if this video triggers automatic escalation."""
        triggers = []

        escalation_factors = video_analysis.get("escalation_factors", [])
        difficulty_score = video_analysis.get("difficulty_score", 0)

        # High difficulty always escalates
        if difficulty_score >= 8:
            triggers.append("high_difficulty")

        # Specific escalation factors
        if "crowded_scene" in escalation_factors:
            triggers.append("crowded_scene_detected")

        if "long_duration" in escalation_factors:
            triggers.append("long_video_duration")

        # Novel scenario detection
        if video_analysis.get("scene_characteristics", {}).get("estimated_annotation_complexity") == "high":
            triggers.append("complex_annotation_required")

        return triggers

    def _create_video_routing_reasoning(
        self,
        selected_worker: Dict[str, Any],
        video_analysis: Dict[str, Any]
    ) -> str:
        """Create detailed reasoning for video routing decision."""
        worker_name = selected_worker.get("name", "Unknown Worker")
        worker_type = selected_worker.get("type", "unknown")
        score = selected_worker.get("suitability_score", 0.0)
        complexity = video_analysis.get("complexity", "unknown")
        difficulty_score = video_analysis.get("difficulty_score", 0)

        reasoning = (
            f"Selected {worker_name} ({worker_type}) with confidence {score:.2f} "
            f"for {complexity} video annotation task (difficulty: {difficulty_score}/10). "
        )

        # Add video-specific reasoning
        scene_chars = video_analysis.get("scene_characteristics", {})
        duration = scene_chars.get("duration_seconds", 0)

        if duration > 300:
            reasoning += f"Long video ({duration/60:.1f} minutes) requires experienced annotator. "

        escalation_factors = video_analysis.get("escalation_factors", [])
        if escalation_factors:
            reasoning += f"Escalation factors: {', '.join(escalation_factors)}. "

        # Performance context
        if score > 0.9:
            reasoning += "Excellent match for video annotation requirements."
        elif score > 0.8:
            reasoning += "Good match for video complexity and requirements."
        elif score > 0.7:
            reasoning += "Adequate match, quality review recommended."
        else:
            reasoning += "Best available option, human oversight required."

        return reasoning

# Example usage and testing
if __name__ == "__main__":
    import asyncio

    async def test_security_video_person_finder():
        """Test the security video person finder with sample data."""
        finder = SecurityVideoPersonFinder()

        # Sample video annotation job
        job = {
            "task_type": "video_annotation",
            "video_path": "/path/to/security_footage.mp4",
            "annotate_faces": True,
            "track_bodies": True,
            "classify_postures": True,
            "analyze_behavior": True,
            "quality_threshold": 0.95,
            "priority": "high",
            "client_id": "security_client_001"
        }

        # Sample context
        context = RoutingContext(
            request_id="video_001",
            priority="high",
            timeout_seconds=600
        )

        # Test routing
        try:
            result = await finder.find_best_person_for_job(job, context)
            print("✅ Video routing successful!")
            print(f"   Selected: {result['selected_worker']['name']}")
            print(f"   Confidence: {result['confidence']:.2f}")
            print(f"   Reasoning: {result['reasoning']}")
            print(f"   Video Analysis: {result['video_analysis']}")

        except Exception as e:
            print(f"❌ Video routing failed: {e}")

    # Run test
    asyncio.run(test_security_video_person_finder())