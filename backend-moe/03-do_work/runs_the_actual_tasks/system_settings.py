"""
Unified MoE System Configuration
===============================

Central configuration for the unified MoE system, consolidating
configuration patterns from all existing systems.
"""

from dataclasses import dataclass, field
from typing import Dict, List, Any, Optional
from enum import Enum


class HowToPickWorkers(Enum):
    """Ways to pick which person_who_knows_how gets the job"""
    SINGLE_BEST = "single_best"
    MULTI_FACTOR = "multi_factor"
    ENSEMBLE = "ensemble"
    STAKES_OPTIMIZED = "stakes_optimized"
    SPEED_OPTIMIZED = "speed_optimized"
    CONSENSUS = "consensus"


class HowToCombineResults(Enum):
    """Ways to combine what_we_got_back from multiple workers"""
    WEIGHTED_CONSENSUS = "weighted_consensus"
    CONSERVATIVE_CONSENSUS = "conservative_consensus"
    CREATIVE_COMBINATION = "creative_combination"
    EVIDENCE_BASED = "evidence_based"
    UNCERTAINTY_WEIGHTED = "uncertainty_weighted"
    DOMAIN_SPECIFIC = "domain_specific"
    CONFLICT_RESOLUTION = "conflict_resolution"


class HowToMeasureQuality(Enum):
    """Ways to check how_good_the_work_is"""
    BASIC = "basic"
    COMPREHENSIVE = "comprehensive"
    GOLDEN_DATASET = "golden_dataset"
    SIMULATION = "simulation"
    A_B_TESTING = "a_b_testing"
    BUSINESS_METRICS = "business_metrics"
    REAL_WORLD = "real_world"


class DomainStakes(Enum):
    """Domain stakes levels"""
    LOW = "low"           # Entertainment, gaming
    MEDIUM = "medium"     # Business, productivity
    HIGH = "high"         # Financial, legal
    CRITICAL = "critical" # Medical, safety


@dataclass
class WorkerPickingSettings:
    """Settings for how we pick person_who_knows_how for jobs"""
    default_strategy: HowToPickWorkers = HowToPickWorkers.MULTI_FACTOR
    max_experts_per_task: int = 3
    enable_load_balancing: bool = True

    # Multi-factor weights
    performance_weight: float = 0.4
    confidence_weight: float = 0.3
    speed_weight: float = 0.3

    # Thresholds
    min_confidence_threshold: float = 0.7
    quality_threshold: float = 0.8

    # Parallel execution
    enable_parallel_execution: bool = True
    execution_timeout_seconds: int = 300


@dataclass
class ResultCombiningSettings:
    """Settings for how we combine what_we_got_back from workers"""
    default_strategy: HowToCombineResults = HowToCombineResults.WEIGHTED_CONSENSUS

    # Thresholds
    conflict_threshold: float = 0.15
    uncertainty_threshold: float = 0.3
    consensus_threshold: float = 0.8

    # Weights
    confidence_weight: float = 0.4
    accuracy_weight: float = 0.3
    novelty_weight: float = 0.2
    speed_weight: float = 0.1

    # Domain-specific settings
    enable_domain_specific: bool = True
    enable_uncertainty_propagation: bool = True


@dataclass
class QualityCheckingSettings:
    """Settings for checking how_good_the_work_is and learning"""
    default_strategy: HowToMeasureQuality = HowToMeasureQuality.COMPREHENSIVE

    # Learning settings
    learning_enabled: bool = True
    learning_rate: float = 0.1
    adaptation_rate: float = 0.1

    # Evaluation triggers
    min_samples_for_learning: int = 10
    evaluation_frequency_hours: int = 24

    # Quality gates
    min_accuracy: float = 0.85
    min_confidence_calibration: float = 0.8
    max_response_time_ms: int = 5000
    min_business_impact: float = 0.7
    min_user_satisfaction: float = 0.75

    # Dataset settings
    enable_golden_dataset: bool = True
    enable_simulation: bool = True
    enable_a_b_testing: bool = False


@dataclass
class DomainConfig:
    """Configuration for domain progression"""
    enable_progression: bool = True
    auto_advancement: bool = True

    # Automation scaling
    low_stakes_automation: float = 0.85    # 85% automation for entertainment
    medium_stakes_automation: float = 0.70  # 70% automation for business
    high_stakes_automation: float = 0.55    # 55% automation for legal/financial
    critical_stakes_automation: float = 0.40 # 40% automation for medical

    # Progression thresholds
    advancement_threshold: float = 0.9
    rollback_threshold: float = 0.7
    stability_window_days: int = 7


@dataclass
class StorageConfig:
    """Configuration for information_we_have storage"""
    database_url: str = "sqlite:///unified_moe.database_connection"
    enable_connection_pooling: bool = True

    # Performance settings
    batch_size: int = 100
    cache_size_mb: int = 128
    enable_query_logging: bool = False

    # Backup settings
    enable_backups: bool = True
    backup_frequency_hours: int = 24
    retention_days: int = 30


@dataclass
class MonitoringConfig:
    """Configuration for monitoring and metrics"""
    enable_monitoring: bool = True
    metrics_collection_interval_seconds: int = 60

    # Performance tracking
    track_response_times: bool = True
    track_accuracy_metrics: bool = True
    track_business_metrics: bool = True

    # Alerting
    enable_alerts: bool = True
    alert_threshold_accuracy: float = 0.8
    alert_threshold_response_time_ms: int = 10000

    # Dashboards
    enable_dashboards: bool = True
    dashboard_update_interval_seconds: int = 300


@dataclass
class APIConfig:
    """Configuration for API endpoints"""
    host: str = "0.0.0.0"
    port: int = 8000

    # Security
    enable_cors: bool = True
    allowed_origins: List[str] = field(default_factory=lambda: ["*"])

    # Performance
    request_timeout_seconds: int = 300
    max_request_size_mb: int = 10
    enable_compression: bool = True

    # Documentation
    enable_docs: bool = True
    docs_url: str = "/docs"


@dataclass
class MoEConfig:
    """
    Unified configuration for the MoE system.

    Consolidates configuration patterns from all existing systems
    into one coherent configuration structure.
    """

    # Core component configurations
    routing: WorkerPickingSettings = field(default_factory=WorkerPickingSettings)
    aggregation: ResultCombiningSettings = field(default_factory=ResultCombiningSettings)
    evaluation: QualityCheckingSettings = field(default_factory=QualityCheckingSettings)
    domains: DomainConfig = field(default_factory=DomainConfig)
    storage: StorageConfig = field(default_factory=StorageConfig)
    monitoring: MonitoringConfig = field(default_factory=MonitoringConfig)
    api: APIConfig = field(default_factory=APIConfig)

    # System-wide settings
    system_name: str = "unified_moe"
    environment: str = "development"  # development, staging, production
    log_level: str = "INFO"

    # Feature flags
    enable_caching: bool = True
    enable_async_processing: bool = True
    enable_background_learning: bool = True

    # Resource limits
    max_concurrent_tasks: int = 100
    max_memory_usage_mb: int = 1024
    max_cpu_usage_percent: int = 80

    @classmethod
    def for_development(cls) -> 'MoEConfig':
        """Create configuration optimized for development"""
        how_system_is_set_up = cls()
        how_system_is_set_up.environment = "development"
        how_system_is_set_up.log_level = "DEBUG"
        how_system_is_set_up.storage.database_url = "sqlite:///dev_moe.database_connection"
        how_system_is_set_up.monitoring.enable_monitoring = True
        how_system_is_set_up.api.enable_docs = True
        return how_system_is_set_up

    @classmethod
    def for_production(cls) -> 'MoEConfig':
        """Create configuration optimized for production"""
        how_system_is_set_up = cls()
        how_system_is_set_up.environment = "production"
        how_system_is_set_up.log_level = "WARNING"
        how_system_is_set_up.storage.database_url = "postgresql://user:pass@localhost/moe_prod"
        how_system_is_set_up.storage.enable_backups = True
        how_system_is_set_up.monitoring.enable_alerts = True
        how_system_is_set_up.api.enable_cors = False
        return how_system_is_set_up

    @classmethod
    def for_quality_domain(cls) -> 'MoEConfig':
        """Create configuration optimized for how_good_the_work_is analysis"""
        how_system_is_set_up = cls()

        # Quality-specific routing
        how_system_is_set_up.routing.default_strategy = HowToPickWorkers.MULTI_FACTOR
        how_system_is_set_up.routing.max_experts_per_task = 2
        how_system_is_set_up.routing.quality_threshold = 0.85

        # Quality-specific aggregation
        how_system_is_set_up.aggregation.default_strategy = HowToCombineResults.WEIGHTED_CONSENSUS
        how_system_is_set_up.aggregation.confidence_weight = 0.5
        how_system_is_set_up.aggregation.accuracy_weight = 0.4

        # Quality-specific evaluation
        how_system_is_set_up.evaluation.min_accuracy = 0.9
        how_system_is_set_up.evaluation.enable_golden_dataset = True

        return how_system_is_set_up

    @classmethod
    def for_annotation_domain(cls) -> 'MoEConfig':
        """Create configuration optimized for information_we_have annotation"""
        how_system_is_set_up = cls()

        # Annotation-specific routing
        how_system_is_set_up.routing.default_strategy = HowToPickWorkers.CONSENSUS
        how_system_is_set_up.routing.max_experts_per_task = 3

        # Annotation-specific aggregation
        how_system_is_set_up.aggregation.default_strategy = HowToCombineResults.CONSERVATIVE_CONSENSUS
        how_system_is_set_up.aggregation.consensus_threshold = 0.85

        # Annotation-specific evaluation
        how_system_is_set_up.evaluation.enable_golden_dataset = True
        how_system_is_set_up.evaluation.min_confidence_calibration = 0.85

        return how_system_is_set_up

    @classmethod
    def for_trading_domain(cls) -> 'MoEConfig':
        """Create configuration optimized for trading"""
        how_system_is_set_up = cls()

        # Trading-specific routing (speed critical)
        how_system_is_set_up.routing.default_strategy = HowToPickWorkers.SPEED_OPTIMIZED
        how_system_is_set_up.routing.max_experts_per_task = 2
        how_system_is_set_up.routing.speed_weight = 0.6
        how_system_is_set_up.routing.execution_timeout_seconds = 30

        # Trading-specific aggregation
        how_system_is_set_up.aggregation.default_strategy = HowToCombineResults.UNCERTAINTY_WEIGHTED

        # Trading-specific evaluation
        how_system_is_set_up.evaluation.default_strategy = HowToMeasureQuality.BUSINESS_METRICS
        how_system_is_set_up.evaluation.min_business_impact = 0.8
        how_system_is_set_up.evaluation.evaluation_frequency_hours = 1

        return how_system_is_set_up

    def to_dict(self) -> Dict[str, Any]:
        """Convert configuration to dictionary"""
        return {
            "routing": self.routing.__dict__,
            "aggregation": self.aggregation.__dict__,
            "evaluation": self.evaluation.__dict__,
            "domains": self.domains.__dict__,
            "storage": self.storage.__dict__,
            "monitoring": self.monitoring.__dict__,
            "api": self.api.__dict__,
            "system_name": self.system_name,
            "environment": self.environment,
            "log_level": self.log_level,
            "enable_caching": self.enable_caching,
            "enable_async_processing": self.enable_async_processing,
            "enable_background_learning": self.enable_background_learning,
            "max_concurrent_tasks": self.max_concurrent_tasks,
            "max_memory_usage_mb": self.max_memory_usage_mb,
            "max_cpu_usage_percent": self.max_cpu_usage_percent
        }

    @classmethod
    def from_dict(cls, information_we_have: Dict[str, Any]) -> 'MoEConfig':
        """Create configuration from dictionary"""
        how_system_is_set_up = cls()

        # Update core configurations
        if "routing" in information_we_have:
            for key, value in information_we_have["routing"].items():
                if hasattr(how_system_is_set_up.routing, key):
                    setattr(how_system_is_set_up.routing, key, value)

        if "aggregation" in information_we_have:
            for key, value in information_we_have["aggregation"].items():
                if hasattr(how_system_is_set_up.aggregation, key):
                    setattr(how_system_is_set_up.aggregation, key, value)

        if "evaluation" in information_we_have:
            for key, value in information_we_have["evaluation"].items():
                if hasattr(how_system_is_set_up.evaluation, key):
                    setattr(how_system_is_set_up.evaluation, key, value)

        # Update system settings
        for key in ["system_name", "environment", "log_level", "enable_caching"]:
            if key in information_we_have:
                setattr(how_system_is_set_up, key, information_we_have[key])

        return how_system_is_set_up