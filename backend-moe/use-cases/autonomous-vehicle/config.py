"""
Autonomous Vehicle Training Data Annotation Configuration
=======================================================

Safety-critical configuration for AV perception training data.
Zero tolerance for missed pedestrians, regulatory compliance required.
"""

from typing import Dict, List, Any
from enum import Enum

# Domain Identity
DOMAIN_NAME = "autonomous-vehicle"
DOMAIN_DISPLAY_NAME = "Autonomous Vehicle Training Data"
DOMAIN_DESCRIPTION = "Safety-critical annotation of dashcam footage for AV perception models with zero-miss tolerance for pedestrians"
TEAM_LEAD = "AV Safety Team Lead"
TEAM_CONTACT = "av-safety@company.com"

# Domain Stakes (affects quality thresholds and review requirements)
class DomainStakes(Enum):
    LOW = "low"           # Content/entertainment - mistakes are annoying
    MEDIUM = "medium"     # Business/productivity - mistakes cost money
    HIGH = "high"         # Security/finance - mistakes have serious consequences
    CRITICAL = "critical" # Safety/medical - mistakes can cause harm

DOMAIN_STAKES = DomainStakes.CRITICAL  # AV is life-critical

# Quality Configuration - CRITICAL safety requirements
QUALITY_CONFIG = {
    # Minimum confidence for accepting results
    "min_confidence": 0.98,  # Extremely high accuracy required for safety

    # When to require human review
    "human_review_threshold": 0.85,
    "always_require_human_review": True,  # Always require human oversight

    # Quality dimensions and their weights (safety-focused)
    "quality_dimensions": {
        "pedestrian_recall": 0.40,        # ZERO MISS TOLERANCE - highest weight
        "vehicle_detection_accuracy": 0.25, # High importance for safety
        "3d_box_precision": 0.20,         # Critical for distance/collision
        "lane_marking_accuracy": 0.10,    # Important for path planning
        "completeness": 0.05              # All objects detected
    },

    # Domain-specific quality rules - STRICT
    "domain_quality_rules": {
        "pedestrian_recall_minimum": 1.00,        # 100% - ZERO MISSES ALLOWED
        "vehicle_detection_precision": 0.99,      # 99% precision required
        "vehicle_detection_recall": 0.99,         # 99% recall required
        "3d_box_error_max_cm": 10,                # <10cm error at <50m distance
        "lane_pixel_error_max": 5,                # <5 pixel error for lanes
        "traffic_light_accuracy": 1.00,           # 100% accuracy for signals
        "child_detection_escalation": True,       # Always escalate children
        "max_processing_time_minutes": 2,         # 2 minutes per clip
        "require_confidence_explanation": True,   # Regulatory requirement
        "require_dual_annotation_safety_critical": True,
        "audit_trail_required": True              # Regulatory compliance
    }
}

# Performance Targets
PERFORMANCE_TARGETS = {
    "target_latency_seconds": 120,        # 2 minutes per clip
    "target_throughput_per_hour": 1667,   # 50K hours/month ÷ 30 days ÷ 24 hours
    "target_accuracy_percent": 98,        # 98% overall accuracy
    "max_retry_attempts": 1,              # Limited retries for safety-critical
    "timeout_seconds": 600                # 10 minutes max per clip
}

# Worker Configuration - Safety-first
WORKER_CONFIG = {
    # Types of workers this domain uses
    "supported_worker_types": [
        "ai_specialist_cv",       # AI agent specialized for computer vision
        "human_expert_av",        # Human AV annotation expert
        "human_reviewer_safety",  # Human safety reviewer
        "expert_annotator_3d"     # Expert in 3D annotation
    ],

    # Worker selection preferences (safety-first)
    "preferred_worker_type": "human_expert_av",  # Humans preferred for safety
    "fallback_worker_type": "ai_specialist_cv",

    # When to escalate to humans (conservative)
    "escalation_rules": {
        "low_confidence": True,           # Always escalate low confidence
        "conflicting_results": True,      # Always escalate conflicts
        "safety_critical_objects": True,  # Always escalate pedestrians/children
        "rare_events": True,             # Always escalate rare events
        "weather_conditions": True,      # Escalate adverse weather
        "client_request": True          # Escalate when client requests
    }
}

# Domain-Specific Settings - AV Safety Requirements
DOMAIN_SETTINGS = {
    "autonomous_vehicle": {
        # Video processing configuration
        "supported_video_formats": ["mp4", "avi", "mov", "mkv"],
        "max_video_duration_minutes": 60,
        "target_fps": 30,
        "max_file_size_gb": 10,  # Higher than security due to quality needs

        # Object Classes with Priority Levels
        "object_priorities": {
            "safety_critical": {
                "classes": ["pedestrian", "cyclist", "vehicle", "child"],
                "zero_miss_tolerance": True,
                "dual_annotation_required": True,
                "escalation_required": ["child", "unclear_pedestrian"]
            },
            "high_importance": {
                "classes": ["traffic_light", "traffic_sign", "lane_marking"],
                "accuracy_requirement": 0.99,
                "human_validation_required": True
            },
            "context_important": {
                "classes": ["drivable_surface", "barrier", "static_object"],
                "accuracy_requirement": 0.95,
                "ai_automation_allowed": True
            }
        },

        # Annotation Requirements
        "annotation_types": {
            "3d_bounding_boxes": {
                "pedestrian": {"required": True, "error_tolerance_cm": 5},
                "cyclist": {"required": True, "error_tolerance_cm": 8},
                "vehicle": {"required": True, "error_tolerance_cm": 10},
                "child": {"required": True, "error_tolerance_cm": 3}
            },
            "attributes": {
                "occlusion_percentage": {"range": [0, 100], "required": True},
                "truncation_flag": {"type": "boolean", "required": True},
                "distance_meters": {"range": [0, 200], "required": True},
                "motion_vector": {"type": "2d_vector", "required": True},
                "orientation_degrees": {"range": [0, 360], "required": True}
            },
            "lane_markings": {
                "types": ["solid_white", "dashed_white", "solid_yellow", "dashed_yellow", "construction"],
                "pixel_accuracy_required": 5,
                "continuity_validation": True
            },
            "traffic_elements": {
                "traffic_light": {"state_required": True, "orientation_required": True},
                "traffic_sign": {"type_required": True, "visibility_required": True, "relevance_to_ego": True}
            }
        },

        # Quality Thresholds per Annotation Type
        "quality_thresholds": {
            "pedestrian_recall": 1.00,          # ZERO MISSES
            "cyclist_recall": 1.00,             # ZERO MISSES
            "vehicle_precision": 0.99,          # 99% precision
            "vehicle_recall": 0.99,             # 99% recall
            "child_detection_accuracy": 1.00,   # 100% for children
            "3d_box_accuracy_cm": 10,           # <10cm error
            "lane_pixel_accuracy": 5,           # <5 pixel error
            "traffic_light_accuracy": 1.00,     # 100% for signals
            "depth_estimation_error_percent": 15, # <15% error in distance
            "completeness_min": 0.95            # 95% of objects detected
        },

        # Safety and Regulatory
        "safety_requirements": {
            "zero_miss_classes": ["pedestrian", "cyclist", "child"],
            "always_escalate": ["child_uncertain", "ambiguous_object", "accident"],
            "regulatory_compliance": True,
            "explainable_decisions": True,
            "audit_trail_retention_days": 2555,  # 7 years for regulatory
            "certification_required": ["av_annotation", "safety_critical", "3d_estimation"]
        },

        # Rare Event Handling
        "rare_events": {
            "accident": {"escalate": True, "priority": "immediate", "flag_sequence": True},
            "construction": {"flag_sequence": True, "expert_review": True},
            "unusual_object": {"escalate": True, "document_required": True},
            "adverse_weather": {"flag_entire_video": True, "special_handling": True},
            "sensor_degradation": {"flag_quality": True, "technical_review": True},
            "emergency_vehicle": {"priority": "high", "special_annotation": True}
        },

        # Environmental Conditions
        "environmental_factors": {
            "weather_conditions": ["clear", "light_rain", "heavy_rain", "snow", "fog"],
            "lighting_conditions": ["day", "night", "dawn", "dusk", "heavy_shadow"],
            "difficulty_modifiers": {
                "heavy_rain": 1.5,
                "snow": 1.5,
                "fog": 2.0,
                "night": 1.3,
                "heavy_shadow": 1.2
            }
        },

        # Escalation Rules - Conservative for Safety
        "auto_escalate_scenarios": [
            "any_pedestrian_detected",
            "child_or_uncertain_age",
            "accident_or_near_miss",
            "construction_zone",
            "adverse_weather_conditions",
            "sensor_glare_or_degradation",
            "ambiguous_object_classification",
            "novel_scenario_not_in_training",
            "ego_vehicle_speed_over_60mph",
            "crowded_scene_5plus_people",
            "poor_lighting_conditions",
            "heavy_occlusion_over_50_percent"
        ]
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

    # Database configuration - Domain-specific for compliance
    "use_domain_specific_db": True,  # Separate DB for regulatory compliance
    "db_table_prefix": DOMAIN_NAME,
    "backup_frequency_hours": 6,    # More frequent backups for safety data

    # Monitoring and logging - Enhanced for safety
    "log_level": "DEBUG",  # Detailed logging for safety analysis
    "enable_metrics": True,
    "enable_tracing": True,
    "alert_on_safety_violations": True,
    "regulatory_reporting_enabled": True
}

# Development Settings
DEVELOPMENT_CONFIG = {
    # Settings for development and testing
    "mock_external_services": False,
    "enable_debug_mode": False,     # Disabled for safety-critical
    "test_data_path": f"use-cases/{DOMAIN_NAME}/tests/data/",
    "enable_hot_reload": False,     # Disabled for safety-critical
    "safety_test_mode": True        # Special safety testing mode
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
    """Get quality thresholds adjusted for CRITICAL safety level"""
    base_threshold = QUALITY_CONFIG["min_confidence"]

    # CRITICAL domain gets maximum thresholds
    stakes_multiplier = {
        DomainStakes.LOW: 0.9,
        DomainStakes.MEDIUM: 1.0,
        DomainStakes.HIGH: 1.1,
        DomainStakes.CRITICAL: 1.2  # Maximum safety requirements
    }

    multiplier = stakes_multiplier[DOMAIN_STAKES]

    return {
        "min_confidence": min(0.99, base_threshold * multiplier),  # Cap at 99%
        "human_review_threshold": QUALITY_CONFIG["human_review_threshold"],
        "quality_dimensions": QUALITY_CONFIG["quality_dimensions"],
        "pedestrian_recall_minimum": 1.00,  # Non-negotiable
        "safety_critical_accuracy": 0.98    # Minimum for all safety objects
    }

def get_safety_requirements() -> Dict[str, Any]:
    """Get safety-specific requirements for AV annotation"""
    return DOMAIN_SETTINGS["autonomous_vehicle"]["safety_requirements"]

def get_escalation_rules() -> List[str]:
    """Get list of scenarios that trigger automatic escalation"""
    return DOMAIN_SETTINGS["autonomous_vehicle"]["auto_escalate_scenarios"]

def validate_config() -> List[str]:
    """Validate configuration and return any errors"""
    errors = []

    # Critical validations for safety
    if DOMAIN_STAKES != DomainStakes.CRITICAL:
        errors.append("CRITICAL: Domain stakes must be CRITICAL for autonomous vehicle annotation")

    if QUALITY_CONFIG["domain_quality_rules"]["pedestrian_recall_minimum"] < 1.00:
        errors.append("CRITICAL: Pedestrian recall must be 1.00 (zero miss tolerance)")

    if not QUALITY_CONFIG["domain_quality_rules"]["always_require_human_review"]:
        errors.append("CRITICAL: Human review must always be required for safety")

    if TEAM_LEAD == "AV Safety Team Lead":
        errors.append("Please update TEAM_LEAD with actual safety team lead name")

    # Performance validation
    if PERFORMANCE_TARGETS["target_latency_seconds"] <= 0:
        errors.append("target_latency_seconds must be positive")

    # Safety requirement validation
    safety_reqs = get_safety_requirements()
    if not safety_reqs.get("regulatory_compliance"):
        errors.append("CRITICAL: Regulatory compliance must be enabled")

    if not safety_reqs.get("audit_trail_retention_days"):
        errors.append("CRITICAL: Audit trail retention must be configured")

    return errors

# Validate configuration on import
_config_errors = validate_config()
if _config_errors:
    print("⚠️  SAFETY-CRITICAL Configuration Issues:")
    for error in _config_errors:
        print(f"   - {error}")
    if any("CRITICAL" in error for error in _config_errors):
        print("   🚨 CRITICAL ERRORS FOUND - System may not meet safety requirements!")
    print("   Please update config.py before deploying to production.")