"""
🍎 Agricultural Robotics Domain Configuration

Configuration for robotic apple harvesting annotation system.
Handles 20+ apple varieties with seasonal constraints and robot feedback loops.
"""

from datetime import datetime
from typing import Dict, List, Optional

# ===== BASIC DOMAIN INFORMATION =====
DOMAIN_NAME = "agricultural-robotics"
DOMAIN_DESCRIPTION = "Robotic apple harvesting with variety-specific annotation and seasonal optimization"
DOMAIN_STAKES = "high"  # Economic impact: missed fruit = lost revenue, damage = quality issues

# Team Information
TEAM_LEAD = "Agricultural Robotics Team Lead"
TEAM_MEMBERS = [
    "Fruit Detection Specialist",
    "Ripeness Classification Expert",
    "Robotic Manipulation Engineer",
    "Orchard Operations Manager"
]

# ===== AGRICULTURAL-SPECIFIC SETTINGS =====

# Apple Varieties (20 major commercial varieties)
APPLE_VARIETIES = [
    # Primary varieties (high volume)
    "honeycrisp", "gala", "granny_smith", "red_delicious", "golden_delicious",
    "fuji", "braeburn", "jonathan", "mcintosh", "rome",

    # Secondary varieties
    "pink_lady", "cripps_pink", "jazz", "kanzi", "envy",
    "cosmic_crisp", "sugarbee", "snapdragon", "autumn_glory", "opal"
]

# Seasonal Configuration
HARVEST_SEASONS = {
    "early_season": {"months": [8], "varieties": ["gala", "mcintosh", "red_delicious"]},
    "mid_season": {"months": [9], "varieties": ["honeycrisp", "jonathan", "golden_delicious"]},
    "late_season": {"months": [10, 11], "varieties": ["granny_smith", "fuji", "braeburn"]},
    "off_season": {"months": [12, 1, 2, 3, 4, 5, 6, 7], "varieties": []}  # Training period
}

# Orchard Conditions
ENVIRONMENTAL_CONDITIONS = [
    "direct_sun",      # Hard shadows, high contrast
    "overcast",        # Even lighting, ideal conditions
    "shade",           # Low light, higher noise
    "wet",             # Water droplets, reflection issues
    "windy"            # Motion blur, branch movement
]

# ===== PERFORMANCE TARGETS =====
PERFORMANCE_TARGETS = {
    # Detection Requirements (high recall priority)
    "apple_detection_recall": 0.984,  # Can't miss harvestable fruit
    "false_positive_rate": 0.05,      # Some false positives acceptable
    "segmentation_iou": 0.88,          # Precise masks for grasp planning

    # Ripeness Classification (variety-specific)
    "ripeness_accuracy_target": 0.95,
    "ripeness_accuracy_minimum": 0.90,

    # Robot Performance (field validation)
    "grasp_success_rate": 0.90,       # Robot must successfully pick
    "damage_rate_maximum": 0.03,      # <3% fruit damage acceptable

    # Throughput (seasonal pressure)
    "images_per_day": 16667,          # 500K images/month during harvest
    "trees_per_day": 3333,            # ~5 images per tree
    "annotation_cost_per_image": 0.85,

    # Automation Levels
    "detection_automation": 0.82,
    "ripeness_automation": 0.68,      # More human expertise needed
    "grasp_planning_automation": 0.71,
    "overall_automation": 0.70
}

# ===== QUALITY THRESHOLDS =====
QUALITY_CONFIG = {
    # Confidence thresholds by component
    "detection_confidence": {
        "ai_threshold": 0.85,
        "human_verification_threshold": 0.75,
        "reject_threshold": 0.60
    },

    # Ripeness classification confidence (variety-aware)
    "ripeness_confidence": {
        "established_varieties": 0.90,  # High confidence for known varieties
        "new_varieties": 0.70,          # Lower confidence, more human input
        "human_override_always": True   # Human judgment wins for ripeness
    },

    # Grasp planning confidence (based on success history)
    "grasp_confidence": {
        "high_success_threshold": 0.92,  # >92% historical success
        "medium_success_threshold": 0.85,
        "low_success_threshold": 0.75,
        "require_expert_threshold": 0.60
    },

    # Quality scoring weights (agricultural priorities)
    "quality_weights": {
        "detection_recall": 0.35,        # Critical: can't miss fruit
        "ripeness_accuracy": 0.25,       # Important: harvest timing
        "grasp_success": 0.25,           # Important: robot performance
        "defect_detection": 0.10,        # Moderate: quality control
        "processing_speed": 0.05         # Minor: efficiency
    },

    # Escalation triggers
    "escalation_thresholds": {
        "missing_apples": 0.15,          # >15% detection miss rate
        "ripeness_disagreement": 2,      # Non-adjacent class disagreement
        "grasp_failure_rate": 0.20,      # >20% grasp failures
        "damage_rate": 0.05,             # >5% fruit damage
        "processing_too_slow": 0.40      # >40% slower than target
    }
}

# ===== ANNOTATION SPECIFICATIONS =====
ANNOTATION_SPECS = {
    # Detection annotations
    "detection": {
        "apple_bounding_box": "required",
        "apple_segmentation_mask": "required",
        "apple_count": "auto_calculated",
        "stem_location_3d": "required",        # Critical for grasp planning
        "apple_diameter_mm": "required"
    },

    # Ripeness classification (variety-specific models)
    "ripeness": {
        "classes": ["underripe", "ready", "overripe"],
        "confidence_required": True,
        "variety_specific_model": True,
        "temporal_validation": True,           # Check against days_post_bloom
        "human_override_allowed": True
    },

    # Defect detection
    "defects": {
        "types": ["bruising", "rot", "insect_damage", "skin_blemish"],
        "severity": ["minor", "moderate", "reject"],
        "size_measurement": "required_if_present",
        "impact_on_grasp": "required_assessment"
    },

    # Grasp planning (robot-specific)
    "grasp_planning": {
        "grasp_point_3d": "required",
        "approach_vector": "required",
        "grip_force_newtons": "required",      # Variety and ripeness dependent
        "collision_risk_assessment": "required",
        "pick_order_in_cluster": "required_if_clustered"
    },

    # Environmental metadata
    "environment": {
        "lighting_condition": "required",
        "weather": "optional",
        "occlusion_level": "auto_calculated",
        "branch_density": "required",
        "days_post_bloom": "optional_but_valuable"
    }
}

# ===== ROUTING CONFIGURATION =====
ROUTING_CONFIG = {
    # Worker specialization based on agricultural expertise
    "specializations": {
        "variety_expert": {
            "varieties": "specific_list",      # Each expert certified for specific varieties
            "min_accuracy": 0.95,
            "priority_routing": True
        },
        "ripeness_specialist": {
            "focus": "ripeness_classification",
            "all_varieties": True,
            "min_accuracy": 0.93
        },
        "defect_specialist": {
            "focus": "defect_detection",
            "min_recall": 0.90,
            "damage_assessment": True
        },
        "grasp_engineer": {
            "focus": "grasp_planning",
            "min_success_rate": 0.88,
            "collision_expertise": True
        },
        "senior_annotator": {
            "all_tasks": True,
            "escalation_handler": True,
            "trainer_role": True
        }
    },

    # Seasonal routing adjustments
    "seasonal_adjustments": {
        "peak_season": {
            "speed_weight_increase": 0.20,
            "accuracy_tolerance_decrease": 0.05,
            "batch_size_increase": 1.5
        },
        "off_season": {
            "accuracy_weight_increase": 0.20,
            "training_priority": True,
            "new_variety_focus": True
        }
    },

    # Complexity-based routing
    "complexity_factors": {
        "apple_count": {"high": 15, "medium": 8, "low": 3},
        "occlusion_level": {"high": 0.6, "medium": 0.3, "low": 0.1},
        "lighting_difficulty": {"poor": ["direct_sun", "shade"], "good": ["overcast"]},
        "cluster_density": {"high": 5, "medium": 3, "low": 1},
        "new_variety": {"penalty": 2.0}  # Route new varieties to experts
    }
}

# ===== ROBOT FEEDBACK INTEGRATION =====
ROBOT_FEEDBACK_CONFIG = {
    # Field performance tracking
    "feedback_speed": "same_day",          # Robot reports back daily
    "success_tracking": {
        "pick_attempts": True,
        "successful_picks": True,
        "grasp_failures": True,
        "fruit_damage": True,
        "collision_events": True
    },

    # Learning adjustments based on robot performance
    "adjustment_rates": {
        "annotator_weight_change": 0.08,    # Faster learning from field data
        "ai_threshold_change": 0.03,
        "grasp_model_update": 0.05,
        "grip_force_adjustment": 0.5        # Newtons per failure
    },

    # Alert thresholds
    "performance_alerts": {
        "daily_success_rate_minimum": 0.85,
        "damage_rate_maximum": 0.05,
        "repeated_failure_threshold": 3,    # Same failure type 3x
        "annotator_attribution_threshold": 5 # 5+ failures traced to annotator
    }
}

# ===== DOMAIN-SPECIFIC VALIDATION =====
VALIDATION_CONFIG = {
    # Golden dataset structure
    "golden_dataset": {
        "varieties_required": APPLE_VARIETIES,
        "samples_per_variety": {
            "simple_scenes": 30,
            "ripeness_variation": 20,
            "defect_examples": 15,
            "dense_clusters": 10,
            "environmental_challenges": 25
        },
        "total_target": 2000  # Comprehensive coverage
    },

    # Seasonal recalibration
    "seasonal_updates": {
        "ripeness_model_update": True,
        "defect_prevalence_update": True,
        "size_expectation_update": True,
        "grip_force_calibration": True
    },

    # Variety-specific learning
    "new_variety_protocol": {
        "minimum_samples_for_model": 50,
        "expert_annotation_required": 200,
        "competence_timeline_days": 21,
        "baseline_variety_selection": "similarity_based"
    }
}

def get_current_season() -> str:
    """Determine current harvest season based on date"""
    current_month = datetime.now().month

    for season, config in HARVEST_SEASONS.items():
        if current_month in config["months"]:
            return season

    return "off_season"

def get_active_varieties() -> List[str]:
    """Get varieties currently being harvested"""
    current_season = get_current_season()
    return HARVEST_SEASONS[current_season]["varieties"]

def is_peak_harvest_season() -> bool:
    """Check if we're in peak harvest (mid-season)"""
    return get_current_season() == "mid_season"

def get_variety_specific_thresholds(variety: str) -> Dict:
    """Get quality thresholds specific to an apple variety"""
    base_thresholds = QUALITY_CONFIG["ripeness_confidence"]

    if variety in ["honeycrisp", "gala", "granny_smith"]:
        # Well-established varieties
        return {
            "confidence_threshold": base_thresholds["established_varieties"],
            "model_maturity": "high",
            "human_validation_rate": 0.10
        }
    elif variety in APPLE_VARIETIES[-5:]:  # Last 5 are newer varieties
        return {
            "confidence_threshold": base_thresholds["new_varieties"],
            "model_maturity": "developing",
            "human_validation_rate": 0.40
        }
    else:
        return {
            "confidence_threshold": 0.85,
            "model_maturity": "medium",
            "human_validation_rate": 0.20
        }

def get_seasonal_adjustments() -> Dict:
    """Get current seasonal routing and quality adjustments"""
    current_season = get_current_season()

    if current_season == "peak_season":
        return ROUTING_CONFIG["seasonal_adjustments"]["peak_season"]
    elif current_season == "off_season":
        return ROUTING_CONFIG["seasonal_adjustments"]["off_season"]
    else:
        return {}  # No special adjustments for early/late season

def get_domain_config():
    """Get complete domain configuration"""
    return {
        "domain_name": DOMAIN_NAME,
        "domain_description": DOMAIN_DESCRIPTION,
        "domain_stakes": DOMAIN_STAKES,
        "team_info": {
            "lead": TEAM_LEAD,
            "members": TEAM_MEMBERS
        },
        "performance_targets": PERFORMANCE_TARGETS,
        "quality_config": QUALITY_CONFIG,
        "annotation_specs": ANNOTATION_SPECS,
        "routing_config": ROUTING_CONFIG,
        "robot_feedback": ROBOT_FEEDBACK_CONFIG,
        "validation_config": VALIDATION_CONFIG,
        "current_season": get_current_season(),
        "active_varieties": get_active_varieties(),
        "seasonal_adjustments": get_seasonal_adjustments()
    }

def get_quality_thresholds():
    """Get quality thresholds for current conditions"""
    config = QUALITY_CONFIG.copy()

    # Apply seasonal adjustments
    seasonal_adjustments = get_seasonal_adjustments()
    if seasonal_adjustments:
        # Adjust thresholds based on season
        if "accuracy_tolerance_decrease" in seasonal_adjustments:
            # Peak season - slightly lower accuracy tolerance for speed
            for threshold_type in config:
                if isinstance(config[threshold_type], dict):
                    for key, value in config[threshold_type].items():
                        if isinstance(value, float) and "threshold" in key:
                            config[threshold_type][key] *= (1 - seasonal_adjustments["accuracy_tolerance_decrease"])

    return config

# Configuration validation
def validate_configuration():
    """Validate that configuration is properly set up for agricultural domain"""
    issues = []

    if DOMAIN_NAME == "template":
        issues.append("DOMAIN_NAME must be changed from 'template' to 'agricultural-robotics'")

    if TEAM_LEAD == "team-lead-name":
        issues.append("TEAM_LEAD must be updated with actual team lead name")

    if len(APPLE_VARIETIES) < 15:
        issues.append("Agricultural domain requires support for at least 15 apple varieties")

    if PERFORMANCE_TARGETS["apple_detection_recall"] < 0.98:
        issues.append("Apple detection recall must be ≥98% for agricultural applications")

    # Check seasonal configuration
    current_season = get_current_season()
    if current_season != "off_season" and not get_active_varieties():
        issues.append(f"No varieties configured for current season: {current_season}")

    return issues

if __name__ == "__main__":
    # Run configuration validation
    issues = validate_configuration()
    if issues:
        print("❌ Configuration Issues:")
        for issue in issues:
            print(f"  - {issue}")
    else:
        print("✅ Agricultural robotics configuration is valid")

    # Display current status
    print(f"\n📊 Current Status:")
    print(f"  Season: {get_current_season()}")
    print(f"  Active Varieties: {', '.join(get_active_varieties())}")
    print(f"  Total Varieties Supported: {len(APPLE_VARIETIES)}")
    print(f"  Peak Season: {'Yes' if is_peak_harvest_season() else 'No'}")
    print(f"  Target Automation: {PERFORMANCE_TARGETS['overall_automation']:.1%}")
    print(f"  Detection Recall Target: {PERFORMANCE_TARGETS['apple_detection_recall']:.1%}")