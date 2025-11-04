"""
HOW Aggregator - Result Combination and Quality Synthesis
=========================================================

Implements the HOW framework from MoEVision.pdf:
- Domain-specific combination rules
- Weighted consensus aggregation
- Quality-aware result synthesis
- Confidence propagation
- Simple API for development teams
"""

from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from enum import Enum
import statistics
import math
from datetime import datetime

from .task import Task

class AggregationStrategy(Enum):
    """Aggregation strategies for combining expert results"""
    WEIGHTED_CONSENSUS = "weighted_consensus"     # Weight by expert performance/confidence
    MAJORITY_VOTE = "majority_vote"              # Simple majority voting
    QUALITY_WEIGHTED = "quality_weighted"        # Weight by result quality
    DOMAIN_OPTIMIZED = "domain_optimized"        # Use domain-specific rules
    CONFIDENCE_BASED = "confidence_based"        # Weight by confidence scores
    ENSEMBLE_AVERAGE = "ensemble_average"        # Simple averaging

@dataclass
class AggregationResult:
    """Result of aggregating multiple expert outputs"""
    output: Dict[str, Any]
    strategy: AggregationStrategy
    confidence: float
    quality_score: float
    expert_contributions: Dict[str, float]  # How much each expert contributed
    disagreement_score: float  # Level of disagreement between experts
    metadata: Dict[str, Any]

class HOWAggregator:
    """
    HOW Aggregator - Intelligent result combination

    Combines multiple expert results into high-quality outputs using
    domain-specific rules and quality-aware aggregation strategies.

    Example Usage:
    -------------
    aggregator = HOWAggregator(config)
    result = await aggregator.aggregate(task, expert_results)
    """

    def __init__(self, config):
        self.config = config
        self.aggregation_history: List[Dict[str, Any]] = []

        # Domain-specific aggregation rules from MoEVision analysis
        self.domain_rules = {
            "medical": {
                "strategy": AggregationStrategy.QUALITY_WEIGHTED,
                "min_confidence": 0.9,
                "require_consensus": True,
                "safety_checks": True,
                "weight_factors": {
                    "confidence": 0.4,
                    "expert_performance": 0.3,
                    "compliance_score": 0.3
                }
            },
            "legal": {
                "strategy": AggregationStrategy.CONFIDENCE_BASED,
                "min_confidence": 0.85,
                "require_consensus": True,
                "compliance_checks": True,
                "weight_factors": {
                    "confidence": 0.3,
                    "expert_performance": 0.4,
                    "legal_precision": 0.3
                }
            },
            "entertainment": {
                "strategy": AggregationStrategy.WEIGHTED_CONSENSUS,
                "min_confidence": 0.7,
                "require_consensus": False,
                "creativity_bonus": True,
                "weight_factors": {
                    "confidence": 0.4,
                    "expert_performance": 0.4,
                    "novelty_score": 0.2
                }
            },
            "financial": {
                "strategy": AggregationStrategy.CONFIDENCE_BASED,
                "min_confidence": 0.8,
                "require_consensus": False,
                "speed_priority": True,
                "weight_factors": {
                    "confidence": 0.5,
                    "expert_performance": 0.3,
                    "speed_score": 0.2
                }
            },
            "general": {
                "strategy": AggregationStrategy.WEIGHTED_CONSENSUS,
                "min_confidence": 0.75,
                "require_consensus": False,
                "weight_factors": {
                    "confidence": 0.5,
                    "expert_performance": 0.5
                }
            }
        }

    async def aggregate(self, task: Task, expert_results: List[Dict[str, Any]]) -> AggregationResult:
        """
        Main aggregation method - HOW framework implementation

        Args:
            task: Original task
            expert_results: Results from experts

        Returns:
            AggregationResult with combined output and metadata
        """
        if not expert_results:
            return AggregationResult(
                output={},
                strategy=AggregationStrategy.WEIGHTED_CONSENSUS,
                confidence=0.0,
                quality_score=0.0,
                expert_contributions={},
                disagreement_score=0.0,
                metadata={"error": "No expert results to aggregate"}
            )

        # Filter valid results
        valid_results = [r for r in expert_results if not r.get("error")]

        if not valid_results:
            return AggregationResult(
                output={},
                strategy=AggregationStrategy.WEIGHTED_CONSENSUS,
                confidence=0.0,
                quality_score=0.0,
                expert_contributions={},
                disagreement_score=1.0,
                metadata={"error": "All expert results contained errors"}
            )

        # Get domain configuration
        domain_config = self.domain_rules.get(task.domain, self.domain_rules["general"])

        # Select aggregation strategy
        strategy = self._select_aggregation_strategy(task, valid_results, domain_config)

        # Aggregate based on strategy
        if strategy == AggregationStrategy.WEIGHTED_CONSENSUS:
            result = self._aggregate_weighted_consensus(task, valid_results, domain_config)
        elif strategy == AggregationStrategy.MAJORITY_VOTE:
            result = self._aggregate_majority_vote(task, valid_results, domain_config)
        elif strategy == AggregationStrategy.QUALITY_WEIGHTED:
            result = self._aggregate_quality_weighted(task, valid_results, domain_config)
        elif strategy == AggregationStrategy.CONFIDENCE_BASED:
            result = self._aggregate_confidence_based(task, valid_results, domain_config)
        elif strategy == AggregationStrategy.DOMAIN_OPTIMIZED:
            result = self._aggregate_domain_optimized(task, valid_results, domain_config)
        else:  # ENSEMBLE_AVERAGE
            result = self._aggregate_ensemble_average(task, valid_results, domain_config)

        result.strategy = strategy

        # Apply domain-specific post-processing
        result = self._apply_domain_post_processing(task, result, domain_config)

        # Record aggregation for learning
        self._record_aggregation(task, result, valid_results)

        return result

    def _select_aggregation_strategy(self,
                                   task: Task,
                                   results: List[Dict[str, Any]],
                                   domain_config: Dict[str, Any]) -> AggregationStrategy:
        """Select optimal aggregation strategy"""
        # Use domain preference as baseline
        preferred = domain_config["strategy"]

        # Override based on result characteristics
        confidences = [r.get("confidence", 0.5) for r in results]
        avg_confidence = statistics.mean(confidences)
        confidence_variance = statistics.variance(confidences) if len(confidences) > 1 else 0

        # High variance in confidence -> use confidence-based
        if confidence_variance > 0.1:
            return AggregationStrategy.CONFIDENCE_BASED

        # Single result -> no aggregation needed
        if len(results) == 1:
            return AggregationStrategy.ENSEMBLE_AVERAGE

        # Low average confidence -> quality weighted
        if avg_confidence < 0.6:
            return AggregationStrategy.QUALITY_WEIGHTED

        return preferred

    def _aggregate_weighted_consensus(self,
                                    task: Task,
                                    results: List[Dict[str, Any]],
                                    domain_config: Dict[str, Any]) -> AggregationResult:
        """Aggregate using weighted consensus approach"""
        weights = self._calculate_expert_weights(results, domain_config)

        # Combine outputs using weights
        combined_output = self._combine_outputs_weighted(results, weights)

        # Calculate aggregate confidence
        weighted_confidences = [
            results[i].get("confidence", 0.5) * weights[i]
            for i in range(len(results))
        ]
        aggregate_confidence = sum(weighted_confidences)

        # Calculate quality score
        quality_score = self._calculate_quality_score(results, weights)

        # Calculate disagreement
        disagreement = self._calculate_disagreement_score(results)

        # Expert contributions
        expert_contributions = {
            f"expert_{i}": weights[i] for i in range(len(results))
        }

        return AggregationResult(
            output=combined_output,
            strategy=AggregationStrategy.WEIGHTED_CONSENSUS,
            confidence=min(1.0, aggregate_confidence),
            quality_score=quality_score,
            expert_contributions=expert_contributions,
            disagreement_score=disagreement,
            metadata={
                "weights_used": weights,
                "num_experts": len(results),
                "combination_method": "weighted_average"
            }
        )

    def _aggregate_quality_weighted(self,
                                  task: Task,
                                  results: List[Dict[str, Any]],
                                  domain_config: Dict[str, Any]) -> AggregationResult:
        """Aggregate using quality-based weighting"""
        # Calculate quality scores for each result
        quality_scores = []
        for result in results:
            quality = self._assess_result_quality(result, task, domain_config)
            quality_scores.append(quality)

        # Normalize quality scores to weights
        total_quality = sum(quality_scores)
        weights = [q / total_quality if total_quality > 0 else 1.0 / len(results)
                  for q in quality_scores]

        # Use weighted combination
        combined_output = self._combine_outputs_weighted(results, weights)

        # Quality-weighted confidence
        weighted_confidences = [
            results[i].get("confidence", 0.5) * weights[i]
            for i in range(len(results))
        ]
        aggregate_confidence = sum(weighted_confidences)

        overall_quality = statistics.mean(quality_scores)
        disagreement = self._calculate_disagreement_score(results)

        return AggregationResult(
            output=combined_output,
            strategy=AggregationStrategy.QUALITY_WEIGHTED,
            confidence=min(1.0, aggregate_confidence),
            quality_score=overall_quality,
            expert_contributions={f"expert_{i}": weights[i] for i in range(len(results))},
            disagreement_score=disagreement,
            metadata={
                "quality_scores": quality_scores,
                "quality_weights": weights,
                "quality_assessment_criteria": domain_config.get("quality_criteria", [])
            }
        )

    def _aggregate_confidence_based(self,
                                  task: Task,
                                  results: List[Dict[str, Any]],
                                  domain_config: Dict[str, Any]) -> AggregationResult:
        """Aggregate using confidence-based weighting"""
        confidences = [r.get("confidence", 0.5) for r in results]

        # Normalize confidences to weights
        total_confidence = sum(confidences)
        weights = [c / total_confidence if total_confidence > 0 else 1.0 / len(results)
                  for c in confidences]

        combined_output = self._combine_outputs_weighted(results, weights)

        # Confidence-weighted average
        aggregate_confidence = statistics.mean(confidences)

        # Quality based on confidence distribution
        confidence_variance = statistics.variance(confidences) if len(confidences) > 1 else 0
        quality_score = aggregate_confidence * (1.0 - confidence_variance)

        disagreement = self._calculate_disagreement_score(results)

        return AggregationResult(
            output=combined_output,
            strategy=AggregationStrategy.CONFIDENCE_BASED,
            confidence=aggregate_confidence,
            quality_score=max(0.0, quality_score),
            expert_contributions={f"expert_{i}": weights[i] for i in range(len(results))},
            disagreement_score=disagreement,
            metadata={
                "confidence_distribution": confidences,
                "confidence_variance": confidence_variance
            }
        )

    def _aggregate_majority_vote(self,
                               task: Task,
                               results: List[Dict[str, Any]],
                               domain_config: Dict[str, Any]) -> AggregationResult:
        """Aggregate using majority voting"""
        # For structured outputs, find common elements
        # For text outputs, use most common result

        if len(results) == 1:
            result = results[0]
            return AggregationResult(
                output=result.get("output", result),
                strategy=AggregationStrategy.MAJORITY_VOTE,
                confidence=result.get("confidence", 0.5),
                quality_score=0.7,  # Default quality for single result
                expert_contributions={"expert_0": 1.0},
                disagreement_score=0.0,
                metadata={"single_result": True}
            )

        # Find majority consensus
        output_groups = self._group_similar_outputs(results)
        majority_group = max(output_groups, key=len)

        # Use first result from majority group as base
        base_result = majority_group[0]
        combined_output = base_result.get("output", base_result)

        # Calculate consensus metrics
        consensus_ratio = len(majority_group) / len(results)
        aggregate_confidence = statistics.mean([r.get("confidence", 0.5) for r in majority_group])

        quality_score = consensus_ratio * aggregate_confidence
        disagreement = 1.0 - consensus_ratio

        return AggregationResult(
            output=combined_output,
            strategy=AggregationStrategy.MAJORITY_VOTE,
            confidence=aggregate_confidence,
            quality_score=quality_score,
            expert_contributions={f"majority_group": consensus_ratio},
            disagreement_score=disagreement,
            metadata={
                "majority_size": len(majority_group),
                "total_groups": len(output_groups),
                "consensus_ratio": consensus_ratio
            }
        )

    def _aggregate_ensemble_average(self,
                                  task: Task,
                                  results: List[Dict[str, Any]],
                                  domain_config: Dict[str, Any]) -> AggregationResult:
        """Simple ensemble averaging"""
        equal_weights = [1.0 / len(results)] * len(results)
        combined_output = self._combine_outputs_weighted(results, equal_weights)

        confidences = [r.get("confidence", 0.5) for r in results]
        aggregate_confidence = statistics.mean(confidences)

        quality_score = aggregate_confidence
        disagreement = self._calculate_disagreement_score(results)

        return AggregationResult(
            output=combined_output,
            strategy=AggregationStrategy.ENSEMBLE_AVERAGE,
            confidence=aggregate_confidence,
            quality_score=quality_score,
            expert_contributions={f"expert_{i}": equal_weights[i] for i in range(len(results))},
            disagreement_score=disagreement,
            metadata={"equal_weighting": True}
        )

    def _aggregate_domain_optimized(self,
                                  task: Task,
                                  results: List[Dict[str, Any]],
                                  domain_config: Dict[str, Any]) -> AggregationResult:
        """Use domain-specific aggregation logic"""
        domain = task.domain

        if domain == "medical":
            return self._aggregate_medical_optimized(task, results, domain_config)
        elif domain == "legal":
            return self._aggregate_legal_optimized(task, results, domain_config)
        elif domain == "financial":
            return self._aggregate_financial_optimized(task, results, domain_config)
        else:
            # Fallback to weighted consensus
            return self._aggregate_weighted_consensus(task, results, domain_config)

    def _aggregate_medical_optimized(self,
                                   task: Task,
                                   results: List[Dict[str, Any]],
                                   domain_config: Dict[str, Any]) -> AggregationResult:
        """Medical domain optimization - prioritize safety and consensus"""
        # Require high confidence for medical decisions
        min_confidence = domain_config.get("min_confidence", 0.9)
        high_conf_results = [r for r in results if r.get("confidence", 0) >= min_confidence]

        if not high_conf_results:
            # No high-confidence results - flag for human review
            return AggregationResult(
                output={"requires_human_review": True, "reason": "No high-confidence results"},
                strategy=AggregationStrategy.DOMAIN_OPTIMIZED,
                confidence=0.0,
                quality_score=0.0,
                expert_contributions={},
                disagreement_score=1.0,
                metadata={"medical_safety_triggered": True, "min_confidence_required": min_confidence}
            )

        # Use quality-weighted aggregation for high-confidence results
        return self._aggregate_quality_weighted(task, high_conf_results, domain_config)

    def _aggregate_legal_optimized(self,
                                 task: Task,
                                 results: List[Dict[str, Any]],
                                 domain_config: Dict[str, Any]) -> AggregationResult:
        """Legal domain optimization - prioritize precision and compliance"""
        # Check for compliance issues
        compliance_results = []
        for result in results:
            if self._check_legal_compliance(result):
                compliance_results.append(result)

        if not compliance_results:
            return AggregationResult(
                output={"requires_legal_review": True, "reason": "Compliance issues detected"},
                strategy=AggregationStrategy.DOMAIN_OPTIMIZED,
                confidence=0.0,
                quality_score=0.0,
                expert_contributions={},
                disagreement_score=1.0,
                metadata={"legal_compliance_triggered": True}
            )

        return self._aggregate_confidence_based(task, compliance_results, domain_config)

    def _aggregate_financial_optimized(self,
                                     task: Task,
                                     results: List[Dict[str, Any]],
                                     domain_config: Dict[str, Any]) -> AggregationResult:
        """Financial domain optimization - prioritize speed and accuracy"""
        # Weight by processing speed and confidence
        weights = []
        for result in results:
            confidence = result.get("confidence", 0.5)
            processing_time = result.get("processing_time_ms", 1000)

            # Favor faster results with good confidence
            speed_factor = min(1.0, 5000 / max(processing_time, 1))
            weight = confidence * 0.7 + speed_factor * 0.3
            weights.append(weight)

        # Normalize weights
        total_weight = sum(weights)
        normalized_weights = [w / total_weight if total_weight > 0 else 1.0 / len(results)
                            for w in weights]

        combined_output = self._combine_outputs_weighted(results, normalized_weights)

        weighted_confidences = [
            results[i].get("confidence", 0.5) * normalized_weights[i]
            for i in range(len(results))
        ]
        aggregate_confidence = sum(weighted_confidences)

        return AggregationResult(
            output=combined_output,
            strategy=AggregationStrategy.DOMAIN_OPTIMIZED,
            confidence=aggregate_confidence,
            quality_score=aggregate_confidence * 0.9,  # Slight penalty for speed priority
            expert_contributions={f"expert_{i}": normalized_weights[i] for i in range(len(results))},
            disagreement_score=self._calculate_disagreement_score(results),
            metadata={"financial_speed_optimized": True, "speed_weights": weights}
        )

    # Helper methods

    def _calculate_expert_weights(self, results: List[Dict[str, Any]], domain_config: Dict[str, Any]) -> List[float]:
        """Calculate weights for expert results"""
        weight_factors = domain_config.get("weight_factors", {"confidence": 0.5, "expert_performance": 0.5})

        weights = []
        for result in results:
            confidence = result.get("confidence", 0.5)
            performance = result.get("expert_performance", 0.8)  # Default performance

            # Calculate weighted score
            weight = (
                weight_factors.get("confidence", 0.5) * confidence +
                weight_factors.get("expert_performance", 0.5) * performance
            )
            weights.append(weight)

        # Normalize weights
        total_weight = sum(weights)
        return [w / total_weight if total_weight > 0 else 1.0 / len(results) for w in weights]

    def _combine_outputs_weighted(self, results: List[Dict[str, Any]], weights: List[float]) -> Dict[str, Any]:
        """Combine outputs using weighted averaging"""
        if not results:
            return {}

        # For single result, return as-is
        if len(results) == 1:
            return results[0].get("output", results[0])

        # Handle different output types
        combined = {}

        # Get all unique keys across results
        all_keys = set()
        for result in results:
            output = result.get("output", result)
            if isinstance(output, dict):
                all_keys.update(output.keys())

        # Combine each key
        for key in all_keys:
            values = []
            value_weights = []

            for i, result in enumerate(results):
                output = result.get("output", result)
                if isinstance(output, dict) and key in output:
                    values.append(output[key])
                    value_weights.append(weights[i])

            if values:
                combined[key] = self._combine_values_weighted(values, value_weights)

        return combined

    def _combine_values_weighted(self, values: List[Any], weights: List[float]) -> Any:
        """Combine individual values using weights"""
        if not values:
            return None

        if len(values) == 1:
            return values[0]

        # Handle numeric values
        if all(isinstance(v, (int, float)) for v in values):
            return sum(v * w for v, w in zip(values, weights))

        # Handle string values - use highest weighted
        if all(isinstance(v, str) for v in values):
            max_weight_idx = weights.index(max(weights))
            return values[max_weight_idx]

        # Handle lists - combine unique elements
        if all(isinstance(v, list) for v in values):
            combined_list = []
            for value_list, weight in zip(values, weights):
                for item in value_list:
                    if item not in combined_list:
                        combined_list.append(item)
            return combined_list

        # Default: return highest weighted value
        max_weight_idx = weights.index(max(weights))
        return values[max_weight_idx]

    def _calculate_quality_score(self, results: List[Dict[str, Any]], weights: List[float]) -> float:
        """Calculate overall quality score"""
        quality_scores = []
        for result in results:
            confidence = result.get("confidence", 0.5)
            processing_time = result.get("processing_time_ms", 1000)

            # Basic quality based on confidence and speed
            speed_factor = min(1.0, 5000 / max(processing_time, 1))
            quality = confidence * 0.8 + speed_factor * 0.2
            quality_scores.append(quality)

        # Weighted average of quality scores
        return sum(q * w for q, w in zip(quality_scores, weights))

    def _calculate_disagreement_score(self, results: List[Dict[str, Any]]) -> float:
        """Calculate level of disagreement between results"""
        if len(results) <= 1:
            return 0.0

        confidences = [r.get("confidence", 0.5) for r in results]
        confidence_variance = statistics.variance(confidences) if len(confidences) > 1 else 0

        # Simple disagreement metric based on confidence variance
        return min(1.0, confidence_variance * 10)

    def _assess_result_quality(self, result: Dict[str, Any], task: Task, domain_config: Dict[str, Any]) -> float:
        """Assess quality of individual result"""
        confidence = result.get("confidence", 0.5)
        processing_time = result.get("processing_time_ms", 1000)

        # Basic quality assessment
        speed_factor = min(1.0, 5000 / max(processing_time, 1))
        base_quality = confidence * 0.7 + speed_factor * 0.3

        # Domain-specific adjustments
        if task.domain == "medical" and result.get("safety_validated", False):
            base_quality += 0.1
        elif task.domain == "legal" and result.get("compliance_checked", False):
            base_quality += 0.1

        return min(1.0, base_quality)

    def _group_similar_outputs(self, results: List[Dict[str, Any]]) -> List[List[Dict[str, Any]]]:
        """Group similar outputs for majority voting"""
        groups = []

        for result in results:
            output = result.get("output", result)

            # Find similar group
            placed = False
            for group in groups:
                if self._outputs_similar(output, group[0].get("output", group[0])):
                    group.append(result)
                    placed = True
                    break

            if not placed:
                groups.append([result])

        return groups

    def _outputs_similar(self, output1: Any, output2: Any, threshold: float = 0.8) -> bool:
        """Check if two outputs are similar"""
        # Simple similarity check - could be made more sophisticated
        if type(output1) != type(output2):
            return False

        if isinstance(output1, dict) and isinstance(output2, dict):
            common_keys = set(output1.keys()) & set(output2.keys())
            total_keys = set(output1.keys()) | set(output2.keys())

            if not total_keys:
                return True

            return len(common_keys) / len(total_keys) >= threshold

        if isinstance(output1, str) and isinstance(output2, str):
            # Simple string similarity
            return output1.lower() == output2.lower()

        return output1 == output2

    def _check_legal_compliance(self, result: Dict[str, Any]) -> bool:
        """Check if result meets legal compliance standards"""
        # Basic compliance check - would be more sophisticated in production
        output = result.get("output", {})

        # Check for compliance indicators
        if result.get("compliance_checked", False):
            return True

        # Check confidence threshold
        if result.get("confidence", 0) < 0.8:
            return False

        return True

    def _apply_domain_post_processing(self,
                                    task: Task,
                                    result: AggregationResult,
                                    domain_config: Dict[str, Any]) -> AggregationResult:
        """Apply domain-specific post-processing"""
        domain = task.domain

        # Medical post-processing
        if domain == "medical":
            if result.confidence < domain_config.get("min_confidence", 0.9):
                result.output["requires_human_review"] = True
                result.metadata["medical_review_required"] = True

        # Legal post-processing
        elif domain == "legal":
            if result.quality_score < 0.8:
                result.output["requires_legal_review"] = True
                result.metadata["legal_review_required"] = True

        # Financial post-processing
        elif domain == "financial":
            if result.disagreement_score > 0.3:
                result.output["high_disagreement"] = True
                result.metadata["financial_consensus_warning"] = True

        return result

    def _record_aggregation(self, task: Task, result: AggregationResult, expert_results: List[Dict[str, Any]]):
        """Record aggregation for learning"""
        record = {
            'timestamp': datetime.now().isoformat(),
            'task_id': task.id,
            'domain': task.domain,
            'strategy': result.strategy.value,
            'num_experts': len(expert_results),
            'confidence': result.confidence,
            'quality_score': result.quality_score,
            'disagreement_score': result.disagreement_score
        }

        self.aggregation_history.append(record)

        # Keep only recent history
        if len(self.aggregation_history) > 1000:
            self.aggregation_history = self.aggregation_history[-500:]

    def get_aggregation_statistics(self) -> Dict[str, Any]:
        """Get aggregation performance statistics"""
        if not self.aggregation_history:
            return {}

        strategies = {}
        domains = {}

        for record in self.aggregation_history:
            strategy = record['strategy']
            domain = record['domain']

            strategies[strategy] = strategies.get(strategy, 0) + 1
            domains[domain] = domains.get(domain, 0) + 1

        return {
            'total_aggregations': len(self.aggregation_history),
            'strategy_distribution': strategies,
            'domain_distribution': domains,
            'average_confidence': statistics.mean(r['confidence'] for r in self.aggregation_history),
            'average_quality': statistics.mean(r['quality_score'] for r in self.aggregation_history),
            'average_disagreement': statistics.mean(r['disagreement_score'] for r in self.aggregation_history)
        }