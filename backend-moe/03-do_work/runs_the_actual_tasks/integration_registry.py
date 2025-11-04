"""
Integration Registry System
===========================

Central registry for managing domain-modality integrations.
Allows clean registration of new combinations and provides
routing to appropriate integration processors.
"""

from typing import Dict, List, Type, Optional, Tuple
import logging
from dataclasses import dataclass

from ..domains.base.domain import DomainType, BaseDomainProcessor
from ..modalities.base.modality import ModalityType, BaseModalityProcessor
from ..integrations.base.integration import DomainModalityIntegration
from ..core.task import Task

logger = logging.getLogger(__name__)


@dataclass
class IntegrationRegistration:
    """Registration entry for a domain-modality integration"""
    domain_type: DomainType
    modality_type: ModalityType
    integration_class: Type[DomainModalityIntegration]
    name: str
    description: str
    supported_task_types: List[str]
    maintainer: str  # Developer responsible for this integration
    version: str
    status: str  # active, experimental, deprecated


class IntegrationRegistry:
    """
    Central registry for domain-modality integrations.

    This enables the clean architecture where individual developers
    can focus on specific domain-modality combinations while
    the system handles routing and coordination automatically.
    """

    _integrations: Dict[Tuple[DomainType, ModalityType], IntegrationRegistration] = {}
    _instances: Dict[Tuple[DomainType, ModalityType], DomainModalityIntegration] = {}

    @classmethod
    def register_integration(cls,
                           domain_type: DomainType,
                           modality_type: ModalityType,
                           integration_class: Type[DomainModalityIntegration],
                           name: str,
                           description: str,
                           supported_task_types: List[str],
                           maintainer: str,
                           version: str = "1.0.0",
                           status: str = "active") -> None:
        """
        Register a new domain-modality integration.

        Args:
            domain_type: The domain this integration handles
            modality_type: The modality this integration processes
            integration_class: The integration class to instantiate
            name: Human-readable name for the integration
            description: Description of what this integration does
            supported_task_types: List of task types this integration can handle
            maintainer: Developer/team responsible for maintaining this integration
            version: Version of the integration
            status: Current status (active, experimental, deprecated)
        """
        key = (domain_type, modality_type)

        if key in cls._integrations:
            logger.warning(f"Overriding existing integration for {domain_type.value}+{modality_type.value}")

        registration = IntegrationRegistration(
            domain_type=domain_type,
            modality_type=modality_type,
            integration_class=integration_class,
            name=name,
            description=description,
            supported_task_types=supported_task_types,
            maintainer=maintainer,
            version=version,
            status=status
        )

        cls._integrations[key] = registration
        logger.info(f"Registered integration: {name} ({domain_type.value}+{modality_type.value}) by {maintainer}")

    @classmethod
    def get_integration(cls,
                       domain_type: DomainType,
                       modality_type: ModalityType) -> Optional[DomainModalityIntegration]:
        """
        Get integration instance for domain-modality combination.

        Creates instance if it doesn't exist, returns cached instance otherwise.
        """
        key = (domain_type, modality_type)

        # Return cached instance if available
        if key in cls._instances:
            return cls._instances[key]

        # Create new instance if registration exists
        if key in cls._integrations:
            registration = cls._integrations[key]

            if registration.status != "active":
                logger.warning(f"Integration {registration.name} has status: {registration.status}")

            try:
                instance = registration.integration_class()
                cls._instances[key] = instance
                logger.info(f"Created integration instance: {registration.name}")
                return instance

            except Exception as e:
                logger.error(f"Failed to create integration instance for {registration.name}: {e}")
                return None

        # No integration found
        logger.warning(f"No integration found for {domain_type.value}+{modality_type.value}")
        return None

    @classmethod
    def route_task_to_integration(cls, task: Task) -> Optional[DomainModalityIntegration]:
        """
        Automatically route a task to the appropriate integration.

        Analyzes task to determine domain and modality, then returns
        the appropriate integration instance.
        """
        # Determine domain from task
        domain_type = cls._determine_domain_type(task)
        if not domain_type:
            logger.error(f"Could not determine domain type for task {task.task_id}")
            return None

        # Determine modality from task
        modality_type = cls._determine_modality_type(task)
        if not modality_type:
            logger.error(f"Could not determine modality type for task {task.task_id}")
            return None

        # Get integration
        integration = cls.get_integration(domain_type, modality_type)
        if integration:
            logger.info(f"Routed task {task.task_id} to {domain_type.value}+{modality_type.value} integration")

        return integration

    @classmethod
    def list_integrations(cls) -> List[IntegrationRegistration]:
        """List all registered integrations"""
        return list(cls._integrations.values())

    @classmethod
    def list_integrations_by_domain(cls, domain_type: DomainType) -> List[IntegrationRegistration]:
        """List integrations for a specific domain"""
        return [reg for reg in cls._integrations.values() if reg.domain_type == domain_type]

    @classmethod
    def list_integrations_by_modality(cls, modality_type: ModalityType) -> List[IntegrationRegistration]:
        """List integrations for a specific modality"""
        return [reg for reg in cls._integrations.values() if reg.modality_type == modality_type]

    @classmethod
    def list_integrations_by_maintainer(cls, maintainer: str) -> List[IntegrationRegistration]:
        """List integrations maintained by a specific developer/team"""
        return [reg for reg in cls._integrations.values() if reg.maintainer == maintainer]

    @classmethod
    def get_integration_status(cls) -> Dict[str, any]:
        """Get status overview of all integrations"""
        status_counts = {}
        domain_coverage = {}
        modality_coverage = {}

        for registration in cls._integrations.values():
            # Status counts
            status = registration.status
            status_counts[status] = status_counts.get(status, 0) + 1

            # Domain coverage
            domain = registration.domain_type.value
            if domain not in domain_coverage:
                domain_coverage[domain] = []
            domain_coverage[domain].append(registration.modality_type.value)

            # Modality coverage
            modality = registration.modality_type.value
            if modality not in modality_coverage:
                modality_coverage[modality] = []
            modality_coverage[modality].append(registration.domain_type.value)

        return {
            "total_integrations": len(cls._integrations),
            "status_breakdown": status_counts,
            "domain_coverage": domain_coverage,
            "modality_coverage": modality_coverage,
            "active_integrations": len([r for r in cls._integrations.values() if r.status == "active"])
        }

    @classmethod
    def validate_integration_coverage(cls) -> Dict[str, List[str]]:
        """
        Validate integration coverage and identify gaps.

        Returns missing combinations that might need implementation.
        """
        all_domains = set(DomainType)
        all_modalities = set(ModalityType)
        registered_combinations = set(cls._integrations.keys())

        # Find all possible combinations
        all_combinations = {(d, m) for d in all_domains for m in all_modalities}

        # Identify missing combinations
        missing_combinations = all_combinations - registered_combinations

        # Categorize missing combinations
        gaps = {
            "high_priority": [],  # Common combinations that should exist
            "medium_priority": [],  # Useful combinations
            "low_priority": []  # Rare combinations
        }

        # High priority gaps (common domain-modality pairs)
        high_priority_pairs = [
            (DomainType.MEDICAL, ModalityType.TEXT),
            (DomainType.MEDICAL, ModalityType.IMAGE),
            (DomainType.LEGAL, ModalityType.TEXT),
            (DomainType.LEGAL, ModalityType.DOCUMENT),
            (DomainType.ANNOTATION, ModalityType.TEXT),
            (DomainType.ANNOTATION, ModalityType.VIDEO),
            (DomainType.ANNOTATION, ModalityType.AUDIO),
            (DomainType.ANNOTATION, ModalityType.IMAGE)
        ]

        for combination in missing_combinations:
            domain, modality = combination
            combination_str = f"{domain.value}+{modality.value}"

            if combination in high_priority_pairs:
                gaps["high_priority"].append(combination_str)
            elif domain in [DomainType.MEDICAL, DomainType.LEGAL, DomainType.ANNOTATION]:
                gaps["medium_priority"].append(combination_str)
            else:
                gaps["low_priority"].append(combination_str)

        return gaps

    @classmethod
    def _determine_domain_type(cls, task: Task) -> Optional[DomainType]:
        """
        Determine domain type from task characteristics.

        Uses task metadata, type, and data to infer the appropriate domain.
        """
        # Check explicit domain specification
        if "domain" in task.metadata:
            domain_str = task.metadata["domain"]
            try:
                return DomainType(domain_str)
            except ValueError:
                pass

        # Check task type for domain hints
        task_type_str = task.task_type.value.lower()

        if any(keyword in task_type_str for keyword in ["medical", "health", "diagnosis", "patient"]):
            return DomainType.MEDICAL

        if any(keyword in task_type_str for keyword in ["legal", "compliance", "regulation", "contract"]):
            return DomainType.LEGAL

        if any(keyword in task_type_str for keyword in ["annotation", "labeling", "tagging", "classification"]):
            return DomainType.ANNOTATION

        if any(keyword in task_type_str for keyword in ["finance", "trading", "investment", "market"]):
            return DomainType.FINANCE

        if any(keyword in task_type_str for keyword in ["education", "learning", "teaching", "curriculum"]):
            return DomainType.EDUCATION

        if any(keyword in task_type_str for keyword in ["moderation", "content_review", "policy"]):
            return DomainType.CONTENT_MODERATION

        if any(keyword in task_type_str for keyword in ["research", "analysis", "investigation"]):
            return DomainType.RESEARCH

        # Default fallback - could be made more sophisticated
        return DomainType.ANNOTATION

    @classmethod
    def _determine_modality_type(cls, task: Task) -> Optional[ModalityType]:
        """
        Determine modality type from task data.

        Analyzes task data to determine the primary modality being processed.
        """
        task_data = task.data

        # Check explicit modality specification
        if "modality" in task.metadata:
            modality_str = task.metadata["modality"]
            try:
                return ModalityType(modality_str)
            except ValueError:
                pass

        # Analyze task data for modality indicators
        video_indicators = ["video_path", "video_url", "mp4", "avi", "mov", "frames"]
        audio_indicators = ["audio_path", "audio_url", "wav", "mp3", "speech", "sound"]
        image_indicators = ["image_path", "image_url", "jpg", "png", "jpeg", "photo"]
        document_indicators = ["document_path", "pdf_path", "doc", "docx", "pdf"]
        text_indicators = ["text", "content", "message", "description"]

        # Check for video
        if any(indicator in str(task_data).lower() for indicator in video_indicators):
            return ModalityType.VIDEO

        # Check for audio
        if any(indicator in str(task_data).lower() for indicator in audio_indicators):
            return ModalityType.AUDIO

        # Check for images
        if any(indicator in str(task_data).lower() for indicator in image_indicators):
            return ModalityType.IMAGE

        # Check for documents
        if any(indicator in str(task_data).lower() for indicator in document_indicators):
            return ModalityType.DOCUMENT

        # Check for structured data
        if any(key in task_data for key in ["csv", "json", "database", "table", "rows"]):
            return ModalityType.STRUCTURED_DATA

        # Check for multimodal (multiple modality indicators)
        modality_count = 0
        if any(indicator in str(task_data).lower() for indicator in video_indicators):
            modality_count += 1
        if any(indicator in str(task_data).lower() for indicator in audio_indicators):
            modality_count += 1
        if any(indicator in str(task_data).lower() for indicator in image_indicators):
            modality_count += 1

        if modality_count > 1:
            return ModalityType.MULTIMODAL

        # Default to text
        return ModalityType.TEXT

    @classmethod
    def clear_registry(cls) -> None:
        """Clear all registrations (for testing)"""
        cls._integrations.clear()
        cls._instances.clear()
        logger.info("Cleared integration registry")


# Convenience functions for easier registration

def register_annotation_video_integration():
    """Register the annotation video integration"""
    from ..integrations.annotation_video.annotation_video_integration import AnnotationVideoIntegration

    IntegrationRegistry.register_integration(
        domain_type=DomainType.ANNOTATION,
        modality_type=ModalityType.VIDEO,
        integration_class=AnnotationVideoIntegration,
        name="Video Annotation Pipeline",
        description="Security footage annotation with behavior detection and quality validation",
        supported_task_types=["video_annotation", "security_analysis", "behavior_detection"],
        maintainer="annotation_team",
        version="1.0.0",
        status="active"
    )


def register_all_available_integrations():
    """Register all available integrations"""
    # Register the video annotation integration
    register_annotation_video_integration()

    # Future integrations would be registered here:
    # register_medical_text_integration()
    # register_legal_document_integration()
    # register_annotation_audio_integration()
    # etc.

    logger.info("Registered all available integrations")


# Auto-register integrations when module is imported
register_all_available_integrations()