"""
Unified Expert Base Classes
===========================
Base classes and interfaces for all expert types in the MoE system.
Supports quality analysis, guideline intelligence, validation, and content processing experts.
"""

import asyncio
import uuid
from abc import ABC, abstractmethod
from typing import Dict, List, Any, Optional, Union
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from core.evaluation_config import EVALUATION_DIMENSIONS, get_domain_weights, get_all_dimensions
except ImportError:
    # Fallback definitions if evaluation_config is not available
    EVALUATION_DIMENSIONS = {}
    def get_domain_weights(): return {}
    def get_all_dimensions(): return []


class ExpertType(Enum):
    """Categories of experts in the system"""
    QUALITY_ANALYSIS = "quality_analysis"
    GUIDELINE_INTELLIGENCE = "guideline_intelligence"
    VALIDATION = "validation"
    CONTENT_PROCESSING = "content_processing"
    ORCHESTRATION = "orchestration"


class ExpertCapability(Enum):
    """Specific capabilities that experts can have"""
    # Quality Analysis Capabilities
    ACCURACY_ANALYSIS = "accuracy_analysis"
    BEHAVIORAL_ANALYSIS = "behavioral_analysis"
    CONSISTENCY_ANALYSIS = "consistency_analysis"
    DRIFT_DETECTION = "drift_detection"
    EFFICIENCY_ANALYSIS = "efficiency_analysis"
    VALIDATION_ACCURACY = "validation_accuracy"

    # Guideline Intelligence Capabilities
    REQUIREMENT_EXTRACTION = "requirement_extraction"
    QUALITY_REQUIREMENT_EXTRACTION = "quality_requirement_extraction"
    TECHNICAL_REQUIREMENT_EXTRACTION = "technical_requirement_extraction"
    RUBRIC_EXTRACTION = "rubric_extraction"
    GUIDELINE_ORCHESTRATION = "guideline_orchestration"

    # Validation Capabilities
    JSON_STRUCTURE_VALIDATION = "json_structure_validation"
    COMPLIANCE_VALIDATION = "compliance_validation"
    INTENT_PRESERVATION = "intent_preservation"
    FORMAT_VALIDATION = "format_validation"

    # Content Processing Capabilities
    ENTITY_RESOLUTION = "entity_resolution"
    CHARACTER_ACTOR_MAPPING = "character_actor_mapping"
    UX_DEVELOPMENT = "ux_development"
    CONTENT_REWRITE_QUALITY = "content_rewrite_quality"

    # General Capabilities
    TEXT_ANALYSIS = "text_analysis"
    PATTERN_DETECTION = "pattern_detection"
    CLASSIFICATION = "classification"
    ORCHESTRATION = "orchestration"


class ExpertiseLevel(Enum):
    """Expertise levels for routing decisions"""
    NOVICE = "novice"
    INTERMEDIATE = "intermediate"
    EXPERT = "expert"
    SPECIALIST = "specialist"
    MASTER = "master"


@dataclass
class DynamicEvaluationMetrics:
    """Dynamic evaluation metrics supporting configurable dimensions"""
    dimension_scores: Dict[str, float] = field(default_factory=dict)
    measurement_history: Dict[str, List[float]] = field(default_factory=dict)
    last_updated: datetime = field(default_factory=datetime.now)

    def __post_init__(self):
        """Initialize all configured dimensions"""
        for dim_name in get_all_dimensions():
            if dim_name not in self.dimension_scores:
                self.dimension_scores[dim_name] = 0.5  # Default score
            if dim_name not in self.measurement_history:
                self.measurement_history[dim_name] = []

    def get_dimension(self, dimension: str) -> float:
        """Get score for a specific dimension"""
        return self.dimension_scores.get(dimension, 0.0)

    def set_dimension(self, dimension: str, value: float) -> None:
        """Set score for a specific dimension"""
        if dimension in EVALUATION_DIMENSIONS:
            dim_config = EVALUATION_DIMENSIONS[dimension]
            # Clamp to valid range
            clamped_value = max(dim_config.min_value, min(dim_config.max_value, value))
            self.dimension_scores[dimension] = clamped_value

            # Update history
            if dimension not in self.measurement_history:
                self.measurement_history[dimension] = []
            self.measurement_history[dimension].append(clamped_value)

            # Keep only recent history (last 100 measurements)
            if len(self.measurement_history[dimension]) > 100:
                self.measurement_history[dimension] = self.measurement_history[dimension][-100:]

            self.last_updated = datetime.now()

    def get_domain_weighted_score(self, domain: str) -> float:
        """Calculate domain-weighted score using configured weights"""
        domain_weights = get_domain_weights(domain)

        total_score = 0.0
        total_weight = 0.0

        for dimension, weight in domain_weights.items():
            if dimension in self.dimension_scores:
                total_score += self.dimension_scores[dimension] * weight
                total_weight += weight

        return total_score / total_weight if total_weight > 0 else 0.5

    def get_dimension_trend(self, dimension: str, window_size: int = 10) -> float:
        """Get trend for a dimension (positive = improving, negative = declining)"""
        if dimension not in self.measurement_history:
            return 0.0

        history = self.measurement_history[dimension]
        if len(history) < window_size:
            return 0.0

        recent = history[-window_size//2:]
        older = history[-window_size:-window_size//2]

        if len(recent) == 0 or len(older) == 0:
            return 0.0

        recent_avg = sum(recent) / len(recent)
        older_avg = sum(older) / len(older)

        return recent_avg - older_avg

    def get_all_scores(self) -> Dict[str, float]:
        """Get all dimension scores"""
        return self.dimension_scores.copy()


@dataclass
class ExpertMetrics:
    """Performance metrics for an expert"""
    total_tasks_processed: int = 0
    average_processing_time: float = 0.0
    success_rate: float = 0.0
    average_confidence: float = 0.0
    accuracy_score: float = 0.0
    resource_usage: Dict[str, float] = field(default_factory=dict)
    business_impact_metrics: Dict[str, Any] = field(default_factory=dict)
    last_updated: datetime = field(default_factory=datetime.now)

    # New: Dynamic evaluation metrics
    evaluation_metrics: DynamicEvaluationMetrics = field(default_factory=DynamicEvaluationMetrics)


@dataclass
class ExpertResult:
    """Standardized result from expert processing"""
    task_id: str
    expert_id: str
    expert_type: ExpertType
    status: str
    output: Dict[str, Any]
    confidence: float
    processing_time: float
    metadata: Dict[str, Any] = field(default_factory=dict)
    timestamp: datetime = field(default_factory=datetime.now)

    def __post_init__(self):
        """Ensure confidence is in valid range"""
        self.confidence = max(0.0, min(1.0, self.confidence))


class UnifiedExpert(ABC):
    """
    Unified base class for all expert types.

    This class provides a common interface for:
    - Quality analysis agents from backend/src/agents/
    - Guideline intelligence experts from archived MoE
    - Validation and content processing experts
    """

    def __init__(
        self,
        expert_id: str,
        name: str,
        description: str,
        expert_type: ExpertType,
        capabilities: List[ExpertCapability] = None,
        specializations: List[str] = None,
        expertise_level: ExpertiseLevel = ExpertiseLevel.EXPERT,
        domains: List[str] = None
    ):
        self.expert_id = expert_id
        self.name = name
        self.description = description
        self.expert_type = expert_type
        self.capabilities = capabilities or []
        self.specializations = specializations or []
        self.expertise_level = expertise_level
        self.domains = domains or []

        # Performance tracking
        self.metrics = ExpertMetrics()
        self.current_load = 0
        self.max_concurrent_tasks = 5

        # Configuration
        self.processing_cost = 1.0  # Relative cost (0.1 = cheap, 10.0 = expensive)
        self.expected_processing_time = 1.0  # Expected time in seconds
        self.confidence_threshold = 0.5  # Minimum confidence to return results

    @abstractmethod
    async def process(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process a task and return results.

        Args:
            task: Task data containing type, data, and metadata

        Returns:
            Dict containing results with at least:
            - output: Main result data
            - confidence: Confidence score (0.0-1.0)
            - metadata: Additional information
        """
        pass

    async def execute(self, task: Dict[str, Any]) -> ExpertResult:
        """
        Execute task with full MoE integration (metrics, monitoring, etc.)
        """
        start_time = datetime.now()
        task_id = task.get("task_id", str(uuid.uuid4()))

        try:
            # Update load tracking
            self.current_load += 1

            # Process the task
            result = await self.process(task)

            # Calculate processing time
            processing_time = (datetime.now() - start_time).total_seconds()

            # Create standardized result
            expert_result = ExpertResult(
                task_id=task_id,
                expert_id=self.expert_id,
                expert_type=self.expert_type,
                status="completed",
                output=result.get("output", result),
                confidence=result.get("confidence", 0.8),
                processing_time=processing_time,
                metadata=result.get("metadata", {})
            )

            # Update metrics
            await self._update_metrics(expert_result)

            return expert_result

        except Exception as e:
            processing_time = (datetime.now() - start_time).total_seconds()

            return ExpertResult(
                task_id=task_id,
                expert_id=self.expert_id,
                expert_type=self.expert_type,
                status="error",
                output={"error": str(e)},
                confidence=0.0,
                processing_time=processing_time,
                metadata={"error_type": type(e).__name__}
            )

        finally:
            # Update load tracking
            self.current_load = max(0, self.current_load - 1)

    async def _update_metrics(self, result: ExpertResult):
        """Update performance metrics based on result"""
        metrics = self.metrics

        # Update basic metrics
        metrics.total_tasks_processed += 1

        # Update averages
        old_avg_time = metrics.average_processing_time
        old_avg_conf = metrics.average_confidence

        n = metrics.total_tasks_processed
        metrics.average_processing_time = ((old_avg_time * (n-1)) + result.processing_time) / n
        metrics.average_confidence = ((old_avg_conf * (n-1)) + result.confidence) / n

        # Update success rate
        if result.status == "completed":
            old_success_rate = metrics.success_rate
            metrics.success_rate = ((old_success_rate * (n-1)) + 1.0) / n
        else:
            old_success_rate = metrics.success_rate
            metrics.success_rate = (old_success_rate * (n-1)) / n

        metrics.last_updated = datetime.now()

    def can_handle_task(self, task: Dict[str, Any]) -> bool:
        """Check if this expert can handle the given task"""
        task_type = task.get("type", "")
        task_capabilities = task.get("capabilities", [])
        task_domain = task.get("domain", "")

        # Check if we have required capabilities
        if task_capabilities:
            if not any(cap in self.capabilities for cap in task_capabilities):
                return False

        # Check domain match
        if task_domain and self.domains:
            if task_domain not in self.domains:
                return False

        # Check specializations
        if any(spec in task_type for spec in self.specializations):
            return True

        # Check capabilities
        if any(cap.value in task_type for cap in self.capabilities):
            return True

        return False

    def get_load_factor(self) -> float:
        """Get current load as a factor (0.0 = no load, 1.0 = at capacity)"""
        return self.current_load / max(1, self.max_concurrent_tasks)

    def is_available(self) -> bool:
        """Check if expert is available for new tasks"""
        return self.current_load < self.max_concurrent_tasks

    def get_performance_score(self) -> float:
        """Get overall performance score for routing decisions"""
        metrics = self.metrics

        if metrics.total_tasks_processed == 0:
            return 0.5  # Default score for new experts

        # Combine multiple performance factors
        time_score = max(0.0, 1.0 - (metrics.average_processing_time / 10.0))  # Faster is better
        success_score = metrics.success_rate
        confidence_score = metrics.average_confidence
        load_score = 1.0 - self.get_load_factor()  # Less loaded is better

        # Weighted combination
        return (
            time_score * 0.2 +
            success_score * 0.3 +
            confidence_score * 0.3 +
            load_score * 0.2
        )

    def __str__(self) -> str:
        return f"{self.name} ({self.expert_id})"

    def __repr__(self) -> str:
        return f"UnifiedExpert(id={self.expert_id}, type={self.expert_type.value}, capabilities={len(self.capabilities)})"


class QualityAnalysisExpert(UnifiedExpert):
    """Base class for quality analysis experts"""

    def __init__(self, expert_id: str, name: str, description: str, capabilities: List[ExpertCapability]):
        super().__init__(
            expert_id=expert_id,
            name=name,
            description=description,
            expert_type=ExpertType.QUALITY_ANALYSIS,
            capabilities=capabilities,
            domains=["quality_analysis", "annotation_quality", "data_quality"]
        )

    async def analyze_quality(self, data: Any) -> Dict[str, Any]:
        """Quality analysis interface"""
        return await self.process({"type": "quality_analysis", "data": data})


class GuidelineIntelligenceExpert(UnifiedExpert):
    """Base class for guideline intelligence experts"""

    def __init__(self, expert_id: str, name: str, description: str, capabilities: List[ExpertCapability]):
        super().__init__(
            expert_id=expert_id,
            name=name,
            description=description,
            expert_type=ExpertType.GUIDELINE_INTELLIGENCE,
            capabilities=capabilities,
            domains=["guideline_processing", "requirement_extraction", "quality_requirements"]
        )


class ValidationExpert(UnifiedExpert):
    """Base class for validation experts"""

    def __init__(self, expert_id: str, name: str, description: str, capabilities: List[ExpertCapability]):
        super().__init__(
            expert_id=expert_id,
            name=name,
            description=description,
            expert_type=ExpertType.VALIDATION,
            capabilities=capabilities,
            domains=["validation", "compliance", "format_validation"]
        )


class ContentProcessingExpert(UnifiedExpert):
    """Base class for content processing experts"""

    def __init__(self, expert_id: str, name: str, description: str, capabilities: List[ExpertCapability]):
        super().__init__(
            expert_id=expert_id,
            name=name,
            description=description,
            expert_type=ExpertType.CONTENT_PROCESSING,
            capabilities=capabilities,
            domains=["content_processing", "entity_resolution", "ux_development"]
        )