"""
Dimension-Aware Aggregation Strategies
======================================

Enhanced aggregation strategies that leverage the flexible dimension
evaluation system for better domain-specific result combination.
"""

import numpy as np
from typing import Dict, List, Any, Optional
from dataclasses import dataclass

from .strategies import BaseAggregationStrategy, AggregationResult
from ..core.task import Task, TaskResult
from ..core.evaluation_config import get_domain_weights, get_all_dimensions
from ..core.dimension_measurement import DimensionMeasurer, DimensionMeasurementContext


class DimensionAwareAggregationStrategy(BaseAggregationStrategy):
    """
    Aggregation strategy that uses dimension scores to weight expert results
    based on domain-specific performance criteria.
    """

    def __init__(self, config: Dict[str, Any]):
        super().__init__(config)
        self.dimension_measurer = DimensionMeasurer()

    async def aggregate(self, task: Task, results: List[TaskResult]) -> AggregationResult:
        if not results:
            return self._create_empty_result(task)

        if len(results) == 1:
            return self._create_single_result(task, results[0])

        # Calculate dimension-aware weights
        weights = self._calculate_dimension_weights(task, results)

        # Weight results by dimension performance
        weighted_confidence = sum(w * r.confidence for w, r in zip(weights, results))

        # Select primary result (highest dimension-weighted score)
        dimension_scores = [self._get_expert_dimension_score(task, result) for result in results]
        weighted_scores = [w * d for w, d in zip(weights, dimension_scores)]
        primary_idx = np.argmax(weighted_scores)
        primary_result = results[primary_idx]

        # Combine outputs with dimension metadata
        combined_output = self._combine_outputs_with_dimensions(task, results, weights)

        # Calculate uncertainty based on dimension score variance
        dimension_variance = np.var(dimension_scores) if len(dimension_scores) > 1 else 0.0
        uncertainty = min(0.6, dimension_variance + (1 - weighted_confidence) * 0.4)

        # Detect conflicts using dimension-aware analysis
        has_conflicts, conflict_details = self._detect_dimension_conflicts(task, results)

        return AggregationResult(
            success=primary_result.success,
            combined_output=combined_output,
            final_confidence=weighted_confidence,
            uncertainty=uncertainty,
            strategy_used=self.config.get("strategy_name", "DIMENSION_AWARE"),
            individual_weights={r.primary_expert_id: w for r, w in zip(results, weights) if hasattr(r, 'primary_expert_id')},
            conflict_detected=has_conflicts,
            quality_score=self._calculate_dimension_quality_score(task, results, weights),
            processing_time_ms=max(r.processing_time_ms for r in results),
            metadata={
                "primary_expert": getattr(primary_result, 'primary_expert_id', 'unknown'),
                "dimension_variance": dimension_variance,
                "conflicts": conflict_details,
                "domain_weights": get_domain_weights(task.domain),
                "dimension_scores": {
                    getattr(r, 'primary_expert_id', f'expert_{i}'): score
                    for i, (r, score) in enumerate(zip(results, dimension_scores))
                }
            },
            combined_evidence=self._combine_evidence(results),
            reasoning_summary=self._generate_dimension_reasoning(task, results, weights),
            confidence_breakdown={getattr(r, 'primary_expert_id', f'expert_{i}'): r.confidence for i, r in enumerate(results)},
            consensus_level=self._calculate_dimension_consensus(dimension_scores),
            diversity_score=self._calculate_dimension_diversity(dimension_scores),
            reliability_score=weighted_confidence
        )

    def _calculate_dimension_weights(self, task: Task, results: List[TaskResult]) -> List[float]:
        """Calculate weights based on expert dimension performance for this domain"""
        domain_weights = get_domain_weights(task.domain)
        weights = []

        for result in results:
            # Get expert dimension score for this domain
            dimension_score = self._get_expert_dimension_score(task, result)

            # Base weight from result confidence
            base_weight = result.confidence

            # Boost based on dimension performance
            dimension_bonus = dimension_score * 0.5

            # Success bonus
            success_bonus = 0.1 if result.success else -0.2

            final_weight = base_weight + dimension_bonus + success_bonus
            weights.append(max(0.1, final_weight))  # Minimum weight

        # Normalize weights
        total_weight = sum(weights)
        if total_weight > 0:
            weights = [w / total_weight for w in weights]
        else:
            weights = [1.0 / len(results)] * len(results)

        return weights

    def _get_expert_dimension_score(self, task: Task, result: TaskResult) -> float:
        """Get expert's dimension-weighted score for this task's domain"""
        # In a full implementation, this would look up the expert by ID
        # For now, we'll use a simplified approach based on result quality

        # Simulate dimension scoring based on result characteristics
        dimension_score = 0.5  # Default

        # Adjust based on result success and confidence
        if result.success:
            dimension_score += 0.2

        dimension_score += result.confidence * 0.3

        # Domain-specific adjustments
        if task.domain == "medical":
            # Medical requires high safety and compliance
            if result.confidence > 0.9:
                dimension_score += 0.1
        elif task.domain == "trading":
            # Trading values speed
            if result.processing_time_ms < 1000:
                dimension_score += 0.1

        return max(0.0, min(1.0, dimension_score))

    def _combine_outputs_with_dimensions(self, task: Task, results: List[TaskResult], weights: List[float]) -> Dict[str, Any]:
        """Combine outputs with dimension analysis metadata"""
        if not results:
            return {}

        # Start with the highest weighted result as base
        primary_idx = np.argmax(weights)
        combined_output = results[primary_idx].output.copy()

        # Add dimension analysis
        domain_weights = get_domain_weights(task.domain)

        combined_output["dimension_aggregation"] = {
            "method": "dimension_aware",
            "domain": task.domain,
            "domain_dimension_weights": domain_weights,
            "primary_expert": getattr(results[primary_idx], 'primary_expert_id', 'unknown'),
            "contributing_experts": [getattr(r, 'primary_expert_id', f'expert_{i}') for i, r in enumerate(results)],
            "expert_weights": {
                getattr(r, 'primary_expert_id', f'expert_{i}'): w
                for i, (r, w) in enumerate(zip(results, weights))
            },
            "dimension_performance": {
                getattr(r, 'primary_expert_id', f'expert_{i}'): self._get_expert_dimension_score(task, r)
                for i, r in enumerate(results)
            },
            "aggregation_confidence": sum(w * r.confidence for w, r in zip(weights, results))
        }

        return combined_output

    def _calculate_dimension_quality_score(self, task: Task, results: List[TaskResult], weights: List[float]) -> float:
        """Calculate quality score based on dimension performance"""
        factors = []

        # Weighted confidence
        weighted_confidence = sum(w * r.confidence for w, r in zip(weights, results))
        factors.append(weighted_confidence)

        # Dimension performance
        dimension_scores = [self._get_expert_dimension_score(task, r) for r in results]
        weighted_dimension_score = sum(w * d for w, d in zip(weights, dimension_scores))
        factors.append(weighted_dimension_score)

        # Success rate
        success_rate = sum(w * (1.0 if r.success else 0.0) for w, r in zip(weights, results))
        factors.append(success_rate)

        # Evidence quality
        total_evidence = sum(len(r.evidence) * w for r, w in zip(results, weights) if r.evidence)
        evidence_factor = min(1.0, total_evidence / 5.0)
        factors.append(evidence_factor)

        return sum(factors) / len(factors)

    def _detect_dimension_conflicts(self, task: Task, results: List[TaskResult]) -> tuple[bool, List[str]]:
        """Detect conflicts using dimension-aware analysis"""
        conflicts = []

        if len(results) < 2:
            return False, conflicts

        # Get dimension scores for all results
        dimension_scores = [self._get_expert_dimension_score(task, r) for r in results]

        # Check for large variance in dimension performance
        dimension_variance = np.var(dimension_scores)
        if dimension_variance > 0.3:
            conflicts.append(f"High variance in dimension performance (variance: {dimension_variance:.3f})")

        # Check confidence conflicts
        confidences = [r.confidence for r in results]
        if max(confidences) - min(confidences) > 0.4:
            conflicts.append("Significant confidence disagreement")

        # Domain-specific conflict detection
        if task.domain in ["medical", "legal"] and dimension_variance > 0.1:
            conflicts.append(f"Unacceptable dimension variance for {task.domain} domain")

        return len(conflicts) > 0, conflicts

    def _calculate_dimension_consensus(self, dimension_scores: List[float]) -> float:
        """Calculate consensus level based on dimension scores"""
        if len(dimension_scores) < 2:
            return 1.0

        score_variance = np.var(dimension_scores)
        # Lower variance = higher consensus
        consensus = max(0.0, 1.0 - score_variance * 2)
        return consensus

    def _calculate_dimension_diversity(self, dimension_scores: List[float]) -> float:
        """Calculate diversity of dimension scores"""
        if len(dimension_scores) < 2:
            return 0.0

        score_std = np.std(dimension_scores)
        # Normalize diversity score
        diversity = min(1.0, score_std * 2)
        return diversity

    def _generate_dimension_reasoning(self, task: Task, results: List[TaskResult], weights: List[float]) -> str:
        """Generate reasoning summary including dimension analysis"""
        domain_weights = get_domain_weights(task.domain)
        top_dimensions = sorted(domain_weights.items(), key=lambda x: x[1], reverse=True)[:3]

        reasoning = f"Dimension-aware aggregation for {task.domain} domain prioritizing "
        reasoning += ", ".join([f"{dim} ({weight:.1%})" for dim, weight in top_dimensions])

        if results:
            primary_idx = np.argmax(weights)
            primary_expert = getattr(results[primary_idx], 'primary_expert_id', 'unknown')
            reasoning += f". Selected {primary_expert} as primary with weight {weights[primary_idx]:.3f}"

        return reasoning

    def _create_empty_result(self, task: Task) -> AggregationResult:
        """Create empty result for dimension-aware strategy"""
        return AggregationResult(
            success=False,
            combined_output={"error": "No results to aggregate"},
            final_confidence=0.0,
            uncertainty=1.0,
            strategy_used="DIMENSION_AWARE",
            individual_weights={},
            conflict_detected=False,
            quality_score=0.0,
            processing_time_ms=0,
            metadata={
                "error": "empty_input",
                "domain": task.domain,
                "domain_weights": get_domain_weights(task.domain)
            },
            combined_evidence=[],
            reasoning_summary="No results provided for dimension-aware aggregation",
            confidence_breakdown={},
            consensus_level=0.0,
            diversity_score=0.0,
            reliability_score=0.0
        )

    def _create_single_result(self, task: Task, result: TaskResult) -> AggregationResult:
        """Create aggregation result for single input with dimension metadata"""
        expert_id = getattr(result, 'primary_expert_id', 'unknown')
        dimension_score = self._get_expert_dimension_score(task, result)

        return AggregationResult(
            success=result.success,
            combined_output={
                **result.output,
                "dimension_aggregation": {
                    "method": "single_expert",
                    "domain": task.domain,
                    "expert_dimension_score": dimension_score,
                    "domain_weights": get_domain_weights(task.domain)
                }
            },
            final_confidence=result.confidence,
            uncertainty=getattr(result, 'uncertainty', 1 - result.confidence),
            strategy_used="DIMENSION_AWARE",
            individual_weights={expert_id: 1.0},
            conflict_detected=False,
            quality_score=dimension_score,
            processing_time_ms=result.processing_time_ms,
            metadata={
                "single_result": True,
                "expert": expert_id,
                "dimension_score": dimension_score,
                "domain": task.domain
            },
            combined_evidence=getattr(result, 'evidence', []),
            reasoning_summary=f"Single expert {expert_id} with dimension score {dimension_score:.3f}",
            confidence_breakdown={expert_id: result.confidence},
            consensus_level=1.0,
            diversity_score=0.0,
            reliability_score=dimension_score
        )