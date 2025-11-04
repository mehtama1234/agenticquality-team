"""
Operational Inference Pipeline
==============================
Converts extracted guideline requirements into actionable operational plans.
Bridges the gap between "what needs to be done" and "how to actually do it".

Components:
- Industry Knowledge: Real-world standards for annotation projects
- Inference Engines: Convert requirements to team/resource plans
- Extraction Agents: Detect workflow phases and operational gaps
"""

from .industry_knowledge.annotation_standards_db import (
    AnnotationStandardsDatabase,
    AnnotationDomain,
    AccuracyTier
)

from .inference_engines.team_requirement_inferencer import (
    TeamRequirementInferencer,
    TeamRequirementPlan,
    TeamRole,
    ProjectPhase,
    QualityProcess
)

from .extraction_agents.workflow_phase_detector import (
    WorkflowPhaseDetector,
    PhaseType,
    DetectedPhase,
    PhaseTransition
)

__all__ = [
    # Industry Knowledge
    'AnnotationStandardsDatabase',
    'AnnotationDomain',
    'AccuracyTier',

    # Inference Engines
    'TeamRequirementInferencer',
    'TeamRequirementPlan',
    'TeamRole',
    'ProjectPhase',
    'QualityProcess',

    # Extraction Agents
    'WorkflowPhaseDetector',
    'PhaseType',
    'DetectedPhase',
    'PhaseTransition'
]