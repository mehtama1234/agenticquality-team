"""
Sophisticated Result Aggregation Strategies - HOW Framework
===========================================================

Consolidated aggregation algorithms from all existing MoE systems:
- Advanced algorithms from /moe_framework/
- Domain-specific patterns from /moe/ annotation and trading systems
- Clean abstractions from /moe_system/
"""

import numpy as np
from abc import ABC, abstractmethod
from typing import Dict, List, Any, Optional, Union
from dataclasses import dataclass
from enum import Enum
from datetime import datetime

from ..core.task import Task, TaskResult
from ..core.expert import Expert
from ..core.config import AggregationStrategy, DomainStakes
from ..core.evaluation_config import get_domain_weights
from ..core.flexible_config import get_config
from ..core.domain_profiles import get_domain_profile


@dataclass
class AggregationResult:
    """Result of result aggregation process"""
    success: bool
    combined_output: Dict[str, Any]
    final_confidence: float
    uncertainty: float
    strategy_used: AggregationStrategy
    individual_weights: Dict[str, float]
    conflict_detected: bool
    quality_score: float
    processing_time_ms: int
    metadata: Dict[str, Any]

    # Evidence and reasoning
    combined_evidence: List[str]
    reasoning_summary: str
    confidence_breakdown: Dict[str, float]

    # Quality indicators
    consensus_level: float
    diversity_score: float
    reliability_score: float


class BaseAggregationStrategy(ABC):
    """Base class for aggregation strategies"""

    def __init__(self, config: Dict[str, Any]):
        self.config = config

    @abstractmethod
    async def aggregate(self, task: Task, results: List[TaskResult]) -> AggregationResult:
        """Aggregate multiple task results into a single result"""
        pass

    def _calculate_consensus_level(self, results: List[TaskResult]) -> float:
        """Calculate consensus level between results"""
        if len(results) < 2:
            return 1.0

        confidences = [r.confidence for r in results]
        confidence_range = max(confidences) - min(confidences)

        # Lower range = higher consensus
        consensus = max(0.0, 1.0 - confidence_range)
        return consensus

    def _detect_conflicts(self, results: List[TaskResult]) -> Tuple[bool, List[str]]:
        """Detect conflicts between results"""
        conflicts = []

        if len(results) < 2:
            return False, conflicts

        # Check confidence conflicts
        confidences = [r.confidence for r in results]
        if max(confidences) - min(confidences) > 0.3:
            conflicts.append("Significant confidence disagreement")

        # Check success conflicts
        success_rates = [r.success for r in results]
        if not all(success_rates) and any(success_rates):
            conflicts.append("Mixed success/failure results")

        # Check output conflicts (simple heuristic)
        if len(set(str(r.output) for r in results)) > 1:
            # Different outputs - check if they're semantically similar
            for i, result1 in enumerate(results):
                for j, result2 in enumerate(results[i+1:], i+1):
                    if self._outputs_conflict(result1.output, result2.output):
                        conflicts.append(f"Output conflict between expert {i} and {j}")

        return len(conflicts) > 0, conflicts

    def _outputs_conflict(self, output1: Dict[str, Any], output2: Dict[str, Any]) -> bool:
        """Check if two outputs conflict semantically"""
        # Simple conflict detection - override in domain-specific strategies

        # Check for opposing boolean values
        for key in output1.keys():
            if key in output2:
                val1, val2 = output1[key], output2[key]
                if isinstance(val1, bool) and isinstance(val2, bool) and val1 != val2:
                    return True

                # Check for opposing sentiment or classifications
                if isinstance(val1, str) and isinstance(val2, str):
                    opposing_pairs = [
                        ("positive", "negative"), ("good", "bad"), ("accept", "reject"),
                        ("approve", "deny"), ("pass", "fail"), ("high", "low")
                    ]
                    for pos, neg in opposing_pairs:
                        if (pos in val1.lower() and neg in val2.lower()) or \
                           (neg in val1.lower() and pos in val2.lower()):
                            return True

        return False

    def _combine_evidence(self, results: List[TaskResult]) -> List[str]:
        """Combine evidence from all results"""
        all_evidence = []
        for result in results:
            all_evidence.extend(result.evidence)

        # Remove duplicates while preserving order
        unique_evidence = []
        seen = set()
        for evidence in all_evidence:
            if evidence not in seen:
                unique_evidence.append(evidence)
                seen.add(evidence)

        return unique_evidence

    def _generate_reasoning_summary(self, task: Task, results: List[TaskResult],
                                   strategy: AggregationStrategy) -> str:
        """Generate summary of aggregation reasoning"""
        expert_names = [r.primary_expert_id or "unknown" for r in results]
        avg_confidence = sum(r.confidence for r in results) / len(results)

        return f"Aggregated {len(results)} results from {', '.join(expert_names)} " \
               f"using {strategy.value} strategy (avg confidence: {avg_confidence:.2f})"


class WeightedConsensusStrategy(BaseAggregationStrategy):
    """Standard weighted consensus aggregation"""

    async def aggregate(self, task: Task, results: List[TaskResult]) -> AggregationResult:
        if not results:
            return self._create_empty_result(task)

        if len(results) == 1:
            return self._create_single_result(task, results[0])

        # Calculate weights based on confidence, expert performance, and dimensions
        weights = self._calculate_weights(results, task)

        # Weight results by confidence
        weighted_confidence = sum(w * r.confidence for w, r in zip(weights, results))

        # Select primary result (highest weighted confidence)
        weighted_scores = [w * r.confidence for w, r in zip(weights, results)]
        primary_idx = np.argmax(weighted_scores)
        primary_result = results[primary_idx]

        # Combine outputs intelligently
        combined_output = self._combine_outputs_weighted(results, weights)

        # Calculate uncertainty
        confidence_variance = np.var([r.confidence for r in results])
        uncertainty = min(0.5, confidence_variance + (1 - weighted_confidence) * 0.3)

        # Detect conflicts
        has_conflicts, conflict_details = self._detect_conflicts(results)

        return AggregationResult(
            success=primary_result.success,
            combined_output=combined_output,
            final_confidence=weighted_confidence,
            uncertainty=uncertainty,
            strategy_used=AggregationStrategy.WEIGHTED_CONSENSUS,
            individual_weights={r.primary_expert_id: w for r, w in zip(results, weights)},
            conflict_detected=has_conflicts,
            quality_score=self._calculate_quality_score(results, weighted_confidence),
            processing_time_ms=max(r.processing_time_ms for r in results),
            metadata={
                "primary_expert": primary_result.primary_expert_id,
                "confidence_variance": confidence_variance,
                "conflicts": conflict_details
            },
            combined_evidence=self._combine_evidence(results),
            reasoning_summary=self._generate_reasoning_summary(task, results, AggregationStrategy.WEIGHTED_CONSENSUS),
            confidence_breakdown={r.primary_expert_id: r.confidence for r in results},
            consensus_level=self._calculate_consensus_level(results),
            diversity_score=self._calculate_diversity_score(results),
            reliability_score=weighted_confidence
        )

    def _calculate_weights(self, results: List[TaskResult], task: Task = None) -> List[float]:
        """Calculate weights for results based on configurable performance factors"""
        weights = []

        # Get configurable multipliers
        domain = task.domain if task else None
        success_bonus = get_config("aggregator.multiplier.success_bonus", domain, 1.1)
        fast_bonus = get_config("aggregator.multiplier.fast_processing_bonus", domain, 1.05)
        slow_penalty = get_config("aggregator.multiplier.slow_processing_penalty", domain, 0.95)
        fast_threshold = get_config("aggregator.threshold.fast_processing_ms", domain, 1000)
        slow_threshold = get_config("aggregator.threshold.slow_processing_ms", domain, 5000)

        for result in results:
            weight = result.confidence

            # Boost weight for successful results
            if result.success:
                weight *= success_bonus

            # Adjust based on processing time (configurable thresholds and multipliers)
            if result.processing_time_ms < fast_threshold:
                weight *= fast_bonus
            elif result.processing_time_ms > slow_threshold:
                weight *= slow_penalty

            # NEW: Add dimension-based weighting if task and expert info available
            if task and hasattr(result, 'primary_expert_id'):
                try:
                    # This would need expert lookup - simplified for now
                    # In full implementation, would get expert by ID and use their dimension scores
                    dimension_bonus = 1.0  # Placeholder - would calculate actual dimension score
                    weight *= dimension_bonus
                except:
                    pass  # Fallback to original weight calculation

            weights.append(weight)

        # Normalize weights
        total_weight = sum(weights)
        if total_weight > 0:
            weights = [w / total_weight for w in weights]
        else:
            weights = [1.0 / len(results)] * len(results)

        return weights

    def _combine_outputs_weighted(self, results: List[TaskResult], weights: List[float]) -> Dict[str, Any]:
        """Combine outputs using weighted approach"""
        if not results:
            return {}

        # Start with the highest weighted result as base
        primary_idx = np.argmax(weights)
        combined_output = results[primary_idx].output.copy()

        # Add aggregation metadata
        combined_output["aggregation_info"] = {
            "method": "weighted_consensus",
            "primary_expert": results[primary_idx].primary_expert_id,
            "contributing_experts": [r.primary_expert_id for r in results],
            "expert_weights": {r.primary_expert_id: w for r, w in zip(results, weights)},
            "confidence_range": {
                "min": min(r.confidence for r in results),
                "max": max(r.confidence for r in results),
                "weighted_avg": sum(w * r.confidence for w, r in zip(weights, results))
            }
        }

        return combined_output

    def _calculate_quality_score(self, results: List[TaskResult], final_confidence: float) -> float:
        """Calculate overall quality score for aggregation"""
        factors = [final_confidence]

        # Evidence factor
        total_evidence = sum(len(r.evidence) for r in results)
        evidence_factor = min(1.0, total_evidence / 10.0)
        factors.append(evidence_factor)

        # Consensus factor
        consensus_factor = self._calculate_consensus_level(results)
        factors.append(consensus_factor)

        # Success rate factor
        success_rate = sum(1 for r in results if r.success) / len(results)
        factors.append(success_rate)

        return sum(factors) / len(factors)

    def _calculate_diversity_score(self, results: List[TaskResult]) -> float:
        """Calculate diversity of expert opinions"""
        if len(results) < 2:
            return 0.0

        # Simple diversity measure based on confidence spread
        confidences = [r.confidence for r in results]
        confidence_std = np.std(confidences)

        # Normalize (higher std = more diversity, but cap at reasonable level)
        diversity = min(1.0, confidence_std * 3)
        return diversity


class ConservativeConsensusStrategy(BaseAggregationStrategy):
    """Conservative consensus for high-stakes domains"""

    async def aggregate(self, task: Task, results: List[TaskResult]) -> AggregationResult:
        if not results:
            return self._create_empty_result(task)

        if len(results) == 1:
            return self._create_single_result(task, results[0])

        # Conservative approach - require strong consensus
        confidences = [r.confidence for r in results]
        confidence_range = max(confidences) - min(confidences)

        # Strict consensus requirement (configurable)
        consensus_threshold = get_config("aggregator.consensus.threshold", task.domain, 0.15)
        if confidence_range > consensus_threshold:
            return AggregationResult(
                success=False,
                combined_output={
                    "error": "No consensus among experts",
                    "confidence_range": confidence_range,
                    "expert_results": [
                        {"expert": r.primary_expert_id, "confidence": r.confidence, "success": r.success}
                        for r in results
                    ]
                },
                final_confidence=0.0,
                uncertainty=1.0,
                strategy_used=AggregationStrategy.CONSERVATIVE_CONSENSUS,
                individual_weights={},
                conflict_detected=True,
                quality_score=0.0,
                processing_time_ms=max(r.processing_time_ms for r in results),
                metadata={"rejection_reason": "consensus_threshold_not_met"},
                combined_evidence=[],
                reasoning_summary="Rejected due to lack of expert consensus",
                confidence_breakdown={r.primary_expert_id: r.confidence for r in results},
                consensus_level=1 - confidence_range,
                diversity_score=confidence_range,
                reliability_score=0.0
            )

        # Use most conservative (lowest confidence) result
        most_conservative = min(results, key=lambda r: r.confidence)
        avg_confidence = np.mean(confidences)

        # Conservative confidence is minimum of average and individual
        conservative_confidence = min(avg_confidence, most_conservative.confidence)

        return AggregationResult(
            success=most_conservative.success,
            combined_output=most_conservative.output,
            final_confidence=conservative_confidence,
            uncertainty=confidence_range / 2,
            strategy_used=AggregationStrategy.CONSERVATIVE_CONSENSUS,
            individual_weights={r.primary_expert_id: 1.0/len(results) for r in results},
            conflict_detected=False,
            quality_score=conservative_confidence,
            processing_time_ms=max(r.processing_time_ms for r in results),
            metadata={
                "consensus_level": 1 - confidence_range,
                "selected_approach": "most_conservative"
            },
            combined_evidence=self._combine_evidence(results),
            reasoning_summary=f"Conservative consensus of {len(results)} experts (range: {confidence_range:.3f})",
            confidence_breakdown={r.primary_expert_id: r.confidence for r in results},
            consensus_level=1 - confidence_range,
            diversity_score=confidence_range,
            reliability_score=conservative_confidence
        )


class CreativeCombinationStrategy(BaseAggregationStrategy):
    """Creative combination for brainstorming and ideation tasks"""

    async def aggregate(self, task: Task, results: List[TaskResult]) -> AggregationResult:
        if not results:
            return self._create_empty_result(task)

        # Combine all unique ideas/outputs
        all_ideas = []
        confidence_scores = []

        for result in results:
            # Extract ideas from output
            if isinstance(result.output, dict) and "ideas" in result.output:
                ideas = result.output["ideas"]
                if isinstance(ideas, list):
                    all_ideas.extend(ideas)
                else:
                    all_ideas.append(ideas)
            else:
                # Treat entire output as an idea
                all_ideas.append(result.output)

            confidence_scores.append(result.confidence)

        # Remove duplicates while preserving diversity
        unique_ideas = self._deduplicate_ideas(all_ideas)

        # Sort by creativity/novelty if possible
        scored_ideas = self._score_ideas_for_creativity(unique_ideas)

        combined_output = {
            "creative_output": {
                "ideas": scored_ideas,
                "idea_count": len(scored_ideas),
                "source_diversity": len(set(r.primary_expert_id for r in results)),
                "original_idea_count": len(all_ideas)
            },
            "quality_metrics": {
                "avg_confidence": np.mean(confidence_scores),
                "confidence_range": {
                    "min": min(confidence_scores),
                    "max": max(confidence_scores)
                },
                "diversity_score": len(unique_ideas) / max(1, len(all_ideas)),
                "creativity_indicators": self._identify_creativity_indicators(unique_ideas)
            },
            "expert_contributions": [
                {"expert": r.primary_expert_id, "confidence": r.confidence, "contribution": r.output}
                for r in results
            ]
        }

        # Creative tasks have inherent uncertainty
        avg_confidence = np.mean(confidence_scores)
        uncertainty = 0.2 + (1 - avg_confidence) * 0.3  # Base uncertainty for creative tasks

        return AggregationResult(
            success=True,
            combined_output=combined_output,
            final_confidence=avg_confidence,
            uncertainty=uncertainty,
            strategy_used=AggregationStrategy.CREATIVE_COMBINATION,
            individual_weights={r.primary_expert_id: 1.0/len(results) for r in results},
            conflict_detected=False,  # Conflicts expected in creative tasks
            quality_score=avg_confidence * (len(unique_ideas) / max(1, len(all_ideas))),
            processing_time_ms=sum(r.processing_time_ms for r in results),
            metadata={
                "total_ideas": len(all_ideas),
                "unique_ideas": len(unique_ideas),
                "diversity_score": len(unique_ideas) / max(1, len(all_ideas))
            },
            combined_evidence=self._combine_evidence(results),
            reasoning_summary=f"Combined {len(all_ideas)} ideas from {len(results)} experts into {len(unique_ideas)} unique concepts",
            confidence_breakdown={r.primary_expert_id: r.confidence for r in results},
            consensus_level=0.5,  # Not applicable for creative tasks
            diversity_score=len(unique_ideas) / max(1, len(all_ideas)),
            reliability_score=avg_confidence
        )

    def _deduplicate_ideas(self, ideas: List[Any]) -> List[Any]:
        """Remove duplicate ideas while preserving interesting variations"""
        unique_ideas = []

        for idea in ideas:
            # Simple deduplication - could be made more sophisticated
            idea_str = str(idea).lower().strip()

            # Check if this idea is sufficiently different from existing ones
            is_unique = True
            for existing_idea in unique_ideas:
                existing_str = str(existing_idea).lower().strip()

                # Simple similarity check
                if idea_str == existing_str:
                    is_unique = False
                    break

                # Check for high overlap in words
                idea_words = set(idea_str.split())
                existing_words = set(existing_str.split())
                if len(idea_words) > 0 and len(existing_words) > 0:
                    overlap = len(idea_words.intersection(existing_words))
                    union = len(idea_words.union(existing_words))
                    similarity = overlap / union if union > 0 else 0

                    if similarity > 0.8:  # 80% similarity threshold
                        is_unique = False
                        break

            if is_unique:
                unique_ideas.append(idea)

        return unique_ideas

    def _score_ideas_for_creativity(self, ideas: List[Any]) -> List[Dict[str, Any]]:
        """Score ideas for creativity and novelty"""
        scored_ideas = []

        for idea in ideas:
            # Simple creativity scoring - could be enhanced with ML models
            idea_str = str(idea).lower()

            creativity_score = 0.5  # Base score

            # Check for creativity indicators
            creative_words = [
                "innovative", "novel", "unique", "creative", "original",
                "breakthrough", "revolutionary", "disruptive", "unconventional"
            ]

            for word in creative_words:
                if word in idea_str:
                    creativity_score += 0.1

            # Longer ideas might be more detailed/creative
            if len(idea_str) > 100:
                creativity_score += 0.1

            # Cap at 1.0
            creativity_score = min(1.0, creativity_score)

            scored_ideas.append({
                "idea": idea,
                "creativity_score": creativity_score,
                "complexity": len(str(idea))
            })

        # Sort by creativity score
        scored_ideas.sort(key=lambda x: x["creativity_score"], reverse=True)

        return scored_ideas

    def _identify_creativity_indicators(self, ideas: List[Any]) -> List[str]:
        """Identify indicators of creativity in the idea set"""
        indicators = []

        idea_lengths = [len(str(idea)) for idea in ideas]

        if max(idea_lengths) - min(idea_lengths) > 50:
            indicators.append("Diverse idea complexity")

        if len(ideas) > 5:
            indicators.append("High idea volume")

        # Check for varied vocabulary
        all_words = set()
        for idea in ideas:
            words = str(idea).lower().split()
            all_words.update(words)

        if len(all_words) > len(ideas) * 3:
            indicators.append("Rich vocabulary diversity")

        return indicators


class EvidenceBasedStrategy(BaseAggregationStrategy):
    """Evidence-based aggregation for research and analysis tasks"""

    async def aggregate(self, task: Task, results: List[TaskResult]) -> AggregationResult:
        if not results:
            return self._create_empty_result(task)

        # Weight results by evidence quality
        evidence_scores = {}
        total_evidence = []

        for result in results:
            evidence_count = len(result.evidence)
            evidence_quality = result.confidence * evidence_count

            evidence_scores[result.primary_expert_id] = {
                "count": evidence_count,
                "quality": evidence_quality,
                "confidence": result.confidence
            }

            total_evidence.extend(result.evidence)

        # Weight results by evidence quality
        total_evidence_quality = sum(scores["quality"] for scores in evidence_scores.values())

        if total_evidence_quality == 0:
            return self._create_error_result("No evidence available for aggregation")

        weights = {
            expert_id: scores["quality"] / total_evidence_quality
            for expert_id, scores in evidence_scores.items()
        }

        # Select result with best evidence
        best_evidence_result = max(results, key=lambda r: len(r.evidence) * r.confidence)

        # Calculate evidence-weighted confidence
        evidence_confidence = sum(
            weights[r.primary_expert_id] * r.confidence for r in results
        )

        # Create evidence summary
        unique_evidence = list(set(total_evidence))
        evidence_strength = len(unique_evidence) / max(1, len(total_evidence))

        combined_output = best_evidence_result.output.copy()
        combined_output["evidence_analysis"] = {
            "total_evidence_items": len(total_evidence),
            "unique_evidence_items": len(unique_evidence),
            "evidence_strength": evidence_strength,
            "supporting_evidence": unique_evidence,
            "expert_evidence_contributions": {
                expert_id: scores for expert_id, scores in evidence_scores.items()
            },
            "evidence_quality_ranking": sorted(
                evidence_scores.items(),
                key=lambda x: x[1]["quality"],
                reverse=True
            )
        }

        return AggregationResult(
            success=True,
            combined_output=combined_output,
            final_confidence=evidence_confidence,
            uncertainty=1 - evidence_strength,
            strategy_used=AggregationStrategy.EVIDENCE_BASED,
            individual_weights=weights,
            conflict_detected=self._detect_evidence_conflicts(results),
            quality_score=evidence_confidence * evidence_strength,
            processing_time_ms=max(r.processing_time_ms for r in results),
            metadata={
                "evidence_strength": evidence_strength,
                "total_evidence_items": len(total_evidence),
                "unique_evidence_items": len(unique_evidence),
                "best_evidence_expert": best_evidence_result.primary_expert_id
            },
            combined_evidence=unique_evidence,
            reasoning_summary=f"Evidence-based aggregation prioritizing {best_evidence_result.primary_expert_id} with {len(best_evidence_result.evidence)} evidence items",
            confidence_breakdown={r.primary_expert_id: r.confidence for r in results},
            consensus_level=evidence_strength,
            diversity_score=len(unique_evidence) / max(1, len(total_evidence)),
            reliability_score=evidence_confidence
        )

    def _detect_evidence_conflicts(self, results: List[TaskResult]) -> bool:
        """Detect conflicts in evidence between results"""
        all_evidence = []
        for result in results:
            all_evidence.extend(result.evidence)

        # Simple check: if evidence lists are very different, there might be conflict
        unique_evidence = set(all_evidence)
        if len(all_evidence) > 0:
            overlap_ratio = len(unique_evidence) / len(all_evidence)
            return overlap_ratio < 0.5  # If less than 50% overlap, consider it conflict

        return False


class DomainSpecificStrategy(BaseAggregationStrategy):
    """Domain-specific aggregation that adapts to domain characteristics"""

    async def aggregate(self, task: Task, results: List[TaskResult]) -> AggregationResult:
        domain = task.domain.lower()

        if domain in ["medical", "health"]:
            return await self._medical_domain_aggregation(task, results)
        elif domain in ["legal", "law"]:
            return await self._legal_domain_aggregation(task, results)
        elif domain in ["financial", "finance", "trading"]:
            return await self._financial_domain_aggregation(task, results)
        elif domain in ["quality", "annotation"]:
            return await self._quality_domain_aggregation(task, results)
        else:
            # Fallback to weighted consensus
            weighted_strategy = WeightedConsensusStrategy(self.config)
            return await weighted_strategy.aggregate(task, results)

    async def _medical_domain_aggregation(self, task: Task, results: List[TaskResult]) -> AggregationResult:
        """Medical domain: Extremely conservative, uses configurable thresholds"""
        confidences = [r.confidence for r in results]

        # Get configurable medical domain requirements
        min_confidence = get_config("domain.aggregation.medical.min_confidence", task.domain, 0.9)
        max_disagreement = get_config("domain.aggregation.medical.max_disagreement", task.domain, 0.1)

        # Medical requires very high confidence
        if max(confidences) < min_confidence:
            return AggregationResult(
                success=False,
                combined_output={"error": f"Insufficient confidence for medical domain (min: {min_confidence})", "max_confidence": max(confidences)},
                final_confidence=0.0,
                uncertainty=1.0,
                strategy_used=AggregationStrategy.DOMAIN_SPECIFIC,
                individual_weights={},
                conflict_detected=True,
                quality_score=0.0,
                processing_time_ms=max(r.processing_time_ms for r in results),
                metadata={"domain": "medical", "rejection_reason": "low_confidence", "min_required": min_confidence},
                combined_evidence=[],
                reasoning_summary=f"Medical domain requires confidence > {min_confidence}",
                confidence_breakdown={r.primary_expert_id: r.confidence for r in results},
                consensus_level=0.0,
                diversity_score=0.0,
                reliability_score=0.0
            )

        # Check for any contradictions using configurable threshold
        confidence_range = max(confidences) - min(confidences)
        if confidence_range > max_disagreement:
            return AggregationResult(
                success=False,
                combined_output={"error": "Medical experts disagree", "confidence_range": confidence_range, "max_allowed": max_disagreement},
                final_confidence=0.0,
                uncertainty=1.0,
                strategy_used=AggregationStrategy.DOMAIN_SPECIFIC,
                individual_weights={},
                conflict_detected=True,
                quality_score=0.0,
                processing_time_ms=max(r.processing_time_ms for r in results),
                metadata={"domain": "medical", "rejection_reason": "expert_disagreement", "disagreement_threshold": max_disagreement},
                combined_evidence=[],
                reasoning_summary=f"Medical experts must agree within {max_disagreement} confidence",
                confidence_breakdown={r.primary_expert_id: r.confidence for r in results},
                consensus_level=0.0,
                diversity_score=confidence_range,
                reliability_score=0.0
            )

        # Use most conservative result
        conservative_result = min(results, key=lambda r: r.confidence)
        return AggregationResult(
            success=True,
            combined_output=conservative_result.output,
            final_confidence=conservative_result.confidence,
            uncertainty=0.1,  # Always some uncertainty in medical
            strategy_used=AggregationStrategy.DOMAIN_SPECIFIC,
            individual_weights={r.primary_expert_id: 1.0/len(results) for r in results},
            conflict_detected=False,
            quality_score=conservative_result.confidence,
            processing_time_ms=max(r.processing_time_ms for r in results),
            metadata={"domain": "medical", "approach": "most_conservative"},
            combined_evidence=self._combine_evidence(results),
            reasoning_summary=f"Medical: Selected most conservative result from {conservative_result.primary_expert_id}",
            confidence_breakdown={r.primary_expert_id: r.confidence for r in results},
            consensus_level=1 - (max(confidences) - min(confidences)),
            diversity_score=max(confidences) - min(confidences),
            reliability_score=conservative_result.confidence
        )

    async def _quality_domain_aggregation(self, task: Task, results: List[TaskResult]) -> AggregationResult:
        """Quality domain: Focus on accuracy and consistency metrics"""

        # Extract quality-specific metrics if available
        quality_scores = []
        for result in results:
            if "quality_score" in result.output:
                quality_scores.append(result.output["quality_score"])
            else:
                quality_scores.append(result.confidence)

        # Weight by quality metrics
        weights = []
        for i, result in enumerate(results):
            weight = quality_scores[i] * 0.6 + result.confidence * 0.4
            weights.append(weight)

        # Normalize weights
        total_weight = sum(weights)
        if total_weight > 0:
            weights = [w / total_weight for w in weights]
        else:
            weights = [1.0 / len(results)] * len(results)

        # Weighted combination focusing on quality
        best_idx = np.argmax([w * q for w, q in zip(weights, quality_scores)])
        primary_result = results[best_idx]

        weighted_confidence = sum(w * r.confidence for w, r in zip(weights, results))
        weighted_quality = sum(w * q for w, q in zip(weights, quality_scores))

        # Combine quality insights
        combined_output = primary_result.output.copy()
        combined_output["quality_aggregation"] = {
            "weighted_quality_score": weighted_quality,
            "individual_quality_scores": {
                r.primary_expert_id: q for r, q in zip(results, quality_scores)
            },
            "quality_consensus": 1 - np.std(quality_scores),
            "selected_expert": primary_result.primary_expert_id
        }

        return AggregationResult(
            success=True,
            combined_output=combined_output,
            final_confidence=weighted_confidence,
            uncertainty=np.std(quality_scores),
            strategy_used=AggregationStrategy.DOMAIN_SPECIFIC,
            individual_weights={r.primary_expert_id: w for r, w in zip(results, weights)},
            conflict_detected=np.std(quality_scores) > 0.2,
            quality_score=weighted_quality,
            processing_time_ms=max(r.processing_time_ms for r in results),
            metadata={"domain": "quality", "weighted_quality_score": weighted_quality},
            combined_evidence=self._combine_evidence(results),
            reasoning_summary=f"Quality-focused aggregation with weighted score {weighted_quality:.3f}",
            confidence_breakdown={r.primary_expert_id: r.confidence for r in results},
            consensus_level=1 - np.std(quality_scores),
            diversity_score=np.std(quality_scores),
            reliability_score=weighted_quality
        )

    # Additional domain methods would go here (legal, financial, etc.)

    def _create_empty_result(self, task: Task) -> AggregationResult:
        """Create empty result"""
        return AggregationResult(
            success=False,
            combined_output={"error": "No results to aggregate"},
            final_confidence=0.0,
            uncertainty=1.0,
            strategy_used=AggregationStrategy.DOMAIN_SPECIFIC,
            individual_weights={},
            conflict_detected=False,
            quality_score=0.0,
            processing_time_ms=0,
            metadata={"error": "empty_input"},
            combined_evidence=[],
            reasoning_summary="No results provided for aggregation",
            confidence_breakdown={},
            consensus_level=0.0,
            diversity_score=0.0,
            reliability_score=0.0
        )

    def _create_single_result(self, task: Task, result: TaskResult) -> AggregationResult:
        """Create aggregation result for single input"""
        return AggregationResult(
            success=result.success,
            combined_output=result.output,
            final_confidence=result.confidence,
            uncertainty=result.uncertainty or (1 - result.confidence),
            strategy_used=AggregationStrategy.DOMAIN_SPECIFIC,
            individual_weights={result.primary_expert_id: 1.0},
            conflict_detected=False,
            quality_score=result.confidence,
            processing_time_ms=result.processing_time_ms,
            metadata={"single_result": True, "expert": result.primary_expert_id},
            combined_evidence=result.evidence,
            reasoning_summary=f"Single result from {result.primary_expert_id}",
            confidence_breakdown={result.primary_expert_id: result.confidence},
            consensus_level=1.0,
            diversity_score=0.0,
            reliability_score=result.confidence
        )

    def _create_error_result(self, error: str) -> AggregationResult:
        """Create error result"""
        return AggregationResult(
            success=False,
            combined_output={"error": error},
            final_confidence=0.0,
            uncertainty=1.0,
            strategy_used=AggregationStrategy.DOMAIN_SPECIFIC,
            individual_weights={},
            conflict_detected=False,
            quality_score=0.0,
            processing_time_ms=0,
            metadata={"error": error},
            combined_evidence=[],
            reasoning_summary=f"Aggregation failed: {error}",
            confidence_breakdown={},
            consensus_level=0.0,
            diversity_score=0.0,
            reliability_score=0.0
        )


# Strategy factory
AGGREGATION_STRATEGIES = {
    AggregationStrategy.WEIGHTED_CONSENSUS: WeightedConsensusStrategy,
    AggregationStrategy.CONSERVATIVE_CONSENSUS: ConservativeConsensusStrategy,
    AggregationStrategy.CREATIVE_COMBINATION: CreativeCombinationStrategy,
    AggregationStrategy.EVIDENCE_BASED: EvidenceBasedStrategy,
    AggregationStrategy.DOMAIN_SPECIFIC: DomainSpecificStrategy,
}


def create_aggregation_strategy(strategy: AggregationStrategy, config: Dict[str, Any]) -> BaseAggregationStrategy:
    """Factory function to create aggregation strategy"""
    strategy_class = AGGREGATION_STRATEGIES.get(strategy, WeightedConsensusStrategy)
    return strategy_class(config)