"""Meta-Reasoning System - Enables agents to reason about their own reasoning"""

from typing import Dict, Any, List, Optional, Tuple
from datetime import datetime
from dataclasses import dataclass
from enum import Enum

from src.contracts.base_contract import ProcessingResult, AgentMetadata


class ReasoningStrategy(Enum):
    """Different reasoning strategies agents can employ"""
    PATTERN_MATCHING = "pattern_matching"
    RULE_BASED = "rule_based"
    STATISTICAL = "statistical"
    ENSEMBLE = "ensemble"
    HEURISTIC = "heuristic"
    LEARNING_BASED = "learning_based"


class ConfidenceSource(Enum):
    """Sources of confidence in reasoning"""
    PATTERN_STRENGTH = "pattern_strength"
    HISTORICAL_ACCURACY = "historical_accuracy"
    DOMAIN_KNOWLEDGE = "domain_knowledge"
    ENSEMBLE_AGREEMENT = "ensemble_agreement"
    HUMAN_VALIDATION = "human_validation"
    FEEDBACK_LEARNING = "feedback_learning"


@dataclass
class ReasoningStep:
    """Individual step in reasoning process"""
    step_id: str
    strategy: ReasoningStrategy
    input_data: Dict[str, Any]
    output: Any
    confidence: float
    reasoning: str
    evidence: List[str]
    alternatives_considered: List[Dict]
    time_taken_ms: int


@dataclass
class MetaReasoningResult:
    """Result of meta-reasoning analysis"""
    overall_confidence: float
    confidence_sources: Dict[ConfidenceSource, float]
    reasoning_quality_score: float
    strategy_effectiveness: Dict[ReasoningStrategy, float]
    improvement_suggestions: List[str]
    risk_factors: List[str]
    explanation: str


class MetaReasoningEngine:
    """
    Enables agents to reason about their own reasoning processes.
    Provides self-reflection, confidence calibration, and strategy optimization.
    """

    def __init__(self):
        self.reasoning_history: List[ReasoningStep] = []
        self.strategy_performance: Dict[ReasoningStrategy, Dict[str, float]] = {}
        self.confidence_calibration: Dict[str, List[Tuple[float, bool]]] = {}

    def analyze_reasoning(
        self,
        agent_metadata: AgentMetadata,
        input_data: Dict[str, Any],
        result: ProcessingResult,
        reasoning_steps: List[ReasoningStep] = None
    ) -> MetaReasoningResult:
        """
        Analyze the reasoning process and provide meta-insights.

        Args:
            agent_metadata: Agent that performed reasoning
            input_data: Input that was processed
            result: Final processing result
            reasoning_steps: Detailed reasoning steps (if available)

        Returns:
            Meta-reasoning analysis
        """

        # Analyze confidence sources
        confidence_sources = self._analyze_confidence_sources(result, reasoning_steps)

        # Assess reasoning quality
        quality_score = self._assess_reasoning_quality(result, reasoning_steps)

        # Evaluate strategy effectiveness
        strategy_effectiveness = self._evaluate_strategies(reasoning_steps)

        # Generate improvement suggestions
        improvements = self._suggest_improvements(
            agent_metadata, result, reasoning_steps, confidence_sources
        )

        # Identify risk factors
        risks = self._identify_risks(result, confidence_sources)

        # Create explanation
        explanation = self._generate_meta_explanation(
            result, confidence_sources, quality_score, strategy_effectiveness
        )

        return MetaReasoningResult(
            overall_confidence=result.confidence,
            confidence_sources=confidence_sources,
            reasoning_quality_score=quality_score,
            strategy_effectiveness=strategy_effectiveness,
            improvement_suggestions=improvements,
            risk_factors=risks,
            explanation=explanation
        )

    def _analyze_confidence_sources(
        self,
        result: ProcessingResult,
        reasoning_steps: List[ReasoningStep] = None
    ) -> Dict[ConfidenceSource, float]:
        """Analyze where confidence comes from"""

        sources = {}

        # Pattern strength (from evidence)
        if result.evidence:
            pattern_strength = min(1.0, len(result.evidence) * 0.2)
            sources[ConfidenceSource.PATTERN_STRENGTH] = pattern_strength

        # Historical accuracy (would use actual history)
        sources[ConfidenceSource.HISTORICAL_ACCURACY] = 0.8  # Placeholder

        # Domain knowledge (based on assumptions)
        if result.assumptions:
            domain_strength = min(1.0, len(result.assumptions) * 0.15)
            sources[ConfidenceSource.DOMAIN_KNOWLEDGE] = domain_strength

        # Ensemble agreement (if multiple strategies used)
        if reasoning_steps and len(reasoning_steps) > 1:
            confidences = [step.confidence for step in reasoning_steps]
            agreement = 1.0 - (max(confidences) - min(confidences))
            sources[ConfidenceSource.ENSEMBLE_AGREEMENT] = agreement

        # Human validation (based on review flags)
        if not result.requires_human_review:
            sources[ConfidenceSource.HUMAN_VALIDATION] = 0.9
        else:
            sources[ConfidenceSource.HUMAN_VALIDATION] = 0.3

        return sources

    def _assess_reasoning_quality(
        self,
        result: ProcessingResult,
        reasoning_steps: List[ReasoningStep] = None
    ) -> float:
        """Assess overall quality of reasoning"""

        quality_factors = []

        # Completeness of reasoning
        if result.reasoning and len(result.reasoning) > 50:
            quality_factors.append(0.9)
        elif result.reasoning:
            quality_factors.append(0.6)
        else:
            quality_factors.append(0.2)

        # Evidence support
        if result.evidence and len(result.evidence) >= 3:
            quality_factors.append(0.9)
        elif result.evidence:
            quality_factors.append(0.7)
        else:
            quality_factors.append(0.3)

        # Alternative consideration
        if result.alternatives_considered and len(result.alternatives_considered) > 0:
            quality_factors.append(0.8)
        else:
            quality_factors.append(0.5)

        # Assumption transparency
        if result.assumptions and len(result.assumptions) > 0:
            quality_factors.append(0.8)
        else:
            quality_factors.append(0.4)

        # Processing time reasonableness
        if result.processing_time_ms < 1000:  # Fast
            quality_factors.append(0.9)
        elif result.processing_time_ms < 5000:  # Reasonable
            quality_factors.append(0.8)
        else:  # Slow
            quality_factors.append(0.6)

        return sum(quality_factors) / len(quality_factors)

    def _evaluate_strategies(
        self,
        reasoning_steps: List[ReasoningStep] = None
    ) -> Dict[ReasoningStrategy, float]:
        """Evaluate effectiveness of different reasoning strategies"""

        if not reasoning_steps:
            return {ReasoningStrategy.PATTERN_MATCHING: 0.8}  # Default assumption

        strategy_scores = {}

        for step in reasoning_steps:
            # Score based on confidence and time
            efficiency = max(0.1, 1.0 - (step.time_taken_ms / 10000))  # Penalize slow steps
            score = (step.confidence * 0.7) + (efficiency * 0.3)
            strategy_scores[step.strategy] = score

        return strategy_scores

    def _suggest_improvements(
        self,
        agent_metadata: AgentMetadata,
        result: ProcessingResult,
        reasoning_steps: List[ReasoningStep] = None,
        confidence_sources: Dict[ConfidenceSource, float] = None
    ) -> List[str]:
        """Suggest improvements for reasoning process"""

        suggestions = []

        # Low confidence suggestions
        if result.confidence < 0.7:
            suggestions.append("Consider gathering more evidence before making decisions")
            suggestions.append("Implement ensemble methods to improve confidence")

        # Missing evidence
        if not result.evidence or len(result.evidence) < 2:
            suggestions.append("Increase evidence collection to support reasoning")

        # No alternatives considered
        if not result.alternatives_considered:
            suggestions.append("Consider alternative interpretations or approaches")

        # High processing time
        if result.processing_time_ms > 5000:
            suggestions.append("Optimize processing pipeline for better performance")

        # Domain-specific suggestions
        if agent_metadata.category == "validation":
            if result.confidence < 0.8:
                suggestions.append("For validation tasks, consider stricter confidence thresholds")

        # Pattern diversity
        if confidence_sources and confidence_sources.get(ConfidenceSource.PATTERN_STRENGTH, 0) < 0.5:
            suggestions.append("Expand pattern recognition capabilities")

        return suggestions

    def _identify_risks(
        self,
        result: ProcessingResult,
        confidence_sources: Dict[ConfidenceSource, float]
    ) -> List[str]:
        """Identify risk factors in reasoning"""

        risks = []

        # Overconfidence risk
        if result.confidence > 0.95 and not result.evidence:
            risks.append("High confidence without sufficient evidence - potential overconfidence")

        # Single point of failure
        dominant_source = max(confidence_sources.values()) if confidence_sources else 0
        if dominant_source > 0.8:
            risks.append("Over-reliance on single confidence source")

        # Human review avoidance
        if result.confidence > 0.6 and result.requires_human_review:
            risks.append("Conflicting confidence and review requirements")

        # Edge case handling
        if not result.assumptions:
            risks.append("No assumptions documented - may miss edge cases")

        # Performance degradation
        if result.processing_time_ms > 10000:
            risks.append("Slow processing time may indicate system issues")

        return risks

    def _generate_meta_explanation(
        self,
        result: ProcessingResult,
        confidence_sources: Dict[ConfidenceSource, float],
        quality_score: float,
        strategy_effectiveness: Dict[ReasoningStrategy, float]
    ) -> str:
        """Generate human-readable meta-explanation"""

        explanation_parts = []

        # Overall assessment
        if quality_score > 0.8:
            explanation_parts.append("High-quality reasoning with strong evidence support.")
        elif quality_score > 0.6:
            explanation_parts.append("Moderate reasoning quality with room for improvement.")
        else:
            explanation_parts.append("Low reasoning quality - significant improvements needed.")

        # Confidence analysis
        if result.confidence > 0.8:
            explanation_parts.append(f"High confidence ({result.confidence:.2f}) based on multiple factors.")
        elif result.confidence > 0.6:
            explanation_parts.append(f"Moderate confidence ({result.confidence:.2f}) - consider additional validation.")
        else:
            explanation_parts.append(f"Low confidence ({result.confidence:.2f}) - human review recommended.")

        # Strategy effectiveness
        if strategy_effectiveness:
            best_strategy = max(strategy_effectiveness.items(), key=lambda x: x[1])
            explanation_parts.append(f"Most effective strategy: {best_strategy[0].value} (score: {best_strategy[1]:.2f})")

        # Risk assessment
        if not any([
            result.confidence > 0.95 and not result.evidence,
            max(confidence_sources.values()) > 0.8 if confidence_sources else False
        ]):
            explanation_parts.append("Low risk profile for this reasoning instance.")
        else:
            explanation_parts.append("Some risk factors identified - review suggestions for mitigation.")

        return " ".join(explanation_parts)

    def record_reasoning_outcome(
        self,
        reasoning_steps: List[ReasoningStep],
        actual_outcome: bool
    ):
        """Record actual outcomes for calibration"""

        for step in reasoning_steps:
            strategy = step.strategy
            if strategy not in self.strategy_performance:
                self.strategy_performance[strategy] = {"correct": 0, "total": 0}

            self.strategy_performance[strategy]["total"] += 1
            if actual_outcome:
                self.strategy_performance[strategy]["correct"] += 1

            # Record confidence calibration
            agent_id = f"{strategy.value}"
            if agent_id not in self.confidence_calibration:
                self.confidence_calibration[agent_id] = []

            self.confidence_calibration[agent_id].append((step.confidence, actual_outcome))

    def get_calibration_metrics(self) -> Dict[str, Any]:
        """Get confidence calibration metrics"""

        metrics = {}

        for agent_id, records in self.confidence_calibration.items():
            if len(records) >= 10:  # Need sufficient data
                # Calculate calibration curve
                confidence_bins = [0.1 * i for i in range(11)]
                calibration_data = []

                for i in range(len(confidence_bins) - 1):
                    bin_low, bin_high = confidence_bins[i], confidence_bins[i + 1]
                    bin_records = [
                        (conf, outcome) for conf, outcome in records
                        if bin_low <= conf < bin_high
                    ]

                    if bin_records:
                        avg_confidence = sum(conf for conf, _ in bin_records) / len(bin_records)
                        accuracy = sum(outcome for _, outcome in bin_records) / len(bin_records)
                        calibration_data.append({
                            "confidence_range": f"{bin_low:.1f}-{bin_high:.1f}",
                            "avg_confidence": avg_confidence,
                            "accuracy": accuracy,
                            "count": len(bin_records)
                        })

                metrics[agent_id] = {
                    "total_decisions": len(records),
                    "overall_accuracy": sum(outcome for _, outcome in records) / len(records),
                    "calibration_curve": calibration_data
                }

        return metrics


class ReasoningTracker:
    """Helper class to track reasoning steps during processing"""

    def __init__(self):
        self.steps: List[ReasoningStep] = []
        self.current_step = None

    def start_step(
        self,
        step_id: str,
        strategy: ReasoningStrategy,
        input_data: Dict[str, Any]
    ):
        """Start tracking a reasoning step"""
        self.current_step = {
            "step_id": step_id,
            "strategy": strategy,
            "input_data": input_data,
            "start_time": datetime.now()
        }

    def end_step(
        self,
        output: Any,
        confidence: float,
        reasoning: str,
        evidence: List[str] = None,
        alternatives: List[Dict] = None
    ):
        """End tracking a reasoning step"""
        if not self.current_step:
            return

        end_time = datetime.now()
        time_taken = int((end_time - self.current_step["start_time"]).total_seconds() * 1000)

        step = ReasoningStep(
            step_id=self.current_step["step_id"],
            strategy=self.current_step["strategy"],
            input_data=self.current_step["input_data"],
            output=output,
            confidence=confidence,
            reasoning=reasoning,
            evidence=evidence or [],
            alternatives_considered=alternatives or [],
            time_taken_ms=time_taken
        )

        self.steps.append(step)
        self.current_step = None

    def get_steps(self) -> List[ReasoningStep]:
        """Get all recorded reasoning steps"""
        return self.steps.copy()