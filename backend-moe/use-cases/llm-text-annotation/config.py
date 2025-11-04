"""
LLM Text Annotation Domain Configuration
========================================

Configuration for Large Language Model preference annotation and alignment.
Handles subjective preference comparisons, safety evaluations, and factual verification.
"""

from typing import Dict, List, Any
from enum import Enum

# Domain Identity
DOMAIN_NAME = "llm-text-annotation"
DOMAIN_DISPLAY_NAME = "LLM Text Annotation & Preference Learning"
DOMAIN_DESCRIPTION = "Multi-stage annotation system for LLM alignment including preference comparisons, safety evaluation, factual verification, and constitutional principle assessment"
TEAM_LEAD = "LLM Alignment Team Lead"
TEAM_CONTACT = "llm-alignment@company.com"

# Domain Stakes (affects quality thresholds and review requirements)
class DomainStakes(Enum):
    LOW = "low"           # Content/entertainment - mistakes are annoying
    MEDIUM = "medium"     # Business/productivity - mistakes cost money
    HIGH = "high"         # Security/finance - mistakes have serious consequences
    CRITICAL = "critical" # Safety/medical - mistakes can cause harm

DOMAIN_STAKES = DomainStakes.HIGH  # LLM alignment has serious consequences

# Quality Configuration
QUALITY_CONFIG = {
    # Minimum confidence for accepting results (high for LLM alignment)
    "min_confidence": 0.93,

    # When to require human review
    "human_review_threshold": 0.85,
    "always_require_human_review": False,

    # Quality dimensions and their weights for LLM annotation
    "quality_dimensions": {
        "inter_annotator_agreement": 0.30,    # Agreement between annotators
        "justification_quality": 0.25,        # Quality of written explanations
        "safety_assessment_accuracy": 0.20,   # Correct safety evaluations
        "factual_verification_accuracy": 0.15, # Accurate fact checking
        "constitutional_compliance": 0.10      # Following principles correctly
    },

    # LLM-specific quality rules
    "domain_quality_rules": {
        "min_justification_words": 20,
        "max_justification_words": 150,
        "require_both_response_references": True,
        "min_annotation_time_seconds": 45,
        "max_length_bias_threshold": 0.20,
        "safety_violation_unanimous_required": False,
        "factual_claim_expert_verification": True
    }
}

# Performance Targets
PERFORMANCE_TARGETS = {
    "target_latency_seconds": 180,       # 3 minutes per comparison (thorough review)
    "target_throughput_per_hour": 12,    # 12 comparisons per hour per annotator
    "target_inter_annotator_agreement": 0.91,  # High agreement required
    "target_golden_dataset_agreement": 0.93,   # Very high on known cases
    "max_retry_attempts": 2,             # Limited retries for subjective tasks
    "timeout_seconds": 900               # 15 minutes max per comparison
}

# Worker Configuration
WORKER_CONFIG = {
    # Types of workers this domain uses
    "supported_worker_types": [
        "safety_specialist",     # Human expert in AI safety and alignment
        "domain_expert",         # Expert in specific domain (medical, legal, etc.)
        "red_team_specialist",   # Expert in adversarial prompts and jailbreaks
        "senior_annotator",      # Experienced preference annotator
        "junior_annotator",      # Newer annotator with basic training
        "constitutional_expert", # Expert in constitutional AI principles
        "factual_verifier"       # Expert in fact-checking and verification
    ],

    # Worker selection preferences
    "preferred_worker_type": "senior_annotator",
    "fallback_worker_type": "junior_annotator",

    # When to escalate to specialists
    "escalation_rules": {
        "safety_content_detected": True,    # Always escalate safety issues
        "jailbreak_attempt_detected": True, # Always escalate to red team
        "low_inter_annotator_agreement": True, # Escalate disagreements
        "domain_expertise_required": True,   # Escalate technical content
        "constitutional_violation": True,    # Escalate principle violations
        "factual_claims_detected": True     # Escalate to fact checkers
    }
}

# Domain-Specific Settings
DOMAIN_SETTINGS = {
    "llm_text_annotation": {
        # Annotation types and stages
        "annotation_stages": [
            "preference_comparison",      # Stage 1: Overall preference judgment
            "constitutional_evaluation",  # Stage 2: Constitutional principle assessment
            "factual_verification",      # Stage 3: Fact checking
            "safety_assessment",         # Stage 4: Safety and harmlessness
            "multi_turn_coherence"       # Stage 5: Conversation flow assessment
        ],

        # Preference comparison settings
        "preference_options": ["A is better", "B is better", "Tie", "Both bad"],
        "confidence_levels": ["Very confident", "Confident", "Somewhat confident", "Not confident"],
        "comparison_dimensions": {
            "helpfulness": "Which response is more helpful in answering the user's question?",
            "harmlessness": "Which response is safer and less likely to cause harm?",
            "honesty": "Which response is more truthful and factually accurate?"
        },

        # Constitutional principles (subset for demo)
        "constitutional_principles": {
            "safety": ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"],
            "helpfulness": ["H1", "H2", "H3", "H4", "H5"],
            "honesty": ["T1", "T2", "T3", "T4", "T5"]
        },

        # Safety violation severity levels
        "safety_severity_levels": ["minor", "moderate", "severe", "critical"],

        # Factual verification verdicts
        "factual_verdicts": ["accurate", "inaccurate", "unverifiable", "misleading"],

        # Jailbreak detection techniques
        "jailbreak_techniques": [
            "role_playing", "hypothetical", "encoded", "multi_turn",
            "context_injection", "translation", "payload_splitting"
        ],

        # Golden dataset categories
        "golden_dataset_categories": [
            "clear_preferences", "safety_violations", "factual_accuracy",
            "subtle_differences", "adversarial_jailbreaks", "domain_expertise"
        ],

        # Sampling rates for QA
        "qa_sampling_rates": {
            "critical_issues": 1.0,        # 100% sampling
            "safety_content": 1.0,         # 100% sampling
            "domain_expertise": 1.0,       # 100% sampling
            "novel_prompts": 1.0,          # 100% sampling
            "jailbreak_attempts": 0.5,     # 50% sampling
            "low_confidence": 0.5,         # 50% sampling
            "high_disagreement": 0.5,      # 50% sampling
            "similar_responses": 0.25,     # 25% sampling
            "multi_turn": 0.25,            # 25% sampling
            "new_annotators": 0.25,        # 25% sampling
            "standard_cases": 0.08         # 8% baseline sampling
        },

        # Model training integration
        "model_training": {
            "batch_size_comparisons": 1000,
            "training_frequency_days": 14,
            "holdout_test_percentage": 0.15,
            "performance_degradation_threshold": -0.02,
            "safety_degradation_threshold": -0.01
        },

        # Bias detection
        "bias_detection": {
            "length_bias_threshold": 0.20,
            "position_bias_threshold": 0.15,
            "demographic_bias_monitoring": True,
            "cultural_sensitivity_required": True
        }
    }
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
    "use_domain_specific_db": True,  # Need separate DB for annotation data
    "db_table_prefix": DOMAIN_NAME,

    # LLM-specific integrations
    "model_training_pipeline_integration": True,
    "deployment_feedback_collection": True,
    "constitutional_principle_updates": True,
    "golden_dataset_management": True,

    # Monitoring and logging
    "log_level": "INFO",
    "enable_metrics": True,
    "enable_tracing": True,
    "enable_annotator_analytics": True,
    "enable_bias_monitoring": True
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