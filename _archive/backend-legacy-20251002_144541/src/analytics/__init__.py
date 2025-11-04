"""
Real-Time Analytics Engine
=========================

High-performance analytics engine for real-time quality monitoring and insights.
"""

from .models import (
    ProcessingMode,
    AnalyticsMetric,
    StreamWindow,
    ProcessingResult,
    StreamMetrics,
    AlertCondition,
    InsightType,
    InsightSeverity,
    PatternType,
    QualityInsight,
    PatternRecognitionResult,
    CorrelationAnalysis
)

from .real_time_processor import RealTimeStreamProcessor
from .intelligence import RealTimeIntelligenceEngine, IntelligenceConfig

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
    'CorrelationAnalysis',
    'RealTimeStreamProcessor',
    'RealTimeIntelligenceEngine',
    'IntelligenceConfig'
]