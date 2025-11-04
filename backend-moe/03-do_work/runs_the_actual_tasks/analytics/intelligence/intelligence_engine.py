"""
AI-Powered Intelligence Engine for Real-Time Analytics
====================================================

Provides intelligent insights, pattern recognition, and predictive analytics
from processed stream data.
"""

import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Tuple
from dataclasses import dataclass
from collections import defaultdict, deque
import json

# Optional imports with fallbacks
try:
    import numpy as np
    NUMPY_AVAILABLE = True
except ImportError:
    NUMPY_AVAILABLE = False

try:
    from scipy import stats
    from scipy.signal import find_peaks
    SCIPY_AVAILABLE = True
except ImportError:
    SCIPY_AVAILABLE = False

from ..models.analytics_models import ProcessingResult, AnalyticsMetric, StreamMetrics
from ..models.insight_models import (
    QualityInsight, InsightType, InsightSeverity, PatternType,
    PatternRecognitionResult, CorrelationAnalysis
)

logger = logging.getLogger(__name__)

@dataclass
class IntelligenceConfig:
    """Configuration for intelligence engine"""
    min_data_points: int = 30
    anomaly_threshold: float = 2.0  # Standard deviations
    pattern_confidence_threshold: float = 0.7
    correlation_significance_level: float = 0.05
    max_memory_hours: int = 24
    insight_generation_interval: timedelta = timedelta(minutes=5)

class RealTimeIntelligenceEngine:
    """
    AI-powered intelligence engine that analyzes stream data to generate
    actionable insights, detect patterns, and predict quality trends.
    """

    def __init__(self, config: Optional[IntelligenceConfig] = None):
        self.config = config or IntelligenceConfig()
        self.metric_history: Dict[AnalyticsMetric, deque] = defaultdict(
            lambda: deque(maxlen=1000)
        )
        self.insights_cache: List[QualityInsight] = []
        self.correlation_cache: Dict[str, CorrelationAnalysis] = {}
        self.pattern_cache: Dict[str, PatternRecognitionResult] = {}
        self.last_analysis_time = datetime.now()
        self.is_running = False

        logger.info("Intelligence Engine initialized")

    async def start(self):
        """Start the intelligence engine"""
        self.is_running = True
        logger.info("Intelligence Engine started")

        # Start background analysis task
        asyncio.create_task(self._continuous_analysis_loop())

    async def stop(self):
        """Stop the intelligence engine"""
        self.is_running = False
        logger.info("Intelligence Engine stopped")

    async def process_result(self, result: ProcessingResult) -> List[QualityInsight]:
        """
        Process a new analytics result and generate insights

        Args:
            result: Processing result from stream processor

        Returns:
            List of generated insights
        """
        # Store the result in history
        self.metric_history[result.metric_type].append({
            'value': result.value,
            'timestamp': result.timestamp,
            'confidence': result.confidence,
            'metadata': result.metadata
        })

        # Generate immediate insights if anomaly detected
        insights = []
        if await self._detect_immediate_anomaly(result):
            anomaly_insight = await self._generate_anomaly_insight(result)
            if anomaly_insight:
                insights.append(anomaly_insight)
                self.insights_cache.append(anomaly_insight)

        return insights

    async def _continuous_analysis_loop(self):
        """Continuous background analysis for pattern detection and insights"""
        while self.is_running:
            try:
                await self._perform_periodic_analysis()
                await asyncio.sleep(self.config.insight_generation_interval.total_seconds())
            except Exception as e:
                logger.error(f"Error in continuous analysis: {e}")
                await asyncio.sleep(30)  # Wait before retrying

    async def _perform_periodic_analysis(self):
        """Perform comprehensive periodic analysis"""
        current_time = datetime.now()

        # Clean up old insights
        self._cleanup_expired_insights()

        # Generate insights for each metric type
        for metric_type, history in self.metric_history.items():
            if len(history) >= self.config.min_data_points:
                await self._analyze_metric_patterns(metric_type, history)
                await self._analyze_metric_trends(metric_type, history)

        # Perform correlation analysis
        await self._analyze_metric_correlations()

        # Generate recommendations
        await self._generate_recommendations()

        self.last_analysis_time = current_time

    async def _detect_immediate_anomaly(self, result: ProcessingResult) -> bool:
        """Detect if a result represents an immediate anomaly"""
        if not NUMPY_AVAILABLE:
            # Simple threshold-based detection without numpy
            history = self.metric_history[result.metric_type]
            if len(history) < 10:
                return False

            recent_values = [h['value'] for h in list(history)[-10:]]
            avg_value = sum(recent_values) / len(recent_values)

            # Simple anomaly detection: more than 50% deviation
            deviation = abs(result.value - avg_value) / avg_value if avg_value != 0 else 0
            return deviation > 0.5

        # Advanced anomaly detection with numpy
        history = self.metric_history[result.metric_type]
        if len(history) < self.config.min_data_points:
            return False

        values = np.array([h['value'] for h in history])
        mean_val = np.mean(values)
        std_val = np.std(values)

        if std_val == 0:
            return False

        z_score = abs(result.value - mean_val) / std_val
        return z_score > self.config.anomaly_threshold

    async def _generate_anomaly_insight(self, result: ProcessingResult) -> Optional[QualityInsight]:
        """Generate an insight for detected anomaly"""
        try:
            history = self.metric_history[result.metric_type]
            if not history:
                return None

            recent_values = [h['value'] for h in list(history)[-10:]]
            avg_recent = sum(recent_values) / len(recent_values) if recent_values else 0

            deviation_pct = ((result.value - avg_recent) / avg_recent * 100) if avg_recent != 0 else 0

            severity = InsightSeverity.HIGH if abs(deviation_pct) > 50 else InsightSeverity.MEDIUM

            insight = QualityInsight(
                insight_type=InsightType.ANOMALY,
                severity=severity,
                title=f"{result.metric_type.value.title()} Anomaly Detected",
                description=f"Detected {abs(deviation_pct):.1f}% deviation from recent average. "
                           f"Current: {result.value:.3f}, Recent Average: {avg_recent:.3f}",
                confidence=result.confidence,
                evidence={
                    'current_value': result.value,
                    'recent_average': avg_recent,
                    'deviation_percentage': deviation_pct,
                    'z_score': abs(deviation_pct) / 25 if deviation_pct != 0 else 0  # Approximate z-score
                },
                recommendations=[
                    "Investigate recent changes in data pipeline or processing logic",
                    "Check for external factors affecting quality metrics",
                    "Monitor subsequent readings for trend confirmation"
                ],
                affected_metrics=[result.metric_type.value],
                time_range={'start': result.timestamp, 'end': result.timestamp},
                expires_at=datetime.now() + timedelta(hours=4)
            )

            return insight

        except Exception as e:
            logger.error(f"Error generating anomaly insight: {e}")
            return None

    async def _analyze_metric_patterns(self, metric_type: AnalyticsMetric, history: deque):
        """Analyze patterns in metric history"""
        if not SCIPY_AVAILABLE or len(history) < self.config.min_data_points:
            return

        try:
            values = np.array([h['value'] for h in history])
            timestamps = [h['timestamp'] for h in history]

            # Detect cyclical patterns
            pattern_result = await self._detect_cyclical_pattern(values, timestamps)
            if pattern_result and pattern_result.confidence > self.config.pattern_confidence_threshold:
                pattern_key = f"{metric_type.value}_cyclical"
                self.pattern_cache[pattern_key] = pattern_result

                # Generate pattern insight
                insight = QualityInsight(
                    insight_type=InsightType.PATTERN,
                    severity=InsightSeverity.MEDIUM,
                    title=f"Cyclical Pattern in {metric_type.value.title()}",
                    description=f"Detected {pattern_result.pattern_type.value} pattern with "
                               f"{pattern_result.confidence:.2f} confidence",
                    confidence=pattern_result.confidence,
                    evidence={
                        'pattern_type': pattern_result.pattern_type.value,
                        'duration': str(pattern_result.duration),
                        'strength': pattern_result.strength,
                        'parameters': pattern_result.parameters
                    },
                    recommendations=[
                        "Consider scheduling maintenance during low-activity periods",
                        "Optimize resource allocation based on predicted patterns"
                    ],
                    affected_metrics=[metric_type.value],
                    expires_at=datetime.now() + timedelta(hours=12)
                )
                self.insights_cache.append(insight)

        except Exception as e:
            logger.error(f"Error analyzing patterns for {metric_type}: {e}")

    async def _detect_cyclical_pattern(self, values: 'np.ndarray', timestamps: List[datetime]) -> Optional[PatternRecognitionResult]:
        """Detect cyclical patterns in time series data"""
        if not SCIPY_AVAILABLE or len(values) < 20:
            return None

        try:
            # Find peaks and valleys
            peaks, _ = find_peaks(values, distance=5)
            valleys, _ = find_peaks(-values, distance=5)

            if len(peaks) < 3 or len(valleys) < 3:
                return None

            # Calculate average cycle duration
            peak_intervals = np.diff([timestamps[i] for i in peaks])
            if len(peak_intervals) == 0:
                return None

            avg_interval = sum(peak_intervals, timedelta()) / len(peak_intervals)

            # Calculate pattern strength
            amplitude_variation = np.std(values[peaks]) / np.mean(values[peaks]) if np.mean(values[peaks]) > 0 else 1
            strength = max(0, 1 - amplitude_variation)

            # Determine pattern type
            pattern_type = PatternType.CYCLICAL
            if avg_interval < timedelta(hours=6):
                pattern_type = PatternType.SEASONAL
            elif strength < 0.3:
                pattern_type = PatternType.IRREGULAR

            return PatternRecognitionResult(
                pattern_type=pattern_type,
                confidence=min(strength, 0.95),
                description=f"Cyclical pattern with {len(peaks)} peaks over {len(values)} data points",
                parameters={
                    'peak_count': len(peaks),
                    'valley_count': len(valleys),
                    'average_amplitude': float(np.mean(values[peaks])) if len(peaks) > 0 else 0
                },
                duration=avg_interval,
                strength=strength,
                next_occurrence=timestamps[-1] + avg_interval if timestamps else None
            )

        except Exception as e:
            logger.error(f"Error detecting cyclical pattern: {e}")
            return None

    async def _analyze_metric_trends(self, metric_type: AnalyticsMetric, history: deque):
        """Analyze trends in metric data"""
        if len(history) < self.config.min_data_points:
            return

        try:
            values = [h['value'] for h in history]

            # Simple trend analysis without scipy
            if not SCIPY_AVAILABLE:
                # Calculate simple moving averages
                window_size = min(10, len(values) // 3)
                if window_size < 3:
                    return

                recent_avg = sum(values[-window_size:]) / window_size
                older_avg = sum(values[:window_size]) / window_size

                trend_pct = ((recent_avg - older_avg) / older_avg * 100) if older_avg != 0 else 0

                if abs(trend_pct) > 10:  # Significant trend
                    trend_direction = "increasing" if trend_pct > 0 else "decreasing"
                    severity = InsightSeverity.MEDIUM if abs(trend_pct) > 25 else InsightSeverity.LOW

                    insight = QualityInsight(
                        insight_type=InsightType.TREND,
                        severity=severity,
                        title=f"{metric_type.value.title()} Trend Alert",
                        description=f"Metric shows {trend_direction} trend of {abs(trend_pct):.1f}% "
                                   f"over recent observations",
                        confidence=min(abs(trend_pct) / 50, 0.9),
                        evidence={
                            'trend_percentage': trend_pct,
                            'recent_average': recent_avg,
                            'baseline_average': older_avg,
                            'direction': trend_direction
                        },
                        recommendations=[
                            f"Monitor {metric_type.value} closely for continued {trend_direction} trend",
                            "Investigate root causes if trend continues"
                        ],
                        affected_metrics=[metric_type.value],
                        expires_at=datetime.now() + timedelta(hours=6)
                    )
                    self.insights_cache.append(insight)
            else:
                # Advanced trend analysis with scipy
                x = np.arange(len(values))
                slope, intercept, r_value, p_value, std_err = stats.linregress(x, values)

                if p_value < 0.05 and abs(r_value) > 0.3:  # Significant trend
                    trend_direction = "increasing" if slope > 0 else "decreasing"
                    confidence = abs(r_value)

                    insight = QualityInsight(
                        insight_type=InsightType.TREND,
                        severity=InsightSeverity.MEDIUM if confidence > 0.6 else InsightSeverity.LOW,
                        title=f"Significant {trend_direction.title()} Trend in {metric_type.value.title()}",
                        description=f"Statistical analysis shows {trend_direction} trend "
                                   f"(R² = {r_value**2:.3f}, p < {p_value:.3f})",
                        confidence=confidence,
                        evidence={
                            'slope': slope,
                            'r_squared': r_value**2,
                            'p_value': p_value,
                            'trend_direction': trend_direction
                        },
                        recommendations=[
                            f"Investigate factors driving {trend_direction} trend",
                            "Consider predictive measures if trend continues"
                        ],
                        affected_metrics=[metric_type.value],
                        expires_at=datetime.now() + timedelta(hours=8)
                    )
                    self.insights_cache.append(insight)

        except Exception as e:
            logger.error(f"Error analyzing trends for {metric_type}: {e}")

    async def _analyze_metric_correlations(self):
        """Analyze correlations between different metrics"""
        if not SCIPY_AVAILABLE or len(self.metric_history) < 2:
            return

        try:
            metric_pairs = []
            metric_data = {}

            # Prepare data for correlation analysis
            for metric_type, history in self.metric_history.items():
                if len(history) >= self.config.min_data_points:
                    metric_data[metric_type] = [h['value'] for h in history]

            # Find metric pairs to analyze
            metrics = list(metric_data.keys())
            for i in range(len(metrics)):
                for j in range(i + 1, len(metrics)):
                    metric_pairs.append((metrics[i], metrics[j]))

            # Analyze correlations
            for metric1, metric2 in metric_pairs:
                values1 = metric_data[metric1]
                values2 = metric_data[metric2]

                # Align data lengths
                min_len = min(len(values1), len(values2))
                values1 = values1[-min_len:]
                values2 = values2[-min_len:]

                if min_len < 10:
                    continue

                # Calculate correlation
                corr_coeff, p_value = stats.pearsonr(values1, values2)

                if abs(corr_coeff) > 0.5 and p_value < self.config.correlation_significance_level:
                    # Strong correlation found
                    relationship_strength = "strong" if abs(corr_coeff) > 0.7 else "moderate"
                    relationship_direction = "positive" if corr_coeff > 0 else "negative"

                    correlation = CorrelationAnalysis(
                        metric_1=metric1.value,
                        metric_2=metric2.value,
                        correlation_coefficient=corr_coeff,
                        p_value=p_value,
                        relationship_strength=relationship_strength,
                        relationship_direction=relationship_direction,
                        sample_size=min_len
                    )

                    corr_key = f"{metric1.value}_{metric2.value}"
                    self.correlation_cache[corr_key] = correlation

                    # Generate correlation insight
                    insight = QualityInsight(
                        insight_type=InsightType.CORRELATION,
                        severity=InsightSeverity.MEDIUM,
                        title=f"Strong Correlation: {metric1.value.title()} ↔ {metric2.value.title()}",
                        description=f"Found {relationship_strength} {relationship_direction} correlation "
                                   f"(r = {corr_coeff:.3f}, p < {p_value:.3f})",
                        confidence=abs(corr_coeff),
                        evidence={
                            'correlation_coefficient': corr_coeff,
                            'p_value': p_value,
                            'sample_size': min_len,
                            'relationship_type': f"{relationship_strength} {relationship_direction}"
                        },
                        recommendations=[
                            f"Monitor {metric1.value} when {metric2.value} changes significantly",
                            "Consider these metrics together in quality assessments"
                        ],
                        affected_metrics=[metric1.value, metric2.value],
                        expires_at=datetime.now() + timedelta(hours=24)
                    )
                    self.insights_cache.append(insight)

        except Exception as e:
            logger.error(f"Error analyzing correlations: {e}")

    async def _generate_recommendations(self):
        """Generate high-level recommendations based on all insights"""
        if len(self.insights_cache) < 3:
            return

        try:
            # Analyze insight patterns
            insight_types = defaultdict(int)
            affected_metrics = defaultdict(int)
            high_severity_count = 0

            for insight in self.insights_cache[-50:]:  # Last 50 insights
                if insight.expires_at and insight.expires_at > datetime.now():
                    insight_types[insight.insight_type] += 1
                    for metric in insight.affected_metrics:
                        affected_metrics[metric] += 1
                    if insight.severity in [InsightSeverity.HIGH, InsightSeverity.CRITICAL]:
                        high_severity_count += 1

            # Generate recommendations based on patterns
            recommendations = []

            if insight_types[InsightType.ANOMALY] > 5:
                recommendations.append("High anomaly frequency detected - review data quality processes")

            if insight_types[InsightType.TREND] > 3:
                recommendations.append("Multiple trends detected - consider predictive monitoring")

            if high_severity_count > 3:
                recommendations.append("Multiple high-severity issues - escalate for immediate review")

            # Find most problematic metric
            if affected_metrics:
                most_affected = max(affected_metrics.items(), key=lambda x: x[1])
                if most_affected[1] > 3:
                    recommendations.append(f"Focus attention on {most_affected[0]} - most frequently flagged")

            if recommendations:
                insight = QualityInsight(
                    insight_type=InsightType.RECOMMENDATION,
                    severity=InsightSeverity.MEDIUM,
                    title="System-Wide Quality Recommendations",
                    description="Generated recommendations based on recent pattern analysis",
                    confidence=0.8,
                    evidence={
                        'total_insights_analyzed': len(self.insights_cache[-50:]),
                        'anomaly_count': insight_types[InsightType.ANOMALY],
                        'trend_count': insight_types[InsightType.TREND],
                        'high_severity_count': high_severity_count
                    },
                    recommendations=recommendations,
                    affected_metrics=list(affected_metrics.keys()),
                    expires_at=datetime.now() + timedelta(hours=24)
                )
                self.insights_cache.append(insight)

        except Exception as e:
            logger.error(f"Error generating recommendations: {e}")

    def _cleanup_expired_insights(self):
        """Remove expired insights from cache"""
        current_time = datetime.now()
        self.insights_cache = [
            insight for insight in self.insights_cache
            if not insight.expires_at or insight.expires_at > current_time
        ]

    async def get_recent_insights(self, hours: int = 24) -> List[QualityInsight]:
        """Get insights from the last N hours"""
        cutoff_time = datetime.now() - timedelta(hours=hours)
        return [
            insight for insight in self.insights_cache
            if insight.created_at >= cutoff_time
        ]

    async def get_insights_by_type(self, insight_type: InsightType) -> List[QualityInsight]:
        """Get insights of a specific type"""
        return [
            insight for insight in self.insights_cache
            if insight.insight_type == insight_type
        ]

    async def get_metric_statistics(self) -> Dict[str, Dict[str, Any]]:
        """Get statistical summary of all metrics"""
        stats = {}

        for metric_type, history in self.metric_history.items():
            if not history:
                continue

            values = [h['value'] for h in history]

            if NUMPY_AVAILABLE:
                metric_stats = {
                    'count': len(values),
                    'mean': float(np.mean(values)),
                    'std': float(np.std(values)),
                    'min': float(np.min(values)),
                    'max': float(np.max(values)),
                    'median': float(np.median(values)),
                    'last_value': values[-1] if values else 0,
                    'last_updated': history[-1]['timestamp'] if history else None
                }
            else:
                # Simple statistics without numpy
                metric_stats = {
                    'count': len(values),
                    'mean': sum(values) / len(values),
                    'min': min(values),
                    'max': max(values),
                    'last_value': values[-1] if values else 0,
                    'last_updated': history[-1]['timestamp'] if history else None
                }

            stats[metric_type.value] = metric_stats

        return stats

    async def export_insights(self, format_type: str = "json") -> str:
        """Export insights in specified format"""
        insights_data = []

        for insight in self.insights_cache:
            insight_dict = {
                'id': insight.id,
                'type': insight.insight_type.value,
                'severity': insight.severity.value,
                'title': insight.title,
                'description': insight.description,
                'confidence': insight.confidence,
                'evidence': insight.evidence,
                'recommendations': insight.recommendations,
                'affected_metrics': insight.affected_metrics,
                'created_at': insight.created_at.isoformat(),
                'expires_at': insight.expires_at.isoformat() if insight.expires_at else None
            }
            insights_data.append(insight_dict)

        if format_type.lower() == "json":
            return json.dumps(insights_data, indent=2)
        else:
            return str(insights_data)