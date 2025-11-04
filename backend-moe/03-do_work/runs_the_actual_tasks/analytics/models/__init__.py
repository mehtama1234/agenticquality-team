"""
Analytics Engine Models
======================

Core models for the Real-Time Analytics Engine.
"""

from .analytics_models import (
    ProcessingMode,
    AnalyticsMetric,
    StreamWindow,
    ProcessingResult,
    StreamMetrics,
    AlertCondition
)

from .insight_models import (
    InsightType,
    InsightSeverity,
    PatternType,
    QualityInsight,
    PatternRecognitionResult,
    CorrelationAnalysis
)

__all__ = [
    'ProcessingMode',
    'AnalyticsMetric',
    'StreamWindow',
    'ProcessingResult',
    'StreamMetrics',
    'AlertCondition',
    'InsightType',
    'InsightSeverity',
    'PatternType',
    'QualityInsight',
    'PatternRecognitionResult',
    'CorrelationAnalysis'
]