"""Pattern fixtures for testing pattern detection experts"""

# Current patterns we detect (22 total)
CURRENT_PATTERNS = [
    # Validation (5)
    "accuracy_requirement",
    "validation_requirement",
    "quality_check",
    "review_requirement",
    "approval_workflow",

    # Compliance (4)
    "regulatory_compliance",
    "audit_trail",
    "privacy_requirement",
    "security_standard",

    # Training (3)
    "training_hours",
    "certification_required",
    "skill_requirement",

    # Format (5)
    "data_format",
    "field_specification",
    "structure_requirement",
    "file_type",
    "encoding_standard",

    # Workflow (5)
    "process_step",
    "sequential_workflow",
    "parallel_workflow",
    "decision_point",
    "escalation_path"
]

# Target patterns we should detect (60+ total)
TARGET_PATTERNS = {
    "validation_patterns": [
        "accuracy_requirement",
        "precision_threshold",
        "recall_target",
        "f1_score_minimum",
        "confidence_threshold",
        "validation_workflow",
        "cross_validation",
        "quality_gate",
        "review_trigger",
        "approval_hierarchy"
    ],

    "behavioral_patterns": [  # Hidden AI agents (currently 30% confidence)
        "quality_validation_agent",
        "escalation_manager_agent",
        "anomaly_detection_agent",
        "format_correction_agent",
        "data_cleaning_agent",
        "entity_resolution_agent",
        "compliance_monitoring_agent",
        "audit_trail_agent",
        "performance_tracking_agent",
        "learning_coordination_agent"
    ],

    "implicit_patterns": [  # Currently missed
        "unstated_quality_expectation",
        "implicit_workflow_step",
        "assumed_skill_level",
        "hidden_dependency",
        "unwritten_rule",
        "cultural_context",
        "domain_assumption",
        "tacit_knowledge",
        "professional_standard",
        "industry_best_practice"
    ],

    "training_patterns": [  # Currently 40% confidence
        "explicit_training_hours",
        "implicit_training_need",
        "certification_requirement",
        "skill_prerequisite",
        "competency_level",
        "continuous_education",
        "onboarding_process",
        "knowledge_assessment",
        "performance_benchmark",
        "retraining_trigger"
    ],

    "interface_patterns": [  # NEW - completely missing
        "ui_component_requirement",
        "data_input_method",
        "validation_interface",
        "review_interface",
        "feedback_mechanism",
        "progress_indicator",
        "error_handling_ui",
        "help_system",
        "keyboard_shortcut",
        "accessibility_requirement"
    ],

    "data_collection_patterns": [  # NEW - missing
        "sampling_strategy",
        "collection_frequency",
        "data_volume_requirement",
        "storage_specification",
        "retention_policy",
        "backup_requirement",
        "versioning_strategy",
        "migration_plan",
        "archival_process",
        "disposal_protocol"
    ],

    "output_patterns": [  # NEW - missing
        "output_format",
        "report_structure",
        "visualization_requirement",
        "export_capability",
        "api_specification",
        "webhook_configuration",
        "notification_rule",
        "summary_generation",
        "metric_calculation",
        "dashboard_element"
    ]
}

# Pattern detection test cases
PATTERN_TEST_CASES = [
    {
        "input": "The system must achieve 95% accuracy",
        "expected_pattern": "accuracy_requirement",
        "expected_value": 0.95,
        "expected_confidence": 0.87
    },
    {
        "input": "Flag items for review when confidence is low",
        "expected_pattern": "quality_validation_agent",
        "expected_action": "flag_for_review",
        "current_confidence": 0.30,  # Current weakness
        "target_confidence": 0.80   # After improvement
    },
    {
        "input": "Annotators should have appropriate training",
        "expected_pattern": "implicit_training_need",
        "expected_implicit": True,
        "current_confidence": 0.40,  # Current weakness
        "target_confidence": 0.80   # After improvement
    },
    {
        "input": "System automatically validates format before processing",
        "expected_patterns": ["format_correction_agent", "validation_workflow"],
        "expected_confidence": 0.85
    }
]