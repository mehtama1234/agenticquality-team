"""
📦 Warehouse Robotics Configuration
Package Handling, Sorting, and Palletizing for Autonomous Warehouse Operations

Handles 1000+ packages/hour with multi-robot coordination, damage detection,
and optimal stacking patterns for warehouse fulfillment centers.
"""

from datetime import datetime, time
from typing import Dict, List, Optional, Tuple
from enum import Enum
import numpy as np

# ===== BASIC DOMAIN INFORMATION =====
DOMAIN_NAME = "warehouse-robotics"
DOMAIN_DESCRIPTION = "Autonomous package handling, sorting, and palletizing in warehouse fulfillment centers"
DOMAIN_STAKES = "high"  # Damage costs, delivery delays, worker safety

# Team Information
TEAM_LEAD = "Warehouse Automation Lead"
TEAM_MEMBERS = [
    "Package Detection Specialist",
    "Grasp Planning Engineer",
    "Damage Assessment Expert",
    "Palletizing Optimization Specialist",
    "Barcode/OCR Specialist",
    "Multi-Robot Coordination Engineer"
]

# ===== PACKAGE CLASSIFICATION =====

class PackageType(Enum):
    SMALL_BOX = "small_box"          # <5kg, <30cm
    MEDIUM_BOX = "medium_box"        # 5-15kg, 30-60cm
    LARGE_BOX = "large_box"          # 15-30kg, 60-120cm
    OVERSIZED = "oversized"          # >30kg or >120cm
    ENVELOPE = "envelope"            # Flat packages
    POLY_BAG = "poly_bag"           # Flexible packaging
    IRREGULAR = "irregular"          # Non-standard shapes
    FRAGILE = "fragile"             # Requires special handling
    HAZMAT = "hazmat"               # Hazardous materials

class DamageType(Enum):
    NONE = "none"
    CRUSHED_CORNER = "crushed_corner"
    TORN = "torn"
    WET = "wet"
    PUNCTURED = "punctured"
    DEFORMED = "deformed"
    LABEL_DAMAGED = "label_damaged"
    TAPE_LOOSE = "tape_loose"
    SEVERE = "severe"  # Requires repackaging

# Package size categories (for sorting)
PACKAGE_DIMENSIONS = {
    "small": {"length": 30, "width": 20, "height": 10, "weight_kg": 5},
    "medium": {"length": 60, "width": 40, "height": 30, "weight_kg": 15},
    "large": {"length": 120, "width": 60, "height": 60, "weight_kg": 30},
    "oversized": {"length": 200, "width": 100, "height": 100, "weight_kg": 50}
}

# Fragility indicators (text/symbols to detect)
FRAGILITY_INDICATORS = [
    "FRAGILE",
    "HANDLE WITH CARE",
    "THIS SIDE UP",
    "DO NOT STACK",
    "GLASS",
    "ELECTRONICS",
    "⬆",  # Up arrow symbol
    "🥚",  # Fragile symbol
    "RUSH",
    "PRIORITY"
]

# ===== PERFORMANCE TARGETS =====
PERFORMANCE_TARGETS = {
    # Throughput requirements
    "packages_per_hour": 1000,           # Target throughput
    "picks_per_minute": 20,              # Robot picking rate
    "sort_accuracy": 0.995,              # 99.5% to correct destination
    "conveyor_speed_mps": 2.0,           # 2 meters per second

    # Detection requirements
    "package_detection_recall": 0.999,    # Can't miss packages
    "barcode_read_rate": 0.98,           # 98% successful reads
    "label_ocr_accuracy": 0.95,          # Text reading accuracy
    "dimension_accuracy_cm": 2.0,         # ±2cm measurement
    "weight_estimation_error_kg": 0.5,    # ±0.5kg estimate

    # Damage detection
    "damage_detection_recall": 0.95,      # Catch damaged packages
    "damage_false_positive_rate": 0.02,   # Low false alarms
    "fragile_detection_recall": 0.99,     # Must identify fragile

    # Grasp planning
    "grasp_success_rate": 0.97,          # Successful picks
    "drop_rate_maximum": 0.001,          # <0.1% drops
    "placement_accuracy_cm": 5.0,        # Placement precision

    # Palletizing
    "stack_stability_score": 0.95,       # Stable pallet building
    "volume_utilization": 0.85,          # Space efficiency
    "weight_distribution_score": 0.90,    # Balanced loading

    # Multi-robot coordination
    "collision_rate_maximum": 0.0001,    # Near-zero collisions
    "deadlock_rate_maximum": 0.001,      # Avoid gridlock
    "robot_utilization": 0.85,           # Keep robots busy

    # Cost metrics
    "damage_cost_per_package": 50,       # $50 per damaged item
    "missort_cost": 15,                  # $15 to fix missort
    "rehandle_cost": 5,                  # $5 to reprocess
    "annotation_cost_per_package": 0.10   # Target annotation cost
}

# ===== ANNOTATION SPECIFICATIONS =====
ANNOTATION_SPECS = {
    "package_detection": {
        "bounding_box_3d": "required",       # 3D box with orientation
        "package_type": "required",          # Classification
        "dimensions_cm": "required",         # L x W x H
        "weight_estimate_kg": "optional",    # If visible on label
        "center_of_mass": "required",        # For grasp planning
        "orientation_quaternion": "required"  # Package rotation
    },

    "surface_analysis": {
        "barcode_location": "required",      # All barcodes/QR codes
        "shipping_label": "required",        # Address label location
        "fragility_markers": "required",     # Fragile stickers/text
        "tape_edges": "optional",           # For integrity check
        "surface_material": "optional"       # Cardboard/plastic/etc
    },

    "damage_assessment": {
        "damage_type": "enumerate",         # From DamageType enum
        "damage_severity": "score_0_10",    # 0=none, 10=severe
        "damage_location": "segmentation",  # Pixel mask of damage
        "requires_repackaging": "boolean",
        "safe_to_handle": "boolean"
    },

    "grasp_planning": {
        "grasp_points": "6dof_poses",       # Multiple grasp options
        "grasp_quality_score": "0_to_1",    # Predicted success
        "approach_vector": "required",      # Robot approach path
        "grip_force_newtons": "required",   # Package-specific
        "gripper_type": "suction_or_finger",
        "lift_points": "optional"           # For heavy packages
    },

    "sorting_destination": {
        "destination_bin": "required",       # Sort location
        "priority_score": "0_to_10",        # Rush/priority handling
        "special_handling": "flags",        # Fragile, hazmat, etc
        "next_station": "conveyor_id"       # Routing information
    },

    "palletizing": {
        "stack_position": "xyz_coordinates",
        "stack_orientation": "optimal",      # Best orientation
        "weight_above_kg": "calculated",    # Weight it must support
        "stability_score": "predicted",     # Will it stay put?
        "neighbor_packages": "id_list"      # Adjacent packages
    }
}

# ===== WAREHOUSE LAYOUT CONFIGURATION =====
WAREHOUSE_CONFIG = {
    "zones": {
        "receiving": {"conveyors": 5, "robots": 3},
        "sorting": {"conveyors": 20, "robots": 10, "bins": 200},
        "palletizing": {"stations": 8, "robots": 8},
        "shipping": {"docks": 12, "robots": 4}
    },

    "conveyor_system": {
        "main_line_speed_mps": 2.0,
        "divert_points": 50,
        "merge_points": 20,
        "scanner_stations": 15
    },

    "robot_fleet": {
        "picking_robots": 15,
        "sorting_robots": 10,
        "palletizing_robots": 8,
        "mobile_robots": 20  # AGVs
    }
}

# ===== ROUTING CONFIGURATION =====
ROUTING_CONFIG = {
    # Worker specialization for different package types
    "specializations": {
        "damage_expert": {
            "focus": "damage_assessment",
            "accuracy_required": 0.95,
            "handles": ["crushed", "wet", "torn", "severe"]
        },
        "dimension_specialist": {
            "focus": "precise_measurement",
            "accuracy_required": 0.98,
            "measurement_error_cm": 1.0
        },
        "fragile_handler": {
            "focus": "fragile_packages",
            "breakage_rate_max": 0.001,
            "experience_required": "high"
        },
        "palletizing_expert": {
            "focus": "stack_optimization",
            "stability_score_min": 0.95,
            "tetris_skill": "expert"  # Spatial reasoning
        },
        "high_speed_sorter": {
            "focus": "speed_and_accuracy",
            "packages_per_hour": 150,
            "error_rate_max": 0.01
        },
        "barcode_ocr_specialist": {
            "focus": "label_reading",
            "ocr_accuracy": 0.98,
            "handles_damaged_labels": True
        }
    },

    # Package complexity routing
    "complexity_factors": {
        "weight": {"heavy": 25, "medium": 10, "light": 2},
        "size": {"oversized": 3, "large": 2, "medium": 1, "small": 0},
        "fragility": {"fragile": 3, "normal": 0},
        "damage": {"severe": 5, "moderate": 3, "minor": 1, "none": 0},
        "shape": {"irregular": 3, "poly_bag": 2, "box": 0},
        "priority": {"express": 2, "standard": 0}
    },

    # Shift-based routing
    "shift_routing": {
        "peak_hours": {
            "start": time(10, 0),
            "end": time(18, 0),
            "speed_priority": 0.7,
            "accuracy_priority": 0.3
        },
        "night_shift": {
            "start": time(22, 0),
            "end": time(6, 0),
            "speed_priority": 0.4,
            "accuracy_priority": 0.6
        }
    }
}

# ===== QUALITY CONFIGURATION =====
QUALITY_CONFIG = {
    # Detection quality thresholds
    "detection_confidence": {
        "package_presence": 0.99,       # Very high confidence needed
        "package_type": 0.95,
        "dimension_measurement": 0.90,
        "damage_detection": 0.85,
        "barcode_reading": 0.98
    },

    # Grasp quality requirements
    "grasp_confidence": {
        "minimum_score": 0.90,           # Min grasp quality
        "fragile_minimum": 0.95,         # Higher for fragile
        "heavy_minimum": 0.93,           # Higher for heavy
        "irregular_minimum": 0.88        # Lower for odd shapes
    },

    # Sorting accuracy
    "sorting_confidence": {
        "destination_certainty": 0.98,
        "priority_identification": 0.95,
        "special_handling": 0.99         # Must get fragile right
    },

    # Quality weights
    "quality_weights": {
        "detection_accuracy": 0.25,
        "damage_assessment": 0.20,
        "grasp_success": 0.25,
        "sorting_accuracy": 0.20,
        "speed_efficiency": 0.10
    },

    # Escalation triggers
    "escalation_thresholds": {
        "package_missed": "immediate",   # Missing package critical
        "damage_missed": 0.05,          # >5% damage miss rate
        "grasp_failures": 0.03,         # >3% grasp failure
        "missort_rate": 0.005,          # >0.5% wrong destination
        "barcode_read_failure": 0.05    # >5% can't read labels
    }
}

# ===== ROBOT COORDINATION =====
ROBOT_COORDINATION = {
    "collision_avoidance": {
        "safety_distance_m": 0.5,        # Minimum separation
        "emergency_stop_distance_m": 0.2,
        "path_planning_lookahead_s": 5,  # Plan 5 seconds ahead
        "deadlock_timeout_s": 30         # Detect gridlock
    },

    "load_balancing": {
        "max_queue_length": 10,          # Max packages waiting
        "robot_idle_timeout_s": 60,      # Reassign if idle
        "workload_redistribution": True,
        "dynamic_zone_assignment": True
    },

    "communication": {
        "update_frequency_hz": 10,       # Position updates
        "command_latency_ms": 100,       # Max command delay
        "shared_world_model": True,      # Robots share perception
        "conflict_resolution": "priority_based"
    }
}

# ===== ROBOT FEEDBACK CONFIGURATION =====
ROBOT_FEEDBACK_CONFIG = {
    "performance_tracking": {
        "pick_success": True,
        "pick_time_seconds": True,
        "drop_events": True,
        "damage_caused": True,
        "missort_events": True,
        "collision_events": True
    },

    "learning_rates": {
        "grasp_model_update": 0.02,
        "damage_model_update": 0.03,
        "routing_optimization": 0.01,
        "speed_adjustment": 0.05
    },

    "alert_thresholds": {
        "drop_rate": 0.002,             # >0.2% drops
        "damage_rate": 0.01,            # >1% damage
        "missort_rate": 0.005,          # >0.5% missorts
        "collision_rate": 0.0001,       # Any collision serious
        "throughput_below_target": 0.90  # <90% of target
    }
}

# ===== VALIDATION CONFIGURATION =====
VALIDATION_CONFIG = {
    "golden_dataset": {
        "package_types": list(PackageType),
        "samples_per_type": {
            "perfect_packages": 20,
            "damaged_packages": 30,
            "fragile_packages": 25,
            "irregular_shapes": 20,
            "heavy_packages": 15,
            "label_challenges": 20  # Damaged/obscured labels
        },
        "total_samples": 1500
    },

    "continuous_validation": {
        "spot_check_rate": 0.02,        # 2% random sampling
        "damage_check_rate": 1.00,      # 100% damaged packages
        "fragile_check_rate": 0.50,     # 50% fragile packages
        "new_package_type_rate": 1.00   # 100% unusual packages
    },

    "shift_validation": {
        "shift_handoff_check": True,
        "peak_hour_sampling_increase": 1.5,
        "night_shift_quality_focus": True
    }
}

def get_current_shift() -> str:
    """Determine current warehouse shift"""
    current_hour = datetime.now().hour

    if 6 <= current_hour < 14:
        return "morning"
    elif 14 <= current_hour < 22:
        return "afternoon"
    else:
        return "night"

def get_package_complexity(package_metadata: Dict) -> float:
    """Calculate package handling complexity"""
    complexity = 0.0

    # Weight complexity
    weight = package_metadata.get("weight_kg", 10)
    if weight > 25:
        complexity += 3.0
    elif weight > 15:
        complexity += 2.0
    elif weight > 5:
        complexity += 1.0

    # Size complexity
    dimensions = package_metadata.get("dimensions", {})
    volume = dimensions.get("length", 30) * dimensions.get("width", 20) * dimensions.get("height", 10)
    if volume > 216000:  # 60x60x60
        complexity += 3.0
    elif volume > 27000:  # 30x30x30
        complexity += 1.5

    # Shape complexity
    package_type = package_metadata.get("type", "box")
    if package_type in ["irregular", "poly_bag"]:
        complexity += 2.0
    elif package_type == "envelope":
        complexity += 0.5

    # Damage complexity
    if package_metadata.get("damage_detected", False):
        complexity += 2.5

    # Fragility
    if package_metadata.get("fragile", False):
        complexity += 2.0

    return complexity

def calculate_grasp_force(package_type: str, weight_kg: float,
                         surface_material: str = "cardboard") -> float:
    """Calculate required gripper force"""
    # Base force from weight (N = kg * g * safety_factor)
    base_force = weight_kg * 9.81 * 1.5  # 1.5x safety factor

    # Adjust for surface material
    material_factors = {
        "cardboard": 1.0,
        "plastic": 1.2,   # More slippery
        "paper": 0.9,     # Better grip
        "poly_bag": 1.3   # Deformable
    }
    material_factor = material_factors.get(surface_material, 1.0)

    # Adjust for package type
    if package_type == "fragile":
        # Gentler grip for fragile
        return min(base_force * material_factor * 0.8, 100)  # Cap at 100N
    elif package_type == "irregular":
        # Stronger grip for irregular
        return base_force * material_factor * 1.2
    else:
        return base_force * material_factor

def calculate_stack_stability(bottom_package: Dict, top_package: Dict) -> float:
    """Calculate stability score for stacking packages"""
    # Weight ratio (heavier on bottom is better)
    weight_ratio = bottom_package["weight_kg"] / max(top_package["weight_kg"], 0.1)
    weight_score = min(weight_ratio / 3.0, 1.0)  # Ideal if bottom is 3x heavier

    # Size overlap (more overlap is better)
    bottom_area = bottom_package["length"] * bottom_package["width"]
    top_area = top_package["length"] * top_package["width"]
    overlap_ratio = min(top_area / bottom_area, 1.0)
    overlap_score = overlap_ratio

    # Center of mass alignment
    # Simplified - assume centered if top is smaller
    if top_area <= bottom_area:
        com_score = 0.9
    else:
        com_score = 0.5  # Overhang is bad

    # Material compatibility
    if bottom_package.get("type") == "poly_bag":
        material_score = 0.3  # Bad base
    elif bottom_package.get("type") == "irregular":
        material_score = 0.5
    else:
        material_score = 1.0  # Box is good base

    # Combine scores
    stability = (weight_score * 0.3 +
                overlap_score * 0.3 +
                com_score * 0.2 +
                material_score * 0.2)

    return stability

def get_sorting_destination(package_metadata: Dict) -> str:
    """Determine package sorting destination"""
    # Priority routing
    if package_metadata.get("priority", "") in ["EXPRESS", "OVERNIGHT"]:
        return "priority_lane"

    # Size-based routing
    weight = package_metadata.get("weight_kg", 10)
    if weight > 30:
        return "oversized_handling"
    elif weight < 1:
        return "small_sort"

    # Damage routing
    if package_metadata.get("damage_severity", 0) > 5:
        return "repackaging_station"

    # Geographic routing (simplified)
    zip_code = package_metadata.get("destination_zip", "00000")
    zone = int(zip_code[0]) if zip_code[0].isdigit() else 5
    return f"zone_{zone}_conveyor"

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
        "package_types": [t.value for t in PackageType],
        "damage_types": [d.value for d in DamageType],
        "performance_targets": PERFORMANCE_TARGETS,
        "quality_config": QUALITY_CONFIG,
        "annotation_specs": ANNOTATION_SPECS,
        "routing_config": ROUTING_CONFIG,
        "warehouse_config": WAREHOUSE_CONFIG,
        "robot_coordination": ROBOT_COORDINATION,
        "robot_feedback": ROBOT_FEEDBACK_CONFIG,
        "validation_config": VALIDATION_CONFIG,
        "current_shift": get_current_shift()
    }

def validate_configuration():
    """Validate warehouse configuration"""
    issues = []

    if PERFORMANCE_TARGETS["packages_per_hour"] < 500:
        issues.append("Package throughput target seems low for warehouse")

    if PERFORMANCE_TARGETS["drop_rate_maximum"] > 0.01:
        issues.append("Drop rate threshold too high - damages will occur")

    if PERFORMANCE_TARGETS["grasp_success_rate"] < 0.95:
        issues.append("Grasp success rate below industry standard")

    total_robots = sum(WAREHOUSE_CONFIG["robot_fleet"].values())
    if total_robots < 20:
        issues.append(f"Only {total_robots} robots may be insufficient for throughput targets")

    return issues

if __name__ == "__main__":
    issues = validate_configuration()
    if issues:
        print("⚠️ Configuration Issues:")
        for issue in issues:
            print(f"  - {issue}")
    else:
        print("✅ Warehouse robotics configuration is valid")

    print(f"\n📊 Current Status:")
    print(f"  Current Shift: {get_current_shift()}")
    print(f"  Package Types: {len(list(PackageType))}")
    print(f"  Target Throughput: {PERFORMANCE_TARGETS['packages_per_hour']} packages/hour")
    print(f"  Robot Fleet Size: {sum(WAREHOUSE_CONFIG['robot_fleet'].values())} robots")
    print(f"  Grasp Success Target: {PERFORMANCE_TARGETS['grasp_success_rate']:.1%}")
    print(f"  Max Drop Rate: {PERFORMANCE_TARGETS['drop_rate_maximum']:.2%}")

    # Example calculations
    test_package = {"weight_kg": 15, "type": "box"}
    print(f"\n  Example Grasp Force (15kg box): {calculate_grasp_force('box', 15):.1f}N")