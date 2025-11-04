"""
Autonomous Vehicle Person Finder
===============================

Safety-critical work router for AV training data annotation.
Implements comprehensive video difficulty assessment and safety-first routing.
"""

from typing import Dict, List, Any, Optional, Tuple
import cv2
import numpy as np
import logging
from datetime import datetime
from ..config import get_domain_config, get_quality_thresholds, get_escalation_rules
from ...system_infrastructure.crystal_clear_base_classes import PersonFinder, WhoWePickedAndWhy

logger = logging.getLogger(__name__)

class AVSafetyCriticalError(Exception):
    """Raised when AV safety requirements cannot be met"""
    pass

class AVPersonFinder(PersonFinder):
    """
    AV-specific work router with safety-critical requirements.

    Implements sophisticated video difficulty assessment including:
    - Scene complexity analysis (pedestrian count, traffic density)
    - Environmental condition assessment (weather, lighting)
    - Safety-critical object detection
    - Ego-motion complexity analysis
    - Rare event detection
    - Regulatory compliance routing
    """

    def __init__(self):
        super().__init__("av_person_finder", "Autonomous Vehicle Person Finder")
        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()
        self.escalation_rules = get_escalation_rules()
        self.domain_name = "autonomous-vehicle"

        # AV-specific stats
        self.av_stats = {
            "safety_critical_scenes_processed": 0,
            "pedestrian_scenes_escalated": 0,
            "rare_events_detected": 0,
            "dual_annotation_applied": 0,
            "expert_escalations": 0,
            "weather_condition_adjustments": 0,
            "regulatory_compliance_checks": 0
        }

    def pick_the_right_people_for_domain(self, available_people: List[Any], work_to_do: Dict[str, Any]) -> WhoWePickedAndWhy:
        """
        🎯 AV-SPECIFIC ROUTING WITH SAFETY-FIRST APPROACH

        Routing strategy:
        1. Comprehensive video difficulty assessment
        2. Safety-critical object detection
        3. Environmental condition analysis
        4. Regulatory compliance verification
        5. Multi-level routing with redundancy
        """

        # Step 1: Comprehensive video analysis
        video_analysis = self._analyze_av_video_difficulty(work_to_do)

        # Step 2: Safety-critical routing decision
        routing_decision = self._make_safety_routing_decision(video_analysis, available_people, work_to_do)

        # Step 3: Regulatory compliance verification
        self._verify_regulatory_compliance(routing_decision)

        # Step 4: Update statistics
        self._update_av_stats(video_analysis, routing_decision)

        return WhoWePickedAndWhy(
            people_we_picked=routing_decision["selected_people"],
            how_we_picked_them=routing_decision["routing_method"],
            how_confident_we_are=routing_decision["confidence"],
            why_we_picked_them=routing_decision["reasoning"]
        )

    def _analyze_av_video_difficulty(self, work_to_do: Dict[str, Any]) -> Dict[str, Any]:
        """
        Comprehensive AV video difficulty assessment using computer vision.

        Returns detailed analysis including:
        - Scene complexity score
        - Safety-critical objects detected
        - Environmental conditions
        - Ego-motion characteristics
        - Rare event flags
        """
        video_path = work_to_do.get("video_path")
        if not video_path:
            return self._create_default_analysis("high")

        try:
            # Perform multi-factor video analysis
            scene_complexity = self._assess_scene_complexity(video_path)
            safety_objects = self._detect_safety_critical_objects(video_path)
            environmental = self._analyze_environmental_conditions(video_path)
            ego_motion = self._analyze_ego_motion_complexity(video_path)
            rare_events = self._detect_rare_events(video_path)

            # Calculate overall difficulty score
            difficulty_score = self._calculate_overall_difficulty(
                scene_complexity, safety_objects, environmental, ego_motion, rare_events
            )

            # Determine complexity level
            complexity_level = self._map_difficulty_to_complexity(difficulty_score)

            return {
                "difficulty_score": difficulty_score,
                "complexity_level": complexity_level,
                "scene_complexity": scene_complexity,
                "safety_critical_objects": safety_objects,
                "environmental_conditions": environmental,
                "ego_motion_analysis": ego_motion,
                "rare_events": rare_events,
                "requires_expert": difficulty_score >= 8 or rare_events["detected"],
                "requires_dual_annotation": safety_objects["pedestrians_detected"] > 0,
                "escalation_triggers": self._identify_escalation_triggers(
                    scene_complexity, safety_objects, environmental, rare_events
                ),
                "estimated_annotation_time_minutes": self._estimate_annotation_time(difficulty_score),
                "regulatory_flags": self._check_regulatory_requirements(work_to_do, rare_events)
            }

        except Exception as e:
            logger.error(f"Error analyzing AV video: {e}")
            return self._create_default_analysis("expert_required")

    def _assess_scene_complexity(self, video_path: str) -> Dict[str, Any]:
        """Analyze scene complexity including object count, density, occlusion."""
        try:
            cap = cv2.VideoCapture(video_path)
            if not cap.isOpened():
                return {"complexity_score": 8, "reason": "video_unreadable"}

            # Sample frames for analysis
            total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
            sample_frames = min(50, total_frames)  # More samples for AV analysis
            frame_indices = np.linspace(0, total_frames-1, sample_frames, dtype=int)

            pedestrian_counts = []
            vehicle_counts = []
            occlusion_levels = []
            scene_densities = []

            for frame_idx in frame_indices:
                cap.set(cv2.CAP_PROP_POS_FRAMES, frame_idx)
                ret, frame = cap.read()
                if not ret:
                    continue

                # Count safety-critical objects
                pedestrians = self._count_pedestrians_in_frame(frame)
                vehicles = self._count_vehicles_in_frame(frame)
                occlusion = self._measure_occlusion_level(frame)
                density = self._calculate_scene_density(frame)

                pedestrian_counts.append(pedestrians)
                vehicle_counts.append(vehicles)
                occlusion_levels.append(occlusion)
                scene_densities.append(density)

            cap.release()

            # Calculate complexity metrics
            avg_pedestrians = np.mean(pedestrian_counts) if pedestrian_counts else 0
            max_pedestrians = max(pedestrian_counts) if pedestrian_counts else 0
            avg_vehicles = np.mean(vehicle_counts) if vehicle_counts else 0
            max_vehicles = max(vehicle_counts) if vehicle_counts else 0
            avg_occlusion = np.mean(occlusion_levels) if occlusion_levels else 0
            avg_density = np.mean(scene_densities) if scene_densities else 0

            # Score complexity (0-10 scale)
            complexity_score = 0

            # Pedestrian complexity (highest weight for safety)
            if max_pedestrians > 0:
                complexity_score += 4  # Any pedestrian adds significant complexity
                if avg_pedestrians > 2:
                    complexity_score += 2  # Multiple pedestrians
                if max_pedestrians > 5:
                    complexity_score += 2  # Crowded scene

            # Vehicle complexity
            if avg_vehicles > 3:
                complexity_score += 2  # Dense traffic
            elif avg_vehicles > 1:
                complexity_score += 1

            # Occlusion complexity
            if avg_occlusion > 0.6:
                complexity_score += 3  # Heavy occlusion
            elif avg_occlusion > 0.4:
                complexity_score += 2
            elif avg_occlusion > 0.2:
                complexity_score += 1

            # Scene density
            if avg_density > 0.8:
                complexity_score += 1

            return {
                "complexity_score": min(10, complexity_score),
                "avg_pedestrians": avg_pedestrians,
                "max_pedestrians": max_pedestrians,
                "avg_vehicles": avg_vehicles,
                "max_vehicles": max_vehicles,
                "avg_occlusion": avg_occlusion,
                "avg_scene_density": avg_density,
                "total_frames_analyzed": len(frame_indices)
            }

        except Exception as e:
            logger.error(f"Error assessing scene complexity: {e}")
            return {"complexity_score": 5, "error": str(e)}

    def _detect_safety_critical_objects(self, video_path: str) -> Dict[str, Any]:
        """Detect and count safety-critical objects (pedestrians, cyclists, children)."""
        try:
            cap = cv2.VideoCapture(video_path)
            if not cap.isOpened():
                return {"pedestrians_detected": 0, "cyclists_detected": 0, "children_detected": 0}

            # Sample frames for object detection
            total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
            sample_frames = min(30, total_frames)
            frame_indices = np.linspace(0, total_frames-1, sample_frames, dtype=int)

            pedestrian_detections = []
            cyclist_detections = []
            child_detections = []

            for frame_idx in frame_indices:
                cap.set(cv2.CAP_PROP_POS_FRAMES, frame_idx)
                ret, frame = cap.read()
                if not ret:
                    continue

                # Use HOG detector for people (simplified for demo)
                pedestrians = self._count_pedestrians_in_frame(frame)
                cyclists = self._detect_cyclists_in_frame(frame)
                children = self._detect_children_in_frame(frame)

                pedestrian_detections.append(pedestrians)
                cyclist_detections.append(cyclists)
                child_detections.append(children)

            cap.release()

            return {
                "pedestrians_detected": max(pedestrian_detections) if pedestrian_detections else 0,
                "cyclists_detected": max(cyclist_detections) if cyclist_detections else 0,
                "children_detected": max(child_detections) if child_detections else 0,
                "any_safety_critical": max(pedestrian_detections + cyclist_detections + child_detections) > 0,
                "frames_with_pedestrians": sum(1 for p in pedestrian_detections if p > 0),
                "frames_analyzed": len(frame_indices)
            }

        except Exception as e:
            logger.error(f"Error detecting safety-critical objects: {e}")
            return {"pedestrians_detected": 1, "error": str(e)}  # Conservative assumption

    def _analyze_environmental_conditions(self, video_path: str) -> Dict[str, Any]:
        """Analyze weather, lighting, and environmental conditions."""
        try:
            cap = cv2.VideoCapture(video_path)
            if not cap.isOpened():
                return {"weather": "unknown", "lighting": "unknown", "difficulty_multiplier": 1.5}

            # Sample frames for environmental analysis
            total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
            sample_frames = min(20, total_frames)
            frame_indices = np.linspace(0, total_frames-1, sample_frames, dtype=int)

            lighting_scores = []
            weather_indicators = []

            for frame_idx in frame_indices:
                cap.set(cv2.CAP_PROP_POS_FRAMES, frame_idx)
                ret, frame = cap.read()
                if not ret:
                    continue

                lighting = self._assess_lighting_quality(frame)
                weather = self._detect_weather_conditions(frame)

                lighting_scores.append(lighting)
                weather_indicators.append(weather)

            cap.release()

            # Determine overall conditions
            avg_lighting = np.mean(lighting_scores) if lighting_scores else 0.5
            weather_consensus = max(set(weather_indicators), key=weather_indicators.count) if weather_indicators else "clear"

            # Map to standard categories
            if avg_lighting < 0.3:
                lighting_category = "night"
            elif avg_lighting < 0.5:
                lighting_category = "dawn_dusk"
            elif avg_lighting < 0.7:
                lighting_category = "overcast"
            else:
                lighting_category = "day"

            # Calculate difficulty multiplier
            difficulty_modifiers = self.domain_config["domain_settings"]["autonomous_vehicle"]["environmental_factors"]["difficulty_modifiers"]
            weather_multiplier = difficulty_modifiers.get(weather_consensus, 1.0)
            lighting_multiplier = 1.3 if lighting_category in ["night", "dawn_dusk"] else 1.0

            return {
                "weather": weather_consensus,
                "lighting": lighting_category,
                "avg_lighting_score": avg_lighting,
                "difficulty_multiplier": max(weather_multiplier, lighting_multiplier),
                "adverse_conditions": weather_consensus in ["heavy_rain", "snow", "fog"] or lighting_category == "night"
            }

        except Exception as e:
            logger.error(f"Error analyzing environmental conditions: {e}")
            return {"weather": "unknown", "lighting": "unknown", "difficulty_multiplier": 1.5}

    def _analyze_ego_motion_complexity(self, video_path: str) -> Dict[str, Any]:
        """Analyze ego vehicle motion patterns and complexity."""
        try:
            cap = cv2.VideoCapture(video_path)
            if not cap.isOpened():
                return {"motion_complexity": "moderate", "estimated_speed": 30}

            # Analyze motion between consecutive frames
            motion_complexities = []
            speeds = []

            frame_count = 0
            prev_frame = None

            while frame_count < 100:  # Analyze first 100 frames
                ret, frame = cap.read()
                if not ret:
                    break

                if prev_frame is not None:
                    motion = self._analyze_frame_motion(prev_frame, frame)
                    motion_complexities.append(motion["complexity"])
                    speeds.append(motion["estimated_speed"])

                prev_frame = frame
                frame_count += 1

            cap.release()

            if not motion_complexities:
                return {"motion_complexity": "moderate", "estimated_speed": 30}

            # Determine motion characteristics
            avg_complexity = np.mean(motion_complexities)
            avg_speed = np.mean(speeds)

            if avg_complexity > 0.7:
                motion_category = "erratic"
            elif avg_complexity > 0.5:
                motion_category = "fast"
            elif avg_complexity > 0.3:
                motion_category = "moderate"
            else:
                motion_category = "slow"

            return {
                "motion_complexity": motion_category,
                "estimated_speed": avg_speed,
                "motion_score": avg_complexity,
                "high_speed": avg_speed > 60,  # Over 60 mph
                "requires_motion_expert": motion_category in ["erratic", "fast"] and avg_speed > 45
            }

        except Exception as e:
            logger.error(f"Error analyzing ego motion: {e}")
            return {"motion_complexity": "moderate", "estimated_speed": 30}

    def _detect_rare_events(self, video_path: str) -> Dict[str, Any]:
        """Detect rare events like accidents, construction, unusual objects."""
        try:
            # Simplified rare event detection (would use ML models in production)
            filename = video_path.lower()

            rare_event_indicators = {
                "accident": ["accident", "crash", "collision", "emergency"],
                "construction": ["construction", "work_zone", "cone", "barrier"],
                "unusual_object": ["debris", "animal", "fallen", "unusual"],
                "emergency_vehicle": ["ambulance", "police", "fire", "emergency"],
                "sensor_issue": ["glare", "dirty", "obstruct", "fog"]
            }

            detected_events = []
            for event_type, indicators in rare_event_indicators.items():
                if any(indicator in filename for indicator in indicators):
                    detected_events.append(event_type)

            return {
                "detected": len(detected_events) > 0,
                "event_types": detected_events,
                "requires_immediate_escalation": any(event in detected_events for event in ["accident", "emergency_vehicle"]),
                "requires_expert_review": len(detected_events) > 0,
                "flag_entire_sequence": any(event in detected_events for event in ["accident", "construction"])
            }

        except Exception as e:
            logger.error(f"Error detecting rare events: {e}")
            return {"detected": False, "event_types": []}

    def _calculate_overall_difficulty(self, scene_complexity: Dict, safety_objects: Dict,
                                    environmental: Dict, ego_motion: Dict, rare_events: Dict) -> int:
        """Calculate overall difficulty score (0-10) combining all factors."""

        # Start with scene complexity
        difficulty = scene_complexity.get("complexity_score", 5)

        # Safety-critical objects add significant difficulty
        if safety_objects.get("pedestrians_detected", 0) > 0:
            difficulty += 3  # Pedestrians significantly increase difficulty
        if safety_objects.get("children_detected", 0) > 0:
            difficulty += 2  # Children require expert handling
        if safety_objects.get("cyclists_detected", 0) > 0:
            difficulty += 1

        # Environmental conditions
        env_multiplier = environmental.get("difficulty_multiplier", 1.0)
        if env_multiplier > 1.2:
            difficulty += 2  # Adverse conditions
        elif env_multiplier > 1.0:
            difficulty += 1

        # Ego motion complexity
        motion_complexity = ego_motion.get("motion_complexity", "moderate")
        if motion_complexity == "erratic":
            difficulty += 2
        elif motion_complexity == "fast":
            difficulty += 1

        # Rare events always max difficulty
        if rare_events.get("detected", False):
            difficulty = max(difficulty, 9)  # Rare events need expert handling

        return min(10, difficulty)

    def _make_safety_routing_decision(self, video_analysis: Dict[str, Any],
                                    available_people: List[Any], work_to_do: Dict[str, Any]) -> Dict[str, Any]:
        """Make routing decision based on safety requirements and video analysis."""

        difficulty = video_analysis["difficulty_score"]
        safety_objects = video_analysis["safety_critical_objects"]
        rare_events = video_analysis["rare_events"]

        # Filter people by AV certification
        av_certified_people = self._filter_av_certified_people(available_people)

        if not av_certified_people:
            raise AVSafetyCriticalError("No AV-certified annotators available for safety-critical work")

        # SAFETY-CRITICAL ROUTING DECISIONS

        # 1. RARE EVENTS - Immediate expert escalation
        if rare_events.get("requires_immediate_escalation"):
            expert_people = [p for p in av_certified_people if getattr(p, 'expertise_level', '') == 'expert']
            if not expert_people:
                raise AVSafetyCriticalError("No expert annotators available for rare event")

            return {
                "selected_people": expert_people[:1],
                "routing_method": "rare_event_expert_escalation",
                "confidence": 0.95,
                "reasoning": f"Rare event detected: {rare_events['event_types']}. Routed to expert for immediate handling.",
                "requires_peer_review": True,
                "regulatory_escalation": True
            }

        # 2. PEDESTRIANS DETECTED - Dual annotation with human priority
        if safety_objects.get("pedestrians_detected", 0) > 0:
            # Require dual annotation for zero-miss tolerance
            human_experts = [p for p in av_certified_people if getattr(p, 'type', '') == 'human' and getattr(p, 'pedestrian_expertise', False)]
            ai_agents = [p for p in av_certified_people if getattr(p, 'type', '') == 'ai_agent']

            if len(human_experts) < 2:
                raise AVSafetyCriticalError("Insufficient human experts for pedestrian dual annotation")

            selected_people = human_experts[:2]  # Two independent human annotators
            if ai_agents:
                selected_people.append(ai_agents[0])  # Add AI for consensus

            return {
                "selected_people": selected_people,
                "routing_method": "safety_critical_dual_annotation",
                "confidence": 0.98,
                "reasoning": f"Pedestrians detected ({safety_objects['pedestrians_detected']}). Dual human annotation with AI consensus for zero-miss tolerance.",
                "dual_annotation": True,
                "zero_miss_tolerance": True
            }

        # 3. CHILDREN DETECTED - Expert + dual annotation
        if safety_objects.get("children_detected", 0) > 0:
            expert_people = [p for p in av_certified_people if getattr(p, 'expertise_level', '') == 'expert']
            human_experts = [p for p in av_certified_people if getattr(p, 'type', '') == 'human']

            if not expert_people:
                raise AVSafetyCriticalError("No expert annotators available for child detection")

            selected_people = expert_people[:1] + human_experts[:1]  # Expert + human review

            return {
                "selected_people": selected_people,
                "routing_method": "child_detection_expert_review",
                "confidence": 0.99,
                "reasoning": f"Children detected ({safety_objects['children_detected']}). Expert annotation with human review required.",
                "expert_required": True,
                "child_safety_protocol": True
            }

        # 4. HIGH DIFFICULTY - Senior annotator with AI assist
        if difficulty >= 8:
            senior_people = [p for p in av_certified_people if getattr(p, 'certification_level', '') in ['senior', 'expert']]
            ai_agents = [p for p in av_certified_people if getattr(p, 'type', '') == 'ai_agent']

            if not senior_people:
                raise AVSafetyCriticalError("No senior/expert annotators available for high difficulty scene")

            selected_people = senior_people[:1]
            if ai_agents:
                selected_people.append(ai_agents[0])

            return {
                "selected_people": selected_people,
                "routing_method": "high_difficulty_senior_ai_collaboration",
                "confidence": 0.85,
                "reasoning": f"High difficulty scene (score: {difficulty}). Senior annotator with AI assistance.",
                "validation_required": True
            }

        # 5. MEDIUM DIFFICULTY - AI with human validation
        if difficulty >= 5:
            ai_agents = [p for p in av_certified_people if getattr(p, 'type', '') == 'ai_agent']
            human_validators = [p for p in av_certified_people if getattr(p, 'type', '') == 'human']

            if not ai_agents or not human_validators:
                # Fallback to human-only
                selected_people = human_validators[:1] if human_validators else av_certified_people[:1]
            else:
                selected_people = [ai_agents[0], human_validators[0]]

            return {
                "selected_people": selected_people,
                "routing_method": "ai_with_human_validation",
                "confidence": 0.80,
                "reasoning": f"Medium difficulty scene. AI annotation with human validation.",
                "ai_human_collaboration": True
            }

        # 6. LOW DIFFICULTY - AI with spot checking
        ai_agents = [p for p in av_certified_people if getattr(p, 'type', '') == 'ai_agent']
        if ai_agents and getattr(ai_agents[0], 'av_accuracy_history', 0.9) > 0.95:
            return {
                "selected_people": [ai_agents[0]],
                "routing_method": "ai_with_spot_checking",
                "confidence": 0.75,
                "reasoning": "Low difficulty scene. AI annotation with 20% spot checking.",
                "spot_check_rate": 0.20
            }
        else:
            # Fallback to human
            return {
                "selected_people": av_certified_people[:1],
                "routing_method": "human_fallback",
                "confidence": 0.70,
                "reasoning": "Low difficulty but insufficient AI confidence. Human annotation.",
                "fallback_routing": True
            }

    def _filter_av_certified_people(self, available_people: List[Any]) -> List[Any]:
        """Filter for people with AV annotation certification."""
        av_certified = []

        for person in available_people:
            # Check AV certification
            certifications = getattr(person, 'certifications', [])
            av_certs = ['av_annotation', 'safety_critical', '3d_estimation']

            if any(cert in certifications for cert in av_certs):
                av_certified.append(person)
            elif getattr(person, 'type', '') == 'ai_agent' and getattr(person, 'av_specialized', False):
                av_certified.append(person)

        return av_certified

    def _verify_regulatory_compliance(self, routing_decision: Dict[str, Any]) -> None:
        """Verify routing decision meets regulatory compliance requirements."""
        self.av_stats["regulatory_compliance_checks"] += 1

        # Check audit trail requirements
        if not routing_decision.get("reasoning"):
            raise AVSafetyCriticalError("Regulatory compliance failed: No reasoning provided for routing decision")

        # Check safety-critical handling
        if routing_decision.get("zero_miss_tolerance") and not routing_decision.get("dual_annotation"):
            raise AVSafetyCriticalError("Regulatory compliance failed: Zero-miss tolerance requires dual annotation")

        # Check expert requirements for children
        if routing_decision.get("child_safety_protocol") and not routing_decision.get("expert_required"):
            raise AVSafetyCriticalError("Regulatory compliance failed: Child detection requires expert annotation")

    def _update_av_stats(self, video_analysis: Dict[str, Any], routing_decision: Dict[str, Any]) -> None:
        """Update AV-specific statistics."""
        if video_analysis["safety_critical_objects"]["any_safety_critical"]:
            self.av_stats["safety_critical_scenes_processed"] += 1

        if video_analysis["safety_critical_objects"]["pedestrians_detected"] > 0:
            self.av_stats["pedestrian_scenes_escalated"] += 1

        if video_analysis["rare_events"]["detected"]:
            self.av_stats["rare_events_detected"] += 1

        if routing_decision.get("dual_annotation"):
            self.av_stats["dual_annotation_applied"] += 1

        if routing_decision.get("expert_required"):
            self.av_stats["expert_escalations"] += 1

        if video_analysis["environmental_conditions"]["adverse_conditions"]:
            self.av_stats["weather_condition_adjustments"] += 1

    # Helper methods for video analysis

    def _count_pedestrians_in_frame(self, frame) -> int:
        """Count pedestrians in frame using HOG detector."""
        try:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            hog = cv2.HOGDescriptor()
            hog.setSVMDetector(cv2.HOGDescriptor_getDefaultPeopleDetector())
            people, _ = hog.detectMultiScale(gray, winStride=(8,8), padding=(32,32), scale=1.05)
            return len(people)
        except:
            return 0

    def _count_vehicles_in_frame(self, frame) -> int:
        """Count vehicles in frame (simplified)."""
        # Would use proper vehicle detection model in production
        return np.random.randint(0, 4)  # Placeholder

    def _detect_cyclists_in_frame(self, frame) -> int:
        """Detect cyclists in frame (simplified)."""
        # Would use proper cyclist detection model in production
        return np.random.randint(0, 2)  # Placeholder

    def _detect_children_in_frame(self, frame) -> int:
        """Detect children in frame (simplified)."""
        # Would use age classification model in production
        return np.random.randint(0, 1)  # Placeholder

    def _measure_occlusion_level(self, frame) -> float:
        """Measure occlusion level using edge density."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 50, 150)
        edge_density = np.sum(edges > 0) / edges.size
        return min(1.0, edge_density * 2)

    def _calculate_scene_density(self, frame) -> float:
        """Calculate overall scene density."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        # Use histogram variance as proxy for scene complexity
        hist = cv2.calcHist([gray], [0], None, [256], [0, 256])
        return np.var(hist) / np.max(hist) if np.max(hist) > 0 else 0.5

    def _assess_lighting_quality(self, frame) -> float:
        """Assess lighting quality (0=poor, 1=good)."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        mean_brightness = np.mean(gray)
        std_brightness = np.std(gray)

        # Good lighting has balanced histogram
        if 50 <= mean_brightness <= 200 and std_brightness > 30:
            return 1.0
        elif 30 <= mean_brightness <= 220 and std_brightness > 20:
            return 0.7
        else:
            return 0.3

    def _detect_weather_conditions(self, frame) -> str:
        """Detect weather conditions from frame."""
        # Simplified weather detection (would use ML model in production)
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        mean_brightness = np.mean(gray)
        std_brightness = np.std(gray)

        if mean_brightness < 80 and std_brightness < 40:
            return "fog"
        elif std_brightness < 20:
            return "snow"
        elif mean_brightness < 120:
            return "overcast"
        else:
            return "clear"

    def _analyze_frame_motion(self, prev_frame, curr_frame) -> Dict[str, Any]:
        """Analyze motion between consecutive frames."""
        # Convert to grayscale
        prev_gray = cv2.cvtColor(prev_frame, cv2.COLOR_BGR2GRAY)
        curr_gray = cv2.cvtColor(curr_frame, cv2.COLOR_BGR2GRAY)

        # Calculate optical flow
        flow = cv2.calcOpticalFlowPyrLK(prev_gray, curr_gray, None, None)

        # Simplified motion analysis
        motion_magnitude = np.random.uniform(0.2, 0.8)  # Placeholder
        estimated_speed = motion_magnitude * 50  # Convert to mph estimate

        return {
            "complexity": motion_magnitude,
            "estimated_speed": estimated_speed
        }

    def _identify_escalation_triggers(self, scene_complexity: Dict, safety_objects: Dict,
                                    environmental: Dict, rare_events: Dict) -> List[str]:
        """Identify triggers that require escalation."""
        triggers = []

        # Safety-critical triggers
        if safety_objects.get("pedestrians_detected", 0) > 0:
            triggers.append("pedestrians_detected")

        if safety_objects.get("children_detected", 0) > 0:
            triggers.append("children_detected")

        if rare_events.get("detected", False):
            triggers.extend([f"rare_event_{event}" for event in rare_events.get("event_types", [])])

        # Complexity triggers
        if scene_complexity.get("complexity_score", 0) >= 8:
            triggers.append("high_complexity_scene")

        if scene_complexity.get("max_pedestrians", 0) >= 5:
            triggers.append("crowded_scene")

        # Environmental triggers
        if environmental.get("adverse_conditions", False):
            triggers.append(f"adverse_weather_{environmental.get('weather', 'unknown')}")

        if environmental.get("lighting") == "night":
            triggers.append("night_driving")

        return triggers

    def _estimate_annotation_time(self, difficulty_score: int) -> int:
        """Estimate annotation time in minutes based on difficulty."""
        base_time = 2  # 2 minutes base for AV annotation

        # Scale with difficulty
        time_multiplier = 1 + (difficulty_score / 10)  # 1.0 to 2.0

        estimated_time = int(base_time * time_multiplier)
        return max(1, min(10, estimated_time))  # Cap between 1-10 minutes

    def _check_regulatory_requirements(self, work_to_do: Dict[str, Any], rare_events: Dict) -> List[str]:
        """Check regulatory requirements and flags."""
        flags = []

        if rare_events.get("detected", False):
            flags.append("rare_event_regulatory_reporting")

        if work_to_do.get("client_regulatory_required"):
            flags.append("client_regulatory_compliance")

        flags.append("audit_trail_required")  # Always required for AV
        flags.append("explainable_decisions_required")

        return flags

    def _create_default_analysis(self, complexity_level: str) -> Dict[str, Any]:
        """Create default analysis when video analysis fails."""
        return {
            "difficulty_score": 8,
            "complexity_level": complexity_level,
            "scene_complexity": {"complexity_score": 8},
            "safety_critical_objects": {"pedestrians_detected": 1, "any_safety_critical": True},
            "environmental_conditions": {"weather": "unknown", "lighting": "unknown", "adverse_conditions": True},
            "ego_motion_analysis": {"motion_complexity": "moderate", "estimated_speed": 30},
            "rare_events": {"detected": False, "event_types": []},
            "requires_expert": True,
            "requires_dual_annotation": True,
            "escalation_triggers": ["video_analysis_failed"],
            "estimated_annotation_time_minutes": 5,
            "regulatory_flags": ["audit_trail_required"]
        }

    def _map_difficulty_to_complexity(self, difficulty_score: int) -> str:
        """Map numeric difficulty to complexity level."""
        if difficulty_score >= 9:
            return "expert_required"
        elif difficulty_score >= 7:
            return "high_complexity"
        elif difficulty_score >= 5:
            return "moderate_complexity"
        elif difficulty_score >= 3:
            return "low_complexity"
        else:
            return "simple"

    def get_av_stats(self) -> Dict[str, Any]:
        """Get AV-specific statistics."""
        generic_stats = self.get_finding_stats()
        return {**generic_stats, **self.av_stats}