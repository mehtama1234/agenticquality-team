"""Test fixtures based on real guideline examples from annotation_intelligence"""

# Based on actual guidelines from Amazon, Data collection, etc.
MEDICAL_GUIDELINE = """
Medical Image Annotation Guidelines

1. Quality Requirements:
   - All annotations must achieve 95% accuracy threshold
   - Board-certified physicians must validate critical findings
   - Zero tolerance for patient safety violations

2. Compliance:
   - Must comply with HIPAA requirements
   - Audit trail required for all annotations
   - PHI must be redacted before processing

3. Training Requirements:
   - Annotators must complete 40 hours of medical terminology training
   - Certification in specific imaging modality required
   - Continuous education credits mandatory

4. Validation Workflow:
   - Initial annotation by trained specialist
   - Secondary review by senior annotator
   - Final approval by medical professional when confidence < 90%
"""

ENTERTAINMENT_GUIDELINE = """
Entertainment Content Tagging Guidelines

1. Entity Resolution:
   - Map character names to actors (e.g., "Serena van der Woodsen" → "Blake Lively")
   - Link show titles to streaming platforms
   - Connect music tracks to artists and albums

2. User Preferences:
   - Preserve personalization data integrity
   - Track viewing patterns for recommendations
   - Maintain user preference history

3. Content Classification:
   - Rate content appropriately (G, PG, PG-13, R)
   - Tag genres accurately (Action, Drama, Comedy, etc.)
   - Identify trigger warnings when applicable
"""

DATA_COLLECTION_GUIDELINE = """
Hand Gesture Data Collection Guidelines

1. Data Quality:
   - Capture minimum 30 FPS video
   - Ensure proper lighting (>500 lux)
   - Multiple angle coverage required

2. Participant Requirements:
   - Age range: 18-65 years
   - Diverse demographic representation
   - Informed consent mandatory

3. Gesture Specifications:
   - 25 distinct gesture types
   - 3 repetitions per gesture
   - 2-second hold time per gesture

4. Edge Cases:
   - Partial occlusion handling
   - Various hand sizes and shapes
   - Different skin tones representation
"""

FINANCIAL_GUIDELINE = """
Financial Document Processing Guidelines

1. Accuracy Requirements:
   - 99.9% accuracy for numerical values
   - Zero tolerance for transaction amount errors
   - All calculations must be verified twice

2. Compliance:
   - SOX compliance mandatory
   - PCI DSS standards for credit card data
   - GDPR requirements for EU customers

3. Audit Requirements:
   - Complete audit trail for all changes
   - Timestamp all modifications
   - Maintain version history for 7 years
"""

# Expected patterns that should be detected
EXPECTED_PATTERNS = {
    "medical": {
        "validation_patterns": [
            {"type": "accuracy_requirement", "value": 0.95, "text": "95% accuracy threshold"},
            {"type": "validator_requirement", "value": "board-certified", "text": "Board-certified physicians must validate"},
            {"type": "zero_tolerance", "value": "safety", "text": "Zero tolerance for patient safety violations"}
        ],
        "compliance_patterns": [
            {"type": "regulatory", "value": "HIPAA", "text": "comply with HIPAA requirements"},
            {"type": "audit_trail", "value": True, "text": "Audit trail required"},
            {"type": "privacy", "value": "PHI", "text": "PHI must be redacted"}
        ],
        "training_patterns": [
            {"type": "training_hours", "value": 40, "text": "40 hours of medical terminology training"},
            {"type": "certification", "value": "required", "text": "Certification in specific imaging modality required"},
            {"type": "continuous", "value": True, "text": "Continuous education credits mandatory"}
        ],
        "behavioral_patterns": [  # Hidden AI agents
            {"type": "quality_validation_agent", "trigger": "confidence < 90%", "action": "escalate to medical professional"},
            {"type": "compliance_agent", "trigger": "PHI detected", "action": "redact before processing"},
            {"type": "audit_agent", "trigger": "any annotation", "action": "create audit trail"}
        ]
    },
    "entertainment": {
        "entity_patterns": [
            {"type": "character_actor_mapping", "example": "Serena van der Woodsen → Blake Lively"},
            {"type": "platform_linking", "value": "streaming platforms"},
            {"type": "music_connection", "value": "artists and albums"}
        ],
        "preference_patterns": [
            {"type": "personalization", "value": "preserve integrity"},
            {"type": "tracking", "value": "viewing patterns"},
            {"type": "history", "value": "preference history"}
        ]
    },
    "data_collection": {
        "quality_patterns": [
            {"type": "fps_requirement", "value": 30, "text": "minimum 30 FPS"},
            {"type": "lighting", "value": 500, "unit": "lux", "text": "proper lighting (>500 lux)"},
            {"type": "coverage", "value": "multiple angles", "text": "Multiple angle coverage"}
        ],
        "specification_patterns": [
            {"type": "quantity", "value": 25, "subject": "gesture types"},
            {"type": "repetition", "value": 3, "subject": "per gesture"},
            {"type": "duration", "value": 2, "unit": "seconds", "subject": "hold time"}
        ]
    }
}

# Complete guideline combining multiple domains
COMPLETE_GUIDELINE = """
Comprehensive Multi-Domain Annotation Guidelines

Section 1: Quality Standards
- Achieve 95% accuracy across all annotations
- Implement real-time quality monitoring
- Flag items for review when confidence drops below 80%
- Escalate to supervisor for critical decisions

Section 2: Compliance Requirements
- HIPAA compliance for medical data
- GDPR compliance for EU residents
- SOX compliance for financial records
- Industry-specific regulations apply

Section 3: Training & Certification
- New annotators require 40-hour training program
- Domain-specific certification mandatory
- Monthly quality assessments
- Performance below 85% triggers retraining

Section 4: Workflow Automation
- System automatically validates format
- AI pre-processes routine cases
- Human review for edge cases
- Continuous learning from corrections

Section 5: Data Security
- Encrypt all data at rest and in transit
- Role-based access control mandatory
- Audit logs for all data access
- Regular security assessments required
"""

# Behavioral pattern improvements from backend-main
BEHAVIORAL_IMPROVEMENTS = {
    "quality_validation_agent": {
        "triggers": ["confidence < threshold", "flag for review", "quality check"],
        "confidence_boost": 0.5  # From 0.3 to 0.8
    },
    "escalation_manager_agent": {
        "triggers": ["alert supervisor", "escalate to", "critical decision"],
        "confidence_boost": 0.5
    },
    "anomaly_detection_agent": {
        "triggers": ["outlier", "unusual pattern", "deviation from normal"],
        "confidence_boost": 0.5
    }
}