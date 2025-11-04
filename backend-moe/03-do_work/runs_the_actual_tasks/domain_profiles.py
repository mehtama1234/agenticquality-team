"""
Domain Behavior Profiles
=======================

Predefined domain behavior profiles that configure the entire MoE system
for specific domains. Makes it easy to add new domains or experiment with
different domain configurations.
"""

from dataclasses import dataclass
from typing import Dict, Any, List, Optional
from enum import Enum

from .settings_keeper import config_manager, ConfigurationType
from .evaluation_config import get_domain_weights


class DomainCategory(Enum):
    """Categories of domains based on risk and requirements"""
    CRITICAL_SAFETY = "critical_safety"      # Medical, manufacturing safety
    HIGH_COMPLIANCE = "high_compliance"      # Legal, financial, trading
    CUSTOMER_FACING = "customer_facing"      # Support, social media
    ANALYTICAL = "analytical"                # Quality, research, data analysis
    GENERAL_PURPOSE = "general_purpose"      # Business, operational tasks


class AggregationStrategy(Enum):
    """Available aggregation strategies"""
    CONSERVATIVE_CONSENSUS = "conservative_consensus"
    WEIGHTED_CONSENSUS = "weighted_consensus"
    EVIDENCE_BASED = "evidence_based"
    DOMAIN_SPECIFIC = "domain_specific"
    DIMENSION_AWARE = "dimension_aware"


@dataclass
class DomainProfile:
    """Complete configuration profile for a domain"""
    name: str
    category: DomainCategory
    description: str

    # Strategy preferences
    preferred_aggregation_strategy: AggregationStrategy
    requires_consensus: bool
    max_experts_preferred: int

    # Risk tolerance
    min_confidence_threshold: float
    min_quality_threshold: float
    max_uncertainty_tolerance: float

    # Human oversight requirements
    always_require_human_review: bool
    human_review_confidence_threshold: float
    critical_decision_review: bool

    # Performance requirements
    max_acceptable_latency_ms: int
    prioritize_speed_over_quality: bool

    # Dimension weights (inherit from evaluation_config but allow overrides)
    dimension_weight_overrides: Dict[str, float]

    # Custom configuration overrides
    config_overrides: Dict[str, Any]


class DomainProfileManager:
    """Manages domain profiles and applies them to the configuration system"""

    def __init__(self):
        self.profiles: Dict[str, DomainProfile] = {}
        self._initialize_default_profiles()

    def _initialize_default_profiles(self):
        """Initialize all default domain profiles"""

        # Critical Safety Domains
        self.add_profile(DomainProfile(
            name="medical",
            category=DomainCategory.CRITICAL_SAFETY,
            description="Medical diagnosis, treatment, and patient safety",
            preferred_aggregation_strategy=AggregationStrategy.CONSERVATIVE_CONSENSUS,
            requires_consensus=True,
            max_experts_preferred=3,
            min_confidence_threshold=0.95,
            min_quality_threshold=0.90,
            max_uncertainty_tolerance=0.05,
            always_require_human_review=False,
            human_review_confidence_threshold=0.95,
            critical_decision_review=True,
            max_acceptable_latency_ms=30000,  # 30 seconds acceptable for medical
            prioritize_speed_over_quality=False,
            dimension_weight_overrides={
                "safety": 0.35,
                "compliance": 0.25,
                "accuracy": 0.20,
                "oversight": 0.15,
                "transparency": 0.05
            },
            config_overrides={
                "aggregator.consensus.threshold": 0.05,  # Very strict consensus
                "domain.aggregation.medical.min_confidence": 0.95,
                "domain.aggregation.medical.max_disagreement": 0.05,
                "domain.review.medical.min_confidence": 0.95,
                "evaluator.risk.low_confidence_threshold": 0.85,
            }
        ))

        self.add_profile(DomainProfile(
            name="manufacturing",
            category=DomainCategory.CRITICAL_SAFETY,
            description="Manufacturing quality control and safety",
            preferred_aggregation_strategy=AggregationStrategy.CONSERVATIVE_CONSENSUS,
            requires_consensus=True,
            max_experts_preferred=3,
            min_confidence_threshold=0.90,
            min_quality_threshold=0.85,
            max_uncertainty_tolerance=0.10,
            always_require_human_review=False,
            human_review_confidence_threshold=0.90,
            critical_decision_review=True,
            max_acceptable_latency_ms=10000,  # 10 seconds for manufacturing
            prioritize_speed_over_quality=False,
            dimension_weight_overrides={
                "safety": 0.40,
                "reliability": 0.25,
                "compliance": 0.20,
                "accuracy": 0.10,
                "speed": 0.05
            },
            config_overrides={
                "aggregator.consensus.threshold": 0.10,
                "domain.aggregation.manufacturing.min_confidence": 0.90,
                "domain.review.manufacturing.min_confidence": 0.90,
            }
        ))

        # High Compliance Domains
        self.add_profile(DomainProfile(
            name="legal",
            category=DomainCategory.HIGH_COMPLIANCE,
            description="Legal analysis, contract review, regulatory compliance",
            preferred_aggregation_strategy=AggregationStrategy.EVIDENCE_BASED,
            requires_consensus=True,
            max_experts_preferred=3,
            min_confidence_threshold=0.90,
            min_quality_threshold=0.85,
            max_uncertainty_tolerance=0.15,
            always_require_human_review=False,
            human_review_confidence_threshold=0.90,
            critical_decision_review=True,
            max_acceptable_latency_ms=60000,  # 1 minute for legal analysis
            prioritize_speed_over_quality=False,
            dimension_weight_overrides={
                "compliance": 0.35,
                "accuracy": 0.25,
                "transparency": 0.15,
                "oversight": 0.15,
                "safety": 0.05,
                "reliability": 0.03,
                "fairness": 0.02
            },
            config_overrides={
                "domain.aggregation.legal.min_confidence": 0.90,
                "domain.review.legal.min_confidence": 0.90,
                "evaluator.suggestion.min_evidence_count": 5,  # Legal needs more evidence
            }
        ))

        self.add_profile(DomainProfile(
            name="trading",
            category=DomainCategory.HIGH_COMPLIANCE,
            description="Financial trading, risk management, market analysis",
            preferred_aggregation_strategy=AggregationStrategy.WEIGHTED_CONSENSUS,
            requires_consensus=False,  # Speed is critical
            max_experts_preferred=2,   # Faster with fewer experts
            min_confidence_threshold=0.85,
            min_quality_threshold=0.80,
            max_uncertainty_tolerance=0.20,
            always_require_human_review=False,
            human_review_confidence_threshold=0.85,
            critical_decision_review=True,
            max_acceptable_latency_ms=1000,  # 1 second for trading
            prioritize_speed_over_quality=True,
            dimension_weight_overrides={
                "speed": 0.35,
                "compliance": 0.25,
                "safety": 0.20,  # Risk management
                "accuracy": 0.15,
                "reliability": 0.05
            },
            config_overrides={
                "domain.aggregation.trading.min_confidence": 0.85,
                "router.threshold.speed_normalization_ms": 1000,  # Very fast normalization
                "aggregator.threshold.fast_processing_ms": 200,   # Very fast threshold
                "aggregator.threshold.slow_processing_ms": 1000,  # Penalize slow processing heavily
            }
        ))

        # Customer Facing Domains
        self.add_profile(DomainProfile(
            name="customer_support",
            category=DomainCategory.CUSTOMER_FACING,
            description="Customer service, support ticket resolution",
            preferred_aggregation_strategy=AggregationStrategy.WEIGHTED_CONSENSUS,
            requires_consensus=False,
            max_experts_preferred=2,
            min_confidence_threshold=0.75,
            min_quality_threshold=0.70,
            max_uncertainty_tolerance=0.30,
            always_require_human_review=False,
            human_review_confidence_threshold=0.75,
            critical_decision_review=False,
            max_acceptable_latency_ms=5000,  # 5 seconds for customer support
            prioritize_speed_over_quality=True,
            dimension_weight_overrides={
                "impact": 0.25,
                "speed": 0.20,
                "fairness": 0.20,
                "accuracy": 0.15,
                "transparency": 0.10,
                "safety": 0.05,
                "compliance": 0.03,
                "reliability": 0.02
            },
            config_overrides={
                "router.threshold.speed_normalization_ms": 5000,
                "evaluator.review.min_confidence": 0.75,
                "evaluator.suggestion.slow_processing_threshold": 8000,
            }
        ))

        self.add_profile(DomainProfile(
            name="social_media",
            category=DomainCategory.CUSTOMER_FACING,
            description="Social media content moderation, community management",
            preferred_aggregation_strategy=AggregationStrategy.DIMENSION_AWARE,
            requires_consensus=True,  # Important for fairness
            max_experts_preferred=3,
            min_confidence_threshold=0.80,
            min_quality_threshold=0.75,
            max_uncertainty_tolerance=0.25,
            always_require_human_review=False,
            human_review_confidence_threshold=0.80,
            critical_decision_review=True,  # Content decisions can be controversial
            max_acceptable_latency_ms=3000,  # 3 seconds for social media
            prioritize_speed_over_quality=False,  # Fairness is critical
            dimension_weight_overrides={
                "fairness": 0.30,
                "safety": 0.25,
                "transparency": 0.20,
                "compliance": 0.15,
                "accuracy": 0.05,
                "speed": 0.03,
                "reliability": 0.02
            },
            config_overrides={
                "aggregator.consensus.threshold": 0.12,  # Require good consensus for fairness
                "evaluator.risk.low_confidence_threshold": 0.70,
            }
        ))

        # Analytical Domains
        self.add_profile(DomainProfile(
            name="quality",
            category=DomainCategory.ANALYTICAL,
            description="Quality analysis, annotation validation, data assessment",
            preferred_aggregation_strategy=AggregationStrategy.EVIDENCE_BASED,
            requires_consensus=True,
            max_experts_preferred=3,
            min_confidence_threshold=0.85,
            min_quality_threshold=0.80,
            max_uncertainty_tolerance=0.20,
            always_require_human_review=False,
            human_review_confidence_threshold=0.85,
            critical_decision_review=False,
            max_acceptable_latency_ms=15000,  # 15 seconds for quality analysis
            prioritize_speed_over_quality=False,
            dimension_weight_overrides={
                "accuracy": 0.35,
                "reliability": 0.25,
                "transparency": 0.15,
                "fairness": 0.10,
                "compliance": 0.08,
                "safety": 0.05,
                "oversight": 0.02
            },
            config_overrides={
                "evaluator.suggestion.low_consensus_threshold": 0.85,
                "evaluator.suggestion.min_evidence_count": 4,
            }
        ))

        self.add_profile(DomainProfile(
            name="research",
            category=DomainCategory.ANALYTICAL,
            description="Research analysis, academic review, scientific evaluation",
            preferred_aggregation_strategy=AggregationStrategy.EVIDENCE_BASED,
            requires_consensus=True,
            max_experts_preferred=4,  # More experts for research
            min_confidence_threshold=0.80,
            min_quality_threshold=0.75,
            max_uncertainty_tolerance=0.30,  # Research can tolerate more uncertainty
            always_require_human_review=False,
            human_review_confidence_threshold=0.80,
            critical_decision_review=False,
            max_acceptable_latency_ms=30000,  # 30 seconds for research
            prioritize_speed_over_quality=False,
            dimension_weight_overrides={
                "accuracy": 0.30,
                "transparency": 0.25,
                "learning": 0.15,
                "reliability": 0.10,
                "fairness": 0.10,
                "compliance": 0.05,
                "impact": 0.05
            },
            config_overrides={
                "router.max_experts_per_task": 4,
                "evaluator.suggestion.min_evidence_count": 6,  # Research needs lots of evidence
                "evaluator.confidence.optimal_evidence_count": 8.0,
            }
        ))

        # General Purpose Domain
        self.add_profile(DomainProfile(
            name="general",
            category=DomainCategory.GENERAL_PURPOSE,
            description="General business tasks, operational workflows",
            preferred_aggregation_strategy=AggregationStrategy.WEIGHTED_CONSENSUS,
            requires_consensus=False,
            max_experts_preferred=2,
            min_confidence_threshold=0.75,
            min_quality_threshold=0.70,
            max_uncertainty_tolerance=0.35,
            always_require_human_review=False,
            human_review_confidence_threshold=0.75,
            critical_decision_review=False,
            max_acceptable_latency_ms=10000,  # 10 seconds for general tasks
            prioritize_speed_over_quality=False,
            dimension_weight_overrides={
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
            },
            config_overrides={}  # Use all defaults
        ))

    def add_profile(self, profile: DomainProfile):
        """Add a domain profile"""
        self.profiles[profile.name] = profile

    def get_profile(self, domain_name: str) -> Optional[DomainProfile]:
        """Get a domain profile"""
        return self.profiles.get(domain_name)

    def apply_profile(self, domain_name: str) -> bool:
        """Apply a domain profile to the configuration system"""
        profile = self.get_profile(domain_name)
        if not profile:
            return False

        # Apply dimension weight overrides
        from .evaluation_config import update_domain_weights
        try:
            update_domain_weights(domain_name, profile.dimension_weight_overrides)
        except:
            pass  # Fallback if function doesn't exist

        # Apply configuration overrides
        for param_name, value in profile.config_overrides.items():
            try:
                config_manager.set(param_name, value, domain_name)
            except ValueError as e:
                print(f"Warning: Could not set {param_name} to {value} for domain {domain_name}: {e}")

        # Apply profile-based configuration
        domain_config = {
            f"domain.{domain_name}.max_experts": profile.max_experts_preferred,
            f"domain.{domain_name}.min_confidence": profile.min_confidence_threshold,
            f"domain.{domain_name}.min_quality": profile.min_quality_threshold,
            f"domain.{domain_name}.max_uncertainty": profile.max_uncertainty_tolerance,
            f"domain.{domain_name}.human_review_threshold": profile.human_review_confidence_threshold,
            f"domain.{domain_name}.max_latency_ms": profile.max_acceptable_latency_ms,
            f"domain.{domain_name}.prioritize_speed": profile.prioritize_speed_over_quality,
            f"domain.{domain_name}.requires_consensus": profile.requires_consensus,
            f"domain.{domain_name}.always_human_review": profile.always_require_human_review,
            f"domain.{domain_name}.preferred_strategy": profile.preferred_aggregation_strategy.value,
        }

        for param_name, value in domain_config.items():
            # Add these as dynamic parameters if they don't exist
            if param_name not in config_manager.parameters:
                config_manager.add_parameter(
                    param_name, value, ConfigurationType.THRESHOLD,
                    f"Domain-specific parameter for {domain_name}",
                    domain_specific=True, affects_components=["router", "aggregator", "evaluator"]
                )
            else:
                config_manager.set(param_name, value, domain_name)

        return True

    def create_custom_profile(self, base_domain: str, new_domain: str,
                            modifications: Dict[str, Any]) -> DomainProfile:
        """Create a custom domain profile based on existing profile"""
        base_profile = self.get_profile(base_domain)
        if not base_profile:
            raise ValueError(f"Base domain profile '{base_domain}' not found")

        # Create new profile as copy of base
        new_profile = DomainProfile(
            name=new_domain,
            category=base_profile.category,
            description=modifications.get('description', f"Custom profile based on {base_domain}"),
            preferred_aggregation_strategy=base_profile.preferred_aggregation_strategy,
            requires_consensus=base_profile.requires_consensus,
            max_experts_preferred=base_profile.max_experts_preferred,
            min_confidence_threshold=base_profile.min_confidence_threshold,
            min_quality_threshold=base_profile.min_quality_threshold,
            max_uncertainty_tolerance=base_profile.max_uncertainty_tolerance,
            always_require_human_review=base_profile.always_require_human_review,
            human_review_confidence_threshold=base_profile.human_review_confidence_threshold,
            critical_decision_review=base_profile.critical_decision_review,
            max_acceptable_latency_ms=base_profile.max_acceptable_latency_ms,
            prioritize_speed_over_quality=base_profile.prioritize_speed_over_quality,
            dimension_weight_overrides=base_profile.dimension_weight_overrides.copy(),
            config_overrides=base_profile.config_overrides.copy()
        )

        # Apply modifications
        for attr_name, value in modifications.items():
            if hasattr(new_profile, attr_name):
                setattr(new_profile, attr_name, value)

        self.add_profile(new_profile)
        return new_profile

    def get_profiles_by_category(self, category: DomainCategory) -> List[DomainProfile]:
        """Get all profiles in a category"""
        return [profile for profile in self.profiles.values() if profile.category == category]

    def list_all_profiles(self) -> Dict[str, Dict[str, Any]]:
        """Get summary of all profiles"""
        return {
            name: {
                "category": profile.category.value,
                "description": profile.description,
                "strategy": profile.preferred_aggregation_strategy.value,
                "min_confidence": profile.min_confidence_threshold,
                "max_latency_ms": profile.max_acceptable_latency_ms,
                "requires_consensus": profile.requires_consensus
            }
            for name, profile in self.profiles.items()
        }

    def validate_profile(self, profile: DomainProfile) -> List[str]:
        """Validate a domain profile for consistency"""
        issues = []

        # Check confidence thresholds
        if profile.min_confidence_threshold > 1.0 or profile.min_confidence_threshold < 0.0:
            issues.append(f"Invalid min_confidence_threshold: {profile.min_confidence_threshold}")

        if profile.human_review_confidence_threshold < profile.min_confidence_threshold:
            issues.append("Human review threshold should not be lower than min confidence threshold")

        # Check latency requirements vs speed priority
        if profile.prioritize_speed_over_quality and profile.max_acceptable_latency_ms > 10000:
            issues.append("Speed-prioritized domain has high latency tolerance")

        # Check dimension weight normalization
        total_weight = sum(profile.dimension_weight_overrides.values())
        if abs(total_weight - 1.0) > 0.01:
            issues.append(f"Dimension weights don't sum to 1.0: {total_weight}")

        # Check category-specific requirements
        if profile.category == DomainCategory.CRITICAL_SAFETY:
            if profile.min_confidence_threshold < 0.85:
                issues.append("Critical safety domain should require high confidence (>= 0.85)")
            if not profile.requires_consensus:
                issues.append("Critical safety domain should require consensus")

        return issues

    def export_profile(self, domain_name: str) -> Dict[str, Any]:
        """Export a domain profile to dictionary"""
        profile = self.get_profile(domain_name)
        if not profile:
            return {}

        return {
            "name": profile.name,
            "category": profile.category.value,
            "description": profile.description,
            "preferred_aggregation_strategy": profile.preferred_aggregation_strategy.value,
            "requires_consensus": profile.requires_consensus,
            "max_experts_preferred": profile.max_experts_preferred,
            "min_confidence_threshold": profile.min_confidence_threshold,
            "min_quality_threshold": profile.min_quality_threshold,
            "max_uncertainty_tolerance": profile.max_uncertainty_tolerance,
            "always_require_human_review": profile.always_require_human_review,
            "human_review_confidence_threshold": profile.human_review_confidence_threshold,
            "critical_decision_review": profile.critical_decision_review,
            "max_acceptable_latency_ms": profile.max_acceptable_latency_ms,
            "prioritize_speed_over_quality": profile.prioritize_speed_over_quality,
            "dimension_weight_overrides": profile.dimension_weight_overrides,
            "config_overrides": profile.config_overrides
        }


# Global domain profile manager
domain_profile_manager = DomainProfileManager()


def get_domain_profile(domain_name: str) -> Optional[DomainProfile]:
    """Convenience function to get domain profile"""
    return domain_profile_manager.get_profile(domain_name)


def apply_domain_profile(domain_name: str) -> bool:
    """Convenience function to apply domain profile"""
    return domain_profile_manager.apply_profile(domain_name)


def create_domain_profile(base_domain: str, new_domain: str, modifications: Dict[str, Any]) -> DomainProfile:
    """Convenience function to create custom domain profile"""
    return domain_profile_manager.create_custom_profile(base_domain, new_domain, modifications)