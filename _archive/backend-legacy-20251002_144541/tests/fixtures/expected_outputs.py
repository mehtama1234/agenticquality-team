"""Expected output fixtures for testing complete analysis pipeline"""

# Expected analysis output structure
EXPECTED_ANALYSIS_OUTPUT = {
    "guideline_id": "test_guideline_001",
    "domain": "medical",
    "confidence": 0.85,
    "patterns_detected": 45,  # Target: 60+
    "patterns": {
        "validation": [],
        "behavioral": [],
        "implicit": [],
        "training": [],
        "interface": [],
        "data_collection": [],
        "output": []
    },
    "interface_specification": {
        "components": [],
        "workflow": [],
        "data_schema": {}
    },
    "quality_rubric": {
        "dimensions": {},
        "thresholds": {},
        "gates": []
    },
    "agents_required": [],
    "human_involvement": {
        "level": "collaborative",
        "touchpoints": [],
        "escalation_triggers": []
    },
    "explainability": {
        "decisions": [],
        "assumptions": [],
        "confidence_breakdown": {}
    }
}

# Expected expert outputs
EXPECTED_EXPERT_OUTPUTS = {
    "ValidationPatternExpert": {
        "patterns": [
            {
                "type": "accuracy_requirement",
                "value": 0.95,
                "text": "95% accuracy",
                "confidence": 0.87,
                "evidence": ["keyword: accuracy", "number: 95%"],
                "location": {"line": 3, "section": "Quality Requirements"}
            }
        ],
        "confidence": 0.87,
        "reasoning": "Found 3 validation patterns with high confidence"
    },

    "BehavioralPatternExpert": {
        "patterns": [
            {
                "type": "quality_validation_agent",
                "trigger": "confidence < 90%",
                "action": "escalate to medical professional",
                "confidence": 0.80,  # Improved from 0.30
                "evidence": ["trigger phrase: 'when confidence'", "action: 'medical professional'"]
            }
        ],
        "confidence": 0.80,
        "reasoning": "Detected hidden agent behavior from workflow description"
    },

    "InterfaceDesigner": {
        "interface_type": "medical_annotation_form",
        "components": [
            "image_viewer",
            "annotation_tools",
            "confidence_slider",
            "validation_checklist",
            "supervisor_approval_section"
        ],
        "workflow_steps": [
            "load_image",
            "annotate",
            "self_validate",
            "submit_for_review",
            "supervisor_approval"
        ],
        "compliance_features": [
            "audit_trail",
            "PHI_redaction",
            "access_control"
        ],
        "confidence": 0.90,
        "reasoning": "Designed interface based on medical domain requirements and validation patterns"
    }
}

# Expected quality gates
EXPECTED_QUALITY_GATES = {
    "pattern_detection": {
        "pass": "patterns >= 40",
        "warning": "patterns between 20-40",
        "fail": "patterns < 20"
    },
    "confidence": {
        "pass": "average confidence >= 0.80",
        "warning": "confidence between 0.60-0.80",
        "fail": "confidence < 0.60"
    },
    "coverage": {
        "pass": "all critical categories covered",
        "warning": "80% categories covered",
        "fail": "< 80% categories covered"
    }
}

# Expected learning outcomes
EXPECTED_LEARNING_OUTCOMES = {
    "before": {
        "patterns_found": 22,
        "behavioral_confidence": 0.30,
        "training_confidence": 0.40,
        "interface_patterns": 0
    },
    "after_learning": {
        "patterns_found": 60,
        "behavioral_confidence": 0.80,
        "training_confidence": 0.80,
        "interface_patterns": 10
    },
    "improvement_metrics": {
        "pattern_increase": "173%",
        "confidence_boost": "167%",
        "new_capabilities": ["interface_design", "data_collection_spec", "output_formatting"]
    }
}

# Expected gap analysis
EXPECTED_GAP_ANALYSIS = {
    "identified_gaps": [
        {
            "category": "behavioral_patterns",
            "current": 3,
            "expected": 10,
            "gap": 7,
            "severity": "high",
            "recommendation": "Implement behavioral pattern detection improvements"
        },
        {
            "category": "interface_specifications",
            "current": 0,
            "expected": 10,
            "gap": 10,
            "severity": "critical",
            "recommendation": "Add Interface Specification Experts"
        },
        {
            "category": "implicit_patterns",
            "current": 2,
            "expected": 10,
            "gap": 8,
            "severity": "high",
            "recommendation": "Enhance context understanding"
        }
    ],
    "coverage_score": 0.37,  # 22/60
    "recommendations": [
        "Add Interface Specification Experts",
        "Improve behavioral pattern detection",
        "Enhance implicit requirement extraction",
        "Implement continuous learning system"
    ]
}