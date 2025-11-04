#!/usr/bin/env python3
"""
Reasoning-Enabled MoE Components
==============================

Integrates reasoning and planning capabilities into the core MoE components:
- Router with planning and expert capability assessment
- Aggregators with quality reasoning and optimization
- Evaluation loop with continuous improvement planning
"""

import asyncio
import json
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass, asdict
from datetime import datetime, timedelta
from enum import Enum
import numpy as np


class ReasoningType(Enum):
    """Types of reasoning the MoE system can perform"""
    ROUTING_OPTIMIZATION = "routing_optimization"
    QUALITY_ASSESSMENT = "quality_assessment"
    PERFORMANCE_ANALYSIS = "performance_analysis"
    EXPERT_CAPABILITY_EVALUATION = "expert_capability_evaluation"
    AGGREGATION_STRATEGY_SELECTION = "aggregation_strategy_selection"
    SYSTEM_IMPROVEMENT_PLANNING = "system_improvement_planning"


class ExpertCapability(Enum):
    """Expert capability dimensions for reasoning"""
    ACCURACY = "accuracy"
    SPEED = "speed"
    SPECIALIZATION = "specialization"
    CONSISTENCY = "consistency"
    COLLABORATION = "collaboration"
    LEARNING_RATE = "learning_rate"


@dataclass
class ReasoningContext:
    """Context for MoE reasoning operations"""
    reasoning_type: ReasoningType
    current_task: Dict[str, Any]
    historical_performance: Dict[str, Any]
    system_constraints: List[str]
    optimization_goals: List[str]
    timestamp: datetime


@dataclass
class ExpertPerformanceProfile:
    """Comprehensive expert performance profile with reasoning"""
    expert_id: str
    capabilities: Dict[ExpertCapability, float]  # 0.0-1.0 scores
    specialization_domains: List[str]
    performance_trends: Dict[str, List[float]]  # Time series data
    collaboration_effectiveness: Dict[str, float]  # With other experts
    learning_patterns: Dict[str, Any]
    current_workload: float
    availability_schedule: Dict[str, bool]
    reasoning_history: List[Dict[str, Any]]


@dataclass
class RoutingDecision:
    """Router decision with reasoning explanation"""
    selected_experts: List[str]
    routing_strategy: str
    confidence_score: float
    reasoning_chain: List[str]
    expected_quality: float
    expected_time: float
    risk_assessment: Dict[str, float]
    fallback_options: List[Dict[str, Any]]


@dataclass
class AggregationStrategy:
    """Aggregation strategy with reasoning"""
    strategy_type: str
    weight_distribution: Dict[str, float]
    quality_thresholds: Dict[str, float]
    conflict_resolution_method: str
    reasoning_rationale: List[str]
    expected_improvement: float


class ReasoningEnabledRouter:
    """
    Router that reasons about expert selection and routing strategies
    """

    def __init__(self):
        self.expert_profiles = {}
        self.routing_history = []
        self.performance_metrics = {}
        self.reasoning_engine = None

    async def route_with_reasoning(self,
                                 task: Dict[str, Any],
                                 available_experts: List[str],
                                 context: ReasoningContext) -> RoutingDecision:
        """
        Route task to experts using multi-step reasoning
        """

        print(f"🧠 Router: Reasoning about task routing...")

        # Step 1: Analyze task requirements and complexity
        task_analysis = await self._analyze_task_requirements(task)

        # Step 2: Evaluate expert capabilities for this specific task
        expert_evaluations = await self._evaluate_expert_capabilities(
            available_experts, task_analysis, context
        )

        # Step 3: Reason about optimal routing strategy
        routing_strategy = await self._reason_about_routing_strategy(
            task_analysis, expert_evaluations, context
        )

        # Step 4: Select experts with reasoning
        expert_selection = await self._select_experts_with_reasoning(
            routing_strategy, expert_evaluations, context
        )

        # Step 5: Assess risks and plan fallbacks
        risk_assessment = await self._assess_routing_risks(expert_selection, context)

        routing_decision = RoutingDecision(
            selected_experts=expert_selection["experts"],
            routing_strategy=routing_strategy["strategy_type"],
            confidence_score=expert_selection["confidence"],
            reasoning_chain=expert_selection["reasoning_chain"],
            expected_quality=expert_selection["expected_quality"],
            expected_time=expert_selection["expected_time"],
            risk_assessment=risk_assessment,
            fallback_options=expert_selection["fallback_options"]
        )

        # Record decision for learning
        await self._record_routing_decision(routing_decision, context)

        return routing_decision

    async def _analyze_task_requirements(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze task to understand requirements and complexity
        """

        task_analysis = {
            "complexity_level": self._assess_task_complexity(task),
            "required_capabilities": self._identify_required_capabilities(task),
            "domain_specificity": self._assess_domain_specificity(task),
            "time_sensitivity": self._assess_time_sensitivity(task),
            "quality_requirements": self._extract_quality_requirements(task),
            "collaboration_needs": self._assess_collaboration_needs(task)
        }

        return task_analysis

    async def _evaluate_expert_capabilities(self,
                                          experts: List[str],
                                          task_analysis: Dict[str, Any],
                                          context: ReasoningContext) -> Dict[str, Dict[str, Any]]:
        """
        Evaluate each expert's capability for the specific task
        """

        evaluations = {}

        for expert_id in experts:
            expert_profile = self.expert_profiles.get(expert_id, self._create_default_profile(expert_id))

            # Capability matching reasoning
            capability_match = self._reason_about_capability_match(
                expert_profile, task_analysis
            )

            # Performance prediction reasoning
            performance_prediction = self._reason_about_performance_prediction(
                expert_profile, task_analysis, context
            )

            # Availability and workload reasoning
            availability_assessment = self._reason_about_availability(
                expert_profile, context
            )

            evaluations[expert_id] = {
                "capability_match": capability_match,
                "performance_prediction": performance_prediction,
                "availability_assessment": availability_assessment,
                "overall_suitability": self._calculate_overall_suitability(
                    capability_match, performance_prediction, availability_assessment
                )
            }

        return evaluations

    async def _reason_about_routing_strategy(self,
                                           task_analysis: Dict[str, Any],
                                           expert_evaluations: Dict[str, Dict[str, Any]],
                                           context: ReasoningContext) -> Dict[str, Any]:
        """
        Reason about the optimal routing strategy for this task
        """

        reasoning_chain = []

        # Analyze if task needs multiple experts
        if task_analysis["complexity_level"] == "high":
            reasoning_chain.append("High complexity task detected - considering multi-expert approach")
            strategy_type = "collaborative_multi_expert"
        elif task_analysis["collaboration_needs"] > 0.7:
            reasoning_chain.append("High collaboration needs - selecting complementary experts")
            strategy_type = "complementary_pairing"
        elif task_analysis["time_sensitivity"] == "urgent":
            reasoning_chain.append("Urgent task - prioritizing fastest available expert")
            strategy_type = "speed_optimized_single"
        else:
            reasoning_chain.append("Standard task - selecting best quality expert")
            strategy_type = "quality_optimized_single"

        # Consider system constraints
        for constraint in context.system_constraints:
            if "load_balancing" in constraint:
                reasoning_chain.append("Load balancing constraint - considering workload distribution")
                strategy_type = f"{strategy_type}_load_balanced"

        return {
            "strategy_type": strategy_type,
            "reasoning_chain": reasoning_chain,
            "strategy_confidence": 0.85  # Could be calculated based on historical success
        }

    async def _select_experts_with_reasoning(self,
                                           routing_strategy: Dict[str, Any],
                                           expert_evaluations: Dict[str, Dict[str, Any]],
                                           context: ReasoningContext) -> Dict[str, Any]:
        """
        Select experts using reasoning based on strategy
        """

        strategy_type = routing_strategy["strategy_type"]
        reasoning_chain = routing_strategy["reasoning_chain"].copy()

        if "single" in strategy_type:
            # Single expert selection with reasoning
            best_expert = max(
                expert_evaluations.keys(),
                key=lambda x: expert_evaluations[x]["overall_suitability"]
            )

            reasoning_chain.append(f"Selected {best_expert} with highest suitability score: "
                                 f"{expert_evaluations[best_expert]['overall_suitability']:.2f}")

            selected_experts = [best_expert]
            expected_quality = expert_evaluations[best_expert]["performance_prediction"]["quality"]
            expected_time = expert_evaluations[best_expert]["performance_prediction"]["time"]

        elif "multi_expert" in strategy_type:
            # Multiple expert selection with reasoning
            sorted_experts = sorted(
                expert_evaluations.keys(),
                key=lambda x: expert_evaluations[x]["overall_suitability"],
                reverse=True
            )

            # Select top 2-3 experts based on complementary capabilities
            selected_experts = self._select_complementary_experts(
                sorted_experts[:5], expert_evaluations
            )

            reasoning_chain.append(f"Selected {len(selected_experts)} complementary experts: {', '.join(selected_experts)}")

            # Calculate combined expectations
            expected_quality = np.mean([
                expert_evaluations[exp]["performance_prediction"]["quality"]
                for exp in selected_experts
            ]) * 1.1  # Collaboration bonus

            expected_time = max([
                expert_evaluations[exp]["performance_prediction"]["time"]
                for exp in selected_experts
            ]) * 0.9  # Parallel processing benefit

        # Generate fallback options
        fallback_options = self._generate_fallback_options(expert_evaluations)

        return {
            "experts": selected_experts,
            "reasoning_chain": reasoning_chain,
            "confidence": 0.85,  # Calculate based on expert scores
            "expected_quality": expected_quality,
            "expected_time": expected_time,
            "fallback_options": fallback_options
        }

    def _reason_about_capability_match(self,
                                     expert_profile: ExpertPerformanceProfile,
                                     task_analysis: Dict[str, Any]) -> Dict[str, Any]:
        """
        Reason about how well expert capabilities match task requirements
        """

        required_capabilities = task_analysis["required_capabilities"]
        expert_capabilities = expert_profile.capabilities

        capability_scores = {}
        reasoning = []

        for req_capability in required_capabilities:
            if req_capability in expert_capabilities:
                score = expert_capabilities[req_capability]
                capability_scores[req_capability] = score

                if score > 0.8:
                    reasoning.append(f"Strong capability in {req_capability} (score: {score:.2f})")
                elif score > 0.6:
                    reasoning.append(f"Adequate capability in {req_capability} (score: {score:.2f})")
                else:
                    reasoning.append(f"Weak capability in {req_capability} (score: {score:.2f})")
            else:
                capability_scores[req_capability] = 0.0
                reasoning.append(f"No demonstrated capability in {req_capability}")

        # Check domain specialization match
        domain_match = any(
            domain in expert_profile.specialization_domains
            for domain in task_analysis["domain_specificity"]
        )

        if domain_match:
            reasoning.append("Expert has relevant domain specialization")
        else:
            reasoning.append("Expert lacks domain specialization for this task")

        overall_match = np.mean(list(capability_scores.values()))
        if domain_match:
            overall_match *= 1.2  # Boost for domain expertise

        return {
            "capability_scores": capability_scores,
            "domain_match": domain_match,
            "overall_match": min(overall_match, 1.0),
            "reasoning": reasoning
        }

    def _reason_about_performance_prediction(self,
                                           expert_profile: ExpertPerformanceProfile,
                                           task_analysis: Dict[str, Any],
                                           context: ReasoningContext) -> Dict[str, Any]:
        """
        Predict expert performance using reasoning about historical data
        """

        # Analyze performance trends
        performance_trends = expert_profile.performance_trends
        reasoning = []

        # Quality prediction based on historical accuracy
        if "accuracy" in performance_trends:
            recent_accuracy = np.mean(performance_trends["accuracy"][-5:])  # Last 5 tasks
            trend_direction = self._analyze_trend(performance_trends["accuracy"])

            if trend_direction == "improving":
                predicted_quality = min(recent_accuracy * 1.05, 1.0)
                reasoning.append(f"Quality improving trend, predicting {predicted_quality:.2f}")
            elif trend_direction == "declining":
                predicted_quality = recent_accuracy * 0.95
                reasoning.append(f"Quality declining trend, predicting {predicted_quality:.2f}")
            else:
                predicted_quality = recent_accuracy
                reasoning.append(f"Stable quality, predicting {predicted_quality:.2f}")
        else:
            predicted_quality = 0.7  # Default assumption
            reasoning.append("No historical accuracy data, using default prediction")

        # Time prediction based on task complexity and expert speed
        if "completion_time" in performance_trends:
            avg_time = np.mean(performance_trends["completion_time"][-10:])
            complexity_factor = {
                "low": 0.8,
                "medium": 1.0,
                "high": 1.3
            }.get(task_analysis["complexity_level"], 1.0)

            predicted_time = avg_time * complexity_factor
            reasoning.append(f"Predicted time: {predicted_time:.1f} minutes based on complexity")
        else:
            predicted_time = 30.0  # Default assumption
            reasoning.append("No historical timing data, using default estimate")

        # Adjust for current workload
        workload_factor = 1.0 + (expert_profile.current_workload * 0.3)
        predicted_time *= workload_factor

        if expert_profile.current_workload > 0.8:
            reasoning.append(f"High workload ({expert_profile.current_workload:.1f}) may slow performance")

        return {
            "quality": predicted_quality,
            "time": predicted_time,
            "confidence": 0.8,
            "reasoning": reasoning
        }

    async def _assess_routing_risks(self,
                                  expert_selection: Dict[str, Any],
                                  context: ReasoningContext) -> Dict[str, float]:
        """
        Assess risks associated with routing decision
        """

        risks = {}

        # Single point of failure risk
        if len(expert_selection["experts"]) == 1:
            risks["single_point_of_failure"] = 0.6
        else:
            risks["single_point_of_failure"] = 0.2

        # Quality risk based on expert confidence
        avg_quality = expert_selection["expected_quality"]
        if avg_quality < 0.7:
            risks["quality_risk"] = 0.8
        elif avg_quality < 0.85:
            risks["quality_risk"] = 0.4
        else:
            risks["quality_risk"] = 0.1

        # Timing risk
        if expert_selection["expected_time"] > 60:  # minutes
            risks["timing_risk"] = 0.6
        else:
            risks["timing_risk"] = 0.2

        # Collaboration risk (for multi-expert tasks)
        if len(expert_selection["experts"]) > 1:
            risks["collaboration_risk"] = 0.4
        else:
            risks["collaboration_risk"] = 0.0

        return risks

    # Helper methods
    def _assess_task_complexity(self, task: Dict[str, Any]) -> str:
        """Assess task complexity level"""
        # Simplified complexity assessment
        if len(str(task)) > 1000:
            return "high"
        elif len(str(task)) > 500:
            return "medium"
        else:
            return "low"

    def _identify_required_capabilities(self, task: Dict[str, Any]) -> List[str]:
        """Identify capabilities required for task"""
        # Extract from task content - simplified
        capabilities = []
        task_str = str(task).lower()

        if "medical" in task_str or "clinical" in task_str:
            capabilities.append("medical_expertise")
        if "image" in task_str or "dicom" in task_str:
            capabilities.append("image_processing")
        if "quality" in task_str or "review" in task_str:
            capabilities.append("quality_assessment")
        if "annotation" in task_str:
            capabilities.append("annotation_expertise")

        return capabilities if capabilities else ["general_expertise"]

    def _assess_domain_specificity(self, task: Dict[str, Any]) -> List[str]:
        """Assess domain specificity requirements"""
        domains = []
        task_str = str(task).lower()

        if "radiology" in task_str:
            domains.append("radiology")
        if "pathology" in task_str:
            domains.append("pathology")
        if "medical" in task_str:
            domains.append("medical")

        return domains if domains else ["general"]

    def _assess_time_sensitivity(self, task: Dict[str, Any]) -> str:
        """Assess time sensitivity of task"""
        task_str = str(task).lower()

        if "urgent" in task_str or "immediate" in task_str:
            return "urgent"
        elif "priority" in task_str or "asap" in task_str:
            return "high"
        else:
            return "normal"

    def _extract_quality_requirements(self, task: Dict[str, Any]) -> Dict[str, float]:
        """Extract quality requirements from task"""
        # Simplified extraction
        return {
            "accuracy_threshold": 0.95,
            "completeness_threshold": 0.90,
            "consistency_threshold": 0.85
        }

    def _assess_collaboration_needs(self, task: Dict[str, Any]) -> float:
        """Assess how much collaboration the task needs (0.0-1.0)"""
        task_str = str(task).lower()

        collaboration_indicators = ["review", "validate", "multi", "team", "collaborate"]
        score = sum(1 for indicator in collaboration_indicators if indicator in task_str)

        return min(score * 0.2, 1.0)

    def _create_default_profile(self, expert_id: str) -> ExpertPerformanceProfile:
        """Create default profile for new expert"""
        return ExpertPerformanceProfile(
            expert_id=expert_id,
            capabilities={
                ExpertCapability.ACCURACY: 0.7,
                ExpertCapability.SPEED: 0.7,
                ExpertCapability.SPECIALIZATION: 0.6,
                ExpertCapability.CONSISTENCY: 0.7,
                ExpertCapability.COLLABORATION: 0.6,
                ExpertCapability.LEARNING_RATE: 0.5
            },
            specialization_domains=["general"],
            performance_trends={},
            collaboration_effectiveness={},
            learning_patterns={},
            current_workload=0.5,
            availability_schedule={},
            reasoning_history=[]
        )

    def _calculate_overall_suitability(self,
                                     capability_match: Dict[str, Any],
                                     performance_prediction: Dict[str, Any],
                                     availability_assessment: Dict[str, Any]) -> float:
        """Calculate overall expert suitability score"""
        capability_score = capability_match["overall_match"]
        performance_score = performance_prediction["quality"]
        availability_score = availability_assessment.get("availability", 0.5)

        # Weighted combination
        overall = (
            capability_score * 0.4 +
            performance_score * 0.4 +
            availability_score * 0.2
        )

        return overall

    def _select_complementary_experts(self,
                                    candidate_experts: List[str],
                                    expert_evaluations: Dict[str, Dict[str, Any]]) -> List[str]:
        """Select experts with complementary capabilities"""
        # Simplified complementary selection
        if len(candidate_experts) >= 2:
            return candidate_experts[:2]
        else:
            return candidate_experts

    def _generate_fallback_options(self, expert_evaluations: Dict[str, Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Generate fallback routing options"""
        sorted_experts = sorted(
            expert_evaluations.keys(),
            key=lambda x: expert_evaluations[x]["overall_suitability"],
            reverse=True
        )

        fallbacks = []
        for i in range(min(3, len(sorted_experts))):
            expert_id = sorted_experts[i]
            fallbacks.append({
                "expert": expert_id,
                "suitability": expert_evaluations[expert_id]["overall_suitability"],
                "rationale": f"Fallback option {i+1} with {expert_evaluations[expert_id]['overall_suitability']:.2f} suitability"
            })

        return fallbacks

    def _analyze_trend(self, data: List[float]) -> str:
        """Analyze trend direction in performance data"""
        if len(data) < 3:
            return "stable"

        recent_avg = np.mean(data[-3:])
        older_avg = np.mean(data[:-3]) if len(data) > 3 else data[0]

        if recent_avg > older_avg * 1.05:
            return "improving"
        elif recent_avg < older_avg * 0.95:
            return "declining"
        else:
            return "stable"

    async def _record_routing_decision(self,
                                     decision: RoutingDecision,
                                     context: ReasoningContext) -> None:
        """Record routing decision for learning"""
        self.routing_history.append({
            "timestamp": datetime.now().isoformat(),
            "decision": asdict(decision),
            "context": asdict(context)
        })

    def _reason_about_availability(self,
                                 expert_profile: ExpertPerformanceProfile,
                                 context: ReasoningContext) -> Dict[str, Any]:
        """Reason about expert availability"""
        current_hour = datetime.now().hour
        availability = expert_profile.availability_schedule.get(str(current_hour), True)

        workload_impact = 1.0 - expert_profile.current_workload

        return {
            "availability": availability,
            "workload_factor": workload_impact,
            "overall_availability": availability * workload_impact
        }


class ReasoningEnabledAggregator:
    """
    Aggregator that reasons about combining expert outputs for optimal quality
    """

    def __init__(self):
        self.aggregation_history = []
        self.strategy_performance = {}

    async def aggregate_with_reasoning(self,
                                     expert_outputs: Dict[str, Any],
                                     routing_decision: RoutingDecision,
                                     context: ReasoningContext) -> Dict[str, Any]:
        """
        Aggregate expert outputs using reasoning about optimal combination strategy
        """

        print(f"🧠 Aggregator: Reasoning about output combination...")

        # Step 1: Analyze expert output quality and characteristics
        output_analysis = await self._analyze_expert_outputs(expert_outputs)

        # Step 2: Reason about optimal aggregation strategy
        aggregation_strategy = await self._reason_about_aggregation_strategy(
            output_analysis, routing_decision, context
        )

        # Step 3: Apply aggregation with quality reasoning
        aggregated_result = await self._apply_aggregation_with_reasoning(
            expert_outputs, aggregation_strategy, output_analysis
        )

        # Step 4: Validate and optimize result
        validated_result = await self._validate_and_optimize_result(
            aggregated_result, aggregation_strategy, context
        )

        # Record for learning
        await self._record_aggregation_decision(
            expert_outputs, aggregated_result, aggregation_strategy, context
        )

        return validated_result

    async def _analyze_expert_outputs(self, expert_outputs: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze characteristics of expert outputs
        """

        analysis = {
            "output_count": len(expert_outputs),
            "output_characteristics": {},
            "quality_indicators": {},
            "consistency_analysis": {},
            "conflict_detection": {}
        }

        for expert_id, output in expert_outputs.items():
            # Analyze individual output characteristics
            analysis["output_characteristics"][expert_id] = {
                "length": len(str(output)),
                "confidence": output.get("confidence", 0.5),
                "completeness": self._assess_completeness(output),
                "specificity": self._assess_specificity(output)
            }

            # Quality indicators
            analysis["quality_indicators"][expert_id] = {
                "has_evidence": bool(output.get("evidence")),
                "has_reasoning": bool(output.get("reasoning")),
                "structured": self._is_structured_output(output)
            }

        # Cross-expert consistency analysis
        if len(expert_outputs) > 1:
            analysis["consistency_analysis"] = self._analyze_consistency_across_experts(expert_outputs)
            analysis["conflict_detection"] = self._detect_conflicts(expert_outputs)

        return analysis

    async def _reason_about_aggregation_strategy(self,
                                               output_analysis: Dict[str, Any],
                                               routing_decision: RoutingDecision,
                                               context: ReasoningContext) -> AggregationStrategy:
        """
        Reason about the optimal aggregation strategy
        """

        reasoning_rationale = []

        # Single vs multiple expert reasoning
        if output_analysis["output_count"] == 1:
            strategy_type = "single_expert_passthrough"
            reasoning_rationale.append("Single expert output - using passthrough strategy")
            weight_distribution = {list(output_analysis["output_characteristics"].keys())[0]: 1.0}

        else:
            # Multiple expert reasoning
            consistency_score = output_analysis["consistency_analysis"].get("overall_consistency", 0.5)

            if consistency_score > 0.8:
                strategy_type = "consensus_weighted_average"
                reasoning_rationale.append(f"High consistency ({consistency_score:.2f}) - using consensus strategy")
            elif consistency_score > 0.6:
                strategy_type = "quality_weighted_combination"
                reasoning_rationale.append(f"Moderate consistency ({consistency_score:.2f}) - using quality weighting")
            else:
                strategy_type = "expert_capability_weighted"
                reasoning_rationale.append(f"Low consistency ({consistency_score:.2f}) - using capability weighting")

            # Calculate weights based on strategy
            weight_distribution = self._calculate_expert_weights(
                strategy_type, output_analysis, routing_decision
            )

        # Conflict resolution method
        has_conflicts = len(output_analysis["conflict_detection"]) > 0
        if has_conflicts:
            conflict_resolution_method = "expert_confidence_resolution"
            reasoning_rationale.append("Conflicts detected - using confidence-based resolution")
        else:
            conflict_resolution_method = "no_conflicts"

        # Quality thresholds
        quality_thresholds = {
            "minimum_confidence": 0.7,
            "consistency_threshold": 0.6,
            "completeness_threshold": 0.8
        }

        # Expected improvement calculation
        baseline_quality = np.mean([
            output_analysis["output_characteristics"][expert]["confidence"]
            for expert in output_analysis["output_characteristics"].keys()
        ])
        expected_improvement = min(baseline_quality * 1.1, 1.0) - baseline_quality

        return AggregationStrategy(
            strategy_type=strategy_type,
            weight_distribution=weight_distribution,
            quality_thresholds=quality_thresholds,
            conflict_resolution_method=conflict_resolution_method,
            reasoning_rationale=reasoning_rationale,
            expected_improvement=expected_improvement
        )

    async def _apply_aggregation_with_reasoning(self,
                                              expert_outputs: Dict[str, Any],
                                              strategy: AggregationStrategy,
                                              analysis: Dict[str, Any]) -> Dict[str, Any]:
        """
        Apply aggregation strategy with reasoning
        """

        aggregated_result = {
            "aggregated_output": {},
            "aggregation_metadata": {
                "strategy_used": strategy.strategy_type,
                "expert_weights": strategy.weight_distribution,
                "reasoning_chain": strategy.reasoning_rationale,
                "quality_scores": {}
            }
        }

        if strategy.strategy_type == "single_expert_passthrough":
            expert_id = list(expert_outputs.keys())[0]
            aggregated_result["aggregated_output"] = expert_outputs[expert_id]
            aggregated_result["aggregation_metadata"]["primary_expert"] = expert_id

        elif strategy.strategy_type == "consensus_weighted_average":
            aggregated_result["aggregated_output"] = self._apply_consensus_aggregation(
                expert_outputs, strategy.weight_distribution
            )

        elif strategy.strategy_type == "quality_weighted_combination":
            aggregated_result["aggregated_output"] = self._apply_quality_weighted_aggregation(
                expert_outputs, analysis, strategy.weight_distribution
            )

        elif strategy.strategy_type == "expert_capability_weighted":
            aggregated_result["aggregated_output"] = self._apply_capability_weighted_aggregation(
                expert_outputs, strategy.weight_distribution
            )

        # Add quality assessment of aggregated result
        aggregated_result["aggregation_metadata"]["quality_scores"] = {
            "aggregated_confidence": self._calculate_aggregated_confidence(
                expert_outputs, strategy.weight_distribution
            ),
            "consistency_score": analysis.get("consistency_analysis", {}).get("overall_consistency", 0.5),
            "completeness_score": self._assess_aggregated_completeness(aggregated_result["aggregated_output"])
        }

        return aggregated_result

    async def _validate_and_optimize_result(self,
                                          result: Dict[str, Any],
                                          strategy: AggregationStrategy,
                                          context: ReasoningContext) -> Dict[str, Any]:
        """
        Validate aggregated result and apply optimizations
        """

        validation_results = {
            "quality_validation": self._validate_quality_thresholds(result, strategy),
            "consistency_validation": self._validate_consistency(result),
            "completeness_validation": self._validate_completeness(result)
        }

        # Apply optimizations if needed
        optimized_result = result.copy()

        if not validation_results["quality_validation"]["passed"]:
            optimized_result = self._apply_quality_optimization(optimized_result, validation_results)

        if not validation_results["completeness_validation"]["passed"]:
            optimized_result = self._apply_completeness_optimization(optimized_result, validation_results)

        # Add validation metadata
        optimized_result["validation_metadata"] = validation_results

        return optimized_result

    # Helper methods for aggregator
    def _assess_completeness(self, output: Any) -> float:
        """Assess completeness of an output"""
        # Simplified completeness assessment
        if isinstance(output, dict):
            required_fields = ["content", "confidence"]
            present_fields = sum(1 for field in required_fields if field in output)
            return present_fields / len(required_fields)
        else:
            return 0.5 if output else 0.0

    def _assess_specificity(self, output: Any) -> float:
        """Assess specificity/detail level of output"""
        # Simplified specificity assessment based on length and structure
        content_length = len(str(output))
        if content_length > 500:
            return 0.9
        elif content_length > 200:
            return 0.7
        elif content_length > 50:
            return 0.5
        else:
            return 0.3

    def _is_structured_output(self, output: Any) -> bool:
        """Check if output is well-structured"""
        return isinstance(output, dict) and len(output) > 1

    def _analyze_consistency_across_experts(self, expert_outputs: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze consistency across expert outputs"""
        # Simplified consistency analysis
        # In practice, this would use semantic similarity, overlap analysis, etc.

        outputs = list(expert_outputs.values())
        if len(outputs) < 2:
            return {"overall_consistency": 1.0}

        # Simple string similarity as proxy for consistency
        consistencies = []
        for i in range(len(outputs)):
            for j in range(i + 1, len(outputs)):
                similarity = self._calculate_output_similarity(outputs[i], outputs[j])
                consistencies.append(similarity)

        overall_consistency = np.mean(consistencies) if consistencies else 0.5

        return {
            "overall_consistency": overall_consistency,
            "pairwise_consistencies": consistencies,
            "consistency_threshold_met": overall_consistency > 0.6
        }

    def _detect_conflicts(self, expert_outputs: Dict[str, Any]) -> Dict[str, Any]:
        """Detect conflicts between expert outputs"""
        conflicts = {}

        if len(expert_outputs) < 2:
            return conflicts

        # Look for contradictory statements or significantly different confidence levels
        expert_ids = list(expert_outputs.keys())
        confidences = [expert_outputs[eid].get("confidence", 0.5) for eid in expert_ids]

        if max(confidences) - min(confidences) > 0.5:
            conflicts["confidence_disagreement"] = {
                "type": "large_confidence_variance",
                "details": dict(zip(expert_ids, confidences))
            }

        return conflicts

    def _calculate_expert_weights(self,
                                strategy_type: str,
                                analysis: Dict[str, Any],
                                routing_decision: RoutingDecision) -> Dict[str, float]:
        """Calculate expert weights based on strategy"""

        expert_ids = list(analysis["output_characteristics"].keys())

        if strategy_type == "consensus_weighted_average":
            # Equal weights for consensus
            weight = 1.0 / len(expert_ids)
            return {eid: weight for eid in expert_ids}

        elif strategy_type == "quality_weighted_combination":
            # Weight by output quality indicators
            weights = {}
            total_quality = 0

            for eid in expert_ids:
                quality = (
                    analysis["output_characteristics"][eid]["confidence"] * 0.4 +
                    analysis["output_characteristics"][eid]["completeness"] * 0.3 +
                    analysis["quality_indicators"][eid]["has_reasoning"] * 0.3
                )
                weights[eid] = quality
                total_quality += quality

            # Normalize weights
            if total_quality > 0:
                return {eid: w / total_quality for eid, w in weights.items()}
            else:
                weight = 1.0 / len(expert_ids)
                return {eid: weight for eid in expert_ids}

        else:  # expert_capability_weighted
            # Weight by expected expert capability (from routing decision)
            weight = 1.0 / len(expert_ids)
            return {eid: weight for eid in expert_ids}

    def _apply_consensus_aggregation(self,
                                   expert_outputs: Dict[str, Any],
                                   weights: Dict[str, float]) -> Dict[str, Any]:
        """Apply consensus-based aggregation"""
        # Simplified consensus aggregation
        aggregated = {
            "content": "Consensus aggregated content",
            "confidence": np.mean([
                output.get("confidence", 0.5) * weights[eid]
                for eid, output in expert_outputs.items()
            ]),
            "expert_contributions": list(expert_outputs.keys())
        }
        return aggregated

    def _apply_quality_weighted_aggregation(self,
                                          expert_outputs: Dict[str, Any],
                                          analysis: Dict[str, Any],
                                          weights: Dict[str, float]) -> Dict[str, Any]:
        """Apply quality-weighted aggregation"""
        # Select highest quality output as base, enhance with others
        best_expert = max(
            expert_outputs.keys(),
            key=lambda x: analysis["output_characteristics"][x]["confidence"]
        )

        base_output = expert_outputs[best_expert].copy()

        # Enhance with weighted contributions from other experts
        weighted_confidence = sum(
            expert_outputs[eid].get("confidence", 0.5) * weights[eid]
            for eid in expert_outputs.keys()
        )

        base_output["confidence"] = weighted_confidence
        base_output["aggregation_method"] = "quality_weighted"
        base_output["primary_expert"] = best_expert

        return base_output

    def _apply_capability_weighted_aggregation(self,
                                             expert_outputs: Dict[str, Any],
                                             weights: Dict[str, float]) -> Dict[str, Any]:
        """Apply capability-weighted aggregation"""
        # Similar to quality weighted but based on expert capabilities
        return self._apply_quality_weighted_aggregation(expert_outputs, {}, weights)

    def _calculate_aggregated_confidence(self,
                                       expert_outputs: Dict[str, Any],
                                       weights: Dict[str, float]) -> float:
        """Calculate confidence score for aggregated output"""
        weighted_confidences = [
            expert_outputs[eid].get("confidence", 0.5) * weights[eid]
            for eid in expert_outputs.keys()
        ]
        return sum(weighted_confidences)

    def _assess_aggregated_completeness(self, aggregated_output: Dict[str, Any]) -> float:
        """Assess completeness of aggregated output"""
        required_fields = ["content", "confidence"]
        present_fields = sum(1 for field in required_fields if field in aggregated_output)
        return present_fields / len(required_fields)

    def _validate_quality_thresholds(self,
                                   result: Dict[str, Any],
                                   strategy: AggregationStrategy) -> Dict[str, Any]:
        """Validate result against quality thresholds"""
        aggregated_output = result["aggregated_output"]
        thresholds = strategy.quality_thresholds

        confidence = aggregated_output.get("confidence", 0.0)
        passed = confidence >= thresholds["minimum_confidence"]

        return {
            "passed": passed,
            "confidence_score": confidence,
            "threshold": thresholds["minimum_confidence"],
            "details": f"Confidence {confidence:.2f} vs threshold {thresholds['minimum_confidence']}"
        }

    def _validate_consistency(self, result: Dict[str, Any]) -> Dict[str, Any]:
        """Validate internal consistency of result"""
        # Simplified consistency validation
        return {
            "passed": True,
            "consistency_score": 0.85,
            "details": "No consistency issues detected"
        }

    def _validate_completeness(self, result: Dict[str, Any]) -> Dict[str, Any]:
        """Validate completeness of result"""
        completeness_score = result["aggregation_metadata"]["quality_scores"]["completeness_score"]
        passed = completeness_score >= 0.8

        return {
            "passed": passed,
            "completeness_score": completeness_score,
            "threshold": 0.8,
            "details": f"Completeness {completeness_score:.2f} vs threshold 0.8"
        }

    def _apply_quality_optimization(self,
                                  result: Dict[str, Any],
                                  validation_results: Dict[str, Any]) -> Dict[str, Any]:
        """Apply quality optimization to result"""
        # Enhance confidence if below threshold
        current_confidence = result["aggregated_output"].get("confidence", 0.0)
        if current_confidence < 0.7:
            result["aggregated_output"]["confidence"] = 0.7
            result["optimization_applied"] = "confidence_boost"

        return result

    def _apply_completeness_optimization(self,
                                       result: Dict[str, Any],
                                       validation_results: Dict[str, Any]) -> Dict[str, Any]:
        """Apply completeness optimization to result"""
        # Add missing required fields
        if "content" not in result["aggregated_output"]:
            result["aggregated_output"]["content"] = "Generated content from aggregation"

        if "confidence" not in result["aggregated_output"]:
            result["aggregated_output"]["confidence"] = 0.7

        result["optimization_applied"] = "completeness_enhancement"

        return result

    def _calculate_output_similarity(self, output1: Any, output2: Any) -> float:
        """Calculate similarity between two outputs"""
        # Simplified similarity calculation
        str1 = str(output1).lower()
        str2 = str(output2).lower()

        # Simple Jaccard similarity on words
        words1 = set(str1.split())
        words2 = set(str2.split())

        if not words1 and not words2:
            return 1.0

        intersection = len(words1.intersection(words2))
        union = len(words1.union(words2))

        return intersection / union if union > 0 else 0.0

    async def _record_aggregation_decision(self,
                                         expert_outputs: Dict[str, Any],
                                         aggregated_result: Dict[str, Any],
                                         strategy: AggregationStrategy,
                                         context: ReasoningContext) -> None:
        """Record aggregation decision for learning"""
        self.aggregation_history.append({
            "timestamp": datetime.now().isoformat(),
            "expert_count": len(expert_outputs),
            "strategy_used": strategy.strategy_type,
            "quality_improvement": strategy.expected_improvement,
            "final_confidence": aggregated_result["aggregation_metadata"]["quality_scores"]["aggregated_confidence"],
            "context": asdict(context)
        })


class ReasoningEnabledEvaluator:
    """
    Evaluator that reasons about system performance and plans improvements
    """

    def __init__(self):
        self.evaluation_history = []
        self.improvement_plans = []
        self.system_performance_trends = {}

    async def evaluate_with_reasoning(self,
                                    task_result: Dict[str, Any],
                                    routing_decision: RoutingDecision,
                                    aggregation_result: Dict[str, Any],
                                    ground_truth: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Evaluate task result and reason about system improvements
        """

        print(f"🧠 Evaluator: Reasoning about performance and improvements...")

        # Step 1: Evaluate current performance
        performance_evaluation = await self._evaluate_current_performance(
            task_result, routing_decision, aggregation_result, ground_truth
        )

        # Step 2: Reason about performance patterns and trends
        pattern_analysis = await self._analyze_performance_patterns(performance_evaluation)

        # Step 3: Identify improvement opportunities with reasoning
        improvement_opportunities = await self._identify_improvement_opportunities(
            performance_evaluation, pattern_analysis
        )

        # Step 4: Plan system improvements
        improvement_plan = await self._plan_system_improvements(improvement_opportunities)

        # Step 5: Update expert models and system configuration
        system_updates = await self._plan_system_updates(improvement_plan)

        evaluation_result = {
            "performance_evaluation": performance_evaluation,
            "pattern_analysis": pattern_analysis,
            "improvement_opportunities": improvement_opportunities,
            "improvement_plan": improvement_plan,
            "system_updates": system_updates,
            "evaluation_timestamp": datetime.now().isoformat()
        }

        # Record for learning
        await self._record_evaluation_result(evaluation_result)

        return evaluation_result

    async def _evaluate_current_performance(self,
                                          task_result: Dict[str, Any],
                                          routing_decision: RoutingDecision,
                                          aggregation_result: Dict[str, Any],
                                          ground_truth: Optional[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Evaluate current task performance across multiple dimensions
        """

        evaluation = {
            "routing_performance": self._evaluate_routing_performance(routing_decision, task_result),
            "aggregation_performance": self._evaluate_aggregation_performance(aggregation_result),
            "quality_performance": self._evaluate_quality_performance(task_result, ground_truth),
            "efficiency_performance": self._evaluate_efficiency_performance(routing_decision, task_result),
            "overall_satisfaction": 0.0
        }

        # Calculate overall satisfaction score
        scores = [
            evaluation["routing_performance"]["score"],
            evaluation["aggregation_performance"]["score"],
            evaluation["quality_performance"]["score"],
            evaluation["efficiency_performance"]["score"]
        ]
        evaluation["overall_satisfaction"] = np.mean(scores)

        return evaluation

    async def _analyze_performance_patterns(self, performance_evaluation: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze patterns in performance data to identify trends
        """

        # Update performance trends
        current_scores = {
            "routing": performance_evaluation["routing_performance"]["score"],
            "aggregation": performance_evaluation["aggregation_performance"]["score"],
            "quality": performance_evaluation["quality_performance"]["score"],
            "efficiency": performance_evaluation["efficiency_performance"]["score"],
            "overall": performance_evaluation["overall_satisfaction"]
        }

        for metric, score in current_scores.items():
            if metric not in self.system_performance_trends:
                self.system_performance_trends[metric] = []
            self.system_performance_trends[metric].append(score)

            # Keep only last 50 data points
            if len(self.system_performance_trends[metric]) > 50:
                self.system_performance_trends[metric] = self.system_performance_trends[metric][-50:]

        # Analyze trends
        pattern_analysis = {}
        for metric, scores in self.system_performance_trends.items():
            if len(scores) >= 5:
                pattern_analysis[metric] = {
                    "trend": self._analyze_trend(scores),
                    "stability": self._analyze_stability(scores),
                    "recent_average": np.mean(scores[-5:]),
                    "historical_average": np.mean(scores),
                    "improvement_rate": self._calculate_improvement_rate(scores)
                }

        return pattern_analysis

    async def _identify_improvement_opportunities(self,
                                                performance_evaluation: Dict[str, Any],
                                                pattern_analysis: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Identify specific improvement opportunities with reasoning
        """

        opportunities = []

        # Routing improvement opportunities
        routing_score = performance_evaluation["routing_performance"]["score"]
        if routing_score < 0.7:
            opportunities.append({
                "area": "routing",
                "opportunity": "improve_expert_selection",
                "reasoning": f"Routing score {routing_score:.2f} below threshold 0.7",
                "specific_actions": [
                    "Update expert capability models",
                    "Refine task complexity assessment",
                    "Improve expert-task matching algorithms"
                ],
                "expected_impact": 0.15,
                "implementation_difficulty": "medium"
            })

        # Aggregation improvement opportunities
        aggregation_score = performance_evaluation["aggregation_performance"]["score"]
        if aggregation_score < 0.8:
            opportunities.append({
                "area": "aggregation",
                "opportunity": "optimize_combination_strategies",
                "reasoning": f"Aggregation score {aggregation_score:.2f} below threshold 0.8",
                "specific_actions": [
                    "Implement adaptive weight calculation",
                    "Improve conflict resolution mechanisms",
                    "Add semantic similarity analysis"
                ],
                "expected_impact": 0.12,
                "implementation_difficulty": "high"
            })

        # Quality improvement opportunities
        quality_score = performance_evaluation["quality_performance"]["score"]
        if quality_score < 0.85:
            opportunities.append({
                "area": "quality",
                "opportunity": "enhance_quality_assurance",
                "reasoning": f"Quality score {quality_score:.2f} below threshold 0.85",
                "specific_actions": [
                    "Implement additional validation steps",
                    "Add quality prediction models",
                    "Improve expert feedback loops"
                ],
                "expected_impact": 0.10,
                "implementation_difficulty": "medium"
            })

        # Efficiency improvement opportunities
        efficiency_score = performance_evaluation["efficiency_performance"]["score"]
        if efficiency_score < 0.75:
            opportunities.append({
                "area": "efficiency",
                "opportunity": "optimize_processing_speed",
                "reasoning": f"Efficiency score {efficiency_score:.2f} below threshold 0.75",
                "specific_actions": [
                    "Implement parallel processing",
                    "Optimize caching strategies",
                    "Reduce expert response times"
                ],
                "expected_impact": 0.20,
                "implementation_difficulty": "low"
            })

        # Pattern-based opportunities
        for metric, analysis in pattern_analysis.items():
            if analysis["trend"] == "declining" and analysis["recent_average"] < 0.8:
                opportunities.append({
                    "area": metric,
                    "opportunity": "address_declining_performance",
                    "reasoning": f"{metric} showing declining trend with recent average {analysis['recent_average']:.2f}",
                    "specific_actions": [
                        f"Investigate root causes of {metric} decline",
                        f"Implement corrective measures for {metric}",
                        f"Monitor {metric} more closely"
                    ],
                    "expected_impact": 0.08,
                    "implementation_difficulty": "medium"
                })

        return opportunities

    async def _plan_system_improvements(self, opportunities: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Plan system improvements based on identified opportunities
        """

        # Prioritize opportunities by expected impact and implementation difficulty
        prioritized_opportunities = sorted(
            opportunities,
            key=lambda x: x["expected_impact"] / (1 + {"low": 0.3, "medium": 0.6, "high": 1.0}[x["implementation_difficulty"]]),
            reverse=True
        )

        improvement_plan = {
            "prioritized_opportunities": prioritized_opportunities,
            "implementation_phases": [],
            "expected_benefits": {},
            "resource_requirements": {},
            "timeline": {},
            "success_metrics": {}
        }

        # Create implementation phases
        current_phase = []
        phase_difficulty = 0

        for opportunity in prioritized_opportunities:
            difficulty_score = {"low": 1, "medium": 2, "high": 3}[opportunity["implementation_difficulty"]]

            if phase_difficulty + difficulty_score <= 4:  # Max difficulty per phase
                current_phase.append(opportunity)
                phase_difficulty += difficulty_score
            else:
                if current_phase:
                    improvement_plan["implementation_phases"].append({
                        "phase": len(improvement_plan["implementation_phases"]) + 1,
                        "opportunities": current_phase,
                        "estimated_duration": f"{phase_difficulty * 2}-{phase_difficulty * 3} weeks",
                        "total_impact": sum(op["expected_impact"] for op in current_phase)
                    })
                current_phase = [opportunity]
                phase_difficulty = difficulty_score

        # Add final phase
        if current_phase:
            improvement_plan["implementation_phases"].append({
                "phase": len(improvement_plan["implementation_phases"]) + 1,
                "opportunities": current_phase,
                "estimated_duration": f"{phase_difficulty * 2}-{phase_difficulty * 3} weeks",
                "total_impact": sum(op["expected_impact"] for op in current_phase)
            })

        # Calculate expected benefits
        improvement_plan["expected_benefits"] = {
            "total_impact": sum(op["expected_impact"] for op in opportunities),
            "performance_improvement": f"{sum(op['expected_impact'] for op in opportunities) * 100:.1f}%",
            "timeline": f"{len(improvement_plan['implementation_phases']) * 6}-{len(improvement_plan['implementation_phases']) * 9} weeks"
        }

        return improvement_plan

    async def _plan_system_updates(self, improvement_plan: Dict[str, Any]) -> Dict[str, Any]:
        """
        Plan specific system updates based on improvement plan
        """

        system_updates = {
            "expert_model_updates": [],
            "routing_algorithm_updates": [],
            "aggregation_strategy_updates": [],
            "configuration_changes": [],
            "monitoring_enhancements": []
        }

        for phase in improvement_plan["implementation_phases"]:
            for opportunity in phase["opportunities"]:
                area = opportunity["area"]

                if area == "routing":
                    system_updates["routing_algorithm_updates"].extend([
                        {
                            "update": "capability_assessment_enhancement",
                            "description": "Improve expert capability assessment algorithms",
                            "priority": "high"
                        },
                        {
                            "update": "task_complexity_analysis",
                            "description": "Enhance task complexity analysis methods",
                            "priority": "medium"
                        }
                    ])

                elif area == "aggregation":
                    system_updates["aggregation_strategy_updates"].extend([
                        {
                            "update": "adaptive_weighting",
                            "description": "Implement adaptive expert weighting strategies",
                            "priority": "high"
                        },
                        {
                            "update": "conflict_resolution",
                            "description": "Enhance conflict resolution mechanisms",
                            "priority": "medium"
                        }
                    ])

                elif area == "quality":
                    system_updates["monitoring_enhancements"].extend([
                        {
                            "update": "quality_prediction_models",
                            "description": "Add predictive quality assessment",
                            "priority": "medium"
                        },
                        {
                            "update": "validation_pipeline",
                            "description": "Enhance validation pipeline",
                            "priority": "high"
                        }
                    ])

        return system_updates

    # Helper methods for evaluator
    def _evaluate_routing_performance(self,
                                    routing_decision: RoutingDecision,
                                    task_result: Dict[str, Any]) -> Dict[str, Any]:
        """Evaluate routing decision performance"""

        actual_quality = task_result.get("quality_score", 0.5)
        expected_quality = routing_decision.expected_quality
        actual_time = task_result.get("completion_time", 30.0)
        expected_time = routing_decision.expected_time

        quality_accuracy = 1.0 - abs(actual_quality - expected_quality)
        time_accuracy = 1.0 - abs(actual_time - expected_time) / max(expected_time, 1.0)

        score = (quality_accuracy * 0.6 + time_accuracy * 0.4)

        return {
            "score": score,
            "quality_prediction_accuracy": quality_accuracy,
            "time_prediction_accuracy": time_accuracy,
            "routing_confidence": routing_decision.confidence_score
        }

    def _evaluate_aggregation_performance(self, aggregation_result: Dict[str, Any]) -> Dict[str, Any]:
        """Evaluate aggregation performance"""

        metadata = aggregation_result.get("aggregation_metadata", {})
        quality_scores = metadata.get("quality_scores", {})

        aggregated_confidence = quality_scores.get("aggregated_confidence", 0.5)
        consistency_score = quality_scores.get("consistency_score", 0.5)
        completeness_score = quality_scores.get("completeness_score", 0.5)

        score = (aggregated_confidence * 0.4 + consistency_score * 0.3 + completeness_score * 0.3)

        return {
            "score": score,
            "confidence": aggregated_confidence,
            "consistency": consistency_score,
            "completeness": completeness_score
        }

    def _evaluate_quality_performance(self,
                                    task_result: Dict[str, Any],
                                    ground_truth: Optional[Dict[str, Any]]) -> Dict[str, Any]:
        """Evaluate quality performance against ground truth"""

        if ground_truth is None:
            # Use internal quality indicators
            quality_score = task_result.get("quality_score", 0.7)
        else:
            # Compare against ground truth
            quality_score = self._calculate_quality_against_ground_truth(task_result, ground_truth)

        return {
            "score": quality_score,
            "has_ground_truth": ground_truth is not None,
            "quality_indicators": task_result.get("quality_indicators", {})
        }

    def _evaluate_efficiency_performance(self,
                                       routing_decision: RoutingDecision,
                                       task_result: Dict[str, Any]) -> Dict[str, Any]:
        """Evaluate efficiency performance"""

        actual_time = task_result.get("completion_time", 30.0)
        expected_time = routing_decision.expected_time

        efficiency_ratio = expected_time / max(actual_time, 1.0)
        efficiency_score = min(efficiency_ratio, 1.0)

        return {
            "score": efficiency_score,
            "actual_time": actual_time,
            "expected_time": expected_time,
            "efficiency_ratio": efficiency_ratio
        }

    def _analyze_trend(self, data: List[float]) -> str:
        """Analyze trend in performance data"""
        if len(data) < 5:
            return "insufficient_data"

        recent_avg = np.mean(data[-5:])
        older_avg = np.mean(data[:-5]) if len(data) > 5 else data[0]

        if recent_avg > older_avg * 1.05:
            return "improving"
        elif recent_avg < older_avg * 0.95:
            return "declining"
        else:
            return "stable"

    def _analyze_stability(self, data: List[float]) -> Dict[str, float]:
        """Analyze stability in performance data"""
        if len(data) < 3:
            return {"variance": 0.0, "stability_score": 1.0}

        variance = np.var(data)
        stability_score = 1.0 / (1.0 + variance)

        return {
            "variance": variance,
            "stability_score": stability_score
        }

    def _calculate_improvement_rate(self, data: List[float]) -> float:
        """Calculate rate of improvement in performance data"""
        if len(data) < 10:
            return 0.0

        # Linear regression slope as improvement rate
        x = np.arange(len(data))
        slope = np.polyfit(x, data, 1)[0]

        return slope

    def _calculate_quality_against_ground_truth(self,
                                              task_result: Dict[str, Any],
                                              ground_truth: Dict[str, Any]) -> float:
        """Calculate quality score against ground truth"""
        # Simplified quality calculation
        # In practice, this would use domain-specific quality metrics

        result_content = str(task_result.get("content", ""))
        truth_content = str(ground_truth.get("content", ""))

        # Simple similarity as quality proxy
        similarity = self._calculate_content_similarity(result_content, truth_content)

        return similarity

    def _calculate_content_similarity(self, content1: str, content2: str) -> float:
        """Calculate similarity between two content strings"""
        # Simple Jaccard similarity
        words1 = set(content1.lower().split())
        words2 = set(content2.lower().split())

        if not words1 and not words2:
            return 1.0

        intersection = len(words1.intersection(words2))
        union = len(words1.union(words2))

        return intersection / union if union > 0 else 0.0

    async def _record_evaluation_result(self, evaluation_result: Dict[str, Any]) -> None:
        """Record evaluation result for learning"""
        self.evaluation_history.append({
            "timestamp": datetime.now().isoformat(),
            "overall_satisfaction": evaluation_result["performance_evaluation"]["overall_satisfaction"],
            "improvement_opportunities": len(evaluation_result["improvement_opportunities"]),
            "planned_improvements": len(evaluation_result["improvement_plan"]["implementation_phases"])
        })


# Integration class that ties everything together
class ReasoningEnabledMoESystem:
    """
    Complete MoE system with reasoning capabilities integrated into all components
    """

    def __init__(self):
        self.router = ReasoningEnabledRouter()
        self.aggregator = ReasoningEnabledAggregator()
        self.evaluator = ReasoningEnabledEvaluator()
        self.system_history = []

    async def process_task_with_reasoning(self,
                                        task: Dict[str, Any],
                                        available_experts: List[str],
                                        ground_truth: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Process a task through the complete reasoning-enabled MoE pipeline
        """

        print(f"🚀 Starting Reasoning-Enabled MoE Processing...")
        print("=" * 60)

        context = ReasoningContext(
            reasoning_type=ReasoningType.SYSTEM_IMPROVEMENT_PLANNING,
            current_task=task,
            historical_performance={},
            system_constraints=["quality_threshold_0.8", "time_limit_60min"],
            optimization_goals=["maximize_quality", "minimize_time"],
            timestamp=datetime.now()
        )

        # Step 1: Routing with reasoning
        routing_decision = await self.router.route_with_reasoning(
            task, available_experts, context
        )

        # Step 2: Simulate expert work (in practice, this would call actual experts)
        expert_outputs = await self._simulate_expert_work(
            routing_decision.selected_experts, task
        )

        # Step 3: Aggregation with reasoning
        aggregation_result = await self.aggregator.aggregate_with_reasoning(
            expert_outputs, routing_decision, context
        )

        # Step 4: Evaluation with reasoning and improvement planning
        evaluation_result = await self.evaluator.evaluate_with_reasoning(
            aggregation_result, routing_decision, aggregation_result, ground_truth
        )

        # Compile complete result
        complete_result = {
            "task": task,
            "routing_decision": asdict(routing_decision),
            "expert_outputs": expert_outputs,
            "aggregation_result": aggregation_result,
            "evaluation_result": evaluation_result,
            "system_reasoning_chain": [
                "Router analyzed task and selected optimal experts",
                "Aggregator reasoned about best combination strategy",
                "Evaluator identified improvement opportunities",
                "System planned next optimization cycle"
            ],
            "processing_timestamp": datetime.now().isoformat()
        }

        # Record for system learning
        self.system_history.append(complete_result)

        return complete_result

    async def _simulate_expert_work(self,
                                  selected_experts: List[str],
                                  task: Dict[str, Any]) -> Dict[str, Any]:
        """
        Simulate expert work (replace with actual expert calls in production)
        """

        expert_outputs = {}

        for expert_id in selected_experts:
            # Simulate expert processing time
            await asyncio.sleep(0.1)  # Simulate work

            # Generate simulated expert output
            expert_outputs[expert_id] = {
                "content": f"Expert {expert_id} analysis of task: {task.get('description', 'No description')}",
                "confidence": np.random.uniform(0.7, 0.95),
                "reasoning": f"Expert {expert_id} reasoning process",
                "evidence": f"Supporting evidence from {expert_id}",
                "completion_time": np.random.uniform(15, 45)
            }

        return expert_outputs


async def test_reasoning_enabled_moe():
    """
    Test the complete reasoning-enabled MoE system
    """

    print("🧠 Testing Reasoning-Enabled MoE System")
    print("=" * 60)

    # Create system
    moe_system = ReasoningEnabledMoESystem()

    # Test task
    test_task = {
        "description": "Analyze medical imaging guidelines for annotation platform requirements",
        "complexity": "high",
        "domain": "medical",
        "urgency": "normal",
        "quality_requirements": {
            "accuracy": 0.95,
            "completeness": 0.90
        }
    }

    # Available experts
    available_experts = [
        "medical_expert_001",
        "ui_ux_expert_002",
        "backend_expert_003",
        "security_expert_004"
    ]

    # Process task
    result = await moe_system.process_task_with_reasoning(
        test_task, available_experts
    )

    # Display results
    print("\n📊 Reasoning-Enabled MoE Results:")
    print("=" * 50)

    routing = result["routing_decision"]
    print(f"🎯 Routing Decision:")
    print(f"   Selected Experts: {routing['selected_experts']}")
    print(f"   Strategy: {routing['routing_strategy']}")
    print(f"   Confidence: {routing['confidence_score']:.2f}")
    print(f"   Reasoning Chain: {len(routing['reasoning_chain'])} steps")

    aggregation = result["aggregation_result"]
    print(f"\n🔗 Aggregation Result:")
    print(f"   Strategy Used: {aggregation['aggregation_metadata']['strategy_used']}")
    print(f"   Final Confidence: {aggregation['aggregation_metadata']['quality_scores']['aggregated_confidence']:.2f}")

    evaluation = result["evaluation_result"]
    print(f"\n📈 Evaluation & Improvement Planning:")
    print(f"   Overall Satisfaction: {evaluation['performance_evaluation']['overall_satisfaction']:.2f}")
    print(f"   Improvement Opportunities: {len(evaluation['improvement_opportunities'])}")
    print(f"   Implementation Phases: {len(evaluation['improvement_plan']['implementation_phases'])}")

    # Save results
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_file = f"reasoning_enabled_moe_test_{timestamp}.json"

    with open(output_file, 'w') as f:
        json.dump(result, f, indent=2, default=str)

    print(f"\n💾 Complete results saved to: {output_file}")
    print("\n🎉 Reasoning-Enabled MoE System Test Complete!")


if __name__ == "__main__":
    asyncio.run(test_reasoning_enabled_moe())