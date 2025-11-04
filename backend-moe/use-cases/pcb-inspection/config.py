"""
🔧 PCB Assembly Defect Detection Configuration
Electronics Manufacturing Quality Control for Pick-and-Place Robots

Configuration for robotic vision inspection in electronics manufacturing.
Handles component placement defects, solder quality, and surface defects.
"""

from datetime import datetime
from typing import Dict, List, Optional, Tuple
from enum import Enum

# ===== BASIC DOMAIN INFORMATION =====
DOMAIN_NAME = "pcb-inspection"
DOMAIN_DESCRIPTION = "PCB assembly defect detection for robotic inspection stations on production lines"
DOMAIN_STAKES = "critical"  # Device failure, recall risk, production line stoppage

# Team Information
TEAM_LEAD = "Electronics Manufacturing QA Lead"
TEAM_MEMBERS = [
    "Component Placement Specialist",
    "Solder Joint Expert",
    "Surface Defect Analyst",
    "Robot Integration Engineer",
    "3D Vision Specialist"
]

# ===== DEFECT CLASSIFICATION HIERARCHY =====

class DefectSeverity(Enum):
    CRITICAL = "critical"  # Zero tolerance - stops production
    MAJOR = "major"       # Functional impact - requires rework
    MINOR = "minor"       # Cosmetic or marginal - may pass

# Critical Defects (Zero tolerance)
CRITICAL_DEFECTS = [
    "missing_component",      # Required component absent
    "wrong_component",        # Incorrect part placed
    "reversed_polarity",      # Diode, capacitor, IC backwards
    "solder_bridge_power",    # Short between power/ground
    "lifted_pad",            # Pad separation (electrical open)
    "cracked_component",     # Visible fracture
    "severe_misalignment"    # Component >50% off pad
]

# Major Defects (Requires rework)
MAJOR_DEFECTS = [
    "tombstoning",           # Component standing vertical
    "insufficient_solder",   # <75% pad coverage
    "moderate_misalignment", # 25-50% off pad
    "cold_solder_joint",     # Poor wetting
    "solder_bridge_signal",  # Short between signals
    "excess_solder",         # No bridge but excessive
    "component_skew"         # >15 degrees rotation
]

# Minor Defects (Cosmetic)
MINOR_DEFECTS = [
    "small_scratch",         # <2mm, not through mask
    "contamination",         # Flux residue, particles
    "discoloration",         # Heat tint if electrical OK
    "label_defect",          # Silkscreen issues
    "minor_misalignment"     # <25% off pad
]

# ===== PERFORMANCE TARGETS =====
PERFORMANCE_TARGETS = {
    # Quality Requirements (Critical)
    "critical_defect_recall": 0.995,      # 99.5% recall on critical
    "major_defect_recall": 0.980,         # 98% recall on major
    "minor_defect_recall": 0.900,         # 90% recall on minor
    "overall_precision": 0.970,           # 97% precision
    "inter_annotator_agreement": 0.950,   # 95% agreement

    # Measurement Accuracy
    "3d_height_accuracy_mm": 0.05,        # ±50 microns
    "segmentation_pixel_accuracy": 0.98,  # Pixel-perfect
    "component_id_accuracy": 0.999,       # BOM matching

    # Production Integration
    "robot_decision_latency_ms": 500,     # Max 500ms for robot
    "line_speed_boards_per_minute": 30,   # 2 seconds per board
    "inspection_time_seconds": 2,         # Total inspection time

    # Cost Metrics
    "false_positive_cost_usd": 15,        # Line stoppage cost
    "false_negative_shipped_cost_usd": 200,     # Defect ships
    "false_negative_recall_cost_usd": 50000,    # Field failure recall

    # Throughput
    "images_per_month": 2000000,          # 2M images/month
    "production_lines": 50,               # 50 lines monitored
    "boards_per_day": 43200,              # 30/min * 60 * 24
    "annotation_cost_per_image": 0.50     # Target cost
}

# ===== ANNOTATION SPECIFICATIONS =====
ANNOTATION_SPECS = {
    "precision_requirements": {
        "segmentation_mask": "pixel_perfect",
        "bounding_box_margin_pixels": 5,
        "3d_height_accuracy_mm": 0.05,
        "component_id_required": True,
        "severity_assessment_required": True,
        "defect_size_mm2_required": True
    },

    "multi_view_requirements": {
        "required_views": ["top", "angled_45", "side"],
        "optional_views": ["bottom"],
        "view_registration_required": True,
        "registration_accuracy_mm": 0.1
    },

    "robot_action_mapping": {
        "rework_feasibility": True,           # Can robot fix?
        "gripper_approach_coords": True,      # Safe grasp points
        "rework_sequence_required": True,     # Step-by-step fix
        "inspection_confirmation": True       # How to verify fix
    },

    "edge_cases": {
        "conformal_coating": "flag_for_review",
        "flex_pcb": "check_against_flat_reference",
        "lead_free_solder": "adjust_visual_criteria",
        "dense_components": "mark_truncation",
        "reflective_surfaces": "flag_poor_quality"
    }
}

# ===== QUALITY THRESHOLDS =====
QUALITY_CONFIG = {
    # Confidence thresholds by severity
    "critical_confidence": {
        "ai_threshold": 0.90,
        "human_verification_threshold": 0.80,
        "reject_threshold": 0.70,
        "always_human_verify": True  # Critical always needs human
    },

    "major_confidence": {
        "ai_threshold": 0.85,
        "human_verification_threshold": 0.75,
        "reject_threshold": 0.60
    },

    "minor_confidence": {
        "ai_threshold": 0.80,
        "human_verification_threshold": 0.70,
        "reject_threshold": 0.50
    },

    # Quality weights for scoring
    "quality_weights": {
        "critical_recall": 0.40,      # Most important
        "major_recall": 0.25,
        "precision": 0.20,
        "measurement_accuracy": 0.10,
        "processing_speed": 0.05
    },

    # Escalation triggers
    "escalation_thresholds": {
        "critical_miss_rate": 0.005,  # >0.5% critical missed
        "false_positive_rate": 0.05,  # >5% false positives
        "measurement_disagreement": 0.20,  # >20% measurement diff
        "processing_too_slow": 0.5    # >500ms over target
    }
}

# ===== ROUTING CONFIGURATION =====
ROUTING_CONFIG = {
    # Worker specialization
    "specializations": {
        "component_placement": {
            "focus": ["missing", "wrong", "misalignment", "polarity"],
            "min_accuracy": 0.98,
            "bga_expertise_required": True
        },
        "solder_inspection": {
            "focus": ["bridges", "cold_joints", "insufficient", "excess"],
            "min_accuracy": 0.97,
            "3d_measurement_capability": True
        },
        "surface_defects": {
            "focus": ["scratches", "contamination", "cracks", "discoloration"],
            "min_accuracy": 0.95
        },
        "robot_integration": {
            "focus": ["rework_planning", "gripper_approach", "verification"],
            "robot_knowledge_required": True
        },
        "senior_inspector": {
            "all_defect_types": True,
            "escalation_handler": True,
            "training_capability": True
        }
    },

    # Production priority routing
    "production_priorities": {
        "urgent": {
            "max_latency_seconds": 1,
            "ai_first": True,
            "spot_check_rate": 0.10
        },
        "standard": {
            "max_latency_seconds": 5,
            "ai_human_hybrid": True,
            "validation_rate": 0.30
        },
        "quality_critical": {
            "max_latency_seconds": 30,
            "human_primary": True,
            "dual_inspection": True
        }
    },

    # Complexity factors for routing
    "complexity_factors": {
        "component_count": {"high": 200, "medium": 100, "low": 50},
        "has_bga": {"difficulty_add": 3},
        "has_qfn": {"difficulty_add": 2},
        "fine_pitch": {"threshold_mm": 0.5, "difficulty_add": 2},
        "new_design_days": {"threshold": 7, "difficulty_add": 3}
    }
}

# ===== COMPONENT TYPE SPECIFICATIONS =====
COMPONENT_TYPES = {
    "BGA": {  # Ball Grid Array
        "difficulty": "highest",
        "inspection_requirements": ["x-ray", "3d_aoi", "thermal"],
        "defect_prevalence": 0.15,
        "rework_feasibility": 0.60
    },
    "QFN": {  # Quad Flat No-lead
        "difficulty": "high",
        "inspection_requirements": ["3d_aoi", "side_view"],
        "defect_prevalence": 0.12,
        "rework_feasibility": 0.75
    },
    "SMT_passive": {  # Resistors, Capacitors
        "difficulty": "low",
        "inspection_requirements": ["2d_aoi"],
        "defect_prevalence": 0.05,
        "rework_feasibility": 0.95
    },
    "IC": {  # Integrated Circuits
        "difficulty": "medium",
        "inspection_requirements": ["2d_aoi", "polarity_check"],
        "defect_prevalence": 0.08,
        "rework_feasibility": 0.85
    },
    "connector": {
        "difficulty": "medium",
        "inspection_requirements": ["2d_aoi", "mechanical_fit"],
        "defect_prevalence": 0.10,
        "rework_feasibility": 0.80
    }
}

# ===== ROBOT FEEDBACK CONFIGURATION =====
ROBOT_FEEDBACK_CONFIG = {
    "feedback_latency": "immediate",  # Real-time from production

    "success_tracking": {
        "rework_attempts": True,
        "successful_reworks": True,
        "rework_failures": True,
        "defect_escapes": True,  # Defects that passed inspection
        "false_stops": True      # False positive line stops
    },

    "learning_rates": {
        "annotator_weight_adjustment": 0.05,
        "ai_threshold_adjustment": 0.02,
        "defect_model_update_rate": 0.03
    },

    "alert_thresholds": {
        "critical_miss_rate": 0.01,    # >1% critical defects missed
        "false_stop_rate": 0.10,       # >10% false stops
        "rework_failure_rate": 0.15,   # >15% rework fails
        "line_efficiency": 0.85        # <85% line efficiency
    }
}

# ===== VALIDATION CONFIGURATION =====
VALIDATION_CONFIG = {
    "golden_dataset": {
        "board_types_required": 10,  # Different PCB designs
        "samples_per_board_type": {
            "perfect_boards": 20,
            "critical_defects": 30,
            "major_defects": 25,
            "minor_defects": 15,
            "edge_cases": 10
        },
        "component_types_coverage": list(COMPONENT_TYPES.keys()),
        "total_target_samples": 1000
    },

    "continuous_validation": {
        "spot_check_rate": 0.05,       # 5% random sampling
        "critical_check_rate": 1.00,   # 100% critical defects reviewed
        "new_design_check_rate": 0.50, # 50% new PCB designs
        "shift_handoff_validation": True  # Validate between shifts
    },

    "calibration_schedule": {
        "camera_calibration": "daily",
        "3d_sensor_calibration": "weekly",
        "ai_model_update": "weekly",
        "annotator_retraining": "monthly"
    }
}

def get_current_production_priority() -> str:
    """Get current production priority based on time and demand"""
    current_hour = datetime.now().hour

    if 6 <= current_hour < 14:  # Day shift - high volume
        return "urgent"
    elif 14 <= current_hour < 22:  # Evening shift
        return "standard"
    else:  # Night shift - maintenance and quality
        return "quality_critical"

def calculate_defect_cost(defect_type: str, severity: str, caught_at: str) -> float:
    """Calculate the cost impact of a defect"""
    base_costs = {
        "production": 15,     # Caught during production
        "testing": 50,        # Caught in testing
        "shipped": 200,       # Shipped to customer
        "field": 50000        # Field failure
    }

    severity_multipliers = {
        "critical": 10.0,
        "major": 3.0,
        "minor": 1.0
    }

    return base_costs[caught_at] * severity_multipliers[severity]

def get_component_difficulty(component_type: str) -> str:
    """Get difficulty level for component type"""
    if component_type in COMPONENT_TYPES:
        return COMPONENT_TYPES[component_type]["difficulty"]
    return "medium"  # Default

def requires_3d_inspection(board_metadata: Dict) -> bool:
    """Check if board requires 3D inspection"""
    component_types = board_metadata.get("component_types", [])

    for component in component_types:
        if component in ["BGA", "QFN"]:
            return True

    # Check for fine pitch components
    if any(pitch < 0.5 for pitch in board_metadata.get("pin_pitches", [])):
        return True

    return False

def get_quality_thresholds() -> Dict:
    """Get quality thresholds for current production state"""
    config = QUALITY_CONFIG.copy()
    priority = get_current_production_priority()

    if priority == "urgent":
        # Slightly relax thresholds for speed
        for key in config:
            if "threshold" in key:
                config[key] *= 0.95
    elif priority == "quality_critical":
        # Tighten thresholds for quality
        for key in config:
            if "threshold" in key:
                config[key] *= 1.05

    return config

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
        "defect_hierarchy": {
            "critical": CRITICAL_DEFECTS,
            "major": MAJOR_DEFECTS,
            "minor": MINOR_DEFECTS
        },
        "performance_targets": PERFORMANCE_TARGETS,
        "quality_config": QUALITY_CONFIG,
        "annotation_specs": ANNOTATION_SPECS,
        "routing_config": ROUTING_CONFIG,
        "robot_feedback": ROBOT_FEEDBACK_CONFIG,
        "validation_config": VALIDATION_CONFIG,
        "current_priority": get_current_production_priority(),
        "quality_thresholds": get_quality_thresholds()
    }

def validate_configuration():
    """Validate configuration is properly set up"""
    issues = []

    if PERFORMANCE_TARGETS["critical_defect_recall"] < 0.995:
        issues.append("Critical defect recall must be ≥99.5%")

    if PERFORMANCE_TARGETS["robot_decision_latency_ms"] > 500:
        issues.append("Robot decision latency must be ≤500ms")

    if PERFORMANCE_TARGETS["false_negative_shipped_cost_usd"] < PERFORMANCE_TARGETS["false_positive_cost_usd"]:
        issues.append("False negative cost should be higher than false positive")

    return issues

if __name__ == "__main__":
    issues = validate_configuration()
    if issues:
        print("❌ Configuration Issues:")
        for issue in issues:
            print(f"  - {issue}")
    else:
        print("✅ PCB inspection configuration is valid")

    print(f"\n📊 Current Status:")
    print(f"  Production Priority: {get_current_production_priority()}")
    print(f"  Critical Recall Target: {PERFORMANCE_TARGETS['critical_defect_recall']:.1%}")
    print(f"  Line Speed: {PERFORMANCE_TARGETS['line_speed_boards_per_minute']} boards/min")
    print(f"  False Negative Cost: ${PERFORMANCE_TARGETS['false_negative_shipped_cost_usd']}")
    print(f"  Component Types: {len(COMPONENT_TYPES)}")