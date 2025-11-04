"""
MoE Evaluation System - DID IT WORK Implementation
==================================================

Consolidated evaluation system that learns from task outcomes and
continuously improves system performance.
"""

import asyncio
import logging
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
from dataclasses import dataclass

from ..core.task import Task, TaskResult
from ..aggregation.strategies import AggregationResult
from ..core.evaluation_config import get_domain_weights, get_all_dimensions, get_critical_dimensions
from ..core.dimension_measurement import DimensionMeasurer, DimensionMeasurementContext
from ..core.flexible_config import get_config
from ..core.domain_profiles import get_domain_profile

logger = logging.getLogger(__name__)


@dataclass
class EvaluationResult:
    """Result of task evaluation"""
    quality_score: float
    confidence_calibration: float
    business_impact: float
    requires_human_review: bool
    evaluation_confidence: float
    improvement_suggestions: List[str]
    risk_factors: List[str]
    metadata: Dict[str, Any]


class MoEEvaluator:
    """
    Sophisticated evaluator implementing DID IT WORK framework.

    Continuously evaluates task outcomes and provides insights
    for system improvement.
    """

    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.evaluation_history: List[Dict[str, Any]] = []
        self.dimension_measurer = DimensionMeasurer()

    async def evaluate_result(self, task: Task, expert_results: List[TaskResult],
                            aggregation_result: AggregationResult) -> Dict[str, Any]:
        """
        Main evaluation method - assesses task outcome quality
        """

        # Calculate quality metrics
        quality_score = self._calculate_quality_score(task, aggregation_result)
        confidence_calibration = self._assess_confidence_calibration(expert_results, aggregation_result)
        business_impact = self._assess_business_impact(task, aggregation_result)

        # Determine if human review is needed
        requires_review = self._requires_human_review(task, aggregation_result, quality_score)

        # Generate improvement suggestions
        suggestions = self._generate_improvement_suggestions(task, expert_results, aggregation_result)

        # Identify risk factors
        risk_factors = self._identify_risk_factors(task, expert_results, aggregation_result)

        # Calculate evaluation confidence
        eval_confidence = self._calculate_evaluation_confidence(task, aggregation_result)

        # NEW: Check for critical dimension failures
        critical_failures = self._check_critical_dimensions(task, aggregation_result)

        evaluation = {
            "quality_score": quality_score,
            "confidence_calibration": confidence_calibration,
            "business_impact": business_impact,
            "requires_human_review": requires_review,
            "evaluation_confidence": eval_confidence,
            "improvement_suggestions": suggestions,
            "risk_factors": risk_factors,
            "critical_dimension_failures": critical_failures,  # NEW
            "domain_success_score": self._calculate_domain_success_score(task, aggregation_result),  # NEW
            "metadata": {
                "evaluation_timestamp": datetime.now().isoformat(),
                "experts_evaluated": len(expert_results),
                "aggregation_strategy": getattr(aggregation_result.strategy_used, 'value', str(aggregation_result.strategy_used)),
                "consensus_level": aggregation_result.consensus_level,
                "domain": task.domain,
                "domain_weights": get_domain_weights(task.domain)
            }
        }

        # Store evaluation in history
        self.evaluation_history.append({
            "task_id": task.task_id,
            "domain": task.domain,
            "evaluation": evaluation,
            "timestamp": datetime.now()
        })

        return evaluation

    def _calculate_quality_score(self, task: Task, aggregation: AggregationResult) -> float:
        """Calculate overall quality score using dimension-aware evaluation"""

        # Get domain-specific dimension weights
        domain_weights = get_domain_weights(task.domain)

        # Calculate dimension-weighted quality if dimension data available
        if "dimension_aggregation" in aggregation.combined_output:
            dimension_data = aggregation.combined_output["dimension_aggregation"]
            if "dimension_performance" in dimension_data:
                # Use dimension-based quality calculation
                dimension_scores = dimension_data["dimension_performance"]
                expert_weights = aggregation.individual_weights

                weighted_dimension_score = 0.0
                total_weight = 0.0

                for expert_id, expert_weight in expert_weights.items():
                    if expert_id in dimension_scores:
                        expert_dimension_score = dimension_scores[expert_id]
                        weighted_dimension_score += expert_dimension_score * expert_weight
                        total_weight += expert_weight

                if total_weight > 0:
                    domain_quality = weighted_dimension_score / total_weight
                else:
                    domain_quality = 0.5

                # Combine with aggregation quality factors
                aggregation_factors = [
                    aggregation.final_confidence,
                    aggregation.consensus_level,
                    1.0 if aggregation.success else 0.0
                ]
                aggregation_quality = sum(aggregation_factors) / len(aggregation_factors)

                # Weight domain quality higher
                return domain_quality * 0.7 + aggregation_quality * 0.3

        # Fallback to original calculation if no dimension data
        factors = []

        # Base confidence factor
        factors.append(aggregation.final_confidence)

        # Consensus factor
        factors.append(aggregation.consensus_level)

        # Success factor
        factors.append(1.0 if aggregation.success else 0.0)

        # Evidence factor
        evidence_score = min(1.0, len(aggregation.combined_evidence) / 5.0)
        factors.append(evidence_score)

        # Conflict penalty
        if aggregation.conflict_detected:
            factors.append(0.5)  # Penalty for conflicts
        else:
            factors.append(1.0)

        return sum(factors) / len(factors)

    def _assess_confidence_calibration(self, expert_results: List[TaskResult],
                                     aggregation: AggregationResult) -> float:
        """Assess how well-calibrated the confidence scores are"""

        if not expert_results:
            return 0.5

        # Simple calibration assessment
        # In production, would compare predicted confidence with actual outcomes
        individual_confidences = [r.confidence for r in expert_results if r.success]

        if not individual_confidences:
            return 0.0

        avg_individual = sum(individual_confidences) / len(individual_confidences)
        final_confidence = aggregation.final_confidence

        # Good calibration means individual and aggregated confidences align
        calibration_error = abs(avg_individual - final_confidence)
        calibration_score = max(0.0, 1.0 - calibration_error * 2)

        return calibration_score

    def _assess_business_impact(self, task: Task, aggregation: AggregationResult) -> float:
        """Assess business impact using configurable domain multipliers"""

        # Base impact from task context
        base_impact = task.context.business_criticality

        # Adjust based on result quality
        quality_multiplier = 1.0 if aggregation.success else 0.1
        confidence_multiplier = aggregation.final_confidence

        # Domain-specific impact using configurable multipliers
        domain_multiplier = get_config(f"domain.impact.{task.domain}", task.domain, 0.5)

        impact = base_impact * quality_multiplier * confidence_multiplier * domain_multiplier

        return max(0.0, min(1.0, impact))

    def _requires_human_review(self, task: Task, aggregation: AggregationResult,
                             quality_score: float) -> bool:
        """Determine if human review is required using configurable thresholds"""

        # Get configurable thresholds
        min_quality = get_config("evaluator.review.min_quality_score", task.domain, 0.8)
        min_confidence = get_config("evaluator.review.min_confidence", task.domain, 0.8)
        max_uncertainty = get_config("evaluator.review.max_uncertainty", task.domain, 0.5)

        # Check quality gates
        if quality_score < min_quality:
            return True

        # Check confidence threshold
        if aggregation.final_confidence < min_confidence:
            return True

        # High uncertainty requires review
        if aggregation.uncertainty > max_uncertainty:
            return True

        # Conflicts require review
        if aggregation.conflict_detected:
            return True

        # Domain-specific requirements using domain profiles
        domain_profile = get_domain_profile(task.domain)
        if domain_profile:
            if domain_profile.always_require_human_review:
                return True
            if aggregation.final_confidence < domain_profile.human_review_confidence_threshold:
                return True
        else:
            # Fallback to domain-specific confidence requirements
            domain_min_confidence = get_config(f"domain.review.{task.domain}.min_confidence", task.domain, None)
            if domain_min_confidence and aggregation.final_confidence < domain_min_confidence:
                return True

        # Task-specific requirements
        if task.context.require_human_review:
            return True

        return False

    def _generate_improvement_suggestions(self, task: Task, expert_results: List[TaskResult],
                                        aggregation: AggregationResult) -> List[str]:
        """Generate suggestions using configurable thresholds"""

        suggestions = []

        # Get configurable suggestion thresholds
        low_confidence_threshold = get_config("evaluator.suggestion.low_confidence_threshold", task.domain, 0.7)
        slow_processing_threshold = get_config("evaluator.suggestion.slow_processing_threshold", task.domain, 5000)
        low_consensus_threshold = get_config("evaluator.suggestion.low_consensus_threshold", task.domain, 0.8)
        min_evidence_count = get_config("evaluator.suggestion.min_evidence_count", task.domain, 3)

        # Low confidence suggestions
        if aggregation.final_confidence < low_confidence_threshold:
            suggestions.append(f"Consider adding more expert agents for this domain (confidence < {low_confidence_threshold})")

        # Conflict resolution suggestions
        if aggregation.conflict_detected:
            suggestions.append("Implement conflict resolution mechanisms for disagreeing experts")

        # Performance suggestions
        if aggregation.processing_time_ms > slow_processing_threshold:
            suggestions.append(f"Optimize expert execution for better response times (> {slow_processing_threshold}ms)")

        # Domain-specific suggestions using configurable thresholds
        if aggregation.consensus_level < low_consensus_threshold:
            suggestions.append(f"Improve consensus mechanisms for {task.domain} tasks (consensus < {low_consensus_threshold})")

        # Evidence-based suggestions
        if len(aggregation.combined_evidence) < min_evidence_count:
            suggestions.append(f"Encourage experts to provide more supporting evidence (< {min_evidence_count} provided)")

        return suggestions

    def _identify_risk_factors(self, task: Task, expert_results: List[TaskResult],
                             aggregation: AggregationResult) -> List[str]:
        """Identify risk factors using configurable thresholds"""

        risks = []

        # Get configurable risk thresholds
        low_confidence_threshold = get_config("evaluator.risk.low_confidence_threshold", task.domain, 0.6)
        high_uncertainty_threshold = get_config("evaluator.risk.high_uncertainty_threshold", task.domain, 0.6)
        critical_time_ms = get_config("evaluator.risk.critical_time_ms", task.domain, 2000)

        # Low confidence risks
        if aggregation.final_confidence < low_confidence_threshold:
            risks.append(f"Low confidence in result accuracy (< {low_confidence_threshold})")

        # High uncertainty risks
        if aggregation.uncertainty > high_uncertainty_threshold:
            risks.append(f"High uncertainty in result reliability (> {high_uncertainty_threshold})")

        # Expert disagreement risks
        if aggregation.conflict_detected:
            risks.append("Significant disagreement between experts")

        # Single point of failure risks
        if len(expert_results) == 1:
            risks.append("Single expert dependency - no validation")

        # Domain-specific risks using domain profiles
        domain_profile = get_domain_profile(task.domain)
        if domain_profile and aggregation.final_confidence < domain_profile.min_confidence_threshold:
            risks.append(f"Below-threshold confidence for {task.domain} domain (< {domain_profile.min_confidence_threshold})")
        elif not domain_profile:
            # Fallback to domain-specific configurations
            domain_min_confidence = get_config(f"domain.review.{task.domain}.min_confidence", task.domain, None)
            if domain_min_confidence and aggregation.final_confidence < domain_min_confidence:
                risks.append(f"Below-threshold confidence for {task.domain} domain (< {domain_min_confidence})")

        # Time pressure risks using configurable threshold
        if task.is_time_critical() and aggregation.processing_time_ms > critical_time_ms:
            risks.append(f"Processing time exceeded time-critical requirements (> {critical_time_ms}ms)")

        return risks

    def _calculate_evaluation_confidence(self, task: Task, aggregation: AggregationResult) -> float:
        """Calculate confidence in the evaluation using configurable factors"""

        factors = []

        # Get configurable confidence factors
        optimal_expert_count = get_config("evaluator.confidence.optimal_expert_count", task.domain, 3.0)
        optimal_evidence_count = get_config("evaluator.confidence.optimal_evidence_count", task.domain, 5.0)

        # More experts = higher evaluation confidence
        expert_factor = min(1.0, len(aggregation.individual_weights) / optimal_expert_count)
        factors.append(expert_factor)

        # Evidence factor
        evidence_factor = min(1.0, len(aggregation.combined_evidence) / optimal_evidence_count)
        factors.append(evidence_factor)

        # Consensus factor
        factors.append(aggregation.consensus_level)

        # Domain familiarity factor using configurable domain confidence
        domain_confidence = get_config(f"domain.confidence.{task.domain}", task.domain, 0.7)
        factors.append(domain_confidence)

        return sum(factors) / len(factors)

    async def get_system_insights(self, days: int = 30) -> Dict[str, Any]:
        """Get system-wide insights and recommendations"""

        recent_evaluations = [
            eval_record for eval_record in self.evaluation_history
            if (datetime.now() - eval_record["timestamp"]).days <= days
        ]

        if not recent_evaluations:
            return {"error": "No recent evaluations available"}

        # Calculate summary metrics
        quality_scores = [e["evaluation"]["quality_score"] for e in recent_evaluations]
        confidence_scores = [e["evaluation"]["confidence_calibration"] for e in recent_evaluations]
        business_impacts = [e["evaluation"]["business_impact"] for e in recent_evaluations]

        # Domain-specific performance
        domain_performance = {}
        for eval_record in recent_evaluations:
            domain = eval_record["domain"]
            quality = eval_record["evaluation"]["quality_score"]

            if domain not in domain_performance:
                domain_performance[domain] = []
            domain_performance[domain].append(quality)

        domain_averages = {
            domain: sum(scores) / len(scores)
            for domain, scores in domain_performance.items()
        }

        # Common improvement areas
        all_suggestions = []
        for eval_record in recent_evaluations:
            all_suggestions.extend(eval_record["evaluation"]["improvement_suggestions"])

        suggestion_frequency = {}
        for suggestion in all_suggestions:
            suggestion_frequency[suggestion] = suggestion_frequency.get(suggestion, 0) + 1

        top_suggestions = sorted(
            suggestion_frequency.items(),
            key=lambda x: x[1],
            reverse=True
        )[:5]

        return {
            "summary": {
                "total_evaluations": len(recent_evaluations),
                "avg_quality_score": sum(quality_scores) / len(quality_scores),
                "avg_confidence_calibration": sum(confidence_scores) / len(confidence_scores),
                "avg_business_impact": sum(business_impacts) / len(business_impacts)
            },
            "domain_performance": domain_averages,
            "top_improvement_areas": [suggestion for suggestion, count in top_suggestions],
            "trends": {
                "quality_improving": self._is_trend_improving(quality_scores),
                "confidence_improving": self._is_trend_improving(confidence_scores)
            }
        }

    def _is_trend_improving(self, scores: List[float]) -> bool:
        """Simple trend analysis"""
        if len(scores) < 10:
            return False

        recent_avg = sum(scores[-5:]) / 5
        older_avg = sum(scores[-10:-5]) / 5

        return recent_avg > older_avg

    async def optimize_system_parameters(self) -> Dict[str, Any]:
        """Suggest system optimizations based on evaluation history"""

        optimizations = []

        recent_evaluations = self.evaluation_history[-50:] if len(self.evaluation_history) > 50 else self.evaluation_history

        if not recent_evaluations:
            return {"optimizations": [], "reason": "Insufficient evaluation history"}

        # Analyze confidence calibration
        calibration_scores = [e["evaluation"]["confidence_calibration"] for e in recent_evaluations]
        avg_calibration = sum(calibration_scores) / len(calibration_scores)

        if avg_calibration < 0.7:
            optimizations.append({
                "type": "confidence_calibration",
                "recommendation": "Adjust expert confidence thresholds",
                "priority": "high",
                "expected_improvement": 0.15
            })

        # Analyze quality scores by domain
        domain_quality = {}
        for eval_record in recent_evaluations:
            domain = eval_record["domain"]
            quality = eval_record["evaluation"]["quality_score"]

            if domain not in domain_quality:
                domain_quality[domain] = []
            domain_quality[domain].append(quality)

        for domain, scores in domain_quality.items():
            avg_score = sum(scores) / len(scores)
            if avg_score < 0.75:
                optimizations.append({
                    "type": "domain_performance",
                    "domain": domain,
                    "recommendation": f"Add more expert agents for {domain} domain",
                    "priority": "medium",
                    "expected_improvement": 0.1
                })

        return {
            "optimizations": optimizations,
            "total_suggestions": len(optimizations)
        }

    def _check_critical_dimensions(self, task: Task, aggregation: AggregationResult) -> List[str]:
        """Check for critical dimension failures that require immediate attention"""
        failures = []

        # If aggregation has dimension data, check critical thresholds
        if "dimension_aggregation" in aggregation.combined_output:
            dimension_data = aggregation.combined_output["dimension_aggregation"]
            if "dimension_performance" in dimension_data:
                dimension_scores = dimension_data["dimension_performance"]
                expert_weights = aggregation.individual_weights

                # Calculate weighted dimension scores
                from ..core.evaluation_config import get_dimension_config
                critical_dims = get_critical_dimensions()

                for dim_name in critical_dims:
                    dim_config = get_dimension_config(dim_name)
                    if dim_config and dim_config.critical_threshold is not None:
                        # Calculate weighted average for this dimension
                        weighted_score = 0.0
                        total_weight = 0.0

                        # This is simplified - in full implementation would get actual dimension scores per expert
                        for expert_id, expert_weight in expert_weights.items():
                            if expert_id in dimension_scores:
                                expert_score = dimension_scores[expert_id]
                                weighted_score += expert_score * expert_weight
                                total_weight += expert_weight

                        if total_weight > 0:
                            avg_dimension_score = weighted_score / total_weight
                            if avg_dimension_score < dim_config.critical_threshold:
                                failures.append(f"{dim_name}: {avg_dimension_score:.3f} < {dim_config.critical_threshold}")

        return failures

    def _calculate_domain_success_score(self, task: Task, aggregation: AggregationResult) -> float:
        """Calculate domain-specific success score based on dimension weights"""
        domain_weights = get_domain_weights(task.domain)

        # If we have dimension data, use it
        if "dimension_aggregation" in aggregation.combined_output:
            dimension_data = aggregation.combined_output["dimension_aggregation"]
            if "dimension_performance" in dimension_data:
                dimension_scores = dimension_data["dimension_performance"]
                expert_weights = aggregation.individual_weights

                # Calculate weighted dimension scores
                domain_score = 0.0
                total_contribution = 0.0

                for dimension, domain_weight in domain_weights.items():
                    dimension_value = 0.0
                    expert_contribution = 0.0

                    # This is simplified - would need actual per-dimension scores per expert
                    for expert_id, expert_weight in expert_weights.items():
                        if expert_id in dimension_scores:
                            expert_score = dimension_scores[expert_id]  # Simplified
                            dimension_value += expert_score * expert_weight
                            expert_contribution += expert_weight

                    if expert_contribution > 0:
                        avg_dimension_value = dimension_value / expert_contribution
                        domain_score += avg_dimension_value * domain_weight
                        total_contribution += domain_weight

                return domain_score / total_contribution if total_contribution > 0 else 0.5

        # Fallback: use basic success metrics
        basic_factors = [
            1.0 if aggregation.success else 0.0,
            aggregation.final_confidence,
            aggregation.consensus_level
        ]
        return sum(basic_factors) / len(basic_factors)