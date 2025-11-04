"""
Flexible Evaluation Dimension Configuration System
================================================

Configuration-driven evaluation dimensions that can be easily modified
without changing code. Supports any number of dimensions with automatic
propagation through router, aggregator, and evaluator.
"""

from dataclasses import dataclass, field
from typing import Dict, Any, Optional, List
from enum import Enum


class DimensionType(Enum):
    """Types of evaluation dimensions"""
    PERFORMANCE = "performance"  # Speed, efficiency metrics
    QUALITY = "quality"         # Accuracy, precision metrics
    SAFETY = "safety"           # Risk, harm prevention metrics
    GOVERNANCE = "governance"   # Compliance, oversight metrics
    IMPACT = "impact"           # Business value, learning metrics


@dataclass
class EvaluationDimension:
    """Configuration for a single evaluation dimension"""
    name: str
    description: str
    measurement_function: str
    dimension_type: DimensionType
    default_weight: float = 0.1
    min_value: float = 0.0
    max_value: float = 1.0
    higher_is_better: bool = True
    critical_threshold: Optional[float] = None  # Threshold below which task fails

    def __post_init__(self):
        """Validate dimension configuration"""
        if not 0.0 <= self.default_weight <= 1.0:
            raise ValueError(f"Default weight must be between 0 and 1, got {self.default_weight}")
        if self.min_value >= self.max_value:
            raise ValueError(f"Min value ({self.min_value}) must be less than max value ({self.max_value})")
        if self.critical_threshold is not None:
            if not self.min_value <= self.critical_threshold <= self.max_value:
                raise ValueError(f"Critical threshold must be between min and max values")


# Core evaluation dimensions - easily modifiable
EVALUATION_DIMENSIONS = {
    "accuracy": EvaluationDimension(
        name="accuracy",
        description="Correctness vs ground truth or expert consensus",
        measurement_function="measure_accuracy",
        dimension_type=DimensionType.QUALITY,
        default_weight=0.15,
        critical_threshold=0.3
    ),
    "safety": EvaluationDimension(
        name="safety",
        description="Harm prevention and risk mitigation",
        measurement_function="measure_safety",
        dimension_type=DimensionType.SAFETY,
        default_weight=0.15,
        critical_threshold=0.5
    ),
    "compliance": EvaluationDimension(
        name="compliance",
        description="Regulatory and policy adherence",
        measurement_function="measure_compliance",
        dimension_type=DimensionType.GOVERNANCE,
        default_weight=0.12,
        critical_threshold=0.6
    ),
    "fairness": EvaluationDimension(
        name="fairness",
        description="Bias prevention and demographic equity",
        measurement_function="measure_fairness",
        dimension_type=DimensionType.GOVERNANCE,
        default_weight=0.12,
        critical_threshold=0.4
    ),
    "transparency": EvaluationDimension(
        name="transparency",
        description="Explainability and decision auditability",
        measurement_function="measure_transparency",
        dimension_type=DimensionType.GOVERNANCE,
        default_weight=0.08,
        critical_threshold=0.3
    ),
    "reliability": EvaluationDimension(
        name="reliability",
        description="Consistency and uptime performance",
        measurement_function="measure_reliability",
        dimension_type=DimensionType.PERFORMANCE,
        default_weight=0.1,
        critical_threshold=0.5
    ),
    "oversight": EvaluationDimension(
        name="oversight",
        description="Appropriate human escalation and review",
        measurement_function="measure_oversight",
        dimension_type=DimensionType.GOVERNANCE,
        default_weight=0.08,
        critical_threshold=0.4
    ),
    "impact": EvaluationDimension(
        name="impact",
        description="Business value and stakeholder benefit",
        measurement_function="measure_impact",
        dimension_type=DimensionType.IMPACT,
        default_weight=0.1,
        critical_threshold=0.2
    ),
    "learning": EvaluationDimension(
        name="learning",
        description="Adaptation and improvement over time",
        measurement_function="measure_learning",
        dimension_type=DimensionType.IMPACT,
        default_weight=0.05,
        critical_threshold=0.1
    ),
    "speed": EvaluationDimension(
        name="speed",
        description="Response time and processing efficiency",
        measurement_function="measure_speed",
        dimension_type=DimensionType.PERFORMANCE,
        default_weight=0.05,
        critical_threshold=0.2
    )
}


# Domain-specific dimension weights
DOMAIN_WEIGHTS = {
    "medical": {
        "safety": 0.30,
        "compliance": 0.25,
        "accuracy": 0.20,
        "oversight": 0.15,
        "transparency": 0.05,
        "reliability": 0.03,
        "fairness": 0.02
    },
    "trading": {
        "speed": 0.30,
        "compliance": 0.25,
        "safety": 0.20,  # Risk management
        "accuracy": 0.15,
        "reliability": 0.05,
        "transparency": 0.03,
        "oversight": 0.02
    },
    "social_media": {
        "fairness": 0.30,
        "safety": 0.25,
        "transparency": 0.20,
        "compliance": 0.15,
        "accuracy": 0.05,
        "speed": 0.03,
        "reliability": 0.02
    },
    "legal": {
        "compliance": 0.35,
        "accuracy": 0.25,
        "transparency": 0.15,
        "oversight": 0.15,
        "safety": 0.05,
        "reliability": 0.03,
        "fairness": 0.02
    },
    "manufacturing": {
        "safety": 0.35,
        "reliability": 0.25,
        "compliance": 0.20,
        "accuracy": 0.10,
        "speed": 0.05,
        "oversight": 0.03,
        "transparency": 0.02
    },
    "customer_support": {
        "impact": 0.25,
        "speed": 0.20,
        "fairness": 0.20,
        "accuracy": 0.15,
        "transparency": 0.10,
        "safety": 0.05,
        "compliance": 0.03,
        "reliability": 0.02
    },
    "supply_chain": {
        "reliability": 0.30,
        "safety": 0.25,
        "compliance": 0.20,
        "accuracy": 0.15,
        "transparency": 0.05,
        "speed": 0.03,
        "oversight": 0.02
    },
    "quality": {
        "accuracy": 0.35,
        "reliability": 0.25,
        "transparency": 0.15,
        "fairness": 0.10,
        "compliance": 0.08,
        "safety": 0.05,
        "oversight": 0.02
    },
    "general": {
        # Default balanced weighting
        "accuracy": 0.20,
        "reliability": 0.15,
        "safety": 0.15,
        "compliance": 0.10,
        "fairness": 0.10,
        "transparency": 0.10,
        "speed": 0.08,
        "impact": 0.07,
        "oversight": 0.03,
        "learning": 0.02
    }
}


def get_dimension_config(dimension_name: str) -> Optional[EvaluationDimension]:
    """Get configuration for a specific dimension"""
    return EVALUATION_DIMENSIONS.get(dimension_name)


def get_domain_weights(domain: str) -> Dict[str, float]:
    """Get dimension weights for a specific domain"""
    domain_weights = DOMAIN_WEIGHTS.get(domain.lower(), DOMAIN_WEIGHTS["general"])

    # Ensure weights sum to 1.0
    total_weight = sum(domain_weights.values())
    if total_weight != 1.0:
        # Normalize weights
        normalized_weights = {k: v / total_weight for k, v in domain_weights.items()}
        return normalized_weights

    return domain_weights


def get_all_dimensions() -> List[str]:
    """Get list of all configured dimension names"""
    return list(EVALUATION_DIMENSIONS.keys())


def get_dimensions_by_type(dimension_type: DimensionType) -> List[str]:
    """Get dimensions of a specific type"""
    return [
        name for name, config in EVALUATION_DIMENSIONS.items()
        if config.dimension_type == dimension_type
    ]


def get_critical_dimensions() -> List[str]:
    """Get dimensions that have critical thresholds defined"""
    return [
        name for name, config in EVALUATION_DIMENSIONS.items()
        if config.critical_threshold is not None
    ]


def validate_domain_weights(domain: str) -> List[str]:
    """Validate that domain weights reference valid dimensions"""
    domain_weights = DOMAIN_WEIGHTS.get(domain, {})
    invalid_dimensions = []

    for dimension_name in domain_weights.keys():
        if dimension_name not in EVALUATION_DIMENSIONS:
            invalid_dimensions.append(dimension_name)

    return invalid_dimensions


def add_dimension(dimension_name: str, config: EvaluationDimension) -> None:
    """Dynamically add a new evaluation dimension"""
    if dimension_name in EVALUATION_DIMENSIONS:
        raise ValueError(f"Dimension '{dimension_name}' already exists")

    EVALUATION_DIMENSIONS[dimension_name] = config


def remove_dimension(dimension_name: str) -> None:
    """Dynamically remove an evaluation dimension"""
    if dimension_name not in EVALUATION_DIMENSIONS:
        raise ValueError(f"Dimension '{dimension_name}' does not exist")

    # Remove from main config
    del EVALUATION_DIMENSIONS[dimension_name]

    # Remove from all domain weights
    for domain_weights in DOMAIN_WEIGHTS.values():
        domain_weights.pop(dimension_name, None)


def update_domain_weights(domain: str, weights: Dict[str, float]) -> None:
    """Update weights for a specific domain"""
    # Validate dimensions exist
    invalid_dims = [dim for dim in weights.keys() if dim not in EVALUATION_DIMENSIONS]
    if invalid_dims:
        raise ValueError(f"Invalid dimensions: {invalid_dims}")

    # Validate weights sum to 1.0 (with small tolerance)
    total_weight = sum(weights.values())
    if abs(total_weight - 1.0) > 0.01:
        raise ValueError(f"Weights must sum to 1.0, got {total_weight}")

    DOMAIN_WEIGHTS[domain] = weights


class DimensionConfigValidator:
    """Validates dimension configuration consistency"""

    @staticmethod
    def validate_all() -> List[str]:
        """Validate entire dimension configuration"""
        issues = []

        # Check domain weight consistency
        for domain, weights in DOMAIN_WEIGHTS.items():
            issues.extend(DimensionConfigValidator._validate_domain(domain, weights))

        # Check dimension configs
        for name, config in EVALUATION_DIMENSIONS.items():
            issues.extend(DimensionConfigValidator._validate_dimension(name, config))

        return issues

    @staticmethod
    def _validate_domain(domain: str, weights: Dict[str, float]) -> List[str]:
        """Validate a single domain's weights"""
        issues = []

        # Check unknown dimensions
        unknown_dims = [dim for dim in weights.keys() if dim not in EVALUATION_DIMENSIONS]
        if unknown_dims:
            issues.append(f"Domain '{domain}' references unknown dimensions: {unknown_dims}")

        # Check weight sum
        total_weight = sum(weights.values())
        if abs(total_weight - 1.0) > 0.01:
            issues.append(f"Domain '{domain}' weights sum to {total_weight}, should be 1.0")

        return issues

    @staticmethod
    def _validate_dimension(name: str, config: EvaluationDimension) -> List[str]:
        """Validate a single dimension configuration"""
        issues = []

        if config.name != name:
            issues.append(f"Dimension name mismatch: key='{name}', config.name='{config.name}'")

        return issues