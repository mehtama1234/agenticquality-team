"""
Drift Detection Agent
====================

Specialized quality agent that detects concept drift and performance degradation.
Monitors changes in annotation patterns, quality standards, and domain shifts.
"""

import asyncio
from typing import Dict, Any, List, Tuple, Optional
from collections import defaultdict, deque
from datetime import datetime, timedelta
import statistics
import numpy as np
from dataclasses import dataclass

from .base_quality_agent import BaseQualityAgent, QualityInsight
from ..models.quality_signal import QualitySignal, SignalType, SourceType


@dataclass
class DriftPoint:
    """Represents a detected drift point"""
    timestamp: datetime
    drift_type: str
    severity: float
    affected_dimension: str
    baseline_value: float
    current_value: float
    confidence: float


class DriftDetectionAgentForQualityMonitoring(BaseQualityAgent):
    """
    Agent that detects various types of drift:
    - Concept drift (changes in annotation standards)
    - Performance drift (degradation in quality metrics)
    - Domain drift (shifts in data characteristics)
    - Behavioral drift (changes in annotator patterns)
    - Temporal drift (quality changes over time)
    """

    def __init__(self):
        super().__init__("drift_detection_agent")

        # Drift detection configuration
        self.config.update({
            "drift_threshold": 0.15,  # 15% change threshold
            "window_size": 20,  # Number of points for baseline
            "min_baseline_points": 10,
            "sensitivity": 0.8,  # Higher = more sensitive
            "temporal_window_hours": 72,  # 3 days for temporal analysis
            "statistical_significance": 0.05,
            "domain_specific": {
                "medical": {
                    "accuracy_drift_sensitivity": 0.9,
                    "safety_critical": True
                },
                "legal": {
                    "precedent_drift_weight": 0.8,
                    "consistency_importance": 0.9
                },
                "financial": {
                    "regulatory_drift_sensitivity": 0.95,
                    "precision_tolerance": 0.02
                }
            }
        })

        # Drift tracking state
        self.baseline_metrics: Dict[str, deque] = defaultdict(lambda: deque(maxlen=self.config["window_size"]))
        self.drift_history: List[DriftPoint] = []
        self.trend_buffers: Dict[str, deque] = defaultdict(lambda: deque(maxlen=50))

    def get_agent_type(self) -> str:
        return "drift_detection"

    def get_supported_signal_types(self) -> List[str]:
        return [
            SignalType.ACCURACY.value,
            SignalType.CONSISTENCY.value,
            SignalType.EFFICIENCY.value,
            SignalType.BEHAVIORAL.value,
            SignalType.VALIDATION.value
        ]

    async def analyze(self, signals: List[QualitySignal]) -> QualityInsight:
        """
        Detect drift patterns and performance degradation.

        Args:
            signals: List of quality signals to analyze

        Returns:
            QualityInsight with drift detection results
        """
        insight = self._create_insight_template(signals)

        try:
            # Filter signals for drift detection
            relevant_signals = self.filter_signals(signals)

            if len(relevant_signals) < self.config["min_baseline_points"]:
                insight.quality_score = 0.5
                insight.confidence_score = 0.3
                insight.findings["insufficient_data"] = True
                insight.recommendations.append(
                    "Insufficient historical data for drift detection"
                )
                return insight

            # Perform comprehensive drift detection
            concept_drift_results = await self._detect_concept_drift(relevant_signals)
            performance_drift_results = await self._detect_performance_drift(relevant_signals)
            domain_drift_results = await self._detect_domain_drift(relevant_signals)
            behavioral_drift_results = await self._detect_behavioral_drift(relevant_signals)
            temporal_drift_results = await self._detect_temporal_drift(relevant_signals)

            # Aggregate drift findings
            all_drift_points = []
            all_drift_points.extend(concept_drift_results.get("drift_points", []))
            all_drift_points.extend(performance_drift_results.get("drift_points", []))
            all_drift_points.extend(domain_drift_results.get("drift_points", []))
            all_drift_points.extend(behavioral_drift_results.get("drift_points", []))
            all_drift_points.extend(temporal_drift_results.get("drift_points", []))

            # Calculate overall drift severity
            drift_scores = {
                "concept_drift": concept_drift_results.get("drift_severity", 0),
                "performance_drift": performance_drift_results.get("drift_severity", 0),
                "domain_drift": domain_drift_results.get("drift_severity", 0),
                "behavioral_drift": behavioral_drift_results.get("drift_severity", 0),
                "temporal_drift": temporal_drift_results.get("drift_severity", 0)
            }

            # Overall stability score (inverse of drift)
            overall_drift_severity = max(drift_scores.values())
            stability_score = 1.0 - overall_drift_severity

            insight.quality_score = stability_score
            insight.confidence_score = self._calculate_confidence(relevant_signals, drift_scores)

            # Detailed findings
            insight.findings.update({
                "drift_scores": drift_scores,
                "concept_drift_analysis": concept_drift_results,
                "performance_drift_analysis": performance_drift_results,
                "domain_drift_analysis": domain_drift_results,
                "behavioral_drift_analysis": behavioral_drift_results,
                "temporal_drift_analysis": temporal_drift_results,
                "detected_drift_points": all_drift_points[:10]  # Top 10 most significant
            })

            # Drift metrics
            insight.metrics.update({
                "overall_stability_score": stability_score,
                "total_drift_points": len(all_drift_points),
                "high_severity_drifts": sum(1 for dp in all_drift_points if dp.severity > 0.7),
                "drift_trend": self._calculate_drift_trend(all_drift_points),
                "most_affected_dimension": self._identify_most_affected_dimension(all_drift_points),
                "drift_frequency": len(all_drift_points) / max(1, len(relevant_signals))
            })

            # Generate drift-specific recommendations
            insight.recommendations.extend(
                self._generate_drift_recommendations(drift_scores, insight.findings)
            )

            # Generate alerts for critical drift
            insight.alerts.extend(
                self._generate_drift_alerts(drift_scores, all_drift_points)
            )

            # Update drift history
            self.drift_history.extend(all_drift_points)
            # Keep only recent drift points
            cutoff_time = datetime.now() - timedelta(days=30)
            self.drift_history = [dp for dp in self.drift_history if dp.timestamp > cutoff_time]

        except Exception as e:
            insight.quality_score = 0.0
            insight.confidence_score = 0.1
            insight.findings["analysis_error"] = str(e)
            insight.alerts.append({
                "type": "analysis_error",
                "severity": "high",
                "message": f"Drift detection failed: {str(e)}"
            })

        self._update_metrics(insight)
        return insight

    async def _detect_concept_drift(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Detect drift in annotation concepts and standards"""

        # Group signals by annotation type/domain for concept tracking
        concept_metrics = defaultdict(list)

        for signal in signals:
            annotation_data = signal.raw_data.get("annotation_data", {})
            concept_key = annotation_data.get("annotation_type", "standard")

            # Extract concept-related metrics
            quality_score = annotation_data.get("quality_score", 0.8)
            consistency_score = annotation_data.get("consistency_score", 0.8)
            rule_adherence = annotation_data.get("rule_adherence_score", 0.8)

            concept_metrics[concept_key].append({
                "timestamp": signal.timestamp,
                "quality": quality_score,
                "consistency": consistency_score,
                "rule_adherence": rule_adherence,
                "signal_id": signal.signal_id
            })

        # Detect drift in each concept domain
        drift_points = []
        concept_analysis = {}

        for concept_type, metrics in concept_metrics.items():
            if len(metrics) >= self.config["min_baseline_points"]:
                # Sort by timestamp
                sorted_metrics = sorted(metrics, key=lambda x: x["timestamp"])

                # Analyze drift for each dimension
                for dimension in ["quality", "consistency", "rule_adherence"]:
                    values = [m[dimension] for m in sorted_metrics]
                    timestamps = [m["timestamp"] for m in sorted_metrics]

                    # Detect change points using sliding window
                    change_points = self._detect_change_points(values, timestamps)

                    for change_point in change_points:
                        drift_points.append(DriftPoint(
                            timestamp=change_point["timestamp"],
                            drift_type="concept_drift",
                            severity=change_point["severity"],
                            affected_dimension=f"{concept_type}_{dimension}",
                            baseline_value=change_point["baseline"],
                            current_value=change_point["current"],
                            confidence=change_point["confidence"]
                        ))

                concept_analysis[concept_type] = {
                    "drift_count": len([cp for cp in change_points]),
                    "average_drift_severity": statistics.mean([cp["severity"] for cp in change_points]) if change_points else 0,
                    "most_affected_dimension": self._get_most_affected_dimension_for_concept(change_points),
                    "stability_trend": self._calculate_stability_trend(values)
                }

        # Calculate overall concept drift severity
        all_severities = [dp.severity for dp in drift_points]
        drift_severity = statistics.mean(all_severities) if all_severities else 0

        return {
            "drift_severity": drift_severity,
            "drift_points": drift_points,
            "concept_analysis": concept_analysis,
            "total_concepts_analyzed": len(concept_metrics)
        }

    async def _detect_performance_drift(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Detect drift in performance metrics"""

        # Extract performance metrics over time
        performance_timeline = []

        for signal in signals:
            performance_data = signal.raw_data.get("performance_data", {})

            if "accuracy_score" in performance_data or "quality_score" in performance_data:
                performance_point = {
                    "timestamp": signal.timestamp,
                    "accuracy": performance_data.get("accuracy_score", performance_data.get("quality_score", 0.8)),
                    "speed": 1.0 / max(1, performance_data.get("completion_time_minutes", 30)) * 30,  # Normalized speed
                    "efficiency": performance_data.get("efficiency_score", 0.8),
                    "annotator": signal.source_id
                }
                performance_timeline.append(performance_point)

        if len(performance_timeline) < self.config["min_baseline_points"]:
            return {"drift_severity": 0, "drift_points": []}

        # Sort by timestamp
        sorted_timeline = sorted(performance_timeline, key=lambda x: x["timestamp"])

        # Detect performance drift using statistical methods
        drift_points = []

        # Analyze overall performance drift
        for metric in ["accuracy", "speed", "efficiency"]:
            values = [p[metric] for p in sorted_timeline]
            timestamps = [p["timestamp"] for p in sorted_timeline]

            # Use CUSUM (Cumulative Sum) for drift detection
            cusum_changes = self._cusum_drift_detection(values, timestamps)

            for change in cusum_changes:
                drift_points.append(DriftPoint(
                    timestamp=change["timestamp"],
                    drift_type="performance_drift",
                    severity=change["severity"],
                    affected_dimension=f"performance_{metric}",
                    baseline_value=change["baseline"],
                    current_value=change["current"],
                    confidence=change["confidence"]
                ))

        # Analyze per-annotator performance drift
        annotator_drift = defaultdict(list)

        for annotator in set(p["annotator"] for p in sorted_timeline):
            annotator_performance = [p for p in sorted_timeline if p["annotator"] == annotator]

            if len(annotator_performance) >= 5:  # Minimum for individual analysis
                accuracies = [p["accuracy"] for p in annotator_performance]
                timestamps = [p["timestamp"] for p in annotator_performance]

                individual_changes = self._detect_change_points(accuracies, timestamps)
                annotator_drift[annotator] = individual_changes

        # Calculate overall performance drift severity
        all_severities = [dp.severity for dp in drift_points]
        drift_severity = statistics.mean(all_severities) if all_severities else 0

        return {
            "drift_severity": drift_severity,
            "drift_points": drift_points,
            "annotator_drift_analysis": dict(annotator_drift),
            "performance_trend": self._calculate_performance_trend(sorted_timeline)
        }

    async def _detect_domain_drift(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Detect drift in data domain characteristics"""

        # Group signals by project/domain for domain tracking
        domain_metrics = defaultdict(list)

        for signal in signals:
            project_id = signal.project_id or "default"
            domain_data = signal.raw_data.get("domain_data", {})

            domain_point = {
                "timestamp": signal.timestamp,
                "complexity_score": domain_data.get("complexity_score", 0.5),
                "data_quality": domain_data.get("data_quality_score", 0.8),
                "annotation_difficulty": domain_data.get("annotation_difficulty", 0.5),
                "domain_category": domain_data.get("category", "general")
            }

            domain_metrics[project_id].append(domain_point)

        # Detect domain drift
        drift_points = []
        domain_analysis = {}

        for project_id, metrics in domain_metrics.items():
            if len(metrics) >= self.config["min_baseline_points"]:
                sorted_metrics = sorted(metrics, key=lambda x: x["timestamp"])

                # Analyze each domain dimension
                for dimension in ["complexity_score", "data_quality", "annotation_difficulty"]:
                    values = [m[dimension] for m in sorted_metrics]
                    timestamps = [m["timestamp"] for m in sorted_metrics]

                    # Detect gradual shifts using Mann-Kendall test simulation
                    shift_points = self._detect_gradual_shifts(values, timestamps)

                    for shift in shift_points:
                        drift_points.append(DriftPoint(
                            timestamp=shift["timestamp"],
                            drift_type="domain_drift",
                            severity=shift["severity"],
                            affected_dimension=f"{project_id}_{dimension}",
                            baseline_value=shift["baseline"],
                            current_value=shift["current"],
                            confidence=shift["confidence"]
                        ))

                # Analyze category distribution changes
                categories = [m["domain_category"] for m in sorted_metrics]
                category_drift = self._detect_categorical_drift(categories, [m["timestamp"] for m in sorted_metrics])

                domain_analysis[project_id] = {
                    "dimension_drift_count": len(shift_points),
                    "category_drift": category_drift,
                    "domain_stability": 1.0 - statistics.mean([s["severity"] for s in shift_points]) if shift_points else 1.0
                }

        # Calculate overall domain drift severity
        all_severities = [dp.severity for dp in drift_points]
        drift_severity = statistics.mean(all_severities) if all_severities else 0

        return {
            "drift_severity": drift_severity,
            "drift_points": drift_points,
            "domain_analysis": domain_analysis,
            "projects_analyzed": len(domain_metrics)
        }

    async def _detect_behavioral_drift(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Detect drift in behavioral patterns"""

        # Extract behavioral patterns over time
        behavioral_timeline = defaultdict(list)

        for signal in signals:
            behavior_data = signal.raw_data.get("behavior_data", {})
            session_data = signal.raw_data.get("session_data", {})

            if behavior_data or session_data:
                behavioral_point = {
                    "timestamp": signal.timestamp,
                    "work_intensity": behavior_data.get("work_intensity", session_data.get("annotations_per_hour", 10)) / 10.0,
                    "focus_score": behavior_data.get("focus_score", 0.8),
                    "break_pattern": behavior_data.get("break_frequency", 0.2),
                    "interaction_level": behavior_data.get("interaction_frequency", 0.1)
                }

                behavioral_timeline[signal.source_id].append(behavioral_point)

        # Detect behavioral drift for each annotator
        drift_points = []
        annotator_behavioral_analysis = {}

        for annotator_id, timeline in behavioral_timeline.items():
            if len(timeline) >= self.config["min_baseline_points"]:
                sorted_timeline = sorted(timeline, key=lambda x: x["timestamp"])

                # Analyze each behavioral dimension
                for dimension in ["work_intensity", "focus_score", "break_pattern", "interaction_level"]:
                    values = [t[dimension] for t in sorted_timeline]
                    timestamps = [t["timestamp"] for t in sorted_timeline]

                    # Use exponentially weighted moving average for behavioral drift
                    ewma_changes = self._ewma_drift_detection(values, timestamps)

                    for change in ewma_changes:
                        drift_points.append(DriftPoint(
                            timestamp=change["timestamp"],
                            drift_type="behavioral_drift",
                            severity=change["severity"],
                            affected_dimension=f"{annotator_id}_{dimension}",
                            baseline_value=change["baseline"],
                            current_value=change["current"],
                            confidence=change["confidence"]
                        ))

                # Calculate annotator-specific behavioral stability
                all_changes = []
                for dim in ["work_intensity", "focus_score", "break_pattern", "interaction_level"]:
                    values = [t[dim] for t in sorted_timeline]
                    if len(values) > 1:
                        variance = statistics.variance(values)
                        all_changes.append(variance)

                behavioral_stability = 1.0 - statistics.mean(all_changes) if all_changes else 1.0

                annotator_behavioral_analysis[annotator_id] = {
                    "behavioral_stability": behavioral_stability,
                    "drift_count": len([c for c in ewma_changes]),
                    "most_volatile_dimension": self._identify_most_volatile_dimension(sorted_timeline)
                }

        # Calculate overall behavioral drift severity
        all_severities = [dp.severity for dp in drift_points]
        drift_severity = statistics.mean(all_severities) if all_severities else 0

        return {
            "drift_severity": drift_severity,
            "drift_points": drift_points,
            "annotator_analysis": annotator_behavioral_analysis,
            "behavioral_stability_trend": self._calculate_behavioral_stability_trend(behavioral_timeline)
        }

    async def _detect_temporal_drift(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Detect temporal patterns and seasonal drift"""

        # Group signals by time periods for temporal analysis
        temporal_groups = defaultdict(list)

        for signal in signals:
            # Group by hour of day, day of week, etc.
            timestamp = signal.timestamp
            hour_group = f"hour_{timestamp.hour}"
            day_group = f"day_{timestamp.weekday()}"
            week_group = f"week_{timestamp.isocalendar()[1]}"

            quality_score = signal.raw_data.get("quality_score", 0.8)

            temporal_groups[hour_group].append(quality_score)
            temporal_groups[day_group].append(quality_score)
            temporal_groups[week_group].append(quality_score)

        # Detect temporal drift patterns
        drift_points = []
        temporal_analysis = {}

        # Analyze hourly patterns
        hourly_means = {}
        for hour in range(24):
            hour_key = f"hour_{hour}"
            if hour_key in temporal_groups and len(temporal_groups[hour_key]) >= 3:
                hourly_means[hour] = statistics.mean(temporal_groups[hour_key])

        if len(hourly_means) >= 5:  # Need sufficient hourly data
            hourly_variance = statistics.variance(hourly_means.values())
            if hourly_variance > 0.05:  # Significant hourly variation
                drift_points.append(DriftPoint(
                    timestamp=datetime.now(),
                    drift_type="temporal_drift",
                    severity=min(1.0, hourly_variance * 10),
                    affected_dimension="hourly_pattern",
                    baseline_value=statistics.mean(hourly_means.values()),
                    current_value=hourly_variance,
                    confidence=0.8
                ))

        # Analyze weekly patterns
        weekly_means = {}
        for day in range(7):
            day_key = f"day_{day}"
            if day_key in temporal_groups and len(temporal_groups[day_key]) >= 3:
                weekly_means[day] = statistics.mean(temporal_groups[day_key])

        if len(weekly_means) >= 3:
            weekly_variance = statistics.variance(weekly_means.values())
            if weekly_variance > 0.03:
                drift_points.append(DriftPoint(
                    timestamp=datetime.now(),
                    drift_type="temporal_drift",
                    severity=min(1.0, weekly_variance * 15),
                    affected_dimension="weekly_pattern",
                    baseline_value=statistics.mean(weekly_means.values()),
                    current_value=weekly_variance,
                    confidence=0.7
                ))

        temporal_analysis = {
            "hourly_patterns": hourly_means,
            "weekly_patterns": weekly_means,
            "temporal_stability": 1.0 - max([dp.severity for dp in drift_points]) if drift_points else 1.0
        }

        # Calculate overall temporal drift severity
        all_severities = [dp.severity for dp in drift_points]
        drift_severity = statistics.mean(all_severities) if all_severities else 0

        return {
            "drift_severity": drift_severity,
            "drift_points": drift_points,
            "temporal_analysis": temporal_analysis
        }

    def _detect_change_points(self, values: List[float], timestamps: List[datetime]) -> List[Dict[str, Any]]:
        """Detect change points using sliding window analysis"""
        change_points = []

        if len(values) < self.config["window_size"]:
            return change_points

        window_size = min(self.config["window_size"], len(values) // 2)

        for i in range(window_size, len(values) - window_size):
            # Compare before and after windows
            before_window = values[i - window_size:i]
            after_window = values[i:i + window_size]

            if len(before_window) >= 3 and len(after_window) >= 3:
                before_mean = statistics.mean(before_window)
                after_mean = statistics.mean(after_window)

                # Calculate change magnitude
                if before_mean != 0:
                    change_magnitude = abs(after_mean - before_mean) / abs(before_mean)
                else:
                    change_magnitude = abs(after_mean - before_mean)

                # Check if change exceeds threshold
                if change_magnitude > self.config["drift_threshold"]:
                    # Calculate confidence using t-test approximation
                    confidence = self._calculate_change_confidence(before_window, after_window)

                    change_points.append({
                        "timestamp": timestamps[i],
                        "severity": min(1.0, change_magnitude),
                        "baseline": before_mean,
                        "current": after_mean,
                        "confidence": confidence
                    })

        return change_points

    def _cusum_drift_detection(self, values: List[float], timestamps: List[datetime]) -> List[Dict[str, Any]]:
        """CUSUM-based drift detection"""
        if len(values) < 10:
            return []

        # Calculate baseline statistics
        baseline_size = min(10, len(values) // 3)
        baseline = values[:baseline_size]
        baseline_mean = statistics.mean(baseline)
        baseline_std = statistics.stdev(baseline) if len(baseline) > 1 else 0.1

        # CUSUM parameters
        drift_magnitude = 0.5 * baseline_std
        threshold = 5 * baseline_std

        # Calculate CUSUM
        cusum_pos = 0
        cusum_neg = 0
        changes = []

        for i, value in enumerate(values[baseline_size:], baseline_size):
            deviation = value - baseline_mean

            cusum_pos = max(0, cusum_pos + deviation - drift_magnitude)
            cusum_neg = max(0, cusum_neg - deviation - drift_magnitude)

            # Check for drift
            if cusum_pos > threshold or cusum_neg > threshold:
                severity = max(cusum_pos, cusum_neg) / threshold
                current_window = values[max(0, i-5):i+1]
                current_mean = statistics.mean(current_window)

                changes.append({
                    "timestamp": timestamps[i],
                    "severity": min(1.0, severity),
                    "baseline": baseline_mean,
                    "current": current_mean,
                    "confidence": 0.8  # CUSUM typically has high confidence
                })

                # Reset CUSUM after detection
                cusum_pos = 0
                cusum_neg = 0

        return changes

    def _detect_gradual_shifts(self, values: List[float], timestamps: List[datetime]) -> List[Dict[str, Any]]:
        """Detect gradual shifts using trend analysis"""
        if len(values) < 15:
            return []

        shifts = []
        window_size = len(values) // 3

        # Divide into segments and compare trends
        for i in range(0, len(values) - window_size, window_size // 2):
            segment = values[i:i + window_size]
            segment_timestamps = timestamps[i:i + window_size]

            if len(segment) >= 5:
                # Calculate trend using linear regression approximation
                x = list(range(len(segment)))
                try:
                    correlation = np.corrcoef(x, segment)[0, 1]
                    if not np.isnan(correlation):
                        trend_strength = abs(correlation)

                        if trend_strength > 0.6:  # Strong trend
                            start_value = statistics.mean(segment[:3])
                            end_value = statistics.mean(segment[-3:])

                            if abs(end_value - start_value) / max(abs(start_value), 0.1) > 0.2:
                                shifts.append({
                                    "timestamp": segment_timestamps[len(segment) // 2],
                                    "severity": min(1.0, trend_strength),
                                    "baseline": start_value,
                                    "current": end_value,
                                    "confidence": trend_strength
                                })
                except:
                    continue

        return shifts

    def _detect_categorical_drift(self, categories: List[str], timestamps: List[datetime]) -> Dict[str, Any]:
        """Detect drift in categorical distributions"""
        if len(categories) < 10:
            return {"drift_detected": False}

        # Split into before/after segments
        mid_point = len(categories) // 2
        before_categories = categories[:mid_point]
        after_categories = categories[mid_point:]

        # Calculate distributions
        before_dist = Counter(before_categories)
        after_dist = Counter(after_categories)

        # Normalize to proportions
        before_total = sum(before_dist.values())
        after_total = sum(after_dist.values())

        before_props = {k: v / before_total for k, v in before_dist.items()}
        after_props = {k: v / after_total for k, v in after_dist.items()}

        # Calculate distribution difference (simplified KL divergence)
        all_categories = set(before_props.keys()) | set(after_props.keys())
        drift_score = 0

        for category in all_categories:
            before_prop = before_props.get(category, 0.001)
            after_prop = after_props.get(category, 0.001)
            drift_score += abs(before_prop - after_prop)

        return {
            "drift_detected": drift_score > 0.3,
            "drift_score": drift_score,
            "before_distribution": dict(before_props),
            "after_distribution": dict(after_props)
        }

    def _ewma_drift_detection(self, values: List[float], timestamps: List[datetime]) -> List[Dict[str, Any]]:
        """Exponentially Weighted Moving Average drift detection"""
        if len(values) < 10:
            return []

        alpha = 0.3  # EWMA decay factor
        changes = []

        # Initialize EWMA
        ewma = values[0]
        ewma_variance = 0

        for i in range(1, len(values)):
            value = values[i]

            # Update EWMA
            prev_ewma = ewma
            ewma = alpha * value + (1 - alpha) * ewma

            # Update variance estimate
            ewma_variance = alpha * (value - ewma) ** 2 + (1 - alpha) * ewma_variance

            # Detect significant deviations
            if i > 5 and ewma_variance > 0:
                deviation = abs(value - ewma) / max(np.sqrt(ewma_variance), 0.01)

                if deviation > 3:  # 3-sigma rule
                    severity = min(1.0, deviation / 5)

                    changes.append({
                        "timestamp": timestamps[i],
                        "severity": severity,
                        "baseline": prev_ewma,
                        "current": value,
                        "confidence": min(0.9, deviation / 3)
                    })

        return changes

    def _calculate_change_confidence(self, before: List[float], after: List[float]) -> float:
        """Calculate confidence in detected change using statistical test"""
        if len(before) < 2 or len(after) < 2:
            return 0.5

        # Simplified t-test calculation
        mean_before = statistics.mean(before)
        mean_after = statistics.mean(after)

        var_before = statistics.variance(before) if len(before) > 1 else 0
        var_after = statistics.variance(after) if len(after) > 1 else 0

        # Pooled variance
        pooled_var = ((len(before) - 1) * var_before + (len(after) - 1) * var_after) / (len(before) + len(after) - 2)

        if pooled_var <= 0:
            return 0.5

        # t-statistic
        t_stat = abs(mean_before - mean_after) / np.sqrt(pooled_var * (1/len(before) + 1/len(after)))

        # Convert to confidence (simplified)
        confidence = min(0.95, t_stat / 5)
        return confidence

    def _get_most_affected_dimension_for_concept(self, change_points: List[Dict[str, Any]]) -> str:
        """Identify the most affected dimension for concept drift"""
        if not change_points:
            return "none"

        # Find dimension with highest average severity
        dimension_severities = defaultdict(list)
        for cp in change_points:
            dimension = cp.get("affected_dimension", "unknown")
            dimension_severities[dimension].append(cp["severity"])

        if not dimension_severities:
            return "none"

        avg_severities = {dim: statistics.mean(severities) for dim, severities in dimension_severities.items()}
        return max(avg_severities.items(), key=lambda x: x[1])[0]

    def _calculate_stability_trend(self, values: List[float]) -> str:
        """Calculate stability trend over time"""
        if len(values) < 5:
            return "insufficient_data"

        # Calculate rolling variance
        window_size = max(3, len(values) // 5)
        variances = []

        for i in range(window_size, len(values) + 1):
            window = values[i - window_size:i]
            if len(window) > 1:
                variances.append(statistics.variance(window))

        if len(variances) < 2:
            return "stable"

        # Trend in variance indicates stability trend
        x = list(range(len(variances)))
        try:
            correlation = np.corrcoef(x, variances)[0, 1]
            if np.isnan(correlation):
                return "stable"

            if correlation > 0.3:
                return "destabilizing"
            elif correlation < -0.3:
                return "stabilizing"
            else:
                return "stable"
        except:
            return "stable"

    def _calculate_performance_trend(self, timeline: List[Dict[str, Any]]) -> str:
        """Calculate overall performance trend"""
        if len(timeline) < 5:
            return "insufficient_data"

        accuracies = [t["accuracy"] for t in timeline]
        x = list(range(len(accuracies)))

        try:
            correlation = np.corrcoef(x, accuracies)[0, 1]
            if np.isnan(correlation):
                return "stable"

            if correlation > 0.3:
                return "improving"
            elif correlation < -0.3:
                return "declining"
            else:
                return "stable"
        except:
            return "stable"

    def _identify_most_volatile_dimension(self, timeline: List[Dict[str, Any]]) -> str:
        """Identify the most volatile behavioral dimension"""
        if not timeline:
            return "none"

        dimensions = ["work_intensity", "focus_score", "break_pattern", "interaction_level"]
        dimension_variances = {}

        for dimension in dimensions:
            values = [t[dimension] for t in timeline if dimension in t]
            if len(values) > 1:
                dimension_variances[dimension] = statistics.variance(values)

        if not dimension_variances:
            return "none"

        return max(dimension_variances.items(), key=lambda x: x[1])[0]

    def _calculate_behavioral_stability_trend(self, behavioral_timeline: Dict[str, List[Dict[str, Any]]]) -> str:
        """Calculate overall behavioral stability trend"""
        if not behavioral_timeline:
            return "insufficient_data"

        # Calculate stability for each annotator over time
        stability_scores = []

        for annotator_id, timeline in behavioral_timeline.items():
            if len(timeline) >= 5:
                # Calculate stability as inverse of variance
                for dimension in ["work_intensity", "focus_score", "break_pattern"]:
                    values = [t[dimension] for t in timeline if dimension in t]
                    if len(values) > 1:
                        variance = statistics.variance(values)
                        stability = 1.0 / (1.0 + variance)
                        stability_scores.append(stability)

        if len(stability_scores) < 3:
            return "insufficient_data"

        # Calculate trend in stability
        x = list(range(len(stability_scores)))
        try:
            correlation = np.corrcoef(x, stability_scores)[0, 1]
            if np.isnan(correlation):
                return "stable"

            if correlation > 0.2:
                return "stabilizing"
            elif correlation < -0.2:
                return "destabilizing"
            else:
                return "stable"
        except:
            return "stable"

    def _calculate_drift_trend(self, drift_points: List[DriftPoint]) -> str:
        """Calculate overall drift trend"""
        if len(drift_points) < 3:
            return "insufficient_data"

        # Sort by timestamp and analyze severity trend
        sorted_points = sorted(drift_points, key=lambda x: x.timestamp)
        severities = [dp.severity for dp in sorted_points]

        x = list(range(len(severities)))
        try:
            correlation = np.corrcoef(x, severities)[0, 1]
            if np.isnan(correlation):
                return "stable"

            if correlation > 0.3:
                return "worsening"
            elif correlation < -0.3:
                return "improving"
            else:
                return "stable"
        except:
            return "stable"

    def _identify_most_affected_dimension(self, drift_points: List[DriftPoint]) -> str:
        """Identify the dimension most affected by drift"""
        if not drift_points:
            return "none"

        dimension_counts = Counter([dp.affected_dimension for dp in drift_points])
        return dimension_counts.most_common(1)[0][0] if dimension_counts else "none"

    def _calculate_confidence(self, signals: List[QualitySignal], drift_scores: Dict[str, float]) -> float:
        """Calculate confidence in drift detection"""

        # Base confidence on data volume
        data_confidence = min(1.0, len(signals) / 30.0)

        # Confidence based on drift score consistency
        score_variance = statistics.variance(drift_scores.values())
        consistency_confidence = max(0.5, 1.0 - score_variance)

        # Confidence based on historical data
        time_span_hours = self._calculate_time_span_hours(signals)
        temporal_confidence = min(1.0, time_span_hours / self.config["temporal_window_hours"])

        return (data_confidence + consistency_confidence + temporal_confidence) / 3.0

    def _calculate_time_span_hours(self, signals: List[QualitySignal]) -> float:
        """Calculate time span of signals in hours"""
        if len(signals) < 2:
            return 0.0

        timestamps = [signal.timestamp for signal in signals]
        return (max(timestamps) - min(timestamps)).total_seconds() / 3600.0

    def _generate_drift_recommendations(self, drift_scores: Dict[str, float], findings: Dict[str, Any]) -> List[str]:
        """Generate recommendations based on drift analysis"""
        recommendations = []

        # Concept drift recommendations
        if drift_scores["concept_drift"] > 0.3:
            recommendations.append(
                "Review and update annotation guidelines to address concept drift"
            )

        # Performance drift recommendations
        if drift_scores["performance_drift"] > 0.4:
            performance_analysis = findings.get("performance_drift_analysis", {})
            trend = performance_analysis.get("performance_trend", "stable")

            if trend == "declining":
                recommendations.append(
                    "Implement performance improvement interventions for declining quality trends"
                )

        # Domain drift recommendations
        if drift_scores["domain_drift"] > 0.3:
            recommendations.append(
                "Adapt annotation workflows to handle domain shifts in data characteristics"
            )

        # Behavioral drift recommendations
        if drift_scores["behavioral_drift"] > 0.4:
            behavioral_analysis = findings.get("behavioral_drift_analysis", {})
            stability_trend = behavioral_analysis.get("behavioral_stability_trend", "stable")

            if stability_trend == "destabilizing":
                recommendations.append(
                    "Address behavioral instability through targeted annotator support"
                )

        # Temporal drift recommendations
        if drift_scores["temporal_drift"] > 0.3:
            recommendations.append(
                "Implement time-aware quality monitoring to address temporal variations"
            )

        return recommendations

    def _generate_drift_alerts(self, drift_scores: Dict[str, float], drift_points: List[DriftPoint]) -> List[Dict[str, Any]]:
        """Generate alerts for critical drift conditions"""
        alerts = []

        # Critical drift alerts
        for drift_type, score in drift_scores.items():
            if score > 0.7:
                alerts.append({
                    "type": "critical_drift_detected",
                    "severity": "high",
                    "drift_type": drift_type,
                    "severity_score": score,
                    "message": f"Critical {drift_type} detected with severity {score:.2f}"
                })

        # High-confidence drift alerts
        high_confidence_drifts = [dp for dp in drift_points if dp.confidence > 0.8 and dp.severity > 0.6]

        if len(high_confidence_drifts) > 3:
            alerts.append({
                "type": "multiple_high_confidence_drifts",
                "severity": "medium",
                "drift_count": len(high_confidence_drifts),
                "message": f"{len(high_confidence_drifts)} high-confidence drift points detected"
            })

        # Rapid drift acceleration
        recent_drifts = [dp for dp in drift_points if (datetime.now() - dp.timestamp).days <= 1]

        if len(recent_drifts) > 5:
            alerts.append({
                "type": "rapid_drift_acceleration",
                "severity": "high",
                "recent_drift_count": len(recent_drifts),
                "message": f"Rapid drift acceleration: {len(recent_drifts)} drift points in last 24 hours"
            })

        return alerts