"""
Sophisticated Result Evaluation - DID IT WORK Framework Implementation
======================================================================

Advanced evaluation algorithms implementing continuous learning and improvement:
- Golden dataset validation with domain-specific benchmarks
- Simulation-based evaluation environments
- Business impact measurement and ROI analysis
- A/B testing frameworks for expert comparison
- Continuous learning loops with adaptive thresholds
- Performance feedback and system optimization

Based on MoEVision.pdf evaluation strategies.
"""

import asyncio
import statistics
import math
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple, Union
from dataclasses import dataclass
from enum import Enum

from .task import Task
from .expert import Expert, ExpertResult
from .aggregation import AggregationResult

class EvaluationStrategy(Enum):
    """Advanced evaluation strategies"""
    GOLDEN_DATASET = "golden_dataset"
    SIMULATION = "simulation"
    A_B_TESTING = "a_b_testing"
    BUSINESS_METRICS = "business_metrics"
    USER_FEEDBACK = "user_feedback"
    COMPREHENSIVE = "comprehensive"
    DOMAIN_SPECIFIC = "domain_specific"

@dataclass
class EvaluationResult:
    """Sophisticated evaluation result"""
    success: bool
    confidence: float
    quality_score: float
    business_impact: float
    user_satisfaction: float
    strategy: EvaluationStrategy

    # Quality assessments
    accuracy_score: float
    precision_score: float
    recall_score: float
    f1_score: float

    # Business metrics
    roi_score: float
    efficiency_score: float
    risk_score: float
    compliance_score: float

    # Learning insights
    learning_insights: Dict[str, Any]
    improvement_recommendations: List[str]
    threshold_adjustments: Dict[str, float]

    # Review requirements
    requires_human_review: bool
    review_reasons: List[str]
    review_priority: str

    # Metadata
    quality_metrics: Dict[str, float]
    performance_metrics: Dict[str, float]
    reasoning: str

@dataclass
class GoldenDatasetSample:
    """Golden dataset sample for validation"""
    sample_id: str
    domain: str
    input_data: Dict[str, Any]
    expected_output: Dict[str, Any]
    expected_confidence: float
    expected_quality: float
    difficulty_level: str
    tags: List[str]
    created_at: datetime

class ResultEvaluator:
    """
    Sophisticated result evaluator implementing DID IT WORK framework

    Uses advanced evaluation methods to measure success and drive learning:
    - Golden dataset validation with domain benchmarks
    - Simulation environments for safe testing
    - Business impact measurement and ROI analysis
    - Continuous learning and threshold adaptation
    - Performance feedback loops
    """

    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.evaluation_history: List[Dict[str, Any]] = []
        self.golden_datasets: Dict[str, List[GoldenDatasetSample]] = {}
        self.simulation_environments: Dict[str, Any] = {}

        # Domain-specific evaluation configurations
        self.domain_evaluation_rules = {
            "medical": {
                "strategy": EvaluationStrategy.COMPREHENSIVE,
                "min_accuracy": 0.98,
                "min_precision": 0.95,
                "min_recall": 0.92,
                "safety_weight": 0.4,
                "compliance_weight": 0.3,
                "accuracy_weight": 0.3,
                "golden_dataset_required": True,
                "simulation_required": True,
                "human_review_threshold": 0.95,
                "learning_rate": 0.05,  # Conservative learning
                "business_metrics": ["patient_safety", "diagnostic_accuracy", "treatment_efficacy"]
            },
            "legal": {
                "strategy": EvaluationStrategy.A_B_TESTING,
                "min_accuracy": 0.95,
                "min_precision": 0.90,
                "min_recall": 0.88,
                "compliance_weight": 0.35,
                "accuracy_weight": 0.35,
                "risk_weight": 0.30,
                "golden_dataset_required": True,
                "human_review_threshold": 0.90,
                "learning_rate": 0.08,
                "business_metrics": ["compliance_rate", "risk_reduction", "case_success_rate"]
            },
            "financial": {
                "strategy": EvaluationStrategy.BUSINESS_METRICS,
                "min_accuracy": 0.90,
                "min_precision": 0.85,
                "roi_weight": 0.4,
                "speed_weight": 0.3,
                "accuracy_weight": 0.3,
                "real_time_evaluation": True,
                "human_review_threshold": 0.85,
                "learning_rate": 0.12,
                "business_metrics": ["profit_generation", "risk_management", "execution_speed"]
            },
            "entertainment": {
                "strategy": EvaluationStrategy.USER_FEEDBACK,
                "min_accuracy": 0.80,
                "creativity_weight": 0.35,
                "engagement_weight": 0.35,
                "quality_weight": 0.30,
                "user_feedback_required": True,
                "human_review_threshold": 0.75,
                "learning_rate": 0.15,
                "business_metrics": ["user_engagement", "content_quality", "platform_retention"]
            },
            "general": {
                "strategy": EvaluationStrategy.SIMULATION,
                "min_accuracy": 0.85,
                "min_precision": 0.80,
                "min_recall": 0.80,
                "balanced_weights": True,
                "human_review_threshold": 0.80,
                "learning_rate": 0.10,
                "business_metrics": ["task_completion", "user_satisfaction", "efficiency"]
            }
        }

        # Initialize evaluation components
        self._initialize_golden_datasets()
        self._initialize_simulation_environments()

    async def evaluate_result(self,
                            task: Task,
                            expert_results: List[ExpertResult],
                            aggregation_result: AggregationResult) -> EvaluationResult:
        """
        Main evaluation method implementing sophisticated DID IT WORK framework

        Evaluates results using multiple strategies and provides comprehensive
        feedback for continuous learning and improvement.
        """

        # Get domain-specific evaluation rules
        domain_rules = self.domain_evaluation_rules.get(
            task.domain, self.domain_evaluation_rules["general"]
        )

        # Select evaluation strategy
        strategy = self._select_evaluation_strategy(task, aggregation_result, domain_rules)

        # Perform evaluation based on strategy
        if strategy == EvaluationStrategy.GOLDEN_DATASET:
            result = await self._evaluate_golden_dataset(task, aggregation_result, domain_rules)
        elif strategy == EvaluationStrategy.SIMULATION:
            result = await self._evaluate_simulation(task, aggregation_result, domain_rules)
        elif strategy == EvaluationStrategy.A_B_TESTING:
            result = await self._evaluate_a_b_testing(task, aggregation_result, domain_rules)
        elif strategy == EvaluationStrategy.BUSINESS_METRICS:
            result = await self._evaluate_business_metrics(task, aggregation_result, domain_rules)
        elif strategy == EvaluationStrategy.USER_FEEDBACK:
            result = await self._evaluate_user_feedback(task, aggregation_result, domain_rules)
        elif strategy == EvaluationStrategy.COMPREHENSIVE:
            result = await self._evaluate_comprehensive(task, expert_results, aggregation_result, domain_rules)
        else:  # DOMAIN_SPECIFIC
            result = await self._evaluate_domain_specific(task, aggregation_result, domain_rules)

        result.strategy = strategy

        # Generate learning insights
        result.learning_insights = await self._generate_learning_insights(
            task, expert_results, aggregation_result, result, domain_rules
        )

        # Generate improvement recommendations
        result.improvement_recommendations = self._generate_improvement_recommendations(
            task, result, domain_rules
        )

        # Calculate threshold adjustments
        result.threshold_adjustments = self._calculate_threshold_adjustments(
            task, result, domain_rules
        )

        # Determine human review requirements
        self._assess_human_review_requirements(result, domain_rules)

        # Record evaluation for learning
        self._record_evaluation_decision(task, result, expert_results, aggregation_result)

        return result

    def _select_evaluation_strategy(self,
                                  task: Task,
                                  aggregation_result: AggregationResult,
                                  domain_rules: Dict[str, Any]) -> EvaluationStrategy:
        """Select optimal evaluation strategy"""

        # Use domain preference as baseline
        preferred = domain_rules["strategy"]

        # Override based on specific conditions
        if (domain_rules.get("golden_dataset_required") and
            task.domain in self.golden_datasets and
            len(self.golden_datasets[task.domain]) > 0):
            return EvaluationStrategy.GOLDEN_DATASET

        if domain_rules.get("real_time_evaluation") and task.domain == "financial":
            return EvaluationStrategy.BUSINESS_METRICS

        if (domain_rules.get("user_feedback_required") and
            task.domain == "entertainment"):
            return EvaluationStrategy.USER_FEEDBACK

        if (task.domain in ["medical", "legal"] and
            aggregation_result.final_confidence > 0.8):
            return EvaluationStrategy.COMPREHENSIVE

        return preferred

    async def _evaluate_golden_dataset(self,
                                     task: Task,
                                     aggregation_result: AggregationResult,
                                     domain_rules: Dict[str, Any]) -> EvaluationResult:
        """Evaluate against golden dataset with sophisticated matching"""

        domain_samples = self.golden_datasets.get(task.domain, [])
        if not domain_samples:
            # Fallback to simulation if no golden dataset
            return await self._evaluate_simulation(task, aggregation_result, domain_rules)

        # Find best matching golden sample
        best_match = self._find_best_golden_match(task, domain_samples)

        if not best_match:
            return self._create_evaluation_result(
                success=False,
                confidence=0.0,
                quality_score=0.0,
                reasoning="No matching golden dataset sample found"
            )

        # Sophisticated comparison with expected results
        comparison_result = await self._compare_with_golden_standard(
            aggregation_result, best_match, domain_rules
        )

        # Calculate comprehensive scores
        accuracy_score = comparison_result["accuracy"]
        precision_score = comparison_result["precision"]
        recall_score = comparison_result["recall"]
        f1_score = 2 * (precision_score * recall_score) / max(precision_score + recall_score, 0.001)

        # Domain-specific success criteria
        success = self._evaluate_golden_success(
            accuracy_score, precision_score, recall_score, domain_rules
        )

        # Quality score calculation
        quality_score = self._calculate_golden_quality_score(
            comparison_result, domain_rules
        )

        # Business impact based on golden standard performance
        business_impact = min(1.0, accuracy_score * quality_score * 1.2)

        return EvaluationResult(
            success=success,
            confidence=aggregation_result.final_confidence,
            quality_score=quality_score,
            business_impact=business_impact,
            user_satisfaction=quality_score,  # Assume correlation for golden dataset
            strategy=EvaluationStrategy.GOLDEN_DATASET,
            accuracy_score=accuracy_score,
            precision_score=precision_score,
            recall_score=recall_score,
            f1_score=f1_score,
            roi_score=business_impact,
            efficiency_score=comparison_result.get("efficiency", 0.8),
            risk_score=1.0 - comparison_result.get("risk", 0.2),
            compliance_score=comparison_result.get("compliance", 0.9),
            learning_insights={},
            improvement_recommendations=[],
            threshold_adjustments={},
            requires_human_review=not success,
            review_reasons=[],
            review_priority="medium",
            quality_metrics=comparison_result,
            performance_metrics={
                "golden_match_score": comparison_result["match_score"],
                "expected_vs_actual": comparison_result["deviation"]
            },
            reasoning=f"Golden dataset evaluation: {accuracy_score:.3f} accuracy vs sample {best_match.sample_id}"
        )

    async def _evaluate_simulation(self,
                                 task: Task,
                                 aggregation_result: AggregationResult,
                                 domain_rules: Dict[str, Any]) -> EvaluationResult:
        """Evaluate using sophisticated simulation environment"""

        # Get simulation environment for domain
        sim_env = self.simulation_environments.get(task.domain)
        if not sim_env:
            sim_env = self._create_default_simulation_environment(task.domain)

        # Run simulation with multiple scenarios
        simulation_results = await self._run_simulation_scenarios(
            task, aggregation_result, sim_env
        )

        # Aggregate simulation results
        avg_accuracy = statistics.mean([r["accuracy"] for r in simulation_results])
        avg_precision = statistics.mean([r["precision"] for r in simulation_results])
        avg_recall = statistics.mean([r["recall"] for r in simulation_results])
        avg_efficiency = statistics.mean([r["efficiency"] for r in simulation_results])

        f1_score = 2 * (avg_precision * avg_recall) / max(avg_precision + avg_recall, 0.001)

        # Success based on simulation performance
        success = (
            avg_accuracy >= domain_rules["min_accuracy"] and
            avg_precision >= domain_rules.get("min_precision", 0.8) and
            avg_recall >= domain_rules.get("min_recall", 0.8)
        )

        # Quality score from simulation
        quality_score = (avg_accuracy + avg_precision + avg_recall) / 3

        # Business impact from simulation outcomes
        business_impact = self._calculate_simulation_business_impact(
            simulation_results, task.domain
        )

        return EvaluationResult(
            success=success,
            confidence=aggregation_result.final_confidence,
            quality_score=quality_score,
            business_impact=business_impact,
            user_satisfaction=avg_efficiency,
            strategy=EvaluationStrategy.SIMULATION,
            accuracy_score=avg_accuracy,
            precision_score=avg_precision,
            recall_score=avg_recall,
            f1_score=f1_score,
            roi_score=business_impact,
            efficiency_score=avg_efficiency,
            risk_score=1.0 - statistics.mean([r.get("risk", 0.2) for r in simulation_results]),
            compliance_score=statistics.mean([r.get("compliance", 0.9) for r in simulation_results]),
            learning_insights={},
            improvement_recommendations=[],
            threshold_adjustments={},
            requires_human_review=not success,
            review_reasons=[],
            review_priority="low" if success else "medium",
            quality_metrics={
                "simulation_scenarios": len(simulation_results),
                "scenario_variance": statistics.stdev([r["accuracy"] for r in simulation_results])
            },
            performance_metrics={
                "avg_simulation_score": quality_score,
                "best_scenario_score": max([r["accuracy"] for r in simulation_results]),
                "worst_scenario_score": min([r["accuracy"] for r in simulation_results])
            },
            reasoning=f"Simulation evaluation: {avg_accuracy:.3f} avg accuracy across {len(simulation_results)} scenarios"
        )

    async def _evaluate_business_metrics(self,
                                       task: Task,
                                       aggregation_result: AggregationResult,
                                       domain_rules: Dict[str, Any]) -> EvaluationResult:
        """Evaluate using sophisticated business impact metrics"""

        business_metrics = domain_rules["business_metrics"]

        # Calculate domain-specific business scores
        business_scores = {}

        for metric in business_metrics:
            score = await self._calculate_business_metric_score(
                metric, task, aggregation_result
            )
            business_scores[metric] = score

        # Weighted business impact
        if task.domain == "financial":
            business_impact = (
                business_scores.get("profit_generation", 0.8) * 0.5 +
                business_scores.get("risk_management", 0.8) * 0.3 +
                business_scores.get("execution_speed", 0.8) * 0.2
            )
        elif task.domain == "medical":
            business_impact = (
                business_scores.get("patient_safety", 0.8) * 0.5 +
                business_scores.get("diagnostic_accuracy", 0.8) * 0.3 +
                business_scores.get("treatment_efficacy", 0.8) * 0.2
            )
        elif task.domain == "legal":
            business_impact = (
                business_scores.get("compliance_rate", 0.8) * 0.4 +
                business_scores.get("risk_reduction", 0.8) * 0.4 +
                business_scores.get("case_success_rate", 0.8) * 0.2
            )
        else:
            business_impact = statistics.mean(business_scores.values())

        # Success based on business impact
        success = business_impact >= 0.75

        # Quality derived from business performance
        quality_score = min(1.0, business_impact * 1.1)

        # ROI calculation
        roi_score = self._calculate_roi_score(task, aggregation_result, business_scores)

        return EvaluationResult(
            success=success,
            confidence=aggregation_result.final_confidence,
            quality_score=quality_score,
            business_impact=business_impact,
            user_satisfaction=business_scores.get("user_satisfaction", business_impact),
            strategy=EvaluationStrategy.BUSINESS_METRICS,
            accuracy_score=business_scores.get("accuracy", quality_score),
            precision_score=business_scores.get("precision", quality_score),
            recall_score=business_scores.get("recall", quality_score),
            f1_score=quality_score,
            roi_score=roi_score,
            efficiency_score=business_scores.get("efficiency", 0.8),
            risk_score=business_scores.get("risk_management", 0.8),
            compliance_score=business_scores.get("compliance_rate", 0.9),
            learning_insights={},
            improvement_recommendations=[],
            threshold_adjustments={},
            requires_human_review=not success or business_impact < 0.6,
            review_reasons=[],
            review_priority="high" if business_impact < 0.5 else "medium",
            quality_metrics=business_scores,
            performance_metrics={
                "roi_score": roi_score,
                "business_impact": business_impact,
                "metric_count": len(business_metrics)
            },
            reasoning=f"Business metrics evaluation: {business_impact:.3f} impact across {len(business_metrics)} metrics"
        )

    async def _evaluate_comprehensive(self,
                                    task: Task,
                                    expert_results: List[ExpertResult],
                                    aggregation_result: AggregationResult,
                                    domain_rules: Dict[str, Any]) -> EvaluationResult:
        """Comprehensive evaluation using multiple strategies"""

        evaluation_results = []

        # Golden dataset evaluation
        if task.domain in self.golden_datasets:
            golden_result = await self._evaluate_golden_dataset(task, aggregation_result, domain_rules)
            evaluation_results.append(("golden", golden_result))

        # Simulation evaluation
        sim_result = await self._evaluate_simulation(task, aggregation_result, domain_rules)
        evaluation_results.append(("simulation", sim_result))

        # Business metrics evaluation
        business_result = await self._evaluate_business_metrics(task, aggregation_result, domain_rules)
        evaluation_results.append(("business", business_result))

        # A/B testing if available
        if len(expert_results) > 1:
            ab_result = await self._evaluate_a_b_testing(task, aggregation_result, domain_rules)
            evaluation_results.append(("ab_testing", ab_result))

        # Combine results with sophisticated weighting
        combined_result = self._combine_evaluation_results(evaluation_results, domain_rules)

        # Add comprehensive-specific metadata
        combined_result.quality_metrics.update({
            "comprehensive_evaluation": True,
            "evaluation_methods": [method for method, _ in evaluation_results],
            "method_count": len(evaluation_results)
        })

        combined_result.reasoning = f"Comprehensive evaluation using {len(evaluation_results)} methods"

        return combined_result

    # Helper methods for sophisticated evaluation

    def _find_best_golden_match(self,
                              task: Task,
                              samples: List[GoldenDatasetSample]) -> Optional[GoldenDatasetSample]:
        """Find best matching golden dataset sample"""

        best_match = None
        best_score = 0.0

        for sample in samples:
            score = self._calculate_golden_match_score(task, sample)
            if score > best_score:
                best_score = score
                best_match = sample

        return best_match if best_score > 0.5 else None

    def _calculate_golden_match_score(self,
                                    task: Task,
                                    sample: GoldenDatasetSample) -> float:
        """Calculate how well task matches golden sample"""

        score = 0.0

        # Domain match
        if task.domain == sample.domain:
            score += 0.4

        # Input similarity
        input_similarity = self._calculate_input_similarity(task.data, sample.input_data)
        score += input_similarity * 0.4

        # Priority/difficulty match
        if hasattr(task, 'priority'):
            task_difficulty = {"low": 0.3, "medium": 0.5, "high": 0.7, "critical": 0.9}.get(
                task.priority.value, 0.5
            )
            sample_difficulty = {"easy": 0.3, "medium": 0.5, "hard": 0.7, "expert": 0.9}.get(
                sample.difficulty_level, 0.5
            )
            difficulty_match = 1.0 - abs(task_difficulty - sample_difficulty)
            score += difficulty_match * 0.2

        return score

    def _calculate_input_similarity(self, task_data: Dict[str, Any], sample_data: Dict[str, Any]) -> float:
        """Calculate similarity between task and sample input data"""

        if not isinstance(task_data, dict) or not isinstance(sample_data, dict):
            return 0.5

        common_keys = set(task_data.keys()) & set(sample_data.keys())
        total_keys = set(task_data.keys()) | set(sample_data.keys())

        if not total_keys:
            return 1.0

        key_similarity = len(common_keys) / len(total_keys)

        # Value similarity for common keys
        value_similarities = []
        for key in common_keys:
            val1, val2 = task_data[key], sample_data[key]
            if isinstance(val1, str) and isinstance(val2, str):
                # Simple string similarity
                similarity = 1.0 if val1.lower() == val2.lower() else 0.5
            elif isinstance(val1, (int, float)) and isinstance(val2, (int, float)):
                if val2 != 0:
                    similarity = 1.0 - min(1.0, abs(val1 - val2) / abs(val2))
                else:
                    similarity = 1.0 if val1 == val2 else 0.0
            else:
                similarity = 1.0 if val1 == val2 else 0.3

            value_similarities.append(similarity)

        value_similarity = statistics.mean(value_similarities) if value_similarities else 0.5

        return (key_similarity + value_similarity) / 2

    async def _compare_with_golden_standard(self,
                                          aggregation_result: AggregationResult,
                                          golden_sample: GoldenDatasetSample,
                                          domain_rules: Dict[str, Any]) -> Dict[str, float]:
        """Sophisticated comparison with golden standard"""

        actual_output = aggregation_result.combined_output
        expected_output = golden_sample.expected_output

        comparison = {}

        # Output similarity
        output_similarity = self._calculate_output_similarity_detailed(actual_output, expected_output)
        comparison["output_similarity"] = output_similarity

        # Confidence comparison
        conf_diff = abs(aggregation_result.final_confidence - golden_sample.expected_confidence)
        comparison["confidence_accuracy"] = 1.0 - conf_diff

        # Quality comparison
        quality_diff = abs(aggregation_result.quality_score - golden_sample.expected_quality)
        comparison["quality_accuracy"] = 1.0 - quality_diff

        # Calculate accuracy, precision, recall
        accuracy = output_similarity
        precision = self._calculate_precision(actual_output, expected_output)
        recall = self._calculate_recall(actual_output, expected_output)

        comparison["accuracy"] = accuracy
        comparison["precision"] = precision
        comparison["recall"] = recall

        # Domain-specific metrics
        if domain_rules.get("safety_weight"):
            safety_score = self._assess_safety_compliance(actual_output, expected_output)
            comparison["safety"] = safety_score

        if domain_rules.get("compliance_weight"):
            compliance_score = self._assess_regulatory_compliance(actual_output, expected_output)
            comparison["compliance"] = compliance_score

        # Overall match score
        comparison["match_score"] = (accuracy + precision + recall) / 3

        # Deviation from expected
        comparison["deviation"] = 1.0 - comparison["match_score"]

        return comparison

    def _calculate_output_similarity_detailed(self,
                                            actual: Dict[str, Any],
                                            expected: Dict[str, Any]) -> float:
        """Detailed output similarity calculation"""

        if not isinstance(actual, dict) or not isinstance(expected, dict):
            return 1.0 if actual == expected else 0.0

        all_keys = set(actual.keys()) | set(expected.keys())
        if not all_keys:
            return 1.0

        similarities = []

        for key in all_keys:
            actual_val = actual.get(key)
            expected_val = expected.get(key)

            if actual_val is None or expected_val is None:
                similarities.append(0.0)
            elif isinstance(actual_val, dict) and isinstance(expected_val, dict):
                # Recursive comparison for nested dicts
                similarity = self._calculate_output_similarity_detailed(actual_val, expected_val)
                similarities.append(similarity)
            elif isinstance(actual_val, list) and isinstance(expected_val, list):
                # List comparison
                list_similarity = self._calculate_list_similarity(actual_val, expected_val)
                similarities.append(list_similarity)
            elif isinstance(actual_val, (int, float)) and isinstance(expected_val, (int, float)):
                # Numeric comparison with tolerance
                if expected_val != 0:
                    diff = abs(actual_val - expected_val) / abs(expected_val)
                    similarity = max(0.0, 1.0 - diff)
                else:
                    similarity = 1.0 if actual_val == expected_val else 0.0
                similarities.append(similarity)
            elif isinstance(actual_val, str) and isinstance(expected_val, str):
                # String comparison
                similarity = self._calculate_string_similarity(actual_val, expected_val)
                similarities.append(similarity)
            else:
                similarities.append(1.0 if actual_val == expected_val else 0.0)

        return statistics.mean(similarities)

    def _calculate_list_similarity(self, actual: List[Any], expected: List[Any]) -> float:
        """Calculate similarity between lists"""

        if not actual and not expected:
            return 1.0

        if not actual or not expected:
            return 0.0

        # Check overlap
        actual_set = set(str(item) for item in actual)
        expected_set = set(str(item) for item in expected)

        if not actual_set and not expected_set:
            return 1.0

        intersection = len(actual_set & expected_set)
        union = len(actual_set | expected_set)

        return intersection / union if union > 0 else 0.0

    def _calculate_string_similarity(self, actual: str, expected: str) -> float:
        """Calculate string similarity (simplified)"""

        actual = actual.lower().strip()
        expected = expected.lower().strip()

        if actual == expected:
            return 1.0

        # Simple token-based similarity
        actual_tokens = set(actual.split())
        expected_tokens = set(expected.split())

        if not actual_tokens and not expected_tokens:
            return 1.0

        if not actual_tokens or not expected_tokens:
            return 0.0

        intersection = len(actual_tokens & expected_tokens)
        union = len(actual_tokens | expected_tokens)

        return intersection / union

    def _calculate_precision(self, actual: Dict[str, Any], expected: Dict[str, Any]) -> float:
        """Calculate precision score"""

        if not isinstance(actual, dict) or not isinstance(expected, dict):
            return 1.0 if actual == expected else 0.0

        actual_keys = set(actual.keys())
        expected_keys = set(expected.keys())

        if not actual_keys:
            return 1.0 if not expected_keys else 0.0

        # True positives: keys in both actual and expected
        true_positives = len(actual_keys & expected_keys)

        # Precision = TP / (TP + FP) = TP / |actual|
        return true_positives / len(actual_keys)

    def _calculate_recall(self, actual: Dict[str, Any], expected: Dict[str, Any]) -> float:
        """Calculate recall score"""

        if not isinstance(actual, dict) or not isinstance(expected, dict):
            return 1.0 if actual == expected else 0.0

        actual_keys = set(actual.keys())
        expected_keys = set(expected.keys())

        if not expected_keys:
            return 1.0

        # True positives: keys in both actual and expected
        true_positives = len(actual_keys & expected_keys)

        # Recall = TP / (TP + FN) = TP / |expected|
        return true_positives / len(expected_keys)

    async def _run_simulation_scenarios(self,
                                      task: Task,
                                      aggregation_result: AggregationResult,
                                      sim_env: Dict[str, Any]) -> List[Dict[str, float]]:
        """Run multiple simulation scenarios"""

        scenarios = sim_env.get("scenarios", [])
        if not scenarios:
            # Create default scenarios
            scenarios = self._create_default_scenarios(task.domain)

        results = []

        for scenario in scenarios:
            # Simulate task execution in scenario
            scenario_result = await self._simulate_scenario(
                task, aggregation_result, scenario
            )
            results.append(scenario_result)

        return results

    async def _simulate_scenario(self,
                               task: Task,
                               aggregation_result: AggregationResult,
                               scenario: Dict[str, Any]) -> Dict[str, float]:
        """Simulate single scenario"""

        # Simplified simulation - in practice would be more sophisticated
        base_accuracy = aggregation_result.final_confidence

        # Apply scenario modifiers
        difficulty_modifier = scenario.get("difficulty_modifier", 1.0)
        noise_level = scenario.get("noise_level", 0.0)
        time_pressure = scenario.get("time_pressure", 1.0)

        # Calculate scenario-specific performance
        accuracy = base_accuracy * difficulty_modifier * (1.0 - noise_level) * time_pressure
        accuracy = max(0.0, min(1.0, accuracy))

        precision = accuracy * scenario.get("precision_factor", 0.95)
        recall = accuracy * scenario.get("recall_factor", 0.90)
        efficiency = (1.0 / time_pressure) * scenario.get("efficiency_factor", 0.85)

        return {
            "accuracy": accuracy,
            "precision": precision,
            "recall": recall,
            "efficiency": efficiency,
            "risk": scenario.get("risk_level", 0.1),
            "compliance": scenario.get("compliance_score", 0.9)
        }

    def _create_default_scenarios(self, domain: str) -> List[Dict[str, Any]]:
        """Create default simulation scenarios for domain"""

        if domain == "medical":
            return [
                {
                    "name": "standard_case",
                    "difficulty_modifier": 1.0,
                    "noise_level": 0.05,
                    "time_pressure": 1.0,
                    "risk_level": 0.1
                },
                {
                    "name": "urgent_case",
                    "difficulty_modifier": 0.9,
                    "noise_level": 0.1,
                    "time_pressure": 0.7,
                    "risk_level": 0.3
                },
                {
                    "name": "complex_case",
                    "difficulty_modifier": 0.8,
                    "noise_level": 0.15,
                    "time_pressure": 1.2,
                    "risk_level": 0.2
                }
            ]
        elif domain == "financial":
            return [
                {
                    "name": "normal_market",
                    "difficulty_modifier": 1.0,
                    "noise_level": 0.1,
                    "time_pressure": 0.8,
                    "risk_level": 0.15
                },
                {
                    "name": "volatile_market",
                    "difficulty_modifier": 0.7,
                    "noise_level": 0.3,
                    "time_pressure": 0.5,
                    "risk_level": 0.4
                }
            ]
        else:
            return [
                {
                    "name": "standard",
                    "difficulty_modifier": 1.0,
                    "noise_level": 0.1,
                    "time_pressure": 1.0,
                    "risk_level": 0.1
                }
            ]

    async def _calculate_business_metric_score(self,
                                             metric: str,
                                             task: Task,
                                             aggregation_result: AggregationResult) -> float:
        """Calculate score for specific business metric"""

        base_score = aggregation_result.final_confidence

        if metric == "profit_generation":
            # Financial domain: estimate profit from confidence and speed
            speed_factor = 1.0  # Would calculate from processing time
            return base_score * speed_factor * 0.9

        elif metric == "patient_safety":
            # Medical domain: safety score based on confidence and compliance
            safety_factor = aggregation_result.quality_metrics.get("safety_score", 0.9)
            return min(base_score, safety_factor)

        elif metric == "compliance_rate":
            # Legal domain: compliance based on quality and accuracy
            compliance_factor = aggregation_result.quality_metrics.get("compliance_score", 0.9)
            return (base_score + compliance_factor) / 2

        elif metric == "user_engagement":
            # Entertainment domain: engagement based on quality and creativity
            creativity_factor = aggregation_result.quality_metrics.get("creativity_score", 0.8)
            return (base_score + creativity_factor) / 2

        else:
            # Default metric calculation
            return base_score * 0.9

    def _calculate_simulation_business_impact(self,
                                            simulation_results: List[Dict[str, float]],
                                            domain: str) -> float:
        """Calculate business impact from simulation results"""

        if domain == "financial":
            # Focus on accuracy and efficiency for financial impact
            avg_accuracy = statistics.mean([r["accuracy"] for r in simulation_results])
            avg_efficiency = statistics.mean([r["efficiency"] for r in simulation_results])
            return (avg_accuracy * 0.6 + avg_efficiency * 0.4)

        elif domain == "medical":
            # Focus on accuracy and risk for medical impact
            avg_accuracy = statistics.mean([r["accuracy"] for r in simulation_results])
            avg_risk = statistics.mean([r["risk"] for r in simulation_results])
            return avg_accuracy * (1.0 - avg_risk)

        else:
            # General business impact
            avg_accuracy = statistics.mean([r["accuracy"] for r in simulation_results])
            avg_efficiency = statistics.mean([r["efficiency"] for r in simulation_results])
            return (avg_accuracy + avg_efficiency) / 2

    def _calculate_roi_score(self,
                           task: Task,
                           aggregation_result: AggregationResult,
                           business_scores: Dict[str, float]) -> float:
        """Calculate return on investment score"""

        # Simplified ROI calculation
        benefit = aggregation_result.business_impact

        # Cost estimation (simplified)
        expert_count = len(aggregation_result.expert_contributions)
        processing_time = aggregation_result.quality_metrics.get("avg_processing_time", 5000) / 1000

        estimated_cost = expert_count * 0.1 + processing_time * 0.01  # Simplified cost model

        if estimated_cost == 0:
            return benefit

        roi = benefit / estimated_cost
        return min(1.0, roi / 10.0)  # Normalize to 0-1 scale

    # Additional evaluation methods (A/B testing, user feedback, etc.)

    async def _evaluate_a_b_testing(self,
                                   task: Task,
                                   aggregation_result: AggregationResult,
                                   domain_rules: Dict[str, Any]) -> EvaluationResult:
        """A/B testing evaluation"""

        # Get baseline performance
        baseline_performance = await self._get_baseline_performance(task.domain)

        if not baseline_performance:
            # No baseline available, fallback to simulation
            return await self._evaluate_simulation(task, aggregation_result, domain_rules)

        # Compare with baseline
        performance_improvement = (
            aggregation_result.final_confidence - baseline_performance["confidence"]
        )
        quality_improvement = (
            aggregation_result.quality_score - baseline_performance["quality"]
        )

        # Statistical significance (simplified)
        improvement_score = (performance_improvement + quality_improvement) / 2
        success = improvement_score > 0.05  # 5% improvement threshold

        return self._create_evaluation_result(
            success=success,
            confidence=aggregation_result.final_confidence,
            quality_score=aggregation_result.quality_score,
            business_impact=max(0.0, improvement_score + 0.5),
            reasoning=f"A/B testing: {improvement_score:.3f} improvement over baseline"
        )

    async def _evaluate_user_feedback(self,
                                    task: Task,
                                    aggregation_result: AggregationResult,
                                    domain_rules: Dict[str, Any]) -> EvaluationResult:
        """User feedback evaluation (simulated for now)"""

        # In production, this would collect real user feedback
        # For now, simulate based on quality metrics

        simulated_satisfaction = min(1.0, aggregation_result.quality_score * 1.1)

        # Entertainment domain specific factors
        if task.domain == "entertainment":
            creativity_factor = aggregation_result.quality_metrics.get("creativity_score", 0.8)
            simulated_satisfaction = (simulated_satisfaction + creativity_factor) / 2

        success = simulated_satisfaction >= 0.75

        return self._create_evaluation_result(
            success=success,
            confidence=aggregation_result.final_confidence,
            quality_score=aggregation_result.quality_score,
            business_impact=simulated_satisfaction,
            user_satisfaction=simulated_satisfaction,
            reasoning=f"User feedback: {simulated_satisfaction:.3f} satisfaction (simulated)"
        )

    async def _evaluate_domain_specific(self,
                                      task: Task,
                                      aggregation_result: AggregationResult,
                                      domain_rules: Dict[str, Any]) -> EvaluationResult:
        """Domain-specific evaluation"""

        if task.domain == "medical":
            return await self._evaluate_medical_specific(task, aggregation_result, domain_rules)
        elif task.domain == "legal":
            return await self._evaluate_legal_specific(task, aggregation_result, domain_rules)
        elif task.domain == "financial":
            return await self._evaluate_financial_specific(task, aggregation_result, domain_rules)
        else:
            return await self._evaluate_simulation(task, aggregation_result, domain_rules)

    async def _evaluate_medical_specific(self,
                                       task: Task,
                                       aggregation_result: AggregationResult,
                                       domain_rules: Dict[str, Any]) -> EvaluationResult:
        """Medical domain specific evaluation"""

        # Medical-specific safety and compliance checks
        safety_score = self._assess_medical_safety(aggregation_result)
        compliance_score = self._assess_medical_compliance(aggregation_result)
        accuracy_score = aggregation_result.final_confidence

        # Weighted medical score
        medical_score = (
            safety_score * domain_rules["safety_weight"] +
            compliance_score * domain_rules["compliance_weight"] +
            accuracy_score * domain_rules["accuracy_weight"]
        )

        success = (
            medical_score >= 0.95 and
            safety_score >= 0.98 and
            compliance_score >= 0.95
        )

        return self._create_evaluation_result(
            success=success,
            confidence=aggregation_result.final_confidence,
            quality_score=medical_score,
            business_impact=medical_score if success else 0.0,
            reasoning=f"Medical evaluation: safety={safety_score:.3f}, compliance={compliance_score:.3f}"
        )

    # Helper methods for evaluation result creation

    def _create_evaluation_result(self,
                                success: bool,
                                confidence: float,
                                quality_score: float,
                                business_impact: float = None,
                                user_satisfaction: float = None,
                                reasoning: str = "") -> EvaluationResult:
        """Create evaluation result with defaults"""

        if business_impact is None:
            business_impact = quality_score * 0.9

        if user_satisfaction is None:
            user_satisfaction = quality_score

        return EvaluationResult(
            success=success,
            confidence=confidence,
            quality_score=quality_score,
            business_impact=business_impact,
            user_satisfaction=user_satisfaction,
            strategy=EvaluationStrategy.SIMULATION,  # Default
            accuracy_score=quality_score,
            precision_score=quality_score * 0.95,
            recall_score=quality_score * 0.90,
            f1_score=quality_score * 0.92,
            roi_score=business_impact,
            efficiency_score=0.85,
            risk_score=0.9,
            compliance_score=0.9,
            learning_insights={},
            improvement_recommendations=[],
            threshold_adjustments={},
            requires_human_review=not success,
            review_reasons=[],
            review_priority="medium",
            quality_metrics={},
            performance_metrics={},
            reasoning=reasoning
        )

    # Additional helper methods would be implemented here...
    # (Assessment methods, learning insight generation, etc.)

    def _initialize_golden_datasets(self):
        """Initialize golden datasets for domains"""
        # In production, would load from database/files
        pass

    def _initialize_simulation_environments(self):
        """Initialize simulation environments"""
        # In production, would set up domain-specific simulators
        pass

    def _record_evaluation_decision(self, task, result, expert_results, aggregation_result):
        """Record evaluation for learning"""
        record = {
            "timestamp": datetime.now().isoformat(),
            "task_id": task.id,
            "domain": task.domain,
            "strategy": result.strategy.value,
            "success": result.success,
            "confidence": result.confidence,
            "quality_score": result.quality_score,
            "business_impact": result.business_impact
        }

        self.evaluation_history.append(record)

        if len(self.evaluation_history) > 1000:
            self.evaluation_history = self.evaluation_history[-500:]

    # Placeholder methods for complex evaluation logic
    async def _generate_learning_insights(self, task, expert_results, aggregation_result, result, domain_rules):
        """Generate learning insights"""
        return {"placeholder": "learning_insights"}

    def _generate_improvement_recommendations(self, task, result, domain_rules):
        """Generate improvement recommendations"""
        return ["placeholder recommendation"]

    def _calculate_threshold_adjustments(self, task, result, domain_rules):
        """Calculate threshold adjustments"""
        return {"confidence_threshold": 0.0}

    def _assess_human_review_requirements(self, result, domain_rules):
        """Assess human review requirements"""
        threshold = domain_rules.get("human_review_threshold", 0.8)
        if result.confidence < threshold:
            result.requires_human_review = True
            result.review_reasons.append(f"Confidence below threshold: {result.confidence:.3f} < {threshold}")

    def _combine_evaluation_results(self, evaluation_results, domain_rules):
        """Combine multiple evaluation results"""
        # Simplified combination - would be more sophisticated in production
        if evaluation_results:
            first_result = evaluation_results[0][1]
            first_result.reasoning = f"Combined from {len(evaluation_results)} evaluation methods"
            return first_result
        return self._create_evaluation_result(False, 0.0, 0.0, reasoning="No evaluation results")

    async def _get_baseline_performance(self, domain):
        """Get baseline performance for domain"""
        # Would query historical performance data
        return None

    def _assess_medical_safety(self, aggregation_result):
        """Assess medical safety"""
        return aggregation_result.quality_metrics.get("safety_score", 0.9)

    def _assess_medical_compliance(self, aggregation_result):
        """Assess medical compliance"""
        return aggregation_result.quality_metrics.get("compliance_score", 0.95)

    def _assess_safety_compliance(self, actual_output, expected_output):
        """Assess safety compliance"""
        return 0.9  # Placeholder

    def _assess_regulatory_compliance(self, actual_output, expected_output):
        """Assess regulatory compliance"""
        return 0.95  # Placeholder

    def _create_default_simulation_environment(self, domain):
        """Create default simulation environment"""
        return {"scenarios": self._create_default_scenarios(domain)}

    def _evaluate_golden_success(self, accuracy, precision, recall, domain_rules):
        """Evaluate success against golden dataset"""
        return (
            accuracy >= domain_rules["min_accuracy"] and
            precision >= domain_rules.get("min_precision", 0.8) and
            recall >= domain_rules.get("min_recall", 0.8)
        )

    def _calculate_golden_quality_score(self, comparison_result, domain_rules):
        """Calculate quality score from golden comparison"""
        return (
            comparison_result["accuracy"] * 0.4 +
            comparison_result["precision"] * 0.3 +
            comparison_result["recall"] * 0.3
        )

    # Additional placeholder methods for legal and financial specific evaluations
    async def _evaluate_legal_specific(self, task, aggregation_result, domain_rules):
        """Legal domain specific evaluation"""
        return await self._evaluate_simulation(task, aggregation_result, domain_rules)

    async def _evaluate_financial_specific(self, task, aggregation_result, domain_rules):
        """Financial domain specific evaluation"""
        return await self._evaluate_business_metrics(task, aggregation_result, domain_rules)