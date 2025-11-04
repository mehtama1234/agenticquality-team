"""
Sophisticated Result Aggregation - HOW Framework Implementation
===============================================================

Advanced aggregation algorithms implementing intelligent result combination:
- Domain-specific aggregation strategies
- Quality-weighted consensus mechanisms
- Confidence propagation algorithms
- Business impact optimization
- Conflict resolution strategies

Based on MoEVision.pdf aggregation patterns.
"""

import asyncio
import statistics
import math
from datetime import datetime
from typing import Dict, List, Any, Optional, Tuple, Union
from dataclasses import dataclass
from enum import Enum

from .task import Task
from .expert import Expert, ExpertResult

class AggregationStrategy(Enum):
    """Advanced aggregation strategies"""
    WEIGHTED_CONSENSUS = "weighted_consensus"
    QUALITY_OPTIMIZED = "quality_optimized"
    CONFIDENCE_MAXIMIZING = "confidence_maximizing"
    BUSINESS_IMPACT_WEIGHTED = "business_impact_weighted"
    DOMAIN_SPECIALIZED = "domain_specialized"
    CONFLICT_RESOLUTION = "conflict_resolution"
    ENSEMBLE_VOTING = "ensemble_voting"

@dataclass
class AggregationResult:
    """Sophisticated aggregation result"""
    combined_output: Dict[str, Any]
    final_confidence: float
    quality_score: float
    business_impact: float
    strategy: AggregationStrategy
    expert_contributions: Dict[str, float]
    confidence_intervals: Dict[str, Tuple[float, float]]
    disagreement_analysis: Dict[str, Any]
    quality_metrics: Dict[str, float]
    reasoning: str

class ResultAggregator:
    """
    Sophisticated result aggregator implementing HOW framework

    Uses advanced algorithms to combine expert results optimally:
    - Domain-specific combination rules
    - Quality-aware weighting strategies
    - Confidence propagation and uncertainty quantification
    - Business impact optimization
    - Intelligent conflict resolution
    """

    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.aggregation_history: List[Dict[str, Any]] = []

        # Domain-specific aggregation configurations
        self.domain_aggregation_rules = {
            "medical": {
                "strategy": AggregationStrategy.QUALITY_OPTIMIZED,
                "min_consensus_threshold": 0.9,
                "require_unanimous_high_confidence": True,
                "safety_override_threshold": 0.95,
                "weight_factors": {
                    "confidence": 0.35,
                    "quality": 0.40,
                    "safety_score": 0.25
                },
                "conflict_resolution": "conservative_bias",
                "quality_gates": {
                    "min_confidence": 0.95,
                    "min_quality": 0.90,
                    "max_disagreement": 0.1
                }
            },
            "legal": {
                "strategy": AggregationStrategy.CONFIDENCE_MAXIMIZING,
                "min_consensus_threshold": 0.85,
                "require_unanimous_high_confidence": False,
                "compliance_weight": 0.3,
                "weight_factors": {
                    "confidence": 0.40,
                    "quality": 0.35,
                    "compliance_score": 0.25
                },
                "conflict_resolution": "evidence_based",
                "quality_gates": {
                    "min_confidence": 0.90,
                    "min_quality": 0.85,
                    "max_disagreement": 0.15
                }
            },
            "financial": {
                "strategy": AggregationStrategy.BUSINESS_IMPACT_WEIGHTED,
                "min_consensus_threshold": 0.80,
                "speed_optimization": True,
                "risk_adjustment": True,
                "weight_factors": {
                    "confidence": 0.30,
                    "quality": 0.30,
                    "business_impact": 0.25,
                    "speed": 0.15
                },
                "conflict_resolution": "profit_optimized",
                "quality_gates": {
                    "min_confidence": 0.85,
                    "min_quality": 0.80,
                    "max_disagreement": 0.2
                }
            },
            "entertainment": {
                "strategy": AggregationStrategy.ENSEMBLE_VOTING,
                "min_consensus_threshold": 0.70,
                "creativity_boost": True,
                "diversity_preference": True,
                "weight_factors": {
                    "confidence": 0.25,
                    "quality": 0.35,
                    "creativity": 0.25,
                    "audience_appeal": 0.15
                },
                "conflict_resolution": "creative_synthesis",
                "quality_gates": {
                    "min_confidence": 0.75,
                    "min_quality": 0.70,
                    "max_disagreement": 0.3
                }
            },
            "general": {
                "strategy": AggregationStrategy.WEIGHTED_CONSENSUS,
                "min_consensus_threshold": 0.75,
                "weight_factors": {
                    "confidence": 0.50,
                    "quality": 0.50
                },
                "conflict_resolution": "balanced",
                "quality_gates": {
                    "min_confidence": 0.80,
                    "min_quality": 0.75,
                    "max_disagreement": 0.25
                }
            }
        }

    async def aggregate_results(self,
                              task: Task,
                              expert_results: List[ExpertResult],
                              routing_result) -> AggregationResult:
        """
        Main aggregation method implementing sophisticated HOW framework

        Combines expert results using advanced algorithms optimized for
        domain-specific requirements and business objectives.
        """

        if not expert_results:
            return self._create_empty_result()

        # Filter valid results
        valid_results = [r for r in expert_results if r.success and not r.error]

        if not valid_results:
            return self._create_error_result("All expert results contained errors")

        # Get domain-specific configuration
        domain_config = self.domain_aggregation_rules.get(
            task.domain, self.domain_aggregation_rules["general"]
        )

        # Select aggregation strategy
        strategy = self._select_aggregation_strategy(task, valid_results, domain_config)

        # Perform sophisticated aggregation based on strategy
        if strategy == AggregationStrategy.WEIGHTED_CONSENSUS:
            result = await self._aggregate_weighted_consensus(task, valid_results, domain_config)
        elif strategy == AggregationStrategy.QUALITY_OPTIMIZED:
            result = await self._aggregate_quality_optimized(task, valid_results, domain_config)
        elif strategy == AggregationStrategy.CONFIDENCE_MAXIMIZING:
            result = await self._aggregate_confidence_maximizing(task, valid_results, domain_config)
        elif strategy == AggregationStrategy.BUSINESS_IMPACT_WEIGHTED:
            result = await self._aggregate_business_impact_weighted(task, valid_results, domain_config)
        elif strategy == AggregationStrategy.DOMAIN_SPECIALIZED:
            result = await self._aggregate_domain_specialized(task, valid_results, domain_config)
        elif strategy == AggregationStrategy.CONFLICT_RESOLUTION:
            result = await self._aggregate_conflict_resolution(task, valid_results, domain_config)
        else:  # ENSEMBLE_VOTING
            result = await self._aggregate_ensemble_voting(task, valid_results, domain_config)

        result.strategy = strategy

        # Apply domain-specific post-processing
        result = await self._apply_domain_post_processing(task, result, domain_config)

        # Record aggregation for learning
        self._record_aggregation_decision(task, result, valid_results)

        return result

    def _select_aggregation_strategy(self,
                                   task: Task,
                                   results: List[ExpertResult],
                                   domain_config: Dict[str, Any]) -> AggregationStrategy:
        """Select optimal aggregation strategy"""

        # Use domain preference as baseline
        preferred = domain_config["strategy"]

        # Analyze result characteristics
        confidences = [r.confidence for r in results]
        avg_confidence = statistics.mean(confidences)
        confidence_variance = statistics.variance(confidences) if len(confidences) > 1 else 0

        # Check for conflicts
        has_conflicts = self._detect_conflicts(results)

        # Override strategy based on conditions
        if has_conflicts and confidence_variance > 0.15:
            return AggregationStrategy.CONFLICT_RESOLUTION

        if len(results) == 1:
            return AggregationStrategy.WEIGHTED_CONSENSUS  # No aggregation needed

        if avg_confidence < domain_config["quality_gates"]["min_confidence"]:
            return AggregationStrategy.QUALITY_OPTIMIZED

        if task.domain in ["medical", "legal"] and confidence_variance > 0.1:
            return AggregationStrategy.CONFIDENCE_MAXIMIZING

        return preferred

    async def _aggregate_weighted_consensus(self,
                                          task: Task,
                                          results: List[ExpertResult],
                                          domain_config: Dict[str, Any]) -> AggregationResult:
        """Advanced weighted consensus aggregation"""

        weights = self._calculate_sophisticated_weights(results, domain_config)

        # Combine outputs using advanced weighting
        combined_output = await self._combine_outputs_advanced(results, weights)

        # Calculate weighted confidence with uncertainty propagation
        final_confidence = self._calculate_weighted_confidence(results, weights)

        # Calculate quality score
        quality_score = self._calculate_aggregated_quality_score(results, weights)

        # Calculate business impact
        business_impact = self._calculate_business_impact(results, weights, task)

        # Expert contributions
        expert_contributions = {
            results[i].expert_id: weights[i] for i in range(len(results))
        }

        # Confidence intervals
        confidence_intervals = self._calculate_confidence_intervals(results, weights)

        # Disagreement analysis
        disagreement_analysis = self._analyze_disagreement(results)

        # Quality metrics
        quality_metrics = self._calculate_quality_metrics(results, weights)

        reasoning = f"Weighted consensus with {len(results)} experts, avg confidence: {final_confidence:.3f}"

        return AggregationResult(
            combined_output=combined_output,
            final_confidence=final_confidence,
            quality_score=quality_score,
            business_impact=business_impact,
            strategy=AggregationStrategy.WEIGHTED_CONSENSUS,
            expert_contributions=expert_contributions,
            confidence_intervals=confidence_intervals,
            disagreement_analysis=disagreement_analysis,
            quality_metrics=quality_metrics,
            reasoning=reasoning
        )

    async def _aggregate_quality_optimized(self,
                                         task: Task,
                                         results: List[ExpertResult],
                                         domain_config: Dict[str, Any]) -> AggregationResult:
        """Quality-optimized aggregation for high-stakes domains"""

        # Filter results meeting quality gates
        quality_gates = domain_config["quality_gates"]
        high_quality_results = [
            r for r in results
            if (r.confidence >= quality_gates["min_confidence"] and
                r.quality_metrics.get("overall_quality", 0.8) >= quality_gates["min_quality"])
        ]

        if not high_quality_results:
            # No results meet quality gates - require human review
            return AggregationResult(
                combined_output={"requires_human_review": True, "reason": "No results meet quality standards"},
                final_confidence=0.0,
                quality_score=0.0,
                business_impact=0.0,
                strategy=AggregationStrategy.QUALITY_OPTIMIZED,
                expert_contributions={},
                confidence_intervals={},
                disagreement_analysis={"quality_gate_failure": True},
                quality_metrics={"gate_compliance": False},
                reasoning="Quality gates not met - human review required"
            )

        # Use quality-weighted aggregation
        quality_weights = [
            r.quality_metrics.get("overall_quality", 0.8) for r in high_quality_results
        ]
        normalized_weights = self._normalize_weights(quality_weights)

        combined_output = await self._combine_outputs_advanced(high_quality_results, normalized_weights)

        # High confidence in quality-filtered results
        final_confidence = min(1.0, statistics.mean([r.confidence for r in high_quality_results]) * 1.1)

        quality_score = statistics.mean([
            r.quality_metrics.get("overall_quality", 0.8) for r in high_quality_results
        ])

        business_impact = self._calculate_business_impact(high_quality_results, normalized_weights, task)

        return AggregationResult(
            combined_output=combined_output,
            final_confidence=final_confidence,
            quality_score=quality_score,
            business_impact=business_impact,
            strategy=AggregationStrategy.QUALITY_OPTIMIZED,
            expert_contributions={
                high_quality_results[i].expert_id: normalized_weights[i]
                for i in range(len(high_quality_results))
            },
            confidence_intervals=self._calculate_confidence_intervals(high_quality_results, normalized_weights),
            disagreement_analysis=self._analyze_disagreement(high_quality_results),
            quality_metrics={
                "quality_filtered_count": len(high_quality_results),
                "quality_gate_compliance": True,
                "avg_quality": quality_score
            },
            reasoning=f"Quality-optimized: {len(high_quality_results)} experts passed quality gates"
        )

    async def _aggregate_confidence_maximizing(self,
                                             task: Task,
                                             results: List[ExpertResult],
                                             domain_config: Dict[str, Any]) -> AggregationResult:
        """Confidence-maximizing aggregation for precision-critical domains"""

        # Sort by confidence
        sorted_results = sorted(results, key=lambda r: r.confidence, reverse=True)

        # Use confidence-based progressive weighting
        confidence_weights = []
        total_weight = 0

        for i, result in enumerate(sorted_results):
            # Exponential weighting favoring high confidence
            weight = math.exp(result.confidence * 3) / (i + 1)  # Position penalty
            confidence_weights.append(weight)
            total_weight += weight

        # Normalize weights
        normalized_weights = [w / total_weight for w in confidence_weights]

        combined_output = await self._combine_outputs_advanced(sorted_results, normalized_weights)

        # Confidence calculation with diminishing returns
        weighted_confidences = [
            sorted_results[i].confidence * normalized_weights[i]
            for i in range(len(sorted_results))
        ]
        final_confidence = sum(weighted_confidences)

        # Quality score weighted by confidence
        quality_score = sum(
            sorted_results[i].quality_metrics.get("overall_quality", 0.8) * normalized_weights[i]
            for i in range(len(sorted_results))
        )

        business_impact = self._calculate_business_impact(sorted_results, normalized_weights, task)

        return AggregationResult(
            combined_output=combined_output,
            final_confidence=final_confidence,
            quality_score=quality_score,
            business_impact=business_impact,
            strategy=AggregationStrategy.CONFIDENCE_MAXIMIZING,
            expert_contributions={
                sorted_results[i].expert_id: normalized_weights[i]
                for i in range(len(sorted_results))
            },
            confidence_intervals=self._calculate_confidence_intervals(sorted_results, normalized_weights),
            disagreement_analysis=self._analyze_disagreement(sorted_results),
            quality_metrics={
                "confidence_optimization": True,
                "highest_confidence": sorted_results[0].confidence,
                "confidence_spread": max([r.confidence for r in results]) - min([r.confidence for r in results])
            },
            reasoning=f"Confidence-maximizing: prioritized {len(sorted_results)} experts by confidence"
        )

    async def _aggregate_business_impact_weighted(self,
                                                task: Task,
                                                results: List[ExpertResult],
                                                domain_config: Dict[str, Any]) -> AggregationResult:
        """Business impact weighted aggregation for ROI optimization"""

        # Calculate business impact scores for each result
        business_scores = []
        for result in results:
            # Sophisticated business impact calculation
            impact_factors = {
                "confidence": result.confidence,
                "quality": result.quality_metrics.get("overall_quality", 0.8),
                "speed": 1.0 / max(result.processing_time_ms / 1000, 0.1),  # Favor faster results
                "cost_effectiveness": result.metadata.get("cost_score", 0.8),
                "risk_mitigation": result.metadata.get("risk_score", 0.8)
            }

            # Domain-specific business impact calculation
            if task.domain == "financial":
                business_score = (
                    impact_factors["confidence"] * 0.3 +
                    impact_factors["speed"] * 0.3 +
                    impact_factors["quality"] * 0.2 +
                    impact_factors["risk_mitigation"] * 0.2
                )
            elif task.domain == "entertainment":
                business_score = (
                    impact_factors["quality"] * 0.4 +
                    impact_factors["confidence"] * 0.3 +
                    result.metadata.get("creativity_score", 0.8) * 0.3
                )
            else:
                # General business impact
                business_score = (
                    impact_factors["confidence"] * 0.35 +
                    impact_factors["quality"] * 0.35 +
                    impact_factors["cost_effectiveness"] * 0.30
                )

            business_scores.append(business_score)

        # Normalize business scores to weights
        business_weights = self._normalize_weights(business_scores)

        combined_output = await self._combine_outputs_advanced(results, business_weights)

        # Business impact weighted confidence
        final_confidence = sum(
            results[i].confidence * business_weights[i] for i in range(len(results))
        )

        quality_score = sum(
            results[i].quality_metrics.get("overall_quality", 0.8) * business_weights[i]
            for i in range(len(results))
        )

        business_impact = sum(business_scores[i] * business_weights[i] for i in range(len(business_scores)))

        return AggregationResult(
            combined_output=combined_output,
            final_confidence=final_confidence,
            quality_score=quality_score,
            business_impact=business_impact,
            strategy=AggregationStrategy.BUSINESS_IMPACT_WEIGHTED,
            expert_contributions={
                results[i].expert_id: business_weights[i]
                for i in range(len(results))
            },
            confidence_intervals=self._calculate_confidence_intervals(results, business_weights),
            disagreement_analysis=self._analyze_disagreement(results),
            quality_metrics={
                "business_optimization": True,
                "avg_business_score": statistics.mean(business_scores),
                "roi_optimized": True
            },
            reasoning=f"Business impact optimized: weighted {len(results)} experts by ROI"
        )

    async def _aggregate_conflict_resolution(self,
                                           task: Task,
                                           results: List[ExpertResult],
                                           domain_config: Dict[str, Any]) -> AggregationResult:
        """Advanced conflict resolution aggregation"""

        # Identify conflicting results
        conflicts = self._identify_conflicts(results)

        if not conflicts:
            # No conflicts - use standard weighted consensus
            return await self._aggregate_weighted_consensus(task, results, domain_config)

        # Apply domain-specific conflict resolution
        resolution_strategy = domain_config.get("conflict_resolution", "balanced")

        if resolution_strategy == "conservative_bias":
            # For medical/safety domains - choose most conservative result
            resolved_results = self._resolve_conflicts_conservative(results, conflicts)
        elif resolution_strategy == "evidence_based":
            # For legal domains - choose result with strongest evidence
            resolved_results = self._resolve_conflicts_evidence_based(results, conflicts)
        elif resolution_strategy == "profit_optimized":
            # For financial domains - choose most profitable resolution
            resolved_results = self._resolve_conflicts_profit_optimized(results, conflicts)
        elif resolution_strategy == "creative_synthesis":
            # For creative domains - synthesize conflicting ideas
            resolved_results = await self._resolve_conflicts_creative_synthesis(results, conflicts)
        else:
            # Balanced resolution
            resolved_results = self._resolve_conflicts_balanced(results, conflicts)

        # Aggregate resolved results
        weights = self._calculate_sophisticated_weights(resolved_results, domain_config)
        combined_output = await self._combine_outputs_advanced(resolved_results, weights)

        final_confidence = self._calculate_weighted_confidence(resolved_results, weights)
        quality_score = self._calculate_aggregated_quality_score(resolved_results, weights)
        business_impact = self._calculate_business_impact(resolved_results, weights, task)

        return AggregationResult(
            combined_output=combined_output,
            final_confidence=final_confidence,
            quality_score=quality_score,
            business_impact=business_impact,
            strategy=AggregationStrategy.CONFLICT_RESOLUTION,
            expert_contributions={
                resolved_results[i].expert_id: weights[i]
                for i in range(len(resolved_results))
            },
            confidence_intervals=self._calculate_confidence_intervals(resolved_results, weights),
            disagreement_analysis={
                "conflicts_detected": len(conflicts),
                "resolution_strategy": resolution_strategy,
                "conflicts_resolved": True
            },
            quality_metrics={
                "conflict_resolution": True,
                "resolution_confidence": final_confidence
            },
            reasoning=f"Conflict resolution applied: {resolution_strategy} strategy resolved {len(conflicts)} conflicts"
        )

    # Helper methods for sophisticated aggregation

    def _calculate_sophisticated_weights(self,
                                       results: List[ExpertResult],
                                       domain_config: Dict[str, Any]) -> List[float]:
        """Calculate sophisticated weights using multiple factors"""

        weight_factors = domain_config.get("weight_factors", {
            "confidence": 0.5,
            "quality": 0.5
        })

        weights = []
        for result in results:
            weight = 0.0

            # Confidence component
            if "confidence" in weight_factors:
                weight += result.confidence * weight_factors["confidence"]

            # Quality component
            if "quality" in weight_factors:
                quality = result.quality_metrics.get("overall_quality", 0.8)
                weight += quality * weight_factors["quality"]

            # Domain-specific components
            if "safety_score" in weight_factors:
                safety = result.metadata.get("safety_score", 0.8)
                weight += safety * weight_factors["safety_score"]

            if "compliance_score" in weight_factors:
                compliance = result.metadata.get("compliance_score", 0.8)
                weight += compliance * weight_factors["compliance_score"]

            if "business_impact" in weight_factors:
                impact = result.metadata.get("business_impact", 0.8)
                weight += impact * weight_factors["business_impact"]

            if "speed" in weight_factors:
                speed = 1.0 / max(result.processing_time_ms / 1000, 0.1)
                normalized_speed = min(1.0, speed / 10.0)  # Normalize to 0-1
                weight += normalized_speed * weight_factors["speed"]

            weights.append(weight)

        return self._normalize_weights(weights)

    async def _combine_outputs_advanced(self,
                                      results: List[ExpertResult],
                                      weights: List[float]) -> Dict[str, Any]:
        """Advanced output combination with intelligent merging"""

        if len(results) == 1:
            return results[0].output

        combined = {}

        # Collect all keys across results
        all_keys = set()
        for result in results:
            if isinstance(result.output, dict):
                all_keys.update(result.output.keys())

        # Combine each key intelligently
        for key in all_keys:
            values = []
            value_weights = []

            for i, result in enumerate(results):
                if isinstance(result.output, dict) and key in result.output:
                    values.append(result.output[key])
                    value_weights.append(weights[i])

            if values:
                combined[key] = await self._combine_values_intelligent(values, value_weights)

        # Add aggregation metadata
        combined["_aggregation_metadata"] = {
            "expert_count": len(results),
            "aggregation_strategy": "advanced_weighted",
            "total_weight": sum(weights)
        }

        return combined

    async def _combine_values_intelligent(self,
                                        values: List[Any],
                                        weights: List[float]) -> Any:
        """Intelligently combine individual values"""

        if not values:
            return None

        if len(values) == 1:
            return values[0]

        # Numeric values - weighted average
        if all(isinstance(v, (int, float)) for v in values):
            return sum(v * w for v, w in zip(values, weights))

        # String values - choose highest weighted or combine if similar
        if all(isinstance(v, str) for v in values):
            # Check if strings are similar
            if len(set(v.lower().strip() for v in values)) == 1:
                return values[0]  # All same content
            else:
                # Return highest weighted
                max_weight_idx = weights.index(max(weights))
                return values[max_weight_idx]

        # List values - combine unique elements, weighted by frequency
        if all(isinstance(v, list) for v in values):
            combined_list = []
            element_weights = {}

            for value_list, weight in zip(values, weights):
                for item in value_list:
                    item_key = str(item)  # Use string representation as key
                    if item_key not in element_weights:
                        element_weights[item_key] = {"item": item, "weight": 0}
                    element_weights[item_key]["weight"] += weight

            # Sort by weight and return top items
            sorted_items = sorted(
                element_weights.values(),
                key=lambda x: x["weight"],
                reverse=True
            )

            return [item["item"] for item in sorted_items[:min(10, len(sorted_items))]]

        # Dictionary values - recursive combination
        if all(isinstance(v, dict) for v in values):
            combined_dict = {}
            all_dict_keys = set()

            for d in values:
                all_dict_keys.update(d.keys())

            for key in all_dict_keys:
                key_values = []
                key_weights = []

                for i, d in enumerate(values):
                    if key in d:
                        key_values.append(d[key])
                        key_weights.append(weights[i])

                if key_values:
                    combined_dict[key] = await self._combine_values_intelligent(key_values, key_weights)

            return combined_dict

        # Mixed types - return highest weighted
        max_weight_idx = weights.index(max(weights))
        return values[max_weight_idx]

    def _calculate_weighted_confidence(self,
                                     results: List[ExpertResult],
                                     weights: List[float]) -> float:
        """Calculate weighted confidence with uncertainty propagation"""

        if not results:
            return 0.0

        # Basic weighted confidence
        weighted_conf = sum(r.confidence * w for r, w in zip(results, weights))

        # Uncertainty propagation - more experts generally increase confidence
        expert_count_bonus = min(0.1, (len(results) - 1) * 0.03)

        # Consensus bonus - higher when experts agree
        confidences = [r.confidence for r in results]
        if len(confidences) > 1:
            confidence_std = statistics.stdev(confidences)
            consensus_bonus = max(0, (0.2 - confidence_std) * 0.5)
        else:
            consensus_bonus = 0

        final_confidence = min(1.0, weighted_conf + expert_count_bonus + consensus_bonus)
        return final_confidence

    def _calculate_aggregated_quality_score(self,
                                          results: List[ExpertResult],
                                          weights: List[float]) -> float:
        """Calculate aggregated quality score"""

        quality_scores = [
            r.quality_metrics.get("overall_quality", 0.8) for r in results
        ]

        weighted_quality = sum(q * w for q, w in zip(quality_scores, weights))

        # Quality bonus for multiple high-quality experts
        high_quality_count = sum(1 for q in quality_scores if q > 0.85)
        quality_bonus = min(0.1, high_quality_count * 0.03)

        return min(1.0, weighted_quality + quality_bonus)

    def _calculate_business_impact(self,
                                 results: List[ExpertResult],
                                 weights: List[float],
                                 task: Task) -> float:
        """Calculate business impact score"""

        impact_scores = []

        for result in results:
            # Base impact from result metadata
            base_impact = result.metadata.get("business_impact", 0.8)

            # Adjust based on confidence and quality
            confidence_factor = result.confidence
            quality_factor = result.quality_metrics.get("overall_quality", 0.8)

            # Speed factor (faster = higher impact for time-sensitive domains)
            speed_factor = 1.0
            if task.domain in ["financial", "entertainment"]:
                processing_time_s = result.processing_time_ms / 1000
                speed_factor = min(1.2, 5.0 / max(processing_time_s, 1.0))

            impact = base_impact * confidence_factor * quality_factor * speed_factor
            impact_scores.append(min(1.0, impact))

        return sum(i * w for i, w in zip(impact_scores, weights))

    def _calculate_confidence_intervals(self,
                                      results: List[ExpertResult],
                                      weights: List[float]) -> Dict[str, Tuple[float, float]]:
        """Calculate confidence intervals for key metrics"""

        intervals = {}

        # Confidence interval
        confidences = [r.confidence for r in results]
        if len(confidences) > 1:
            mean_conf = sum(c * w for c, w in zip(confidences, weights))
            std_conf = statistics.stdev(confidences)
            intervals["confidence"] = (
                max(0.0, mean_conf - 1.96 * std_conf),
                min(1.0, mean_conf + 1.96 * std_conf)
            )
        else:
            intervals["confidence"] = (confidences[0] * 0.9, confidences[0])

        # Quality interval
        qualities = [r.quality_metrics.get("overall_quality", 0.8) for r in results]
        if len(qualities) > 1:
            mean_quality = sum(q * w for q, w in zip(qualities, weights))
            std_quality = statistics.stdev(qualities)
            intervals["quality"] = (
                max(0.0, mean_quality - 1.96 * std_quality),
                min(1.0, mean_quality + 1.96 * std_quality)
            )
        else:
            intervals["quality"] = (qualities[0] * 0.9, qualities[0])

        return intervals

    def _analyze_disagreement(self, results: List[ExpertResult]) -> Dict[str, Any]:
        """Analyze disagreement patterns between experts"""

        if len(results) <= 1:
            return {"disagreement_level": 0.0, "analysis": "single_expert"}

        # Confidence disagreement
        confidences = [r.confidence for r in results]
        conf_variance = statistics.variance(confidences)
        conf_range = max(confidences) - min(confidences)

        # Quality disagreement
        qualities = [r.quality_metrics.get("overall_quality", 0.8) for r in results]
        quality_variance = statistics.variance(qualities)

        # Output similarity analysis
        output_similarity = self._calculate_output_similarity(results)

        disagreement_level = (conf_variance + quality_variance + (1 - output_similarity)) / 3

        analysis = {
            "disagreement_level": disagreement_level,
            "confidence_variance": conf_variance,
            "confidence_range": conf_range,
            "quality_variance": quality_variance,
            "output_similarity": output_similarity,
            "expert_count": len(results)
        }

        if disagreement_level > 0.3:
            analysis["high_disagreement"] = True
            analysis["requires_review"] = True
        elif disagreement_level > 0.15:
            analysis["moderate_disagreement"] = True

        return analysis

    def _calculate_output_similarity(self, results: List[ExpertResult]) -> float:
        """Calculate similarity between expert outputs"""

        if len(results) <= 1:
            return 1.0

        similarities = []

        for i in range(len(results)):
            for j in range(i + 1, len(results)):
                similarity = self._compare_outputs(results[i].output, results[j].output)
                similarities.append(similarity)

        return statistics.mean(similarities) if similarities else 0.0

    def _compare_outputs(self, output1: Dict[str, Any], output2: Dict[str, Any]) -> float:
        """Compare similarity between two outputs"""

        if not isinstance(output1, dict) or not isinstance(output2, dict):
            return 1.0 if output1 == output2 else 0.0

        all_keys = set(output1.keys()) | set(output2.keys())
        if not all_keys:
            return 1.0

        similarities = []

        for key in all_keys:
            val1 = output1.get(key)
            val2 = output2.get(key)

            if val1 is None or val2 is None:
                similarities.append(0.0)
            elif isinstance(val1, (int, float)) and isinstance(val2, (int, float)):
                # Numeric similarity
                if val2 != 0:
                    diff = abs(val1 - val2) / abs(val2)
                    similarities.append(max(0.0, 1.0 - diff))
                else:
                    similarities.append(1.0 if val1 == val2 else 0.0)
            elif isinstance(val1, str) and isinstance(val2, str):
                # String similarity (simple)
                similarities.append(1.0 if val1.lower() == val2.lower() else 0.3)
            else:
                similarities.append(1.0 if val1 == val2 else 0.0)

        return statistics.mean(similarities)

    def _calculate_quality_metrics(self,
                                 results: List[ExpertResult],
                                 weights: List[float]) -> Dict[str, float]:
        """Calculate comprehensive quality metrics"""

        metrics = {}

        # Weighted average of individual quality metrics
        metric_keys = set()
        for result in results:
            metric_keys.update(result.quality_metrics.keys())

        for metric_key in metric_keys:
            values = []
            metric_weights = []

            for i, result in enumerate(results):
                if metric_key in result.quality_metrics:
                    values.append(result.quality_metrics[metric_key])
                    metric_weights.append(weights[i])

            if values:
                weighted_avg = sum(v * w for v, w in zip(values, metric_weights))
                metrics[f"avg_{metric_key}"] = weighted_avg

        # Aggregation-specific metrics
        metrics["aggregation_confidence"] = sum(
            r.confidence * w for r, w in zip(results, weights)
        )

        metrics["expert_consensus"] = 1.0 - statistics.variance([r.confidence for r in results])
        metrics["result_stability"] = self._calculate_output_similarity(results)

        return metrics

    def _detect_conflicts(self, results: List[ExpertResult]) -> bool:
        """Detect if there are significant conflicts between results"""

        if len(results) <= 1:
            return False

        # Check confidence conflicts
        confidences = [r.confidence for r in results]
        conf_range = max(confidences) - min(confidences)

        if conf_range > 0.3:  # Large confidence disagreement
            return True

        # Check output conflicts
        output_similarity = self._calculate_output_similarity(results)
        if output_similarity < 0.5:  # Low output similarity
            return True

        return False

    def _identify_conflicts(self, results: List[ExpertResult]) -> List[Dict[str, Any]]:
        """Identify specific conflicts between results"""

        conflicts = []

        for i in range(len(results)):
            for j in range(i + 1, len(results)):
                result1, result2 = results[i], results[j]

                # Confidence conflict
                conf_diff = abs(result1.confidence - result2.confidence)
                if conf_diff > 0.3:
                    conflicts.append({
                        "type": "confidence_conflict",
                        "experts": [result1.expert_id, result2.expert_id],
                        "difference": conf_diff,
                        "values": [result1.confidence, result2.confidence]
                    })

                # Output conflict
                output_sim = self._compare_outputs(result1.output, result2.output)
                if output_sim < 0.5:
                    conflicts.append({
                        "type": "output_conflict",
                        "experts": [result1.expert_id, result2.expert_id],
                        "similarity": output_sim
                    })

        return conflicts

    # Conflict resolution methods
    def _resolve_conflicts_conservative(self,
                                      results: List[ExpertResult],
                                      conflicts: List[Dict[str, Any]]) -> List[ExpertResult]:
        """Conservative conflict resolution - choose safest options"""

        # For medical/safety domains, choose results with highest safety scores
        safety_scored = []
        for result in results:
            safety_score = result.metadata.get("safety_score", result.confidence)
            safety_scored.append((result, safety_score))

        # Sort by safety score
        safety_scored.sort(key=lambda x: x[1], reverse=True)

        # Return top results with good safety scores
        resolved = [result for result, score in safety_scored if score > 0.8]

        return resolved if resolved else [safety_scored[0][0]]  # At least one result

    def _resolve_conflicts_evidence_based(self,
                                        results: List[ExpertResult],
                                        conflicts: List[Dict[str, Any]]) -> List[ExpertResult]:
        """Evidence-based conflict resolution for legal domains"""

        evidence_scored = []
        for result in results:
            evidence_score = (
                result.confidence * 0.4 +
                result.quality_metrics.get("evidence_strength", 0.8) * 0.6
            )
            evidence_scored.append((result, evidence_score))

        evidence_scored.sort(key=lambda x: x[1], reverse=True)

        # Return results with strong evidence
        resolved = [result for result, score in evidence_scored if score > 0.75]

        return resolved if resolved else [evidence_scored[0][0]]

    def _resolve_conflicts_profit_optimized(self,
                                          results: List[ExpertResult],
                                          conflicts: List[Dict[str, Any]]) -> List[ExpertResult]:
        """Profit-optimized conflict resolution for financial domains"""

        profit_scored = []
        for result in results:
            profit_score = (
                result.metadata.get("profit_potential", 0.8) * 0.5 +
                result.confidence * 0.3 +
                (1.0 / max(result.processing_time_ms / 1000, 0.1)) * 0.2
            )
            profit_scored.append((result, profit_score))

        profit_scored.sort(key=lambda x: x[1], reverse=True)

        return [result for result, _ in profit_scored[:2]]  # Top 2 most profitable

    async def _resolve_conflicts_creative_synthesis(self,
                                                   results: List[ExpertResult],
                                                   conflicts: List[Dict[str, Any]]) -> List[ExpertResult]:
        """Creative synthesis for entertainment domains"""

        # For creative domains, synthesize conflicting ideas into new combinations
        # This is a simplified implementation - in practice would be more sophisticated

        synthesized_results = []

        # Group results by similarity
        result_groups = []
        used_results = set()

        for result in results:
            if id(result) in used_results:
                continue

            group = [result]
            used_results.add(id(result))

            for other_result in results:
                if (id(other_result) not in used_results and
                    self._compare_outputs(result.output, other_result.output) > 0.6):
                    group.append(other_result)
                    used_results.add(id(other_result))

            result_groups.append(group)

        # Create synthesized results from each group
        for group in result_groups:
            if len(group) == 1:
                synthesized_results.append(group[0])
            else:
                # Create synthetic result combining group insights
                combined_output = {}
                for result in group:
                    if isinstance(result.output, dict):
                        combined_output.update(result.output)

                # Create synthesized result
                avg_confidence = statistics.mean([r.confidence for r in group])
                synthesized_results.append(
                    type(group[0])(
                        expert_id="creative_synthesis",
                        success=True,
                        output=combined_output,
                        confidence=avg_confidence,
                        quality_metrics={"synthesis": True},
                        processing_time_ms=statistics.mean([r.processing_time_ms for r in group]),
                        metadata={"synthesized_from": [r.expert_id for r in group]}
                    )
                )

        return synthesized_results

    def _resolve_conflicts_balanced(self,
                                  results: List[ExpertResult],
                                  conflicts: List[Dict[str, Any]]) -> List[ExpertResult]:
        """Balanced conflict resolution"""

        # Remove outliers and keep reasonable results
        confidences = [r.confidence for r in results]
        mean_conf = statistics.mean(confidences)
        std_conf = statistics.stdev(confidences) if len(confidences) > 1 else 0

        # Keep results within 2 standard deviations
        resolved = []
        for result in results:
            if abs(result.confidence - mean_conf) <= 2 * std_conf:
                resolved.append(result)

        return resolved if resolved else results  # Fallback to all results

    def _normalize_weights(self, weights: List[float]) -> List[float]:
        """Normalize weights to sum to 1.0"""
        total = sum(weights)
        if total == 0:
            return [1.0 / len(weights)] * len(weights)
        return [w / total for w in weights]

    async def _apply_domain_post_processing(self,
                                          task: Task,
                                          result: AggregationResult,
                                          domain_config: Dict[str, Any]) -> AggregationResult:
        """Apply domain-specific post-processing"""

        # Medical domain post-processing
        if task.domain == "medical":
            if result.final_confidence < 0.95:
                result.combined_output["requires_medical_review"] = True
                result.quality_metrics["medical_review_required"] = True

            # Safety check
            if result.quality_metrics.get("avg_safety_score", 1.0) < 0.9:
                result.combined_output["safety_concern"] = True

        # Legal domain post-processing
        elif task.domain == "legal":
            if result.final_confidence < 0.9:
                result.combined_output["requires_legal_review"] = True

            # Compliance check
            compliance_score = result.quality_metrics.get("avg_compliance_score", 1.0)
            if compliance_score < 0.85:
                result.combined_output["compliance_review_needed"] = True

        # Financial domain post-processing
        elif task.domain == "financial":
            # Risk assessment
            if result.disagreement_analysis.get("disagreement_level", 0) > 0.2:
                result.combined_output["risk_warning"] = "High expert disagreement detected"

            # Speed validation
            avg_processing_time = result.quality_metrics.get("avg_processing_time", 5000)
            if avg_processing_time > 10000:  # > 10 seconds
                result.combined_output["performance_warning"] = "Slow processing detected"

        return result

    def _create_empty_result(self) -> AggregationResult:
        """Create empty aggregation result"""
        return AggregationResult(
            combined_output={},
            final_confidence=0.0,
            quality_score=0.0,
            business_impact=0.0,
            strategy=AggregationStrategy.WEIGHTED_CONSENSUS,
            expert_contributions={},
            confidence_intervals={},
            disagreement_analysis={},
            quality_metrics={},
            reasoning="No expert results to aggregate"
        )

    def _create_error_result(self, error_message: str) -> AggregationResult:
        """Create error aggregation result"""
        return AggregationResult(
            combined_output={"error": error_message},
            final_confidence=0.0,
            quality_score=0.0,
            business_impact=0.0,
            strategy=AggregationStrategy.WEIGHTED_CONSENSUS,
            expert_contributions={},
            confidence_intervals={},
            disagreement_analysis={"error": True},
            quality_metrics={"error": True},
            reasoning=f"Aggregation error: {error_message}"
        )

    def _record_aggregation_decision(self,
                                   task: Task,
                                   result: AggregationResult,
                                   expert_results: List[ExpertResult]):
        """Record aggregation decision for learning"""

        record = {
            "timestamp": datetime.now().isoformat(),
            "task_id": task.id,
            "domain": task.domain,
            "strategy": result.strategy.value,
            "expert_count": len(expert_results),
            "final_confidence": result.final_confidence,
            "quality_score": result.quality_score,
            "business_impact": result.business_impact,
            "disagreement_level": result.disagreement_analysis.get("disagreement_level", 0),
            "reasoning": result.reasoning
        }

        self.aggregation_history.append(record)

        # Keep recent history
        if len(self.aggregation_history) > 1000:
            self.aggregation_history = self.aggregation_history[-500:]

    async def update_aggregation_performance(self, task: Task, result):
        """Update aggregation performance based on final results"""

        # Find corresponding aggregation record
        for record in reversed(self.aggregation_history):
            if record.get("task_id") == task.id:
                # Update record with final outcome
                record["final_success"] = result.success
                record["final_quality"] = result.quality_score
                record["human_review_required"] = result.requires_human_review
                break

    async def optimize_parameters(self, recent_tasks: List[Any]):
        """Optimize aggregation parameters based on recent performance"""

        strategy_performance = {}

        for task_record in recent_tasks:
            strategy = task_record.get("aggregation_strategy")
            success = task_record.get("success", False)
            quality = task_record.get("quality_score", 0.0)

            if strategy not in strategy_performance:
                strategy_performance[strategy] = {
                    "total": 0, "successful": 0, "avg_quality": 0.0
                }

            perf = strategy_performance[strategy]
            perf["total"] += 1
            if success:
                perf["successful"] += 1
            perf["avg_quality"] = (perf["avg_quality"] * (perf["total"] - 1) + quality) / perf["total"]

        # Adjust strategy preferences based on performance
        # Implementation would update domain configurations