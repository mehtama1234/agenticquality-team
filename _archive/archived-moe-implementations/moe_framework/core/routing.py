"""
Sophisticated Expert Routing - WHO Framework Implementation
===========================================================

Advanced routing algorithms implementing multi-factor decision making:
- Stakes assessment (how critical is this task?)
- Novelty detection (how familiar is this task?)
- Speed requirements (how urgent is this task?)
- Trust requirements (what confidence level needed?)

Based on MoEVision.pdf routing strategies.
"""

import asyncio
import math
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from enum import Enum

from .task import Task, TaskPriority
from .expert import Expert

class RoutingStrategy(Enum):
    """Advanced routing strategies"""
    SINGLE_BEST = "single_best"
    MULTI_FACTOR = "multi_factor"
    ENSEMBLE = "ensemble"
    STAKES_OPTIMIZED = "stakes_optimized"
    SPEED_OPTIMIZED = "speed_optimized"
    CONSENSUS = "consensus"

@dataclass
class RoutingFactors:
    """Multi-factor routing criteria from MoEVision.pdf"""
    stakes: float          # 0.0 (low) to 1.0 (critical)
    novelty: float         # 0.0 (routine) to 1.0 (novel)
    speed: float           # 0.0 (no rush) to 1.0 (urgent)
    trust: float           # 0.0 (low trust needed) to 1.0 (high trust required)

@dataclass
class RoutingResult:
    """Result of expert routing decision"""
    selected_experts: List[Expert]
    strategy: RoutingStrategy
    factors: RoutingFactors
    confidence: float
    reasoning: str
    alternatives: List[Expert]
    expected_performance: Dict[str, float]

class ExpertRouter:
    """
    Sophisticated expert routing implementing WHO framework

    Uses advanced algorithms to select optimal experts based on:
    - Multi-factor analysis (stakes, novelty, speed, trust)
    - Historical performance patterns
    - Domain-specific routing rules
    - Load balancing and resource optimization
    """

    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.routing_history: List[Dict[str, Any]] = []
        self.expert_performance_cache: Dict[str, Dict[str, float]] = {}

        # Domain-specific routing configurations
        self.domain_routing_rules = {
            "medical": {
                "min_experts": 2,
                "max_experts": 3,
                "consensus_required": True,
                "min_trust_score": 0.95,
                "preferred_strategy": RoutingStrategy.CONSENSUS,
                "factors": RoutingFactors(stakes=0.95, novelty=0.3, speed=0.4, trust=0.98)
            },
            "legal": {
                "min_experts": 2,
                "max_experts": 3,
                "consensus_required": True,
                "min_trust_score": 0.90,
                "preferred_strategy": RoutingStrategy.STAKES_OPTIMIZED,
                "factors": RoutingFactors(stakes=0.90, novelty=0.4, speed=0.3, trust=0.92)
            },
            "financial": {
                "min_experts": 1,
                "max_experts": 2,
                "consensus_required": False,
                "min_trust_score": 0.85,
                "preferred_strategy": RoutingStrategy.SPEED_OPTIMIZED,
                "factors": RoutingFactors(stakes=0.80, novelty=0.6, speed=0.95, trust=0.85)
            },
            "entertainment": {
                "min_experts": 1,
                "max_experts": 2,
                "consensus_required": False,
                "min_trust_score": 0.70,
                "preferred_strategy": RoutingStrategy.MULTI_FACTOR,
                "factors": RoutingFactors(stakes=0.50, novelty=0.80, speed=0.70, trust=0.70)
            },
            "general": {
                "min_experts": 1,
                "max_experts": 2,
                "consensus_required": False,
                "min_trust_score": 0.75,
                "preferred_strategy": RoutingStrategy.MULTI_FACTOR,
                "factors": RoutingFactors(stakes=0.60, novelty=0.50, speed=0.60, trust=0.75)
            }
        }

    def update_expert_registry(self, experts: Dict[str, Expert]):
        """Update router's knowledge of available experts"""
        self.experts = experts

        # Update performance cache
        for expert_id, expert in experts.items():
            if expert_id not in self.expert_performance_cache:
                self.expert_performance_cache[expert_id] = {
                    "success_rate": 0.8,  # Initial estimate
                    "avg_confidence": 0.75,
                    "avg_speed": 1.0,
                    "trust_score": 0.8,
                    "task_count": 0
                }

    async def route_task(self, task: Task, experts: Dict[str, Expert]) -> RoutingResult:
        """
        Main routing method implementing sophisticated WHO framework

        Returns optimal expert selection based on multi-factor analysis
        """
        # Calculate routing factors for this task
        factors = self._calculate_routing_factors(task)

        # Get domain-specific rules
        domain_rules = self.domain_routing_rules.get(
            task.domain, self.domain_routing_rules["general"]
        )

        # Filter compatible experts
        compatible_experts = self._filter_compatible_experts(task, experts, domain_rules)

        if not compatible_experts:
            return RoutingResult(
                selected_experts=[],
                strategy=RoutingStrategy.SINGLE_BEST,
                factors=factors,
                confidence=0.0,
                reasoning="No compatible experts found",
                alternatives=[],
                expected_performance={}
            )

        # Select routing strategy
        strategy = self._select_routing_strategy(task, factors, domain_rules, compatible_experts)

        # Route based on strategy
        if strategy == RoutingStrategy.SINGLE_BEST:
            result = await self._route_single_best(task, compatible_experts, factors)
        elif strategy == RoutingStrategy.MULTI_FACTOR:
            result = await self._route_multi_factor(task, compatible_experts, factors, domain_rules)
        elif strategy == RoutingStrategy.ENSEMBLE:
            result = await self._route_ensemble(task, compatible_experts, factors, domain_rules)
        elif strategy == RoutingStrategy.STAKES_OPTIMIZED:
            result = await self._route_stakes_optimized(task, compatible_experts, factors)
        elif strategy == RoutingStrategy.SPEED_OPTIMIZED:
            result = await self._route_speed_optimized(task, compatible_experts, factors)
        else:  # CONSENSUS
            result = await self._route_consensus(task, compatible_experts, factors, domain_rules)

        result.strategy = strategy
        result.factors = factors

        # Record routing decision for learning
        self._record_routing_decision(task, result)

        return result

    def _calculate_routing_factors(self, task: Task) -> RoutingFactors:
        """Calculate sophisticated routing factors for task"""

        # Get base factors from domain
        domain_rules = self.domain_routing_rules.get(
            task.domain, self.domain_routing_rules["general"]
        )
        base_factors = domain_rules["factors"]

        # Adjust based on task priority
        priority_adjustments = {
            TaskPriority.LOW: {"stakes": -0.2, "speed": -0.3, "trust": -0.1},
            TaskPriority.MEDIUM: {"stakes": 0.0, "speed": 0.0, "trust": 0.0},
            TaskPriority.HIGH: {"stakes": 0.2, "speed": 0.3, "trust": 0.1},
            TaskPriority.CRITICAL: {"stakes": 0.4, "speed": 0.5, "trust": 0.2}
        }

        adjustments = priority_adjustments.get(task.priority, {})

        # Analyze task novelty based on historical data
        novelty_score = self._assess_task_novelty(task)

        # Calculate urgency based on deadlines and priority
        urgency_score = self._assess_task_urgency(task)

        return RoutingFactors(
            stakes=self._clamp(base_factors.stakes + adjustments.get("stakes", 0.0)),
            novelty=novelty_score,
            speed=self._clamp(base_factors.speed + adjustments.get("speed", 0.0) + urgency_score),
            trust=self._clamp(base_factors.trust + adjustments.get("trust", 0.0))
        )

    def _assess_task_novelty(self, task: Task) -> float:
        """Assess how novel/unfamiliar this task is"""

        # Simple novelty assessment based on routing history
        similar_tasks = 0
        total_recent_tasks = 0

        # Look at recent routing history
        cutoff_time = datetime.now() - timedelta(days=30)

        for record in self.routing_history:
            record_time = datetime.fromisoformat(record["timestamp"])
            if record_time > cutoff_time:
                total_recent_tasks += 1

                # Check similarity
                if (record["domain"] == task.domain and
                    record["priority"] == task.priority.value):
                    similar_tasks += 1

        if total_recent_tasks == 0:
            return 0.8  # High novelty if no recent tasks

        novelty = 1.0 - (similar_tasks / total_recent_tasks)
        return self._clamp(novelty)

    def _assess_task_urgency(self, task: Task) -> float:
        """Assess task urgency beyond basic priority"""

        urgency = 0.0

        # Time-based urgency
        if hasattr(task, 'deadline') and task.deadline:
            time_to_deadline = (task.deadline - datetime.now()).total_seconds()
            if time_to_deadline < 3600:  # Less than 1 hour
                urgency += 0.4
            elif time_to_deadline < 86400:  # Less than 1 day
                urgency += 0.2

        # Business impact urgency
        if hasattr(task, 'business_impact') and task.business_impact:
            urgency += task.business_impact * 0.3

        return self._clamp(urgency)

    def _filter_compatible_experts(self,
                                 task: Task,
                                 experts: Dict[str, Expert],
                                 domain_rules: Dict[str, Any]) -> List[Expert]:
        """Filter experts that can handle this task"""

        compatible = []

        for expert in experts.values():
            # Basic compatibility check
            if not expert.can_handle_task(task):
                continue

            # Check if expert meets domain requirements
            expert_perf = self.expert_performance_cache.get(expert.get_id(), {})
            trust_score = expert_perf.get("trust_score", 0.5)

            if trust_score < domain_rules["min_trust_score"]:
                continue

            # Check availability
            if not expert.is_available():
                continue

            compatible.append(expert)

        return compatible

    def _select_routing_strategy(self,
                               task: Task,
                               factors: RoutingFactors,
                               domain_rules: Dict[str, Any],
                               experts: List[Expert]) -> RoutingStrategy:
        """Select optimal routing strategy based on task characteristics"""

        # Use domain preference as baseline
        preferred = domain_rules["preferred_strategy"]

        # Override based on specific conditions
        if factors.stakes >= 0.9 and factors.trust >= 0.9:
            # Very high stakes - always use consensus
            return RoutingStrategy.CONSENSUS

        if factors.speed >= 0.9 and len(experts) >= 1:
            # Very urgent - use speed optimization
            return RoutingStrategy.SPEED_OPTIMIZED

        if factors.novelty >= 0.8:
            # Novel task - use ensemble for diverse perspectives
            return RoutingStrategy.ENSEMBLE

        if len(experts) == 1:
            # Only one expert available
            return RoutingStrategy.SINGLE_BEST

        return preferred

    async def _route_single_best(self,
                               task: Task,
                               experts: List[Expert],
                               factors: RoutingFactors) -> RoutingResult:
        """Route to single best expert"""

        expert_scores = []

        for expert in experts:
            score = await self._calculate_expert_score(expert, task, factors)
            expert_scores.append((expert, score))

        # Sort by score
        expert_scores.sort(key=lambda x: x[1], reverse=True)
        best_expert = expert_scores[0][0]
        best_score = expert_scores[0][1]

        alternatives = [expert for expert, _ in expert_scores[1:3]]

        return RoutingResult(
            selected_experts=[best_expert],
            strategy=RoutingStrategy.SINGLE_BEST,
            factors=factors,
            confidence=min(1.0, best_score),
            reasoning=f"Selected highest scoring expert: {best_expert.get_id()} (score: {best_score:.3f})",
            alternatives=alternatives,
            expected_performance={"confidence": best_score, "quality": best_score * 0.9}
        )

    async def _route_multi_factor(self,
                                task: Task,
                                experts: List[Expert],
                                factors: RoutingFactors,
                                domain_rules: Dict[str, Any]) -> RoutingResult:
        """Route using sophisticated multi-factor analysis"""

        expert_scores = []

        for expert in experts:
            # Calculate multi-dimensional score
            score = await self._calculate_multi_factor_score(expert, task, factors)
            expert_scores.append((expert, score))

        # Sort by score
        expert_scores.sort(key=lambda x: x[1], reverse=True)

        # Select top experts up to domain max
        max_experts = min(domain_rules["max_experts"], len(expert_scores))
        selected = [expert for expert, _ in expert_scores[:max_experts]]

        avg_score = sum(score for _, score in expert_scores[:max_experts]) / max_experts

        return RoutingResult(
            selected_experts=selected,
            strategy=RoutingStrategy.MULTI_FACTOR,
            factors=factors,
            confidence=avg_score,
            reasoning=f"Multi-factor selection: {len(selected)} experts with avg score {avg_score:.3f}",
            alternatives=[expert for expert, _ in expert_scores[max_experts:max_experts+2]],
            expected_performance={"confidence": avg_score, "quality": avg_score * 0.95}
        )

    async def _route_consensus(self,
                             task: Task,
                             experts: List[Expert],
                             factors: RoutingFactors,
                             domain_rules: Dict[str, Any]) -> RoutingResult:
        """Route for consensus - multiple diverse experts"""

        min_experts = domain_rules["min_experts"]
        max_experts = domain_rules["max_experts"]

        # Select diverse, high-quality experts
        selected = await self._select_diverse_experts(experts, min_experts, max_experts, factors)

        avg_trust = sum(
            self.expert_performance_cache.get(expert.get_id(), {}).get("trust_score", 0.8)
            for expert in selected
        ) / len(selected)

        return RoutingResult(
            selected_experts=selected,
            strategy=RoutingStrategy.CONSENSUS,
            factors=factors,
            confidence=avg_trust,
            reasoning=f"Consensus routing: {len(selected)} diverse experts for high-stakes task",
            alternatives=[],
            expected_performance={"confidence": avg_trust, "quality": avg_trust * 0.98}
        )

    async def _route_speed_optimized(self,
                                   task: Task,
                                   experts: List[Expert],
                                   factors: RoutingFactors) -> RoutingResult:
        """Route optimized for speed"""

        # Find fastest expert with acceptable quality
        expert_speeds = []

        for expert in experts:
            perf = self.expert_performance_cache.get(expert.get_id(), {})
            speed = perf.get("avg_speed", 1.0)
            quality = perf.get("success_rate", 0.8)

            # Speed score with quality threshold
            if quality >= 0.7:  # Minimum quality threshold
                speed_score = speed * quality
                expert_speeds.append((expert, speed_score))

        if not expert_speeds:
            # Fallback to best quality if no fast experts
            return await self._route_single_best(task, experts, factors)

        expert_speeds.sort(key=lambda x: x[1], reverse=True)
        fastest_expert = expert_speeds[0][0]
        speed_score = expert_speeds[0][1]

        return RoutingResult(
            selected_experts=[fastest_expert],
            strategy=RoutingStrategy.SPEED_OPTIMIZED,
            factors=factors,
            confidence=speed_score,
            reasoning=f"Speed-optimized: selected fastest expert {fastest_expert.get_id()}",
            alternatives=[expert for expert, _ in expert_speeds[1:3]],
            expected_performance={"confidence": speed_score, "speed": 1.2}
        )

    async def _route_stakes_optimized(self,
                                    task: Task,
                                    experts: List[Expert],
                                    factors: RoutingFactors) -> RoutingResult:
        """Route optimized for high-stakes scenarios"""

        # Prioritize experts with highest trust scores and success rates
        expert_stakes_scores = []

        for expert in experts:
            perf = self.expert_performance_cache.get(expert.get_id(), {})
            trust_score = perf.get("trust_score", 0.8)
            success_rate = perf.get("success_rate", 0.8)

            # High-stakes score emphasizes reliability
            stakes_score = (trust_score * 0.6 + success_rate * 0.4) * factors.stakes
            expert_stakes_scores.append((expert, stakes_score))

        expert_stakes_scores.sort(key=lambda x: x[1], reverse=True)

        # Select top 2-3 experts for high-stakes consensus
        selected_count = min(3, len(expert_stakes_scores))
        selected = [expert for expert, _ in expert_stakes_scores[:selected_count]]

        avg_score = sum(score for _, score in expert_stakes_scores[:selected_count]) / selected_count

        return RoutingResult(
            selected_experts=selected,
            strategy=RoutingStrategy.STAKES_OPTIMIZED,
            factors=factors,
            confidence=avg_score,
            reasoning=f"Stakes-optimized: {len(selected)} most reliable experts",
            alternatives=[],
            expected_performance={"confidence": avg_score, "reliability": avg_score * 1.1}
        )

    async def _route_ensemble(self,
                            task: Task,
                            experts: List[Expert],
                            factors: RoutingFactors,
                            domain_rules: Dict[str, Any]) -> RoutingResult:
        """Route using ensemble approach for diverse perspectives"""

        # Select experts with diverse capabilities and approaches
        max_experts = min(domain_rules["max_experts"], len(experts))
        selected = await self._select_diverse_experts(experts, 2, max_experts, factors)

        # Ensemble confidence based on diversity and quality
        diversity_score = self._calculate_ensemble_diversity(selected)
        avg_quality = sum(
            self.expert_performance_cache.get(expert.get_id(), {}).get("success_rate", 0.8)
            for expert in selected
        ) / len(selected)

        ensemble_confidence = (diversity_score * 0.3 + avg_quality * 0.7)

        return RoutingResult(
            selected_experts=selected,
            strategy=RoutingStrategy.ENSEMBLE,
            factors=factors,
            confidence=ensemble_confidence,
            reasoning=f"Ensemble: {len(selected)} diverse experts for novel task",
            alternatives=[],
            expected_performance={
                "confidence": ensemble_confidence,
                "diversity": diversity_score,
                "innovation": factors.novelty * 1.2
            }
        )

    async def _calculate_expert_score(self,
                                    expert: Expert,
                                    task: Task,
                                    factors: RoutingFactors) -> float:
        """Calculate overall expert score for task"""

        perf = self.expert_performance_cache.get(expert.get_id(), {})

        # Base performance metrics
        success_rate = perf.get("success_rate", 0.8)
        avg_confidence = perf.get("avg_confidence", 0.75)
        trust_score = perf.get("trust_score", 0.8)

        # Domain expertise bonus
        domain_bonus = 1.0
        if task.domain in expert.get_domains():
            domain_bonus = 1.2

        # Load penalty
        current_load = await expert.get_current_load()
        load_penalty = max(0.7, 1.0 - current_load * 0.5)

        # Combine factors
        score = (
            success_rate * 0.4 +
            avg_confidence * 0.3 +
            trust_score * 0.3
        ) * domain_bonus * load_penalty

        return min(1.0, score)

    async def _calculate_multi_factor_score(self,
                                          expert: Expert,
                                          task: Task,
                                          factors: RoutingFactors) -> float:
        """Calculate sophisticated multi-factor score"""

        base_score = await self._calculate_expert_score(expert, task, factors)
        perf = self.expert_performance_cache.get(expert.get_id(), {})

        # Factor-specific adjustments
        stakes_factor = factors.stakes * perf.get("trust_score", 0.8)
        speed_factor = factors.speed * perf.get("avg_speed", 1.0)
        novelty_factor = factors.novelty * expert.get_innovation_score()

        # Weighted combination
        multi_factor_score = (
            base_score * 0.4 +
            stakes_factor * 0.25 +
            speed_factor * 0.2 +
            novelty_factor * 0.15
        )

        return min(1.0, multi_factor_score)

    async def _select_diverse_experts(self,
                                    experts: List[Expert],
                                    min_count: int,
                                    max_count: int,
                                    factors: RoutingFactors) -> List[Expert]:
        """Select diverse experts for ensemble/consensus"""

        if len(experts) <= max_count:
            return experts

        # Start with highest performing expert
        selected = []
        remaining = experts.copy()

        # Add best performer first
        best_expert = max(remaining, key=lambda e: self.expert_performance_cache.get(
            e.get_id(), {}
        ).get("success_rate", 0.8))

        selected.append(best_expert)
        remaining.remove(best_expert)

        # Add diverse experts
        while len(selected) < max_count and remaining:
            best_candidate = None
            best_diversity = -1

            for candidate in remaining:
                diversity = self._calculate_expert_diversity(candidate, selected)
                if diversity > best_diversity:
                    best_diversity = diversity
                    best_candidate = candidate

            if best_candidate:
                selected.append(best_candidate)
                remaining.remove(best_candidate)
            else:
                break

        return selected

    def _calculate_expert_diversity(self, candidate: Expert, selected: List[Expert]) -> float:
        """Calculate diversity score for expert selection"""

        if not selected:
            return 1.0

        diversity_factors = []

        for existing in selected:
            # Domain diversity
            candidate_domains = set(candidate.get_domains())
            existing_domains = set(existing.get_domains())
            domain_overlap = len(candidate_domains & existing_domains) / max(
                len(candidate_domains | existing_domains), 1
            )
            domain_diversity = 1.0 - domain_overlap

            # Capability diversity
            candidate_caps = set(candidate.get_capabilities())
            existing_caps = set(existing.get_capabilities())
            cap_overlap = len(candidate_caps & existing_caps) / max(
                len(candidate_caps | existing_caps), 1
            )
            cap_diversity = 1.0 - cap_overlap

            # Performance profile diversity
            candidate_perf = self.expert_performance_cache.get(candidate.get_id(), {})
            existing_perf = self.expert_performance_cache.get(existing.get_id(), {})

            perf_diff = abs(
                candidate_perf.get("success_rate", 0.8) -
                existing_perf.get("success_rate", 0.8)
            )
            perf_diversity = min(1.0, perf_diff * 2)

            # Combined diversity
            combined_diversity = (
                domain_diversity * 0.4 +
                cap_diversity * 0.4 +
                perf_diversity * 0.2
            )
            diversity_factors.append(combined_diversity)

        return sum(diversity_factors) / len(diversity_factors)

    def _calculate_ensemble_diversity(self, experts: List[Expert]) -> float:
        """Calculate overall diversity of expert ensemble"""

        if len(experts) <= 1:
            return 0.0

        total_diversity = 0.0
        comparisons = 0

        for i, expert1 in enumerate(experts):
            for expert2 in experts[i+1:]:
                diversity = self._calculate_expert_diversity(expert2, [expert1])
                total_diversity += diversity
                comparisons += 1

        return total_diversity / max(comparisons, 1)

    def _clamp(self, value: float, min_val: float = 0.0, max_val: float = 1.0) -> float:
        """Clamp value to range"""
        return max(min_val, min(max_val, value))

    def _record_routing_decision(self, task: Task, result: RoutingResult):
        """Record routing decision for learning"""

        record = {
            "timestamp": datetime.now().isoformat(),
            "task_id": task.id,
            "domain": task.domain,
            "priority": task.priority.value,
            "strategy": result.strategy.value,
            "expert_ids": [expert.get_id() for expert in result.selected_experts],
            "factors": {
                "stakes": result.factors.stakes,
                "novelty": result.factors.novelty,
                "speed": result.factors.speed,
                "trust": result.factors.trust
            },
            "confidence": result.confidence,
            "reasoning": result.reasoning
        }

        self.routing_history.append(record)

        # Keep recent history
        if len(self.routing_history) > 1000:
            self.routing_history = self.routing_history[-500:]

    async def update_routing_performance(self, task: Task, result):
        """Update routing performance based on task results"""

        # Update expert performance cache
        for expert_id in result.experts_used:
            if expert_id in self.expert_performance_cache:
                perf = self.expert_performance_cache[expert_id]

                # Update success rate
                alpha = 0.1  # Learning rate
                perf["success_rate"] = (
                    (1 - alpha) * perf["success_rate"] +
                    alpha * (1.0 if result.success else 0.0)
                )

                # Update confidence
                perf["avg_confidence"] = (
                    (1 - alpha) * perf["avg_confidence"] +
                    alpha * result.confidence
                )

                # Update trust score based on quality
                perf["trust_score"] = (
                    (1 - alpha) * perf["trust_score"] +
                    alpha * result.quality_score
                )

                perf["task_count"] += 1

    async def optimize_parameters(self, recent_tasks: List[Any]):
        """Optimize routing parameters based on recent performance"""

        # Analyze routing effectiveness
        strategy_performance = {}

        for task_record in recent_tasks:
            strategy = task_record.get("routing_strategy")
            success = task_record.get("success", False)

            if strategy not in strategy_performance:
                strategy_performance[strategy] = {"total": 0, "successful": 0}

            strategy_performance[strategy]["total"] += 1
            if success:
                strategy_performance[strategy]["successful"] += 1

        # Update configuration based on performance
        for strategy, perf in strategy_performance.items():
            if perf["total"] > 10:  # Minimum sample size
                success_rate = perf["successful"] / perf["total"]

                # Adjust strategy preferences based on success rates
                if success_rate > 0.9:
                    # Boost successful strategies
                    pass  # Implementation would adjust weights
                elif success_rate < 0.7:
                    # Reduce unsuccessful strategy usage
                    pass  # Implementation would adjust weights