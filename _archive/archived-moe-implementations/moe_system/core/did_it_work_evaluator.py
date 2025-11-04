"""
DID IT WORK Evaluator - Learning and Feedback Loops
===================================================

Implements the DID IT WORK framework from MoEVision.pdf:
- Continuous learning from task outcomes
- Golden dataset validation
- Simulation-based evaluation
- Performance feedback loops
- Domain-specific success metrics
- Simple API for development teams
"""

from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from enum import Enum
import statistics
import math
from datetime import datetime, timedelta

from .task import Task

class EvaluationStrategy(Enum):
    """Evaluation strategies for measuring success"""
    GOLDEN_DATASET = "golden_dataset"       # Compare against known good results
    SIMULATION = "simulation"               # Run in simulation environment
    A_B_TESTING = "a_b_testing"            # Compare against baseline
    BUSINESS_METRICS = "business_metrics"   # Measure business impact
    USER_FEEDBACK = "user_feedback"         # Collect user satisfaction
    COMPREHENSIVE = "comprehensive"         # Use multiple evaluation methods

@dataclass
class EvaluationResult:
    """Result of evaluating task success"""
    success: bool
    confidence: float
    quality_score: float
    strategy: EvaluationStrategy
    business_impact: float  # 0.0 to 1.0
    user_satisfaction: float  # 0.0 to 1.0
    requires_human_review: bool
    improvement_suggestions: List[str]
    learning_insights: Dict[str, Any]
    metadata: Dict[str, Any]

@dataclass
class LearningUpdate:
    """Learning update from task evaluation"""
    expert_performance_updates: Dict[str, float]
    routing_adjustments: Dict[str, Any]
    aggregation_improvements: Dict[str, Any]
    domain_insights: Dict[str, Any]
    threshold_adjustments: Dict[str, float]

class DIDITWORKEvaluator:
    """
    DID IT WORK Evaluator - Continuous learning and improvement

    Evaluates task success and drives system learning using multiple
    evaluation strategies and domain-specific success metrics.

    Example Usage:
    -------------
    evaluator = DIDITWORKEvaluator(config)
    result = await evaluator.evaluate(task, expert_results, aggregated_result)
    """

    def __init__(self, config):
        self.config = config
        self.evaluation_history: List[Dict[str, Any]] = []
        self.learning_updates: List[LearningUpdate] = []

        # Golden datasets for validation
        self.golden_datasets: Dict[str, List[Dict[str, Any]]] = {}

        # Performance baselines by domain
        self.domain_baselines: Dict[str, Dict[str, float]] = {
            "medical": {
                "min_confidence": 0.95,
                "min_quality": 0.9,
                "max_error_rate": 0.05,
                "target_accuracy": 0.98
            },
            "legal": {
                "min_confidence": 0.9,
                "min_quality": 0.85,
                "max_error_rate": 0.1,
                "target_accuracy": 0.95
            },
            "entertainment": {
                "min_confidence": 0.75,
                "min_quality": 0.7,
                "max_error_rate": 0.2,
                "target_accuracy": 0.85
            },
            "financial": {
                "min_confidence": 0.85,
                "min_quality": 0.8,
                "max_error_rate": 0.1,
                "target_accuracy": 0.9
            },
            "general": {
                "min_confidence": 0.8,
                "min_quality": 0.75,
                "max_error_rate": 0.15,
                "target_accuracy": 0.9
            }
        }

        # Business success metrics by domain
        self.business_metrics = {
            "medical": ["patient_safety", "diagnosis_accuracy", "treatment_efficacy"],
            "legal": ["compliance_rate", "risk_reduction", "case_success_rate"],
            "entertainment": ["user_engagement", "content_quality", "platform_retention"],
            "financial": ["profit_generation", "risk_management", "execution_speed"],
            "general": ["task_completion", "user_satisfaction", "efficiency"]
        }

    async def evaluate(self,
                      task: Task,
                      expert_results: List[Dict[str, Any]],
                      aggregated_result) -> EvaluationResult:
        """
        Main evaluation method - DID IT WORK framework implementation

        Args:
            task: Original task
            expert_results: Individual expert results
            aggregated_result: Combined result from aggregation

        Returns:
            EvaluationResult with success metrics and learning insights
        """
        # Get domain-specific evaluation configuration
        domain_baseline = self.domain_baselines.get(task.domain, self.domain_baselines["general"])

        # Select evaluation strategy
        strategy = self._select_evaluation_strategy(task, aggregated_result)

        # Evaluate based on strategy
        if strategy == EvaluationStrategy.GOLDEN_DATASET:
            result = await self._evaluate_golden_dataset(task, aggregated_result, domain_baseline)
        elif strategy == EvaluationStrategy.SIMULATION:
            result = await self._evaluate_simulation(task, aggregated_result, domain_baseline)
        elif strategy == EvaluationStrategy.A_B_TESTING:
            result = await self._evaluate_a_b_testing(task, aggregated_result, domain_baseline)
        elif strategy == EvaluationStrategy.BUSINESS_METRICS:
            result = await self._evaluate_business_metrics(task, aggregated_result, domain_baseline)
        elif strategy == EvaluationStrategy.USER_FEEDBACK:
            result = await self._evaluate_user_feedback(task, aggregated_result, domain_baseline)
        else:  # COMPREHENSIVE
            result = await self._evaluate_comprehensive(task, aggregated_result, domain_baseline)

        result.strategy = strategy

        # Generate learning insights
        learning_insights = self._generate_learning_insights(task, expert_results, aggregated_result, result)
        result.learning_insights = learning_insights

        # Generate improvement suggestions
        result.improvement_suggestions = self._generate_improvement_suggestions(task, result, domain_baseline)

        # Record evaluation for learning
        self._record_evaluation(task, result, expert_results, aggregated_result)

        # Generate learning updates if enabled
        if self.config.learning_enabled:
            learning_update = self._generate_learning_update(task, result, expert_results)
            self.learning_updates.append(learning_update)

        return result

    def _select_evaluation_strategy(self, task: Task, aggregated_result) -> EvaluationStrategy:
        """Select optimal evaluation strategy"""
        domain = task.domain

        # High-stakes domains use comprehensive evaluation
        if domain in ["medical", "legal"] and aggregated_result.confidence > 0.8:
            return EvaluationStrategy.COMPREHENSIVE

        # Check if golden dataset available
        if domain in self.golden_datasets and len(self.golden_datasets[domain]) > 0:
            return EvaluationStrategy.GOLDEN_DATASET

        # Financial domain often uses business metrics
        if domain == "financial":
            return EvaluationStrategy.BUSINESS_METRICS

        # Default to simulation
        return EvaluationStrategy.SIMULATION

    async def _evaluate_golden_dataset(self, task: Task, result, baseline: Dict[str, float]) -> EvaluationResult:
        """Evaluate against golden dataset"""
        domain = task.domain
        if domain not in self.golden_datasets:
            # Fallback to simulation if no golden dataset
            return await self._evaluate_simulation(task, result, baseline)

        golden_samples = self.golden_datasets[domain]

        # Find matching golden sample
        matching_sample = self._find_matching_golden_sample(task, golden_samples)

        if not matching_sample:
            return EvaluationResult(
                success=False,
                confidence=0.0,
                quality_score=0.0,
                strategy=EvaluationStrategy.GOLDEN_DATASET,
                business_impact=0.0,
                user_satisfaction=0.0,
                requires_human_review=True,
                improvement_suggestions=["No matching golden dataset sample found"],
                learning_insights={},
                metadata={"golden_dataset_miss": True}
            )

        # Compare result with golden standard
        similarity_score = self._calculate_similarity(result.output, matching_sample["expected_output"])
        quality_match = self._calculate_quality_match(result.quality_score, matching_sample["expected_quality"])

        success = (
            similarity_score >= baseline["target_accuracy"] and
            result.confidence >= baseline["min_confidence"] and
            quality_match >= baseline["min_quality"]
        )

        confidence = min(result.confidence, similarity_score)
        quality_score = (similarity_score + quality_match) / 2

        return EvaluationResult(
            success=success,
            confidence=confidence,
            quality_score=quality_score,
            strategy=EvaluationStrategy.GOLDEN_DATASET,
            business_impact=similarity_score,
            user_satisfaction=quality_match,
            requires_human_review=not success or confidence < baseline["min_confidence"],
            improvement_suggestions=[],
            learning_insights={
                "golden_match_score": similarity_score,
                "quality_match_score": quality_match,
                "golden_sample_id": matching_sample.get("id", "unknown")
            },
            metadata={
                "golden_dataset_used": True,
                "similarity_threshold": baseline["target_accuracy"]
            }
        )

    async def _evaluate_simulation(self, task: Task, result, baseline: Dict[str, float]) -> EvaluationResult:
        """Evaluate using simulation environment"""
        # Simulate task execution and measure performance
        simulation_score = self._run_simulation(task, result)

        success = (
            simulation_score >= baseline["target_accuracy"] and
            result.confidence >= baseline["min_confidence"] and
            result.quality_score >= baseline["min_quality"]
        )

        # Estimate business impact based on simulation
        business_impact = simulation_score * 0.8  # Conservative estimate

        # User satisfaction based on quality and confidence
        user_satisfaction = (result.confidence + result.quality_score) / 2

        return EvaluationResult(
            success=success,
            confidence=result.confidence,
            quality_score=result.quality_score,
            strategy=EvaluationStrategy.SIMULATION,
            business_impact=business_impact,
            user_satisfaction=user_satisfaction,
            requires_human_review=not success,
            improvement_suggestions=[],
            learning_insights={
                "simulation_score": simulation_score,
                "simulation_environment": f"{task.domain}_simulator"
            },
            metadata={
                "simulation_used": True,
                "baseline_comparison": {
                    "meets_confidence": result.confidence >= baseline["min_confidence"],
                    "meets_quality": result.quality_score >= baseline["min_quality"],
                    "meets_accuracy": simulation_score >= baseline["target_accuracy"]
                }
            }
        )

    async def _evaluate_a_b_testing(self, task: Task, result, baseline: Dict[str, float]) -> EvaluationResult:
        """Evaluate using A/B testing comparison"""
        # Compare against baseline system performance
        baseline_result = self._get_baseline_result(task)

        if not baseline_result:
            # No baseline available, fallback to simulation
            return await self._evaluate_simulation(task, result, baseline)

        # Calculate improvement over baseline
        confidence_improvement = result.confidence - baseline_result.get("confidence", 0.5)
        quality_improvement = result.quality_score - baseline_result.get("quality_score", 0.5)

        improvement_score = (confidence_improvement + quality_improvement) / 2
        success = improvement_score > 0.1  # Require 10% improvement

        return EvaluationResult(
            success=success,
            confidence=result.confidence,
            quality_score=result.quality_score,
            strategy=EvaluationStrategy.A_B_TESTING,
            business_impact=max(0.0, improvement_score),
            user_satisfaction=(result.confidence + result.quality_score) / 2,
            requires_human_review=not success,
            improvement_suggestions=[],
            learning_insights={
                "baseline_comparison": {
                    "confidence_improvement": confidence_improvement,
                    "quality_improvement": quality_improvement,
                    "overall_improvement": improvement_score
                }
            },
            metadata={
                "a_b_testing_used": True,
                "baseline_available": True
            }
        )

    async def _evaluate_business_metrics(self, task: Task, result, baseline: Dict[str, float]) -> EvaluationResult:
        """Evaluate using business impact metrics"""
        domain = task.domain
        relevant_metrics = self.business_metrics.get(domain, self.business_metrics["general"])

        # Calculate business impact based on domain-specific metrics
        business_impact = self._calculate_business_impact(task, result, relevant_metrics)

        success = (
            business_impact >= 0.7 and
            result.confidence >= baseline["min_confidence"]
        )

        # User satisfaction based on business impact
        user_satisfaction = min(1.0, business_impact * 1.2)

        return EvaluationResult(
            success=success,
            confidence=result.confidence,
            quality_score=result.quality_score,
            strategy=EvaluationStrategy.BUSINESS_METRICS,
            business_impact=business_impact,
            user_satisfaction=user_satisfaction,
            requires_human_review=business_impact < 0.5,
            improvement_suggestions=[],
            learning_insights={
                "business_metrics_evaluated": relevant_metrics,
                "domain_specific_impact": business_impact
            },
            metadata={
                "business_metrics_used": True,
                "metrics_count": len(relevant_metrics)
            }
        )

    async def _evaluate_user_feedback(self, task: Task, result, baseline: Dict[str, float]) -> EvaluationResult:
        """Evaluate using user feedback (simulated for now)"""
        # In production, this would collect actual user feedback
        # For now, simulate based on result quality

        simulated_satisfaction = min(1.0, result.quality_score * 1.1)
        simulated_feedback_score = (result.confidence + result.quality_score + simulated_satisfaction) / 3

        success = simulated_feedback_score >= baseline["min_quality"]

        return EvaluationResult(
            success=success,
            confidence=result.confidence,
            quality_score=result.quality_score,
            strategy=EvaluationStrategy.USER_FEEDBACK,
            business_impact=simulated_feedback_score * 0.8,
            user_satisfaction=simulated_satisfaction,
            requires_human_review=simulated_satisfaction < 0.7,
            improvement_suggestions=[],
            learning_insights={
                "user_feedback_score": simulated_feedback_score,
                "satisfaction_rating": simulated_satisfaction
            },
            metadata={
                "user_feedback_simulated": True,
                "feedback_collection_enabled": False
            }
        )

    async def _evaluate_comprehensive(self, task: Task, result, baseline: Dict[str, float]) -> EvaluationResult:
        """Comprehensive evaluation using multiple strategies"""
        evaluations = []

        # Run multiple evaluation strategies
        if task.domain in self.golden_datasets:
            golden_eval = await self._evaluate_golden_dataset(task, result, baseline)
            evaluations.append(("golden", golden_eval))

        simulation_eval = await self._evaluate_simulation(task, result, baseline)
        evaluations.append(("simulation", simulation_eval))

        business_eval = await self._evaluate_business_metrics(task, result, baseline)
        evaluations.append(("business", business_eval))

        # Combine results
        success_votes = sum(1 for _, eval_result in evaluations if eval_result.success)
        overall_success = success_votes >= len(evaluations) / 2

        # Weighted average of metrics
        total_weight = len(evaluations)
        combined_confidence = sum(eval_result.confidence for _, eval_result in evaluations) / total_weight
        combined_quality = sum(eval_result.quality_score for _, eval_result in evaluations) / total_weight
        combined_business_impact = sum(eval_result.business_impact for _, eval_result in evaluations) / total_weight
        combined_satisfaction = sum(eval_result.user_satisfaction for _, eval_result in evaluations) / total_weight

        # Combine learning insights
        combined_insights = {}
        for eval_type, eval_result in evaluations:
            combined_insights[f"{eval_type}_insights"] = eval_result.learning_insights

        return EvaluationResult(
            success=overall_success,
            confidence=combined_confidence,
            quality_score=combined_quality,
            strategy=EvaluationStrategy.COMPREHENSIVE,
            business_impact=combined_business_impact,
            user_satisfaction=combined_satisfaction,
            requires_human_review=not overall_success or combined_confidence < baseline["min_confidence"],
            improvement_suggestions=[],
            learning_insights=combined_insights,
            metadata={
                "comprehensive_evaluation": True,
                "strategies_used": [eval_type for eval_type, _ in evaluations],
                "success_votes": f"{success_votes}/{len(evaluations)}"
            }
        )

    # Helper methods

    def _find_matching_golden_sample(self, task: Task, golden_samples: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        """Find matching sample in golden dataset"""
        for sample in golden_samples:
            if self._task_matches_sample(task, sample):
                return sample
        return None

    def _task_matches_sample(self, task: Task, sample: Dict[str, Any]) -> bool:
        """Check if task matches golden sample"""
        # Simple matching based on task type and domain
        sample_domain = sample.get("domain", "general")
        sample_type = sample.get("task_type", "general")

        domain_match = task.domain == sample_domain
        type_match = task.description.lower().find(sample_type.lower()) != -1

        return domain_match and type_match

    def _calculate_similarity(self, output1: Dict[str, Any], output2: Dict[str, Any]) -> float:
        """Calculate similarity between outputs"""
        if not isinstance(output1, dict) or not isinstance(output2, dict):
            return 0.5  # Default similarity

        common_keys = set(output1.keys()) & set(output2.keys())
        total_keys = set(output1.keys()) | set(output2.keys())

        if not total_keys:
            return 1.0

        key_similarity = len(common_keys) / len(total_keys)

        # Value similarity for common keys
        value_similarities = []
        for key in common_keys:
            val1, val2 = output1[key], output2[key]
            if isinstance(val1, (int, float)) and isinstance(val2, (int, float)):
                if val2 != 0:
                    similarity = 1.0 - abs(val1 - val2) / abs(val2)
                else:
                    similarity = 1.0 if val1 == val2 else 0.0
            elif isinstance(val1, str) and isinstance(val2, str):
                similarity = 1.0 if val1.lower() == val2.lower() else 0.5
            else:
                similarity = 1.0 if val1 == val2 else 0.0

            value_similarities.append(max(0.0, similarity))

        value_similarity = statistics.mean(value_similarities) if value_similarities else 0.5

        return (key_similarity + value_similarity) / 2

    def _calculate_quality_match(self, quality1: float, quality2: float) -> float:
        """Calculate quality match score"""
        return 1.0 - abs(quality1 - quality2)

    def _run_simulation(self, task: Task, result) -> float:
        """Run simulation to evaluate result"""
        # Simplified simulation - in production this would be more sophisticated
        base_score = result.confidence * 0.6 + result.quality_score * 0.4

        # Domain-specific adjustments
        if task.domain == "medical":
            # Medical tasks need higher confidence
            if result.confidence < 0.9:
                base_score *= 0.8
        elif task.domain == "financial":
            # Financial tasks value speed
            processing_time = result.metadata.get("processing_time_seconds", 5.0)
            if processing_time < 2.0:
                base_score *= 1.1

        return min(1.0, base_score)

    def _get_baseline_result(self, task: Task) -> Optional[Dict[str, Any]]:
        """Get baseline result for comparison"""
        # In production, this would query baseline system
        # For now, return simulated baseline
        domain_baseline = self.domain_baselines.get(task.domain, self.domain_baselines["general"])

        return {
            "confidence": domain_baseline["min_confidence"] * 0.9,
            "quality_score": domain_baseline["min_quality"] * 0.9
        }

    def _calculate_business_impact(self, task: Task, result, metrics: List[str]) -> float:
        """Calculate business impact score"""
        impact_scores = []

        for metric in metrics:
            if metric == "task_completion":
                score = 1.0 if result.confidence > 0.8 else 0.5
            elif metric == "user_satisfaction":
                score = result.quality_score
            elif metric == "efficiency":
                processing_time = result.metadata.get("processing_time_seconds", 5.0)
                score = min(1.0, 10.0 / max(processing_time, 1.0))
            elif metric in ["patient_safety", "compliance_rate", "risk_reduction"]:
                # High-stakes metrics
                score = result.confidence if result.confidence > 0.9 else 0.3
            else:
                # Default metric
                score = (result.confidence + result.quality_score) / 2

            impact_scores.append(score)

        return statistics.mean(impact_scores) if impact_scores else 0.5

    def _generate_learning_insights(self,
                                  task: Task,
                                  expert_results: List[Dict[str, Any]],
                                  aggregated_result,
                                  evaluation_result: EvaluationResult) -> Dict[str, Any]:
        """Generate insights for system learning"""
        insights = {
            "task_characteristics": {
                "domain": task.domain,
                "priority": task.priority.value,
                "complexity": self._assess_task_complexity(task)
            },
            "expert_performance": {
                "best_expert": self._identify_best_expert(expert_results),
                "performance_variance": self._calculate_performance_variance(expert_results),
                "consensus_level": self._calculate_consensus_level(expert_results)
            },
            "aggregation_effectiveness": {
                "strategy_used": aggregated_result.strategy.value,
                "quality_improvement": self._calculate_quality_improvement(expert_results, aggregated_result),
                "confidence_improvement": self._calculate_confidence_improvement(expert_results, aggregated_result)
            },
            "evaluation_outcomes": {
                "success": evaluation_result.success,
                "business_impact": evaluation_result.business_impact,
                "user_satisfaction": evaluation_result.user_satisfaction
            }
        }

        return insights

    def _generate_improvement_suggestions(self,
                                        task: Task,
                                        result: EvaluationResult,
                                        baseline: Dict[str, float]) -> List[str]:
        """Generate specific improvement suggestions"""
        suggestions = []

        if result.confidence < baseline["min_confidence"]:
            suggestions.append(f"Improve confidence: current {result.confidence:.2f}, target {baseline['min_confidence']:.2f}")

        if result.quality_score < baseline["min_quality"]:
            suggestions.append(f"Improve quality: current {result.quality_score:.2f}, target {baseline['min_quality']:.2f}")

        if result.business_impact < 0.7:
            suggestions.append("Focus on business impact optimization")

        if result.user_satisfaction < 0.8:
            suggestions.append("Enhance user experience and satisfaction")

        if result.requires_human_review:
            suggestions.append("Reduce need for human review through quality improvements")

        return suggestions

    def _generate_learning_update(self,
                                task: Task,
                                result: EvaluationResult,
                                expert_results: List[Dict[str, Any]]) -> LearningUpdate:
        """Generate learning updates for system improvement"""
        # Expert performance updates
        expert_updates = {}
        for i, expert_result in enumerate(expert_results):
            expert_id = f"expert_{i}"
            performance_delta = self._calculate_performance_delta(expert_result, result)
            expert_updates[expert_id] = performance_delta

        # Routing adjustments
        routing_adjustments = {
            "domain": task.domain,
            "success_rate": 1.0 if result.success else 0.0,
            "confidence_factor": result.confidence
        }

        # Aggregation improvements
        aggregation_improvements = {
            "strategy_effectiveness": result.quality_score,
            "business_impact": result.business_impact
        }

        # Domain insights
        domain_insights = {
            task.domain: {
                "success_rate": 1.0 if result.success else 0.0,
                "average_confidence": result.confidence,
                "business_impact": result.business_impact
            }
        }

        # Threshold adjustments
        threshold_adjustments = {}
        if not result.success:
            if result.confidence < 0.8:
                threshold_adjustments["confidence_threshold"] = 0.05
            if result.quality_score < 0.7:
                threshold_adjustments["quality_threshold"] = 0.05

        return LearningUpdate(
            expert_performance_updates=expert_updates,
            routing_adjustments=routing_adjustments,
            aggregation_improvements=aggregation_improvements,
            domain_insights=domain_insights,
            threshold_adjustments=threshold_adjustments
        )

    # Additional helper methods for learning insights

    def _assess_task_complexity(self, task: Task) -> str:
        """Assess task complexity"""
        data_size = len(str(task.data))
        if data_size > 10000:
            return "high"
        elif data_size > 1000:
            return "medium"
        else:
            return "low"

    def _identify_best_expert(self, expert_results: List[Dict[str, Any]]) -> str:
        """Identify best performing expert"""
        if not expert_results:
            return "none"

        best_idx = 0
        best_score = 0

        for i, result in enumerate(expert_results):
            confidence = result.get("confidence", 0)
            processing_time = result.get("processing_time_ms", 5000)
            speed_factor = min(1.0, 5000 / max(processing_time, 1))

            score = confidence * 0.8 + speed_factor * 0.2
            if score > best_score:
                best_score = score
                best_idx = i

        return f"expert_{best_idx}"

    def _calculate_performance_variance(self, expert_results: List[Dict[str, Any]]) -> float:
        """Calculate variance in expert performance"""
        if len(expert_results) <= 1:
            return 0.0

        confidences = [r.get("confidence", 0.5) for r in expert_results]
        return statistics.variance(confidences)

    def _calculate_consensus_level(self, expert_results: List[Dict[str, Any]]) -> float:
        """Calculate level of consensus among experts"""
        if len(expert_results) <= 1:
            return 1.0

        confidences = [r.get("confidence", 0.5) for r in expert_results]
        variance = statistics.variance(confidences)

        # High variance = low consensus
        return max(0.0, 1.0 - variance * 5)

    def _calculate_quality_improvement(self, expert_results: List[Dict[str, Any]], aggregated_result) -> float:
        """Calculate quality improvement from aggregation"""
        if not expert_results:
            return 0.0

        expert_qualities = [0.8] * len(expert_results)  # Simplified
        avg_expert_quality = statistics.mean(expert_qualities)

        return aggregated_result.quality_score - avg_expert_quality

    def _calculate_confidence_improvement(self, expert_results: List[Dict[str, Any]], aggregated_result) -> float:
        """Calculate confidence improvement from aggregation"""
        if not expert_results:
            return 0.0

        expert_confidences = [r.get("confidence", 0.5) for r in expert_results]
        avg_expert_confidence = statistics.mean(expert_confidences)

        return aggregated_result.confidence - avg_expert_confidence

    def _calculate_performance_delta(self, expert_result: Dict[str, Any], overall_result: EvaluationResult) -> float:
        """Calculate performance delta for expert learning"""
        expert_confidence = expert_result.get("confidence", 0.5)
        overall_success = 1.0 if overall_result.success else 0.0

        # Positive delta if expert contributed to success, negative if detracted
        return (expert_confidence - 0.5) * overall_success

    def _record_evaluation(self,
                          task: Task,
                          result: EvaluationResult,
                          expert_results: List[Dict[str, Any]],
                          aggregated_result):
        """Record evaluation for learning"""
        record = {
            'timestamp': datetime.now().isoformat(),
            'task_id': task.id,
            'domain': task.domain,
            'strategy': result.strategy.value,
            'success': result.success,
            'confidence': result.confidence,
            'quality_score': result.quality_score,
            'business_impact': result.business_impact,
            'user_satisfaction': result.user_satisfaction,
            'requires_human_review': result.requires_human_review,
            'num_experts': len(expert_results)
        }

        self.evaluation_history.append(record)

        # Keep only recent history
        if len(self.evaluation_history) > 1000:
            self.evaluation_history = self.evaluation_history[-500:]

    def get_evaluation_statistics(self) -> Dict[str, Any]:
        """Get evaluation performance statistics"""
        if not self.evaluation_history:
            return {}

        strategies = {}
        domains = {}
        success_by_domain = {}

        for record in self.evaluation_history:
            strategy = record['strategy']
            domain = record['domain']

            strategies[strategy] = strategies.get(strategy, 0) + 1
            domains[domain] = domains.get(domain, 0) + 1

            if domain not in success_by_domain:
                success_by_domain[domain] = []
            success_by_domain[domain].append(record['success'])

        # Calculate success rates by domain
        domain_success_rates = {}
        for domain, successes in success_by_domain.items():
            domain_success_rates[domain] = sum(successes) / len(successes)

        return {
            'total_evaluations': len(self.evaluation_history),
            'overall_success_rate': sum(r['success'] for r in self.evaluation_history) / len(self.evaluation_history),
            'strategy_distribution': strategies,
            'domain_distribution': domains,
            'domain_success_rates': domain_success_rates,
            'average_confidence': statistics.mean(r['confidence'] for r in self.evaluation_history),
            'average_quality': statistics.mean(r['quality_score'] for r in self.evaluation_history),
            'average_business_impact': statistics.mean(r['business_impact'] for r in self.evaluation_history),
            'human_review_rate': sum(r['requires_human_review'] for r in self.evaluation_history) / len(self.evaluation_history)
        }

    def add_golden_dataset_sample(self, domain: str, sample: Dict[str, Any]):
        """Add sample to golden dataset"""
        if domain not in self.golden_datasets:
            self.golden_datasets[domain] = []

        self.golden_datasets[domain].append(sample)

    def update_domain_baseline(self, domain: str, baseline: Dict[str, float]):
        """Update baseline metrics for domain"""
        self.domain_baselines[domain] = baseline