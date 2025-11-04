"""
Emergency Services (911/999) Voice Annotation Configuration
===========================================================

Configuration for emergency call annotation system with multi-layered analysis
for threat assessment, scene understanding, and dispatcher decision support.
"""

from typing import Dict, List, Any
from enum import Enum
from datetime import datetime

# Domain Identity
DOMAIN_NAME = "emergency-services-voice"
DOMAIN_DISPLAY_NAME = "Emergency Services Voice Analysis (911/999)"
DOMAIN_DESCRIPTION = "Multi-layered annotation system for emergency calls including threat assessment, acoustic scene analysis, medical triage, and dispatcher decision support"
TEAM_LEAD = "Emergency Response Analysis Team"
TEAM_CONTACT = "emergency-annotation@company.com"

# Domain Stakes - MAXIMUM
class DomainStakes(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"
    LIFE_CRITICAL = "life_critical"  # New highest level for emergency services

DOMAIN_STAKES = DomainStakes.LIFE_CRITICAL  # Lives depend on accurate annotation

# Emergency Call Categories
class EmergencyType(Enum):
    MEDICAL = "medical"
    FIRE = "fire"
    POLICE = "police"
    MENTAL_HEALTH = "mental_health"
    DOMESTIC_VIOLENCE = "domestic_violence"
    ACTIVE_SHOOTER = "active_shooter"
    NATURAL_DISASTER = "natural_disaster"
    TRAFFIC_ACCIDENT = "traffic_accident"
    CHILD_EMERGENCY = "child_emergency"
    UNKNOWN = "unknown"

# Priority Levels (follows standard Emergency Medical Dispatch protocols)
class PriorityLevel(Enum):
    PRIORITY_1_IMMEDIATE = "P1"  # Life-threatening, lights & sirens
    PRIORITY_2_URGENT = "P2"      # Urgent, expedited response
    PRIORITY_3_DELAYED = "P3"     # Delayed, routine response
    PRIORITY_4_NON_EMERGENCY = "P4"  # Non-emergency

# Quality Configuration
QUALITY_CONFIG = {
    # Maximum confidence required for life-critical decisions
    "min_confidence": 0.98,  # Highest threshold

    # Always require human review for critical calls
    "human_review_threshold": 0.95,
    "always_require_human_review": True,  # Every call gets human review

    # Quality dimensions specific to emergency services
    "quality_dimensions": {
        "threat_assessment_accuracy": 0.30,
        "location_extraction_precision": 0.25,
        "medical_triage_accuracy": 0.20,
        "caller_state_assessment": 0.15,
        "scene_understanding": 0.10
    },

    # Emergency-specific quality rules
    "domain_quality_rules": {
        "max_initial_assessment_seconds": 10,  # Must identify threat level within 10 seconds
        "location_required_confidence": 0.95,  # Must be very sure of location
        "medical_info_verification": True,      # Always verify medical information
        "weapon_mention_escalation": True,      # Any weapon mention = immediate escalation
        "child_involved_special_handling": True,
        "recording_quality_minimum_db": 40,     # Minimum audio quality for legal use
        "multi_annotator_required": True,       # Always use multiple annotators
        "expert_review_for_fatalities": True
    }
}

# Performance Targets
PERFORMANCE_TARGETS = {
    "target_latency_seconds": 30,           # Must annotate within 30 seconds for training
    "real_time_latency_ms": 500,            # Real-time assistance within 500ms
    "target_accuracy_percent": 99.5,        # Near-perfect accuracy required
    "location_accuracy_meters": 10,         # GPS-level precision
    "threat_detection_recall": 0.999,       # Cannot miss threats
    "false_positive_tolerance": 0.10,       # Some false positives acceptable for safety
    "annotation_completeness": 0.98,        # Must annotate all important aspects
    "inter_annotator_agreement": 0.95       # High agreement required
}

# Worker Configuration
WORKER_CONFIG = {
    # Types of workers for emergency annotation
    "supported_worker_types": [
        "emergency_dispatcher",       # Experienced 911 dispatcher
        "paramedic_annotator",       # Medical expertise
        "law_enforcement_analyst",   # Crime scene understanding
        "crisis_counselor",          # Mental health expertise
        "audio_forensics_expert",    # Background sound analysis
        "language_specialist",       # Multi-language support
        "pediatric_specialist",      # Child emergency expertise
        "domestic_violence_expert",  # DV situation assessment
        "senior_supervisor"          # Quality control and training
    ],

    # Worker requirements
    "minimum_experience_years": 2,
    "required_certifications": [
        "Emergency Medical Dispatch (EMD)",
        "Crisis Intervention Training (CIT)",
        "HIPAA Compliance"
    ],

    # Worker selection for different emergency types
    "worker_assignment": {
        "medical": ["paramedic_annotator", "emergency_dispatcher"],
        "police": ["law_enforcement_analyst", "emergency_dispatcher"],
        "mental_health": ["crisis_counselor", "paramedic_annotator"],
        "domestic_violence": ["domestic_violence_expert", "law_enforcement_analyst"],
        "child_emergency": ["pediatric_specialist", "crisis_counselor"],
        "active_shooter": ["law_enforcement_analyst", "senior_supervisor", "emergency_dispatcher"]
    },

    # Escalation rules
    "escalation_triggers": {
        "active_violence": True,
        "weapon_mentioned": True,
        "child_in_danger": True,
        "officer_down": True,
        "mass_casualty": True,
        "caller_unconscious": True,
        "suicide_in_progress": True
    }
}

# Acoustic Scene Analysis Configuration
ACOUSTIC_SCENE_CONFIG = {
    # Background sounds to detect
    "critical_sounds": [
        "gunshot", "explosion", "screaming", "crying_child",
        "glass_breaking", "car_crash", "sirens", "fighting",
        "choking", "gasping", "water_splashing", "fire_crackling"
    ],

    # Voice stress indicators
    "stress_indicators": {
        "pitch_elevation": 1.5,      # 1.5x normal pitch = high stress
        "speech_rate_change": 1.3,   # 1.3x faster = panic
        "tremor_detection": True,
        "breathing_patterns": ["hyperventilating", "holding_breath", "gasping"]
    },

    # Environmental classification
    "environment_types": [
        "indoor_residential", "outdoor_street", "vehicle",
        "commercial_building", "school", "hospital",
        "wilderness", "water", "highway", "public_transport"
    ]
}

# Medical Triage Configuration (follows START triage system)
MEDICAL_TRIAGE_CONFIG = {
    "triage_categories": {
        "immediate": {  # Red tag
            "color": "red",
            "priority": 1,
            "conditions": ["not_breathing", "severe_bleeding", "unconscious", "chest_pain"]
        },
        "delayed": {    # Yellow tag
            "color": "yellow",
            "priority": 2,
            "conditions": ["broken_bones", "moderate_pain", "stable_vitals"]
        },
        "minor": {      # Green tag
            "color": "green",
            "priority": 3,
            "conditions": ["minor_cuts", "walking_wounded", "anxiety"]
        },
        "deceased": {   # Black tag
            "color": "black",
            "priority": 4,
            "conditions": ["no_pulse", "not_breathing_after_airway_opened"]
        }
    },

    "vital_signs_extraction": {
        "breathing_rate": {"normal": [12, 20], "unit": "breaths_per_minute"},
        "consciousness": ["alert", "verbal", "pain", "unresponsive"],  # AVPU scale
        "bleeding": ["none", "controlled", "severe", "arterial"]
    }
}

# Multi-Party Tracking Configuration
MULTI_PARTY_CONFIG = {
    "max_speakers_tracked": 10,
    "speaker_roles": [
        "caller", "victim", "perpetrator", "bystander",
        "child", "elderly", "medical_professional", "law_enforcement"
    ],
    "interaction_patterns": [
        "cooperative", "hostile", "panicked", "confused",
        "threatening", "pleading", "instructing", "arguing"
    ],
    "distance_estimation": {
        "same_room": [0, 3],      # meters
        "nearby": [3, 10],
        "distant": [10, 50],
        "phone": "remote"
    }
}

# Dispatcher Decision Support
DISPATCHER_SUPPORT_CONFIG = {
    "response_units": {
        "ambulance": {"code": "EMS", "priority_threshold": "P2"},
        "fire": {"code": "FD", "priority_threshold": "P2"},
        "police": {"code": "PD", "priority_threshold": "P3"},
        "SWAT": {"code": "SWAT", "priority_threshold": "P1", "requires": ["active_shooter", "hostage"]},
        "helicopter": {"code": "HELO", "priority_threshold": "P1", "requires": ["remote_location", "critical_medical"]},
        "mental_health": {"code": "MH", "priority_threshold": "P2"},
        "K9": {"code": "K9", "priority_threshold": "P2", "requires": ["search", "drugs", "suspect_fled"]}
    },

    "dispatch_protocols": {
        "pre_arrival_instructions": True,
        "stay_on_line": ["medical_emergency", "active_threat", "child_caller"],
        "safety_instructions": ["escape_route", "hide_instructions", "first_aid"],
        "evidence_preservation": ["don't touch", "take_photos", "preserve_scene"]
    },

    "legal_requirements": {
        "miranda_not_required": True,  # Emergency exception
        "recording_notification": False,  # Implied consent in emergency
        "mandatory_reporting": ["child_abuse", "elder_abuse", "domestic_violence"],
        "chain_of_custody": True  # Preserve recording for court
    }
}

# Training Data Requirements
TRAINING_DATA_CONFIG = {
    # Minimum samples needed per category for ML training
    "minimum_samples_per_emergency_type": 10000,
    "minimum_samples_per_priority": 5000,
    "edge_cases_required": 1000,

    # Data distribution requirements
    "data_distribution": {
        "medical": 0.40,
        "police": 0.30,
        "fire": 0.10,
        "mental_health": 0.10,
        "other": 0.10
    },

    # Quality requirements for training data
    "training_data_quality": {
        "minimum_audio_quality_db": 30,
        "complete_annotation_required": True,
        "outcome_known": True,  # Must know what actually happened
        "response_time_recorded": True,
        "patient_outcome_tracked": True  # For medical calls
    }
}

# Integration Settings
INTEGRATION_CONFIG = {
    # CAD (Computer-Aided Dispatch) Integration
    "cad_integration": {
        "enabled": True,
        "systems": ["Spillman", "Hexagon", "CentralSquare", "Tyler"],
        "real_time_feed": True,
        "bi_directional": True  # Can send suggestions back to CAD
    },

    # Radio System Integration
    "radio_integration": {
        "enabled": True,
        "systems": ["P25", "TETRA", "DMR"],
        "unit_tracking": True,
        "status_updates": True
    },

    # GIS Integration for location
    "gis_integration": {
        "enabled": True,
        "systems": ["ESRI", "Google Maps", "What3Words"],
        "indoor_mapping": True,
        "hazmat_layers": True,
        "evacuation_routes": True
    },

    # Hospital Integration
    "hospital_integration": {
        "enabled": True,
        "ed_status": True,  # Emergency Department capacity
        "trauma_center_levels": True,
        "specialty_availability": True  # Burn, pediatric, stroke, etc.
    },

    # Legal/Court Integration
    "legal_integration": {
        "evidence_management": True,
        "court_admissible_format": True,
        "retention_years": 7,
        "redaction_capability": True
    }
}

# Compliance and Regulatory
COMPLIANCE_CONFIG = {
    "standards": [
        "NENA",     # National Emergency Number Association
        "APCO",     # Association of Public-Safety Communications Officials
        "NFPA 1221", # Installation, Maintenance, and Use of Emergency Services Communications Systems
        "CALEA",    # Communications Assistance for Law Enforcement Act
        "HIPAA",    # Health Insurance Portability and Accountability Act
        "CJIS"      # Criminal Justice Information Services
    ],

    "audit_requirements": {
        "quality_assurance_percent": 0.10,  # Review 10% of all calls
        "critical_incident_review": 1.00,    # Review 100% of critical incidents
        "training_hours_annual": 40,
        "certification_renewal_years": 2
    },

    "data_protection": {
        "encryption_required": True,
        "pii_masking": True,
        "access_control": "role_based",
        "audit_trail": True,
        "retention_policy": "7_years_standard_forever_homicide"
    }
}

# Machine Learning Model Configuration
ML_CONFIG = {
    "models": {
        "threat_detection": {
            "type": "transformer",
            "update_frequency": "weekly",
            "minimum_f1_score": 0.95
        },
        "location_extraction": {
            "type": "ner_plus_geocoding",
            "update_frequency": "monthly",
            "minimum_accuracy": 0.98
        },
        "medical_triage": {
            "type": "decision_tree_ensemble",
            "update_frequency": "quarterly",
            "minimum_recall": 0.99  # Cannot miss critical cases
        },
        "acoustic_scene": {
            "type": "cnn_audio",
            "update_frequency": "monthly",
            "minimum_precision": 0.90
        }
    },

    "continuous_learning": {
        "enabled": True,
        "human_in_the_loop": True,
        "drift_detection": True,
        "retraining_triggers": ["accuracy_drop_2_percent", "new_threat_pattern", "regulation_change"]
    }
}

def get_domain_config() -> Dict[str, Any]:
    """Get complete domain configuration"""
    return {
        "domain": {
            "name": DOMAIN_NAME,
            "display_name": DOMAIN_DISPLAY_NAME,
            "description": DOMAIN_DESCRIPTION,
            "stakes": DOMAIN_STAKES.value
        },
        "quality": QUALITY_CONFIG,
        "performance": PERFORMANCE_TARGETS,
        "workers": WORKER_CONFIG,
        "acoustic": ACOUSTIC_SCENE_CONFIG,
        "medical": MEDICAL_TRIAGE_CONFIG,
        "multi_party": MULTI_PARTY_CONFIG,
        "dispatcher": DISPATCHER_SUPPORT_CONFIG,
        "training": TRAINING_DATA_CONFIG,
        "integration": INTEGRATION_CONFIG,
        "compliance": COMPLIANCE_CONFIG,
        "ml": ML_CONFIG
    }

def validate_config() -> List[str]:
    """Validate configuration and return any errors"""
    errors = []

    # Critical validations for emergency services
    if QUALITY_CONFIG["min_confidence"] < 0.95:
        errors.append("CRITICAL: Minimum confidence must be at least 0.95 for emergency services")

    if not QUALITY_CONFIG["always_require_human_review"]:
        errors.append("CRITICAL: Human review must always be required for emergency calls")

    if PERFORMANCE_TARGETS["threat_detection_recall"] < 0.99:
        errors.append("CRITICAL: Threat detection recall must be at least 0.99")

    if not COMPLIANCE_CONFIG["data_protection"]["encryption_required"]:
        errors.append("CRITICAL: Encryption is mandatory for emergency call data")

    return errors

# Validate on import
_config_errors = validate_config()
if _config_errors:
    print("⚠️ CRITICAL Configuration Errors:")
    for error in _config_errors:
        print(f"   - {error}")
    raise ValueError("Emergency services configuration has critical errors")