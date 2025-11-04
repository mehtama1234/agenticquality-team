"""
Unified Task Definitions
========================

Task abstractions consolidating patterns from all existing MoE systems
with integration for your existing AgentContract system.
"""

import uuid
from datetime import datetime
from typing import Dict, List, Any, Optional, Union
from dataclasses import dataclass, field
from enum import Enum

from .config import DomainStakes


class TaskStatus(Enum):
    """Task execution status"""
    CREATED = "created"
    ROUTING = "routing"
    EXECUTING = "executing"
    AGGREGATING = "aggregating"
    EVALUATING = "evaluating"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class TaskPriority(Enum):
    """Task priority levels"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"
    CRITICAL = "critical"


class TaskType(Enum):
    """Common task types across domains"""
    # Quality domain
    QUALITY_ANALYSIS = "quality_analysis"
    ACCURACY_ANALYSIS = "accuracy_analysis"
    CONSISTENCY_ANALYSIS = "consistency_analysis"
    BEHAVIORAL_ANALYSIS = "behavioral_analysis"
    DRIFT_DETECTION = "drift_detection"

    # Annotation domain
    DATA_ANNOTATION = "data_annotation"
    LABEL_VALIDATION = "label_validation"
    ANNOTATION_QUALITY = "annotation_quality"

    # Trading domain
    TRADE_EXECUTION = "trade_execution"
    RISK_ANALYSIS = "risk_analysis"
    MARKET_ANALYSIS = "market_analysis"
    PORTFOLIO_OPTIMIZATION = "portfolio_optimization"

    # General
    CLASSIFICATION = "classification"
    PREDICTION = "prediction"
    ANALYSIS = "analysis"
    VALIDATION = "validation"
    OPTIMIZATION = "optimization"


@dataclass
class TaskContext:
    """Context information for task execution"""
    # Execution context
    request_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    workflow_id: Optional[str] = None
    stage_id: Optional[str] = None
    parent_task_id: Optional[str] = None

    # Configuration
    config: Dict[str, Any] = field(default_factory=dict)
    credentials: Dict[str, str] = field(default_factory=dict)

    # Constraints
    timeout_seconds: int = 300
    max_retries: int = 3
    max_experts: int = 3

    # Quality requirements
    min_confidence: float = 0.7
    quality_threshold: float = 0.8
    require_human_review: bool = False

    # Domain context
    domain_stakes: DomainStakes = DomainStakes.MEDIUM
    business_criticality: float = 0.5

    # Upstream context
    previous_results: List[Dict[str, Any]] = field(default_factory=list)


@dataclass
class Task:
    """
    Unified task definition that works across all domains.

    Consolidates task patterns from:
    - /moe_framework/core/task.py
    - /moe_system/core/task.py
    - /moe/tasks/annotation_task.py
    - /moe/tasks/trading_task.py
    """

    # Core task information
    task_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    description: str = ""
    task_type: Union[TaskType, str] = TaskType.ANALYSIS
    domain: str = "general"

    # Task data
    data: Dict[str, Any] = field(default_factory=dict)
    metadata: Dict[str, Any] = field(default_factory=dict)

    # Priority and scheduling
    priority: TaskPriority = TaskPriority.MEDIUM
    created_at: datetime = field(default_factory=datetime.now)
    scheduled_at: Optional[datetime] = None
    deadline: Optional[datetime] = None

    # Execution context
    context: TaskContext = field(default_factory=TaskContext)
    status: TaskStatus = TaskStatus.CREATED

    # Domain-specific data (from existing systems)
    # Quality domain
    quality_requirements: Optional[Dict[str, Any]] = None

    # Annotation domain
    annotation_schema: Optional[Dict[str, Any]] = None
    annotation_guidelines: Optional[str] = None
    golden_reference: Optional[Dict[str, Any]] = None

    # Trading domain
    symbol: Optional[str] = None
    market_conditions: Optional[Dict[str, Any]] = None
    risk_limits: Optional[Dict[str, float]] = None
    time_horizon: Optional[str] = None  # "milliseconds", "seconds", "minutes", "hours"

    # Expected outcomes
    expected_output_schema: Optional[Dict[str, Any]] = None
    success_criteria: List[str] = field(default_factory=list)

    def __post_init__(self):
        """Post-initialization validation and setup"""
        # Convert string task_type to enum if needed
        if isinstance(self.task_type, str):
            try:
                self.task_type = TaskType(self.task_type)
            except ValueError:
                # Keep as string for custom task types
                pass

        # Set domain stakes based on domain
        if self.domain in ["medical", "health", "safety"]:
            self.context.domain_stakes = DomainStakes.CRITICAL
        elif self.domain in ["legal", "financial", "trading"]:
            self.context.domain_stakes = DomainStakes.HIGH
        elif self.domain in ["business", "productivity", "education"]:
            self.context.domain_stakes = DomainStakes.MEDIUM
        else:
            self.context.domain_stakes = DomainStakes.LOW

        # Set business criticality based on priority
        criticality_map = {
            TaskPriority.CRITICAL: 1.0,
            TaskPriority.URGENT: 0.8,
            TaskPriority.HIGH: 0.6,
            TaskPriority.MEDIUM: 0.4,
            TaskPriority.LOW: 0.2
        }
        self.context.business_criticality = criticality_map.get(self.priority, 0.4)

    @classmethod
    def from_quality_analysis(cls, data: Dict[str, Any], **kwargs) -> 'Task':
        """Create task for quality analysis domain"""
        return cls(
            task_type=TaskType.QUALITY_ANALYSIS,
            domain="quality",
            data=data,
            quality_requirements=kwargs.get("quality_requirements"),
            **{k: v for k, v in kwargs.items() if k != "quality_requirements"}
        )

    @classmethod
    def from_annotation_task(cls, data: Dict[str, Any], **kwargs) -> 'Task':
        """Create task for annotation domain"""
        return cls(
            task_type=TaskType.DATA_ANNOTATION,
            domain="annotation",
            data=data,
            annotation_schema=kwargs.get("annotation_schema"),
            annotation_guidelines=kwargs.get("annotation_guidelines"),
            golden_reference=kwargs.get("golden_reference"),
            **{k: v for k, v in kwargs.items()
               if k not in ["annotation_schema", "annotation_guidelines", "golden_reference"]}
        )

    @classmethod
    def from_trading_task(cls, data: Dict[str, Any], **kwargs) -> 'Task':
        """Create task for trading domain"""
        return cls(
            task_type=TaskType.TRADE_EXECUTION,
            domain="trading",
            data=data,
            symbol=kwargs.get("symbol"),
            market_conditions=kwargs.get("market_conditions"),
            risk_limits=kwargs.get("risk_limits"),
            time_horizon=kwargs.get("time_horizon"),
            **{k: v for k, v in kwargs.items()
               if k not in ["symbol", "market_conditions", "risk_limits", "time_horizon"]}
        )

    def to_dict(self) -> Dict[str, Any]:
        """Convert task to dictionary for serialization"""
        return {
            "task_id": self.task_id,
            "description": self.description,
            "task_type": self.task_type.value if isinstance(self.task_type, TaskType) else self.task_type,
            "domain": self.domain,
            "data": self.data,
            "metadata": self.metadata,
            "priority": self.priority.value,
            "created_at": self.created_at.isoformat(),
            "scheduled_at": self.scheduled_at.isoformat() if self.scheduled_at else None,
            "deadline": self.deadline.isoformat() if self.deadline else None,
            "status": self.status.value,
            "context": {
                "request_id": self.context.request_id,
                "timeout_seconds": self.context.timeout_seconds,
                "min_confidence": self.context.min_confidence,
                "quality_threshold": self.context.quality_threshold,
                "domain_stakes": self.context.domain_stakes.value,
                "business_criticality": self.context.business_criticality
            },
            "domain_specific": {
                "quality_requirements": self.quality_requirements,
                "annotation_schema": self.annotation_schema,
                "annotation_guidelines": self.annotation_guidelines,
                "golden_reference": self.golden_reference,
                "symbol": self.symbol,
                "market_conditions": self.market_conditions,
                "risk_limits": self.risk_limits,
                "time_horizon": self.time_horizon
            },
            "expected_output_schema": self.expected_output_schema,
            "success_criteria": self.success_criteria
        }

    def is_time_critical(self) -> bool:
        """Check if this task is time-critical"""
        return (
            self.priority in [TaskPriority.URGENT, TaskPriority.CRITICAL] or
            self.time_horizon in ["milliseconds", "seconds"] or
            self.context.domain_stakes == DomainStakes.CRITICAL
        )

    def requires_consensus(self) -> bool:
        """Check if this task requires consensus from multiple experts"""
        return (
            self.context.domain_stakes in [DomainStakes.HIGH, DomainStakes.CRITICAL] or
            self.priority in [TaskPriority.HIGH, TaskPriority.CRITICAL] or
            self.context.require_human_review
        )

    def get_timeout_seconds(self) -> int:
        """Get appropriate timeout based on task characteristics"""
        if self.is_time_critical():
            return min(30, self.context.timeout_seconds)
        elif self.context.domain_stakes == DomainStakes.CRITICAL:
            return max(600, self.context.timeout_seconds)  # Allow more time for critical tasks
        else:
            return self.context.timeout_seconds


@dataclass
class TaskResult:
    """
    Unified task result that consolidates result patterns from all systems.

    Compatible with your existing AgentContract ProcessingResult.
    """

    # Core result information
    task_id: str
    success: bool
    output: Dict[str, Any]

    # Quality metrics
    confidence: float = 0.0
    uncertainty: Optional[float] = None
    quality_score: float = 0.0

    # Performance metrics
    processing_time_ms: int = 0
    business_impact: float = 0.0

    # Expert information
    experts_used: List[str] = field(default_factory=list)
    primary_expert_id: Optional[str] = None
    expert_confidence_scores: Dict[str, float] = field(default_factory=dict)

    # Strategy information
    routing_strategy: str = "unknown"
    aggregation_strategy: str = "unknown"
    evaluation_strategy: str = "unknown"

    # Explainability
    reasoning: str = ""
    evidence: List[str] = field(default_factory=list)
    assumptions: List[str] = field(default_factory=list)
    alternatives_considered: List[Dict[str, Any]] = field(default_factory=list)

    # Flags and review
    requires_human_review: bool = False
    review_reason: Optional[str] = None

    # Metadata and context
    timestamp: datetime = field(default_factory=datetime.now)
    metadata: Dict[str, Any] = field(default_factory=dict)

    # Domain-specific results
    domain_metrics: Dict[str, float] = field(default_factory=dict)
    compliance_checks: Dict[str, bool] = field(default_factory=dict)

    # Quality analysis specific
    quality_insights: Optional[Dict[str, Any]] = None

    # Annotation specific
    annotation_confidence: Optional[float] = None
    inter_annotator_agreement: Optional[float] = None

    # Trading specific
    trade_decision: Optional[Dict[str, Any]] = None
    risk_score: Optional[float] = None
    expected_pnl: Optional[float] = None

    def to_dict(self) -> Dict[str, Any]:
        """Convert result to dictionary for serialization"""
        return {
            "task_id": self.task_id,
            "success": self.success,
            "output": self.output,
            "confidence": self.confidence,
            "uncertainty": self.uncertainty,
            "quality_score": self.quality_score,
            "processing_time_ms": self.processing_time_ms,
            "business_impact": self.business_impact,
            "experts_used": self.experts_used,
            "primary_expert_id": self.primary_expert_id,
            "expert_confidence_scores": self.expert_confidence_scores,
            "routing_strategy": self.routing_strategy,
            "aggregation_strategy": self.aggregation_strategy,
            "evaluation_strategy": self.evaluation_strategy,
            "reasoning": self.reasoning,
            "evidence": self.evidence,
            "assumptions": self.assumptions,
            "alternatives_considered": self.alternatives_considered,
            "requires_human_review": self.requires_human_review,
            "review_reason": self.review_reason,
            "timestamp": self.timestamp.isoformat(),
            "metadata": self.metadata,
            "domain_metrics": self.domain_metrics,
            "compliance_checks": self.compliance_checks,
            "domain_specific": {
                "quality_insights": self.quality_insights,
                "annotation_confidence": self.annotation_confidence,
                "inter_annotator_agreement": self.inter_annotator_agreement,
                "trade_decision": self.trade_decision,
                "risk_score": self.risk_score,
                "expected_pnl": self.expected_pnl
            }
        }

    @classmethod
    def from_agent_result(cls, task_id: str, agent_result: Any, expert_id: str) -> 'TaskResult':
        """
        Create TaskResult from your existing agent's ProcessingResult.

        This provides compatibility with your AgentContract system.
        """
        # Handle both dictionary and object results
        if hasattr(agent_result, 'success'):
            # ProcessingResult object
            return cls(
                task_id=task_id,
                success=agent_result.success,
                output=agent_result.output,
                confidence=agent_result.confidence,
                uncertainty=getattr(agent_result, 'uncertainty', None),
                processing_time_ms=agent_result.processing_time_ms,
                experts_used=[expert_id],
                primary_expert_id=expert_id,
                expert_confidence_scores={expert_id: agent_result.confidence},
                reasoning=agent_result.reasoning,
                evidence=agent_result.evidence,
                assumptions=agent_result.assumptions,
                requires_human_review=agent_result.requires_human_review,
                metadata=getattr(agent_result, 'metadata', {})
            )
        else:
            # Dictionary result
            return cls(
                task_id=task_id,
                success=agent_result.get('success', False),
                output=agent_result.get('output', {}),
                confidence=agent_result.get('confidence', 0.0),
                processing_time_ms=agent_result.get('processing_time_ms', 0),
                experts_used=[expert_id],
                primary_expert_id=expert_id,
                expert_confidence_scores={expert_id: agent_result.get('confidence', 0.0)},
                reasoning=agent_result.get('reasoning', ''),
                evidence=agent_result.get('evidence', []),
                metadata=agent_result.get('metadata', {})
            )

    def add_expert_result(self, expert_id: str, confidence: float, processing_time_ms: int):
        """Add another expert's contribution to this result"""
        if expert_id not in self.experts_used:
            self.experts_used.append(expert_id)

        self.expert_confidence_scores[expert_id] = confidence

        # Update aggregated metrics
        self.processing_time_ms = max(self.processing_time_ms, processing_time_ms)

    def get_overall_confidence(self) -> float:
        """Get overall confidence considering all experts"""
        if not self.expert_confidence_scores:
            return self.confidence

        # Weight by number of experts (more experts = more confidence)
        expert_count = len(self.expert_confidence_scores)
        base_confidence = sum(self.expert_confidence_scores.values()) / expert_count

        # Boost confidence for consensus
        if expert_count > 1:
            confidence_variance = sum(
                (conf - base_confidence) ** 2
                for conf in self.expert_confidence_scores.values()
            ) / expert_count

            consensus_boost = max(0, 0.1 * (1 - confidence_variance))
            return min(1.0, base_confidence + consensus_boost)

        return base_confidence