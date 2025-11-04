"""
Human Agent Contract - Extension of Base Contract for Human Workers
================================================================

Extends the standard AgentContract to support human worker patterns:
- Scheduling and availability management
- Asynchronous task processing with real-world timelines
- Qualitative confidence assessment
- Communication and relationship management
- Learning curve tracking

This maintains compatibility with the AI agent ecosystem while
adding human-specific capabilities.
"""

from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional, Tuple, AsyncIterator
from datetime import datetime, timedelta
from enum import Enum
from dataclasses import dataclass, field

from .base_contract import AgentContract, ProcessingContext, ProcessingResult, AgentMetadata


class WorkSchedule(Enum):
    """Standard work schedule patterns"""
    FULL_TIME_9_5 = "full_time_9_5"
    PART_TIME_MORNINGS = "part_time_mornings"
    PART_TIME_EVENINGS = "part_time_evenings"
    WEEKENDS_ONLY = "weekends_only"
    FLEXIBLE = "flexible"
    ON_DEMAND = "on_demand"


class CommunicationPreference(Enum):
    """Communication preferences for human workers"""
    EMAIL_ONLY = "email_only"
    SLACK_PREFERRED = "slack_preferred"
    PHONE_AVAILABLE = "phone_available"
    VIDEO_CALLS_OK = "video_calls_ok"
    PLATFORM_MESSAGES = "platform_messages"


class QualitativeConfidence(Enum):
    """Human-friendly confidence levels"""
    VERY_HIGH = "very_high"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    VERY_LOW = "very_low"
    UNCERTAIN = "uncertain"


@dataclass
class HumanWorkContext:
    """Extended context for human worker tasks"""

    # Scheduling
    deadline_preference: str = "flexible"  # flexible, urgent, extended
    estimated_hours: float = 1.0
    can_split_across_days: bool = True
    preferred_time_of_day: str = "any"  # morning, afternoon, evening, any

    # Communication
    communication_channel: str = "email"
    requires_clarification_call: bool = False
    example_tasks_helpful: bool = True
    detailed_instructions_needed: bool = True

    # Collaboration
    allows_partial_submissions: bool = True
    accepts_iterative_feedback: bool = True
    prefers_batch_work: bool = False

    # Quality expectations
    quality_over_speed: bool = True
    allows_questions: bool = True
    review_cycles_expected: int = 1


@dataclass
class HumanProcessingResult:
    """Extended result that captures human work characteristics"""

    # Standard fields (inherited conceptually)
    success: bool
    output: Dict[str, Any]
    confidence_level: QualitativeConfidence
    actual_hours_spent: float

    # Human-specific fields
    worker_notes: str = ""
    questions_asked: List[str] = field(default_factory=list)
    clarifications_needed: List[str] = field(default_factory=list)
    challenges_encountered: List[str] = field(default_factory=list)
    suggestions_for_future: List[str] = field(default_factory=list)

    # Quality indicators
    self_assessed_quality: float = 4.0  # 1-5 scale
    areas_of_uncertainty: List[str] = field(default_factory=list)
    confidence_factors: List[str] = field(default_factory=list)

    # Work pattern data
    work_sessions: List[Dict[str, Any]] = field(default_factory=list)
    interruptions: int = 0
    break_time_minutes: int = 0

    # Learning and improvement
    new_insights_gained: List[str] = field(default_factory=list)
    would_approach_differently: str = ""
    skill_gaps_identified: List[str] = field(default_factory=list)


class HumanAgentContract(AgentContract):
    """
    Extended contract for human workers that adds human-specific capabilities
    while maintaining compatibility with the AI agent ecosystem.
    """

    def __init__(self):
        super().__init__()

        # Human-specific state
        self._availability_schedule: Dict[str, Any] = {}
        self._communication_preferences: Dict[str, Any] = {}
        self._learning_progress: Dict[str, float] = {}
        self._relationship_quality: float = 0.8  # Start with good relationship

    # ============= HUMAN-SPECIFIC METADATA =============

    @abstractmethod
    def get_human_profile(self) -> Dict[str, Any]:
        """
        Get human worker profile including:
        - Skills and certifications
        - Work preferences and schedule
        - Communication style
        - Performance history
        - Learning trajectory
        """
        pass

    @abstractmethod
    def get_availability_schedule(self) -> Dict[str, Any]:
        """
        Get detailed availability schedule:
        - Weekly schedule patterns
        - Holiday schedules
        - Time zone information
        - Preferred vs available hours
        - Capacity limits
        """
        pass

    # ============= SCHEDULING AND AVAILABILITY =============

    @abstractmethod
    def is_available_at(self, target_datetime: datetime) -> bool:
        """Check if worker is available at specific time"""
        pass

    @abstractmethod
    def get_next_available_slot(self, duration_hours: float) -> Optional[datetime]:
        """Get next available time slot for given duration"""
        pass

    @abstractmethod
    def estimate_completion_time(
        self,
        task_data: Dict[str, Any],
        priority: str = "normal"
    ) -> Tuple[datetime, float]:
        """
        Estimate realistic completion time accounting for:
        - Current workload
        - Task complexity
        - Worker's speed for this type of task
        - Schedule constraints

        Returns: (estimated_completion_datetime, confidence_in_estimate)
        """
        pass

    def can_accept_urgent_work(self) -> bool:
        """Override to indicate if worker accepts urgent/rush jobs"""
        return False

    def get_rush_job_premium(self) -> float:
        """Override to specify premium for urgent work (1.0 = no premium, 2.0 = double rate)"""
        return 1.5

    # ============= COMMUNICATION MANAGEMENT =============

    @abstractmethod
    def get_communication_preferences(self) -> Dict[str, Any]:
        """
        Get communication preferences:
        - Preferred channels (email, slack, phone)
        - Response time expectations
        - Meeting availability
        - Notification preferences
        """
        pass

    @abstractmethod
    async def send_message(
        self,
        message: str,
        channel: str = "default",
        urgency: str = "normal"
    ) -> bool:
        """Send message to human worker"""
        pass

    @abstractmethod
    async def schedule_clarification_call(
        self,
        task_data: Dict[str, Any],
        preferred_times: List[datetime]
    ) -> Optional[datetime]:
        """Schedule clarification call if needed"""
        pass

    def prefers_detailed_instructions(self) -> bool:
        """Override to indicate if worker prefers detailed vs brief instructions"""
        return True

    def benefits_from_examples(self) -> bool:
        """Override to indicate if worker learns better with examples"""
        return True

    # ============= HUMAN-FRIENDLY TASK PROCESSING =============

    @abstractmethod
    async def process_with_human_context(
        self,
        input_data: Dict[str, Any],
        context: ProcessingContext,
        human_context: HumanWorkContext
    ) -> HumanProcessingResult:
        """
        Process task with human-specific context and return human-friendly result.
        This is the human equivalent of the standard process() method.
        """
        pass

    async def process(
        self,
        input_data: Dict[str, Any],
        context: ProcessingContext
    ) -> ProcessingResult:
        """
        Standard process method - converts between AI and human formats.
        This maintains compatibility with the AI agent ecosystem.
        """

        # Convert AI context to human context
        human_context = self._convert_to_human_context(context)

        # Process with human-specific method
        human_result = await self.process_with_human_context(
            input_data, context, human_context
        )

        # Convert human result back to AI format
        ai_result = self._convert_to_ai_result(human_result, context)

        return ai_result

    def _convert_to_human_context(self, ai_context: ProcessingContext) -> HumanWorkContext:
        """Convert AI processing context to human work context"""

        # Map AI urgency to human preferences
        deadline_preference = "flexible"
        if ai_context.timeout_seconds < 3600:  # Less than 1 hour
            deadline_preference = "urgent"
        elif ai_context.timeout_seconds > 86400:  # More than 1 day
            deadline_preference = "extended"

        # Estimate hours based on timeout
        estimated_hours = min(8.0, ai_context.timeout_seconds / 3600)  # Cap at 8 hours

        return HumanWorkContext(
            deadline_preference=deadline_preference,
            estimated_hours=estimated_hours,
            detailed_instructions_needed=True,
            quality_over_speed=ai_context.min_confidence > 0.8,
            allows_questions=True
        )

    def _convert_to_ai_result(
        self,
        human_result: HumanProcessingResult,
        context: ProcessingContext
    ) -> ProcessingResult:
        """Convert human result to AI-compatible format"""

        # Map qualitative confidence to numerical
        confidence_mapping = {
            QualitativeConfidence.VERY_HIGH: 0.95,
            QualitativeConfidence.HIGH: 0.85,
            QualitativeConfidence.MEDIUM: 0.70,
            QualitativeConfidence.LOW: 0.55,
            QualitativeConfidence.VERY_LOW: 0.40,
            QualitativeConfidence.UNCERTAIN: 0.30
        }

        numerical_confidence = confidence_mapping.get(
            human_result.confidence_level, 0.70
        )

        # Convert work time to processing time
        processing_time_ms = int(human_result.actual_hours_spent * 3600 * 1000)

        # Compile evidence from human insights
        evidence = []
        evidence.extend(human_result.confidence_factors)
        evidence.extend(human_result.new_insights_gained)
        if human_result.worker_notes:
            evidence.append(f"Worker notes: {human_result.worker_notes}")

        # Compile assumptions from uncertainties
        assumptions = human_result.areas_of_uncertainty.copy()

        # Build reasoning from human work process
        reasoning_parts = []
        if human_result.work_sessions:
            reasoning_parts.append(f"Completed in {len(human_result.work_sessions)} work sessions")
        if human_result.questions_asked:
            reasoning_parts.append(f"Asked {len(human_result.questions_asked)} clarifying questions")
        if human_result.challenges_encountered:
            reasoning_parts.append(f"Addressed {len(human_result.challenges_encountered)} challenges")

        reasoning = "; ".join(reasoning_parts) if reasoning_parts else "Standard human analysis completed"

        # Determine if human review is needed (paradoxically, humans sometimes need other humans to review)
        requires_review = (
            human_result.confidence_level in [QualitativeConfidence.LOW, QualitativeConfidence.VERY_LOW] or
            len(human_result.areas_of_uncertainty) > 2 or
            human_result.self_assessed_quality < 3.0
        )

        review_reason = None
        if requires_review:
            reasons = []
            if human_result.confidence_level in [QualitativeConfidence.LOW, QualitativeConfidence.VERY_LOW]:
                reasons.append("Low worker confidence")
            if len(human_result.areas_of_uncertainty) > 2:
                reasons.append("Multiple areas of uncertainty")
            if human_result.self_assessed_quality < 3.0:
                reasons.append("Low self-assessed quality")
            review_reason = "; ".join(reasons)

        return ProcessingResult(
            success=human_result.success,
            output=human_result.output,
            confidence=numerical_confidence,
            processing_time_ms=processing_time_ms,
            uncertainty=1.0 - numerical_confidence,
            reasoning=reasoning,
            evidence=evidence,
            assumptions=assumptions,
            agent_id=self.metadata.id,
            agent_version=self.metadata.version,
            requires_human_review=requires_review,
            review_reason=review_reason,
            metrics={
                "human_confidence_text": human_result.confidence_level.value,
                "actual_hours": human_result.actual_hours_spent,
                "self_assessed_quality": human_result.self_assessed_quality,
                "work_sessions": len(human_result.work_sessions),
                "questions_asked": len(human_result.questions_asked),
                "relationship_quality": self._relationship_quality
            }
        )

    # ============= LEARNING AND DEVELOPMENT =============

    @abstractmethod
    def get_learning_progress(self) -> Dict[str, Any]:
        """
        Get learning progress and skill development:
        - Skill improvement over time
        - Areas of strength and weakness
        - Training recommendations
        - Performance trends
        """
        pass

    @abstractmethod
    async def provide_learning_feedback(
        self,
        task_result: HumanProcessingResult,
        expert_feedback: Dict[str, Any]
    ) -> bool:
        """
        Provide learning feedback to help human worker improve.
        Unlike AI agents, humans benefit from explanatory feedback.
        """
        pass

    def track_skill_development(
        self,
        task_type: str,
        performance_score: float,
        areas_improved: List[str]
    ) -> None:
        """Track skill development over time"""

        if task_type not in self._learning_progress:
            self._learning_progress[task_type] = 0.5

        # Simple learning curve model
        old_skill = self._learning_progress[task_type]
        learning_rate = 0.1
        new_skill = old_skill + learning_rate * (performance_score - old_skill)
        self._learning_progress[task_type] = min(1.0, max(0.0, new_skill))

    def get_skill_level(self, task_type: str) -> float:
        """Get current skill level for task type (0.0 to 1.0)"""
        return self._learning_progress.get(task_type, 0.5)

    # ============= RELATIONSHIP MANAGEMENT =============

    def get_relationship_quality(self) -> float:
        """Get relationship quality score (0.0 to 1.0)"""
        return self._relationship_quality

    def update_relationship_quality(self, feedback_quality: float, communication_rating: float) -> None:
        """Update relationship quality based on interactions"""

        # Simple relationship model
        interaction_score = (feedback_quality + communication_rating) / 2
        relationship_learning_rate = 0.05

        self._relationship_quality += relationship_learning_rate * (interaction_score - self._relationship_quality)
        self._relationship_quality = min(1.0, max(0.0, self._relationship_quality))

    def prefers_long_term_assignments(self) -> bool:
        """Override to indicate preference for ongoing vs one-off work"""
        return True  # Most humans prefer relationship continuity

    def values_feedback_and_recognition(self) -> bool:
        """Override to indicate importance of feedback"""
        return True  # Humans generally value feedback more than AI agents

    # ============= COST AND EFFICIENCY =============

    @abstractmethod
    def get_hourly_rate(self, task_type: str = "general") -> float:
        """Get hourly rate for different types of work"""
        pass

    @abstractmethod
    def estimate_total_cost(
        self,
        task_data: Dict[str, Any],
        include_communication_time: bool = True
    ) -> Dict[str, float]:
        """
        Estimate total cost including:
        - Core work time
        - Communication/clarification time
        - Review cycles
        - Rush premiums if applicable

        Returns: {
            "base_cost": float,
            "communication_cost": float,
            "total_cost": float,
            "cost_confidence": float
        }
        """
        pass

    def get_efficiency_factors(self) -> Dict[str, float]:
        """
        Get factors that affect work efficiency:
        - Time of day preferences
        - Task switching costs
        - Batch work advantages
        - Learning curve effects
        """
        return {
            "time_of_day_variance": 0.2,  # 20% efficiency variance by time
            "task_switching_penalty": 0.15,  # 15% penalty for task switching
            "batch_work_bonus": 0.1,  # 10% bonus for similar tasks
            "learning_curve_benefit": 0.05  # 5% improvement per similar task
        }

    # ============= QUALITY ASSURANCE =============

    def get_quality_indicators(self) -> Dict[str, Any]:
        """
        Get quality indicators specific to human workers:
        - Consistency over time
        - Attention to detail patterns
        - Question-asking frequency
        - Self-correction ability
        """
        return {
            "asks_clarifying_questions": True,
            "self_corrects_errors": True,
            "consistent_over_time": True,
            "attention_to_detail": "high",
            "follows_instructions": "excellent",
            "creative_problem_solving": "good"
        }

    def supports_iterative_improvement(self) -> bool:
        """Humans typically excel at iterative improvement"""
        return True

    def can_handle_ambiguous_tasks(self) -> bool:
        """Override based on worker's ability to handle ambiguity"""
        return True  # Humans generally better at ambiguity than AI

    # ============= INTEGRATION WITH AI ECOSYSTEM =============

    def get_ai_collaboration_style(self) -> str:
        """How this human worker collaborates with AI agents"""
        return "complementary"  # complementary, supervisory, peer, subordinate

    def can_verify_ai_outputs(self) -> bool:
        """Whether this worker can effectively review AI agent outputs"""
        return True

    def provides_ai_training_data(self) -> bool:
        """Whether this worker's outputs can train AI agents"""
        return True

    # ============= SPECIALIZED HUMAN CAPABILITIES =============

    def excels_at_edge_cases(self) -> bool:
        """Humans typically better at handling edge cases"""
        return True

    def provides_contextual_judgment(self) -> bool:
        """Humans provide contextual and ethical judgment"""
        return True

    def handles_subjective_evaluation(self) -> bool:
        """Humans better at subjective/qualitative evaluation"""
        return True

    def brings_domain_expertise(self) -> List[str]:
        """Override to list areas of deep domain expertise"""
        return []

    def offers_creative_solutions(self) -> bool:
        """Humans can provide creative, out-of-the-box solutions"""
        return True


# Utility functions for human worker management

def create_human_agent_metadata(
    worker_profile: Dict[str, Any],
    team: str = "human-workers"
) -> AgentMetadata:
    """Create AgentMetadata for a human worker"""

    worker_id = worker_profile.get("worker_id", "unknown")
    name = worker_profile.get("name", "Human Worker")
    skills = worker_profile.get("skills", [])
    domains = worker_profile.get("domains", ["general"])

    return AgentMetadata(
        id=f"HUMAN-{team.upper()}-{worker_id}",
        name=f"Human Worker: {name}",
        version="1.0.0",
        team=team,
        maintainers=[worker_profile.get("email", "unknown@example.com")],
        description=f"Human crowd worker specialized in {', '.join(skills[:3])}",
        long_description=f"Experienced human worker with expertise in {', '.join(domains)}. "
                        f"Provides high-quality analysis with contextual judgment and creative problem-solving.",
        purpose_statement=f"I help analyze and process tasks requiring human judgment, "
                         f"contextual understanding, and domain expertise.",
        problems_solved=[
            "Complex qualitative analysis",
            "Edge case handling",
            "Subjective evaluation",
            "Domain-specific expertise",
            "Creative problem solving"
        ],
        category="human_worker",
        tags=["human", "quality_analysis", "domain_expert"] + skills[:3],
        input_types=["text", "data", "images", "documents"],
        output_types=["analysis", "recommendations", "classifications", "insights"],
        min_confidence_threshold=0.6,  # Lower for human qualitative assessment
        requires_gpu=False,
        estimated_memory_mb=0,  # Humans don't use system memory
        moe_capabilities=MoECapabilities(
            domains=domains,
            domain_expertise={domain: ExpertiseLevel.EXPERT for domain in domains[:2]},
            typical_latency_ms=int(worker_profile.get("average_turnaround_hours", 8) * 3600 * 1000),
            max_concurrent_tasks=worker_profile.get("max_daily_tasks", 5),
            preferred_task_types=skills,
            historical_accuracy=worker_profile.get("completion_rate", 0.9),
            peer_trust_score=worker_profile.get("average_rating", 4.0) / 5.0,
            supports_online_learning=True,
            adaptation_rate=0.2  # Humans adapt more slowly but more thoughtfully
        ),
        created_with="human_worker_adapter"
    )


def estimate_human_vs_ai_suitability(task_data: Dict[str, Any]) -> Dict[str, float]:
    """
    Estimate whether a task is better suited for humans vs AI.

    Returns: {
        "human_suitability": float (0.0 to 1.0),
        "ai_suitability": float (0.0 to 1.0),
        "reasoning": [list of reasons]
    }
    """

    human_score = 0.5
    ai_score = 0.5
    reasoning = []

    # Factors that favor humans
    task_content = str(task_data.get("data", "")).lower()

    if "subjective" in task_content or "opinion" in task_content:
        human_score += 0.2
        reasoning.append("Subjective evaluation favors human judgment")

    if "creative" in task_content or "innovative" in task_content:
        human_score += 0.2
        reasoning.append("Creative tasks better suited for humans")

    if "edge case" in task_content or "unusual" in task_content:
        human_score += 0.15
        reasoning.append("Edge cases better handled by humans")

    if "context" in task_content or "nuanced" in task_content:
        human_score += 0.15
        reasoning.append("Contextual understanding favors humans")

    # Factors that favor AI
    if "calculate" in task_content or "metrics" in task_content:
        ai_score += 0.2
        reasoning.append("Mathematical calculations favor AI")

    if "large dataset" in task_content or "thousands" in task_content:
        ai_score += 0.2
        reasoning.append("Large-scale processing favors AI")

    if "immediate" in task_content or "urgent" in task_content:
        ai_score += 0.15
        reasoning.append("Immediate response time favors AI")

    if "structured" in task_content or "format" in task_content:
        ai_score += 0.1
        reasoning.append("Structured outputs favor AI")

    # Normalize scores
    total = human_score + ai_score
    human_score = min(1.0, human_score)
    ai_score = min(1.0, ai_score)

    return {
        "human_suitability": human_score,
        "ai_suitability": ai_score,
        "reasoning": reasoning
    }