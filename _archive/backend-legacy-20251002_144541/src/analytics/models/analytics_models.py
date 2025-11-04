"""
Core analytics models for stream processing and real-time analysis
"""

from dataclasses import dataclass, field
from typing import Dict, List, Optional, Any, Union
from datetime import datetime, timedelta
from enum import Enum

class ProcessingMode(Enum):
    REAL_TIME = "real_time"        # <100ms processing
    NEAR_REAL_TIME = "near_real_time"  # <1s processing
    BATCH = "batch"                # Batch processing
    HYBRID = "hybrid"              # Adaptive processing

class AnalyticsMetric(Enum):
    QUALITY_SCORE = "quality_score"
    ACCURACY = "accuracy"
    CONSISTENCY = "consistency"
    EFFICIENCY = "efficiency"
    THROUGHPUT = "throughput"
    ERROR_RATE = "error_rate"
    LATENCY = "latency"
    USER_SATISFACTION = "user_satisfaction"

@dataclass
class StreamWindow:
    """Time window configuration for stream processing"""
    size: timedelta = timedelta(minutes=5)
    slide: timedelta = timedelta(minutes=1)
    grace_period: timedelta = timedelta(seconds=30)
    watermark_strategy: str = "event_time"  # or "processing_time"

@dataclass
class ProcessingResult:
    """Result of stream processing operation"""
    metric_type: AnalyticsMetric
    value: float
    timestamp: datetime
    confidence: float
    metadata: Dict[str, Any] = field(default_factory=dict)
    window_info: Optional[Dict[str, Any]] = None
    processing_duration_ms: float = 0.0

@dataclass
class StreamMetrics:
    """Stream processing performance metrics"""
    events_per_second: float = 0.0
    processing_latency_ms: float = 0.0
    memory_usage_mb: float = 0.0
    cpu_utilization: float = 0.0
    error_rate: float = 0.0
    backpressure_events: int = 0
    last_checkpoint: Optional[datetime] = None

@dataclass
class AlertCondition:
    """Condition for triggering real-time alerts"""
    metric_type: AnalyticsMetric
    threshold: float
    comparison: str  # "gt", "lt", "eq", "ne"
    consecutive_violations: int = 1
    cooldown_period: timedelta = timedelta(minutes=5)
    severity: str = "medium"  # "low", "medium", "high", "critical"