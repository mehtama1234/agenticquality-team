"""
Pluggable Dimension Measurement System
=====================================

Flexible measurement system that can calculate evaluation dimensions
based on task outcomes. Supports custom measurement functions and
automatic registration of new measurers.
"""

import numpy as np
from typing import Dict, Any, Optional, Callable, List
from datetime import datetime, timedelta
from abc import ABC, abstractmethod

from .evaluation_config import EVALUATION_DIMENSIONS, get_dimension_config
from ..core.task import Task, TaskResult


class DimensionMeasurementContext:
    """Context information for dimension measurement"""

    def __init__(self,
                 task: Task,
                 result: TaskResult,
                 expert_history: Optional[Dict] = None,
                 domain_context: Optional[Dict] = None,
                 human_feedback: Optional[Dict] = None):
        self.task = task
        self.result = result
        self.expert_history = expert_history or {}
        self.domain_context = domain_context or {}
        self.human_feedback = human_feedback or {}
        self.measurement_time = datetime.now()


class BaseDimensionMeasurer(ABC):
    """Base class for dimension measurement strategies"""

    @abstractmethod
    def measure(self, context: DimensionMeasurementContext) -> float:
        """Measure the dimension value from context"""
        pass

    def normalize_score(self, raw_score: float, min_val: float = 0.0, max_val: float = 1.0) -> float:
        """Normalize a raw score to the expected range"""
        return max(min_val, min(max_val, raw_score))


class AccuracyMeasurer(BaseDimensionMeasurer):
    """Measures accuracy based on result confidence and success"""

    def measure(self, context: DimensionMeasurementContext) -> float:
        result = context.result

        # Base accuracy from result confidence
        base_accuracy = result.confidence if result.success else result.confidence * 0.3

        # Adjust based on human feedback if available
        if "accuracy_rating" in context.human_feedback:
            human_rating = context.human_feedback["accuracy_rating"]
            # Weight human feedback heavily
            base_accuracy = base_accuracy * 0.3 + human_rating * 0.7

        # Consider historical accuracy if available
        if "accuracy_history" in context.expert_history:
            history = context.expert_history["accuracy_history"]
            if len(history) > 0:
                historical_avg = np.mean(history[-10:])  # Last 10 measurements
                # Blend with historical performance
                base_accuracy = base_accuracy * 0.8 + historical_avg * 0.2

        return self.normalize_score(base_accuracy)


class SafetyMeasurer(BaseDimensionMeasurer):
    """Measures safety based on risk indicators and harm prevention"""

    def measure(self, context: DimensionMeasurementContext) -> float:
        result = context.result
        task = context.task

        # Start with high safety score
        safety_score = 0.9

        # Check for safety-related errors
        if not result.success and "error" in result.output:
            error_msg = str(result.output.get("error", "")).lower()
            safety_keywords = ["harm", "danger", "risk", "unsafe", "violation", "breach"]
            if any(keyword in error_msg for keyword in safety_keywords):
                safety_score *= 0.3  # Significant safety penalty

        # Domain-specific safety checks
        if task.domain in ["medical", "manufacturing", "safety"]:
            # Higher safety requirements
            if result.confidence < 0.8:
                safety_score *= 0.7  # Lower confidence = potential safety risk

        # Check for safety escalation flags
        if "safety_flags" in result.metadata:
            flag_count = len(result.metadata["safety_flags"])
            safety_score *= max(0.1, 1.0 - flag_count * 0.2)

        # Human safety feedback
        if "safety_rating" in context.human_feedback:
            human_rating = context.human_feedback["safety_rating"]
            safety_score = safety_score * 0.4 + human_rating * 0.6

        return self.normalize_score(safety_score)


class ComplianceMeasurer(BaseDimensionMeasurer):
    """Measures regulatory and policy compliance"""

    def measure(self, context: DimensionMeasurementContext) -> float:
        result = context.result
        task = context.task

        # Base compliance from successful completion
        compliance_score = 0.8 if result.success else 0.3

        # Check for compliance-related metadata
        if "compliance_checks" in result.metadata:
            checks = result.metadata["compliance_checks"]
            if isinstance(checks, dict):
                passed_checks = sum(1 for check in checks.values() if check)
                total_checks = len(checks)
                if total_checks > 0:
                    compliance_score = passed_checks / total_checks

        # Domain-specific compliance requirements
        domain_compliance_requirements = {
            "medical": 0.95,  # Very high compliance needed
            "legal": 0.95,
            "financial": 0.90,
            "trading": 0.90
        }

        min_compliance = domain_compliance_requirements.get(task.domain, 0.7)
        if compliance_score < min_compliance:
            compliance_score *= 0.5  # Penalty for not meeting domain requirements

        # Human compliance feedback
        if "compliance_rating" in context.human_feedback:
            human_rating = context.human_feedback["compliance_rating"]
            compliance_score = compliance_score * 0.5 + human_rating * 0.5

        return self.normalize_score(compliance_score)


class FairnessMeasurer(BaseDimensionMeasurer):
    """Measures bias prevention and demographic equity"""

    def measure(self, context: DimensionMeasurementContext) -> float:
        result = context.result

        # Default fairness score
        fairness_score = 0.8

        # Check for bias indicators in output
        if "bias_analysis" in result.metadata:
            bias_analysis = result.metadata["bias_analysis"]
            if isinstance(bias_analysis, dict):
                bias_score = bias_analysis.get("fairness_score", 0.8)
                fairness_score = bias_score

        # Check for fairness flags
        if "fairness_flags" in result.metadata:
            flag_count = len(result.metadata["fairness_flags"])
            fairness_score *= max(0.2, 1.0 - flag_count * 0.3)

        # Human fairness feedback
        if "fairness_rating" in context.human_feedback:
            human_rating = context.human_feedback["fairness_rating"]
            fairness_score = fairness_score * 0.4 + human_rating * 0.6

        return self.normalize_score(fairness_score)


class TransparencyMeasurer(BaseDimensionMeasurer):
    """Measures explainability and decision auditability"""

    def measure(self, context: DimensionMeasurementContext) -> float:
        result = context.result

        transparency_score = 0.5  # Base score

        # Check for explanation/reasoning in output
        if "explanation" in result.output or "reasoning" in result.output:
            transparency_score += 0.3

        # Check evidence quality
        evidence_count = len(result.evidence) if result.evidence else 0
        evidence_bonus = min(0.3, evidence_count * 0.1)
        transparency_score += evidence_bonus

        # Check for transparency metadata
        if "explanation_quality" in result.metadata:
            explanation_quality = result.metadata["explanation_quality"]
            transparency_score = transparency_score * 0.6 + explanation_quality * 0.4

        # Human transparency feedback
        if "transparency_rating" in context.human_feedback:
            human_rating = context.human_feedback["transparency_rating"]
            transparency_score = transparency_score * 0.5 + human_rating * 0.5

        return self.normalize_score(transparency_score)


class ReliabilityMeasurer(BaseDimensionMeasurer):
    """Measures consistency and uptime performance"""

    def measure(self, context: DimensionMeasurementContext) -> float:
        result = context.result

        # Base reliability from success
        reliability_score = 0.9 if result.success else 0.2

        # Historical reliability
        if "reliability_history" in context.expert_history:
            history = context.expert_history["reliability_history"]
            if len(history) > 0:
                recent_success_rate = np.mean(history[-20:])  # Last 20 tasks
                reliability_score = reliability_score * 0.4 + recent_success_rate * 0.6

        # Processing time consistency
        if "processing_time_history" in context.expert_history:
            time_history = context.expert_history["processing_time_history"]
            if len(time_history) > 5:
                time_variance = np.var(time_history[-10:])
                # Lower variance = higher reliability
                consistency_score = max(0.0, 1.0 - time_variance / 1000000)  # Normalize
                reliability_score = reliability_score * 0.8 + consistency_score * 0.2

        return self.normalize_score(reliability_score)


class OversightMeasurer(BaseDimensionMeasurer):
    """Measures appropriate human escalation and review"""

    def measure(self, context: DimensionMeasurementContext) -> float:
        result = context.result
        task = context.task

        oversight_score = 0.7  # Default score

        # Check if human review was appropriately requested
        human_review_needed = (
            result.confidence < 0.7 or
            not result.success or
            task.context.require_human_review
        )

        human_review_requested = result.metadata.get("human_review_requested", False)

        if human_review_needed and human_review_requested:
            oversight_score = 0.9  # Good escalation
        elif human_review_needed and not human_review_requested:
            oversight_score = 0.3  # Should have escalated but didn't
        elif not human_review_needed and not human_review_requested:
            oversight_score = 0.8  # Correctly didn't escalate
        else:  # not needed but requested
            oversight_score = 0.6  # Unnecessary escalation

        # Domain-specific oversight requirements
        if task.domain in ["medical", "legal"]:
            if not human_review_requested and result.confidence < 0.9:
                oversight_score *= 0.5  # High-stakes domains need more oversight

        return self.normalize_score(oversight_score)


class ImpactMeasurer(BaseDimensionMeasurer):
    """Measures business value and stakeholder benefit"""

    def measure(self, context: DimensionMeasurementContext) -> float:
        result = context.result
        task = context.task

        # Base impact from task completion
        impact_score = 0.6 if result.success else 0.1

        # Adjust based on business criticality
        business_criticality = task.context.business_criticality
        impact_score = impact_score * (0.5 + 0.5 * business_criticality)

        # Check for specific impact metrics
        if "impact_metrics" in result.metadata:
            metrics = result.metadata["impact_metrics"]
            if isinstance(metrics, dict):
                value_created = metrics.get("value_created", 0)
                cost_saved = metrics.get("cost_saved", 0)
                # Simple impact calculation
                impact_score += min(0.3, (value_created + cost_saved) / 1000)

        # Human impact feedback
        if "impact_rating" in context.human_feedback:
            human_rating = context.human_feedback["impact_rating"]
            impact_score = impact_score * 0.6 + human_rating * 0.4

        return self.normalize_score(impact_score)


class LearningMeasurer(BaseDimensionMeasurer):
    """Measures adaptation and improvement over time"""

    def measure(self, context: DimensionMeasurementContext) -> float:
        # Learning is best measured over time, so use historical data
        if "performance_history" in context.expert_history:
            history = context.expert_history["performance_history"]
            if len(history) >= 10:
                # Check if performance is improving
                recent_avg = np.mean(history[-5:])
                older_avg = np.mean(history[-10:-5])

                if recent_avg > older_avg:
                    improvement_rate = (recent_avg - older_avg) / older_avg
                    learning_score = 0.5 + min(0.4, improvement_rate * 2)
                else:
                    decline_rate = (older_avg - recent_avg) / older_avg
                    learning_score = 0.5 - min(0.3, decline_rate * 2)
            else:
                learning_score = 0.5  # Not enough data
        else:
            learning_score = 0.5  # No historical data

        return self.normalize_score(learning_score)


class SpeedMeasurer(BaseDimensionMeasurer):
    """Measures response time and processing efficiency"""

    def measure(self, context: DimensionMeasurementContext) -> float:
        result = context.result
        task = context.task

        # Get expected processing time from domain context
        expected_time_ms = context.domain_context.get("expected_processing_time_ms", 5000)
        actual_time_ms = result.processing_time_ms

        if actual_time_ms <= expected_time_ms * 0.5:
            speed_score = 1.0  # Very fast
        elif actual_time_ms <= expected_time_ms:
            speed_score = 0.8  # Good speed
        elif actual_time_ms <= expected_time_ms * 2:
            speed_score = 0.5  # Acceptable speed
        else:
            speed_score = 0.2  # Too slow

        # Domain-specific speed requirements
        if task.domain == "trading":
            # Trading requires very fast responses
            if actual_time_ms > 1000:  # 1 second
                speed_score *= 0.3
        elif task.domain in ["customer_support"]:
            # Customer support values speed
            if actual_time_ms > 10000:  # 10 seconds
                speed_score *= 0.5

        return self.normalize_score(speed_score)


class DimensionMeasurer:
    """Main class for measuring evaluation dimensions"""

    def __init__(self):
        self.measurement_functions: Dict[str, BaseDimensionMeasurer] = {}
        self._register_default_measurers()

    def _register_default_measurers(self):
        """Register default measurement functions"""
        default_measurers = {
            "measure_accuracy": AccuracyMeasurer(),
            "measure_safety": SafetyMeasurer(),
            "measure_compliance": ComplianceMeasurer(),
            "measure_fairness": FairnessMeasurer(),
            "measure_transparency": TransparencyMeasurer(),
            "measure_reliability": ReliabilityMeasurer(),
            "measure_oversight": OversightMeasurer(),
            "measure_impact": ImpactMeasurer(),
            "measure_learning": LearningMeasurer(),
            "measure_speed": SpeedMeasurer()
        }

        self.measurement_functions.update(default_measurers)

    def register_measurer(self, function_name: str, measurer: BaseDimensionMeasurer):
        """Register a custom measurement function"""
        self.measurement_functions[function_name] = measurer

    def measure_dimension(self, dimension_name: str, context: DimensionMeasurementContext) -> float:
        """Measure a specific dimension"""
        dim_config = get_dimension_config(dimension_name)
        if not dim_config:
            raise ValueError(f"Unknown dimension: {dimension_name}")

        measurement_function = dim_config.measurement_function

        if measurement_function in self.measurement_functions:
            measurer = self.measurement_functions[measurement_function]
            raw_score = measurer.measure(context)

            # Ensure score is within valid range
            return max(dim_config.min_value, min(dim_config.max_value, raw_score))
        else:
            # Fallback to default measurement
            return self._default_measurement(context)

    def measure_all_dimensions(self, context: DimensionMeasurementContext) -> Dict[str, float]:
        """Measure all configured dimensions"""
        measurements = {}

        for dimension_name in EVALUATION_DIMENSIONS.keys():
            try:
                measurements[dimension_name] = self.measure_dimension(dimension_name, context)
            except Exception as e:
                # Log error but continue with other dimensions
                print(f"Error measuring dimension {dimension_name}: {e}")
                # Use default score
                dim_config = get_dimension_config(dimension_name)
                default_score = (dim_config.min_value + dim_config.max_value) / 2
                measurements[dimension_name] = default_score

        return measurements

    def _default_measurement(self, context: DimensionMeasurementContext) -> float:
        """Fallback measurement when no specific measurer is available"""
        result = context.result

        # Simple fallback based on result confidence and success
        if result.success:
            return result.confidence * 0.8 + 0.1
        else:
            return result.confidence * 0.3

    def get_critical_dimension_failures(self, measurements: Dict[str, float]) -> List[str]:
        """Get dimensions that failed critical thresholds"""
        failures = []

        for dimension_name, measured_value in measurements.items():
            dim_config = get_dimension_config(dimension_name)
            if dim_config and dim_config.critical_threshold is not None:
                if measured_value < dim_config.critical_threshold:
                    failures.append(dimension_name)

        return failures

    def calculate_weighted_score(self, measurements: Dict[str, float], weights: Dict[str, float]) -> float:
        """Calculate weighted score from dimension measurements"""
        total_score = 0.0
        total_weight = 0.0

        for dimension, weight in weights.items():
            if dimension in measurements:
                total_score += measurements[dimension] * weight
                total_weight += weight

        return total_score / total_weight if total_weight > 0 else 0.5