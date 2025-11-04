"""
Quality Aggregation Layer - Data Models
========================================

Core data structures for the Quality Aggregation Layer.
"""

from .quality_signal import QualitySignal, SignalType, SourceType
from .quality_score import QualityScore, QualityDimensions
from .quality_alert import QualityAlert, AlertType, AlertSeverity
from .quality_rubric import QualityRubric, RubricDimension
from .quality_profile import QualityProfile, AnnotatorProfile, AgentProfile

__all__ = [
    'QualitySignal',
    'SignalType',
    'SourceType',
    'QualityScore',
    'QualityDimensions',
    'QualityAlert',
    'AlertType',
    'AlertSeverity',
    'QualityRubric',
    'RubricDimension',
    'QualityProfile',
    'AnnotatorProfile',
    'AgentProfile'
]