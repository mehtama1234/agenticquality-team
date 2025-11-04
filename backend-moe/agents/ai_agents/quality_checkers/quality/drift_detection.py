"""
Drift Detection Expert - Migrated Quality Agent
==============================================

Migrated from backend/src/agents/drift_detection_agent.py
Sophisticated drift detection for quality monitoring systems.

Analyzes:
- Concept drift (changes in annotation standards)
- Performance drift (degradation in quality metrics)
- Domain drift (shifts in data characteristics)
- Behavioral drift (changes in annotator patterns)
- Temporal drift (quality changes over time)

Preserves all sophisticated analysis logic while integrating
with the unified MoE system.
"""

import asyncio
import statistics
import numpy as np
from typing import Dict, Any, List, Tuple, Optional, Set
from collections import defaultdict, Counter, deque
from datetime import datetime, timedelta
from dataclasses import dataclass

from ..base import QualityAnalysisExpert, ExpertCapability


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


class DriftDetectionExpert(QualityAnalysisExpert):
    """
    Expert for detecting various types of drift in quality systems.

    This expert provides sophisticated drift detection including:
    - Concept drift detection using change point analysis
    - Performance drift monitoring with CUSUM methods
    - Domain drift detection with statistical tests
    - Behavioral drift analysis using EWMA
    - Temporal drift pattern identification
    """

    def __init__(self):
        super().__init__(
            expert_id="drift_detection",
            name="Drift Detection Expert",
            description="Detects concept, performance, domain, behavioral, and temporal drift",
            capabilities=[
                ExpertCapability.DRIFT_DETECTION,
                ExpertCapability.PATTERN_DETECTION,
                ExpertCapability.TEMPORAL_ANALYSIS
            ]
        )

        # Drift detection configuration
        self.config = {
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
        }

        # Drift tracking state
        self.baseline_metrics: Dict[str, deque] = defaultdict(
            lambda: deque(maxlen=self.config["window_size"])
        )
        self.drift_history: List[DriftPoint] = []
        self.trend_buffers: Dict[str, deque] = defaultdict(lambda: deque(maxlen=50))

        # Performance tracking
        self.processing_cost = 0.9  # High cost for comprehensive drift analysis
        self.expected_processing_time = 3.5  # seconds

    async def process(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """Process drift detection task"""

        data = task.get("data", {})
        task_type = task.get("type", "drift_detection")

        if task_type == "drift_detection":
            return await self._analyze_drift_comprehensive(data)
        elif task_type == "concept_drift":
            return await self._detect_concept_drift(data)
        elif task_type == "performance_drift":
            return await self._detect_performance_drift(data)
        elif task_type == "temporal_drift":
            return await self._detect_temporal_drift(data)
        else:
            # Default comprehensive analysis
            return await self._comprehensive_drift_analysis(data)

    async def _comprehensive_drift_analysis(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Perform comprehensive drift detection analysis"""

        # Extract drift analysis data
        signals = data.get("signals", [])
        annotations = data.get("annotations", [])
        time_series_data = data.get("time_series_data", [])
        domain = data.get("domain", "general")

        if len(signals) < self.config["min_baseline_points"]:
            return {
                "output": {
                    "error": "Insufficient historical data for drift detection",
                    "drift_analysis": {},
                    "recommendations": []
                },
                "confidence": 0.0,
                "metadata": {"analysis_type": "insufficient_data"}
            }

        # Comprehensive drift analysis
        analysis_results = {}

        # 1. Concept drift detection
        concept_drift_results = await self._detect_concept_drift_comprehensive(
            signals, annotations
        )
        analysis_results["concept_drift_analysis"] = concept_drift_results

        # 2. Performance drift detection
        performance_drift_results = await self._detect_performance_drift_comprehensive(
            signals, time_series_data
        )
        analysis_results["performance_drift_analysis"] = performance_drift_results

        # 3. Domain drift detection
        domain_drift_results = await self._detect_domain_drift_comprehensive(
            signals, domain
        )
        analysis_results["domain_drift_analysis"] = domain_drift_results

        # 4. Behavioral drift detection
        behavioral_drift_results = await self._detect_behavioral_drift_comprehensive(
            signals, annotations
        )
        analysis_results["behavioral_drift_analysis"] = behavioral_drift_results

        # 5. Temporal drift detection
        temporal_drift_results = await self._detect_temporal_drift_comprehensive(
            signals, time_series_data
        )
        analysis_results["temporal_drift_analysis"] = temporal_drift_results

        # Aggregate all drift findings
        all_drift_points = []
        for result in analysis_results.values():
            all_drift_points.extend(result.get("drift_points", []))

        # Calculate overall drift metrics
        drift_scores = {
            "concept_drift": concept_drift_results.get("drift_severity", 0.0),
            "performance_drift": performance_drift_results.get("drift_severity", 0.0),
            "domain_drift": domain_drift_results.get("drift_severity", 0.0),
            "behavioral_drift": behavioral_drift_results.get("drift_severity", 0.0),
            "temporal_drift": temporal_drift_results.get("drift_severity", 0.0)
        }

        # Calculate stability score (inverse of drift)
        overall_drift_severity = max(drift_scores.values()) if drift_scores.values() else 0.0
        stability_score = 1.0 - overall_drift_severity

        # Generate actionable recommendations
        recommendations = self._generate_drift_recommendations(analysis_results, domain)

        # Generate alerts
        alerts = self._generate_drift_alerts(analysis_results, all_drift_points)

        return {
            "output": {
                "overall_stability_score": stability_score,
                "drift_scores": drift_scores,
                "comprehensive_analysis": analysis_results,
                "key_findings": self._extract_key_drift_findings(analysis_results),
                "recommendations": recommendations,
                "alerts": alerts,
                "drift_summary": self._generate_drift_summary(analysis_results, all_drift_points)
            },
            "confidence": 0.93,
            "metadata": {
                "analysis_type": "comprehensive_drift",
                "domain": domain,
                "signals_analyzed": len(signals),
                "drift_points_detected": len(all_drift_points),
                "analysis_depth": "sophisticated"
            }
        }

    async def _detect_concept_drift_comprehensive(
        self,
        signals: List[Dict],
        annotations: List[Dict]
    ) -> Dict[str, Any]:
        """Comprehensive concept drift detection"""

        # Group signals by annotation type/domain for concept tracking
        concept_metrics = defaultdict(list)

        for signal in signals:
            annotation_data = signal.get("annotation_data", {})
            concept_key = annotation_data.get("annotation_type", "standard")

            # Extract concept-related metrics
            quality_score = annotation_data.get("quality_score", 0.8)
            consistency_score = annotation_data.get("consistency_score", 0.8)
            rule_adherence = annotation_data.get("rule_adherence_score", 0.8)

            concept_metrics[concept_key].append({
                "timestamp": signal.get("timestamp", datetime.now().isoformat()),
                "quality": quality_score,
                "consistency": consistency_score,
                "rule_adherence": rule_adherence,
                "signal_id": signal.get("signal_id", "unknown")
            })

        # Detect drift in each concept domain
        drift_points = []
        concept_analysis = {}

        for concept_type, metrics in concept_metrics.items():
            if len(metrics) >= self.config["min_baseline_points"]:
                # Sort by timestamp
                sorted_metrics = sorted(
                    metrics,
                    key=lambda x: x["timestamp"] if isinstance(x["timestamp"], datetime)
                    else datetime.fromisoformat(x["timestamp"].replace('Z', '+00:00'))
                )

                # Analyze drift for each dimension
                for dimension in ["quality", "consistency", "rule_adherence"]:
                    values = [m[dimension] for m in sorted_metrics]
                    timestamps = [
                        m["timestamp"] if isinstance(m["timestamp"], datetime)
                        else datetime.fromisoformat(m["timestamp"].replace('Z', '+00:00'))
                        for m in sorted_metrics
                    ]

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
        drift_severity = statistics.mean(all_severities) if all_severities else 0.0

        return {
            "status": "completed",
            "drift_severity": round(drift_severity, 4),
            "drift_points": drift_points,
            "concept_analysis": concept_analysis,
            "total_concepts_analyzed": len(concept_metrics)
        }

    async def _detect_performance_drift_comprehensive(
        self,
        signals: List[Dict],
        time_series_data: List[Dict]
    ) -> Dict[str, Any]:
        """Comprehensive performance drift detection"""

        # Extract performance metrics over time
        performance_timeline = []

        for signal in signals:
            performance_data = signal.get("performance_data", {})

            if "accuracy_score" in performance_data or "quality_score" in performance_data:
                timestamp_str = signal.get("timestamp", datetime.now().isoformat())
                try:
                    timestamp = timestamp_str if isinstance(timestamp_str, datetime) else datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
                except:
                    timestamp = datetime.now()

                performance_point = {
                    "timestamp": timestamp,
                    "accuracy": performance_data.get("accuracy_score", performance_data.get("quality_score", 0.8)),
                    "speed": 1.0 / max(1, performance_data.get("completion_time_minutes", 30)) * 30,
                    "efficiency": performance_data.get("efficiency_score", 0.8),
                    "annotator": signal.get("source_id", "unknown")
                }
                performance_timeline.append(performance_point)

        if len(performance_timeline) < self.config["min_baseline_points"]:
            return {"status": "insufficient_data", "drift_severity": 0.0, "drift_points": []}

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
        drift_severity = statistics.mean(all_severities) if all_severities else 0.0

        return {
            "status": "completed",
            "drift_severity": round(drift_severity, 4),
            "drift_points": drift_points,
            "annotator_drift_analysis": dict(annotator_drift),
            "performance_trend": self._calculate_performance_trend(sorted_timeline)
        }

    async def _detect_domain_drift_comprehensive(
        self,
        signals: List[Dict],
        domain: str
    ) -> Dict[str, Any]:
        """Comprehensive domain drift detection"""

        # Group signals by project/domain for domain tracking
        domain_metrics = defaultdict(list)

        for signal in signals:
            project_id = signal.get("project_id", "default")
            domain_data = signal.get("domain_data", {})

            timestamp_str = signal.get("timestamp", datetime.now().isoformat())
            try:
                timestamp = timestamp_str if isinstance(timestamp_str, datetime) else datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
            except:
                timestamp = datetime.now()

            domain_point = {
                "timestamp": timestamp,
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

                    # Detect gradual shifts using trend analysis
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
                category_drift = self._detect_categorical_drift(
                    categories, [m["timestamp"] for m in sorted_metrics]
                )

                domain_analysis[project_id] = {
                    "dimension_drift_count": len(shift_points),
                    "category_drift": category_drift,
                    "domain_stability": 1.0 - statistics.mean([s["severity"] for s in shift_points]) if shift_points else 1.0
                }

        # Calculate overall domain drift severity
        all_severities = [dp.severity for dp in drift_points]
        drift_severity = statistics.mean(all_severities) if all_severities else 0.0

        return {
            "status": "completed",
            "drift_severity": round(drift_severity, 4),
            "drift_points": drift_points,
            "domain_analysis": domain_analysis,
            "projects_analyzed": len(domain_metrics)
        }

    async def _detect_behavioral_drift_comprehensive(
        self,
        signals: List[Dict],
        annotations: List[Dict]
    ) -> Dict[str, Any]:
        """Comprehensive behavioral drift detection"""

        # Extract behavioral patterns over time
        behavioral_timeline = defaultdict(list)

        for signal in signals:
            behavior_data = signal.get("behavior_data", {})
            session_data = signal.get("session_data", {})

            if behavior_data or session_data:
                timestamp_str = signal.get("timestamp", datetime.now().isoformat())
                try:
                    timestamp = timestamp_str if isinstance(timestamp_str, datetime) else datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
                except:
                    timestamp = datetime.now()

                behavioral_point = {
                    "timestamp": timestamp,
                    "work_intensity": behavior_data.get("work_intensity", session_data.get("annotations_per_hour", 10)) / 10.0,
                    "focus_score": behavior_data.get("focus_score", 0.8),
                    "break_pattern": behavior_data.get("break_frequency", 0.2),
                    "interaction_level": behavior_data.get("interaction_frequency", 0.1)
                }

                source_id = signal.get("source_id", "unknown")
                behavioral_timeline[source_id].append(behavioral_point)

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
                    "behavioral_stability": round(behavioral_stability, 4),
                    "drift_count": len(ewma_changes),
                    "most_volatile_dimension": self._identify_most_volatile_dimension(sorted_timeline)
                }

        # Calculate overall behavioral drift severity
        all_severities = [dp.severity for dp in drift_points]
        drift_severity = statistics.mean(all_severities) if all_severities else 0.0

        return {
            "status": "completed",
            "drift_severity": round(drift_severity, 4),
            "drift_points": drift_points,
            "annotator_analysis": annotator_behavioral_analysis,
            "behavioral_stability_trend": self._calculate_behavioral_stability_trend(behavioral_timeline)
        }

    async def _detect_temporal_drift_comprehensive(
        self,
        signals: List[Dict],
        time_series_data: List[Dict]
    ) -> Dict[str, Any]:
        """Comprehensive temporal drift detection"""

        # Group signals by time periods for temporal analysis
        temporal_groups = defaultdict(list)

        for signal in signals:
            timestamp_str = signal.get("timestamp", datetime.now().isoformat())
            try:
                timestamp = timestamp_str if isinstance(timestamp_str, datetime) else datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
            except:
                timestamp = datetime.now()

            # Group by hour of day, day of week, etc.
            hour_group = f"hour_{timestamp.hour}"
            day_group = f"day_{timestamp.weekday()}"
            week_group = f"week_{timestamp.isocalendar()[1]}"

            quality_score = signal.get("quality_score", 0.8)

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
        drift_severity = statistics.mean(all_severities) if all_severities else 0.0

        return {
            "status": "completed",
            "drift_severity": round(drift_severity, 4),
            "drift_points": drift_points,
            "temporal_analysis": temporal_analysis
        }

    # Helper methods (implementations preserved from original)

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
                    # Calculate confidence using statistical test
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

        # Calculate distribution difference
        all_categories = set(before_props.keys()) | set(after_props.keys())
        drift_score = 0

        for category in all_categories:
            before_prop = before_props.get(category, 0.001)
            after_prop = after_props.get(category, 0.001)
            drift_score += abs(before_prop - after_prop)

        return {
            "drift_detected": drift_score > 0.3,
            "drift_score": round(drift_score, 4),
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

    def _get_most_affected_dimension_for_concept(self, change_points: List[Dict]) -> str:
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

    def _calculate_performance_trend(self, timeline: List[Dict]) -> str:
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

    def _identify_most_volatile_dimension(self, timeline: List[Dict]) -> str:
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

    def _calculate_behavioral_stability_trend(self, behavioral_timeline: Dict) -> str:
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

    def _generate_drift_recommendations(
        self,
        analysis_results: Dict[str, Any],
        domain: str
    ) -> List[str]:
        """Generate drift-specific recommendations"""

        recommendations = []

        # Concept drift recommendations
        concept_analysis = analysis_results.get("concept_drift_analysis", {})
        if concept_analysis.get("drift_severity", 0) > 0.3:
            recommendations.append("Review and update annotation guidelines to address concept drift")

        # Performance drift recommendations
        performance_analysis = analysis_results.get("performance_drift_analysis", {})
        if performance_analysis.get("drift_severity", 0) > 0.4:
            trend = performance_analysis.get("performance_trend", "stable")
            if trend == "declining":
                recommendations.append("Implement performance improvement interventions for declining quality trends")

        # Domain drift recommendations
        domain_analysis = analysis_results.get("domain_drift_analysis", {})
        if domain_analysis.get("drift_severity", 0) > 0.3:
            recommendations.append("Adapt annotation workflows to handle domain shifts in data characteristics")

        # Behavioral drift recommendations
        behavioral_analysis = analysis_results.get("behavioral_drift_analysis", {})
        if behavioral_analysis.get("drift_severity", 0) > 0.4:
            stability_trend = behavioral_analysis.get("behavioral_stability_trend", "stable")
            if stability_trend == "destabilizing":
                recommendations.append("Address behavioral instability through targeted annotator support")

        # Temporal drift recommendations
        temporal_analysis = analysis_results.get("temporal_drift_analysis", {})
        if temporal_analysis.get("drift_severity", 0) > 0.3:
            recommendations.append("Implement time-aware quality monitoring to address temporal variations")

        return recommendations

    def _generate_drift_alerts(
        self,
        analysis_results: Dict[str, Any],
        all_drift_points: List[DriftPoint]
    ) -> List[Dict[str, Any]]:
        """Generate alerts for critical drift conditions"""

        alerts = []

        # Critical drift alerts
        for analysis_type, analysis in analysis_results.items():
            drift_severity = analysis.get("drift_severity", 0)
            if drift_severity > 0.7:
                alerts.append({
                    "type": "critical_drift_detected",
                    "severity": "critical",
                    "drift_type": analysis_type,
                    "severity_score": drift_severity,
                    "message": f"Critical {analysis_type} detected with severity {drift_severity:.2f}",
                    "action_required": "immediate_review"
                })

        # High-confidence drift alerts
        high_confidence_drifts = [dp for dp in all_drift_points if dp.confidence > 0.8 and dp.severity > 0.6]

        if len(high_confidence_drifts) > 3:
            alerts.append({
                "type": "multiple_high_confidence_drifts",
                "severity": "warning",
                "drift_count": len(high_confidence_drifts),
                "message": f"{len(high_confidence_drifts)} high-confidence drift points detected",
                "action_required": "pattern_investigation"
            })

        return alerts

    def _extract_key_drift_findings(self, analysis_results: Dict[str, Any]) -> List[str]:
        """Extract key drift findings"""

        findings = []

        # Check for critical drift types
        for analysis_type, analysis in analysis_results.items():
            drift_severity = analysis.get("drift_severity", 0)
            if drift_severity > 0.6:
                findings.append(f"Significant {analysis_type} detected with severity {drift_severity:.2f}")

        # Check for trending patterns
        performance_analysis = analysis_results.get("performance_drift_analysis", {})
        if performance_analysis.get("performance_trend") == "declining":
            findings.append("Performance shows declining trend requiring intervention")

        return findings

    def _generate_drift_summary(
        self,
        analysis_results: Dict[str, Any],
        all_drift_points: List[DriftPoint]
    ) -> Dict[str, Any]:
        """Generate drift summary"""

        # Find most severe drift type
        drift_severities = {}
        for analysis_type, analysis in analysis_results.items():
            drift_severities[analysis_type] = analysis.get("drift_severity", 0)

        most_severe_drift = max(drift_severities.items(), key=lambda x: x[1]) if drift_severities else ("none", 0)

        return {
            "overall_status": "stable" if most_severe_drift[1] < 0.3 else "drifting",
            "most_severe_drift_type": most_severe_drift[0],
            "highest_severity": most_severe_drift[1],
            "total_drift_points": len(all_drift_points),
            "high_severity_points": len([dp for dp in all_drift_points if dp.severity > 0.7]),
            "drift_distribution": {
                drift_type: len([dp for dp in all_drift_points if dp.drift_type == drift_type])
                for drift_type in ["concept_drift", "performance_drift", "domain_drift", "behavioral_drift", "temporal_drift"]
            }
        }