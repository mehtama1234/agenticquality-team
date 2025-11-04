"""
Use Case Registry
=================

Central registry for discovering and routing tasks to appropriate use cases.
Much simpler than the domain-modality matrix approach.
"""

import logging
from typing import Dict, List, Optional, Type
from dataclasses import dataclass

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from core.base_usecase import BaseUseCase
from core.task import Task

logger = logging.getLogger(__name__)


@dataclass
class UseCaseRegistration:
    """Registration entry for a use case"""
    usecase_id: str
    usecase_class: Type[BaseUseCase]
    name: str
    description: str
    supported_task_types: List[str]
    capabilities: List[str]
    maintainer: str
    version: str
    status: str  # active, experimental, deprecated


class UseCaseRegistry:
    """
    Central registry for use cases.

    Much simpler than domain-modality matrix - just route tasks to
    the appropriate use case based on task characteristics.
    """

    _usecases: Dict[str, UseCaseRegistration] = {}
    _instances: Dict[str, BaseUseCase] = {}

    @classmethod
    def register_usecase(cls,
                        usecase_id: str,
                        usecase_class: Type[BaseUseCase],
                        name: str,
                        description: str,
                        supported_task_types: List[str],
                        capabilities: List[str],
                        maintainer: str,
                        version: str = "1.0.0",
                        status: str = "active") -> None:
        """
        Register a new use case.

        Args:
            usecase_id: Unique identifier for the use case
            usecase_class: The use case class to instantiate
            name: Human-readable name
            description: Description of what this use case does
            supported_task_types: List of task types this use case handles
            capabilities: List of capabilities this use case provides
            maintainer: Developer/team responsible for this use case
            version: Version of the use case
            status: Current status (active, experimental, deprecated)
        """
        if usecase_id in cls._usecases:
            logger.warning(f"Overriding existing use case: {usecase_id}")

        registration = UseCaseRegistration(
            usecase_id=usecase_id,
            usecase_class=usecase_class,
            name=name,
            description=description,
            supported_task_types=supported_task_types,
            capabilities=capabilities,
            maintainer=maintainer,
            version=version,
            status=status
        )

        cls._usecases[usecase_id] = registration
        logger.info(f"Registered use case: {name} ({usecase_id}) by {maintainer}")

    @classmethod
    def get_usecase(cls, usecase_id: str) -> Optional[BaseUseCase]:
        """
        Get use case instance by ID.

        Creates instance if it doesn't exist, returns cached instance otherwise.
        """
        # Return cached instance if available
        if usecase_id in cls._instances:
            return cls._instances[usecase_id]

        # Create new instance if registration exists
        if usecase_id in cls._usecases:
            registration = cls._usecases[usecase_id]

            if registration.status != "active":
                logger.warning(f"Use case {registration.name} has status: {registration.status}")

            try:
                instance = registration.usecase_class()
                cls._instances[usecase_id] = instance
                logger.info(f"Created use case instance: {registration.name}")
                return instance

            except Exception as e:
                logger.error(f"Failed to create use case instance for {registration.name}: {e}")
                return None

        # No use case found
        logger.warning(f"No use case found with ID: {usecase_id}")
        return None

    @classmethod
    def route_task_to_usecase(cls, task: Task) -> Optional[BaseUseCase]:
        """
        Automatically route a task to the appropriate use case.

        Much simpler than domain-modality routing - just check which
        use case can handle the task.
        """
        logger.info(f"Routing task {task.task_id} to appropriate use case")

        # Check for explicit use case specification
        if "usecase" in task.metadata:
            explicit_usecase_id = task.metadata["usecase"]
            usecase = cls.get_usecase(explicit_usecase_id)
            if usecase:
                logger.info(f"Using explicitly specified use case: {explicit_usecase_id}")
                return usecase

        # Try each active use case to see which can handle the task
        for usecase_id, registration in cls._usecases.items():
            if registration.status != "active":
                continue

            try:
                usecase_instance = cls.get_usecase(usecase_id)
                if usecase_instance and usecase_instance.can_handle_task(task):
                    logger.info(f"Routed task {task.task_id} to use case: {registration.name}")
                    return usecase_instance

            except Exception as e:
                logger.error(f"Error checking use case {usecase_id} for task {task.task_id}: {e}")
                continue

        # No suitable use case found
        logger.warning(f"No use case found for task {task.task_id}")
        return None

    @classmethod
    def list_usecases(cls) -> List[UseCaseRegistration]:
        """List all registered use cases"""
        return list(cls._usecases.values())

    @classmethod
    def list_active_usecases(cls) -> List[UseCaseRegistration]:
        """List only active use cases"""
        return [reg for reg in cls._usecases.values() if reg.status == "active"]

    @classmethod
    def list_usecases_by_maintainer(cls, maintainer: str) -> List[UseCaseRegistration]:
        """List use cases maintained by a specific developer/team"""
        return [reg for reg in cls._usecases.values() if reg.maintainer == maintainer]

    @classmethod
    def get_usecase_by_capability(cls, capability: str) -> List[UseCaseRegistration]:
        """Find use cases that provide a specific capability"""
        return [reg for reg in cls._usecases.values() if capability in reg.capabilities]

    @classmethod
    def get_registry_status(cls) -> Dict[str, any]:
        """Get status overview of all use cases"""
        status_counts = {}
        capability_coverage = {}
        maintainer_counts = {}

        for registration in cls._usecases.values():
            # Status counts
            status = registration.status
            status_counts[status] = status_counts.get(status, 0) + 1

            # Capability coverage
            for capability in registration.capabilities:
                if capability not in capability_coverage:
                    capability_coverage[capability] = []
                capability_coverage[capability].append(registration.usecase_id)

            # Maintainer counts
            maintainer = registration.maintainer
            maintainer_counts[maintainer] = maintainer_counts.get(maintainer, 0) + 1

        return {
            "total_usecases": len(cls._usecases),
            "status_breakdown": status_counts,
            "capability_coverage": capability_coverage,
            "maintainer_distribution": maintainer_counts,
            "active_usecases": len([r for r in cls._usecases.values() if r.status == "active"])
        }

    @classmethod
    def health_check_all_usecases(cls) -> Dict[str, Dict[str, any]]:
        """Run health checks on all active use cases"""
        health_results = {}

        for usecase_id, registration in cls._usecases.items():
            if registration.status != "active":
                continue

            try:
                usecase_instance = cls.get_usecase(usecase_id)
                if usecase_instance:
                    # Run health check asynchronously in real implementation
                    health_results[usecase_id] = {
                        "status": "healthy",  # Placeholder
                        "name": registration.name,
                        "maintainer": registration.maintainer
                    }
                else:
                    health_results[usecase_id] = {
                        "status": "unhealthy",
                        "error": "Failed to create instance"
                    }

            except Exception as e:
                health_results[usecase_id] = {
                    "status": "unhealthy",
                    "error": str(e)
                }

        return health_results

    @classmethod
    def clear_registry(cls) -> None:
        """Clear all registrations (for testing)"""
        cls._usecases.clear()
        cls._instances.clear()
        logger.info("Cleared use case registry")


# Convenience functions for registration

def register_video_annotation_usecase():
    """Register the video annotation use case"""
    from usecases.video_annotation import VideoAnnotationUseCase

    UseCaseRegistry.register_usecase(
        usecase_id="video_annotation",
        usecase_class=VideoAnnotationUseCase,
        name="Video Annotation Pipeline",
        description="Security footage annotation with behavior detection and quality validation",
        supported_task_types=["video_annotation", "security_analysis", "behavior_detection", "surveillance_analysis"],
        capabilities=["video_analysis", "bbox_annotation", "temporal_tracking", "behavior_classification", "crowd_analysis", "quality_validation"],
        maintainer="video_annotation_team",
        version="1.0.0",
        status="active"
    )


def register_all_available_usecases():
    """Register all available use cases"""
    # Register the video annotation use case
    register_video_annotation_usecase()

    # Future use cases would be registered here:
    # register_medical_text_usecase()
    # register_legal_document_usecase()
    # register_audio_transcription_usecase()
    # etc.

    logger.info("Registered all available use cases")


# Auto-register use cases when module is imported
register_all_available_usecases()