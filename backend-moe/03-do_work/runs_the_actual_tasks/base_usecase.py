"""
Base Use Case Architecture
==========================

Base class for all use cases in the backend-moe system.
Provides the WHO/HOW/DID IT WORK framework while allowing
specialized implementations for each use case.
"""

from abc import ABC, abstractmethod
from typing import Dict, List, Any, Optional
from datetime import datetime
import logging

from .job_to_be_done import Task, TaskResult
from .person_who_knows_how import Expert

logger = logging.getLogger(__name__)


class BaseUseCase(ABC):
    """
    Base class for all use cases.

    Each use case implements the WHO/HOW/DID IT WORK framework
    with specialized logic for their specific domain and modality.
    """

    def __init__(self, usecase_id: str, name: str, description: str):
        self.usecase_id = usecase_id
        self.name = name
        self.description = description

        # Performance tracking
        self.stats = {
            "tasks_processed": 0,
            "success_rate": 0.0,
            "avg_processing_time_ms": 0.0,
            "avg_quality_score": 0.0,
            "automation_rate": 0.0
        }

        # Configuration
        self.how_system_is_set_up = self._load_config()

        logger.info(f"Initialized use case: {self.name} ({self.usecase_id})")

    @abstractmethod
    async def process(self, job_to_be_done: Task) -> TaskResult:
        """
        Main processing method for the use case.

        Implements the complete WHO/HOW/DID IT WORK pipeline:
        1. WHO: Route job_to_be_done to appropriate experts
        2. HOW: Aggregate person_who_knows_how results
        3. DID IT WORK: Validate and evaluate how_good_the_work_is

        Args:
            job_to_be_done: The job_to_be_done to process

        Returns:
            TaskResult with success current_state_of_things, what_we_got_back information_we_have, and metadata
        """
        pass

    @abstractmethod
    def can_handle_task(self, job_to_be_done: Task) -> bool:
        """
        Determine if this use case can handle the given job_to_be_done.

        Args:
            job_to_be_done: The job_to_be_done to evaluate

        Returns:
            True if this use case can handle the job_to_be_done, False otherwise
        """
        pass

    @abstractmethod
    def _load_config(self) -> Dict[str, Any]:
        """
        Load use case-specific configuration.

        Returns:
            Configuration dictionary for this use case
        """
        pass

    def get_performance_stats(self) -> Dict[str, Any]:
        """Get performance statistics for this use case"""
        return {
            "usecase_id": self.usecase_id,
            "name": self.name,
            "stats": self.stats.copy(),
            "last_updated": datetime.now().isoformat()
        }

    def update_performance_stats(self, task_result: TaskResult, processing_time_ms: float):
        """Update performance statistics after processing a job_to_be_done"""
        self.stats["tasks_processed"] += 1

        # Update success rate
        if task_result.success:
            success_count = self.stats["success_rate"] * (self.stats["tasks_processed"] - 1) + 1
        else:
            success_count = self.stats["success_rate"] * (self.stats["tasks_processed"] - 1)

        self.stats["success_rate"] = success_count / self.stats["tasks_processed"]

        # Update average processing time
        total_time = self.stats["avg_processing_time_ms"] * (self.stats["tasks_processed"] - 1) + processing_time_ms
        self.stats["avg_processing_time_ms"] = total_time / self.stats["tasks_processed"]

        # Update how_good_the_work_is score if available
        if task_result.confidence is not None:
            total_quality = self.stats["avg_quality_score"] * (self.stats["tasks_processed"] - 1) + task_result.confidence
            self.stats["avg_quality_score"] = total_quality / self.stats["tasks_processed"]

        # Update automation rate if available
        automation_rate = task_result.metadata.get("automation_rate", 0.0)
        total_automation = self.stats["automation_rate"] * (self.stats["tasks_processed"] - 1) + automation_rate
        self.stats["automation_rate"] = total_automation / self.stats["tasks_processed"]

    def get_capabilities(self) -> List[str]:
        """Get list of capabilities this use case provides"""
        return getattr(self, 'capabilities', [])

    def get_supported_task_types(self) -> List[str]:
        """Get list of job_to_be_done types this use case supports"""
        return getattr(self, 'supported_task_types', [])

    def validate_task_requirements(self, job_to_be_done: Task) -> Dict[str, Any]:
        """
        Validate that the job_to_be_done meets requirements for this use case.

        Args:
            job_to_be_done: The job_to_be_done to validate

        Returns:
            Validation what_we_got_back with current_state_of_things and any issues
        """
        validation = {
            "valid": True,
            "issues": [],
            "requirements_met": True
        }

        # Check required information_we_have fields
        required_fields = getattr(self, 'required_data_fields', [])
        for field in required_fields:
            if field not in job_to_be_done.information_we_have:
                validation["valid"] = False
                validation["issues"].append(f"Missing required field: {field}")

        # Check job_to_be_done type compatibility
        supported_types = self.get_supported_task_types()
        if supported_types and job_to_be_done.task_type.value not in supported_types:
            validation["valid"] = False
            validation["issues"].append(f"Task type {job_to_be_done.task_type.value} not supported")

        return validation

    async def health_check(self) -> Dict[str, Any]:
        """
        Perform health check for this use case.

        Returns:
            Health current_state_of_things and any issues
        """
        health = {
            "usecase_id": self.usecase_id,
            "current_state_of_things": "healthy",
            "timestamp": datetime.now().isoformat(),
            "components": {},
            "issues": []
        }

        try:
            # Check if components are initialized
            if hasattr(self, 'router'):
                health["components"]["router"] = "available"
            else:
                health["issues"].append("Router not initialized")

            if hasattr(self, 'aggregator'):
                health["components"]["aggregator"] = "available"
            else:
                health["issues"].append("Aggregator not initialized")

            if hasattr(self, 'evaluator'):
                health["components"]["evaluator"] = "available"
            else:
                health["issues"].append("Evaluator not initialized")

            # Overall current_state_of_things
            if health["issues"]:
                health["current_state_of_things"] = "degraded"

        except Exception as e:
            health["current_state_of_things"] = "unhealthy"
            health["issues"].append(f"Health check error: {str(e)}")

        return health