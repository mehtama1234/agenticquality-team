"""
Persistent Human Worker Adapter
==============================

Enhanced human worker adapter that integrates with the persistent database storage.
Replaces in-memory worker pools with database-backed worker management.

Features:
- Database-backed worker profiles and pools
- Persistent task assignment tracking
- Performance history recording
- Real-time worker availability management
- Scalable worker selection algorithms
- Comprehensive analytics and reporting

This adapter maintains the same interface as the original HumanWorkerAdapter
but adds persistence and advanced management capabilities.
"""

import asyncio
import uuid
from typing import Dict, Any, List, Optional, Tuple, Union
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import json
import logging

# Original components
from .human_worker_adapter import (
    HumanWorkerExpert, WorkerProfile, WorkerAvailability, TaskAssignment,
    CommunicationChannel
)
from .base import UnifiedExpert, ExpertType, ExpertCapability

# Database components
from ..storage.crowd_worker_database import (
    CrowdWorkerDatabase, DBWorkerProfile, DBTaskAssignment, DBWorkerPool,
    DBPerformanceRecord
)
from ..storage.database_population import DatabasePopulator
from ...contracts.base_contract import ProcessingContext
from ..core.crowd_worker_profiles import CrowdWorkerProfile, WorkerTier

logger = logging.getLogger(__name__)


class PersistentHumanWorkerPool:
    """Database-backed worker pool with persistent storage"""

    def __init__(self, pool_name: str, database: CrowdWorkerDatabase):
        self.pool_name = pool_name
        self.db = database

        # Pool configuration cache (refreshed periodically)
        self._pool_config = None
        self._config_cache_time = None
        self._cache_duration = timedelta(minutes=5)

        # Initialize pool if it doesn't exist
        self._ensure_pool_exists()

        logger.info(f"Initialized PersistentHumanWorkerPool: {pool_name}")

    def _ensure_pool_exists(self):
        """Ensure the pool exists in the database"""
        with self.db.get_session() as session:
            from ..storage.crowd_worker_database import DBWorkerPool

            existing_pool = session.query(DBWorkerPool).filter(
                DBWorkerPool.pool_name == self.pool_name
            ).first()

            if not existing_pool:
                # Create default pool
                self.db.create_worker_pool(
                    pool_name=self.pool_name,
                    description=f"Persistent worker pool: {self.pool_name}",
                    config={
                        "max_concurrent_tasks_per_worker": 3,
                        "default_deadline_hours": 24,
                        "quality_threshold": 4.0,
                        "min_worker_rating": 3.0
                    }
                )
                logger.info(f"Created new pool in database: {self.pool_name}")

    def get_pool_config(self) -> Dict[str, Any]:
        """Get pool configuration with caching"""
        now = datetime.utcnow()

        if (self._pool_config is None or
            self._config_cache_time is None or
            now - self._config_cache_time > self._cache_duration):

            with self.db.get_session() as session:
                from ..storage.crowd_worker_database import DBWorkerPool

                pool = session.query(DBWorkerPool).filter(
                    DBWorkerPool.pool_name == self.pool_name
                ).first()

                if pool:
                    self._pool_config = {
                        "max_concurrent_tasks_per_worker": pool.max_concurrent_tasks_per_worker,
                        "default_deadline_hours": pool.default_deadline_hours,
                        "quality_threshold": pool.quality_threshold,
                        "min_worker_rating": pool.min_worker_rating
                    }
                else:
                    # Default config
                    self._pool_config = {
                        "max_concurrent_tasks_per_worker": 3,
                        "default_deadline_hours": 24,
                        "quality_threshold": 4.0,
                        "min_worker_rating": 3.0
                    }

                self._config_cache_time = now

        return self._pool_config

    def get_available_workers(
        self,
        required_skills: List[str] = None,
        required_domains: List[str] = None,
        min_rating: float = 3.0,
        limit: int = 50
    ) -> List[WorkerProfile]:
        """Get available workers from database with advanced filtering"""

        # Get pool workers
        db_workers = self.db.get_pool_workers(self.pool_name, active_only=True)

        # Convert to WorkerProfile objects and apply filters
        available_workers = []

        for db_worker in db_workers:
            # Check basic availability
            if db_worker.current_availability != "available":
                continue

            # Check workload
            config = self.get_pool_config()
            if db_worker.current_workload >= config["max_concurrent_tasks_per_worker"]:
                continue

            # Check minimum rating
            if db_worker.overall_rating < max(min_rating, config["min_worker_rating"]):
                continue

            # Check required skills
            if required_skills:
                worker_skills = db_worker.technical_skills or []
                if not any(skill.lower() in [ws.lower() for ws in worker_skills]
                          for skill in required_skills):
                    continue

            # Check required domains
            if required_domains:
                worker_domains = list((db_worker.domain_expertise or {}).keys())
                if not any(domain.lower() in [wd.lower() for wd in worker_domains]
                          for domain in required_domains):
                    continue

            # Convert to WorkerProfile
            worker_profile = self._convert_db_worker_to_profile(db_worker)
            available_workers.append(worker_profile)

            # Limit results
            if len(available_workers) >= limit:
                break

        # Sort by rating and workload
        available_workers.sort(
            key=lambda w: (w.average_rating, -w.current_workload),
            reverse=True
        )

        return available_workers

    def assign_task(
        self,
        worker_id: str,
        task_data: Dict[str, Any],
        context: ProcessingContext
    ) -> TaskAssignment:
        """Assign task to worker with database persistence"""

        # Get worker from database
        db_worker = self.db.get_worker_profile(worker_id)
        if not db_worker:
            raise ValueError(f"Worker {worker_id} not found")

        # Create task assignment
        assignment = TaskAssignment(
            task_data=task_data,
            worker_id=worker_id,
            deadline=datetime.now() + timedelta(hours=self.get_pool_config()["default_deadline_hours"]),
            estimated_hours=self._estimate_task_hours(task_data, db_worker),
            instructions=self._generate_instructions(task_data, db_worker),
            examples=self._get_relevant_examples(task_data, db_worker)
        )

        # Store assignment in database
        db_assignment = DBTaskAssignment(
            assignment_id=assignment.assignment_id,
            worker_id=worker_id,
            task_type=task_data.get("type", "general"),
            domain=task_data.get("domain", "general"),
            task_data=task_data,
            assigned_at=assignment.assigned_at,
            deadline=assignment.deadline,
            estimated_hours=assignment.estimated_hours,
            priority=context.request_id if hasattr(context, 'request_id') else "medium",
            instructions=assignment.instructions,
            examples=assignment.examples,
            status="assigned"
        )

        with self.db.get_session() as session:
            session.add(db_assignment)

            # Update worker workload
            db_worker.current_workload += 1
            db_worker.last_active = datetime.utcnow()

            session.commit()

        # Send task notification (simulated)
        self._send_task_to_worker(assignment, db_worker)

        logger.info(f"Assigned task {assignment.assignment_id} to worker {db_worker.display_name}")

        return assignment

    def get_assignment_status(self, assignment_id: str) -> Optional[Dict[str, Any]]:
        """Get task assignment status from database"""
        with self.db.get_session() as session:
            assignment = session.query(DBTaskAssignment).filter(
                DBTaskAssignment.assignment_id == assignment_id
            ).first()

            if not assignment:
                return None

            worker = session.query(DBWorkerProfile).filter(
                DBWorkerProfile.worker_id == assignment.worker_id
            ).first()

            return {
                "assignment_id": assignment_id,
                "status": assignment.status,
                "worker_name": worker.display_name if worker else "Unknown",
                "assigned_at": assignment.assigned_at.isoformat(),
                "deadline": assignment.deadline.isoformat() if assignment.deadline else None,
                "progress_updates": assignment.progress_updates or [],
                "worker_output": assignment.worker_output,
                "completed_at": assignment.completed_at.isoformat() if assignment.completed_at else None
            }

    def update_assignment_status(self, assignment_id: str, status: str,
                                worker_output: Dict[str, Any] = None,
                                worker_notes: str = None):
        """Update assignment status in database"""
        with self.db.get_session() as session:
            assignment = session.query(DBTaskAssignment).filter(
                DBTaskAssignment.assignment_id == assignment_id
            ).first()

            if assignment:
                assignment.status = status
                if worker_output:
                    assignment.worker_output = worker_output
                if worker_notes:
                    assignment.worker_notes = worker_notes
                if status == "completed":
                    assignment.completed_at = datetime.utcnow()

                    # Update worker workload
                    worker = session.query(DBWorkerProfile).filter(
                        DBWorkerProfile.worker_id == assignment.worker_id
                    ).first()
                    if worker:
                        worker.current_workload = max(0, worker.current_workload - 1)
                        worker.tasks_completed += 1

                session.commit()
                logger.info(f"Updated assignment {assignment_id} status to {status}")

    def add_worker_to_pool(self, worker_id: str, specialization_role: str = None):
        """Add a worker to this pool"""
        self.db.add_worker_to_pool(worker_id, self.pool_name, specialization_role)

    def remove_worker_from_pool(self, worker_id: str):
        """Remove a worker from this pool"""
        with self.db.get_session() as session:
            from ..storage.crowd_worker_database import DBPoolMembership

            membership = session.query(DBPoolMembership).filter(
                DBPoolMembership.worker_id == worker_id,
                DBPoolMembership.pool_name == self.pool_name
            ).first()

            if membership:
                membership.is_active = False
                session.commit()
                logger.info(f"Removed worker {worker_id} from pool {self.pool_name}")

    def get_pool_statistics(self) -> Dict[str, Any]:
        """Get comprehensive pool statistics"""
        workers = self.db.get_pool_workers(self.pool_name, active_only=True)

        if not workers:
            return {
                "pool_name": self.pool_name,
                "total_workers": 0,
                "available_workers": 0,
                "avg_rating": 0.0,
                "total_tasks_completed": 0
            }

        available_count = len([w for w in workers if w.current_availability == "available"])
        avg_rating = sum(w.overall_rating for w in workers) / len(workers)
        total_tasks = sum(w.tasks_completed for w in workers)
        avg_completion_rate = sum(w.completion_rate for w in workers) / len(workers)

        # Get recent assignments
        with self.db.get_session() as session:
            recent_assignments = session.query(DBTaskAssignment).join(
                DBWorkerProfile, DBTaskAssignment.worker_id == DBWorkerProfile.worker_id
            ).join(
                from ..storage.crowd_worker_database import DBPoolMembership,
                DBWorkerProfile.worker_id == DBPoolMembership.worker_id
            ).filter(
                DBPoolMembership.pool_name == self.pool_name,
                DBTaskAssignment.assigned_at >= datetime.utcnow() - timedelta(days=30)
            ).count()

        return {
            "pool_name": self.pool_name,
            "total_workers": len(workers),
            "available_workers": available_count,
            "avg_rating": round(avg_rating, 2),
            "avg_completion_rate": round(avg_completion_rate, 3),
            "total_tasks_completed": total_tasks,
            "recent_assignments_30d": recent_assignments,
            "utilization_rate": (len(workers) - available_count) / len(workers) if workers else 0
        }

    def _convert_db_worker_to_profile(self, db_worker: DBWorkerProfile) -> WorkerProfile:
        """Convert database worker to WorkerProfile object"""
        # Map availability
        availability_map = {
            "available": WorkerAvailability.AVAILABLE,
            "busy": WorkerAvailability.BUSY,
            "offline": WorkerAvailability.OFFLINE,
            "break": WorkerAvailability.SCHEDULED_BREAK,
            "lunch": WorkerAvailability.LUNCH
        }

        availability = availability_map.get(
            db_worker.current_availability,
            WorkerAvailability.OFFLINE
        )

        # Create specialization scores
        specialization_scores = {}
        if db_worker.domain_expertise:
            level_score_map = {
                "beginner": 0.3, "intermediate": 0.6, "advanced": 0.8,
                "expert": 0.9, "master": 0.95
            }
            for domain, level in db_worker.domain_expertise.items():
                specialization_scores[domain] = level_score_map.get(level.lower(), 0.5)

        return WorkerProfile(
            worker_id=db_worker.worker_id,
            name=db_worker.display_name,
            email=db_worker.email,
            skills=db_worker.technical_skills or [],
            domains=list((db_worker.domain_expertise or {}).keys()),
            expertise_levels=db_worker.domain_expertise or {},
            certifications=[],  # Could be enhanced from certification data
            timezone=db_worker.location.get("timezone", "UTC") if db_worker.location else "UTC",
            hourly_rate=db_worker.min_hourly_rate,
            max_daily_tasks=db_worker.max_tasks_per_day,
            tasks_completed=db_worker.tasks_completed,
            average_rating=db_worker.overall_rating,
            completion_rate=db_worker.completion_rate,
            average_turnaround_hours=db_worker.typical_response_time_hours,
            specialization_scores=specialization_scores,
            preferred_communication=CommunicationChannel.EMAIL,
            response_time_hours=db_worker.typical_response_time_hours,
            requires_detailed_instructions=db_worker.prefers_detailed_instructions,
            availability=availability,
            current_workload=db_worker.current_workload,
            last_active=db_worker.last_active
        )

    def _estimate_task_hours(self, task_data: Dict[str, Any], worker: DBWorkerProfile) -> float:
        """Estimate task duration based on worker profile and task complexity"""
        # Base estimate by task type
        task_type = task_data.get("type", "general")
        base_hours = {
            "accuracy_analysis": 2.0,
            "text_analysis": 1.5,
            "classification": 1.0,
            "validation": 0.5,
            "annotation": 3.0
        }.get(task_type, 1.0)

        # Adjust for worker expertise
        domain = task_data.get("domain", "general")
        if domain in (worker.domain_expertise or {}):
            expertise_level = worker.domain_expertise[domain]
            level_multiplier = {
                "beginner": 1.5, "intermediate": 1.0, "advanced": 0.8,
                "expert": 0.6, "master": 0.5
            }.get(expertise_level.lower(), 1.0)
            base_hours *= level_multiplier

        # Adjust for task complexity
        complexity = len(str(task_data.get("data", "")))
        if complexity > 5000:
            base_hours *= 1.5
        elif complexity < 1000:
            base_hours *= 0.7

        return max(0.5, base_hours)

    def _generate_instructions(self, task_data: Dict[str, Any], worker: DBWorkerProfile) -> str:
        """Generate task instructions tailored to worker profile"""
        task_type = task_data.get("type", "general")
        domain = task_data.get("domain", "general")

        instructions = f"""
Task: {task_type.replace('_', ' ').title()}
Domain: {domain.title()}

Please review the provided data and complete the analysis according to your expertise.
"""

        # Add domain-specific guidance
        if domain in (worker.domain_expertise or {}):
            level = worker.domain_expertise[domain]
            if level in ["expert", "master"]:
                instructions += f"\nNote: Your {level} level expertise in {domain} is valuable for this task."

        # Adjust detail level based on worker preference
        if worker.prefers_detailed_instructions:
            instructions += """

Detailed Requirements:
1. Analyze all provided data thoroughly
2. Apply domain-specific knowledge and best practices
3. Provide comprehensive findings with supporting evidence
4. Include confidence assessment and any limitations
5. Ask questions if any requirements are unclear

Expected deliverables:
- Comprehensive analysis report
- Key findings and insights
- Recommendations based on your expertise
- Quality confidence rating
"""
        else:
            instructions += """

Requirements:
- Complete analysis of provided data
- Clear findings and recommendations
- Confidence assessment
"""

        return instructions.strip()

    def _get_relevant_examples(self, task_data: Dict[str, Any], worker: DBWorkerProfile) -> List[Dict[str, Any]]:
        """Get relevant examples based on worker's experience level"""
        # Only provide examples for less experienced workers
        domain = task_data.get("domain", "general")
        if domain in (worker.domain_expertise or {}):
            level = worker.domain_expertise[domain]
            if level in ["expert", "master"]:
                return []  # Experts don't need examples

        # Provide basic examples for less experienced workers
        task_type = task_data.get("type", "general")
        if task_type == "accuracy_analysis":
            return [{
                "description": "Example accuracy analysis",
                "input": {"annotations": [{"label": "positive"}], "ground_truth": [{"label": "positive"}]},
                "output": {"accuracy": 1.0, "confidence": "High"}
            }]

        return []

    def _send_task_to_worker(self, assignment: TaskAssignment, worker: DBWorkerProfile):
        """Send task notification to worker (simulated)"""
        # In real implementation, this would send actual notifications
        logger.info(f"Sent task notification to {worker.display_name} for assignment {assignment.assignment_id}")


class PersistentHumanWorkerExpert(UnifiedExpert):
    """
    Enhanced human worker expert with persistent database storage.

    Maintains the same interface as HumanWorkerExpert but adds:
    - Persistent worker profiles and task assignments
    - Performance tracking and analytics
    - Scalable worker management
    - Advanced worker selection algorithms
    """

    def __init__(
        self,
        pool_name: str,
        database: Optional[CrowdWorkerDatabase] = None,
        expert_id: str = None,
        name: str = None,
        description: str = None
    ):
        # Initialize as UnifiedExpert
        super().__init__(
            expert_id=expert_id or f"persistent_human_{pool_name}",
            name=name or f"Persistent Human Workers - {pool_name.title()}",
            description=description or f"Database-backed human workers pool: {pool_name}",
            expert_type=ExpertType.QUALITY_ANALYSIS,
            capabilities=[ExpertCapability.ACCURACY_ANALYSIS, ExpertCapability.TEXT_ANALYSIS],
            domains=["general", "quality", "annotation", "medical", "legal"]
        )

        # Initialize database
        self.db = database or CrowdWorkerDatabase("persistent_crowd_workers.db")
        self.worker_pool = PersistentHumanWorkerPool(pool_name, self.db)

        # Configuration
        self.polling_interval_seconds = 30
        self.max_wait_time_hours = 48
        self.provide_immediate_estimates = True
        self.auto_timeout_enabled = True

        # Track active assignments
        self.pending_assignments: Dict[str, str] = {}  # task_id -> assignment_id

        logger.info(f"Initialized PersistentHumanWorkerExpert for pool {pool_name}")

    async def process(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """Process task using persistent human workers"""
        start_time = datetime.now()
        task_id = task.get("task_id", str(uuid.uuid4()))

        logger.info(f"Processing task {task_id} with persistent human workers")

        try:
            # Find available workers
            required_skills = self._extract_required_skills(task)
            required_domains = [task.get("domain", "general")]

            available_workers = self.worker_pool.get_available_workers(
                required_skills=required_skills,
                required_domains=required_domains
            )

            if not available_workers:
                return {
                    "output": {
                        "error": "No qualified human workers available",
                        "pool_stats": self.worker_pool.get_pool_statistics()
                    },
                    "confidence": 0.0,
                    "metadata": {
                        "worker_type": "persistent_human",
                        "pool_name": self.worker_pool.pool_name,
                        "processing_time_ms": int((datetime.now() - start_time).total_seconds() * 1000)
                    }
                }

            # Select best worker
            selected_worker = available_workers[0]

            # Create processing context
            context = ProcessingContext(
                request_id=task_id,
                timeout_seconds=int(self.max_wait_time_hours * 3600),
                min_confidence=0.6
            )

            # Assign task
            assignment = self.worker_pool.assign_task(
                worker_id=selected_worker.worker_id,
                task_data=task,
                context=context
            )

            # Track assignment
            self.pending_assignments[task_id] = assignment.assignment_id

            # Provide immediate response
            estimated_completion = datetime.now() + timedelta(hours=assignment.estimated_hours)

            result = {
                "output": {
                    "status": "assigned_to_human_worker",
                    "worker_name": selected_worker.name,
                    "assignment_id": assignment.assignment_id,
                    "estimated_completion": estimated_completion.isoformat(),
                    "estimated_hours": assignment.estimated_hours,
                    "worker_rating": selected_worker.average_rating,
                    "worker_expertise": selected_worker.expertise_levels,
                    "tracking_available": True
                },
                "confidence": self._estimate_worker_confidence(selected_worker, task),
                "metadata": {
                    "worker_type": "persistent_human",
                    "worker_id": selected_worker.worker_id,
                    "pool_name": self.worker_pool.pool_name,
                    "assignment_id": assignment.assignment_id,
                    "processing_mode": "async_persistent_human",
                    "database_backed": True
                }
            }

            # Start background monitoring
            asyncio.create_task(self._monitor_assignment(assignment.assignment_id))

            return result

        except Exception as e:
            logger.error(f"Persistent human worker processing failed: {e}")
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            return {
                "output": {
                    "error": f"Persistent human worker processing failed: {str(e)}",
                    "pool_stats": self.worker_pool.get_pool_statistics()
                },
                "confidence": 0.0,
                "metadata": {
                    "worker_type": "persistent_human",
                    "pool_name": self.worker_pool.pool_name,
                    "processing_time_ms": int(processing_time),
                    "error": str(e)
                }
            }

    async def check_assignment_status(self, assignment_id: str) -> Dict[str, Any]:
        """Check assignment status using database"""
        status = self.worker_pool.get_assignment_status(assignment_id)
        if not status:
            return {"error": "Assignment not found"}
        return status

    async def _monitor_assignment(self, assignment_id: str):
        """Background monitoring of assignment with database updates"""
        logger.info(f"Starting background monitoring for assignment {assignment_id}")

        # Monitor until completion
        while True:
            await asyncio.sleep(self.polling_interval_seconds)

            status = self.worker_pool.get_assignment_status(assignment_id)
            if not status:
                logger.warning(f"Assignment {assignment_id} not found")
                break

            if status["status"] in ["completed", "cancelled"]:
                logger.info(f"Assignment {assignment_id} completed with status: {status['status']}")
                break

            # Simulate progress updates (in real implementation, workers would update status)
            # This could be enhanced with webhooks or worker portal integration

    def get_worker_pool_stats(self) -> Dict[str, Any]:
        """Get comprehensive worker pool statistics"""
        return self.worker_pool.get_pool_statistics()

    def get_available_workers_info(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Get information about available workers"""
        workers = self.worker_pool.get_available_workers(limit=limit)

        worker_info = []
        for worker in workers:
            worker_info.append({
                "worker_id": worker.worker_id,
                "name": worker.name,
                "rating": worker.average_rating,
                "completion_rate": worker.completion_rate,
                "tasks_completed": worker.tasks_completed,
                "hourly_rate": worker.hourly_rate,
                "skills": worker.skills[:5],  # Top 5 skills
                "domains": worker.domains,
                "specialization_scores": worker.specialization_scores,
                "current_workload": worker.current_workload,
                "availability": worker.availability.value
            })

        return worker_info

    def add_worker_performance_record(self, worker_id: str, performance_data: Dict[str, Any]):
        """Add performance record for a worker"""
        self.db.add_performance_record(worker_id, performance_data)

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
            if domain == "medical":
                base_skills.extend(["healthcare", "clinical_knowledge"])
            elif domain == "legal":
                base_skills.extend(["legal_analysis", "compliance"])

        return base_skills

    def _estimate_worker_confidence(self, worker: WorkerProfile, task: Dict[str, Any]) -> float:
        """Estimate worker confidence based on profile and task match"""
        base_confidence = worker.average_rating / 5.0

        # Adjust for domain expertise
        domain = task.get("domain", "general")
        if domain in worker.specialization_scores:
            domain_expertise = worker.specialization_scores[domain]
            base_confidence = (base_confidence + domain_expertise) / 2

        # Adjust for workload
        workload_factor = 1.0 - (worker.current_workload / 10.0)
        base_confidence *= max(0.5, workload_factor)

        return max(0.3, min(0.95, base_confidence))


# Utility functions for creating persistent worker experts

def create_persistent_human_worker_expert(
    pool_name: str,
    database_path: str = "persistent_crowd_workers.db",
    populate_workers: bool = False,
    num_workers: int = 50
) -> PersistentHumanWorkerExpert:
    """
    Create a persistent human worker expert with optional worker population

    Args:
        pool_name: Name of the worker pool
        database_path: Path to SQLite database
        populate_workers: Whether to populate with fake workers
        num_workers: Number of workers to generate if populating

    Returns:
        Configured PersistentHumanWorkerExpert
    """
    # Initialize database
    db = CrowdWorkerDatabase(database_path)

    # Populate with workers if requested
    if populate_workers:
        populator = DatabasePopulator(db)

        # Generate workers
        stats = populator.populate_with_faker(num_workers)
        logger.info(f"Generated {stats['successfully_added']} workers")

        # Create sample pools
        pools = populator.create_sample_pools()

        # Assign workers to pools
        assignments = populator.assign_workers_to_pools()
        logger.info(f"Created {len(pools)} pools with {sum(assignments.values())} assignments")

    # Create expert
    expert = PersistentHumanWorkerExpert(
        pool_name=pool_name,
        database=db,
        expert_id=f"persistent_{pool_name}",
        name=f"Persistent Human Workers - {pool_name.title()}",
        description=f"Database-backed human worker pool with persistent storage"
    )

    return expert


if __name__ == "__main__":
    # Demo the persistent human worker adapter
    expert = create_persistent_human_worker_expert(
        pool_name="medical_quality",
        populate_workers=True,
        num_workers=20
    )

    print(f"Created persistent expert with pool: {expert.worker_pool.pool_name}")
    print(f"Pool stats: {expert.get_worker_pool_stats()}")
    print(f"Available workers: {len(expert.get_available_workers_info())}")