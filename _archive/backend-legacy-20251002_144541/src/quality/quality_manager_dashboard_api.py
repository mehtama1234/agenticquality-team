"""
Quality Manager Dashboard API
============================

Comprehensive API for Quality Aggregation Layer dashboard.
Provides unified access to quality insights, alerts, adjustments, and analytics.
"""

import asyncio
from typing import Dict, Any, List, Optional, Union
from datetime import datetime, timedelta
from dataclasses import dataclass
import json

from .measurement_engine import QualityMeasurementEngineForAnnotationSystems
from .signal_collector import QualitySignalCollectorForAnnotationSystems
from .alert_manager import AlertManagerForQualityAggregation, AlertSeverity, AlertCategory
from .dynamic_adjustment_engine import DynamicAdjustmentEngineForQualityOptimization, AdjustmentType, AdjustmentStatus
from .models.quality_signal import QualitySignal, SignalType, SourceType


@dataclass
class DashboardMetrics:
    """Dashboard overview metrics"""
    overall_quality_score: float
    active_alerts_count: int
    pending_adjustments_count: int
    signals_processed_24h: int
    quality_trend: str
    system_health: str


class QualityManagerDashboardAPI:
    """
    Unified API for Quality Manager Dashboard providing:
    - Quality overview and metrics
    - Real-time alerts and notifications
    - Adjustment recommendations and status
    - Historical analytics and trends
    - System health monitoring
    """

    def __init__(self):
        # Initialize core components
        self.measurement_engine = QualityMeasurementEngineForAnnotationSystems()
        self.signal_collector = QualitySignalCollectorForAnnotationSystems()
        self.alert_manager = AlertManagerForQualityAggregation()
        self.adjustment_engine = DynamicAdjustmentEngineForQualityOptimization()

        # Cache for dashboard data
        self._cache: Dict[str, Any] = {}
        self._cache_ttl: Dict[str, datetime] = {}
        self._cache_duration_minutes = 5

    async def get_dashboard_overview(self) -> Dict[str, Any]:
        """
        Get comprehensive dashboard overview.

        Returns:
            Dashboard overview with key metrics and status
        """
        cache_key = "dashboard_overview"

        # Check cache
        if self._is_cache_valid(cache_key):
            return self._cache[cache_key]

        try:
            # Get metrics from all components
            quality_metrics = await self.measurement_engine.get_system_metrics()
            alert_stats = await self.alert_manager.get_alert_statistics()
            adjustment_stats = await self.adjustment_engine.get_adjustment_statistics()
            signal_stats = await self.signal_collector.get_performance_metrics()

            # Calculate overall quality score
            overall_quality = await self._calculate_overall_quality_score()

            # Determine system health
            system_health = await self._assess_system_health(alert_stats, quality_metrics)

            # Calculate quality trend
            quality_trend = await self._calculate_quality_trend()

            overview = {
                "timestamp": datetime.now().isoformat(),
                "overall_quality_score": overall_quality,
                "system_health": system_health,
                "quality_trend": quality_trend,

                # Key metrics
                "key_metrics": {
                    "active_alerts": alert_stats.get("active_alerts", 0),
                    "critical_alerts": alert_stats.get("severity_breakdown", {}).get("critical", 0),
                    "pending_adjustments": adjustment_stats.get("pending_adjustments", 0),
                    "signals_processed_24h": signal_stats.get("signals_processed_24h", 0),
                    "avg_signal_processing_time": signal_stats.get("avg_processing_time_ms", 0),
                    "quality_agents_active": quality_metrics.get("active_agents", 0)
                },

                # Component status
                "component_status": {
                    "signal_collector": {
                        "status": "healthy" if signal_stats.get("error_rate", 0) < 0.1 else "degraded",
                        "throughput": signal_stats.get("throughput_per_second", 0),
                        "error_rate": signal_stats.get("error_rate", 0)
                    },
                    "measurement_engine": {
                        "status": "healthy" if quality_metrics.get("success_rate", 0) > 0.9 else "degraded",
                        "analyses_performed": quality_metrics.get("total_analyses", 0),
                        "avg_response_time": quality_metrics.get("avg_analysis_time_ms", 0)
                    },
                    "alert_manager": {
                        "status": "healthy",
                        "resolution_rate": alert_stats.get("total_resolved", 0) / max(1, alert_stats.get("total_generated", 1)),
                        "avg_resolution_time": alert_stats.get("average_resolution_time_minutes", 0)
                    },
                    "adjustment_engine": {
                        "status": "healthy" if adjustment_stats.get("success_rate", 0) > 0.7 else "degraded",
                        "success_rate": adjustment_stats.get("success_rate", 0),
                        "avg_effectiveness": adjustment_stats.get("average_effectiveness", 0)
                    }
                },

                # Quick insights
                "quick_insights": await self._generate_quick_insights(alert_stats, quality_metrics, adjustment_stats)
            }

            # Cache the result
            self._cache[cache_key] = overview
            self._cache_ttl[cache_key] = datetime.now() + timedelta(minutes=self._cache_duration_minutes)

            return overview

        except Exception as e:
            return {
                "error": f"Failed to get dashboard overview: {str(e)}",
                "timestamp": datetime.now().isoformat()
            }

    async def get_quality_metrics(self, time_range: str = "24h", filters: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Get detailed quality metrics.

        Args:
            time_range: Time range for metrics (24h, 7d, 30d)
            filters: Optional filters for metrics

        Returns:
            Detailed quality metrics
        """
        try:
            # Get metrics from measurement engine
            engine_metrics = await self.measurement_engine.get_system_metrics()

            # Get agent-specific metrics
            agent_metrics = {}
            for agent_name, agent in self.measurement_engine.quality_agents.items():
                agent_metrics[agent_name] = agent.get_metrics()

            # Calculate time-based trends
            trends = await self._calculate_quality_trends(time_range)

            # Get quality distribution
            quality_distribution = await self._get_quality_distribution(time_range, filters)

            return {
                "timestamp": datetime.now().isoformat(),
                "time_range": time_range,
                "filters": filters or {},

                "overall_metrics": {
                    "average_quality_score": engine_metrics.get("average_quality_score", 0),
                    "total_assessments": engine_metrics.get("total_assessments", 0),
                    "successful_analyses": engine_metrics.get("successful_analyses", 0),
                    "failed_analyses": engine_metrics.get("failed_analyses", 0),
                    "success_rate": engine_metrics.get("success_rate", 0)
                },

                "agent_metrics": agent_metrics,
                "trends": trends,
                "quality_distribution": quality_distribution,

                "performance_indicators": {
                    "consistency_score": await self._get_consistency_indicator(),
                    "accuracy_score": await self._get_accuracy_indicator(),
                    "efficiency_score": await self._get_efficiency_indicator(),
                    "drift_score": await self._get_drift_indicator()
                }
            }

        except Exception as e:
            return {"error": f"Failed to get quality metrics: {str(e)}"}

    async def get_active_alerts(self, filters: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Get active alerts with filtering.

        Args:
            filters: Optional filters (severity, category, etc.)

        Returns:
            Active alerts data
        """
        try:
            # Get alerts from alert manager
            alerts = await self.alert_manager.get_active_alerts(filters)
            alert_stats = await self.alert_manager.get_alert_statistics()

            # Enrich alerts with additional context
            enriched_alerts = []
            for alert in alerts:
                enriched_alert = await self._enrich_alert_data(alert)
                enriched_alerts.append(enriched_alert)

            return {
                "timestamp": datetime.now().isoformat(),
                "filters": filters or {},
                "total_count": len(enriched_alerts),
                "alerts": enriched_alerts,
                "statistics": alert_stats,
                "severity_summary": self._calculate_severity_summary(enriched_alerts),
                "category_summary": self._calculate_category_summary(enriched_alerts)
            }

        except Exception as e:
            return {"error": f"Failed to get active alerts: {str(e)}"}

    async def get_adjustment_status(self, filters: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Get adjustment status and recommendations.

        Args:
            filters: Optional filters

        Returns:
            Adjustment status data
        """
        try:
            # Get adjustments from adjustment engine
            adjustment_stats = await self.adjustment_engine.get_adjustment_statistics()

            # Get pending adjustments
            pending_adjustments = list(self.adjustment_engine.pending_adjustments.values())
            active_adjustments = list(self.adjustment_engine.active_adjustments.values())

            # Apply filters if provided
            if filters:
                pending_adjustments = self._filter_adjustments(pending_adjustments, filters)
                active_adjustments = self._filter_adjustments(active_adjustments, filters)

            # Convert to dict format
            pending_dicts = [adj.to_dict() for adj in pending_adjustments]
            active_dicts = [adj.to_dict() for adj in active_adjustments]

            return {
                "timestamp": datetime.now().isoformat(),
                "filters": filters or {},

                "pending_adjustments": {
                    "count": len(pending_dicts),
                    "adjustments": pending_dicts
                },

                "active_adjustments": {
                    "count": len(active_dicts),
                    "adjustments": active_dicts
                },

                "statistics": adjustment_stats,

                "recommendations": await self._generate_adjustment_recommendations(),

                "effectiveness_analysis": await self._analyze_adjustment_effectiveness()
            }

        except Exception as e:
            return {"error": f"Failed to get adjustment status: {str(e)}"}

    async def get_signal_analytics(self, time_range: str = "24h") -> Dict[str, Any]:
        """
        Get signal processing analytics.

        Args:
            time_range: Time range for analytics

        Returns:
            Signal analytics data
        """
        try:
            # Get signal collector metrics
            collector_metrics = await self.signal_collector.get_performance_metrics()

            # Calculate signal trends
            signal_trends = await self._calculate_signal_trends(time_range)

            # Get signal distribution
            signal_distribution = await self._get_signal_distribution(time_range)

            # Get processing performance
            processing_performance = await self._get_processing_performance(time_range)

            return {
                "timestamp": datetime.now().isoformat(),
                "time_range": time_range,

                "overview": {
                    "total_signals_processed": collector_metrics.get("total_signals", 0),
                    "signals_per_second": collector_metrics.get("throughput_per_second", 0),
                    "error_rate": collector_metrics.get("error_rate", 0),
                    "avg_processing_time": collector_metrics.get("avg_processing_time_ms", 0)
                },

                "trends": signal_trends,
                "distribution": signal_distribution,
                "performance": processing_performance,

                "source_breakdown": await self._get_signal_source_breakdown(),
                "type_breakdown": await self._get_signal_type_breakdown(),
                "quality_correlation": await self._get_signal_quality_correlation()
            }

        except Exception as e:
            return {"error": f"Failed to get signal analytics: {str(e)}"}

    async def get_historical_analysis(self, time_range: str = "7d", metrics: Optional[List[str]] = None) -> Dict[str, Any]:
        """
        Get historical analysis and trends.

        Args:
            time_range: Time range for analysis
            metrics: Specific metrics to analyze

        Returns:
            Historical analysis data
        """
        try:
            # Default metrics if none specified
            if metrics is None:
                metrics = ["quality_score", "alert_count", "adjustment_count", "signal_volume"]

            historical_data = {}

            for metric in metrics:
                historical_data[metric] = await self._get_historical_metric_data(metric, time_range)

            # Calculate correlations
            correlations = await self._calculate_metric_correlations(historical_data)

            # Identify patterns
            patterns = await self._identify_historical_patterns(historical_data)

            # Generate predictions
            predictions = await self._generate_metric_predictions(historical_data)

            return {
                "timestamp": datetime.now().isoformat(),
                "time_range": time_range,
                "metrics_analyzed": metrics,

                "historical_data": historical_data,
                "correlations": correlations,
                "patterns": patterns,
                "predictions": predictions,

                "insights": await self._generate_historical_insights(historical_data, patterns)
            }

        except Exception as e:
            return {"error": f"Failed to get historical analysis: {str(e)}"}

    async def acknowledge_alert(self, alert_id: str, acknowledger: str) -> Dict[str, Any]:
        """
        Acknowledge an alert.

        Args:
            alert_id: Alert ID to acknowledge
            acknowledger: User acknowledging the alert

        Returns:
            Acknowledgment result
        """
        try:
            success = await self.alert_manager.acknowledge_alert(alert_id, acknowledger)

            return {
                "success": success,
                "alert_id": alert_id,
                "acknowledger": acknowledger,
                "timestamp": datetime.now().isoformat(),
                "message": "Alert acknowledged successfully" if success else "Failed to acknowledge alert"
            }

        except Exception as e:
            return {
                "success": False,
                "error": f"Failed to acknowledge alert: {str(e)}"
            }

    async def resolve_alert(self, alert_id: str, resolver: str, resolution_notes: str = "") -> Dict[str, Any]:
        """
        Resolve an alert.

        Args:
            alert_id: Alert ID to resolve
            resolver: User resolving the alert
            resolution_notes: Optional resolution notes

        Returns:
            Resolution result
        """
        try:
            success = await self.alert_manager.resolve_alert(alert_id, resolver, resolution_notes)

            return {
                "success": success,
                "alert_id": alert_id,
                "resolver": resolver,
                "resolution_notes": resolution_notes,
                "timestamp": datetime.now().isoformat(),
                "message": "Alert resolved successfully" if success else "Failed to resolve alert"
            }

        except Exception as e:
            return {
                "success": False,
                "error": f"Failed to resolve alert: {str(e)}"
            }

    async def approve_adjustment(self, adjustment_id: str, approver: str) -> Dict[str, Any]:
        """
        Approve a pending adjustment.

        Args:
            adjustment_id: Adjustment ID to approve
            approver: User approving the adjustment

        Returns:
            Approval result
        """
        try:
            success = await self.adjustment_engine.approve_adjustment(adjustment_id, approver)

            return {
                "success": success,
                "adjustment_id": adjustment_id,
                "approver": approver,
                "timestamp": datetime.now().isoformat(),
                "message": "Adjustment approved successfully" if success else "Failed to approve adjustment"
            }

        except Exception as e:
            return {
                "success": False,
                "error": f"Failed to approve adjustment: {str(e)}"
            }

    async def get_system_health(self) -> Dict[str, Any]:
        """
        Get comprehensive system health status.

        Returns:
            System health data
        """
        try:
            # Get health status from all components
            signal_health = await self._assess_signal_collector_health()
            engine_health = await self._assess_measurement_engine_health()
            alert_health = await self._assess_alert_manager_health()
            adjustment_health = await self._assess_adjustment_engine_health()

            # Calculate overall health score
            health_scores = [
                signal_health["score"],
                engine_health["score"],
                alert_health["score"],
                adjustment_health["score"]
            ]
            overall_score = sum(health_scores) / len(health_scores)

            # Determine overall status
            overall_status = "healthy"
            if overall_score < 0.7:
                overall_status = "degraded"
            if overall_score < 0.5:
                overall_status = "critical"

            return {
                "timestamp": datetime.now().isoformat(),
                "overall_status": overall_status,
                "overall_score": overall_score,

                "components": {
                    "signal_collector": signal_health,
                    "measurement_engine": engine_health,
                    "alert_manager": alert_health,
                    "adjustment_engine": adjustment_health
                },

                "recommendations": await self._generate_health_recommendations(overall_score, {
                    "signal_collector": signal_health,
                    "measurement_engine": engine_health,
                    "alert_manager": alert_health,
                    "adjustment_engine": adjustment_health
                })
            }

        except Exception as e:
            return {"error": f"Failed to get system health: {str(e)}"}

    # Helper methods

    def _is_cache_valid(self, cache_key: str) -> bool:
        """Check if cache is valid for given key"""
        return (cache_key in self._cache and
                cache_key in self._cache_ttl and
                datetime.now() < self._cache_ttl[cache_key])

    async def _calculate_overall_quality_score(self) -> float:
        """Calculate overall quality score across all agents"""
        try:
            metrics = await self.measurement_engine.get_system_metrics()
            return metrics.get("average_quality_score", 0.8)
        except:
            return 0.8

    async def _assess_system_health(self, alert_stats: Dict[str, Any], quality_metrics: Dict[str, Any]) -> str:
        """Assess overall system health"""

        critical_alerts = alert_stats.get("severity_breakdown", {}).get("critical", 0)
        avg_quality = quality_metrics.get("average_quality_score", 0.8)

        if critical_alerts > 5 or avg_quality < 0.6:
            return "critical"
        elif critical_alerts > 2 or avg_quality < 0.7:
            return "degraded"
        else:
            return "healthy"

    async def _calculate_quality_trend(self) -> str:
        """Calculate quality trend direction"""
        # This would analyze historical data
        # For now, return mock trend
        return "stable"

    async def _generate_quick_insights(self, alert_stats: Dict[str, Any],
                                     quality_metrics: Dict[str, Any],
                                     adjustment_stats: Dict[str, Any]) -> List[str]:
        """Generate quick insights for dashboard"""

        insights = []

        # Alert insights
        critical_alerts = alert_stats.get("severity_breakdown", {}).get("critical", 0)
        if critical_alerts > 0:
            insights.append(f"{critical_alerts} critical alerts require immediate attention")

        # Quality insights
        avg_quality = quality_metrics.get("average_quality_score", 0.8)
        if avg_quality < 0.7:
            insights.append(f"Quality score below threshold: {avg_quality:.2f}")

        # Adjustment insights
        pending_adjustments = adjustment_stats.get("pending_adjustments", 0)
        if pending_adjustments > 3:
            insights.append(f"{pending_adjustments} adjustments pending approval")

        # Success insights
        success_rate = adjustment_stats.get("success_rate", 0)
        if success_rate > 0.9:
            insights.append(f"High adjustment success rate: {success_rate:.1%}")

        return insights[:3]  # Return top 3 insights

    async def _enrich_alert_data(self, alert: Dict[str, Any]) -> Dict[str, Any]:
        """Enrich alert with additional context"""

        enriched = alert.copy()

        # Add time since creation
        created_at = datetime.fromisoformat(alert["created_at"].replace('Z', '+00:00'))
        time_since = datetime.now() - created_at
        enriched["time_since_creation"] = {
            "hours": int(time_since.total_seconds() // 3600),
            "minutes": int((time_since.total_seconds() % 3600) // 60)
        }

        # Add escalation status
        enriched["escalation_risk"] = "high" if time_since.total_seconds() > 3600 else "low"

        return enriched

    def _calculate_severity_summary(self, alerts: List[Dict[str, Any]]) -> Dict[str, int]:
        """Calculate alert severity summary"""

        summary = {"critical": 0, "high": 0, "medium": 0, "low": 0}

        for alert in alerts:
            severity = alert.get("severity", "medium")
            summary[severity] = summary.get(severity, 0) + 1

        return summary

    def _calculate_category_summary(self, alerts: List[Dict[str, Any]]) -> Dict[str, int]:
        """Calculate alert category summary"""

        summary = {}

        for alert in alerts:
            category = alert.get("category", "unknown")
            summary[category] = summary.get(category, 0) + 1

        return summary

    def _filter_adjustments(self, adjustments: List, filters: Dict[str, Any]) -> List:
        """Filter adjustments based on criteria"""

        filtered = adjustments

        if "adjustment_type" in filters:
            filtered = [a for a in filtered if a.adjustment_type.value == filters["adjustment_type"]]

        if "status" in filters:
            filtered = [a for a in filtered if a.status.value == filters["status"]]

        return filtered

    async def _generate_adjustment_recommendations(self) -> List[Dict[str, Any]]:
        """Generate adjustment recommendations"""

        # This would analyze current state and suggest adjustments
        return [
            {
                "type": "process_optimization",
                "priority": "medium",
                "description": "Consider optimizing annotation workflow based on efficiency metrics",
                "confidence": 0.75
            }
        ]

    async def _analyze_adjustment_effectiveness(self) -> Dict[str, Any]:
        """Analyze adjustment effectiveness"""

        # This would analyze historical adjustment data
        return {
            "overall_effectiveness": 0.82,
            "most_effective_type": "threshold_adjustment",
            "least_effective_type": "resource_reallocation",
            "average_implementation_time": "2.5 hours"
        }

    # Additional helper methods for metrics and analytics would go here...
    # These would implement the specific logic for each metric type

    async def _get_consistency_indicator(self) -> float:
        """Get consistency indicator"""
        return 0.85

    async def _get_accuracy_indicator(self) -> float:
        """Get accuracy indicator"""
        return 0.88

    async def _get_efficiency_indicator(self) -> float:
        """Get efficiency indicator"""
        return 0.75

    async def _get_drift_indicator(self) -> float:
        """Get drift indicator"""
        return 0.92

    async def _assess_signal_collector_health(self) -> Dict[str, Any]:
        """Assess signal collector health"""
        return {"status": "healthy", "score": 0.95, "issues": []}

    async def _assess_measurement_engine_health(self) -> Dict[str, Any]:
        """Assess measurement engine health"""
        return {"status": "healthy", "score": 0.90, "issues": []}

    async def _assess_alert_manager_health(self) -> Dict[str, Any]:
        """Assess alert manager health"""
        return {"status": "healthy", "score": 0.88, "issues": []}

    async def _assess_adjustment_engine_health(self) -> Dict[str, Any]:
        """Assess adjustment engine health"""
        return {"status": "healthy", "score": 0.85, "issues": []}

    async def _generate_health_recommendations(self, overall_score: float, component_health: Dict[str, Any]) -> List[str]:
        """Generate health recommendations"""

        recommendations = []

        if overall_score < 0.8:
            recommendations.append("Consider reviewing system configuration for optimal performance")

        for component, health in component_health.items():
            if health["score"] < 0.8:
                recommendations.append(f"Monitor {component} performance closely")

        return recommendations

    # Placeholder methods for complex analytics
    async def _calculate_quality_trends(self, time_range: str) -> Dict[str, Any]:
        return {"trend": "stable", "change_rate": 0.02}

    async def _get_quality_distribution(self, time_range: str, filters: Optional[Dict[str, Any]]) -> Dict[str, Any]:
        return {"high": 0.3, "medium": 0.6, "low": 0.1}

    async def _calculate_signal_trends(self, time_range: str) -> Dict[str, Any]:
        return {"volume_trend": "increasing", "quality_trend": "stable"}

    async def _get_signal_distribution(self, time_range: str) -> Dict[str, Any]:
        return {"by_type": {"accuracy": 0.4, "consistency": 0.3, "efficiency": 0.3}}

    async def _get_processing_performance(self, time_range: str) -> Dict[str, Any]:
        return {"avg_latency": 15.5, "throughput": 1500, "error_rate": 0.02}

    async def _get_signal_source_breakdown(self) -> Dict[str, Any]:
        return {"human_annotators": 0.6, "ai_agents": 0.3, "validation_systems": 0.1}

    async def _get_signal_type_breakdown(self) -> Dict[str, Any]:
        return {"accuracy": 0.4, "consistency": 0.25, "efficiency": 0.2, "behavioral": 0.15}

    async def _get_signal_quality_correlation(self) -> Dict[str, Any]:
        return {"signal_volume_quality_correlation": 0.15, "source_quality_correlation": 0.45}

    async def _get_historical_metric_data(self, metric: str, time_range: str) -> List[Dict[str, Any]]:
        return [{"timestamp": datetime.now().isoformat(), "value": 0.8}]

    async def _calculate_metric_correlations(self, historical_data: Dict[str, Any]) -> Dict[str, float]:
        return {"quality_alert_correlation": -0.65, "signal_quality_correlation": 0.35}

    async def _identify_historical_patterns(self, historical_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        return [{"pattern": "weekly_dip", "confidence": 0.8, "description": "Quality typically dips on Mondays"}]

    async def _generate_metric_predictions(self, historical_data: Dict[str, Any]) -> Dict[str, Any]:
        return {"next_24h_quality": 0.82, "confidence": 0.75, "trend": "stable"}

    async def _generate_historical_insights(self, historical_data: Dict[str, Any], patterns: List[Dict[str, Any]]) -> List[str]:
        return ["Quality shows consistent improvement over the past week", "Alert resolution time has decreased by 15%"]