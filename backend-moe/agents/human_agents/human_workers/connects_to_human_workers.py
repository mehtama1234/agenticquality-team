"""
Human Worker Adapter - Bridge Between AI Contracts and Human Workers
=================================================================

Adapts human crowd workers to work within the AI agent contract system.
Handles the fundamental differences between AI and human work patterns:

AI Agents:                     Human Workers:
- Instant availability         → Scheduled availability
- Numerical confidence         → Qualitative assessment
- Structured outputs           → Natural language responses
- Concurrent processing        → Sequential work
- Contract-based reliability   → Relationship-based trust

This adapter makes human workers look like AI agents to the MoE system
while preserving human work characteristics.
"""

import asyncio
import uuid
from typing import Dict, Any, List, Optional, Tuple, Union
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import json
import logging

from ...contracts.base_contract import (
    AgentContract, AgentMetadata, ProcessingContext, ProcessingResult,
    HealthStatus, MoECapabilities, ExpertiseLevel, DomainStakes
)
from .base import UnifiedExpert, ExpertType, ExpertCapability
from ..core.crowd_worker_profiles import CrowdWorkerGenerator, CrowdWorkerProfile, WorkerTier
from typing import Union

logger = logging.getLogger(__name__)


class WorkerAvailability(Enum):
    """Human worker availability states"""
    AVAILABLE = "available"
    BUSY = "busy"
    OFFLINE = "offline"
    SCHEDULED_BREAK = "scheduled_break"
    LUNCH = "lunch"
    END_OF_SHIFT = "end_of_shift"


class CommunicationChannel(Enum):
    """Communication channels for human workers"""
    EMAIL = "email"
    SLACK = "slack"
    PHONE = "phone"
    PLATFORM_MESSAGE = "platform_message"
    VIDEO_CALL = "video_call"


@dataclass
class WorkerProfile:
    """Profile information for a human worker"""

    # Identity
    worker_id: str
    name: str
    email: str

    # Skills and expertise
    skills: List[str] = field(default_factory=list)
    domains: List[str] = field(default_factory=list)
    expertise_levels: Dict[str, str] = field(default_factory=dict)  # domain -> level
    certifications: List[str] = field(default_factory=list)

    # Work patterns
    timezone: str = "UTC"
    work_schedule: Dict[str, Any] = field(default_factory=dict)  # days, hours
    hourly_rate: float = 25.0
    preferred_task_size: str = "medium"  # small, medium, large
    max_daily_tasks: int = 8

    # Performance history
    tasks_completed: int = 0
    average_rating: float = 4.0
    completion_rate: float = 0.95
    average_turnaround_hours: float = 24.0
    specialization_scores: Dict[str, float] = field(default_factory=dict)

    # Communication preferences
    preferred_communication: CommunicationChannel = CommunicationChannel.EMAIL
    response_time_hours: float = 4.0
    requires_detailed_instructions: bool = True
    prefers_examples: bool = True

    # Current state
    availability: WorkerAvailability = WorkerAvailability.OFFLINE
    current_workload: int = 0
    last_active: Optional[datetime] = None


@dataclass
class TaskAssignment:
    """A task assigned to a human worker"""

    assignment_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    task_data: Dict[str, Any] = field(default_factory=dict)
    worker_id: str = ""

    # Assignment details
    assigned_at: datetime = field(default_factory=datetime.now)
    deadline: Optional[datetime] = None
    estimated_hours: float = 1.0
    priority: str = "medium"

    # Instructions for human worker
    instructions: str = ""
    examples: List[Dict[str, Any]] = field(default_factory=list)
    clarifications: List[str] = field(default_factory=list)

    # Communication
    communication_log: List[Dict[str, Any]] = field(default_factory=list)
    questions_from_worker: List[str] = field(default_factory=list)

    # Progress tracking
    status: str = "assigned"  # assigned, in_progress, review_requested, completed, cancelled
    progress_updates: List[Dict[str, Any]] = field(default_factory=list)

    # Results
    worker_output: Optional[Dict[str, Any]] = None
    worker_confidence: Optional[str] = None  # "high", "medium", "low"
    worker_notes: str = ""
    quality_score: Optional[float] = None
    completed_at: Optional[datetime] = None


class HumanWorkerPool:
    """Manages a pool of human workers"""

    def __init__(self, pool_config: Dict[str, Any]):
        self.pool_name = pool_config.get("name", "default_pool")
        self.workers: Dict[str, WorkerProfile] = {}
        self.active_assignments: Dict[str, TaskAssignment] = {}

        # Pool configuration
        self.max_concurrent_tasks_per_worker = pool_config.get("max_concurrent_tasks", 3)
        self.default_deadline_hours = pool_config.get("default_deadline_hours", 24)
        self.quality_threshold = pool_config.get("quality_threshold", 4.0)

    def add_worker(self, worker_profile: WorkerProfile):
        """Add a worker to the pool"""
        self.workers[worker_profile.worker_id] = worker_profile
        logger.info(f"Added worker {worker_profile.name} to pool {self.pool_name}")

    def get_available_workers(
        self,
        required_skills: List[str] = None,
        required_domains: List[str] = None,
        min_rating: float = 3.0
    ) -> List[WorkerProfile]:
        """Get workers available for new tasks"""

        available = []

        for worker in self.workers.values():
            # Check availability
            if worker.availability != WorkerAvailability.AVAILABLE:
                continue

            # Check workload
            if worker.current_workload >= self.max_concurrent_tasks_per_worker:
                continue

            # Check rating
            if worker.average_rating < min_rating:
                continue

            # Check skills
            if required_skills:
                if not any(skill in worker.skills for skill in required_skills):
                    continue

            # Check domains
            if required_domains:
                if not any(domain in worker.domains for domain in required_domains):
                    continue

            available.append(worker)

        # Sort by rating and availability
        available.sort(key=lambda w: (w.average_rating, -w.current_workload), reverse=True)

        return available

    def assign_task(
        self,
        worker_id: str,
        task_data: Dict[str, Any],
        context: ProcessingContext
    ) -> TaskAssignment:
        """Assign a task to a worker"""

        if worker_id not in self.workers:
            raise ValueError(f"Worker {worker_id} not found in pool")

        worker = self.workers[worker_id]

        # Create assignment
        assignment = TaskAssignment(
            task_data=task_data,
            worker_id=worker_id,
            deadline=datetime.now() + timedelta(hours=self.default_deadline_hours),
            estimated_hours=self._estimate_task_hours(task_data, worker),
            instructions=self._generate_instructions(task_data, worker),
            examples=self._get_relevant_examples(task_data, worker)
        )

        # Update worker state
        worker.current_workload += 1
        worker.last_active = datetime.now()

        # Store assignment
        self.active_assignments[assignment.assignment_id] = assignment

        # Send task to worker (simulate)
        self._send_task_to_worker(assignment, worker)

        logger.info(f"Assigned task {assignment.assignment_id} to worker {worker.name}")

        return assignment

    def _estimate_task_hours(self, task_data: Dict[str, Any], worker: WorkerProfile) -> float:
        """Estimate how long this task will take for this worker"""

        # Base estimate by task type
        task_type = task_data.get("type", "general")
        base_hours = {
            "accuracy_analysis": 2.0,
            "text_analysis": 1.5,
            "classification": 1.0,
            "validation": 0.5,
            "annotation": 3.0
        }.get(task_type, 1.0)

        # Adjust for worker experience
        domain = task_data.get("domain", "general")
        if domain in worker.specialization_scores:
            experience_factor = worker.specialization_scores[domain]
            base_hours *= (2.0 - experience_factor)  # More experience = faster

        # Adjust for task complexity
        complexity = len(str(task_data.get("data", "")))
        if complexity > 5000:
            base_hours *= 1.5
        elif complexity < 1000:
            base_hours *= 0.7

        return max(0.5, base_hours)

    def _generate_instructions(self, task_data: Dict[str, Any], worker: WorkerProfile) -> str:
        """Generate human-readable instructions for the task"""

        task_type = task_data.get("type", "general")
        domain = task_data.get("domain", "general")

        instructions = f"""
Task: {task_type.replace('_', ' ').title()}
Domain: {domain.title()}

Please review the provided data and complete the following analysis:

"""

        if task_type == "accuracy_analysis":
            instructions += """
1. Compare the annotations with the ground truth data
2. Calculate accuracy metrics (precision, recall, F1-score)
3. Identify any patterns in errors or inconsistencies
4. Provide recommendations for improvement
5. Rate your confidence in the analysis (High/Medium/Low)

Expected deliverables:
- Summary of accuracy findings
- Detailed metrics breakdown
- List of recommendations
- Confidence assessment
"""
        elif task_type == "text_analysis":
            instructions += """
1. Analyze the provided text for key themes and patterns
2. Extract relevant insights and findings
3. Categorize content by relevance and importance
4. Provide summary recommendations
5. Rate your confidence in the analysis (High/Medium/Low)

Expected deliverables:
- Text analysis summary
- Key findings and insights
- Categorization results
- Confidence assessment
"""
        else:
            instructions += """
1. Review the provided data carefully
2. Apply your expertise to analyze the content
3. Provide clear findings and recommendations
4. Rate your confidence in your analysis (High/Medium/Low)

Expected deliverables:
- Analysis summary
- Key findings
- Recommendations
- Confidence assessment
"""

        if worker.requires_detailed_instructions:
            instructions += """

Additional Notes:
- Take your time to ensure quality over speed
- Ask questions if anything is unclear
- Provide detailed reasoning for your conclusions
- Include specific examples where possible
"""

        return instructions.strip()

    def _get_relevant_examples(self, task_data: Dict[str, Any], worker: WorkerProfile) -> List[Dict[str, Any]]:
        """Get relevant examples for this type of task"""

        if not worker.prefers_examples:
            return []

        task_type = task_data.get("type", "general")

        # Simplified example generation
        examples = []

        if task_type == "accuracy_analysis":
            examples.append({
                "description": "Example accuracy analysis",
                "input": {"annotations": [{"label": "positive"}], "ground_truth": [{"label": "positive"}]},
                "output": {"accuracy": 1.0, "precision": 1.0, "recall": 1.0, "confidence": "High"}
            })

        return examples

    def _send_task_to_worker(self, assignment: TaskAssignment, worker: WorkerProfile):
        """Send task notification to worker (simulate)"""

        # In a real implementation, this would:
        # - Send email/slack message to worker
        # - Create task in worker portal
        # - Set up deadline reminders
        # - Log communication

        assignment.communication_log.append({
            "timestamp": datetime.now().isoformat(),
            "type": "task_assigned",
            "channel": worker.preferred_communication.value,
            "message": f"New task assigned: {assignment.assignment_id}"
        })

        logger.info(f"Sent task notification to {worker.name} via {worker.preferred_communication.value}")


class HumanWorkerExpert(UnifiedExpert):
    """
    Adapter that makes human workers look like AI agents to the MoE system.

    This expert wraps human crowd workers and translates between:
    - AI agent contracts ↔ Human worker interactions
    - Immediate processing ↔ Scheduled work
    - Structured outputs ↔ Natural language responses
    - Numerical confidence ↔ Qualitative assessment
    """

    def __init__(
        self,
        worker_pool: HumanWorkerPool,
        expert_id: str = None,
        name: str = None,
        description: str = None
    ):
        # Initialize as UnifiedExpert
        super().__init__(
            expert_id=expert_id or f"human_worker_pool_{worker_pool.pool_name}",
            name=name or f"Human Worker Pool: {worker_pool.pool_name}",
            description=description or f"Human crowd workers from {worker_pool.pool_name} pool",
            expert_type=ExpertType.QUALITY_ANALYSIS,  # Default type
            capabilities=[ExpertCapability.ACCURACY_ANALYSIS, ExpertCapability.TEXT_ANALYSIS],
            domains=["general", "quality", "annotation"]
        )

        self.worker_pool = worker_pool

        # Human-specific configuration
        self.polling_interval_seconds = 30  # How often to check for completed work
        self.max_wait_time_hours = 48  # Maximum time to wait for human response
        self.auto_timeout_enabled = True

        # Response simulation for immediate needs
        self.provide_immediate_estimates = True
        self.simulate_quick_responses = False  # For testing

        # Override expert characteristics for human workers
        self.processing_cost = 15.0  # Higher cost reflects human hourly rates
        self.expected_processing_time = 7200.0  # 2 hours average
        self.max_concurrent_tasks = len(worker_pool.workers) * 2  # Pool capacity

        # Track active human assignments
        self.pending_assignments: Dict[str, TaskAssignment] = {}

        logger.info(f"Initialized HumanWorkerExpert for pool {worker_pool.pool_name} with {len(worker_pool.workers)} workers")

    async def process(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process task using human workers.

        This is the main bridge between AI contract and human work:
        1. Convert AI task format to human-friendly instructions
        2. Find suitable human worker
        3. Assign task and manage communication
        4. Wait for human completion (with timeout)
        5. Convert human output back to AI format
        """

        start_time = datetime.now()
        task_id = task.get("task_id", str(uuid.uuid4()))

        logger.info(f"Processing task {task_id} with human workers")

        try:
            # Step 1: Find available human worker
            required_skills = self._extract_required_skills(task)
            required_domains = [task.get("domain", "general")]

            available_workers = self.worker_pool.get_available_workers(
                required_skills=required_skills,
                required_domains=required_domains
            )

            if not available_workers:
                return {
                    "output": {
                        "error": "No human workers available",
                        "available_workers": len(self.worker_pool.workers),
                        "workers_busy": sum(1 for w in self.worker_pool.workers.values()
                                         if w.availability != WorkerAvailability.AVAILABLE)
                    },
                    "confidence": 0.0,
                    "metadata": {
                        "worker_type": "human",
                        "pool_name": self.worker_pool.pool_name,
                        "processing_time_ms": int((datetime.now() - start_time).total_seconds() * 1000)
                    }
                }

            # Step 2: Select best worker
            selected_worker = available_workers[0]  # Already sorted by rating

            # Step 3: Create processing context for human work
            context = ProcessingContext(
                request_id=task_id,
                timeout_seconds=int(self.max_wait_time_hours * 3600),
                min_confidence=0.6,  # Lower for human qualitative assessment
                require_human_review=False  # This IS the human review
            )

            # Step 4: Assign task to human worker
            assignment = self.worker_pool.assign_task(
                worker_id=selected_worker.worker_id,
                task_data=task,
                context=context
            )

            # Step 5: Track assignment
            self.pending_assignments[task_id] = assignment

            # Step 6: Wait for completion or provide immediate estimate
            if self.provide_immediate_estimates:
                # Provide immediate response with estimated completion
                estimated_completion = datetime.now() + timedelta(hours=assignment.estimated_hours)

                result = {
                    "output": {
                        "status": "assigned_to_human_worker",
                        "worker_name": selected_worker.name,
                        "assignment_id": assignment.assignment_id,
                        "estimated_completion": estimated_completion.isoformat(),
                        "estimated_hours": assignment.estimated_hours,
                        "worker_rating": selected_worker.average_rating,
                        "instructions_sent": True,
                        "tracking_url": f"/assignments/{assignment.assignment_id}"
                    },
                    "confidence": self._estimate_worker_confidence(selected_worker, task),
                    "metadata": {
                        "worker_type": "human",
                        "worker_id": selected_worker.worker_id,
                        "pool_name": self.worker_pool.pool_name,
                        "assignment_id": assignment.assignment_id,
                        "processing_mode": "async_human_work",
                        "estimated_completion": estimated_completion.isoformat()
                    }
                }

                # Start background monitoring
                asyncio.create_task(self._monitor_assignment(assignment))

                return result

            else:
                # Wait for actual completion (for synchronous processing)
                result = await self._wait_for_human_completion(assignment)
                return result

        except Exception as e:
            logger.error(f"Human worker processing failed: {e}")
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            return {
                "output": {
                    "error": f"Human worker processing failed: {str(e)}",
                    "pool_status": self._get_pool_status()
                },
                "confidence": 0.0,
                "metadata": {
                    "worker_type": "human",
                    "pool_name": self.worker_pool.pool_name,
                    "processing_time_ms": int(processing_time),
                    "error": str(e)
                }
            }

    async def _wait_for_human_completion(self, assignment: TaskAssignment) -> Dict[str, Any]:
        """Wait for human worker to complete the assignment"""

        start_time = datetime.now()
        max_wait_seconds = self.max_wait_time_hours * 3600

        while True:
            # Check if task is completed
            if assignment.status == "completed" and assignment.worker_output:
                return self._convert_human_output_to_ai_format(assignment)

            # Check for timeout
            elapsed = (datetime.now() - start_time).total_seconds()
            if elapsed > max_wait_seconds:
                return {
                    "output": {
                        "error": "Human worker timeout",
                        "assignment_id": assignment.assignment_id,
                        "elapsed_hours": elapsed / 3600,
                        "worker_last_update": assignment.progress_updates[-1] if assignment.progress_updates else None
                    },
                    "confidence": 0.0,
                    "metadata": {
                        "worker_type": "human",
                        "timeout_reason": "max_wait_time_exceeded",
                        "elapsed_seconds": int(elapsed)
                    }
                }

            # Check for worker questions or issues
            if assignment.questions_from_worker:
                # Handle worker questions (simplified)
                logger.info(f"Worker has {len(assignment.questions_from_worker)} questions")

            # Wait before next check
            await asyncio.sleep(self.polling_interval_seconds)

    async def _monitor_assignment(self, assignment: TaskAssignment):
        """Background monitoring of human worker assignment"""

        logger.info(f"Starting background monitoring for assignment {assignment.assignment_id}")

        while assignment.status not in ["completed", "cancelled"]:
            await asyncio.sleep(self.polling_interval_seconds)

            # Simulate worker progress updates
            if len(assignment.progress_updates) < 3:  # Simulate some progress
                assignment.progress_updates.append({
                    "timestamp": datetime.now().isoformat(),
                    "status": "in_progress",
                    "message": f"Worker is making progress on task"
                })
                assignment.status = "in_progress"

            # Simulate completion after estimated time
            hours_elapsed = (datetime.now() - assignment.assigned_at).total_seconds() / 3600
            if hours_elapsed >= assignment.estimated_hours:
                await self._simulate_task_completion(assignment)
                break

        logger.info(f"Monitoring completed for assignment {assignment.assignment_id}")

    async def _simulate_task_completion(self, assignment: TaskAssignment):
        """Simulate human worker completing the task"""

        task_type = assignment.task_data.get("type", "general")
        domain = assignment.task_data.get("domain", "general")

        # Simulate human worker output
        if task_type == "accuracy_analysis":
            assignment.worker_output = {
                "accuracy_summary": "Analyzed annotations against ground truth. Found 85% overall accuracy.",
                "detailed_metrics": {
                    "precision": 0.87,
                    "recall": 0.82,
                    "f1_score": 0.84
                },
                "findings": [
                    "High accuracy in positive class detection",
                    "Some confusion between neutral and negative classes",
                    "Consistent performance across different annotators"
                ],
                "recommendations": [
                    "Provide additional training on neutral vs negative distinction",
                    "Consider adding more examples for edge cases",
                    "Implement cross-validation for quality assurance"
                ]
            }
            assignment.worker_confidence = "High"
            assignment.worker_notes = "Clear patterns observed. Confident in analysis."

        elif task_type == "text_analysis":
            assignment.worker_output = {
                "analysis_summary": "Comprehensive text analysis completed with key insights identified.",
                "key_themes": ["Quality improvement", "Process optimization", "User satisfaction"],
                "sentiment_analysis": {"positive": 0.6, "neutral": 0.3, "negative": 0.1},
                "insights": [
                    "Strong focus on quality metrics throughout the text",
                    "Multiple references to improvement opportunities",
                    "Generally positive tone with constructive feedback"
                ]
            }
            assignment.worker_confidence = "Medium"
            assignment.worker_notes = "Text was clear, some subjective interpretation required."

        else:
            assignment.worker_output = {
                "analysis_complete": True,
                "summary": f"Completed {task_type} analysis for {domain} domain",
                "findings": ["Analysis completed successfully", "Results meet quality standards"],
                "confidence_level": "Medium"
            }
            assignment.worker_confidence = "Medium"
            assignment.worker_notes = "Standard analysis completed."

        assignment.status = "completed"
        assignment.completed_at = datetime.now()
        assignment.quality_score = 4.2  # Simulated quality rating

        # Update worker stats
        worker = self.worker_pool.workers[assignment.worker_id]
        worker.current_workload = max(0, worker.current_workload - 1)
        worker.tasks_completed += 1

        logger.info(f"Simulated completion of assignment {assignment.assignment_id}")

    def _convert_human_output_to_ai_format(self, assignment: TaskAssignment) -> Dict[str, Any]:
        """Convert human worker output to AI agent result format"""

        # Map human confidence to numerical scale
        confidence_mapping = {
            "High": 0.85,
            "Medium": 0.70,
            "Low": 0.55,
            "Very High": 0.95,
            "Very Low": 0.40
        }

        human_confidence = assignment.worker_confidence or "Medium"
        numerical_confidence = confidence_mapping.get(human_confidence, 0.70)

        # Calculate processing time
        processing_time_ms = 0
        if assignment.completed_at:
            processing_time = assignment.completed_at - assignment.assigned_at
            processing_time_ms = int(processing_time.total_seconds() * 1000)

        # Convert human output to structured format
        structured_output = assignment.worker_output.copy()
        structured_output.update({
            "human_worker_metadata": {
                "worker_confidence_text": human_confidence,
                "worker_notes": assignment.worker_notes,
                "quality_score": assignment.quality_score,
                "assignment_id": assignment.assignment_id,
                "estimated_vs_actual_hours": {
                    "estimated": assignment.estimated_hours,
                    "actual": processing_time_ms / (1000 * 3600) if processing_time_ms else None
                }
            }
        })

        return {
            "output": structured_output,
            "confidence": numerical_confidence,
            "metadata": {
                "worker_type": "human",
                "worker_id": assignment.worker_id,
                "assignment_id": assignment.assignment_id,
                "processing_time_ms": processing_time_ms,
                "human_confidence": human_confidence,
                "quality_score": assignment.quality_score,
                "completed_at": assignment.completed_at.isoformat() if assignment.completed_at else None
            }
        }

    def _extract_required_skills(self, task: Dict[str, Any]) -> List[str]:
        """Extract required skills from task data"""

        task_type = task.get("type", "general")
        domain = task.get("domain", "general")

        skill_mapping = {
            "accuracy_analysis": ["data_analysis", "quality_assessment", "statistics"],
            "text_analysis": ["text_analysis", "content_review", "language_skills"],
            "classification": ["categorization", "pattern_recognition", "analysis"],
            "validation": ["quality_control", "verification", "attention_to_detail"],
            "annotation": ["data_annotation", "labeling", "domain_knowledge"]
        }

        base_skills = skill_mapping.get(task_type, ["general_analysis"])

        # Add domain-specific skills
        if domain != "general":
            base_skills.append(f"{domain}_knowledge")

        return base_skills

    def _estimate_worker_confidence(self, worker: WorkerProfile, task: Dict[str, Any]) -> float:
        """Estimate worker confidence for this task based on their profile"""

        base_confidence = worker.average_rating / 5.0  # Convert 5-star rating to 0-1 scale

        # Adjust for domain expertise
        domain = task.get("domain", "general")
        if domain in worker.specialization_scores:
            domain_expertise = worker.specialization_scores[domain]
            base_confidence = (base_confidence + domain_expertise) / 2

        # Adjust for workload
        workload_factor = 1.0 - (worker.current_workload / 10.0)  # Reduce confidence if overloaded
        base_confidence *= max(0.5, workload_factor)

        return max(0.3, min(0.95, base_confidence))

    def _get_pool_status(self) -> Dict[str, Any]:
        """Get current status of the worker pool"""

        total_workers = len(self.worker_pool.workers)
        available_workers = len([w for w in self.worker_pool.workers.values()
                               if w.availability == WorkerAvailability.AVAILABLE])

        return {
            "total_workers": total_workers,
            "available_workers": available_workers,
            "active_assignments": len(self.pending_assignments),
            "pool_utilization": (total_workers - available_workers) / max(1, total_workers)
        }

    def get_availability_schedule(self) -> Dict[str, Any]:
        """Get human worker availability schedule"""

        schedules = {}
        for worker_id, worker in self.worker_pool.workers.items():
            schedules[worker_id] = {
                "name": worker.name,
                "timezone": worker.timezone,
                "schedule": worker.work_schedule,
                "current_availability": worker.availability.value,
                "current_workload": worker.current_workload,
                "response_time_hours": worker.response_time_hours
            }

        return {
            "pool_name": self.worker_pool.pool_name,
            "worker_schedules": schedules,
            "next_available_slots": self._calculate_next_available_slots()
        }

    def _calculate_next_available_slots(self) -> List[Dict[str, Any]]:
        """Calculate when workers will next be available"""

        # Simplified calculation
        available_slots = []

        for worker in self.worker_pool.workers.values():
            if worker.availability == WorkerAvailability.AVAILABLE and worker.current_workload < 3:
                available_slots.append({
                    "worker_id": worker.worker_id,
                    "worker_name": worker.name,
                    "available_now": True,
                    "estimated_response_time_hours": worker.response_time_hours
                })
            else:
                # Estimate when they'll be available (simplified)
                estimated_available = datetime.now() + timedelta(hours=8)  # Assume 8-hour turnaround
                available_slots.append({
                    "worker_id": worker.worker_id,
                    "worker_name": worker.name,
                    "available_now": False,
                    "estimated_available_at": estimated_available.isoformat(),
                    "current_status": worker.availability.value
                })

        return available_slots

    async def check_assignment_status(self, assignment_id: str) -> Dict[str, Any]:
        """Check status of a specific assignment"""

        if assignment_id not in self.pending_assignments:
            return {"error": "Assignment not found"}

        assignment = self.pending_assignments[assignment_id]
        worker = self.worker_pool.workers[assignment.worker_id]

        return {
            "assignment_id": assignment_id,
            "status": assignment.status,
            "worker_name": worker.name,
            "assigned_at": assignment.assigned_at.isoformat(),
            "deadline": assignment.deadline.isoformat() if assignment.deadline else None,
            "progress_updates": assignment.progress_updates,
            "questions_from_worker": assignment.questions_from_worker,
            "estimated_completion": self._estimate_completion_time(assignment),
            "communication_log": assignment.communication_log
        }

    def _estimate_completion_time(self, assignment: TaskAssignment) -> str:
        """Estimate when assignment will be completed"""

        if assignment.status == "completed":
            return assignment.completed_at.isoformat() if assignment.completed_at else "Unknown"

        # Simple estimation based on assignment time and estimated hours
        estimated = assignment.assigned_at + timedelta(hours=assignment.estimated_hours)
        return estimated.isoformat()


# Utility functions for creating human worker pools

def convert_crowd_worker_to_worker_profile(crowd_worker: CrowdWorkerProfile) -> WorkerProfile:
    """Convert a comprehensive CrowdWorkerProfile to the adapter's WorkerProfile format"""

    # Map all technical skills and domain expertise
    all_skills = crowd_worker.technical_skills.copy()
    all_skills.extend(crowd_worker.soft_skills)
    all_skills.extend(crowd_worker.language_skills)

    # Convert domain expertise to simple domain list
    domains = list(crowd_worker.domain_expertise.keys())
    domains.extend([specialization.split('_')[0] for specialization in crowd_worker.specializations])
    domains = list(set(domains))  # Remove duplicates

    # Map education and certifications
    certifications = crowd_worker.certifications.copy()
    if crowd_worker.education_level.value != "none":
        certifications.append(f"education_{crowd_worker.education_level.value}")

    # Convert tier-based rating to simple 1-5 scale
    tier_rating_map = {
        WorkerTier.BRONZE: 3.5,
        WorkerTier.SILVER: 4.0,
        WorkerTier.GOLD: 4.3,
        WorkerTier.PLATINUM: 4.6,
        WorkerTier.DIAMOND: 4.8
    }

    # Map availability patterns to simple availability
    availability_map = {
        "full_time": WorkerAvailability.AVAILABLE,
        "part_time": WorkerAvailability.AVAILABLE,
        "evenings": WorkerAvailability.AVAILABLE,
        "weekends": WorkerAvailability.AVAILABLE,
        "flexible": WorkerAvailability.AVAILABLE,
        "unavailable": WorkerAvailability.OFFLINE
    }

    current_availability = availability_map.get(
        crowd_worker.availability_pattern,
        WorkerAvailability.AVAILABLE
    )

    # Create work schedule from availability info
    work_schedule = {
        "timezone": crowd_worker.timezone,
        "hours_per_week": crowd_worker.hours_per_week,
        "availability_pattern": crowd_worker.availability_pattern,
        "preferred_work_hours": getattr(crowd_worker, 'preferred_work_hours', "9-17")
    }

    # Create specialization scores from domain expertise and performance
    specialization_scores = {}
    for domain, level in crowd_worker.domain_expertise.items():
        # Convert text level to numerical score
        level_score_map = {
            "beginner": 0.3,
            "intermediate": 0.6,
            "advanced": 0.8,
            "expert": 0.9,
            "master": 0.95
        }
        specialization_scores[domain] = level_score_map.get(level.lower(), 0.5)

    # Apply performance modifiers
    performance_modifier = crowd_worker.overall_rating / 5.0
    for domain in specialization_scores:
        specialization_scores[domain] = min(0.95, specialization_scores[domain] * performance_modifier)

    return WorkerProfile(
        # Identity
        worker_id=crowd_worker.worker_id,
        name=crowd_worker.name,
        email=crowd_worker.email,

        # Skills and expertise
        skills=all_skills[:10],  # Limit to top 10 skills
        domains=domains[:5],     # Limit to top 5 domains
        expertise_levels={domain: level for domain, level in crowd_worker.domain_expertise.items()},
        certifications=certifications,

        # Work patterns
        timezone=crowd_worker.timezone,
        work_schedule=work_schedule,
        hourly_rate=crowd_worker.hourly_rate,
        preferred_task_size=crowd_worker.preferred_task_complexity.lower() if hasattr(crowd_worker, 'preferred_task_complexity') else "medium",
        max_daily_tasks=min(crowd_worker.max_tasks_per_day, 10),

        # Performance history
        tasks_completed=crowd_worker.tasks_completed,
        average_rating=crowd_worker.overall_rating,
        completion_rate=crowd_worker.completion_rate,
        average_turnaround_hours=crowd_worker.avg_delivery_time,
        specialization_scores=specialization_scores,

        # Communication preferences
        preferred_communication=CommunicationChannel.EMAIL,  # Default, could be enhanced
        response_time_hours=crowd_worker.response_time,
        requires_detailed_instructions=crowd_worker.worker_tier in [WorkerTier.BRONZE, WorkerTier.SILVER],
        prefers_examples=crowd_worker.worker_tier in [WorkerTier.BRONZE, WorkerTier.SILVER],

        # Current state
        availability=current_availability,
        current_workload=0,  # Start fresh
        last_active=datetime.now() if current_availability == WorkerAvailability.AVAILABLE else None
    )


def create_realistic_worker_pool(pool_name: str = "realistic_crowd_pool", num_workers: int = 15) -> HumanWorkerPool:
    """Create a realistic worker pool using comprehensive crowd worker profiles"""

    pool_config = {
        "name": pool_name,
        "max_concurrent_tasks": 3,
        "default_deadline_hours": 24,
        "quality_threshold": 4.0
    }

    pool = HumanWorkerPool(pool_config)

    # Create realistic crowd worker profiles
    generator = CrowdWorkerGenerator()

    # Generate diverse workers across different skill focuses and tiers
    skill_focuses = [
        "data_analysis", "content_moderation", "transcription",
        "image_annotation", "research", "writing", "translation"
    ]

    tier_distribution = [
        WorkerTier.BRONZE,   # 20% Bronze
        WorkerTier.BRONZE,
        WorkerTier.BRONZE,
        WorkerTier.SILVER,   # 40% Silver
        WorkerTier.SILVER,
        WorkerTier.SILVER,
        WorkerTier.SILVER,
        WorkerTier.GOLD,     # 27% Gold
        WorkerTier.GOLD,
        WorkerTier.GOLD,
        WorkerTier.GOLD,
        WorkerTier.PLATINUM, # 10% Platinum
        WorkerTier.PLATINUM,
        WorkerTier.DIAMOND,  # 3% Diamond
        WorkerTier.DIAMOND if num_workers > 14 else WorkerTier.PLATINUM
    ]

    for i in range(num_workers):
        # Select skill focus and tier
        skill_focus = skill_focuses[i % len(skill_focuses)]
        tier = tier_distribution[i % len(tier_distribution)]

        # Generate comprehensive crowd worker profile
        crowd_worker = generator.generate_worker(skill_focus=skill_focus, tier=tier)

        # Convert to adapter format
        worker_profile = convert_crowd_worker_to_worker_profile(crowd_worker)

        # Add to pool
        pool.add_worker(worker_profile)

    logger.info(f"Created realistic worker pool '{pool_name}' with {num_workers} workers from diverse backgrounds")

    return pool


def create_sample_worker_pool() -> HumanWorkerPool:
    """Create a sample worker pool for testing"""

    pool_config = {
        "name": "quality_analysis_pool",
        "max_concurrent_tasks": 3,
        "default_deadline_hours": 24,
        "quality_threshold": 4.0
    }

    pool = HumanWorkerPool(pool_config)

    # Add sample workers
    workers = [
        WorkerProfile(
            worker_id="worker_001",
            name="Alice Johnson",
            email="alice@example.com",
            skills=["data_analysis", "quality_assessment", "statistics"],
            domains=["quality", "annotation", "medical"],
            expertise_levels={"quality": "expert", "medical": "intermediate"},
            hourly_rate=30.0,
            average_rating=4.5,
            completion_rate=0.98,
            average_turnaround_hours=18.0,
            specialization_scores={"quality": 0.9, "medical": 0.7},
            availability=WorkerAvailability.AVAILABLE,
            response_time_hours=2.0
        ),
        WorkerProfile(
            worker_id="worker_002",
            name="Bob Chen",
            email="bob@example.com",
            skills=["text_analysis", "content_review", "language_skills"],
            domains=["general", "legal", "business"],
            expertise_levels={"legal": "expert", "business": "expert"},
            hourly_rate=35.0,
            average_rating=4.3,
            completion_rate=0.95,
            average_turnaround_hours=12.0,
            specialization_scores={"legal": 0.95, "business": 0.85},
            availability=WorkerAvailability.AVAILABLE,
            response_time_hours=1.5
        ),
        WorkerProfile(
            worker_id="worker_003",
            name="Carol Davis",
            email="carol@example.com",
            skills=["data_annotation", "categorization", "quality_control"],
            domains=["annotation", "quality", "entertainment"],
            expertise_levels={"annotation": "expert", "quality": "intermediate"},
            hourly_rate=25.0,
            average_rating=4.1,
            completion_rate=0.92,
            average_turnaround_hours=24.0,
            specialization_scores={"annotation": 0.85, "quality": 0.75},
            availability=WorkerAvailability.AVAILABLE,
            response_time_hours=4.0
        )
    ]

    for worker in workers:
        pool.add_worker(worker)

    return pool


def create_human_worker_expert(pool_name: str = "default", use_realistic_profiles: bool = True, num_workers: int = 15, use_persistent_storage: bool = True) -> Union[HumanWorkerExpert, 'PersistentHumanWorkerExpert']:
    """Create a human worker expert with realistic profiles and optional persistent storage"""

    if use_persistent_storage:
        # Use persistent storage by default
        try:
            from .persistent_human_worker_adapter import create_persistent_human_worker_expert
            return create_persistent_human_worker_expert(
                pool_name=pool_name,
                populate_workers=use_realistic_profiles,
                num_workers=num_workers
            )
        except ImportError as e:
            logger.warning(f"Persistent storage not available, falling back to in-memory: {e}")
            # Fall back to in-memory if persistent storage not available

    # Original in-memory implementation
    if use_realistic_profiles:
        pool = create_realistic_worker_pool(pool_name=f"realistic_{pool_name}", num_workers=num_workers)
    else:
        pool = create_sample_worker_pool()

    return HumanWorkerExpert(
        worker_pool=pool,
        expert_id=f"human_worker_{pool_name}",
        name=f"Human Workers - {pool_name.title()}",
        description=f"Human crowd workers with diverse backgrounds and expertise levels"
    )