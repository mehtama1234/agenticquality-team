"""
Insight and intelligence models for AI-powered analytics
"""

from dataclasses import dataclass, field
from typing import Dict, List, Optional, Any, Union
from datetime import datetime, timedelta
from enum import Enum
import uuid

class InsightType(Enum):
    TREND = "trend"
    ANOMALY = "anomaly"
    PATTERN = "pattern"
    RECOMMENDATION = "recommendation"
    PREDICTION = "prediction"
    CORRELATION = "correlation"
    CAUSAL = "causal"

class InsightSeverity(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class PatternType(Enum):
    SEASONAL = "seasonal"
    CYCLICAL = "cyclical"
    IRREGULAR = "irregular"
    TRENDING = "trending"
    STABLE = "stable"

@dataclass
class QualityInsight:
    """AI-generated insight about quality metrics"""
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    insight_type: InsightType = InsightType.TREND
    severity: InsightSeverity = InsightSeverity.MEDIUM
    title: str = ""
    description: str = ""
    confidence: float = 0.0
    evidence: Dict[str, Any] = field(default_factory=dict)
    recommendations: List[str] = field(default_factory=list)
    affected_metrics: List[str] = field(default_factory=list)
    time_range: Dict[str, datetime] = field(default_factory=dict)
    metadata: Dict[str, Any] = field(default_factory=dict)
    created_at: datetime = field(default_factory=datetime.now)
    expires_at: Optional[datetime] = None

@dataclass
class PatternRecognitionResult:
    """Result of pattern recognition analysis"""
    pattern_type: PatternType
    confidence: float
    description: str
    parameters: Dict[str, Any]
    duration: timedelta
    strength: float  # 0-1, how strong the pattern is
    next_occurrence: Optional[datetime] = None
    pattern_data: Dict[str, Any] = field(default_factory=dict)

@dataclass
class CorrelationAnalysis:
    """Result of correlation analysis between metrics"""
    metric_1: str
    metric_2: str
    correlation_coefficient: float
    p_value: float
    relationship_strength: str  # "weak", "moderate", "strong"
    relationship_direction: str  # "positive", "negative", "none"
    confidence_interval: tuple = (0.0, 0.0)
    sample_size: int = 0
    time_lag: timedelta = timedelta(0)