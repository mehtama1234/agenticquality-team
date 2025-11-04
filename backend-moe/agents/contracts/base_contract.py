"""Base Agent Contract - All agents must implement this interface"""

from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional, Tuple, AsyncIterator, TYPE_CHECKING
from pydantic import BaseModel, Field, field_validator
from datetime import datetime
import uuid
from enum import Enum

if TYPE_CHECKING:
    from ..memory.remembering_things_helper import RememberingThingsHelper
    from ...reasoning.meta_reasoning import MetaReasoningEngine, ReasoningTracker


class ExpertiseLevel(Enum):
    """Agent expertise levels for MoE routing"""
    NOVICE = "novice"
    INTERMEDIATE = "intermediate"
    EXPERT = "expert"
    SPECIALIST = "specialist"


class DomainStakes(Enum):
    """Domain stakes for MoE decision making"""
    LOW = "low"           # Entertainment, gaming
    MEDIUM = "medium"     # Business, productivity
    HIGH = "high"         # Financial, legal
    CRITICAL = "critical" # Medical, safety


class MoECapabilities(BaseModel):
    """MoE-specific capabilities and metadata"""

    # Domain Expertise
    domains: List[str] = Field(default_factory=list, description="Domains this agent specializes in")
    domain_expertise: Dict[str, ExpertiseLevel] = Field(default_factory=dict, description="Expertise level per domain")

    # Performance Characteristics
    typical_latency_ms: int = Field(1000, description="Typical processing latency")
    max_concurrent_tasks: int = Field(1, description="Maximum concurrent tasks")

    # MoE Routing Factors
    preferred_task_types: List[str] = Field(default_factory=list, description="Types of tasks this agent excels at")
    works_well_with: List[str] = Field(default_factory=list, description="Agent IDs this works well with")
    conflict_resolution_style: str = Field("collaborative", description="How this agent handles conflicts")

    # Quality and Trust
    historical_accuracy: float = Field(0.85, ge=0, le=1, description="Historical accuracy score")
    peer_trust_score: float = Field(0.8, ge=0, le=1, description="Trust score from other agents")

    # Learning Capabilities
    supports_online_learning: bool = Field(False, description="Can learn from feedback in real-time")
    adaptation_rate: float = Field(0.1, ge=0, le=1, description="How quickly agent adapts to new patterns")


class AgentMetadata(BaseModel):
    """Standard metadata for agent marketplace listing"""

    # Identity
    id: str = Field(..., description="Unique agent ID (format: TEAM-CATEGORY-NAME)")
    name: str = Field(..., description="Human-readable name")
    version: str = Field(..., description="Semantic version (e.g., 1.2.3)")

    # Ownership
    team: str = Field(..., description="Team that owns this agent")
    maintainers: List[str] = Field(..., description="List of maintainer emails")

    # Description
    description: str = Field(..., description="Short description (< 200 chars)")
    long_description: str = Field(..., description="Detailed description")
    purpose_statement: str = Field(..., description="'I help...' statement")
    problems_solved: List[str] = Field(..., description="List of problems this solves")

    # Categorization
    category: str = Field(..., description="Primary category")
    tags: List[str] = Field(default_factory=list)

    # Technical Details
    input_types: List[str] = Field(..., description="Supported input types")
    output_types: List[str] = Field(..., description="Types of output produced")

    # Requirements
    min_confidence_threshold: float = Field(0.7, ge=0, le=1)
    requires_gpu: bool = Field(False)
    estimated_memory_mb: int = Field(512)

    # MoE Capabilities (Optional - defaults provided for backward compatibility)
    moe_capabilities: Optional[MoECapabilities] = Field(None, description="MoE-specific capabilities")

    # Development Info
    created_with: str = Field("manual", description="manual|llm_generated|template")
    llm_model: Optional[str] = Field(None, description="If LLM-generated, which model")
    template_id: Optional[str] = Field(None, description="If from template, which one")

    @field_validator('id')
    @classmethod
    def validate_id_format(cls, v):
        """Validate agent ID follows TEAM-CATEGORY-NAME format"""
        parts = v.split('-')
        if len(parts) < 3:
            raise ValueError('Agent ID must follow TEAM-CATEGORY-NAME format')
        return v

    @field_validator('description')
    @classmethod
    def validate_description_length(cls, v):
        """Ensure description is not too long"""
        if len(v) > 200:
            raise ValueError('Description must be less than 200 characters')
        return v


class ProcessingContext(BaseModel):
    """Context passed to agent for processing"""

    # Execution Context
    request_id: str = Field(default_factory=lambda: str(uuid.uuid4()), description="Unique request ID")
    workflow_id: Optional[str] = Field(None, description="Parent workflow ID")
    stage_id: Optional[str] = Field(None, description="Current stage in workflow")

    # Configuration
    config: Dict[str, Any] = Field(default_factory=dict)
    credentials: Dict[str, str] = Field(default_factory=dict)

    # Constraints
    timeout_seconds: int = Field(60)
    max_retries: int = Field(3)

    # Quality Requirements
    min_confidence: float = Field(0.7)
    require_human_review: bool = Field(False)

    # Upstream Context
    previous_results: List['ProcessingResult'] = Field(default_factory=list)


class ProcessingResult(BaseModel):
    """Standard result from agent processing"""

    # Core Output
    success: bool
    output: Dict[str, Any]

    # Quality Metrics
    confidence: float = Field(..., ge=0, le=1)
    processing_time_ms: int

    # MoE-specific Quality Metrics
    uncertainty: Optional[float] = Field(None, ge=0, le=1, description="Uncertainty about the result")
    domain_confidence: Optional[Dict[str, float]] = Field(None, description="Confidence per domain")
    novelty_score: Optional[float] = Field(None, ge=0, le=1, description="How novel/unusual this input was")

    # Explainability
    reasoning: str = Field("", description="Why this result was produced")
    evidence: List[str] = Field(default_factory=list)
    assumptions: List[str] = Field(default_factory=list)
    alternatives_considered: List[Dict] = Field(default_factory=list)

    # Metadata
    agent_id: str
    agent_version: str
    timestamp: datetime = Field(default_factory=datetime.now)

    # Flags
    requires_human_review: bool = Field(False)
    review_reason: Optional[str] = None

    # Telemetry
    metrics: Dict[str, float] = Field(default_factory=dict)


class HealthStatus(BaseModel):
    """Agent health status"""

    healthy: bool
    ready: bool
    status_message: str

    # Detailed Status
    model_loaded: bool = True
    dependencies_available: bool = True
    memory_usage_mb: int = 0

    # Performance Metrics
    avg_latency_ms: float = 0
    success_rate: float = 1.0
    requests_processed: int = 0


class AgentContract(ABC):
    """
    Universal contract that all agents must implement.
    This ensures compatibility across teams and projects.
    """

    def __init__(self):
        self._memory_manager: Optional['RememberingThingsHelper'] = None
        self._decision_history: List[Dict[str, Any]] = []
        self._meta_reasoning_engine: Optional['MetaReasoningEngine'] = None
        self._reasoning_tracker: Optional['ReasoningTracker'] = None

    # ============= METADATA (Required) =============

    @property
    @abstractmethod
    def metadata(self) -> AgentMetadata:
        """Agent metadata for marketplace listing"""
        pass

    @property
    def contract_version(self) -> str:
        """Version of the contract this agent implements"""
        return "1.0"

    # ============= CORE OPERATIONS (Required) =============

    @abstractmethod
    async def process(
        self,
        input_data: Dict[str, Any],
        context: ProcessingContext
    ) -> ProcessingResult:
        """
        Main processing method - the heart of the agent.

        Args:
            input_data: Input to process (must validate against input_schema)
            context: Processing context with config, credentials, etc.

        Returns:
            ProcessingResult with output, confidence, and metadata
        """
        pass

    @abstractmethod
    def validate_input(self, input_data: Dict[str, Any]) -> Tuple[bool, List[str]]:
        """
        Validate input against agent's requirements.

        Returns:
            Tuple of (is_valid, list_of_errors)
        """
        pass

    @abstractmethod
    def get_input_schema(self) -> Dict[str, Any]:
        """
        Return JSON Schema for expected input.
        This enables automatic validation and UI generation.
        """
        pass

    @abstractmethod
    def get_output_schema(self) -> Dict[str, Any]:
        """
        Return JSON Schema for output format.
        This enables downstream agents to understand the output.
        """
        pass

    # ============= CAPABILITIES (Required) =============

    @abstractmethod
    def get_capabilities(self) -> List[str]:
        """
        List of capabilities this agent provides.
        Used for agent discovery and matching.

        Example: ["text_extraction", "entity_recognition", "classification"]
        """
        pass

    def get_moe_capabilities(self) -> MoECapabilities:
        """
        Get MoE-specific capabilities. Override for custom implementation.
        Default implementation extracts from metadata if available.
        """
        if self.metadata.moe_capabilities:
            return self.metadata.moe_capabilities

        # Create default MoE capabilities from existing metadata
        return MoECapabilities(
            domains=[self.metadata.category] if self.metadata.category else [],
            domain_expertise={self.metadata.category: ExpertiseLevel.INTERMEDIATE} if self.metadata.category else {},
            preferred_task_types=self.get_capabilities(),
            typical_latency_ms=int(self.estimate_processing_time(1000) * 1000),
            historical_accuracy=0.85,  # Default - agents should override
            peer_trust_score=0.8       # Default - will be learned over time
        )

    @abstractmethod
    def estimate_processing_time(self, input_size: int) -> float:
        """
        Estimate processing time in seconds for given input size.
        Used for workflow planning and SLA management.
        """
        pass

    @abstractmethod
    def get_confidence_threshold(self) -> float:
        """
        Minimum confidence threshold for this agent's outputs.
        Outputs below this threshold should trigger review.
        """
        pass

    # ============= LIFECYCLE (Required) =============

    @abstractmethod
    async def initialize(self, config: Dict[str, Any]) -> bool:
        """
        Initialize the agent with configuration.
        Load models, connect to services, etc.

        Returns:
            True if initialization successful
        """
        pass

    @abstractmethod
    async def shutdown(self) -> None:
        """
        Graceful shutdown - cleanup resources, save state, etc.
        """
        pass

    @abstractmethod
    async def health_check(self) -> HealthStatus:
        """
        Check agent health and readiness.
        Used for monitoring and load balancing.
        """
        pass

    # ============= OPTIONAL EXTENSIONS =============

    def supports_streaming(self) -> bool:
        """Override to support streaming processing"""
        return False

    async def process_stream(
        self,
        input_stream: AsyncIterator,
        context: ProcessingContext
    ) -> AsyncIterator[ProcessingResult]:
        """Override to implement streaming"""
        raise NotImplementedError("Streaming not supported")

    def supports_batch(self) -> bool:
        """Override to support batch processing"""
        return False

    async def process_batch(
        self,
        input_batch: List[Dict[str, Any]],
        context: ProcessingContext
    ) -> List[ProcessingResult]:
        """Override to implement batch processing"""
        raise NotImplementedError("Batch processing not supported")

    def get_telemetry(self) -> Dict[str, Any]:
        """Override to provide custom telemetry"""
        return {}

    # ============= COLLABORATION METHODS =============

    def get_human_interaction_mode(self) -> str:
        """How this agent interacts with humans"""
        return "augments"  # augments, replaces, requires_approval, collaborative

    def get_dependencies(self) -> List[str]:
        """List of other agent IDs this agent depends on"""
        return []

    def can_work_with(self, other_agent_id: str) -> bool:
        """Check if this agent can work with another agent"""
        return True  # Override for specific compatibility rules

    # ============= MEMORY & LEARNING (Optional but Recommended) =============

    def set_memory_manager(self, memory_manager: 'RememberingThingsHelper') -> None:
        """Attach memory manager for learning and persistence"""
        self._memory_manager = memory_manager

    async def store_decision(
        self,
        input_data: Dict[str, Any],
        result: ProcessingResult,
        context: ProcessingContext
    ) -> Optional[str]:
        """Store this decision for future learning"""
        if not self._memory_manager:
            return None

        decision_id = context.request_id
        memory_id = await self._memory_manager.store_decision(
            agent_id=self.metadata.id,
            decision_id=decision_id,
            input_data=input_data,
            result=result,
            context=context.model_dump()
        )

        # Keep local history
        self._decision_history.append({
            "decision_id": decision_id,
            "memory_id": memory_id,
            "timestamp": datetime.now().isoformat(),
            "confidence": result.confidence
        })

        return memory_id

    async def learn_from_feedback(
        self,
        decision_id: str,
        feedback: Dict[str, Any]
    ) -> bool:
        """Learn from human feedback on a previous decision"""
        if not self._memory_manager:
            return False

        try:
            # Store feedback
            await self._memory_manager.store_feedback(
                agent_id=self.metadata.id,
                decision_id=decision_id,
                feedback=feedback
            )

            # Apply learning if agent supports it
            if hasattr(self, 'apply_learning'):
                return await self.apply_learning(feedback)

            return True
        except Exception:
            return False

    async def get_similar_decisions(
        self,
        input_data: Dict[str, Any],
        limit: int = 5
    ) -> List[Dict]:
        """Retrieve similar past decisions for context"""
        if not self._memory_manager:
            return []

        return await self._memory_manager.find_similar_decisions(
            agent_id=self.metadata.id,
            input_data=input_data,
            limit=limit
        )

    async def get_learning_history(self, days: int = 30) -> Dict[str, Any]:
        """Get learning history and improvements"""
        if not self._memory_manager:
            return {"error": "No memory manager attached"}

        return await self._memory_manager.get_learning_history(
            agent_id=self.metadata.id,
            days=days
        )

    # ============= EXPLAINABILITY (Optional but Recommended) =============

    def explain_decision(
        self,
        input_data: Dict[str, Any],
        result: ProcessingResult
    ) -> Dict[str, Any]:
        """Provide detailed explanation of how decision was made"""
        return {
            "reasoning": result.reasoning,
            "evidence": result.evidence,
            "assumptions": result.assumptions,
            "alternatives": result.alternatives_considered,
            "confidence_factors": self._explain_confidence(result.confidence),
            "key_patterns": self._identify_key_patterns(input_data),
            "decision_tree": self._get_decision_tree(input_data, result)
        }

    def _explain_confidence(self, confidence: float) -> Dict[str, Any]:
        """Override to explain confidence calculation"""
        return {
            "score": confidence,
            "factors": ["Pattern match strength", "Input completeness", "Historical accuracy"],
            "threshold": self.get_confidence_threshold()
        }

    def _identify_key_patterns(self, input_data: Dict[str, Any]) -> List[str]:
        """Override to identify key patterns in input"""
        return ["General pattern matching applied"]

    def _get_decision_tree(self, input_data: Dict[str, Any], result: ProcessingResult) -> Dict[str, Any]:
        """Override to provide decision tree visualization"""
        return {
            "root": "Input validation",
            "branches": [
                {"condition": "Valid input", "outcome": "Process"},
                {"condition": "Invalid input", "outcome": "Reject"}
            ]
        }

    # ============= META-REASONING (Optional but Recommended) =============

    def set_meta_reasoning_engine(self, engine: 'MetaReasoningEngine') -> None:
        """Attach meta-reasoning engine for self-reflection"""
        self._meta_reasoning_engine = engine

    def start_reasoning_tracker(self) -> 'ReasoningTracker':
        """Start tracking reasoning steps for meta-analysis"""
        from ...reasoning.meta_reasoning import ReasoningTracker
        self._reasoning_tracker = ReasoningTracker()
        return self._reasoning_tracker

    def analyze_own_reasoning(
        self,
        input_data: Dict[str, Any],
        result: ProcessingResult
    ) -> Dict[str, Any]:
        """Perform meta-reasoning analysis on own decision"""
        if not self._meta_reasoning_engine:
            return {"error": "No meta-reasoning engine attached"}

        # Get reasoning steps if tracked
        reasoning_steps = []
        if self._reasoning_tracker:
            reasoning_steps = self._reasoning_tracker.get_steps()

        # Perform meta-analysis
        meta_result = self._meta_reasoning_engine.analyze_reasoning(
            agent_metadata=self.metadata,
            input_data=input_data,
            result=result,
            reasoning_steps=reasoning_steps
        )

        return {
            "overall_confidence": meta_result.overall_confidence,
            "confidence_sources": {
                source.value: score for source, score in meta_result.confidence_sources.items()
            },
            "reasoning_quality_score": meta_result.reasoning_quality_score,
            "strategy_effectiveness": {
                strategy.value: score for strategy, score in meta_result.strategy_effectiveness.items()
            },
            "improvement_suggestions": meta_result.improvement_suggestions,
            "risk_factors": meta_result.risk_factors,
            "explanation": meta_result.explanation
        }

    def should_request_second_opinion(
        self,
        result: ProcessingResult,
        meta_analysis: Dict[str, Any] = None
    ) -> Tuple[bool, str]:
        """Determine if a second opinion is needed based on meta-reasoning"""

        reasons = []

        # Low confidence
        if result.confidence < 0.6:
            reasons.append("Low confidence score")

        # High risk factors
        if meta_analysis and len(meta_analysis.get("risk_factors", [])) > 2:
            reasons.append("Multiple risk factors identified")

        # Poor reasoning quality
        if meta_analysis and meta_analysis.get("reasoning_quality_score", 1.0) < 0.5:
            reasons.append("Low reasoning quality score")

        # Edge case detection
        if not result.evidence or len(result.evidence) < 2:
            reasons.append("Insufficient evidence")

        # Domain-specific triggers
        if self.metadata.category in ["medical", "legal", "financial"] and result.confidence < 0.8:
            reasons.append("High-stakes domain requires higher confidence")

        should_request = len(reasons) > 0
        reason_text = "; ".join(reasons) if reasons else "No second opinion needed"

        return should_request, reason_text

    def calibrate_confidence(
        self,
        base_confidence: float,
        meta_analysis: Dict[str, Any] = None
    ) -> float:
        """Calibrate confidence based on meta-reasoning insights"""

        calibrated = base_confidence

        if not meta_analysis:
            return calibrated

        # Adjust based on reasoning quality
        quality_score = meta_analysis.get("reasoning_quality_score", 0.8)
        if quality_score < 0.5:
            calibrated *= 0.7  # Reduce confidence for poor reasoning
        elif quality_score > 0.9:
            calibrated = min(1.0, calibrated * 1.1)  # Slight boost for excellent reasoning

        # Adjust based on risk factors
        risk_count = len(meta_analysis.get("risk_factors", []))
        if risk_count > 2:
            calibrated *= 0.8
        elif risk_count == 0:
            calibrated = min(1.0, calibrated * 1.05)

        # Confidence source diversity
        confidence_sources = meta_analysis.get("confidence_sources", {})
        if len(confidence_sources) > 3:
            calibrated = min(1.0, calibrated * 1.05)  # Boost for diverse sources

        return max(0.0, min(1.0, calibrated))

    # ============= MOE-SPECIFIC METHODS (Optional but Recommended) =============

    def assess_task_suitability(self, task_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Assess how suitable this agent is for a given task.
        Used by MoE router for expert selection.
        """
        capabilities = self.get_capabilities()
        moe_caps = self.get_moe_capabilities()

        # Basic capability matching
        task_type = task_data.get("type", "unknown")
        domain = task_data.get("domain", "general")

        capability_match = 1.0 if task_type in capabilities else 0.5
        domain_match = 1.0 if domain in moe_caps.domains else 0.3

        # Estimate confidence for this task
        estimated_confidence = min(capability_match * domain_match * 0.9, 1.0)

        return {
            "suitability_score": (capability_match + domain_match) / 2,
            "estimated_confidence": estimated_confidence,
            "estimated_latency_ms": moe_caps.typical_latency_ms,
            "can_handle": capability_match > 0.3,
            "reasons": [
                f"Capability match: {capability_match:.2f}",
                f"Domain match: {domain_match:.2f}"
            ]
        }

    def update_moe_performance(self, task_result: ProcessingResult, feedback: Optional[Dict] = None) -> None:
        """
        Update MoE-specific performance metrics.
        Called after each task completion.
        """
        # This would typically update internal performance tracking
        # Agents can override for sophisticated learning
        pass

    def get_load_factor(self) -> float:
        """
        Get current load factor (0.0 = idle, 1.0 = fully loaded).
        Used by MoE router for load balancing.
        """
        # Simple implementation - agents can override
        return 0.0  # Assume idle by default

    def supports_collaborative_processing(self) -> bool:
        """
        Whether this agent can work collaboratively with other agents.
        """
        return True  # Most agents should support collaboration

    def get_expertise_level(self, domain: str) -> ExpertiseLevel:
        """
        Get expertise level for a specific domain.
        """
        moe_caps = self.get_moe_capabilities()
        return moe_caps.domain_expertise.get(domain, ExpertiseLevel.NOVICE)

    def estimate_result_uncertainty(self, input_data: Dict[str, Any]) -> float:
        """
        Estimate uncertainty for a given input before processing.
        Used by MoE system for risk assessment.
        """
        # Simple heuristic - agents should override with domain-specific logic
        input_size = len(str(input_data))
        if input_size < 100:
            return 0.2  # Low uncertainty for small inputs
        elif input_size < 1000:
            return 0.4  # Medium uncertainty
        else:
            return 0.6  # Higher uncertainty for complex inputs

    def get_reasoning_summary(self) -> Dict[str, Any]:
        """Get summary of reasoning capabilities and current state"""
        return {
            "supports_meta_reasoning": self._meta_reasoning_engine is not None,
            "tracks_reasoning_steps": self._reasoning_tracker is not None,
            "recent_decisions": len(self._decision_history),
            "reasoning_strategies": [
                "pattern_matching",  # Base capability
                "evidence_based",
                "domain_specific"
            ],
            "confidence_calibration": {
                "threshold": self.get_confidence_threshold(),
                "recent_average": self._get_recent_average_confidence()
            }
        }

    def _get_recent_average_confidence(self) -> float:
        """Get average confidence from recent decisions"""
        if not self._decision_history:
            return 0.0

        recent = self._decision_history[-10:]  # Last 10 decisions
        confidences = [d.get("confidence", 0) for d in recent]
        return sum(confidences) / len(confidences) if confidences else 0.0