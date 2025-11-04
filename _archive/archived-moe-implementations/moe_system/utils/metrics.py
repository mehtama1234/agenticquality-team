"""
Metrics Collection - Performance Tracking for MoE System
========================================================

Simple metrics collection and reporting for system monitoring.
"""

from typing import Dict, List, Any, Optional
from dataclasses import dataclass, field
from datetime import datetime
import statistics

@dataclass
class TaskMetrics:
    """Metrics for individual task execution"""
    task_id: str
    domain: str
    success: bool
    confidence: float
    quality_score: float
    processing_time: float
    experts_used: int
    requires_human_review: bool
    timestamp: datetime = field(default_factory=datetime.now)

class MetricsCollector:
    """
    Simple metrics collector for MoE system

    Tracks performance and provides summary statistics.
    """

    def __init__(self):
        self.task_metrics: List[TaskMetrics] = []

    def record_task_completion(self, task, result) -> None:
        """Record completion of a task"""
        metrics = TaskMetrics(
            task_id=task.id,
            domain=task.domain,
            success=result.success,
            confidence=result.confidence,
            quality_score=result.quality_score,
            processing_time=result.processing_time_seconds,
            experts_used=len(result.experts_used),
            requires_human_review=result.requires_human_review
        )

        self.task_metrics.append(metrics)

        # Keep only recent metrics (last 1000 tasks)
        if len(self.task_metrics) > 1000:
            self.task_metrics = self.task_metrics[-500:]

    def get_summary(self) -> Dict[str, Any]:
        """Get summary statistics"""
        if not self.task_metrics:
            return {"total_tasks": 0}

        recent = self.task_metrics[-100:]  # Last 100 tasks

        return {
            "total_tasks": len(self.task_metrics),
            "recent_success_rate": sum(1 for m in recent if m.success) / len(recent),
            "average_confidence": statistics.mean(m.confidence for m in recent),
            "average_quality": statistics.mean(m.quality_score for m in recent),
            "average_processing_time": statistics.mean(m.processing_time for m in recent),
            "human_review_rate": sum(1 for m in recent if m.requires_human_review) / len(recent),
            "domains_processed": len(set(m.domain for m in recent))
        }