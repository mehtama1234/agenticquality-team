"""
📦 Package Annotation Person Finder
Routes package handling tasks to specialized warehouse annotators
"""

import asyncio
import json
from datetime import datetime, time
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
import numpy as np

# Import base routing system
from backend_moe.src.routing.person_finder import PersonFinder
from backend_moe.src.contracts.skill_assessment import JobRequirements, WorkerCapabilities

# Import domain configuration
from ..config import (
    get_domain_config, get_current_shift, get_package_complexity,
    PackageType, DamageType, FRAGILITY_INDICATORS,
    PERFORMANCE_TARGETS, ROUTING_CONFIG
)

@dataclass
class PackageTask:
    """Represents a package requiring annotation"""
    package_id: str
    image_paths: Dict[str, str]  # Multiple camera angles
    package_type: Optional[PackageType]
    estimated_weight_kg: float
    estimated_dimensions: Dict[str, float]
    conveyor_speed_mps: float
    visible_damage: bool
    fragility_indicators: List[str]
    barcode_visible: bool
    priority_level: str  # "express", "standard", "economy"
    robot_zone: str  # Which robot will handle
    timestamp: datetime
    complexity_score: float

class PackagePersonFinder(PersonFinder):
    """
    Routes package annotation work to warehouse specialists

    Specialization areas:
    - Damage assessment experts
    - Dimension measurement specialists
    - Fragile package handlers
    - Palletizing optimization experts
    - High-speed sorters
    - Barcode/OCR specialists
    """

    def __init__(self):
        super().__init__()
        self.domain_config = get_domain_config()
        self.routing_config = self.domain_config["routing_config"]
        self.performance_targets = self.domain_config["performance_targets"]

        # Track annotator performance
        self._load_annotator_metrics()
        self._load_shift_patterns()

    async def find_best_person_for_job(self, job_description: Dict) -> Dict:
        """
        Find the best annotator for package annotation task

        Args:
            job_description: Package metadata and requirements

        Returns:
            Dictionary with selected worker and routing rationale
        """
        try:
            # Parse package task
            package_task = self._parse_package_task(job_description)

            # Determine urgency based on shift and backlog
            urgency = self._determine_urgency(package_task)

            # Analyze job requirements
            job_requirements = await self._analyze_package_requirements(package_task)

            # Get available warehouse annotators
            available_workers = await self._get_available_warehouse_workers()

            # Score workers for this package
            worker_scores = self._score_workers_for_package(
                package_task, job_requirements, available_workers, urgency
            )

            # Apply shift and throughput adjustments
            final_scores = self._apply_throughput_adjustments(
                worker_scores, package_task, urgency
            )

            # Select best worker
            best_worker = self._select_best_warehouse_worker(final_scores, package_task)

            # Generate routing decision
            routing_decision = self._generate_routing_decision(
                best_worker, package_task, job_requirements, urgency
            )

            return routing_decision

        except Exception as e:
            return await self._handle_routing_error(e, job_description)

    def _parse_package_task(self, job_description: Dict) -> PackageTask:
        """Parse job description into structured package task"""
        metadata = job_description.get("package_metadata", {})
        vision_analysis = job_description.get("vision_analysis", {})

        # Detect fragility indicators
        detected_text = vision_analysis.get("ocr_results", [])
        fragility_found = [
            indicator for indicator in FRAGILITY_INDICATORS
            if any(indicator in text.upper() for text in detected_text)
        ]

        return PackageTask(
            package_id=job_description.get("package_id", "unknown"),
            image_paths=job_description.get("image_paths", {}),
            package_type=PackageType(metadata.get("package_type", "box")) if metadata.get("package_type") else None,
            estimated_weight_kg=metadata.get("weight_kg", 10.0),
            estimated_dimensions=metadata.get("dimensions", {"length": 30, "width": 20, "height": 15}),
            conveyor_speed_mps=metadata.get("conveyor_speed", 2.0),
            visible_damage=vision_analysis.get("damage_detected", False),
            fragility_indicators=fragility_found,
            barcode_visible=vision_analysis.get("barcode_detected", False),
            priority_level=metadata.get("priority", "standard"),
            robot_zone=metadata.get("robot_zone", "zone_1"),
            timestamp=datetime.now(),
            complexity_score=get_package_complexity(metadata)
        )

    def _determine_urgency(self, task: PackageTask) -> str:
        """Determine task urgency based on multiple factors"""
        # Express packages always urgent
        if task.priority_level == "express":
            return "urgent"

        # Peak hours increase urgency
        current_shift = get_current_shift()
        if current_shift in ["morning", "afternoon"]:
            if datetime.now().hour in [11, 12, 15, 16]:  # Peak hours
                return "high"

        # Damaged packages need quick assessment
        if task.visible_damage:
            return "high"

        # Fragile packages need careful handling
        if task.fragility_indicators:
            return "moderate"

        return "standard"

    async def _analyze_package_requirements(self, task: PackageTask) -> JobRequirements:
        """Analyze what skills this package annotation requires"""
        required_skills = []

        # Damage assessment needed
        if task.visible_damage:
            required_skills.append("damage_assessment")
            required_skills.append("repackaging_decision")

        # Dimension precision for large/irregular
        if task.complexity_score > 5 or not task.package_type:
            required_skills.append("precise_measurement")
            required_skills.append("irregular_shape_handling")

        # Fragile handling expertise
        if task.fragility_indicators:
            required_skills.append("fragile_handling")
            required_skills.append("special_care_protocols")

        # Barcode/label reading
        if not task.barcode_visible:
            required_skills.append("damaged_label_reading")
            required_skills.append("manual_entry_accuracy")

        # Heavy package handling
        if task.estimated_weight_kg > 20:
            required_skills.append("heavy_package_grasp")
            required_skills.append("multi_point_lifting")

        # Palletizing for large packages
        if task.estimated_dimensions["length"] > 60:
            required_skills.append("palletizing_optimization")
            required_skills.append("stability_assessment")

        # Set accuracy requirements based on package value/urgency
        if task.priority_level == "express" or task.fragility_indicators:
            min_accuracy = 0.98
            max_time_seconds = 15  # Fast but careful
        elif task.visible_damage:
            min_accuracy = 0.95
            max_time_seconds = 30  # More time for assessment
        else:
            min_accuracy = 0.93
            max_time_seconds = 10  # Standard speed

        return JobRequirements(
            skills_required=required_skills,
            min_accuracy_score=min_accuracy,
            max_processing_time_seconds=max_time_seconds,
            domain_complexity_score=task.complexity_score,
            priority_level=task.priority_level,
            special_requirements={
                "shift": get_current_shift(),
                "robot_zone": task.robot_zone,
                "fragile": len(task.fragility_indicators) > 0,
                "damaged": task.visible_damage,
                "heavy": task.estimated_weight_kg > 20
            }
        )

    async def _get_available_warehouse_workers(self) -> List[Dict]:
        """Get available warehouse annotation specialists"""
        # This would integrate with worker registry
        # For now, return mock warehouse specialists

        return [
            {
                "worker_id": "warehouse_001",
                "name": "Damage Assessment Expert",
                "specialization": "damage_expert",
                "performance_metrics": {
                    "damage_detection_accuracy": 0.96,
                    "damage_severity_accuracy": 0.93,
                    "repackaging_decisions": 0.91
                },
                "speed_metrics": {
                    "packages_per_hour": 120,
                    "average_time_seconds": 30
                },
                "shift_preference": "morning",
                "current_load": 0.7,
                "availability": "available"
            },
            {
                "worker_id": "warehouse_002",
                "name": "Dimension Specialist",
                "specialization": "dimension_specialist",
                "performance_metrics": {
                    "measurement_accuracy_cm": 0.8,
                    "weight_estimation_accuracy": 0.92,
                    "volume_calculation_accuracy": 0.95
                },
                "speed_metrics": {
                    "packages_per_hour": 150,
                    "average_time_seconds": 24
                },
                "shift_preference": "any",
                "current_load": 0.5,
                "availability": "available"
            },
            {
                "worker_id": "warehouse_003",
                "name": "Fragile Package Handler",
                "specialization": "fragile_handler",
                "performance_metrics": {
                    "fragile_identification": 0.98,
                    "breakage_rate": 0.002,  # 0.2% breakage
                    "special_handling_compliance": 0.97
                },
                "speed_metrics": {
                    "packages_per_hour": 80,  # Slower but careful
                    "average_time_seconds": 45
                },
                "experience_years": 5,
                "current_load": 0.6,
                "availability": "available"
            },
            {
                "worker_id": "warehouse_004",
                "name": "Palletizing Expert",
                "specialization": "palletizing_expert",
                "performance_metrics": {
                    "stack_stability_score": 0.96,
                    "volume_utilization": 0.88,
                    "weight_distribution_score": 0.92
                },
                "tetris_skill_rating": 9.5,  # Spatial reasoning
                "speed_metrics": {
                    "packages_per_hour": 100,
                    "average_time_seconds": 36
                },
                "current_load": 0.4,
                "availability": "available"
            },
            {
                "worker_id": "warehouse_005",
                "name": "High-Speed Sorter",
                "specialization": "high_speed_sorter",
                "performance_metrics": {
                    "sort_accuracy": 0.995,
                    "speed_consistency": 0.93,
                    "error_rate": 0.005
                },
                "speed_metrics": {
                    "packages_per_hour": 200,  # Very fast
                    "average_time_seconds": 18
                },
                "shift_preference": "afternoon",  # Peak hours
                "current_load": 0.8,
                "availability": "busy"
            },
            {
                "worker_id": "warehouse_006",
                "name": "Barcode/OCR Specialist",
                "specialization": "barcode_ocr_specialist",
                "performance_metrics": {
                    "barcode_read_success": 0.98,
                    "ocr_accuracy": 0.95,
                    "damaged_label_recovery": 0.88
                },
                "handles_difficult_labels": True,
                "speed_metrics": {
                    "packages_per_hour": 140,
                    "average_time_seconds": 26
                },
                "current_load": 0.5,
                "availability": "available"
            }
        ]

    def _score_workers_for_package(self, task: PackageTask,
                                  requirements: JobRequirements,
                                  workers: List[Dict],
                                  urgency: str) -> Dict[str, float]:
        """Score each worker for package annotation task"""
        worker_scores = {}

        for worker in workers:
            score = 0.0

            # Availability check
            if worker["availability"] == "unavailable":
                worker_scores[worker["worker_id"]] = 0.0
                continue
            elif worker["availability"] == "busy":
                score += 0.2 if urgency == "urgent" else 0.4
            else:  # available
                score += 1.0

            # Specialization match (35% weight)
            spec_score = self._score_specialization_match(worker, task, requirements)
            score += spec_score * 0.35

            # Speed vs accuracy tradeoff (25% weight)
            speed_score = self._score_speed_accuracy(worker, requirements, urgency)
            score += speed_score * 0.25

            # Performance history (20% weight)
            perf_score = self._score_performance_history(worker, task)
            score += perf_score * 0.20

            # Shift compatibility (10% weight)
            shift_score = self._score_shift_compatibility(worker)
            score += shift_score * 0.10

            # Current workload (10% weight)
            load_score = 1.0 - worker.get("current_load", 0.5)
            score += load_score * 0.10

            worker_scores[worker["worker_id"]] = score

        return worker_scores

    def _score_specialization_match(self, worker: Dict, task: PackageTask,
                                   requirements: JobRequirements) -> float:
        """Score how well worker specialization matches task"""
        specialization = worker.get("specialization", "general")
        score = 0.5  # Base score

        # Damage expert for damaged packages
        if task.visible_damage and specialization == "damage_expert":
            score += 0.4
            if worker["performance_metrics"].get("damage_detection_accuracy", 0) > 0.95:
                score += 0.1

        # Dimension specialist for complex shapes
        if task.complexity_score > 5 and specialization == "dimension_specialist":
            score += 0.3
            if worker["performance_metrics"].get("measurement_accuracy_cm", 1.0) < 1.0:
                score += 0.2

        # Fragile handler for fragile packages
        if task.fragility_indicators and specialization == "fragile_handler":
            score += 0.4
            if worker["performance_metrics"].get("breakage_rate", 1.0) < 0.005:
                score += 0.1

        # Palletizing expert for large packages
        if task.estimated_dimensions["length"] > 60 and specialization == "palletizing_expert":
            score += 0.3
            if worker.get("tetris_skill_rating", 0) > 8:
                score += 0.2

        # High-speed sorter for standard packages with urgency
        if task.complexity_score < 3 and specialization == "high_speed_sorter":
            if task.priority_level in ["express", "urgent"]:
                score += 0.4

        # OCR specialist for label issues
        if not task.barcode_visible and specialization == "barcode_ocr_specialist":
            score += 0.4
            if worker.get("handles_difficult_labels", False):
                score += 0.1

        return min(1.0, score)

    def _score_speed_accuracy(self, worker: Dict, requirements: JobRequirements,
                             urgency: str) -> float:
        """Score based on speed-accuracy tradeoff"""
        speed_metrics = worker.get("speed_metrics", {})
        packages_per_hour = speed_metrics.get("packages_per_hour", 100)
        avg_time = speed_metrics.get("average_time_seconds", 30)

        # Check if meets time requirement
        if avg_time <= requirements.max_processing_time_seconds:
            time_score = 1.0
        else:
            time_score = requirements.max_processing_time_seconds / avg_time

        # Adjust for urgency
        if urgency == "urgent":
            # Prioritize speed
            if packages_per_hour > 150:
                speed_bonus = 0.2
            else:
                speed_bonus = 0.0
        else:
            # Balance speed and accuracy
            speed_bonus = 0.0

        return min(1.0, time_score + speed_bonus)

    def _score_performance_history(self, worker: Dict, task: PackageTask) -> float:
        """Score based on historical performance"""
        perf_metrics = worker.get("performance_metrics", {})

        # Base score from general accuracy
        if task.visible_damage:
            base_score = perf_metrics.get("damage_detection_accuracy", 0.9)
        elif task.fragility_indicators:
            base_score = 1.0 - perf_metrics.get("breakage_rate", 0.01)
        else:
            base_score = perf_metrics.get("sort_accuracy", 0.95)

        return base_score

    def _score_shift_compatibility(self, worker: Dict) -> float:
        """Score based on shift preferences"""
        current_shift = get_current_shift()
        worker_pref = worker.get("shift_preference", "any")

        if worker_pref == "any":
            return 1.0
        elif worker_pref == current_shift:
            return 1.0
        else:
            return 0.7  # Can work but not preferred

    def _apply_throughput_adjustments(self, worker_scores: Dict[str, float],
                                     task: PackageTask, urgency: str) -> Dict[str, float]:
        """Apply adjustments based on throughput requirements"""
        adjusted_scores = worker_scores.copy()

        # Get current throughput metrics
        current_hour = datetime.now().hour
        is_peak = current_hour in [11, 12, 15, 16, 17]

        if is_peak or urgency == "urgent":
            # Boost fast workers during peak
            for worker_id, score in worker_scores.items():
                worker = self._get_worker_by_id(worker_id)
                if worker:
                    pph = worker.get("speed_metrics", {}).get("packages_per_hour", 100)
                    if pph > 150:
                        adjusted_scores[worker_id] *= 1.2
                    elif pph < 80:
                        adjusted_scores[worker_id] *= 0.8

        # Boost specialists for their specialty regardless of speed
        if task.visible_damage:
            damage_experts = [w for w in worker_scores.keys() if "001" in w]
            for expert_id in damage_experts:
                adjusted_scores[expert_id] *= 1.15

        return adjusted_scores

    def _select_best_warehouse_worker(self, scores: Dict[str, float],
                                     task: PackageTask) -> Dict:
        """Select best worker from scored candidates"""
        if not scores:
            return self._get_fallback_worker()

        # Sort by score
        sorted_workers = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        best_worker_id, best_score = sorted_workers[0]

        # Get full worker details
        best_worker = self._get_worker_by_id(best_worker_id)

        if best_worker:
            best_worker["confidence"] = min(0.95, best_score)
            best_worker["selection_score"] = best_score
            return best_worker

        return self._get_fallback_worker()

    def _generate_routing_decision(self, worker: Dict, task: PackageTask,
                                  requirements: JobRequirements,
                                  urgency: str) -> Dict:
        """Generate complete routing decision"""
        decision = {
            "selected_worker": worker,
            "confidence": worker.get("confidence", 0.8),
            "expected_processing_time_seconds": self._estimate_processing_time(task, worker),
            "annotation_focus": self._determine_annotation_focus(task),
            "routing_rationale": self._generate_rationale(worker, task, urgency),
            "urgency_level": urgency
        }

        # Add AI assistance for standard packages
        if task.complexity_score < 3 and not task.visible_damage:
            decision["ai_agent"] = {
                "agent_id": "warehouse_ai_v1",
                "role": "dimension_extraction",
                "confidence_threshold": 0.95
            }

        # Add peer review for damaged/fragile
        if task.visible_damage or len(task.fragility_indicators) > 2:
            decision["peer_review_required"] = True
            decision["review_focus"] = "damage_assessment" if task.visible_damage else "fragility_compliance"

        # Robot assignment
        decision["assigned_robot"] = self._assign_robot(task, worker)

        return decision

    def _determine_annotation_focus(self, task: PackageTask) -> List[str]:
        """Determine what aspects need annotation focus"""
        focus_areas = ["package_detection", "dimension_measurement"]

        if task.visible_damage:
            focus_areas.append("damage_assessment")
            focus_areas.append("repackaging_decision")

        if task.fragility_indicators:
            focus_areas.append("fragility_markers")
            focus_areas.append("orientation_requirements")

        if task.estimated_weight_kg > 20:
            focus_areas.append("multi_point_grasp")
            focus_areas.append("center_of_mass")

        if not task.barcode_visible:
            focus_areas.append("label_enhancement")
            focus_areas.append("manual_id_entry")

        if task.estimated_dimensions["length"] > 60:
            focus_areas.append("palletizing_position")
            focus_areas.append("stack_stability")

        return focus_areas

    def _generate_rationale(self, worker: Dict, task: PackageTask,
                           urgency: str) -> str:
        """Generate routing rationale"""
        rationale_parts = []

        # Worker specialization
        specialization = worker.get("specialization", "general")
        rationale_parts.append(f"Selected {specialization}")

        # Task-specific reasons
        if task.visible_damage:
            damage_acc = worker.get("performance_metrics", {}).get("damage_detection_accuracy", 0)
            rationale_parts.append(f"damage expertise ({damage_acc:.1%} accuracy)")

        if task.fragility_indicators:
            breakage = worker.get("performance_metrics", {}).get("breakage_rate", 0.01)
            rationale_parts.append(f"fragile handling ({breakage:.1%} breakage rate)")

        # Urgency handling
        if urgency == "urgent":
            pph = worker.get("speed_metrics", {}).get("packages_per_hour", 100)
            rationale_parts.append(f"high speed ({pph} packages/hour)")

        # Shift optimization
        if worker.get("shift_preference") == get_current_shift():
            rationale_parts.append("optimal shift match")

        return "; ".join(rationale_parts)

    def _estimate_processing_time(self, task: PackageTask, worker: Dict) -> float:
        """Estimate processing time for this package"""
        # Base time from worker average
        base_time = worker.get("speed_metrics", {}).get("average_time_seconds", 30)

        # Adjust for complexity
        complexity_factor = 1.0 + (task.complexity_score * 0.1)

        # Adjust for special requirements
        if task.visible_damage:
            complexity_factor *= 1.5
        if task.fragility_indicators:
            complexity_factor *= 1.2
        if not task.barcode_visible:
            complexity_factor *= 1.3

        return base_time * complexity_factor

    def _assign_robot(self, task: PackageTask, worker: Dict) -> str:
        """Assign appropriate robot for package handling"""
        # Heavy packages need strong robot
        if task.estimated_weight_kg > 25:
            return f"heavy_lifter_{task.robot_zone}"

        # Fragile packages need gentle robot
        elif task.fragility_indicators:
            return f"precision_handler_{task.robot_zone}"

        # Fast sorting for standard packages
        elif task.complexity_score < 3:
            return f"speed_sorter_{task.robot_zone}"

        # Default
        else:
            return f"standard_picker_{task.robot_zone}"

    def _get_worker_by_id(self, worker_id: str) -> Optional[Dict]:
        """Get worker details by ID"""
        workers = asyncio.run(self._get_available_warehouse_workers())
        return next((w for w in workers if w["worker_id"] == worker_id), None)

    def _get_fallback_worker(self) -> Dict:
        """Get fallback worker when no good matches"""
        return {
            "worker_id": "warehouse_fallback",
            "name": "General Warehouse Annotator",
            "specialization": "general",
            "confidence": 0.6,
            "rationale": "Fallback assignment - no specialists available"
        }

    def _load_annotator_metrics(self):
        """Load historical annotator performance"""
        # This would load from database
        self.annotator_metrics = {
            "warehouse_001": {"total_annotated": 5000, "accuracy": 0.96},
            "warehouse_002": {"total_annotated": 6500, "accuracy": 0.94},
            "warehouse_003": {"total_annotated": 3000, "accuracy": 0.98}
        }

    def _load_shift_patterns(self):
        """Load shift patterns and preferences"""
        self.shift_patterns = {
            "morning": {"start": time(6, 0), "end": time(14, 0), "workers": 20},
            "afternoon": {"start": time(14, 0), "end": time(22, 0), "workers": 25},
            "night": {"start": time(22, 0), "end": time(6, 0), "workers": 15}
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

def create_warehouse_routing_example():
    """Example of warehouse routing system"""
    router = PackagePersonFinder()

    # Example package job
    job_description = {
        "package_id": "PKG_2024_001",
        "package_metadata": {
            "package_type": "box",
            "weight_kg": 15,
            "dimensions": {"length": 60, "width": 40, "height": 30},
            "priority": "express",
            "robot_zone": "zone_3",
            "conveyor_speed": 2.0
        },
        "vision_analysis": {
            "damage_detected": True,
            "damage_type": "crushed_corner",
            "barcode_detected": True,
            "ocr_results": ["FRAGILE", "HANDLE WITH CARE", "1234 Main St"]
        },
        "image_paths": {
            "top": "/images/pkg_001_top.jpg",
            "front": "/images/pkg_001_front.jpg",
            "side": "/images/pkg_001_side.jpg"
        }
    }

    async def test_routing():
        result = await router.find_best_person_for_job(job_description)
        print(f"Selected Worker: {result['selected_worker']['name']}")
        print(f"Specialization: {result['selected_worker']['specialization']}")
        print(f"Confidence: {result['confidence']:.2f}")
        print(f"Processing Time: {result['expected_processing_time_seconds']:.1f}s")
        print(f"Focus Areas: {', '.join(result['annotation_focus'])}")
        print(f"Rationale: {result['routing_rationale']}")
        print(f"Assigned Robot: {result['assigned_robot']}")

    asyncio.run(test_routing())

if __name__ == "__main__":
    create_warehouse_routing_example()