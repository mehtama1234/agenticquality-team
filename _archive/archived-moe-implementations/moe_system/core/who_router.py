"""
WHO Router - Expert Selection and Routing
=========================================

Implements the WHO framework from MoEVision.pdf:
- Multi-factor routing decisions (stakes, novelty, speed, trust)
- Domain-aware expert selection
- Load balancing and performance optimization
- Simple API for development teams
"""

from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from enum import Enum
import math
from datetime import datetime

from .task import Task, TaskPriority
from .expert import Expert, ExpertCapability

class RoutingStrategy(Enum):
    """Routing strategies from MoE framework"""
    SINGLE_BEST = "single_best"           # Route to single highest-scoring expert
    MULTI_FACTOR = "multi_factor"         # Use stakes/novelty/speed/trust factors
    LOAD_BALANCED = "load_balanced"       # Balance load across experts
    CONSENSUS = "consensus"               # Route to multiple experts for consensus
    DOMAIN_OPTIMIZED = "domain_optimized" # Optimize for specific domain patterns

@dataclass
class RoutingFactors:
    """Multi-factor routing decision criteria from MoEVision.pdf"""
    stakes: float = 0.5        # How critical is this task? (0.0 = low, 1.0 = critical)
    novelty: float = 0.5       # How novel/unfamiliar is this task? (0.0 = routine, 1.0 = novel)
    speed: float = 0.5         # How urgent is this task? (0.0 = can wait, 1.0 = urgent)
    trust: float = 0.8         # Required trust level (0.0 = low trust OK, 1.0 = high trust required)

@dataclass
class RoutingResult:
    """Result of routing decision"""
    expert_ids: List[str]
    strategy: RoutingStrategy
    reasoning: str
    confidence: float
    factors: RoutingFactors
    alternatives: List[str]

class WHORouter:
    """
    WHO Router - Intelligent expert selection

    Implements sophisticated routing while providing simple API for teams.

    Example Usage:
    -------------
    router = WHORouter(config)
    result = await router.route(task, available_experts)
    """

    def __init__(self, config):
        self.config = config
        self.routing_history: List[Dict[str, Any]] = []
        self.expert_performance: Dict[str, Dict[str, float]] = {}

        # Domain-specific routing patterns from analysis
        self.domain_patterns = {
            "medical": {
                "preferred_strategy": RoutingStrategy.CONSENSUS,
                "min_experts": 2,
                "max_experts": 3,
                "required_capabilities": [ExpertCapability.MEDICAL_ANALYSIS, ExpertCapability.SAFETY_VALIDATION],
                "factors": RoutingFactors(stakes=0.9, novelty=0.3, speed=0.4, trust=0.95)
            },
            "legal": {
                "preferred_strategy": RoutingStrategy.CONSENSUS,
                "min_experts": 2,
                "max_experts": 3,
                "required_capabilities": [ExpertCapability.LEGAL_ANALYSIS, ExpertCapability.COMPLIANCE_CHECKING],
                "factors": RoutingFactors(stakes=0.8, novelty=0.4, speed=0.3, trust=0.9)
            },
            "entertainment": {
                "preferred_strategy": RoutingStrategy.MULTI_FACTOR,
                "min_experts": 1,
                "max_experts": 2,
                "required_capabilities": [ExpertCapability.ENTERTAINMENT_ANALYSIS, ExpertCapability.CONTENT_GENERATION],
                "factors": RoutingFactors(stakes=0.4, novelty=0.7, speed=0.8, trust=0.6)
            },
            "financial": {
                "preferred_strategy": RoutingStrategy.MULTI_FACTOR,
                "min_experts": 1,
                "max_experts": 2,
                "required_capabilities": [ExpertCapability.FINANCIAL_ANALYSIS, ExpertCapability.REAL_TIME_PROCESSING],
                "factors": RoutingFactors(stakes=0.7, novelty=0.5, speed=0.9, trust=0.8)
            },
            "general": {
                "preferred_strategy": RoutingStrategy.SINGLE_BEST,
                "min_experts": 1,
                "max_experts": 2,
                "required_capabilities": [],
                "factors": RoutingFactors(stakes=0.5, novelty=0.5, speed=0.6, trust=0.7)
            }
        }

    async def route(self, task: Task, available_experts: Dict[str, Expert]) -> RoutingResult:
        """
        Main routing method - WHO framework implementation

        Args:
            task: Task to route
            available_experts: Available experts

        Returns:
            RoutingResult with selected experts and reasoning
        """
        # Get domain-specific configuration
        domain_config = self.domain_patterns.get(task.domain, self.domain_patterns["general"])

        # Calculate routing factors
        factors = self._calculate_routing_factors(task, domain_config)

        # Filter compatible experts
        compatible_experts = self._filter_compatible_experts(task, available_experts, domain_config)

        if not compatible_experts:
            return RoutingResult(
                expert_ids=[],
                strategy=RoutingStrategy.SINGLE_BEST,
                reasoning="No compatible experts available",
                confidence=0.0,
                factors=factors,
                alternatives=[]
            )

        # Select routing strategy
        strategy = self._select_routing_strategy(task, factors, domain_config, compatible_experts)

        # Route based on strategy
        if strategy == RoutingStrategy.SINGLE_BEST:
            result = self._route_single_best(task, compatible_experts, factors)
        elif strategy == RoutingStrategy.MULTI_FACTOR:
            result = self._route_multi_factor(task, compatible_experts, factors, domain_config)
        elif strategy == RoutingStrategy.CONSENSUS:
            result = self._route_consensus(task, compatible_experts, factors, domain_config)
        elif strategy == RoutingStrategy.LOAD_BALANCED:
            result = self._route_load_balanced(task, compatible_experts, factors)
        else:  # DOMAIN_OPTIMIZED
            result = self._route_domain_optimized(task, compatible_experts, factors, domain_config)

        result.strategy = strategy
        result.factors = factors

        # Record routing decision for learning
        self._record_routing_decision(task, result)

        return result

    def _calculate_routing_factors(self, task: Task, domain_config: Dict[str, Any]) -> RoutingFactors:
        """Calculate routing factors based on task and domain"""
        base_factors = domain_config["factors"]

        # Adjust based on task priority
        priority_adjustments = {
            TaskPriority.LOW: {"stakes": -0.2, "speed": -0.3},
            TaskPriority.MEDIUM: {"stakes": 0.0, "speed": 0.0},
            TaskPriority.HIGH: {"stakes": 0.2, "speed": 0.3},
            TaskPriority.CRITICAL: {"stakes": 0.4, "speed": 0.5}
        }

        adjustments = priority_adjustments.get(task.priority, {})

        return RoutingFactors(
            stakes=max(0.0, min(1.0, base_factors.stakes + adjustments.get("stakes", 0.0))),
            novelty=base_factors.novelty,  # Could be adjusted based on task analysis
            speed=max(0.0, min(1.0, base_factors.speed + adjustments.get("speed", 0.0))),
            trust=base_factors.trust
        )

    def _filter_compatible_experts(self,
                                 task: Task,
                                 available_experts: Dict[str, Expert],
                                 domain_config: Dict[str, Any]) -> List[Expert]:
        """Filter experts that can handle the task"""
        compatible = []

        for expert in available_experts.values():
            if not expert.can_handle(task):
                continue

            # Check required capabilities for domain
            required_caps = domain_config.get("required_capabilities", [])
            if required_caps:
                capability_score = expert.get_capability_match_score(required_caps)
                if capability_score < 0.5:  # Require at least 50% capability match
                    continue

            compatible.append(expert)

        return compatible

    def _select_routing_strategy(self,
                               task: Task,
                               factors: RoutingFactors,
                               domain_config: Dict[str, Any],
                               compatible_experts: List[Expert]) -> RoutingStrategy:
        """Select optimal routing strategy"""
        # Use domain preference as baseline
        preferred = domain_config["preferred_strategy"]

        # Override based on factors
        if factors.stakes >= 0.8 and factors.trust >= 0.8:
            # High stakes + high trust requirement = consensus
            return RoutingStrategy.CONSENSUS

        if factors.speed >= 0.9:
            # Very urgent = single best for speed
            return RoutingStrategy.SINGLE_BEST

        if len(compatible_experts) == 1:
            # Only one option
            return RoutingStrategy.SINGLE_BEST

        return preferred

    def _route_single_best(self, task: Task, experts: List[Expert], factors: RoutingFactors) -> RoutingResult:
        """Route to single best expert"""
        scored_experts = []

        for expert in experts:
            score = self._calculate_expert_score(expert, task, factors)
            scored_experts.append((expert, score))

        # Sort by score
        scored_experts.sort(key=lambda x: x[1], reverse=True)
        best_expert = scored_experts[0][0]

        alternatives = [expert.id for expert, _ in scored_experts[1:3]]

        return RoutingResult(
            expert_ids=[best_expert.id],
            strategy=RoutingStrategy.SINGLE_BEST,
            reasoning=f"Selected highest scoring expert: {best_expert.name} (score: {scored_experts[0][1]:.3f})",
            confidence=min(1.0, scored_experts[0][1]),
            factors=factors,
            alternatives=alternatives
        )

    def _route_multi_factor(self,
                          task: Task,
                          experts: List[Expert],
                          factors: RoutingFactors,
                          domain_config: Dict[str, Any]) -> RoutingResult:
        """Route using multi-factor analysis"""
        max_experts = min(domain_config["max_experts"], len(experts))

        # Score experts with factor weights
        scored_experts = []
        for expert in experts:
            score = self._calculate_multi_factor_score(expert, task, factors)
            scored_experts.append((expert, score))

        # Sort and select top experts
        scored_experts.sort(key=lambda x: x[1], reverse=True)
        selected_experts = [expert.id for expert, _ in scored_experts[:max_experts]]

        reasoning = f"Multi-factor selection: stakes={factors.stakes:.2f}, speed={factors.speed:.2f}, trust={factors.trust:.2f}"
        confidence = sum(score for _, score in scored_experts[:max_experts]) / max_experts

        return RoutingResult(
            expert_ids=selected_experts,
            strategy=RoutingStrategy.MULTI_FACTOR,
            reasoning=reasoning,
            confidence=min(1.0, confidence),
            factors=factors,
            alternatives=[expert.id for expert, _ in scored_experts[max_experts:max_experts+2]]
        )

    def _route_consensus(self,
                       task: Task,
                       experts: List[Expert],
                       factors: RoutingFactors,
                       domain_config: Dict[str, Any]) -> RoutingResult:
        """Route for consensus (multiple experts)"""
        min_experts = domain_config["min_experts"]
        max_experts = min(domain_config["max_experts"], len(experts))
        target_count = max(min_experts, min(max_experts, 3))  # Default to 2-3 experts

        # Select diverse, high-quality experts
        selected = self._select_diverse_experts(experts, target_count, factors)

        reasoning = f"Consensus routing for high-stakes task: selected {len(selected)} experts for reliability"
        confidence = 0.9  # High confidence in consensus approach

        return RoutingResult(
            expert_ids=[expert.id for expert in selected],
            strategy=RoutingStrategy.CONSENSUS,
            reasoning=reasoning,
            confidence=confidence,
            factors=factors,
            alternatives=[]
        )

    def _route_load_balanced(self, task: Task, experts: List[Expert], factors: RoutingFactors) -> RoutingResult:
        """Route with load balancing"""
        # Find expert with lowest load
        best_expert = min(experts, key=lambda e: e.load_factor)

        reasoning = f"Load balanced routing: selected {best_expert.name} (load: {best_expert.load_factor:.2f})"
        confidence = 0.7  # Moderate confidence - optimizing for availability over quality

        return RoutingResult(
            expert_ids=[best_expert.id],
            strategy=RoutingStrategy.LOAD_BALANCED,
            reasoning=reasoning,
            confidence=confidence,
            factors=factors,
            alternatives=[e.id for e in experts if e.id != best_expert.id][:2]
        )

    def _route_domain_optimized(self,
                              task: Task,
                              experts: List[Expert],
                              factors: RoutingFactors,
                              domain_config: Dict[str, Any]) -> RoutingResult:
        """Route optimized for specific domain patterns"""
        # Use domain-specific optimization logic
        required_caps = domain_config.get("required_capabilities", [])

        # Score experts based on domain requirements
        scored_experts = []
        for expert in experts:
            capability_score = expert.get_capability_match_score(required_caps)
            performance_score = expert.performance_score
            domain_score = 1.0 if task.domain in expert.supported_domains else 0.5

            total_score = (
                0.4 * capability_score +
                0.4 * performance_score +
                0.2 * domain_score
            )
            scored_experts.append((expert, total_score))

        scored_experts.sort(key=lambda x: x[1], reverse=True)
        max_experts = domain_config["max_experts"]
        selected = [expert.id for expert, _ in scored_experts[:max_experts]]

        reasoning = f"Domain-optimized routing for {task.domain}: capability match prioritized"
        confidence = scored_experts[0][1] if scored_experts else 0.0

        return RoutingResult(
            expert_ids=selected,
            strategy=RoutingStrategy.DOMAIN_OPTIMIZED,
            reasoning=reasoning,
            confidence=confidence,
            factors=factors,
            alternatives=[expert.id for expert, _ in scored_experts[max_experts:max_experts+2]]
        )

    def _calculate_expert_score(self, expert: Expert, task: Task, factors: RoutingFactors) -> float:
        """Calculate overall expert score"""
        # Base performance score
        base_score = expert.performance_score

        # Adjust for load
        load_penalty = expert.load_factor * 0.2

        # Adjust for trust requirement
        trust_factor = 1.0 if expert.metrics.success_rate >= factors.trust else 0.5

        # Speed factor (favor faster experts for urgent tasks)
        speed_factor = 1.0
        if factors.speed > 0.7 and expert.metrics.average_processing_time > 0:
            speed_factor = min(1.0, 5000 / expert.metrics.average_processing_time)

        return (base_score - load_penalty) * trust_factor * speed_factor

    def _calculate_multi_factor_score(self, expert: Expert, task: Task, factors: RoutingFactors) -> float:
        """Calculate score using multi-factor analysis"""
        base_score = self._calculate_expert_score(expert, task, factors)

        # Apply factor weights
        stakes_weight = factors.stakes * 0.3
        speed_weight = factors.speed * 0.3
        trust_weight = factors.trust * 0.2
        novelty_weight = factors.novelty * 0.2

        # For novel tasks, favor experts with diverse capabilities
        novelty_bonus = 0.0
        if factors.novelty > 0.7:
            novelty_bonus = len(expert.capabilities) * 0.1

        return base_score * (stakes_weight + speed_weight + trust_weight + novelty_weight) + novelty_bonus

    def _select_diverse_experts(self, experts: List[Expert], count: int, factors: RoutingFactors) -> List[Expert]:
        """Select diverse experts for consensus"""
        if len(experts) <= count:
            return experts

        # Start with highest performing expert
        selected = [max(experts, key=lambda e: e.performance_score)]
        remaining = [e for e in experts if e not in selected]

        # Add diverse experts
        while len(selected) < count and remaining:
            best_candidate = None
            best_diversity_score = -1

            for candidate in remaining:
                # Calculate diversity score (different capabilities)
                diversity_score = 0
                for selected_expert in selected:
                    common_caps = set(candidate.capabilities) & set(selected_expert.capabilities)
                    diversity_score += 1.0 - (len(common_caps) / max(len(candidate.capabilities), 1))

                diversity_score /= len(selected)

                # Combine with performance
                total_score = 0.6 * candidate.performance_score + 0.4 * diversity_score

                if total_score > best_diversity_score:
                    best_diversity_score = total_score
                    best_candidate = candidate

            if best_candidate:
                selected.append(best_candidate)
                remaining.remove(best_candidate)

        return selected

    def _record_routing_decision(self, task: Task, result: RoutingResult):
        """Record routing decision for learning"""
        record = {
            'timestamp': datetime.now().isoformat(),
            'task_id': task.id,
            'domain': task.domain,
            'priority': task.priority.value,
            'strategy': result.strategy.value,
            'expert_ids': result.expert_ids,
            'factors': {
                'stakes': result.factors.stakes,
                'novelty': result.factors.novelty,
                'speed': result.factors.speed,
                'trust': result.factors.trust
            },
            'confidence': result.confidence
        }

        self.routing_history.append(record)

        # Keep only recent history
        if len(self.routing_history) > 1000:
            self.routing_history = self.routing_history[-500:]

    def get_routing_statistics(self) -> Dict[str, Any]:
        """Get routing performance statistics"""
        if not self.routing_history:
            return {}

        strategies = {}
        domains = {}

        for record in self.routing_history:
            strategy = record['strategy']
            domain = record['domain']

            strategies[strategy] = strategies.get(strategy, 0) + 1
            domains[domain] = domains.get(domain, 0) + 1

        return {
            'total_routings': len(self.routing_history),
            'strategy_distribution': strategies,
            'domain_distribution': domains,
            'average_confidence': sum(r['confidence'] for r in self.routing_history) / len(self.routing_history)
        }