"""
Unified Expert Abstractions
===========================

Expert abstractions that work with your existing AgentContract system
while providing sophisticated MoE capabilities.
"""

import asyncio
from abc import ABC, abstractmethod
from typing import Dict, List, Any, Optional, Union, Protocol
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum

from .task import Task, TaskResult
from .config import DomainStakes


class ExpertiseLevel(Enum):
    """Expert expertise levels for MoE routing"""
    NOVICE = "novice"
    INTERMEDIATE = "intermediate"
    EXPERT = "expert"
    SPECIALIST = "specialist"
    MASTER = "master"


class ExpertCapability(Enum):
    """Common expert capabilities"""
    # Quality capabilities
    ACCURACY_ANALYSIS = "accuracy_analysis"
    CONSISTENCY_ANALYSIS = "consistency_analysis"
    BEHAVIORAL_ANALYSIS = "behavioral_analysis"
    DRIFT_DETECTION = "drift_detection"
    EFFICIENCY_ANALYSIS = "efficiency_analysis"

    # Annotation capabilities
    DATA_ANNOTATION = "data_annotation"
    LABEL_VALIDATION = "label_validation"
    ANNOTATION_QUALITY = "annotation_quality"
    ENTITY_RESOLUTION = "entity_resolution"
    INTENT_PRESERVATION = "intent_preservation"

    # Trading capabilities
    RISK_ANALYSIS = "risk_analysis"
    MARKET_ANALYSIS = "market_analysis"
    TRADE_EXECUTION = "trade_execution"
    PORTFOLIO_OPTIMIZATION = "portfolio_optimization"

    # General capabilities
    TEXT_ANALYSIS = "text_analysis"
    CLASSIFICATION = "classification"
    PREDICTION = "prediction"
    VALIDATION = "validation"
    OPTIMIZATION = "optimization"


@dataclass
class ExpertMetrics:
    """Performance metrics for an expert"""
    # Basic performance
    tasks_completed: int = 0
    success_rate: float = 0.0
    avg_confidence: float = 0.0
    avg_processing_time_ms: float = 0.0

    # Quality metrics
    accuracy: float = 0.0
    precision: float = 0.0
    recall: float = 0.0
    f1_score: float = 0.0
    calibration_score: float = 0.0

    # Business metrics
    business_impact: float = 0.0
    cost_per_task: float = 0.0
    user_satisfaction: float = 0.0

    # Domain-specific metrics
    domain_performance: Dict[str, float] = field(default_factory=dict)
    capability_performance: Dict[str, float] = field(default_factory=dict)

    # Trust and reliability
    peer_trust_score: float = 0.8
    reliability_score: float = 0.8
    consistency_score: float = 0.8

    # Operational metrics
    availability: float = 1.0
    load_factor: float = 0.0
    error_rate: float = 0.0

    def update_with_result(self, result: TaskResult, task: Task):
        """Update metrics with a new task result"""
        # Update basic counters
        self.tasks_completed += 1

        # Update running averages
        alpha = 0.1  # Learning rate

        if result.success:
            self.success_rate = (1 - alpha) * self.success_rate + alpha * 1.0
        else:
            self.success_rate = (1 - alpha) * self.success_rate + alpha * 0.0

        self.avg_confidence = (1 - alpha) * self.avg_confidence + alpha * result.confidence
        self.avg_processing_time_ms = (1 - alpha) * self.avg_processing_time_ms + alpha * result.processing_time_ms
        self.business_impact = (1 - alpha) * self.business_impact + alpha * result.business_impact

        # Update domain performance
        domain = task.domain
        if domain not in self.domain_performance:
            self.domain_performance[domain] = 0.8

        domain_score = 1.0 if result.success else 0.0
        self.domain_performance[domain] = (1 - alpha) * self.domain_performance[domain] + alpha * domain_score


@dataclass
class ExpertProfile:
    """Comprehensive expert profile for MoE routing"""
    # Identity
    expert_id: str
    name: str
    version: str
    description: str

    # Capabilities
    capabilities: List[ExpertCapability] = field(default_factory=list)
    domains: List[str] = field(default_factory=list)
    domain_expertise: Dict[str, ExpertiseLevel] = field(default_factory=dict)

    # Performance characteristics
    typical_latency_ms: int = 1000
    max_concurrent_tasks: int = 1
    resource_requirements: Dict[str, Any] = field(default_factory=dict)

    # MoE factors
    preferred_task_types: List[str] = field(default_factory=list)
    works_well_with: List[str] = field(default_factory=list)
    conflict_resolution_style: str = "collaborative"

    # Learning capabilities
    supports_online_learning: bool = False
    adaptation_rate: float = 0.1

    # Operational
    availability_schedule: Optional[Dict[str, Any]] = None
    maintenance_windows: List[Dict[str, Any]] = field(default_factory=list)

    def get_expertise_level(self, domain: str) -> ExpertiseLevel:
        """Get expertise level for a specific domain"""
        return self.domain_expertise.get(domain, ExpertiseLevel.NOVICE)

    def can_handle_task(self, task: Task) -> bool:
        """Check if this expert can handle a given task"""
        # Check domain
        if task.domain not in self.domains and "general" not in self.domains:
            return False

        # Check capabilities
        task_type_str = task.task_type.value if hasattr(task.task_type, 'value') else str(task.task_type)
        if task_type_str not in self.preferred_task_types and self.preferred_task_types:
            return False

        return True


class Expert(ABC):
    """
    Abstract expert interface that can adapt to different expert implementations.

    This allows the MoE system to work with:
    1. Your existing AgentContract agents
    2. New experts built specifically for MoE
    3. Third-party expert implementations
    """

    def __init__(self, expert_id: str, profile: ExpertProfile):
        self.expert_id = expert_id
        self.profile = profile
        self.metrics = ExpertMetrics()
        self._is_available = True

    @abstractmethod
    async def execute(self, task: Task) -> TaskResult:
        """Execute a task and return results"""
        pass

    @abstractmethod
    def can_handle_task(self, task: Task) -> bool:
        """Check if this expert can handle the given task"""
        pass

    @abstractmethod
    def estimate_processing_time(self, task: Task) -> float:
        """Estimate processing time for the task in seconds"""
        pass

    def get_profile(self) -> ExpertProfile:
        """Get expert profile"""
        return self.profile

    def get_metrics(self) -> ExpertMetrics:
        """Get performance metrics"""
        return self.metrics

    def is_available(self) -> bool:
        """Check if expert is available"""
        return self._is_available

    def get_load_factor(self) -> float:
        """Get current load factor (0.0 = idle, 1.0 = fully loaded)"""
        return self.metrics.load_factor

    async def update_metrics(self, task: Task, result: TaskResult):
        """Update performance metrics with task result"""
        self.metrics.update_with_result(result, task)

    def assess_task_suitability(self, task: Task) -> Dict[str, Any]:
        """Assess suitability for a task (for MoE routing)"""
        # Basic capability check
        can_handle = self.can_handle_task(task)
        if not can_handle:
            return {
                "suitability_score": 0.0,
                "can_handle": False,
                "reasons": ["Expert cannot handle this task type"]
            }

        # Domain expertise
        domain_expertise = self.profile.get_expertise_level(task.domain)
        domain_score = {
            ExpertiseLevel.NOVICE: 0.2,
            ExpertiseLevel.INTERMEDIATE: 0.5,
            ExpertiseLevel.EXPERT: 0.8,
            ExpertiseLevel.SPECIALIST: 0.9,
            ExpertiseLevel.MASTER: 1.0
        }.get(domain_expertise, 0.2)

        # Performance history
        domain_performance = self.metrics.domain_performance.get(task.domain, 0.8)

        # Load factor (lower is better)
        load_penalty = self.get_load_factor() * 0.3

        # Calculate overall suitability
        suitability_score = (
            domain_score * 0.4 +
            domain_performance * 0.4 +
            self.metrics.success_rate * 0.2 -
            load_penalty
        )

        return {
            "suitability_score": max(0.0, min(1.0, suitability_score)),
            "can_handle": True,
            "estimated_confidence": min(0.95, suitability_score + 0.1),
            "estimated_latency_ms": self.estimate_processing_time(task) * 1000,
            "domain_expertise": domain_expertise.value,
            "reasons": [
                f"Domain expertise: {domain_expertise.value}",
                f"Historical performance: {domain_performance:.2f}",
                f"Success rate: {self.metrics.success_rate:.2f}"
            ]
        }


class AgentContractExpert(Expert):
    """
    Expert adapter for your existing AgentContract agents.

    This allows your existing quality agents to work seamlessly
    with the MoE system without any modifications.
    """

    def __init__(self, agent_contract_instance, expert_id: Optional[str] = None):
        """
        Initialize with an instance of your AgentContract agent.

        Args:
            agent_contract_instance: Instance of agent implementing AgentContract
            expert_id: Optional custom expert ID
        """
        self.agent = agent_contract_instance

        # Extract profile from agent metadata
        metadata = agent_contract_instance.metadata
        profile = self._create_profile_from_agent(metadata, expert_id)

        super().__init__(expert_id or metadata.id, profile)

    def _create_profile_from_agent(self, metadata, expert_id: Optional[str] = None) -> ExpertProfile:
        """Create expert profile from agent metadata"""
        # Map agent capabilities to expert capabilities
        capability_mapping = {
            "accuracy_analysis": ExpertCapability.ACCURACY_ANALYSIS,
            "consistency_analysis": ExpertCapability.CONSISTENCY_ANALYSIS,
            "behavioral_analysis": ExpertCapability.BEHAVIORAL_ANALYSIS,
            "drift_detection": ExpertCapability.DRIFT_DETECTION,
            "efficiency_analysis": ExpertCapability.EFFICIENCY_ANALYSIS,
            "text_analysis": ExpertCapability.TEXT_ANALYSIS,
            "classification": ExpertCapability.CLASSIFICATION,
            "validation": ExpertCapability.VALIDATION
        }

        agent_capabilities = self.agent.get_capabilities()
        expert_capabilities = [
            capability_mapping.get(cap, ExpertCapability.TEXT_ANALYSIS)
            for cap in agent_capabilities
            if cap in capability_mapping
        ]

        # Extract MoE capabilities if available
        moe_capabilities = self.agent.get_moe_capabilities()

        return ExpertProfile(
            expert_id=expert_id or metadata.id,
            name=metadata.name,
            version=metadata.version,
            description=metadata.description,
            capabilities=expert_capabilities,
            domains=moe_capabilities.domains,
            domain_expertise={
                domain: ExpertiseLevel(level.value) if hasattr(level, 'value') else ExpertiseLevel.INTERMEDIATE
                for domain, level in moe_capabilities.domain_expertise.items()
            },
            typical_latency_ms=moe_capabilities.typical_latency_ms,
            max_concurrent_tasks=moe_capabilities.max_concurrent_tasks,
            preferred_task_types=moe_capabilities.preferred_task_types,
            works_well_with=moe_capabilities.works_well_with,
            supports_online_learning=moe_capabilities.supports_online_learning,
            adaptation_rate=moe_capabilities.adaptation_rate
        )

    async def execute(self, task: Task) -> TaskResult:
        """Execute task using the wrapped AgentContract agent"""
        start_time = datetime.now()

        try:
            # Convert Task to ProcessingContext for agent
            from agents.contracts.base_contract import ProcessingContext

            context = ProcessingContext(
                request_id=task.context.request_id,
                workflow_id=task.context.workflow_id,
                config=task.context.config,
                timeout_seconds=task.context.timeout_seconds,
                min_confidence=task.context.min_confidence,
                require_human_review=task.context.require_human_review
            )

            # Execute with agent
            agent_result = await self.agent.process(task.data, context)

            # Calculate processing time
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            # Convert agent result to TaskResult
            result = TaskResult.from_agent_result(task.task_id, agent_result, self.expert_id)

            # Update processing time
            result.processing_time_ms = int(processing_time)

            # Update metrics
            await self.update_metrics(task, result)

            return result

        except Exception as e:
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            # Create error result
            error_result = TaskResult(
                task_id=task.task_id,
                success=False,
                output={"error": str(e)},
                confidence=0.0,
                processing_time_ms=int(processing_time),
                experts_used=[self.expert_id],
                reasoning=f"Expert execution failed: {e}",
                requires_human_review=True,
                metadata={"error_type": "execution_error"}
            )

            await self.update_metrics(task, error_result)
            return error_result

    def can_handle_task(self, task: Task) -> bool:
        """Check if agent can handle the task"""
        try:
            # Use agent's input validation
            is_valid, errors = self.agent.validate_input(task.data)
            if not is_valid:
                return False

            # Check task suitability using agent's assessment
            assessment = self.agent.assess_task_suitability(task.data)
            return assessment.get("can_handle", False)

        except Exception:
            # If assessment fails, check basic compatibility
            return self.profile.can_handle_task(task)

    def estimate_processing_time(self, task: Task) -> float:
        """Estimate processing time using agent's estimation"""
        try:
            input_size = len(str(task.data))
            return self.agent.estimate_processing_time(input_size)
        except Exception:
            return self.profile.typical_latency_ms / 1000.0


class CustomMoEExpert(Expert):
    """
    Base class for building new experts specifically for the MoE system.

    Use this when you want to create new experts that are designed
    from the ground up for MoE coordination.
    """

    def __init__(self, expert_id: str, profile: ExpertProfile):
        super().__init__(expert_id, profile)

    async def execute(self, task: Task) -> TaskResult:
        """Default implementation - override in subclasses"""
        start_time = datetime.now()

        try:
            # Call the actual implementation
            output = await self._process_task(task)

            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            # Create result
            result = TaskResult(
                task_id=task.task_id,
                success=True,
                output=output,
                confidence=self._calculate_confidence(task, output),
                processing_time_ms=int(processing_time),
                experts_used=[self.expert_id],
                primary_expert_id=self.expert_id,
                reasoning=self._generate_reasoning(task, output)
            )

            await self.update_metrics(task, result)
            return result

        except Exception as e:
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            error_result = TaskResult(
                task_id=task.task_id,
                success=False,
                output={"error": str(e)},
                confidence=0.0,
                processing_time_ms=int(processing_time),
                experts_used=[self.expert_id],
                reasoning=f"Expert processing failed: {e}",
                requires_human_review=True
            )

            await self.update_metrics(task, error_result)
            return error_result

    @abstractmethod
    async def _process_task(self, task: Task) -> Dict[str, Any]:
        """Process the task and return output - implement in subclasses"""
        pass

    def _calculate_confidence(self, task: Task, output: Dict[str, Any]) -> float:
        """Calculate confidence for the result - override in subclasses"""
        return 0.8  # Default confidence

    def _generate_reasoning(self, task: Task, output: Dict[str, Any]) -> str:
        """Generate reasoning explanation - override in subclasses"""
        return f"Processed by {self.profile.name}"

    def can_handle_task(self, task: Task) -> bool:
        """Check if this expert can handle the task"""
        return self.profile.can_handle_task(task)

    def estimate_processing_time(self, task: Task) -> float:
        """Estimate processing time"""
        return self.profile.typical_latency_ms / 1000.0


# Factory functions for creating experts
def create_expert_from_agent_contract(agent_instance, expert_id: Optional[str] = None) -> Expert:
    """Create expert from your existing AgentContract agent"""
    return AgentContractExpert(agent_instance, expert_id)


def create_quality_expert_from_agent(agent_instance) -> Expert:
    """Create quality expert specifically from your quality agents"""
    expert = AgentContractExpert(agent_instance)

    # Enhance profile for quality domain
    expert.profile.domains = ["quality", "general"]
    expert.profile.preferred_task_types = [
        "quality_analysis", "accuracy_analysis", "consistency_analysis"
    ]

    return expert