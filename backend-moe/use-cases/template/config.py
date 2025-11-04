"""
Domain Configuration Template
============================

Configure your domain-specific settings here.
Each team can customize these values for their use case.
"""

from typing import Dict, List, Any
from enum import Enum

# Domain Identity
DOMAIN_NAME = "template"  # Change this to your domain name
DOMAIN_DISPLAY_NAME = "Template Domain"  # Human-readable name
DOMAIN_DESCRIPTION = "Template domain for new use case implementation"
TEAM_LEAD = "team-lead-name"  # Change this to your name
TEAM_CONTACT = "team-lead@company.com"  # Your contact email

# Domain Stakes (affects quality thresholds and review requirements)
class DomainStakes(Enum):
    LOW = "low"           # Content/entertainment - mistakes are annoying
    MEDIUM = "medium"     # Business/productivity - mistakes cost money
    HIGH = "high"         # Security/finance - mistakes have serious consequences
    CRITICAL = "critical" # Safety/medical - mistakes can cause harm

DOMAIN_STAKES = DomainStakes.MEDIUM  # Change based on your domain

# Quality Configuration
QUALITY_CONFIG = {
    # Minimum confidence for accepting results
    "min_confidence": 0.85,

    # When to require human review
    "human_review_threshold": 0.70,
    "always_require_human_review": False,

    # Quality dimensions and their weights
    "quality_dimensions": {
        "accuracy": 0.4,      # How correct is the result?
        "completeness": 0.3,  # Did we address everything?
        "consistency": 0.3    # Does this match our standards?
    },

    # Domain-specific quality rules
    "domain_quality_rules": {
        "max_processing_time_minutes": 30,
        "require_citations": False,
        "require_confidence_explanation": True
    }
}

# Performance Targets
PERFORMANCE_TARGETS = {
    "target_latency_seconds": 60,        # How fast should we be?
    "target_throughput_per_hour": 100,   # How many tasks per hour?
    "target_accuracy_percent": 95,       # What accuracy do we aim for?
    "max_retry_attempts": 3,             # How many times to retry failed tasks?
    "timeout_seconds": 300               # When to give up on a task?
}

# Worker Configuration
WORKER_CONFIG = {
    # Types of workers this domain uses
    "supported_worker_types": [
        "ai_specialist",      # AI agent specialized for this domain
        "ai_generalist",      # General-purpose AI agent
        "human_expert",       # Human domain expert
        "human_reviewer"      # Human quality reviewer
    ],

    # Worker selection preferences
    "preferred_worker_type": "ai_specialist",
    "fallback_worker_type": "ai_generalist",

    # When to escalate to humans
    "escalation_rules": {
        "low_confidence": True,      # Escalate when confidence < threshold
        "conflicting_results": True, # Escalate when experts disagree
        "complex_cases": False,      # Escalate based on complexity score
        "client_request": True       # Escalate when client specifically requests
    }
}

# Domain-Specific Settings
DOMAIN_SETTINGS = {
    # Add your domain-specific configuration here
    # Examples:
    # "medical": {
    #     "require_medical_license": True,
    #     "hipaa_compliance": True,
    #     "required_certifications": ["board_certified"]
    # },
    # "financial": {
    #     "regulatory_compliance": ["SEC", "FINRA"],
    #     "audit_trail_required": True,
    #     "real_time_monitoring": True
    # },
    # "content": {
    #     "content_policies": ["no_violence", "family_friendly"],
    #     "language_detection": True,
    #     "cultural_sensitivity": True
    # }
}

# Integration Settings
INTEGRATION_CONFIG = {
    # How this domain connects to shared systems
    "use_shared_memory": True,
    "use_shared_quality_system": True,
    "use_shared_monitoring": True,

    # API configuration
    "api_prefix": f"/api/{DOMAIN_NAME}",
    "enable_swagger_docs": True,
    "require_authentication": True,

    # Database configuration
    "use_domain_specific_db": False,  # True if you need your own database
    "db_table_prefix": DOMAIN_NAME,

    # Monitoring and logging
    "log_level": "INFO",
    "enable_metrics": True,
    "enable_tracing": True
}

# Development Settings
DEVELOPMENT_CONFIG = {
    # Settings for development and testing
    "mock_external_services": False,
    "enable_debug_mode": False,
    "test_data_path": f"use-cases/{DOMAIN_NAME}/tests/data/",
    "enable_hot_reload": True
}

def get_domain_config() -> Dict[str, Any]:
    """Get complete domain configuration"""
    return {
        "domain": {
            "name": DOMAIN_NAME,
            "display_name": DOMAIN_DISPLAY_NAME,
            "description": DOMAIN_DESCRIPTION,
            "stakes": DOMAIN_STAKES.value,
            "team_lead": TEAM_LEAD,
            "team_contact": TEAM_CONTACT
        },
        "quality": QUALITY_CONFIG,
        "performance": PERFORMANCE_TARGETS,
        "workers": WORKER_CONFIG,
        "domain_settings": DOMAIN_SETTINGS,
        "integration": INTEGRATION_CONFIG,
        "development": DEVELOPMENT_CONFIG
    }

def get_quality_thresholds() -> Dict[str, float]:
    """Get quality thresholds for this domain"""
    base_threshold = QUALITY_CONFIG["min_confidence"]

    # Adjust thresholds based on domain stakes
    stakes_multiplier = {
        DomainStakes.LOW: 0.9,       # Slightly lower standards
        DomainStakes.MEDIUM: 1.0,    # Standard thresholds
        DomainStakes.HIGH: 1.1,      # Higher standards
        DomainStakes.CRITICAL: 1.2   # Highest standards
    }

    multiplier = stakes_multiplier[DOMAIN_STAKES]

    return {
        "min_confidence": min(0.95, base_threshold * multiplier),
        "human_review_threshold": QUALITY_CONFIG["human_review_threshold"],
        "quality_dimensions": QUALITY_CONFIG["quality_dimensions"]
    }

def validate_config() -> List[str]:
    """Validate configuration and return any errors"""
    errors = []

    # Required fields
    if DOMAIN_NAME == "template":
        errors.append("Please change DOMAIN_NAME from 'template' to your actual domain name")

    if TEAM_LEAD == "team-lead-name":
        errors.append("Please update TEAM_LEAD with your actual name")

    # Quality validation
    if QUALITY_CONFIG["min_confidence"] > 1.0 or QUALITY_CONFIG["min_confidence"] < 0.0:
        errors.append("min_confidence must be between 0.0 and 1.0")

    # Performance validation
    if PERFORMANCE_TARGETS["target_latency_seconds"] <= 0:
        errors.append("target_latency_seconds must be positive")

    return errors

# Validate configuration on import
_config_errors = validate_config()
if _config_errors:
    print("⚠️  Configuration Warnings:")
    for error in _config_errors:
        print(f"   - {error}")
    print("   Please update config.py before implementing your domain.")