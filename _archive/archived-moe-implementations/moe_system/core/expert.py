"""
Expert Definition - Clean Expert Abstractions
=============================================

Base expert classes and capabilities for the MoE system.
Simple to extend for development teams.
"""

from typing import Dict, List, Any, Optional, Set
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from abc import ABC, abstractmethod
import asyncio

from .task import Task

class ExpertCapability(Enum):
    """Standard expert capabilities across domains"""
    # Content processing
    TEXT_ANALYSIS = "text_analysis"
    DOCUMENT_PARSING = "document_parsing"
    DATA_EXTRACTION = "data_extraction"
    CONTENT_GENERATION = "content_generation"

    # Domain-specific
    MEDICAL_ANALYSIS = "medical_analysis"
    LEGAL_ANALYSIS = "legal_analysis"
    FINANCIAL_ANALYSIS = "financial_analysis"
    ENTERTAINMENT_ANALYSIS = "entertainment_analysis"

    # Quality and validation
    QUALITY_ASSESSMENT = "quality_assessment"
    COMPLIANCE_CHECKING = "compliance_checking"
    ACCURACY_VALIDATION = "accuracy_validation"
    SAFETY_VALIDATION = "safety_validation"

    # Technical
    DATA_TRANSFORMATION = "data_transformation"
    WORKFLOW_ORCHESTRATION = "workflow_orchestration"
    REAL_TIME_PROCESSING = "real_time_processing"
    PATTERN_DETECTION = "pattern_detection"

class ExpertStatus(Enum):
    """Expert availability status"""
    AVAILABLE = "available"
    BUSY = "busy"
    OFFLINE = "offline"
    MAINTENANCE = "maintenance"

@dataclass
class ExpertMetrics:
    """Performance metrics for experts"""
    total_tasks: int = 0
    successful_tasks: int = 0
    average_processing_time: float = 0.0
    average_confidence: float = 0.0
    average_quality_score: float = 0.0
    last_updated: datetime = field(default_factory=datetime.now)

    @property
    def success_rate(self) -> float:
        """Calculate success rate"""
        if self.total_tasks == 0:
            return 0.0
        return self.successful_tasks / self.total_tasks

class Expert(ABC):
    """
    Base Expert class - Simple to extend for teams

    Example:
    -------
    class MyDocumentExpert(Expert):
        def __init__(self):
            super().__init__(
                id="document_expert_v1",
                name="Document Analysis Expert",
                capabilities=[ExpertCapability.DOCUMENT_PARSING, ExpertCapability.TEXT_ANALYSIS]
            )

        async def _execute_task(self, task: Task) -> Dict[str, Any]:
            # Your expert logic here
            return {"analysis": "...", "confidence": 0.95}
    """

    def __init__(self,
                 id: str,
                 name: str,
                 capabilities: List[ExpertCapability],
                 supported_domains: Optional[List[str]] = None,
                 version: str = "1.0.0"):
        self.id = id
        self.name = name
        self.capabilities = capabilities
        self.supported_domains = supported_domains or ["general"]
        self.version = version

        # System-managed fields
        self.status = ExpertStatus.AVAILABLE
        self.metrics = ExpertMetrics()
        self.created_at = datetime.now()

        # Performance tracking
        self.performance_score = 0.8  # Starting score
        self.load_factor = 0.0  # Current load (0.0 to 1.0)

    @abstractmethod
    async def _execute_task(self, task: Task) -> Dict[str, Any]:
        """
        Execute a task - Implement this method in your expert

        Args:
            task: The task to execute

        Returns:
            Dict with at minimum:
            {
                "output": {...},  # Your expert's output
                "confidence": 0.85,  # Confidence in result (0.0 to 1.0)
                "processing_time_ms": 1500  # Optional processing time
            }
        """
        pass

    async def execute(self, task: Task) -> Dict[str, Any]:
        """
        Public execution method - Handles metrics and error handling
        """
        if self.status != ExpertStatus.AVAILABLE:
            raise RuntimeError(f"Expert {self.id} is not available (status: {self.status.value})")

        start_time = datetime.now()
        self.status = ExpertStatus.BUSY

        try:
            # Execute the actual task
            result = await self._execute_task(task)

            # Ensure required fields
            if "confidence" not in result:
                result["confidence"] = 0.5  # Default confidence

            # Calculate processing time
            processing_time = (datetime.now() - start_time).total_seconds() * 1000
            result["processing_time_ms"] = processing_time

            # Update metrics
            self._update_metrics(True, result.get("confidence", 0.5), processing_time)

            return result

        except Exception as e:
            # Update metrics for failure
            processing_time = (datetime.now() - start_time).total_seconds() * 1000
            self._update_metrics(False, 0.0, processing_time)

            # Return error result
            return {
                "output": {},
                "confidence": 0.0,
                "error": str(e),
                "processing_time_ms": processing_time
            }

        finally:
            self.status = ExpertStatus.AVAILABLE

    def _update_metrics(self, success: bool, confidence: float, processing_time_ms: float):
        """Update expert performance metrics"""
        self.metrics.total_tasks += 1
        if success:
            self.metrics.successful_tasks += 1

        # Update running averages
        alpha = 0.1  # Learning rate
        self.metrics.average_processing_time = (
            (1 - alpha) * self.metrics.average_processing_time +
            alpha * processing_time_ms
        )
        self.metrics.average_confidence = (
            (1 - alpha) * self.metrics.average_confidence +
            alpha * confidence
        )

        # Update performance score
        self.performance_score = (
            0.4 * self.metrics.success_rate +
            0.3 * self.metrics.average_confidence +
            0.2 * min(1.0, 5000 / max(self.metrics.average_processing_time, 1)) +  # Speed factor
            0.1 * self.metrics.average_quality_score
        )

        self.metrics.last_updated = datetime.now()

    def can_handle(self, task: Task) -> bool:
        """Check if this expert can handle the given task"""
        # Check domain compatibility
        if task.domain and task.domain not in self.supported_domains and "general" not in self.supported_domains:
            return False

        # Check if available
        if self.status != ExpertStatus.AVAILABLE:
            return False

        # Could add more sophisticated matching logic here
        return True

    def get_capability_match_score(self, required_capabilities: List[ExpertCapability]) -> float:
        """Calculate how well this expert matches required capabilities"""
        if not required_capabilities:
            return 1.0

        expert_caps = set(self.capabilities)
        required_caps = set(required_capabilities)

        if not required_caps:
            return 1.0

        intersection = expert_caps.intersection(required_caps)
        return len(intersection) / len(required_caps)

    def to_dict(self) -> Dict[str, Any]:
        """Convert expert to dictionary for serialization"""
        return {
            'id': self.id,
            'name': self.name,
            'version': self.version,
            'capabilities': [cap.value for cap in self.capabilities],
            'supported_domains': self.supported_domains,
            'status': self.status.value,
            'performance_score': self.performance_score,
            'load_factor': self.load_factor,
            'metrics': {
                'total_tasks': self.metrics.total_tasks,
                'success_rate': self.metrics.success_rate,
                'average_processing_time_ms': self.metrics.average_processing_time,
                'average_confidence': self.metrics.average_confidence,
                'last_updated': self.metrics.last_updated.isoformat()
            }
        }

# Utility Expert Classes for common use cases

class SimpleExpert(Expert):
    """
    Simple expert wrapper for teams - Just provide a function

    Example:
    -------
    async def my_analysis_function(task_data):
        # Your logic here
        return {"result": "analysis", "confidence": 0.9}

    expert = SimpleExpert(
        id="my_expert",
        name="My Analysis Expert",
        capabilities=[ExpertCapability.TEXT_ANALYSIS],
        function=my_analysis_function
    )
    """

    def __init__(self,
                 id: str,
                 name: str,
                 capabilities: List[ExpertCapability],
                 function,
                 supported_domains: Optional[List[str]] = None):
        super().__init__(id, name, capabilities, supported_domains)
        self.function = function

    async def _execute_task(self, task: Task) -> Dict[str, Any]:
        """Execute using the provided function"""
        if asyncio.iscoroutinefunction(self.function):
            return await self.function(task.data)
        else:
            return self.function(task.data)

class LegacyExpertWrapper(Expert):
    """
    Wrapper for existing expert implementations

    Example:
    -------
    # Wrap an existing expert class
    legacy_expert = MyOldExpert()
    wrapped = LegacyExpertWrapper(
        id="legacy_expert",
        name="Legacy Expert",
        capabilities=[ExpertCapability.TEXT_ANALYSIS],
        legacy_expert=legacy_expert,
        method_name="process"  # Method to call on legacy expert
    )
    """

    def __init__(self,
                 id: str,
                 name: str,
                 capabilities: List[ExpertCapability],
                 legacy_expert: Any,
                 method_name: str = "execute",
                 supported_domains: Optional[List[str]] = None):
        super().__init__(id, name, capabilities, supported_domains)
        self.legacy_expert = legacy_expert
        self.method_name = method_name

    async def _execute_task(self, task: Task) -> Dict[str, Any]:
        """Execute using the legacy expert"""
        method = getattr(self.legacy_expert, self.method_name)

        if asyncio.iscoroutinefunction(method):
            result = await method(task.data)
        else:
            result = method(task.data)

        # Normalize legacy result format
        if isinstance(result, dict) and "confidence" in result:
            return result
        else:
            return {
                "output": result,
                "confidence": 0.8  # Default confidence for legacy experts
            }