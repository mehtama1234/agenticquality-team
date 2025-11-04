"""
Sophisticated Expert Routing Strategies - WHO Framework
=======================================================

Consolidated routing algorithms from all existing MoE systems:
- Multi-factor routing from /moe_framework/
- Domain-specific patterns from /moe/annotation_moe_system.py and /moe/trading_moe_system.py
- Clean abstractions from /moe_system/
"""

import asyncio
import math
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from enum import Enum
from abc import ABC, abstractmethod

from ..core.task import Task, TaskPriority, TaskType
from ..core.expert import Expert, ExpertiseLevel
from ..core.config import RoutingStrategy, DomainStakes
from ..core.evaluation_config import get_domain_weights
from ..core.flexible_config import get_config
from ..core.domain_profiles import get_domain_profile


@dataclass
class RoutingFactors:
    """Multi-factor routing criteria from MoEVision.pdf"""
    stakes: float          # 0.0 (low) to 1.0 (critical)
    novelty: float         # 0.0 (routine) to 1.0 (novel)
    speed: float           # 0.0 (no rush) to 1.0 (urgent)
    trust: float           # 0.0 (low trust needed) to 1.0 (high trust required)
    complexity: float      # 0.0 (simple) to 1.0 (complex)
    cost_sensitivity: float # 0.0 (cost doesn't matter) to 1.0 (cost critical)

    def __post_init__(self):
        """Ensure all factors are in valid range"""
        for field_name in ["stakes", "novelty", "speed", "trust", "complexity", "cost_sensitivity"]:
            value = getattr(self, field_name)
            setattr(self, field_name, max(0.0, min(1.0, value)))


@dataclass
class ExpertAssessment:
    """Assessment of an expert for a specific task"""
    expert: Expert
    suitability_score: float
    confidence_estimate: float
    estimated_latency_ms: float
    estimated_cost: float
    risk_factors: List[str]
    strengths: List[str]
    load_factor: float
    domain_expertise: ExpertiseLevel
    recent_performance: float


@dataclass
class RoutingResult:
    """Result of expert routing decision"""
    selected_experts: List[Expert]
    strategy_used: RoutingStrategy
    factors: RoutingFactors
    routing_confidence: float
    reasoning: str
    alternatives: List[Expert]
    expected_performance: Dict[str, float]
    execution_plan: Dict[str, Any]
    fallback_experts: List[Expert]


class BaseRoutingStrategy(ABC):
    """Base class for routing strategies"""

    def __init__(self, config: Dict[str, Any]):
        self.config = config

    @abstractmethod
    async def route(self, task: Task, experts: List[Expert], factors: RoutingFactors) -> RoutingResult:
        """Route task to optimal experts"""
        pass

    def assess_experts(self, task: Task, experts: List[Expert]) -> List[ExpertAssessment]:
        """Assess all experts for the given task"""
        assessments = []

        for expert in experts:
            # Get basic assessment from expert
            assessment_data = expert.assess_task_suitability(task)

            # Get performance metrics
            metrics = expert.get_metrics()

            # Create comprehensive assessment
            assessment = ExpertAssessment(
                expert=expert,
                suitability_score=assessment_data["suitability_score"],
                confidence_estimate=assessment_data["estimated_confidence"],
                estimated_latency_ms=assessment_data["estimated_latency_ms"],
                estimated_cost=metrics.cost_per_task,
                risk_factors=self._identify_risk_factors(expert, task),
                strengths=self._identify_strengths(expert, task),
                load_factor=expert.get_load_factor(),
                domain_expertise=expert.profile.get_expertise_level(task.domain),
                recent_performance=metrics.domain_performance.get(task.domain, 0.8)
            )

            assessments.append(assessment)

        return assessments

    def _identify_risk_factors(self, expert: Expert, task: Task) -> List[str]:
        """Identify risk factors for expert-task combination"""
        risks = []
        metrics = expert.get_metrics()

        if metrics.success_rate < 0.8:
            risks.append("Low success rate")

        if expert.get_load_factor() > 0.8:
            risks.append("High current load")

        if task.domain not in expert.profile.domains:
            risks.append("Domain mismatch")

        if metrics.avg_processing_time_ms > task.get_timeout_seconds() * 1000:
            risks.append("Potential timeout")

        return risks

    def _identify_strengths(self, expert: Expert, task: Task) -> List[str]:
        """Identify strengths for expert-task combination"""
        strengths = []
        metrics = expert.get_metrics()

        if metrics.success_rate > 0.9:
            strengths.append("High success rate")

        if expert.get_load_factor() < 0.3:
            strengths.append("Low current load")

        expertise_level = expert.profile.get_expertise_level(task.domain)
        if expertise_level in [ExpertiseLevel.EXPERT, ExpertiseLevel.SPECIALIST, ExpertiseLevel.MASTER]:
            strengths.append(f"High domain expertise ({expertise_level.value})")

        if metrics.avg_processing_time_ms < 1000:
            strengths.append("Fast processing")

        return strengths


class SingleBestStrategy(BaseRoutingStrategy):
    """Select single best expert based on overall suitability"""

    async def route(self, task: Task, experts: List[Expert], factors: RoutingFactors) -> RoutingResult:
        assessments = self.assess_experts(task, experts)

        if not assessments:
            return RoutingResult(
                selected_experts=[],
                strategy_used=RoutingStrategy.SINGLE_BEST,
                factors=factors,
                routing_confidence=0.0,
                reasoning="No experts available",
                alternatives=[],
                expected_performance={},
                execution_plan={},
                fallback_experts=[]
            )

        # Score experts based on multiple factors
        scored_assessments = []
        for assessment in assessments:
            score = self._calculate_expert_score(assessment, factors)
            scored_assessments.append((score, assessment))

        # Sort by score
        scored_assessments.sort(key=lambda x: x[0], reverse=True)

        best_assessment = scored_assessments[0][1]
        alternatives = [assessment.expert for _, assessment in scored_assessments[1:4]]

        return RoutingResult(
            selected_experts=[best_assessment.expert],
            strategy_used=RoutingStrategy.SINGLE_BEST,
            factors=factors,
            routing_confidence=best_assessment.suitability_score,
            reasoning=f"Selected {best_assessment.expert.profile.name} with score {scored_assessments[0][0]:.3f}",
            alternatives=alternatives,
            expected_performance={
                "confidence": best_assessment.confidence_estimate,
                "latency_ms": best_assessment.estimated_latency_ms,
                "cost": best_assessment.estimated_cost
            },
            execution_plan={"mode": "single", "timeout_ms": best_assessment.estimated_latency_ms * 1.5},
            fallback_experts=alternatives[:2]
        )

    def _calculate_expert_score(self, assessment: ExpertAssessment, factors: RoutingFactors) -> float:
        """Calculate overall expert score based on routing factors and dimension performance"""
        base_score = assessment.suitability_score

        # Apply factor-based adjustments
        speed_bonus = (1 - assessment.estimated_latency_ms / 10000) * factors.speed * 0.2
        trust_bonus = assessment.confidence_estimate * factors.trust * 0.2
        cost_penalty = assessment.estimated_cost * factors.cost_sensitivity * 0.1
        load_penalty = assessment.load_factor * 0.1

        # NEW: Add dimension-based scoring if task has domain
        dimension_score = 0.5  # Default
        if hasattr(factors, 'task') and factors.task and hasattr(factors.task, 'domain'):
            try:
                dimension_score = assessment.expert.metrics.evaluation_metrics.get_domain_weighted_score(factors.task.domain)
            except (AttributeError, KeyError):
                # Fallback if evaluation metrics not available
                dimension_score = 0.5

        # Combine all factors
        factor_score = base_score + speed_bonus + trust_bonus - cost_penalty - load_penalty

        # Weight dimension score higher for better domain alignment
        final_score = (dimension_score * 0.6) + (factor_score * 0.4)

        return max(0.0, min(1.0, final_score))


class MultiFactorStrategy(BaseRoutingStrategy):
    """Sophisticated multi-factor routing considering all aspects"""

    async def route(self, task: Task, experts: List[Expert], factors: RoutingFactors) -> RoutingResult:
        assessments = self.assess_experts(task, experts)

        if not assessments:
            return self._create_empty_result(factors)

        # Multi-factor scoring
        scored_experts = []
        for assessment in assessments:
            factor_scores = self._calculate_factor_scores(assessment, factors, task)
            overall_score = self._combine_factor_scores(factor_scores, factors)
            scored_experts.append((overall_score, assessment, factor_scores))

        # Sort by overall score
        scored_experts.sort(key=lambda x: x[0], reverse=True)

        # Select optimal number of experts
        num_experts = self._determine_expert_count(task, factors, scored_experts)
        selected_experts = [assessment.expert for _, assessment, _ in scored_experts[:num_experts]]

        # Calculate routing confidence
        routing_confidence = self._calculate_routing_confidence(scored_experts[:num_experts], task.domain)

        return RoutingResult(
            selected_experts=selected_experts,
            strategy_used=RoutingStrategy.MULTI_FACTOR,
            factors=factors,
            routing_confidence=routing_confidence,
            reasoning=self._generate_multi_factor_reasoning(scored_experts[:num_experts]),
            alternatives=[assessment.expert for _, assessment, _ in scored_experts[num_experts:num_experts+3]],
            expected_performance=self._calculate_expected_performance(scored_experts[:num_experts]),
            execution_plan=self._create_execution_plan(selected_experts, factors),
            fallback_experts=[assessment.expert for _, assessment, _ in scored_experts[num_experts:num_experts+2]]
        )

    def _calculate_factor_scores(self, assessment: ExpertAssessment, factors: RoutingFactors, task: Task) -> Dict[str, float]:
        """Calculate individual factor scores including dimension performance"""
        # Calculate dimension performance score for this task's domain
        dimension_performance = 0.5  # Default
        try:
            if hasattr(assessment.expert, 'metrics') and hasattr(assessment.expert.metrics, 'evaluation_metrics'):
                dimension_performance = assessment.expert.metrics.evaluation_metrics.get_domain_weighted_score(task.domain)
        except (AttributeError, KeyError):
            # Fallback if evaluation metrics not available
            dimension_performance = 0.5

        # Get configurable thresholds
        speed_normalization_ms = get_config("router.threshold.speed_normalization_ms", task.domain, 10000)
        cost_ceiling = get_config("router.threshold.cost_ceiling", task.domain, 1.0)

        return {
            "suitability": assessment.suitability_score,
            "speed": max(0, 1 - assessment.estimated_latency_ms / speed_normalization_ms),
            "trust": assessment.confidence_estimate,
            "cost": max(0, 1 - assessment.estimated_cost / cost_ceiling),
            "load": max(0, 1 - assessment.load_factor),
            "expertise": self._expertise_to_score(assessment.domain_expertise),
            "recent_performance": assessment.recent_performance,
            "availability": 1.0 if assessment.expert.is_available() else 0.0,
            "dimension_performance": dimension_performance
        }

    def _expertise_to_score(self, expertise: ExpertiseLevel) -> float:
        """Convert expertise level to numerical score using configurable values"""
        return {
            ExpertiseLevel.NOVICE: get_config("router.expertise.novice_score", domain=None, default=0.2),
            ExpertiseLevel.INTERMEDIATE: get_config("router.expertise.intermediate_score", domain=None, default=0.5),
            ExpertiseLevel.EXPERT: get_config("router.expertise.expert_score", domain=None, default=0.8),
            ExpertiseLevel.SPECIALIST: get_config("router.expertise.specialist_score", domain=None, default=0.9),
            ExpertiseLevel.MASTER: get_config("router.expertise.master_score", domain=None, default=1.0)
        }.get(expertise, 0.3)

    def _combine_factor_scores(self, factor_scores: Dict[str, float], factors: RoutingFactors) -> float:
        """Combine individual factor scores into overall score with configurable weights"""
        # Get configurable weights - domain can be extracted from factors if available
        domain = getattr(factors, 'task', None) and getattr(factors.task, 'domain', None)

        weights = {
            "suitability": get_config("router.weight.suitability", domain, 0.20),
            "speed": factors.speed * get_config("router.weight.speed_factor", domain, 0.15),
            "trust": factors.trust * get_config("router.weight.trust_factor", domain, 0.12),
            "cost": factors.cost_sensitivity * get_config("router.weight.cost_factor", domain, 0.08),
            "load": get_config("router.weight.load", domain, 0.08),
            "expertise": factors.stakes * get_config("router.weight.expertise_factor", domain, 0.12),
            "recent_performance": get_config("router.weight.recent_performance", domain, 0.08),
            "availability": get_config("router.weight.availability", domain, 0.05),
            "dimension_performance": get_config("router.weight.dimension_performance", domain, 0.12)
        }

        # Add dimension performance score if available
        if "dimension_performance" not in factor_scores:
            factor_scores["dimension_performance"] = 0.5  # Default

        # Normalize weights
        total_weight = sum(weights.values())
        normalized_weights = {k: v / total_weight for k, v in weights.items()}

        # Calculate weighted score
        score = sum(factor_scores.get(factor, 0.5) * weight for factor, weight in normalized_weights.items())
        return max(0.0, min(1.0, score))

    def _determine_expert_count(self, task: Task, factors: RoutingFactors, scored_experts: List) -> int:
        """Determine optimal number of experts based on configurable thresholds"""
        base_count = 1

        # Get configurable thresholds
        high_stakes_threshold = get_config("router.threshold.high_stakes", task.domain, 0.8)
        critical_stakes_threshold = get_config("router.threshold.critical_stakes", task.domain, 0.9)
        high_complexity_threshold = get_config("router.threshold.high_complexity", task.domain, 0.8)
        min_expert_score = get_config("router.threshold.min_expert_score", task.domain, 0.3)

        # Check domain profile for preferred expert count
        domain_profile = get_domain_profile(task.domain)
        if domain_profile:
            base_count = domain_profile.max_experts_preferred
        else:
            # Increase count for high-stakes tasks
            if factors.stakes > high_stakes_threshold:
                base_count = 2
            if factors.stakes > critical_stakes_threshold:
                base_count = 3

        # Increase count if requiring consensus
        if task.requires_consensus():
            base_count = max(2, base_count)
        elif domain_profile and domain_profile.requires_consensus:
            base_count = max(2, base_count)

        # Consider complexity
        if factors.complexity > high_complexity_threshold:
            base_count += 1

        # Limit by available experts and configuration
        max_experts = get_config("router.max_experts_per_task", task.domain, 3)
        available_experts = len([score for score, _, _ in scored_experts if score > min_expert_score])

        return min(base_count, max_experts, available_experts)

    def _calculate_routing_confidence(self, selected_scored_experts: List, domain: str = None) -> float:
        """Calculate confidence in routing decision using configurable boost factor"""
        if not selected_scored_experts:
            return 0.0

        scores = [score for score, _, _ in selected_scored_experts]
        avg_score = sum(scores) / len(scores)

        # Boost confidence for consensus using configurable factor
        if len(scores) > 1:
            score_variance = np.var(scores)
            consensus_boost_factor = get_config("router.consensus.boost_factor", domain, 0.1)
            consensus_boost = max(0, consensus_boost_factor * (1 - score_variance))
            return min(1.0, avg_score + consensus_boost)

        return avg_score

    def _generate_multi_factor_reasoning(self, selected_scored_experts: List) -> str:
        """Generate reasoning for multi-factor selection"""
        if not selected_scored_experts:
            return "No suitable experts found"

        expert_names = [assessment.expert.profile.name for _, assessment, _ in selected_scored_experts]
        avg_score = sum(score for score, _, _ in selected_scored_experts) / len(selected_scored_experts)

        return f"Selected {len(expert_names)} experts: {', '.join(expert_names)} with avg score {avg_score:.3f}"

    def _calculate_expected_performance(self, selected_scored_experts: List) -> Dict[str, float]:
        """Calculate expected performance metrics"""
        if not selected_scored_experts:
            return {}

        confidences = [assessment.confidence_estimate for _, assessment, _ in selected_scored_experts]
        latencies = [assessment.estimated_latency_ms for _, assessment, _ in selected_scored_experts]
        costs = [assessment.estimated_cost for _, assessment, _ in selected_scored_experts]

        return {
            "avg_confidence": sum(confidences) / len(confidences),
            "max_latency_ms": max(latencies),
            "total_cost": sum(costs)
        }

    def _create_execution_plan(self, experts: List[Expert], factors: RoutingFactors) -> Dict[str, Any]:
        """Create execution plan for selected experts"""
        if len(experts) == 1:
            return {"mode": "single", "timeout_factor": 1.2}

        # Determine execution mode based on factors
        if factors.speed > 0.8:
            return {"mode": "parallel", "timeout_factor": 1.1}
        elif factors.stakes > 0.9:
            return {"mode": "sequential", "timeout_factor": 2.0}
        else:
            return {"mode": "parallel", "timeout_factor": 1.3}

    def _create_empty_result(self, factors: RoutingFactors) -> RoutingResult:
        """Create empty result when no experts available"""
        return RoutingResult(
            selected_experts=[],
            strategy_used=RoutingStrategy.MULTI_FACTOR,
            factors=factors,
            routing_confidence=0.0,
            reasoning="No experts available",
            alternatives=[],
            expected_performance={},
            execution_plan={},
            fallback_experts=[]
        )


class StakesOptimizedStrategy(BaseRoutingStrategy):
    """Conservative strategy optimized for high-stakes domains"""

    async def route(self, task: Task, experts: List[Expert], factors: RoutingFactors) -> RoutingResult:
        assessments = self.assess_experts(task, experts)

        # Filter to only high-trust experts
        min_trust_score = 0.9 if factors.stakes > 0.8 else 0.8
        high_trust_experts = [
            assessment for assessment in assessments
            if (assessment.confidence_estimate >= min_trust_score and
                assessment.recent_performance >= 0.85 and
                len(assessment.risk_factors) <= 1)
        ]

        if not high_trust_experts:
            return RoutingResult(
                selected_experts=[],
                strategy_used=RoutingStrategy.STAKES_OPTIMIZED,
                factors=factors,
                routing_confidence=0.0,
                reasoning="No experts meet high-stakes requirements",
                alternatives=[],
                expected_performance={},
                execution_plan={},
                fallback_experts=[]
            )

        # Require consensus for very high stakes
        if factors.stakes > 0.9:
            num_experts = min(3, len(high_trust_experts))
        else:
            num_experts = min(2, len(high_trust_experts))

        # Sort by reliability (combination of performance and low risk)
        reliability_scored = []
        for assessment in high_trust_experts:
            reliability_score = (
                assessment.recent_performance * 0.4 +
                assessment.confidence_estimate * 0.3 +
                (1 - len(assessment.risk_factors) / 5) * 0.3
            )
            reliability_scored.append((reliability_score, assessment))

        reliability_scored.sort(key=lambda x: x[0], reverse=True)

        selected_experts = [assessment.expert for _, assessment in reliability_scored[:num_experts]]

        return RoutingResult(
            selected_experts=selected_experts,
            strategy_used=RoutingStrategy.STAKES_OPTIMIZED,
            factors=factors,
            routing_confidence=sum(score for score, _ in reliability_scored[:num_experts]) / num_experts,
            reasoning=f"Conservative selection of {num_experts} high-reliability experts for high-stakes task",
            alternatives=[assessment.expert for _, assessment in reliability_scored[num_experts:num_experts+2]],
            expected_performance={
                "reliability_focus": True,
                "consensus_required": num_experts > 1
            },
            execution_plan={"mode": "sequential", "validation_required": True},
            fallback_experts=[]
        )


class SpeedOptimizedStrategy(BaseRoutingStrategy):
    """Speed-focused strategy for time-critical tasks"""

    async def route(self, task: Task, experts: List[Expert], factors: RoutingFactors) -> RoutingResult:
        assessments = self.assess_experts(task, experts)

        # Filter to fast experts
        speed_threshold = 3000 if factors.speed > 0.8 else 5000  # milliseconds
        fast_experts = [
            assessment for assessment in assessments
            if (assessment.estimated_latency_ms <= speed_threshold and
                assessment.load_factor < 0.8 and
                assessment.suitability_score > 0.5)
        ]

        if not fast_experts:
            # Fallback to fastest available
            fast_experts = sorted(assessments, key=lambda x: x.estimated_latency_ms)[:2]

        # For speed, prefer single expert unless quality would suffer significantly
        if fast_experts:
            best_fast = max(fast_experts, key=lambda x: x.suitability_score)

            # Use single expert if confidence is sufficient
            if best_fast.confidence_estimate >= 0.7:
                selected_experts = [best_fast.expert]
            else:
                # Use top 2 fast experts in parallel
                selected_experts = [assessment.expert for assessment in fast_experts[:2]]
        else:
            selected_experts = []

        return RoutingResult(
            selected_experts=selected_experts,
            strategy_used=RoutingStrategy.SPEED_OPTIMIZED,
            factors=factors,
            routing_confidence=best_fast.confidence_estimate if fast_experts else 0.0,
            reasoning=f"Speed-optimized selection prioritizing sub-{speed_threshold}ms response",
            alternatives=[assessment.expert for assessment in fast_experts[len(selected_experts):len(selected_experts)+2]],
            expected_performance={
                "speed_focus": True,
                "max_latency_ms": max(a.estimated_latency_ms for a in fast_experts[:len(selected_experts)]) if selected_experts else 0
            },
            execution_plan={"mode": "parallel", "timeout_ms": speed_threshold},
            fallback_experts=[]
        )


class ConsensusStrategy(BaseRoutingStrategy):
    """Consensus-focused strategy requiring agreement between experts"""

    async def route(self, task: Task, experts: List[Expert], factors: RoutingFactors) -> RoutingResult:
        assessments = self.assess_experts(task, experts)

        # Filter to suitable experts
        suitable_experts = [
            assessment for assessment in assessments
            if assessment.suitability_score > 0.6
        ]

        if len(suitable_experts) < 2:
            return RoutingResult(
                selected_experts=[],
                strategy_used=RoutingStrategy.CONSENSUS,
                factors=factors,
                routing_confidence=0.0,
                reasoning="Insufficient experts for consensus",
                alternatives=[],
                expected_performance={},
                execution_plan={},
                fallback_experts=[]
            )

        # Select 3 experts for robust consensus
        num_experts = min(3, len(suitable_experts))

        # Prefer diverse experts to avoid groupthink
        diverse_experts = self._select_diverse_experts(suitable_experts, num_experts)

        return RoutingResult(
            selected_experts=[assessment.expert for assessment in diverse_experts],
            strategy_used=RoutingStrategy.CONSENSUS,
            factors=factors,
            routing_confidence=sum(a.suitability_score for a in diverse_experts) / len(diverse_experts),
            reasoning=f"Consensus-based selection of {num_experts} diverse experts",
            alternatives=[],
            expected_performance={
                "consensus_required": True,
                "diversity_optimized": True
            },
            execution_plan={"mode": "parallel", "consensus_threshold": 0.67},
            fallback_experts=[]
        )

    def _select_diverse_experts(self, assessments: List[ExpertAssessment], count: int) -> List[ExpertAssessment]:
        """Select diverse experts to avoid groupthink"""
        # Simple diversity heuristic - different expert types/capabilities
        selected = []
        used_capabilities = set()

        # Sort by suitability
        sorted_assessments = sorted(assessments, key=lambda x: x.suitability_score, reverse=True)

        for assessment in sorted_assessments:
            if len(selected) >= count:
                break

            # Check if this expert adds diversity
            expert_capabilities = set(cap.value for cap in assessment.expert.profile.capabilities)

            if not selected or not expert_capabilities.intersection(used_capabilities):
                selected.append(assessment)
                used_capabilities.update(expert_capabilities)

        # Fill remaining slots with best available if needed
        while len(selected) < count and len(selected) < len(sorted_assessments):
            for assessment in sorted_assessments:
                if assessment not in selected:
                    selected.append(assessment)
                    break

        return selected


# Strategy factory
ROUTING_STRATEGIES = {
    RoutingStrategy.SINGLE_BEST: SingleBestStrategy,
    RoutingStrategy.MULTI_FACTOR: MultiFactorStrategy,
    RoutingStrategy.STAKES_OPTIMIZED: StakesOptimizedStrategy,
    RoutingStrategy.SPEED_OPTIMIZED: SpeedOptimizedStrategy,
    RoutingStrategy.CONSENSUS: ConsensusStrategy,
    # ENSEMBLE strategy would combine multiple strategies
}


def create_routing_strategy(strategy: RoutingStrategy, config: Dict[str, Any]) -> BaseRoutingStrategy:
    """Factory function to create routing strategy"""
    strategy_class = ROUTING_STRATEGIES.get(strategy, MultiFactorStrategy)
    return strategy_class(config)