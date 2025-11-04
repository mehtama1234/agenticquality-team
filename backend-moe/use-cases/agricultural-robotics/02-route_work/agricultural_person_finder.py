"""
🍎 Agricultural Robotics Person Finder

Routes orchard annotation tasks to specialists based on:
- Apple variety expertise (20+ varieties)
- Seasonal urgency and constraints
- Task complexity (detection, ripeness, grasp planning)
- Robot feedback performance history
"""

import asyncio
import json
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass

# Import base routing system
from backend_moe.src.routing.person_finder import PersonFinder
from backend_moe.src.contracts.skill_assessment import JobRequirements, WorkerCapabilities

# Import domain configuration
from ..config import (
    get_domain_config, get_current_season, get_active_varieties,
    is_peak_harvest_season, get_variety_specific_thresholds,
    APPLE_VARIETIES, ENVIRONMENTAL_CONDITIONS
)

@dataclass
class OrchardScene:
    """Represents an orchard scene requiring annotation"""
    image_id: str
    apple_variety: str
    environmental_condition: str
    estimated_apple_count: int
    occlusion_level: float  # 0.0 to 1.0
    cluster_density: int    # Number of clustered apples
    lighting_quality: str   # "good", "challenging", "poor"
    days_post_bloom: Optional[int]
    robot_feedback_history: Optional[Dict] = None
    priority_level: str = "normal"  # "urgent", "normal", "low"

class AgriculturalPersonFinder(PersonFinder):
    """
    Routes orchard annotation work to agricultural specialists

    Specialization areas:
    - Variety experts (certified for specific apple varieties)
    - Ripeness specialists (temporal and visual ripeness assessment)
    - Defect specialists (disease, damage, quality issues)
    - Grasp engineers (robotic manipulation planning)
    - Senior annotators (complex scenes, escalations)
    """

    def __init__(self):
        super().__init__()
        self.domain_config = get_domain_config()
        self.routing_config = self.domain_config["routing_config"]
        self.performance_targets = self.domain_config["performance_targets"]

        # Load agricultural-specific worker data
        self._load_variety_certifications()
        self._load_robot_feedback_data()

    async def find_best_person_for_job(self, job_description: Dict) -> Dict:
        """
        Find the best agricultural specialist for an orchard annotation task

        Args:
            job_description: Contains image metadata, task requirements, complexity factors

        Returns:
            Dictionary with selected worker and routing rationale
        """
        try:
            # Parse orchard scene from job description
            orchard_scene = self._parse_orchard_scene(job_description)

            # Analyze job requirements
            job_requirements = await self._analyze_orchard_job_requirements(orchard_scene)

            # Get available agricultural workers
            available_workers = await self._get_available_agricultural_workers()

            # Score workers for this specific orchard task
            worker_scores = self._score_workers_for_orchard_task(
                orchard_scene, job_requirements, available_workers
            )

            # Apply seasonal and urgency routing
            final_scores = self._apply_seasonal_routing_adjustments(worker_scores, orchard_scene)

            # Select best worker
            best_worker = self._select_best_agricultural_worker(final_scores, orchard_scene)

            # Generate routing rationale
            routing_rationale = self._generate_agricultural_routing_rationale(
                best_worker, orchard_scene, job_requirements
            )

            return {
                "selected_worker": best_worker,
                "routing_rationale": routing_rationale,
                "confidence": best_worker.get("confidence", 0.8),
                "expected_processing_time_minutes": self._estimate_processing_time(orchard_scene),
                "seasonal_context": {
                    "current_season": get_current_season(),
                    "is_peak_harvest": is_peak_harvest_season(),
                    "variety_active": orchard_scene.apple_variety in get_active_varieties()
                }
            }

        except Exception as e:
            return await self._handle_routing_error(e, job_description)

    def _parse_orchard_scene(self, job_description: Dict) -> OrchardScene:
        """Parse job description into structured orchard scene"""
        metadata = job_description.get("metadata", {})
        image_analysis = job_description.get("image_analysis", {})

        return OrchardScene(
            image_id=job_description.get("image_id", "unknown"),
            apple_variety=metadata.get("apple_variety", "unknown"),
            environmental_condition=metadata.get("environmental_condition", "overcast"),
            estimated_apple_count=image_analysis.get("estimated_apple_count", 5),
            occlusion_level=image_analysis.get("occlusion_level", 0.3),
            cluster_density=image_analysis.get("cluster_density", 2),
            lighting_quality=image_analysis.get("lighting_quality", "good"),
            days_post_bloom=metadata.get("days_post_bloom"),
            robot_feedback_history=metadata.get("robot_feedback_history"),
            priority_level=job_description.get("priority", "normal")
        )

    async def _analyze_orchard_job_requirements(self, scene: OrchardScene) -> JobRequirements:
        """Analyze what skills and expertise this orchard task requires"""

        # Base complexity score
        complexity_score = self._calculate_scene_complexity(scene)

        # Required skills based on scene characteristics
        required_skills = []

        # Variety expertise requirement
        if scene.apple_variety in APPLE_VARIETIES:
            variety_thresholds = get_variety_specific_thresholds(scene.apple_variety)
            if variety_thresholds["model_maturity"] == "developing":
                required_skills.append(f"variety_expert_{scene.apple_variety}")
                complexity_score += 2.0

        # Ripeness assessment requirement
        if scene.days_post_bloom:
            required_skills.append("ripeness_temporal_analysis")
        required_skills.append("ripeness_visual_classification")

        # Environmental challenge handling
        if scene.environmental_condition in ["direct_sun", "shade", "wet"]:
            required_skills.append(f"environmental_{scene.environmental_condition}")
            complexity_score += 1.0

        # Grasp planning complexity
        if scene.cluster_density > 3:
            required_skills.append("cluster_grasp_sequencing")
            complexity_score += 1.5

        if scene.occlusion_level > 0.5:
            required_skills.append("occlusion_handling")
            complexity_score += 1.0

        # Robot feedback incorporation
        if scene.robot_feedback_history and scene.robot_feedback_history.get("failures", 0) > 2:
            required_skills.append("robot_failure_analysis")
            complexity_score += 2.0

        # Quality requirements based on season
        current_season = get_current_season()
        if current_season == "peak_season":
            # Speed priority during peak harvest
            min_accuracy = 0.90
            max_time_minutes = 45
        elif current_season == "off_season":
            # Accuracy priority during off season
            min_accuracy = 0.95
            max_time_minutes = 90
        else:
            min_accuracy = 0.93
            max_time_minutes = 60

        return JobRequirements(
            skills_required=required_skills,
            min_accuracy_score=min_accuracy,
            max_processing_time_minutes=max_time_minutes,
            domain_complexity_score=complexity_score,
            priority_level=scene.priority_level,
            special_requirements={
                "variety_certification": scene.apple_variety,
                "environmental_experience": scene.environmental_condition,
                "robot_feedback_integration": bool(scene.robot_feedback_history)
            }
        )

    def _calculate_scene_complexity(self, scene: OrchardScene) -> float:
        """Calculate complexity score for orchard scene"""
        complexity = 1.0  # Base complexity

        # Apple count complexity
        if scene.estimated_apple_count > 15:
            complexity += 2.0
        elif scene.estimated_apple_count > 8:
            complexity += 1.0

        # Occlusion complexity
        complexity += scene.occlusion_level * 2.0

        # Cluster complexity
        if scene.cluster_density > 5:
            complexity += 2.5
        elif scene.cluster_density > 3:
            complexity += 1.5

        # Lighting complexity
        lighting_complexity = {
            "good": 0.0,
            "challenging": 1.0,
            "poor": 2.0
        }
        complexity += lighting_complexity.get(scene.lighting_quality, 1.0)

        # Environmental complexity
        env_complexity = {
            "overcast": 0.0,
            "direct_sun": 1.5,
            "shade": 1.0,
            "wet": 2.0,
            "windy": 1.2
        }
        complexity += env_complexity.get(scene.environmental_condition, 0.5)

        # New variety penalty
        variety_thresholds = get_variety_specific_thresholds(scene.apple_variety)
        if variety_thresholds["model_maturity"] == "developing":
            complexity += 2.0
        elif variety_thresholds["model_maturity"] == "medium":
            complexity += 1.0

        return complexity

    async def _get_available_agricultural_workers(self) -> List[Dict]:
        """Get workers with agricultural specializations"""
        # This would integrate with the worker registry
        # For now, return mock agricultural specialists

        return [
            {
                "worker_id": "agri_001",
                "name": "Apple Variety Expert",
                "specialization": "variety_expert",
                "certified_varieties": ["honeycrisp", "gala", "granny_smith"],
                "variety_accuracy": {"honeycrisp": 0.96, "gala": 0.94, "granny_smith": 0.95},
                "robot_success_rate": 0.91,
                "current_load": 0.7,
                "availability": "available"
            },
            {
                "worker_id": "agri_002",
                "name": "Ripeness Specialist",
                "specialization": "ripeness_specialist",
                "certified_varieties": APPLE_VARIETIES,  # All varieties
                "ripeness_accuracy": 0.93,
                "temporal_analysis_skill": True,
                "robot_success_rate": 0.88,
                "current_load": 0.5,
                "availability": "available"
            },
            {
                "worker_id": "agri_003",
                "name": "Defect Detection Expert",
                "specialization": "defect_specialist",
                "defect_detection_recall": 0.92,
                "damage_assessment_skill": True,
                "robot_success_rate": 0.86,
                "current_load": 0.8,
                "availability": "busy"
            },
            {
                "worker_id": "agri_004",
                "name": "Robotic Grasp Engineer",
                "specialization": "grasp_engineer",
                "grasp_success_rate": 0.94,
                "collision_detection_skill": True,
                "cluster_sequencing_skill": True,
                "robot_success_rate": 0.96,
                "current_load": 0.3,
                "availability": "available"
            },
            {
                "worker_id": "agri_005",
                "name": "Senior Agricultural Annotator",
                "specialization": "senior_annotator",
                "certified_varieties": APPLE_VARIETIES,
                "all_tasks_capability": True,
                "escalation_handler": True,
                "trainer_role": True,
                "robot_success_rate": 0.93,
                "current_load": 0.9,
                "availability": "limited"
            }
        ]

    def _score_workers_for_orchard_task(self, scene: OrchardScene, requirements: JobRequirements,
                                       workers: List[Dict]) -> Dict[str, float]:
        """Score each worker for this specific orchard annotation task"""
        worker_scores = {}

        for worker in workers:
            score = 0.0

            # Base availability check
            if worker["availability"] == "unavailable":
                worker_scores[worker["worker_id"]] = 0.0
                continue
            elif worker["availability"] == "busy":
                score += 0.3
            elif worker["availability"] == "limited":
                score += 0.6
            else:  # available
                score += 1.0

            # Variety expertise scoring
            variety_score = self._score_variety_expertise(worker, scene.apple_variety)
            score += variety_score * 0.30  # 30% weight on variety expertise

            # Task specialization scoring
            specialization_score = self._score_task_specialization(worker, requirements)
            score += specialization_score * 0.25  # 25% weight on specialization

            # Robot feedback performance scoring
            robot_score = self._score_robot_performance(worker, scene)
            score += robot_score * 0.25  # 25% weight on robot success

            # Experience with environmental conditions
            env_score = self._score_environmental_experience(worker, scene.environmental_condition)
            score += env_score * 0.10  # 10% weight on environmental experience

            # Workload balancing
            load_score = 1.0 - worker.get("current_load", 0.5)
            score += load_score * 0.10  # 10% weight on current workload

            worker_scores[worker["worker_id"]] = score

        return worker_scores

    def _score_variety_expertise(self, worker: Dict, variety: str) -> float:
        """Score worker's expertise with specific apple variety"""
        if variety == "unknown":
            return 0.5

        # Check if worker is certified for this variety
        certified_varieties = worker.get("certified_varieties", [])
        if variety in certified_varieties:
            # Use specific accuracy for this variety if available
            variety_accuracy = worker.get("variety_accuracy", {})
            if variety in variety_accuracy:
                return variety_accuracy[variety]
            else:
                return 0.90  # Default high score for certified variety

        # Check if worker is a general specialist
        if worker.get("specialization") == "senior_annotator":
            return 0.85  # Senior annotators can handle any variety
        elif worker.get("specialization") == "ripeness_specialist":
            return 0.80  # Ripeness specialists work across varieties

        # No specific certification for this variety
        return 0.40

    def _score_task_specialization(self, worker: Dict, requirements: JobRequirements) -> float:
        """Score worker's specialization match for task requirements"""
        worker_spec = worker.get("specialization", "general")
        required_skills = requirements.skills_required

        score = 0.5  # Base score

        # Check specific skill matches
        if f"variety_expert_{requirements.special_requirements.get('variety_certification')}" in required_skills:
            if worker_spec == "variety_expert":
                score += 0.4

        if "ripeness_temporal_analysis" in required_skills or "ripeness_visual_classification" in required_skills:
            if worker_spec == "ripeness_specialist":
                score += 0.3
            elif worker.get("ripeness_accuracy", 0) > 0.90:
                score += 0.2

        if "cluster_grasp_sequencing" in required_skills:
            if worker_spec == "grasp_engineer":
                score += 0.4
            elif worker.get("cluster_sequencing_skill", False):
                score += 0.2

        if "robot_failure_analysis" in required_skills:
            if worker.get("robot_success_rate", 0) > 0.90:
                score += 0.3

        # Senior annotators can handle complex cases
        if requirements.domain_complexity_score > 8.0 and worker_spec == "senior_annotator":
            score += 0.4

        return min(1.0, score)

    def _score_robot_performance(self, worker: Dict, scene: OrchardScene) -> float:
        """Score worker based on robot field performance"""
        robot_success_rate = worker.get("robot_success_rate", 0.85)

        # Base score from success rate
        score = robot_success_rate

        # Bonus for high-performing workers
        if robot_success_rate > 0.92:
            score += 0.1

        # Penalty if scene has robot failure history
        if scene.robot_feedback_history:
            failure_count = scene.robot_feedback_history.get("failures", 0)
            if failure_count > 2:
                # Prefer workers with higher robot success for difficult cases
                score = score * 1.2 if robot_success_rate > 0.90 else score * 0.8

        return min(1.0, score)

    def _score_environmental_experience(self, worker: Dict, condition: str) -> float:
        """Score worker's experience with environmental conditions"""
        # Mock scoring - in production this would check historical performance
        env_experience = worker.get("environmental_experience", {})

        if condition in env_experience:
            return env_experience[condition]

        # Default scoring based on condition difficulty
        if condition == "overcast":
            return 0.9  # Easy condition, most workers handle well
        elif condition in ["direct_sun", "wet"]:
            return 0.6  # Challenging conditions
        else:
            return 0.7  # Moderate conditions

    def _apply_seasonal_routing_adjustments(self, worker_scores: Dict[str, float],
                                          scene: OrchardScene) -> Dict[str, float]:
        """Apply seasonal adjustments to worker scores"""
        current_season = get_current_season()
        adjusted_scores = worker_scores.copy()

        if current_season == "peak_season":
            # Peak harvest - prioritize speed and availability
            for worker_id, score in worker_scores.items():
                worker = self._get_worker_by_id(worker_id)

                # Bonus for fast workers
                if worker and worker.get("avg_time_per_image", 60) < 45:
                    adjusted_scores[worker_id] *= 1.15

                # Penalty for slow workers during peak season
                elif worker and worker.get("avg_time_per_image", 60) > 75:
                    adjusted_scores[worker_id] *= 0.85

        elif current_season == "off_season":
            # Off season - prioritize accuracy and training
            for worker_id, score in worker_scores.items():
                worker = self._get_worker_by_id(worker_id)

                # Bonus for high accuracy workers
                if worker and worker.get("overall_accuracy", 0.9) > 0.95:
                    adjusted_scores[worker_id] *= 1.10

                # Bonus for trainer role (development focus)
                if worker and worker.get("trainer_role", False):
                    adjusted_scores[worker_id] *= 1.05

        # Active variety prioritization
        if scene.apple_variety in get_active_varieties():
            # Current harvest variety - prioritize experienced workers
            for worker_id, score in worker_scores.items():
                worker = self._get_worker_by_id(worker_id)
                if worker and scene.apple_variety in worker.get("certified_varieties", []):
                    adjusted_scores[worker_id] *= 1.20

        return adjusted_scores

    def _select_best_agricultural_worker(self, scores: Dict[str, float],
                                       scene: OrchardScene) -> Dict:
        """Select the best worker from scored candidates"""
        if not scores:
            return self._get_fallback_worker()

        # Sort workers by score
        sorted_workers = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        best_worker_id, best_score = sorted_workers[0]

        # Get full worker information
        best_worker = self._get_worker_by_id(best_worker_id)

        if best_worker:
            best_worker["confidence"] = min(0.95, best_score)
            best_worker["selection_score"] = best_score
            return best_worker

        return self._get_fallback_worker()

    def _generate_agricultural_routing_rationale(self, worker: Dict, scene: OrchardScene,
                                               requirements: JobRequirements) -> str:
        """Generate explanation for why this worker was selected"""
        rationale_parts = []

        # Worker specialization
        specialization = worker.get("specialization", "general")
        rationale_parts.append(f"Selected {specialization}")

        # Variety expertise
        if scene.apple_variety in worker.get("certified_varieties", []):
            variety_accuracy = worker.get("variety_accuracy", {}).get(scene.apple_variety)
            if variety_accuracy:
                rationale_parts.append(f"certified for {scene.apple_variety} ({variety_accuracy:.1%} accuracy)")
            else:
                rationale_parts.append(f"certified for {scene.apple_variety}")

        # Robot performance
        robot_success = worker.get("robot_success_rate", 0)
        if robot_success > 0.90:
            rationale_parts.append(f"excellent robot success rate ({robot_success:.1%})")

        # Seasonal context
        current_season = get_current_season()
        if current_season == "peak_season":
            rationale_parts.append("prioritized for peak harvest speed")
        elif current_season == "off_season":
            rationale_parts.append("prioritized for off-season accuracy")

        # Complexity handling
        if requirements.domain_complexity_score > 8.0:
            rationale_parts.append("selected for complex scene handling")

        return "; ".join(rationale_parts)

    def _estimate_processing_time(self, scene: OrchardScene) -> int:
        """Estimate processing time for this orchard scene"""
        base_time = 30  # Base 30 minutes for simple scene

        # Add time based on complexity factors
        base_time += scene.estimated_apple_count * 2  # 2 min per apple
        base_time += scene.occlusion_level * 20       # Up to 20 min for occlusion
        base_time += scene.cluster_density * 5        # 5 min per clustered apple

        # Environmental adjustments
        if scene.environmental_condition in ["direct_sun", "wet"]:
            base_time *= 1.3
        elif scene.environmental_condition == "shade":
            base_time *= 1.1

        # Seasonal adjustments
        if is_peak_harvest_season():
            base_time *= 0.8  # Target faster processing in peak season

        return int(base_time)

    def _get_worker_by_id(self, worker_id: str) -> Optional[Dict]:
        """Get worker details by ID"""
        # This would integrate with worker registry
        # For now, return mock data based on ID
        workers = asyncio.run(self._get_available_agricultural_workers())
        return next((w for w in workers if w["worker_id"] == worker_id), None)

    def _get_fallback_worker(self) -> Dict:
        """Get fallback worker when no good matches found"""
        return {
            "worker_id": "agri_fallback",
            "name": "General Agricultural Annotator",
            "specialization": "general",
            "confidence": 0.6,
            "rationale": "Fallback assignment - no specialized workers available"
        }

    def _load_variety_certifications(self):
        """Load worker certifications for apple varieties"""
        # This would load from database
        # For now, store in memory
        self.variety_certifications = {
            "agri_001": ["honeycrisp", "gala", "granny_smith"],
            "agri_002": APPLE_VARIETIES,  # Ripeness specialist handles all
            "agri_005": APPLE_VARIETIES   # Senior annotator handles all
        }

    def _load_robot_feedback_data(self):
        """Load robot performance feedback data"""
        # This would load from robot feedback database
        # For now, store mock data
        self.robot_feedback = {
            "daily_success_rates": {
                "2024-01-15": 0.91,
                "2024-01-14": 0.88,
                "2024-01-13": 0.93
            },
            "worker_performance": {
                "agri_001": {"grasp_success": 0.91, "damage_rate": 0.02},
                "agri_002": {"grasp_success": 0.88, "damage_rate": 0.03},
                "agri_004": {"grasp_success": 0.94, "damage_rate": 0.01}
            }
        }

    async def _handle_routing_error(self, error: Exception, job_description: Dict) -> Dict:
        """Handle routing errors gracefully"""
        return {
            "selected_worker": self._get_fallback_worker(),
            "routing_rationale": f"Error in routing: {str(error)[:100]}",
            "confidence": 0.3,
            "error": str(error),
            "requires_manual_review": True
        }

def create_agricultural_routing_example():
    """Example of agricultural routing system"""
    router = AgriculturalPersonFinder()

    # Example orchard job
    job_description = {
        "image_id": "orchard_001",
        "metadata": {
            "apple_variety": "honeycrisp",
            "environmental_condition": "direct_sun",
            "days_post_bloom": 120
        },
        "image_analysis": {
            "estimated_apple_count": 12,
            "occlusion_level": 0.6,
            "cluster_density": 4,
            "lighting_quality": "challenging"
        },
        "priority": "urgent"
    }

    async def test_routing():
        result = await router.find_best_person_for_job(job_description)
        print(f"Selected Worker: {result['selected_worker']['name']}")
        print(f"Rationale: {result['routing_rationale']}")
        print(f"Confidence: {result['confidence']:.2f}")
        print(f"Estimated Time: {result['expected_processing_time_minutes']} minutes")
        print(f"Season: {result['seasonal_context']['current_season']}")

    asyncio.run(test_routing())

if __name__ == "__main__":
    create_agricultural_routing_example()