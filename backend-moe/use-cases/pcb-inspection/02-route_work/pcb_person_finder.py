"""
🔧 PCB Inspection Person Finder
Routes PCB inspection tasks to specialized annotators based on defect type and complexity
"""

import asyncio
import json
from datetime import datetime
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass

# Import base routing system
from backend_moe.src.routing.person_finder import PersonFinder
from backend_moe.src.contracts.skill_assessment import JobRequirements, WorkerCapabilities

# Import domain configuration
from ..config import (
    get_domain_config, get_current_production_priority,
    get_component_difficulty, requires_3d_inspection,
    CRITICAL_DEFECTS, MAJOR_DEFECTS, COMPONENT_TYPES
)

@dataclass
class PCBInspectionTask:
    """Represents a PCB requiring inspection"""
    board_id: str
    board_type: str
    component_count: int
    component_types: List[str]
    has_bga: bool
    has_qfn: bool
    fine_pitch_components: int
    image_quality: Dict
    ai_anomaly_count: int
    design_age_days: int
    historical_defect_rate: float
    production_priority: str
    multi_view_aligned: bool
    estimated_complexity: float

class PCBPersonFinder(PersonFinder):
    """
    Routes PCB inspection work to electronics manufacturing specialists

    Specialization areas:
    - Component placement experts (missing, misalignment, polarity)
    - Solder inspection specialists (bridges, cold joints, volume)
    - Surface defect analysts (scratches, contamination, cracks)
    - Robot integration engineers (rework planning)
    - Senior inspectors (critical defects, escalations)
    """

    def __init__(self):
        super().__init__()
        self.domain_config = get_domain_config()
        self.routing_config = self.domain_config["routing_config"]
        self.performance_targets = self.domain_config["performance_targets"]

        # Load specialist data
        self._load_specialist_certifications()
        self._load_robot_feedback_history()

    async def find_best_person_for_job(self, job_description: Dict) -> Dict:
        """
        Find the best PCB inspection specialist for the task

        Args:
            job_description: Contains board metadata, complexity, priority

        Returns:
            Dictionary with selected worker and routing rationale
        """
        try:
            # Parse PCB inspection task
            pcb_task = self._parse_pcb_task(job_description)

            # Check for critical defect suspicion
            critical_flag = self._check_critical_defect_indicators(pcb_task)

            # Analyze job requirements
            job_requirements = await self._analyze_pcb_job_requirements(pcb_task, critical_flag)

            # Get available specialists
            available_workers = await self._get_available_pcb_specialists()

            # Score workers for this PCB
            worker_scores = self._score_workers_for_pcb(
                pcb_task, job_requirements, available_workers
            )

            # Apply production priority adjustments
            final_scores = self._apply_production_priority(worker_scores, pcb_task)

            # Select best worker
            best_worker = self._select_best_pcb_specialist(final_scores, pcb_task)

            # Generate routing decision
            routing_decision = self._generate_routing_decision(
                best_worker, pcb_task, job_requirements, critical_flag
            )

            return routing_decision

        except Exception as e:
            return await self._handle_routing_error(e, job_description)

    def _parse_pcb_task(self, job_description: Dict) -> PCBInspectionTask:
        """Parse job description into structured PCB task"""
        metadata = job_description.get("pcb_metadata", {})
        image_analysis = job_description.get("image_analysis", {})

        return PCBInspectionTask(
            board_id=job_description.get("board_id", "unknown"),
            board_type=metadata.get("board_type", "standard"),
            component_count=metadata.get("component_count", 100),
            component_types=metadata.get("component_types", []),
            has_bga="BGA" in metadata.get("component_types", []),
            has_qfn="QFN" in metadata.get("component_types", []),
            fine_pitch_components=len([p for p in metadata.get("pin_pitches", []) if p < 0.5]),
            image_quality=image_analysis.get("quality_metrics", {}),
            ai_anomaly_count=len(image_analysis.get("detected_anomalies", [])),
            design_age_days=metadata.get("design_age_days", 30),
            historical_defect_rate=metadata.get("historical_defect_rate", 0.05),
            production_priority=job_description.get("priority", "standard"),
            multi_view_aligned=image_analysis.get("views_aligned", True),
            estimated_complexity=self._calculate_complexity(metadata, image_analysis)
        )

    def _check_critical_defect_indicators(self, task: PCBInspectionTask) -> bool:
        """Check if task has indicators of critical defects"""
        critical_indicators = []

        # AI detected potential critical issues
        if task.ai_anomaly_count > 5:
            critical_indicators.append("high_anomaly_count")

        # High historical defect rate
        if task.historical_defect_rate > 0.10:
            critical_indicators.append("high_defect_history")

        # Complex components with high failure risk
        if task.has_bga or (task.has_qfn and task.component_count > 150):
            critical_indicators.append("complex_components")

        # New design with unknown failure modes
        if task.design_age_days < 7:
            critical_indicators.append("new_design")

        # Poor image quality may hide critical defects
        if task.image_quality.get("focus_sharpness", 1.0) < 0.8:
            critical_indicators.append("poor_image_quality")

        return len(critical_indicators) >= 2  # Multiple indicators = critical flag

    async def _analyze_pcb_job_requirements(self, task: PCBInspectionTask,
                                           critical_flag: bool) -> JobRequirements:
        """Analyze what skills this PCB inspection requires"""
        required_skills = []

        # Component-specific skills
        if task.has_bga:
            required_skills.append("bga_inspection")
            required_skills.append("3d_measurement")

        if task.has_qfn:
            required_skills.append("qfn_inspection")

        if task.fine_pitch_components > 0:
            required_skills.append("fine_pitch_inspection")

        # Defect type skills based on indicators
        if task.ai_anomaly_count > 0:
            required_skills.append("defect_validation")

        if task.component_count > 200:
            required_skills.append("high_density_inspection")

        # Critical inspection requirements
        if critical_flag:
            required_skills.append("critical_defect_detection")
            required_skills.append("dual_inspection_capability")

        # Set accuracy requirements based on priority
        if task.production_priority == "urgent":
            min_accuracy = 0.97  # Slightly lower for speed
            max_time_seconds = 30
        elif task.production_priority == "quality_critical":
            min_accuracy = 0.995  # Maximum accuracy
            max_time_seconds = 180
        else:
            min_accuracy = 0.98
            max_time_seconds = 60

        return JobRequirements(
            skills_required=required_skills,
            min_accuracy_score=min_accuracy,
            max_processing_time_seconds=max_time_seconds,
            domain_complexity_score=task.estimated_complexity,
            priority_level=task.production_priority,
            special_requirements={
                "critical_inspection": critical_flag,
                "requires_3d": task.has_bga or task.has_qfn,
                "component_expertise": task.component_types[:3]  # Top 3 components
            }
        )

    def _calculate_complexity(self, metadata: Dict, image_analysis: Dict) -> float:
        """Calculate PCB inspection complexity score"""
        complexity = 0.0

        # Component density complexity
        component_count = metadata.get("component_count", 0)
        if component_count > 200:
            complexity += 3.0
        elif component_count > 100:
            complexity += 2.0
        elif component_count > 50:
            complexity += 1.0

        # Component type complexity
        if "BGA" in metadata.get("component_types", []):
            complexity += 3.0
        if "QFN" in metadata.get("component_types", []):
            complexity += 2.0

        # Fine pitch complexity
        fine_pitch = any(p < 0.5 for p in metadata.get("pin_pitches", []))
        if fine_pitch:
            complexity += 2.0

        # Image quality complexity
        quality = image_analysis.get("quality_metrics", {})
        if quality.get("lighting_uniformity", 1.0) < 0.7:
            complexity += 2.0
        if quality.get("focus_sharpness", 1.0) < 0.8:
            complexity += 1.0
        if quality.get("glare_detected", False):
            complexity += 2.0

        # Anomaly complexity
        anomaly_count = len(image_analysis.get("detected_anomalies", []))
        if anomaly_count > 5:
            complexity += 2.0
        elif anomaly_count > 2:
            complexity += 1.0

        # Design novelty
        design_age = metadata.get("design_age_days", 30)
        if design_age < 7:
            complexity += 3.0
        elif design_age < 30:
            complexity += 1.0

        return complexity

    async def _get_available_pcb_specialists(self) -> List[Dict]:
        """Get available PCB inspection specialists"""
        # This would integrate with worker registry
        # For now, return mock specialists

        return [
            {
                "worker_id": "pcb_001",
                "name": "BGA Inspection Expert",
                "specialization": "component_placement",
                "defect_detection_accuracy": {
                    "critical_defects_recall": 0.996,
                    "major_defects_recall": 0.983,
                    "minor_defects_recall": 0.912,
                    "overall_precision": 0.974
                },
                "component_expertise": {
                    "BGA": 0.95,
                    "QFN": 0.88,
                    "SMT_passive": 0.92,
                    "IC": 0.90
                },
                "measurement_precision": {
                    "solder_3d_error_mm": 0.04,
                    "alignment_error_percent": 3.2
                },
                "speed_metrics": {
                    "simple_board_seconds": 45,
                    "complex_board_seconds": 180,
                    "throughput_per_hour": 25
                },
                "false_negative_history": 2,
                "current_load": 0.7,
                "availability": "available"
            },
            {
                "worker_id": "pcb_002",
                "name": "Solder Joint Specialist",
                "specialization": "solder_inspection",
                "defect_detection_accuracy": {
                    "critical_defects_recall": 0.992,
                    "major_defects_recall": 0.985,
                    "solder_defect_expertise": 0.96
                },
                "measurement_precision": {
                    "solder_3d_error_mm": 0.03,
                    "bridge_detection_accuracy": 0.98
                },
                "3d_measurement_capability": True,
                "current_load": 0.5,
                "availability": "available"
            },
            {
                "worker_id": "pcb_003",
                "name": "Surface Defect Analyst",
                "specialization": "surface_defects",
                "defect_detection_accuracy": {
                    "scratch_detection": 0.94,
                    "contamination_detection": 0.91,
                    "crack_detection": 0.96
                },
                "current_load": 0.8,
                "availability": "busy"
            },
            {
                "worker_id": "pcb_004",
                "name": "Robot Integration Engineer",
                "specialization": "robot_integration",
                "robot_knowledge": True,
                "rework_planning_success": 0.92,
                "gripper_approach_accuracy": 0.95,
                "current_load": 0.3,
                "availability": "available"
            },
            {
                "worker_id": "pcb_005",
                "name": "Senior PCB Inspector",
                "specialization": "senior_inspector",
                "defect_detection_accuracy": {
                    "critical_defects_recall": 0.998,
                    "major_defects_recall": 0.990,
                    "overall_precision": 0.985
                },
                "all_defect_capability": True,
                "escalation_handler": True,
                "training_capability": True,
                "current_load": 0.9,
                "availability": "limited"
            }
        ]

    def _score_workers_for_pcb(self, task: PCBInspectionTask,
                               requirements: JobRequirements,
                               workers: List[Dict]) -> Dict[str, float]:
        """Score each worker for PCB inspection task"""
        worker_scores = {}

        for worker in workers:
            score = 0.0

            # Availability scoring
            if worker["availability"] == "unavailable":
                worker_scores[worker["worker_id"]] = 0.0
                continue
            elif worker["availability"] == "busy":
                score += 0.3
            elif worker["availability"] == "limited":
                score += 0.6
            else:  # available
                score += 1.0

            # Component expertise scoring (35% weight)
            component_score = self._score_component_expertise(worker, task)
            score += component_score * 0.35

            # Defect detection accuracy (30% weight)
            accuracy_score = self._score_defect_accuracy(worker, requirements)
            score += accuracy_score * 0.30

            # Measurement precision (20% weight) - for BGA/QFN
            if task.has_bga or task.has_qfn:
                precision_score = self._score_measurement_precision(worker)
                score += precision_score * 0.20
            else:
                score += 0.20  # Full score if not needed

            # Speed scoring (10% weight)
            speed_score = self._score_speed(worker, task)
            score += speed_score * 0.10

            # Workload (5% weight)
            load_score = 1.0 - worker.get("current_load", 0.5)
            score += load_score * 0.05

            worker_scores[worker["worker_id"]] = score

        return worker_scores

    def _score_component_expertise(self, worker: Dict, task: PCBInspectionTask) -> float:
        """Score worker's expertise with PCB components"""
        expertise = worker.get("component_expertise", {})
        score = 0.5  # Base score

        if task.has_bga and "BGA" in expertise:
            score += expertise["BGA"] * 0.3

        if task.has_qfn and "QFN" in expertise:
            score += expertise["QFN"] * 0.2

        # General component expertise
        for component_type in task.component_types[:3]:  # Top 3 components
            if component_type in expertise:
                score += expertise[component_type] * 0.1

        return min(1.0, score)

    def _score_defect_accuracy(self, worker: Dict, requirements: JobRequirements) -> float:
        """Score worker's defect detection accuracy"""
        accuracy = worker.get("defect_detection_accuracy", {})

        # Critical defect recall is most important
        critical_recall = accuracy.get("critical_defects_recall", 0.90)

        if requirements.special_requirements.get("critical_inspection"):
            # Critical inspection - need very high recall
            if critical_recall < 0.995:
                return 0.5  # Not qualified for critical
            return critical_recall

        # Standard scoring
        score = critical_recall * 0.5  # 50% weight on critical
        score += accuracy.get("major_defects_recall", 0.90) * 0.3  # 30% major
        score += accuracy.get("overall_precision", 0.90) * 0.2  # 20% precision

        return score

    def _score_measurement_precision(self, worker: Dict) -> float:
        """Score worker's 3D measurement precision"""
        precision = worker.get("measurement_precision", {})

        if not precision:
            return 0.3  # No measurement capability

        # Check 3D measurement error
        solder_error = precision.get("solder_3d_error_mm", 0.10)

        if solder_error <= 0.04:  # Excellent
            return 1.0
        elif solder_error <= 0.06:  # Good
            return 0.8
        elif solder_error <= 0.08:  # Acceptable
            return 0.6
        else:
            return 0.4

    def _score_speed(self, worker: Dict, task: PCBInspectionTask) -> float:
        """Score worker's speed for task complexity"""
        speed_metrics = worker.get("speed_metrics", {})

        if task.estimated_complexity > 8:
            # Complex board
            time_seconds = speed_metrics.get("complex_board_seconds", 200)
            if time_seconds <= 120:
                return 1.0
            elif time_seconds <= 180:
                return 0.7
            else:
                return 0.4
        else:
            # Simple board
            time_seconds = speed_metrics.get("simple_board_seconds", 60)
            if time_seconds <= 30:
                return 1.0
            elif time_seconds <= 45:
                return 0.7
            else:
                return 0.4

    def _apply_production_priority(self, worker_scores: Dict[str, float],
                                  task: PCBInspectionTask) -> Dict[str, float]:
        """Apply production priority adjustments"""
        adjusted_scores = worker_scores.copy()

        if task.production_priority == "urgent":
            # Urgent - prioritize speed
            for worker_id, score in worker_scores.items():
                worker = self._get_worker_by_id(worker_id)
                if worker:
                    speed = worker.get("speed_metrics", {}).get("throughput_per_hour", 20)
                    if speed > 30:  # Fast worker
                        adjusted_scores[worker_id] *= 1.2
                    elif speed < 15:  # Slow worker
                        adjusted_scores[worker_id] *= 0.8

        elif task.production_priority == "quality_critical":
            # Quality critical - prioritize accuracy
            for worker_id, score in worker_scores.items():
                worker = self._get_worker_by_id(worker_id)
                if worker:
                    accuracy = worker.get("defect_detection_accuracy", {})
                    critical_recall = accuracy.get("critical_defects_recall", 0.90)
                    if critical_recall > 0.995:
                        adjusted_scores[worker_id] *= 1.15

        return adjusted_scores

    def _select_best_pcb_specialist(self, scores: Dict[str, float],
                                   task: PCBInspectionTask) -> Dict:
        """Select best specialist from scored candidates"""
        if not scores:
            return self._get_fallback_worker()

        sorted_workers = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        best_worker_id, best_score = sorted_workers[0]

        best_worker = self._get_worker_by_id(best_worker_id)

        if best_worker:
            best_worker["confidence"] = min(0.95, best_score)
            best_worker["selection_score"] = best_score
            return best_worker

        return self._get_fallback_worker()

    def _generate_routing_decision(self, worker: Dict, task: PCBInspectionTask,
                                  requirements: JobRequirements,
                                  critical_flag: bool) -> Dict:
        """Generate complete routing decision"""
        decision = {
            "selected_worker": worker,
            "confidence": worker.get("confidence", 0.8),
            "expected_processing_time_seconds": self._estimate_processing_time(task),
            "inspection_mode": self._determine_inspection_mode(task, critical_flag),
            "routing_rationale": self._generate_rationale(worker, task, requirements)
        }

        # Add AI agent for hybrid inspection
        if task.production_priority == "urgent" or not critical_flag:
            decision["ai_agent"] = {"agent_id": "pcb_ai_v2", "role": "primary_detection"}
            decision["human_role"] = "validation_only" if task.production_priority == "urgent" else "full_inspection"

        # Add peer review for critical
        if critical_flag:
            decision["peer_reviewer_required"] = True
            decision["stop_production_line"] = True

        return decision

    def _determine_inspection_mode(self, task: PCBInspectionTask, critical_flag: bool) -> str:
        """Determine inspection mode based on task"""
        if critical_flag:
            return "exhaustive_dual_inspection"
        elif task.production_priority == "urgent":
            return "ai_primary_spot_check"
        elif task.production_priority == "quality_critical":
            return "human_comprehensive"
        else:
            return "ai_human_hybrid"

    def _generate_rationale(self, worker: Dict, task: PCBInspectionTask,
                           requirements: JobRequirements) -> str:
        """Generate routing rationale"""
        rationale_parts = []

        # Worker specialization
        specialization = worker.get("specialization", "general")
        rationale_parts.append(f"Selected {specialization}")

        # Component expertise
        if task.has_bga and worker.get("component_expertise", {}).get("BGA", 0) > 0.9:
            rationale_parts.append(f"BGA expertise ({worker['component_expertise']['BGA']:.1%})")

        # Critical defect capability
        if requirements.special_requirements.get("critical_inspection"):
            recall = worker.get("defect_detection_accuracy", {}).get("critical_defects_recall", 0)
            rationale_parts.append(f"critical defect recall {recall:.1%}")

        # Production priority
        if task.production_priority == "urgent":
            rationale_parts.append("prioritized for urgent production")
        elif task.production_priority == "quality_critical":
            rationale_parts.append("selected for quality-critical inspection")

        return "; ".join(rationale_parts)

    def _estimate_processing_time(self, task: PCBInspectionTask) -> int:
        """Estimate processing time in seconds"""
        base_time = 30  # Base 30 seconds

        # Add time for complexity
        base_time += task.estimated_complexity * 5

        # Component count factor
        base_time += (task.component_count // 50) * 10

        # BGA/QFN add significant time
        if task.has_bga:
            base_time += 30
        if task.has_qfn:
            base_time += 20

        # Priority adjustments
        if task.production_priority == "urgent":
            base_time *= 0.7  # Target faster
        elif task.production_priority == "quality_critical":
            base_time *= 1.5  # Allow more time

        return int(base_time)

    def _get_worker_by_id(self, worker_id: str) -> Optional[Dict]:
        """Get worker details by ID"""
        workers = asyncio.run(self._get_available_pcb_specialists())
        return next((w for w in workers if w["worker_id"] == worker_id), None)

    def _get_fallback_worker(self) -> Dict:
        """Get fallback worker when no good matches"""
        return {
            "worker_id": "pcb_fallback",
            "name": "General PCB Inspector",
            "specialization": "general",
            "confidence": 0.6,
            "rationale": "Fallback assignment - no specialists available"
        }

    def _load_specialist_certifications(self):
        """Load specialist certifications"""
        self.specialist_certifications = {
            "pcb_001": ["IPC-A-610", "IPC-7711", "BGA_specialist"],
            "pcb_002": ["IPC-A-610", "J-STD-001", "solder_expert"],
            "pcb_005": ["IPC-A-610", "IPC-7711", "IPC-A-600", "master_inspector"]
        }

    def _load_robot_feedback_history(self):
        """Load robot rework feedback data"""
        self.robot_feedback = {
            "rework_success_rates": {
                "pcb_001": 0.92,
                "pcb_002": 0.88,
                "pcb_004": 0.95
            },
            "false_stop_rates": {
                "pcb_001": 0.03,
                "pcb_002": 0.05,
                "pcb_005": 0.02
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

def create_pcb_routing_example():
    """Example of PCB routing system"""
    router = PCBPersonFinder()

    # Example PCB inspection job
    job_description = {
        "board_id": "PCB_2024_001",
        "pcb_metadata": {
            "board_type": "smartphone_mainboard",
            "component_count": 250,
            "component_types": ["BGA", "QFN", "SMT_passive", "IC", "connector"],
            "pin_pitches": [0.4, 0.5, 0.8, 1.0],
            "design_age_days": 5,  # New design
            "historical_defect_rate": 0.08
        },
        "image_analysis": {
            "detected_anomalies": ["possible_bridge", "misalignment", "missing_component"],
            "quality_metrics": {
                "lighting_uniformity": 0.85,
                "focus_sharpness": 0.92,
                "glare_detected": False
            },
            "views_aligned": True
        },
        "priority": "standard"
    }

    async def test_routing():
        result = await router.find_best_person_for_job(job_description)
        print(f"Selected Worker: {result['selected_worker']['name']}")
        print(f"Inspection Mode: {result['inspection_mode']}")
        print(f"Confidence: {result['confidence']:.2f}")
        print(f"Expected Time: {result['expected_processing_time_seconds']} seconds")
        print(f"Rationale: {result['routing_rationale']}")

    asyncio.run(test_routing())

if __name__ == "__main__":
    create_pcb_routing_example()