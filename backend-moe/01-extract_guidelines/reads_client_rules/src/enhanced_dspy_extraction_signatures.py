#!/usr/bin/env python3
"""
Enhanced DSPy Signatures for Comprehensive Guideline Analysis
============================================================

Enhanced DSPy prompting specifically designed to extract:
1. Human annotation task specifications
2. Annotation platform requirements
3. Data upload and management needs
4. Technology infrastructure requirements
5. Workflow automation opportunities
"""

import dspy
from typing import List, Dict, Any, Optional
from dataclasses import dataclass
from enum import Enum

class TaskType(Enum):
    """Types of annotation tasks humans will perform"""
    IMAGE_ANNOTATION = "image_annotation"
    TEXT_ANNOTATION = "text_annotation"
    VIDEO_ANNOTATION = "video_annotation"
    AUDIO_ANNOTATION = "audio_annotation"
    DOCUMENT_ANNOTATION = "document_annotation"
    DATA_VALIDATION = "data_validation"
    QUALITY_REVIEW = "quality_review"
    EXPERT_VERIFICATION = "expert_verification"
    COMPLIANCE_CHECK = "compliance_check"
    TRAINING_DATA_CREATION = "training_data_creation"

class PlatformFeature(Enum):
    """Platform features needed"""
    DRAWING_TOOLS = "drawing_tools"
    CLASSIFICATION_UI = "classification_ui"
    MULTI_USER_COLLABORATION = "multi_user_collaboration"
    REVIEW_WORKFLOWS = "review_workflows"
    QUALITY_SCORING = "quality_scoring"
    ANNOTATION_TEMPLATES = "annotation_templates"
    KEYBOARD_SHORTCUTS = "keyboard_shortcuts"
    BULK_OPERATIONS = "bulk_operations"
    EXPORT_FORMATS = "export_formats"
    INTEGRATION_APIS = "integration_apis"

class DataRequirement(Enum):
    """Data handling requirements"""
    SECURE_UPLOAD = "secure_upload"
    BATCH_PROCESSING = "batch_processing"
    FILE_VALIDATION = "file_validation"
    FORMAT_CONVERSION = "format_conversion"
    METADATA_EXTRACTION = "metadata_extraction"
    VERSION_CONTROL = "version_control"
    BACKUP_STORAGE = "backup_storage"
    ACCESS_CONTROLS = "access_controls"

@dataclass
class AnnotationTask:
    """Specific annotation task humans will perform"""
    task_id: str
    task_name: str
    task_type: TaskType
    description: str
    human_effort_estimate: float  # hours
    skill_level_required: str
    tools_needed: List[str]
    output_format: str
    quality_criteria: Dict[str, float]
    example_data: Optional[str] = None

@dataclass
class PlatformSpecification:
    """Annotation platform requirements"""
    platform_name: str
    required_features: List[PlatformFeature]
    ui_requirements: List[str]
    performance_requirements: Dict[str, Any]
    integration_needs: List[str]
    scalability_requirements: Dict[str, Any]
    security_requirements: List[str]

@dataclass
class DataUploadSpecification:
    """Data upload and management requirements"""
    supported_formats: List[str]
    max_file_size: str
    batch_size_limits: Dict[str, int]
    validation_rules: List[str]
    processing_pipeline: List[str]
    storage_requirements: Dict[str, Any]
    access_patterns: List[str]

@dataclass
class TechnologyStack:
    """Technology infrastructure requirements"""
    frontend_requirements: List[str]
    backend_requirements: List[str]
    database_requirements: List[str]
    ml_infrastructure: List[str]
    security_components: List[str]
    monitoring_tools: List[str]
    deployment_requirements: List[str]

# Enhanced DSPy Signatures

class AnnotationTaskExtractor(dspy.Signature):
    """
    Extract specific human annotation tasks from guidelines.

    Look for:
    - What humans will annotate/label/review
    - Specific annotation actions required
    - Tools and interfaces needed
    - Skill levels and training requirements
    - Time estimates and effort
    """

    guideline_text = dspy.InputField(desc="Guidelines text containing annotation requirements")

    annotation_tasks = dspy.OutputField(
        desc="""List of specific annotation tasks humans will perform. For each task extract:
        - Task name and description
        - Type of annotation (image, text, classification, etc.)
        - Human effort estimate in hours
        - Required skill level (beginner, intermediate, expert, specialist)
        - Specific tools/features needed (drawing tools, dropdown menus, etc.)
        - Output format expected
        - Quality criteria and thresholds

        Example: "Radiologists will annotate medical images by drawing bounding boxes around anomalies,
        requiring 15 minutes per image, specialist-level training, drawing tools with zoom/pan,
        output in COCO format, 95% accuracy requirement"
        """
    )

class AnnotationPlatformSpecExtractor(dspy.Signature):
    """
    Extract annotation platform specifications from guidelines.

    Look for:
    - UI/UX requirements for annotators
    - Workflow and collaboration needs
    - Performance and scalability requirements
    - Integration requirements
    """

    guideline_text = dspy.InputField(desc="Guidelines text")
    annotation_tasks = dspy.InputField(desc="Previously extracted annotation tasks")

    platform_specifications = dspy.OutputField(
        desc="""Detailed annotation platform requirements including:
        - Required UI features (drawing tools, classification dropdowns, review interfaces)
        - Workflow requirements (multi-stage review, approval processes)
        - Collaboration features (multi-user, commenting, conflict resolution)
        - Performance requirements (response times, concurrent users)
        - Integration needs (APIs, data export, external tools)
        - Security requirements (user access, data protection)

        Be specific about technical requirements like "Support 100 concurrent annotators",
        "Sub-second response time for image loading", "SAML SSO integration required"
        """
    )

class DataUploadRequirementsExtractor(dspy.Signature):
    """
    Extract data upload and management requirements from guidelines.

    Look for:
    - File formats and sizes
    - Upload patterns and volumes
    - Data validation requirements
    - Processing pipelines needed
    """

    guideline_text = dspy.InputField(desc="Guidelines text")

    data_requirements = dspy.OutputField(
        desc="""Data upload and management requirements including:
        - Supported file formats (JPEG, DICOM, PDF, etc.)
        - File size limits and batch processing needs
        - Upload validation requirements (format checks, content validation)
        - Data processing pipelines (OCR, format conversion, metadata extraction)
        - Storage requirements (retention, backup, geographic distribution)
        - Access patterns (real-time, batch, API access)
        - Security requirements (encryption, access logs, compliance)

        Example: "Support DICOM medical images up to 100MB, batch uploads of 1000 files,
        automatic PHI detection, HIPAA-compliant storage with 7-year retention"
        """
    )

class TechnologyStackExtractor(dspy.Signature):
    """
    Extract technology infrastructure requirements from guidelines.

    Look for:
    - Performance and scalability needs
    - Security and compliance requirements
    - Integration requirements
    - Monitoring and observability needs
    """

    guideline_text = dspy.InputField(desc="Guidelines text")
    platform_specs = dspy.InputField(desc="Platform specifications")
    data_requirements = dspy.InputField(desc="Data requirements")

    technology_stack = dspy.OutputField(
        desc="""Technology infrastructure requirements including:
        - Frontend technology needs (React, mobile app, browser support)
        - Backend requirements (API design, microservices, load balancing)
        - Database requirements (relational, document, time-series)
        - ML infrastructure (model serving, training pipelines, GPU requirements)
        - Security components (authentication, authorization, encryption)
        - Monitoring tools (logging, metrics, alerting, observability)
        - Deployment requirements (cloud, on-premise, hybrid, disaster recovery)

        Be specific about technical constraints like "Must support IE11",
        "99.9% uptime SLA", "SOC2 compliance required", "Multi-region deployment"
        """
    )

class WorkflowAutomationExtractor(dspy.Signature):
    """
    Extract workflow automation opportunities from guidelines.

    Look for:
    - Steps that can be automated
    - Human-in-the-loop requirements
    - Quality gates and validation points
    - Escalation and exception handling
    """

    guideline_text = dspy.InputField(desc="Guidelines text")
    annotation_tasks = dspy.InputField(desc="Annotation tasks")

    automation_opportunities = dspy.OutputField(
        desc="""Workflow automation opportunities including:
        - Steps that can be fully automated (file validation, format conversion)
        - Steps requiring human-in-the-loop (quality review, expert validation)
        - Automation confidence thresholds (when to escalate to humans)
        - Quality gates and validation checkpoints
        - Exception handling workflows
        - Performance optimization opportunities

        Example: "Image preprocessing can be 90% automated, quality review requires human expert
        when AI confidence < 85%, automatic escalation for compliance violations"
        """
    )

class DSPyLearningOpportunityExtractor(dspy.Signature):
    """
    Extract opportunities for DSPy to learn and improve from guidelines.

    Look for:
    - Pattern recognition opportunities
    - Classification tasks
    - Quality assessment criteria
    - Domain-specific knowledge
    """

    guideline_text = dspy.InputField(desc="Guidelines text")

    learning_opportunities = dspy.OutputField(
        desc="""DSPy learning and improvement opportunities including:
        - Pattern recognition tasks DSPy could learn (document classification, anomaly detection)
        - Quality assessment criteria DSPy could automate (consistency checks, format validation)
        - Domain-specific knowledge DSPy could capture (medical terminology, legal concepts)
        - Feedback loops for continuous improvement (annotation quality, user corrections)
        - Template generation opportunities (annotation guidelines, quality checklists)
        - Predictive capabilities (effort estimation, quality prediction)

        Example: "DSPy could learn to classify medical image types, predict annotation difficulty,
        generate quality assessment templates, and provide real-time annotation suggestions"
        """
    )

# Comprehensive Extraction Pipeline

class ComprehensiveGuidelineAnalyzer(dspy.Module):
    """
    Complete pipeline for extracting actionable specifications from guidelines
    """

    def __init__(self):
        super().__init__()

        self.task_extractor = AnnotationTaskExtractor()
        self.platform_extractor = AnnotationPlatformSpecExtractor()
        self.data_extractor = DataUploadRequirementsExtractor()
        self.tech_extractor = TechnologyStackExtractor()
        self.automation_extractor = WorkflowAutomationExtractor()
        self.learning_extractor = DSPyLearningOpportunityExtractor()

    def forward(self, guideline_text: str) -> Dict[str, Any]:
        """
        Extract all specifications from guideline text
        """

        # Extract annotation tasks
        tasks_result = self.task_extractor(guideline_text=guideline_text)

        # Extract platform specifications
        platform_result = self.platform_extractor(
            guideline_text=guideline_text,
            annotation_tasks=tasks_result.annotation_tasks
        )

        # Extract data requirements
        data_result = self.data_extractor(guideline_text=guideline_text)

        # Extract technology stack
        tech_result = self.tech_extractor(
            guideline_text=guideline_text,
            platform_specs=platform_result.platform_specifications,
            data_requirements=data_result.data_requirements
        )

        # Extract automation opportunities
        automation_result = self.automation_extractor(
            guideline_text=guideline_text,
            annotation_tasks=tasks_result.annotation_tasks
        )

        # Extract DSPy learning opportunities
        learning_result = self.learning_extractor(guideline_text=guideline_text)

        return {
            "annotation_tasks": tasks_result.annotation_tasks,
            "platform_specifications": platform_result.platform_specifications,
            "data_requirements": data_result.data_requirements,
            "technology_stack": tech_result.technology_stack,
            "automation_opportunities": automation_result.automation_opportunities,
            "dspy_learning_opportunities": learning_result.learning_opportunities
        }

# Usage Example
"""
analyzer = ComprehensiveGuidelineAnalyzer()

# Example guideline text
guideline_text = '''
Medical image annotation guidelines:
- Radiologists must review chest X-rays for pneumonia detection
- Each image requires bounding box annotation around affected areas
- Images are DICOM format, average 50MB size
- Platform must support drawing tools with zoom capabilities
- 95% accuracy requirement with specialist review
- HIPAA compliance mandatory
- Maximum 2-hour turnaround time
'''

results = analyzer(guideline_text)

# Results will contain:
# - Specific annotation tasks for humans
# - Platform UI/UX requirements
# - Data upload/processing specifications
# - Technology infrastructure needs
# - Automation opportunities
# - DSPy learning potential
"""