"""
Metrics Collection and Monitoring
=================================

Simple but effective monitoring system for the MoE system.
Tracks performance, quality, and system health metrics.
"""

import time
import logging
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
from collections import defaultdict, deque
from dataclasses import dataclass

from ..core.task import Task, TaskResult
from ..aggregation.strategies import AggregationResult

logger = logging.getLogger(__name__)


@dataclass
class SystemMetrics:
    """System-wide performance metrics"""
    total_tasks: int = 0
    successful_tasks: int = 0
    failed_tasks: int = 0
    avg_confidence: float = 0.0
    avg_quality_score: float = 0.0
    avg_processing_time_ms: float = 0.0
    avg_business_impact: float = 0.0
    human_review_rate: float = 0.0


@dataclass
class DomainMetrics:
    """Domain-specific metrics"""
    domain: str
    task_count: int = 0
    success_rate: float = 0.0
    avg_confidence: float = 0.0
    avg_quality: float = 0.0
    avg_processing_time: float = 0.0
    expert_utilization: Dict[str, int] = None

    def __post_init__(self):
        if self.expert_utilization is None:
            self.expert_utilization = {}


class MetricsCollector:
    """
    Collects and aggregates system metrics for monitoring and optimization.

    Provides real-time metrics, trend analysis, and performance insights.
    """

    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.enabled = config.get("enable_monitoring", True)

        # Real-time metrics storage
        self.system_metrics = SystemMetrics()
        self.domain_metrics: Dict[str, DomainMetrics] = {}
        self.expert_metrics: Dict[str, Dict[str, float]] = defaultdict(dict)

        # Time-series data (keeping last 1000 data points)
        self.response_times = deque(maxlen=1000)
        self.confidence_scores = deque(maxlen=1000)
        self.quality_scores = deque(maxlen=1000)

        # Performance tracking
        self.task_history = deque(maxlen=1000)
        self.start_time = datetime.now()

        logger.info(f"Metrics collector initialized (enabled: {self.enabled})")

    async def initialize(self):
        """Initialize metrics collection"""
        if not self.enabled:
            return

        logger.info("Metrics collection system initialized")

    async def record_task_completion(self, task: Task, aggregation_result: AggregationResult,
                                   evaluation: Dict[str, Any]):
        """Record completion of a task"""
        if not self.enabled:
            return

        # Update system metrics
        self._update_system_metrics(task, aggregation_result, evaluation)

        # Update domain metrics
        self._update_domain_metrics(task, aggregation_result, evaluation)

        # Update expert metrics
        self._update_expert_metrics(task, aggregation_result)

        # Record time-series data
        self._record_time_series_data(aggregation_result, evaluation)

        # Add to task history
        self.task_history.append({
            "task_id": task.task_id,
            "domain": task.domain,
            "success": aggregation_result.success,
            "confidence": aggregation_result.final_confidence,
            "quality_score": evaluation.get("quality_score", 0),
            "processing_time_ms": aggregation_result.processing_time_ms,
            "timestamp": datetime.now()
        })

    def _update_system_metrics(self, task: Task, aggregation: AggregationResult,
                             evaluation: Dict[str, Any]):
        """Update system-wide metrics"""
        metrics = self.system_metrics

        # Update counters
        metrics.total_tasks += 1
        if aggregation.success:
            metrics.successful_tasks += 1
        else:
            metrics.failed_tasks += 1

        # Update running averages with exponential smoothing
        alpha = 0.1  # Learning rate

        metrics.avg_confidence = (
            (1 - alpha) * metrics.avg_confidence +
            alpha * aggregation.final_confidence
        )

        quality_score = evaluation.get("quality_score", 0)
        metrics.avg_quality_score = (
            (1 - alpha) * metrics.avg_quality_score +
            alpha * quality_score
        )

        metrics.avg_processing_time_ms = (
            (1 - alpha) * metrics.avg_processing_time_ms +
            alpha * aggregation.processing_time_ms
        )

        business_impact = evaluation.get("business_impact", 0)
        metrics.avg_business_impact = (
            (1 - alpha) * metrics.avg_business_impact +
            alpha * business_impact
        )

        # Human review rate
        if evaluation.get("requires_human_review", False):
            review_rate = 1.0
        else:
            review_rate = 0.0

        metrics.human_review_rate = (
            (1 - alpha) * metrics.human_review_rate +
            alpha * review_rate
        )

    def _update_domain_metrics(self, task: Task, aggregation: AggregationResult,
                             evaluation: Dict[str, Any]):
        """Update domain-specific metrics"""
        domain = task.domain

        if domain not in self.domain_metrics:
            self.domain_metrics[domain] = DomainMetrics(domain=domain)

        metrics = self.domain_metrics[domain]
        metrics.task_count += 1

        # Update success rate
        if aggregation.success:
            success_value = 1.0
        else:
            success_value = 0.0

        alpha = 0.1
        metrics.success_rate = (1 - alpha) * metrics.success_rate + alpha * success_value

        # Update averages
        metrics.avg_confidence = (
            (1 - alpha) * metrics.avg_confidence +
            alpha * aggregation.final_confidence
        )

        quality_score = evaluation.get("quality_score", 0)
        metrics.avg_quality = (
            (1 - alpha) * metrics.avg_quality +
            alpha * quality_score
        )

        metrics.avg_processing_time = (
            (1 - alpha) * metrics.avg_processing_time +
            alpha * aggregation.processing_time_ms
        )

        # Update expert utilization
        for expert_id in aggregation.individual_weights.keys():
            if expert_id not in metrics.expert_utilization:
                metrics.expert_utilization[expert_id] = 0
            metrics.expert_utilization[expert_id] += 1

    def _update_expert_metrics(self, task: Task, aggregation: AggregationResult):
        """Update expert-specific metrics"""
        for expert_id, weight in aggregation.individual_weights.items():
            if expert_id not in self.expert_metrics:
                self.expert_metrics[expert_id] = {
                    "tasks_handled": 0,
                    "avg_weight": 0.0,
                    "avg_contribution": 0.0
                }

            metrics = self.expert_metrics[expert_id]
            metrics["tasks_handled"] += 1

            # Update average weight
            alpha = 0.1
            metrics["avg_weight"] = (1 - alpha) * metrics["avg_weight"] + alpha * weight

            # Calculate contribution (weight * final confidence)
            contribution = weight * aggregation.final_confidence
            metrics["avg_contribution"] = (1 - alpha) * metrics["avg_contribution"] + alpha * contribution

    def _record_time_series_data(self, aggregation: AggregationResult, evaluation: Dict[str, Any]):
        """Record time-series data for trend analysis"""
        timestamp = time.time()

        self.response_times.append((timestamp, aggregation.processing_time_ms))
        self.confidence_scores.append((timestamp, aggregation.final_confidence))
        self.quality_scores.append((timestamp, evaluation.get("quality_score", 0)))

    def get_system_summary(self) -> Dict[str, Any]:
        """Get system performance summary"""
        uptime = (datetime.now() - self.start_time).total_seconds()

        return {
            "uptime_seconds": uptime,
            "system_metrics": {
                "total_tasks": self.system_metrics.total_tasks,
                "success_rate": (self.system_metrics.successful_tasks /
                               max(1, self.system_metrics.total_tasks)),
                "avg_confidence": self.system_metrics.avg_confidence,
                "avg_quality_score": self.system_metrics.avg_quality_score,
                "avg_processing_time_ms": self.system_metrics.avg_processing_time_ms,
                "avg_business_impact": self.system_metrics.avg_business_impact,
                "human_review_rate": self.system_metrics.human_review_rate
            },
            "recent_trends": self._calculate_recent_trends(),
            "domain_count": len(self.domain_metrics),
            "expert_count": len(self.expert_metrics)
        }

    def get_domain_summary(self) -> Dict[str, Any]:
        """Get domain performance summary"""
        domain_data = {}

        for domain, metrics in self.domain_metrics.items():
            domain_data[domain] = {
                "task_count": metrics.task_count,
                "success_rate": metrics.success_rate,
                "avg_confidence": metrics.avg_confidence,
                "avg_quality": metrics.avg_quality,
                "avg_processing_time_ms": metrics.avg_processing_time,
                "top_experts": self._get_top_experts_for_domain(metrics.expert_utilization)
            }

        return domain_data

    def get_expert_summary(self) -> Dict[str, Any]:
        """Get expert performance summary"""
        expert_data = {}

        for expert_id, metrics in self.expert_metrics.items():
            expert_data[expert_id] = {
                "tasks_handled": metrics["tasks_handled"],
                "avg_weight": metrics["avg_weight"],
                "avg_contribution": metrics["avg_contribution"],
                "utilization_rate": self._calculate_expert_utilization(expert_id)
            }

        return expert_data

    def _calculate_recent_trends(self) -> Dict[str, str]:
        """Calculate recent performance trends"""
        trends = {}

        # Confidence trend
        if len(self.confidence_scores) >= 20:
            recent_conf = [score for _, score in list(self.confidence_scores)[-10:]]
            older_conf = [score for _, score in list(self.confidence_scores)[-20:-10]]

            recent_avg = sum(recent_conf) / len(recent_conf)
            older_avg = sum(older_conf) / len(older_conf)

            if recent_avg > older_avg * 1.05:
                trends["confidence"] = "improving"
            elif recent_avg < older_avg * 0.95:
                trends["confidence"] = "declining"
            else:
                trends["confidence"] = "stable"

        # Quality trend
        if len(self.quality_scores) >= 20:
            recent_qual = [score for _, score in list(self.quality_scores)[-10:]]
            older_qual = [score for _, score in list(self.quality_scores)[-20:-10]]

            recent_avg = sum(recent_qual) / len(recent_qual)
            older_avg = sum(older_qual) / len(older_qual)

            if recent_avg > older_avg * 1.05:
                trends["quality"] = "improving"
            elif recent_avg < older_avg * 0.95:
                trends["quality"] = "declining"
            else:
                trends["quality"] = "stable"

        # Response time trend
        if len(self.response_times) >= 20:
            recent_times = [time_ms for _, time_ms in list(self.response_times)[-10:]]
            older_times = [time_ms for _, time_ms in list(self.response_times)[-20:-10]]

            recent_avg = sum(recent_times) / len(recent_times)
            older_avg = sum(older_times) / len(older_times)

            if recent_avg < older_avg * 0.95:
                trends["response_time"] = "improving"
            elif recent_avg > older_avg * 1.05:
                trends["response_time"] = "declining"
            else:
                trends["response_time"] = "stable"

        return trends

    def _get_top_experts_for_domain(self, expert_utilization: Dict[str, int]) -> List[str]:
        """Get top experts for a domain by utilization"""
        sorted_experts = sorted(
            expert_utilization.items(),
            key=lambda x: x[1],
            reverse=True
        )
        return [expert_id for expert_id, _ in sorted_experts[:3]]

    def _calculate_expert_utilization(self, expert_id: str) -> float:
        """Calculate expert utilization rate"""
        if self.system_metrics.total_tasks == 0:
            return 0.0

        expert_tasks = self.expert_metrics[expert_id]["tasks_handled"]
        return expert_tasks / self.system_metrics.total_tasks

    def get_alerts(self) -> List[Dict[str, Any]]:
        """Generate system alerts based on metrics"""
        alerts = []

        # Low success rate alert
        if (self.system_metrics.total_tasks > 10 and
            self.system_metrics.successful_tasks / self.system_metrics.total_tasks < 0.8):
            alerts.append({
                "type": "warning",
                "message": "System success rate below 80%",
                "metric": "success_rate",
                "value": self.system_metrics.successful_tasks / self.system_metrics.total_tasks,
                "threshold": 0.8
            })

        # High response time alert
        if self.system_metrics.avg_processing_time_ms > 5000:
            alerts.append({
                "type": "warning",
                "message": "Average response time above 5 seconds",
                "metric": "response_time",
                "value": self.system_metrics.avg_processing_time_ms,
                "threshold": 5000
            })

        # Low confidence alert
        if (self.system_metrics.total_tasks > 10 and
            self.system_metrics.avg_confidence < 0.7):
            alerts.append({
                "type": "warning",
                "message": "System confidence below 70%",
                "metric": "confidence",
                "value": self.system_metrics.avg_confidence,
                "threshold": 0.7
            })

        # High human review rate alert
        if (self.system_metrics.total_tasks > 10 and
            self.system_metrics.human_review_rate > 0.4):
            alerts.append({
                "type": "info",
                "message": "High human review rate (>40%)",
                "metric": "human_review_rate",
                "value": self.system_metrics.human_review_rate,
                "threshold": 0.4
            })

        return alerts

    async def close(self):
        """Close metrics collector"""
        if self.enabled:
            logger.info("Metrics collector closed")
        pass  # No persistent connections to close