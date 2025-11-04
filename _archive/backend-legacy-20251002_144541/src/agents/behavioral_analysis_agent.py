"""
Behavioral Analysis Agent
========================

Specialized quality agent that analyzes behavioral patterns in annotation activities.
Detects anomalous behaviors, learning patterns, and engagement indicators.
"""

import asyncio
from typing import Dict, Any, List, Tuple, Optional, Set
from collections import defaultdict, Counter
from datetime import datetime, timedelta
import statistics
import numpy as np

from .base_quality_agent import BaseQualityAgent, QualityInsight
from ..models.quality_signal import QualitySignal, SignalType, SourceType


class BehavioralAnalysisAgentForAnnotationPatterns(BaseQualityAgent):
    """
    Agent that analyzes behavioral patterns across multiple dimensions:
    - Work pattern analysis (timing, breaks, consistency)
    - Learning curve identification
    - Engagement and attention patterns
    - Anomaly detection in behavior
    - Collaboration and interaction patterns
    """

    def __init__(self):
        super().__init__("behavioral_analysis_agent")

        # Behavioral analysis configuration
        self.config.update({
            "anomaly_threshold": 2.0,  # Standard deviations
            "learning_curve_min_points": 5,
            "engagement_window_minutes": 30,
            "break_detection_threshold": 15,  # Minutes
            "pattern_significance_threshold": 0.7,
            "domain_specific": {
                "medical": {
                    "fatigue_sensitivity": 0.9,
                    "accuracy_priority": True
                },
                "legal": {
                    "concentration_importance": 0.8,
                    "research_pattern_weight": 0.7
                },
                "financial": {
                    "precision_behavior_weight": 0.85,
                    "error_pattern_sensitivity": 0.9
                }
            }
        })

        # Behavioral tracking state
        self.annotator_profiles: Dict[str, Dict[str, Any]] = defaultdict(dict)
        self.behavior_patterns: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
        self.anomaly_history: Dict[str, List[Dict[str, Any]]] = defaultdict(list)

    def get_agent_type(self) -> str:
        return "behavioral_analysis"

    def get_supported_signal_types(self) -> List[str]:
        return [
            SignalType.BEHAVIORAL.value,
            SignalType.ACCURACY.value,      # For performance correlation
            SignalType.EFFICIENCY.value,    # For productivity patterns
            SignalType.CONSISTENCY.value    # For behavior consistency
        ]

    async def analyze(self, signals: List[QualitySignal]) -> QualityInsight:
        """
        Analyze behavioral patterns and anomalies.

        Args:
            signals: List of quality signals to analyze

        Returns:
            QualityInsight with behavioral analysis results
        """
        insight = self._create_insight_template(signals)

        try:
            # Filter signals for behavioral analysis
            relevant_signals = self.filter_signals(signals)

            if len(relevant_signals) < 5:
                insight.quality_score = 0.5
                insight.confidence_score = 0.3
                insight.findings["insufficient_data"] = True
                insight.recommendations.append(
                    "Insufficient data for meaningful behavioral analysis"
                )
                return insight

            # Perform comprehensive behavioral analysis
            work_pattern_results = await self._analyze_work_patterns(relevant_signals)
            learning_curve_results = await self._analyze_learning_curves(relevant_signals)
            engagement_results = await self._analyze_engagement_patterns(relevant_signals)
            anomaly_results = await self._analyze_behavioral_anomalies(relevant_signals)
            interaction_results = await self._analyze_interaction_patterns(relevant_signals)

            # Calculate overall behavioral health score
            behavioral_scores = {
                "work_pattern_health": work_pattern_results.get("health_score", 0.5),
                "learning_progression": learning_curve_results.get("progression_score", 0.5),
                "engagement_level": engagement_results.get("engagement_score", 0.5),
                "behavioral_stability": 1.0 - anomaly_results.get("anomaly_severity", 0.5),
                "interaction_quality": interaction_results.get("interaction_score", 0.5)
            }

            # Weighted average based on data quality
            weights = self._calculate_behavioral_weights(relevant_signals)
            overall_behavioral_score = sum(
                score * weights.get(dimension, 0.2)
                for dimension, score in behavioral_scores.items()
            )

            insight.quality_score = overall_behavioral_score
            insight.confidence_score = self._calculate_confidence(relevant_signals, behavioral_scores)

            # Detailed findings
            insight.findings.update({
                "behavioral_scores": behavioral_scores,
                "work_pattern_analysis": work_pattern_results,
                "learning_curve_analysis": learning_curve_results,
                "engagement_analysis": engagement_results,
                "anomaly_analysis": anomaly_results,
                "interaction_analysis": interaction_results,
                "behavioral_weights": weights
            })

            # Behavioral metrics
            insight.metrics.update({
                "overall_behavioral_score": overall_behavioral_score,
                "annotators_analyzed": len(set(s.source_id for s in relevant_signals)),
                "behavioral_anomalies_detected": len(anomaly_results.get("anomalies", [])),
                "engagement_trend": engagement_results.get("engagement_trend", "stable"),
                "learning_rate": learning_curve_results.get("average_learning_rate", 0),
                "work_pattern_consistency": work_pattern_results.get("consistency_score", 0.5)
            })

            # Generate behavioral recommendations
            insight.recommendations.extend(
                self._generate_behavioral_recommendations(behavioral_scores, insight.findings)
            )

            # Generate alerts for concerning behaviors
            insight.alerts.extend(
                self._generate_behavioral_alerts(behavioral_scores, insight.findings)
            )

        except Exception as e:
            insight.quality_score = 0.0
            insight.confidence_score = 0.1
            insight.findings["analysis_error"] = str(e)
            insight.alerts.append({
                "type": "analysis_error",
                "severity": "high",
                "message": f"Behavioral analysis failed: {str(e)}"
            })

        self._update_metrics(insight)
        return insight

    async def _analyze_work_patterns(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze work timing and pattern behaviors"""

        # Group signals by annotator for pattern analysis
        annotator_sessions = defaultdict(list)
        daily_patterns = defaultdict(list)

        for signal in signals:
            session_data = signal.raw_data.get("session_data", {})
            if "session_start" in session_data:
                try:
                    session_start = datetime.fromisoformat(session_data["session_start"].replace('Z', '+00:00'))
                    session_end_str = session_data.get("session_end")

                    if session_end_str:
                        session_end = datetime.fromisoformat(session_end_str.replace('Z', '+00:00'))
                        session_duration = (session_end - session_start).total_seconds() / 3600.0
                    else:
                        session_duration = session_data.get("duration_hours", 1.0)

                    session_info = {
                        "start_time": session_start,
                        "duration": session_duration,
                        "start_hour": session_start.hour,
                        "day_of_week": session_start.weekday(),
                        "annotations_completed": session_data.get("annotations_completed", 1),
                        "break_count": session_data.get("break_count", 0),
                        "productivity_score": session_data.get("productivity_score", 0.8)
                    }

                    annotator_sessions[signal.source_id].append(session_info)
                    daily_patterns[signal.source_id].append({
                        "date": session_start.date(),
                        "start_hour": session_start.hour,
                        "duration": session_duration
                    })

                except:
                    continue

        # Analyze patterns for each annotator
        annotator_work_patterns = {}
        consistency_scores = []

        for annotator_id, sessions in annotator_sessions.items():
            if len(sessions) >= 3:
                # Analyze timing consistency
                start_hours = [s["start_hour"] for s in sessions]
                durations = [s["duration"] for s in sessions]

                start_time_consistency = 1.0 - (statistics.variance(start_hours) / 12.0) if statistics.variance(start_hours) < 144 else 0
                duration_consistency = 1.0 - (statistics.variance(durations) / statistics.mean(durations)) if statistics.mean(durations) > 0 else 0

                # Analyze productivity patterns
                productivity_scores = [s["productivity_score"] for s in sessions]
                avg_productivity = statistics.mean(productivity_scores)

                # Detect break patterns
                break_counts = [s["break_count"] for s in sessions]
                avg_breaks = statistics.mean(break_counts)

                # Calculate preferred work hours
                preferred_hours = self._identify_preferred_work_hours(start_hours)

                pattern_analysis = {
                    "start_time_consistency": start_time_consistency,
                    "duration_consistency": duration_consistency,
                    "average_productivity": avg_productivity,
                    "average_breaks_per_session": avg_breaks,
                    "preferred_start_hours": preferred_hours,
                    "total_sessions": len(sessions),
                    "work_pattern_score": (start_time_consistency + duration_consistency + avg_productivity) / 3.0
                }

                annotator_work_patterns[annotator_id] = pattern_analysis
                consistency_scores.append(pattern_analysis["work_pattern_score"])

        # Calculate overall work pattern health
        overall_consistency = statistics.mean(consistency_scores) if consistency_scores else 0.5

        # Identify pattern clusters
        pattern_clusters = self._cluster_work_patterns(annotator_work_patterns)

        return {
            "health_score": overall_consistency,
            "consistency_score": overall_consistency,
            "annotator_patterns": annotator_work_patterns,
            "pattern_clusters": pattern_clusters,
            "overall_metrics": {
                "annotators_with_consistent_patterns": sum(1 for score in consistency_scores if score > 0.7),
                "pattern_diversity": len(pattern_clusters),
                "average_pattern_score": overall_consistency
            }
        }

    async def _analyze_learning_curves(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze learning progression patterns"""

        # Group signals by annotator and sort by timestamp
        annotator_progression = defaultdict(list)

        for signal in signals:
            performance_data = signal.raw_data.get("performance_data", {})
            if "accuracy_score" in performance_data or "quality_score" in performance_data:
                performance_point = {
                    "timestamp": signal.timestamp,
                    "accuracy": performance_data.get("accuracy_score", performance_data.get("quality_score", 0.8)),
                    "speed": performance_data.get("completion_time_minutes", 30),
                    "task_complexity": performance_data.get("task_complexity", 1.0),
                    "attempt_number": performance_data.get("attempt_number", 1)
                }
                annotator_progression[signal.source_id].append(performance_point)

        # Analyze learning curves for each annotator
        annotator_learning = {}
        learning_rates = []

        for annotator_id, progression in annotator_progression.items():
            if len(progression) >= self.config["learning_curve_min_points"]:
                # Sort by timestamp
                sorted_progression = sorted(progression, key=lambda x: x["timestamp"])

                # Calculate learning rate (accuracy improvement over time)
                accuracies = [p["accuracy"] for p in sorted_progression]
                x_values = list(range(len(accuracies)))

                # Linear regression for learning rate
                learning_rate = self._calculate_learning_rate(x_values, accuracies)

                # Analyze speed improvement
                speeds = [p["speed"] for p in sorted_progression]
                speed_improvement = self._calculate_speed_improvement(speeds)

                # Detect learning plateaus
                plateaus = self._detect_learning_plateaus(accuracies)

                # Calculate learning consistency
                learning_consistency = self._calculate_learning_consistency(accuracies)

                learning_analysis = {
                    "learning_rate": learning_rate,
                    "speed_improvement_rate": speed_improvement,
                    "current_accuracy": accuracies[-1],
                    "accuracy_improvement": accuracies[-1] - accuracies[0] if len(accuracies) > 1 else 0,
                    "learning_consistency": learning_consistency,
                    "plateau_periods": plateaus,
                    "data_points": len(sorted_progression)
                }

                annotator_learning[annotator_id] = learning_analysis
                learning_rates.append(learning_rate)

        # Calculate overall learning progression
        avg_learning_rate = statistics.mean(learning_rates) if learning_rates else 0
        progression_score = min(1.0, max(0.0, avg_learning_rate + 0.5))  # Normalize around 0.5

        return {
            "progression_score": progression_score,
            "average_learning_rate": avg_learning_rate,
            "annotator_learning": annotator_learning,
            "learning_statistics": {
                "fast_learners": sum(1 for rate in learning_rates if rate > 0.1),
                "slow_learners": sum(1 for rate in learning_rates if rate < 0),
                "stable_performers": sum(1 for rate in learning_rates if -0.05 <= rate <= 0.05),
                "total_analyzed": len(learning_rates)
            }
        }

    async def _analyze_engagement_patterns(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze engagement and attention patterns"""

        # Track engagement indicators
        engagement_metrics = defaultdict(list)
        attention_patterns = defaultdict(list)

        for signal in signals:
            engagement_data = signal.raw_data.get("engagement_data", {})

            # Engagement indicators
            if "focus_score" in engagement_data:
                engagement_metrics[signal.source_id].append({
                    "timestamp": signal.timestamp,
                    "focus_score": engagement_data["focus_score"],
                    "interaction_frequency": engagement_data.get("interaction_frequency", 0),
                    "task_completion_rate": engagement_data.get("task_completion_rate", 1.0),
                    "break_frequency": engagement_data.get("break_frequency", 0),
                    "revision_count": engagement_data.get("revision_count", 0)
                })

            # Attention pattern indicators
            timing_data = signal.raw_data.get("timing_data", {})
            if "keystroke_patterns" in timing_data or "mouse_patterns" in timing_data:
                attention_patterns[signal.source_id].append({
                    "timestamp": signal.timestamp,
                    "keystroke_velocity": timing_data.get("keystroke_patterns", {}).get("velocity", 0),
                    "mouse_activity": timing_data.get("mouse_patterns", {}).get("activity_level", 0),
                    "pause_frequency": timing_data.get("pause_frequency", 0),
                    "typing_rhythm_consistency": timing_data.get("typing_rhythm_consistency", 0.8)
                })

        # Analyze engagement for each annotator
        annotator_engagement = {}
        engagement_scores = []

        for annotator_id, metrics in engagement_metrics.items():
            if len(metrics) >= 3:
                # Calculate engagement trends
                focus_scores = [m["focus_score"] for m in metrics]
                interaction_frequencies = [m["interaction_frequency"] for m in metrics]
                completion_rates = [m["task_completion_rate"] for m in metrics]

                avg_focus = statistics.mean(focus_scores)
                focus_stability = 1.0 - (statistics.variance(focus_scores) / avg_focus) if avg_focus > 0 else 0
                avg_completion_rate = statistics.mean(completion_rates)

                # Detect engagement patterns
                engagement_trend = self._calculate_engagement_trend(focus_scores)
                fatigue_indicators = self._detect_fatigue_patterns(metrics)

                engagement_analysis = {
                    "average_focus_score": avg_focus,
                    "focus_stability": focus_stability,
                    "engagement_trend": engagement_trend,
                    "average_completion_rate": avg_completion_rate,
                    "fatigue_indicators": fatigue_indicators,
                    "engagement_score": (avg_focus + focus_stability + avg_completion_rate) / 3.0
                }

                annotator_engagement[annotator_id] = engagement_analysis
                engagement_scores.append(engagement_analysis["engagement_score"])

        # Calculate overall engagement
        overall_engagement = statistics.mean(engagement_scores) if engagement_scores else 0.5

        # Analyze attention patterns
        attention_analysis = self._analyze_attention_patterns(attention_patterns)

        return {
            "engagement_score": overall_engagement,
            "engagement_trend": self._calculate_overall_engagement_trend(engagement_scores),
            "annotator_engagement": annotator_engagement,
            "attention_analysis": attention_analysis,
            "engagement_statistics": {
                "highly_engaged": sum(1 for score in engagement_scores if score > 0.8),
                "moderately_engaged": sum(1 for score in engagement_scores if 0.5 <= score <= 0.8),
                "low_engagement": sum(1 for score in engagement_scores if score < 0.5),
                "average_engagement": overall_engagement
            }
        }

    async def _analyze_behavioral_anomalies(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Detect behavioral anomalies and outliers"""

        # Collect behavioral metrics for anomaly detection
        behavioral_features = defaultdict(list)

        for signal in signals:
            behavior_data = signal.raw_data.get("behavior_data", {})

            feature_vector = {
                "timestamp": signal.timestamp,
                "session_duration": behavior_data.get("session_duration", 60),
                "annotations_per_hour": behavior_data.get("annotations_per_hour", 10),
                "accuracy_score": behavior_data.get("accuracy_score", 0.8),
                "revision_frequency": behavior_data.get("revision_frequency", 0.1),
                "break_pattern_score": behavior_data.get("break_pattern_score", 0.5),
                "interaction_style_score": behavior_data.get("interaction_style_score", 0.5)
            }

            behavioral_features[signal.source_id].append(feature_vector)

        # Detect anomalies for each annotator
        annotator_anomalies = {}
        all_anomalies = []

        for annotator_id, features in behavioral_features.items():
            if len(features) >= 5:  # Need sufficient data for anomaly detection
                # Calculate feature statistics
                feature_stats = self._calculate_feature_statistics(features)

                # Detect outliers using z-score method
                anomalies = self._detect_outliers_zscore(features, feature_stats)

                # Detect pattern breaks
                pattern_breaks = self._detect_pattern_breaks(features)

                annotator_anomalies[annotator_id] = {
                    "statistical_anomalies": anomalies,
                    "pattern_breaks": pattern_breaks,
                    "anomaly_count": len(anomalies) + len(pattern_breaks),
                    "anomaly_severity": self._calculate_anomaly_severity(anomalies, pattern_breaks)
                }

                all_anomalies.extend(anomalies)
                all_anomalies.extend(pattern_breaks)

        # Calculate overall anomaly severity
        anomaly_severity = statistics.mean([
            data["anomaly_severity"]
            for data in annotator_anomalies.values()
        ]) if annotator_anomalies else 0

        return {
            "anomaly_severity": anomaly_severity,
            "total_anomalies": len(all_anomalies),
            "annotator_anomalies": annotator_anomalies,
            "anomaly_types": self._categorize_anomalies(all_anomalies),
            "severity_distribution": self._calculate_severity_distribution(all_anomalies)
        }

    async def _analyze_interaction_patterns(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze collaboration and interaction patterns"""

        # Track interaction events
        interaction_events = []
        collaboration_networks = defaultdict(list)

        for signal in signals:
            interaction_data = signal.raw_data.get("interaction_data", {})

            if "interactions" in interaction_data:
                for interaction in interaction_data["interactions"]:
                    event = {
                        "timestamp": signal.timestamp,
                        "source": signal.source_id,
                        "target": interaction.get("target_annotator"),
                        "interaction_type": interaction.get("type", "unknown"),
                        "context": interaction.get("context", ""),
                        "duration": interaction.get("duration_minutes", 0),
                        "outcome": interaction.get("outcome", "neutral")
                    }
                    interaction_events.append(event)

                    if event["target"]:
                        collaboration_networks[signal.source_id].append(event["target"])

        # Analyze interaction patterns
        interaction_statistics = self._calculate_interaction_statistics(interaction_events)
        collaboration_analysis = self._analyze_collaboration_networks(collaboration_networks)
        communication_patterns = self._analyze_communication_patterns(interaction_events)

        # Calculate interaction quality score
        interaction_score = self._calculate_interaction_quality_score(
            interaction_statistics, collaboration_analysis, communication_patterns
        )

        return {
            "interaction_score": interaction_score,
            "interaction_statistics": interaction_statistics,
            "collaboration_analysis": collaboration_analysis,
            "communication_patterns": communication_patterns,
            "total_interactions": len(interaction_events)
        }

    def _identify_preferred_work_hours(self, start_hours: List[int]) -> List[int]:
        """Identify preferred work start hours"""
        if not start_hours:
            return []

        hour_counts = Counter(start_hours)
        # Return hours that appear more than once, sorted by frequency
        return [hour for hour, count in hour_counts.most_common() if count > 1]

    def _cluster_work_patterns(self, annotator_patterns: Dict[str, Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Cluster similar work patterns"""
        if not annotator_patterns:
            return []

        # Simple clustering based on consistency scores
        high_consistency = []
        medium_consistency = []
        low_consistency = []

        for annotator_id, pattern in annotator_patterns.items():
            score = pattern["work_pattern_score"]
            if score > 0.8:
                high_consistency.append(annotator_id)
            elif score > 0.5:
                medium_consistency.append(annotator_id)
            else:
                low_consistency.append(annotator_id)

        clusters = []
        if high_consistency:
            clusters.append({"type": "high_consistency", "annotators": high_consistency, "count": len(high_consistency)})
        if medium_consistency:
            clusters.append({"type": "medium_consistency", "annotators": medium_consistency, "count": len(medium_consistency)})
        if low_consistency:
            clusters.append({"type": "low_consistency", "annotators": low_consistency, "count": len(low_consistency)})

        return clusters

    def _calculate_learning_rate(self, x_values: List[int], accuracies: List[float]) -> float:
        """Calculate learning rate using linear regression"""
        if len(x_values) < 2 or len(accuracies) < 2:
            return 0.0

        try:
            correlation = np.corrcoef(x_values, accuracies)[0, 1]
            if np.isnan(correlation):
                return 0.0
            return correlation * 0.1  # Scale to reasonable learning rate
        except:
            return 0.0

    def _calculate_speed_improvement(self, speeds: List[float]) -> float:
        """Calculate speed improvement rate (negative means faster)"""
        if len(speeds) < 2:
            return 0.0

        # Speed improvement means lower completion time
        first_half = speeds[:len(speeds)//2]
        second_half = speeds[len(speeds)//2:]

        if first_half and second_half:
            improvement = statistics.mean(first_half) - statistics.mean(second_half)
            return improvement / statistics.mean(first_half) if statistics.mean(first_half) > 0 else 0
        return 0.0

    def _detect_learning_plateaus(self, accuracies: List[float]) -> List[Dict[str, Any]]:
        """Detect periods where learning stagnated"""
        plateaus = []
        if len(accuracies) < 5:
            return plateaus

        window_size = 3
        for i in range(len(accuracies) - window_size + 1):
            window = accuracies[i:i + window_size]
            variance = statistics.variance(window)

            if variance < 0.01:  # Very low variance indicates plateau
                plateaus.append({
                    "start_index": i,
                    "duration": window_size,
                    "accuracy_level": statistics.mean(window)
                })

        return plateaus

    def _calculate_learning_consistency(self, accuracies: List[float]) -> float:
        """Calculate how consistent the learning progress is"""
        if len(accuracies) < 3:
            return 0.5

        # Calculate differences between consecutive accuracies
        differences = [accuracies[i+1] - accuracies[i] for i in range(len(accuracies)-1)]

        # Consistent learning shows low variance in differences
        if not differences:
            return 0.5

        mean_diff = statistics.mean(differences)
        if mean_diff == 0:
            return 0.5

        variance_diff = statistics.variance(differences)
        consistency = 1.0 / (1.0 + variance_diff / abs(mean_diff))

        return min(1.0, max(0.0, consistency))

    def _calculate_engagement_trend(self, focus_scores: List[float]) -> str:
        """Calculate engagement trend direction"""
        if len(focus_scores) < 3:
            return "insufficient_data"

        x = list(range(len(focus_scores)))
        try:
            correlation = np.corrcoef(x, focus_scores)[0, 1]
            if np.isnan(correlation):
                return "stable"

            if correlation > 0.3:
                return "increasing"
            elif correlation < -0.3:
                return "decreasing"
            else:
                return "stable"
        except:
            return "stable"

    def _detect_fatigue_patterns(self, metrics: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Detect patterns indicating fatigue"""
        if len(metrics) < 4:
            return {"fatigue_detected": False}

        # Look for declining patterns in the latter half of data
        mid_point = len(metrics) // 2
        first_half = metrics[:mid_point]
        second_half = metrics[mid_point:]

        # Compare focus scores
        first_half_focus = statistics.mean([m["focus_score"] for m in first_half])
        second_half_focus = statistics.mean([m["focus_score"] for m in second_half])

        focus_decline = first_half_focus - second_half_focus

        # Compare completion rates
        first_half_completion = statistics.mean([m["task_completion_rate"] for m in first_half])
        second_half_completion = statistics.mean([m["task_completion_rate"] for m in second_half])

        completion_decline = first_half_completion - second_half_completion

        fatigue_score = (focus_decline + completion_decline) / 2.0

        return {
            "fatigue_detected": fatigue_score > 0.1,
            "fatigue_score": fatigue_score,
            "focus_decline": focus_decline,
            "completion_decline": completion_decline
        }

    def _analyze_attention_patterns(self, attention_patterns: Dict[str, List[Dict[str, Any]]]) -> Dict[str, Any]:
        """Analyze attention and focus patterns"""
        if not attention_patterns:
            return {"attention_score": 0.5}

        attention_scores = []
        for annotator_id, patterns in attention_patterns.items():
            if patterns:
                keystroke_velocities = [p["keystroke_velocity"] for p in patterns]
                rhythm_consistencies = [p["typing_rhythm_consistency"] for p in patterns]

                if keystroke_velocities and rhythm_consistencies:
                    avg_velocity = statistics.mean(keystroke_velocities)
                    avg_rhythm = statistics.mean(rhythm_consistencies)
                    attention_score = (avg_velocity + avg_rhythm) / 2.0
                    attention_scores.append(attention_score)

        overall_attention = statistics.mean(attention_scores) if attention_scores else 0.5

        return {
            "attention_score": overall_attention,
            "annotators_analyzed": len(attention_scores),
            "attention_variance": statistics.variance(attention_scores) if len(attention_scores) > 1 else 0
        }

    def _calculate_feature_statistics(self, features: List[Dict[str, Any]]) -> Dict[str, Dict[str, float]]:
        """Calculate statistics for each behavioral feature"""
        stats = {}
        numeric_features = ["session_duration", "annotations_per_hour", "accuracy_score",
                          "revision_frequency", "break_pattern_score", "interaction_style_score"]

        for feature_name in numeric_features:
            values = [f[feature_name] for f in features if feature_name in f]
            if values:
                stats[feature_name] = {
                    "mean": statistics.mean(values),
                    "std": statistics.stdev(values) if len(values) > 1 else 0,
                    "min": min(values),
                    "max": max(values)
                }

        return stats

    def _detect_outliers_zscore(self, features: List[Dict[str, Any]], feature_stats: Dict[str, Dict[str, float]]) -> List[Dict[str, Any]]:
        """Detect outliers using z-score method"""
        anomalies = []
        threshold = self.config["anomaly_threshold"]

        for i, feature_vector in enumerate(features):
            for feature_name, stats in feature_stats.items():
                if feature_name in feature_vector and stats["std"] > 0:
                    value = feature_vector[feature_name]
                    z_score = abs(value - stats["mean"]) / stats["std"]

                    if z_score > threshold:
                        anomalies.append({
                            "type": "statistical_outlier",
                            "timestamp": feature_vector["timestamp"],
                            "feature": feature_name,
                            "value": value,
                            "z_score": z_score,
                            "severity": min(1.0, z_score / (threshold * 2))
                        })

        return anomalies

    def _detect_pattern_breaks(self, features: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Detect breaks in behavioral patterns"""
        pattern_breaks = []
        if len(features) < 5:
            return pattern_breaks

        # Analyze session duration patterns
        durations = [f["session_duration"] for f in features]
        accuracy_scores = [f["accuracy_score"] for f in features]

        # Look for sudden changes in pattern
        for i in range(2, len(features) - 2):
            # Compare current window with previous window
            prev_window = durations[i-2:i]
            curr_window = durations[i:i+2]

            if prev_window and curr_window:
                prev_mean = statistics.mean(prev_window)
                curr_mean = statistics.mean(curr_window)

                if prev_mean > 0 and abs(curr_mean - prev_mean) / prev_mean > 0.5:
                    pattern_breaks.append({
                        "type": "pattern_break",
                        "timestamp": features[i]["timestamp"],
                        "feature": "session_duration",
                        "previous_average": prev_mean,
                        "current_average": curr_mean,
                        "change_magnitude": abs(curr_mean - prev_mean) / prev_mean
                    })

        return pattern_breaks

    def _calculate_anomaly_severity(self, anomalies: List[Dict[str, Any]], pattern_breaks: List[Dict[str, Any]]) -> float:
        """Calculate overall anomaly severity"""
        if not anomalies and not pattern_breaks:
            return 0.0

        total_severity = 0.0
        count = 0

        for anomaly in anomalies:
            total_severity += anomaly.get("severity", 0.5)
            count += 1

        for break_event in pattern_breaks:
            severity = min(1.0, break_event.get("change_magnitude", 0.5))
            total_severity += severity
            count += 1

        return total_severity / count if count > 0 else 0.0

    def _categorize_anomalies(self, anomalies: List[Dict[str, Any]]) -> Dict[str, int]:
        """Categorize anomalies by type"""
        categories = defaultdict(int)
        for anomaly in anomalies:
            categories[anomaly["type"]] += 1
        return dict(categories)

    def _calculate_severity_distribution(self, anomalies: List[Dict[str, Any]]) -> Dict[str, int]:
        """Calculate distribution of anomaly severities"""
        if not anomalies:
            return {}

        severities = [a.get("severity", 0.5) for a in anomalies]

        return {
            "low": sum(1 for s in severities if s < 0.3),
            "medium": sum(1 for s in severities if 0.3 <= s < 0.7),
            "high": sum(1 for s in severities if s >= 0.7)
        }

    def _calculate_interaction_statistics(self, interaction_events: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Calculate interaction statistics"""
        if not interaction_events:
            return {"total_interactions": 0}

        interaction_types = Counter([event["interaction_type"] for event in interaction_events])
        outcomes = Counter([event["outcome"] for event in interaction_events])

        return {
            "total_interactions": len(interaction_events),
            "interaction_types": dict(interaction_types),
            "outcomes": dict(outcomes),
            "average_duration": statistics.mean([event["duration"] for event in interaction_events if event["duration"] > 0])
        }

    def _analyze_collaboration_networks(self, collaboration_networks: Dict[str, List[str]]) -> Dict[str, Any]:
        """Analyze collaboration network patterns"""
        if not collaboration_networks:
            return {"network_density": 0}

        # Calculate network metrics
        total_connections = sum(len(connections) for connections in collaboration_networks.values())
        unique_collaborators = len(set(
            collaborator for connections in collaboration_networks.values()
            for collaborator in connections
        ))

        network_density = total_connections / (len(collaboration_networks) * unique_collaborators) if unique_collaborators > 0 else 0

        return {
            "network_density": network_density,
            "total_collaborators": unique_collaborators,
            "total_connections": total_connections,
            "active_collaborators": len(collaboration_networks)
        }

    def _analyze_communication_patterns(self, interaction_events: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyze communication pattern quality"""
        if not interaction_events:
            return {"communication_score": 0.5}

        # Analyze positive vs negative outcomes
        positive_outcomes = sum(1 for event in interaction_events if event["outcome"] in ["positive", "helpful"])
        total_outcomes = len([event for event in interaction_events if event["outcome"] != "neutral"])

        positive_ratio = positive_outcomes / total_outcomes if total_outcomes > 0 else 0.5

        return {
            "communication_score": positive_ratio,
            "positive_interactions": positive_outcomes,
            "total_meaningful_interactions": total_outcomes
        }

    def _calculate_interaction_quality_score(self, interaction_stats: Dict[str, Any],
                                           collaboration_analysis: Dict[str, Any],
                                           communication_patterns: Dict[str, Any]) -> float:
        """Calculate overall interaction quality score"""

        # Weight different aspects of interaction quality
        interaction_frequency_score = min(1.0, interaction_stats.get("total_interactions", 0) / 10.0)
        network_density_score = collaboration_analysis.get("network_density", 0)
        communication_score = communication_patterns.get("communication_score", 0.5)

        return (interaction_frequency_score + network_density_score + communication_score) / 3.0

    def _calculate_overall_engagement_trend(self, engagement_scores: List[float]) -> str:
        """Calculate overall engagement trend"""
        if len(engagement_scores) < 3:
            return "insufficient_data"

        x = list(range(len(engagement_scores)))
        try:
            correlation = np.corrcoef(x, engagement_scores)[0, 1]
            if np.isnan(correlation):
                return "stable"

            if correlation > 0.2:
                return "improving"
            elif correlation < -0.2:
                return "declining"
            else:
                return "stable"
        except:
            return "stable"

    def _calculate_behavioral_weights(self, signals: List[QualitySignal]) -> Dict[str, float]:
        """Calculate weights for behavioral dimensions based on data availability"""

        # Count availability of different behavioral data types
        work_pattern_signals = sum(1 for s in signals if "session_data" in s.raw_data)
        learning_signals = sum(1 for s in signals if "performance_data" in s.raw_data)
        engagement_signals = sum(1 for s in signals if "engagement_data" in s.raw_data)
        behavior_signals = sum(1 for s in signals if "behavior_data" in s.raw_data)
        interaction_signals = sum(1 for s in signals if "interaction_data" in s.raw_data)

        total_signals = len(signals)

        weights = {}
        weights["work_pattern_health"] = min(1.0, work_pattern_signals / max(1, total_signals)) * 0.25
        weights["learning_progression"] = min(1.0, learning_signals / max(1, total_signals)) * 0.25
        weights["engagement_level"] = min(1.0, engagement_signals / max(1, total_signals)) * 0.25
        weights["behavioral_stability"] = min(1.0, behavior_signals / max(1, total_signals)) * 0.15
        weights["interaction_quality"] = min(1.0, interaction_signals / max(1, total_signals)) * 0.1

        # Normalize weights
        total_weight = sum(weights.values())
        if total_weight > 0:
            weights = {k: v / total_weight for k, v in weights.items()}
        else:
            weights = {k: 0.2 for k in weights.keys()}

        return weights

    def _calculate_confidence(self, signals: List[QualitySignal], behavioral_scores: Dict[str, float]) -> float:
        """Calculate confidence score for behavioral analysis"""

        # Base confidence on data volume and diversity
        data_confidence = min(1.0, len(signals) / 20.0)

        # Confidence based on score consistency
        score_variance = statistics.variance(behavioral_scores.values())
        consistency_confidence = max(0.5, 1.0 - score_variance)

        # Confidence based on annotator diversity
        annotator_count = len(set(signal.source_id for signal in signals))
        diversity_confidence = min(1.0, annotator_count / 5.0)

        return (data_confidence + consistency_confidence + diversity_confidence) / 3.0

    def _generate_behavioral_recommendations(self, behavioral_scores: Dict[str, float], findings: Dict[str, Any]) -> List[str]:
        """Generate recommendations based on behavioral analysis"""
        recommendations = []

        # Work pattern recommendations
        if behavioral_scores["work_pattern_health"] < 0.7:
            work_analysis = findings.get("work_pattern_analysis", {})
            inconsistent_annotators = sum(
                1 for pattern in work_analysis.get("annotator_patterns", {}).values()
                if pattern.get("work_pattern_score", 0) < 0.7
            )
            if inconsistent_annotators > 0:
                recommendations.append(
                    f"Provide schedule guidance to {inconsistent_annotators} annotators with inconsistent work patterns"
                )

        # Learning progression recommendations
        if behavioral_scores["learning_progression"] < 0.6:
            learning_analysis = findings.get("learning_curve_analysis", {})
            slow_learners = learning_analysis.get("learning_statistics", {}).get("slow_learners", 0)
            if slow_learners > 0:
                recommendations.append(
                    f"Provide additional training support to {slow_learners} annotators with slow learning progression"
                )

        # Engagement recommendations
        if behavioral_scores["engagement_level"] < 0.7:
            engagement_analysis = findings.get("engagement_analysis", {})
            low_engagement = engagement_analysis.get("engagement_statistics", {}).get("low_engagement", 0)
            if low_engagement > 0:
                recommendations.append(
                    f"Implement engagement improvement strategies for {low_engagement} annotators with low engagement"
                )

        # Anomaly recommendations
        anomaly_analysis = findings.get("anomaly_analysis", {})
        total_anomalies = anomaly_analysis.get("total_anomalies", 0)
        if total_anomalies > 5:
            recommendations.append(
                f"Investigate {total_anomalies} behavioral anomalies to identify underlying causes"
            )

        return recommendations

    def _generate_behavioral_alerts(self, behavioral_scores: Dict[str, float], findings: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate alerts for concerning behavioral patterns"""
        alerts = []

        # Critical behavioral degradation
        for dimension, score in behavioral_scores.items():
            if score < 0.4:
                alerts.append({
                    "type": "critical_behavioral_degradation",
                    "severity": "high",
                    "dimension": dimension,
                    "score": score,
                    "message": f"Critical degradation in {dimension}: {score:.2f}"
                })

        # High anomaly count
        anomaly_analysis = findings.get("anomaly_analysis", {})
        anomaly_severity = anomaly_analysis.get("anomaly_severity", 0)

        if anomaly_severity > 0.7:
            alerts.append({
                "type": "high_behavioral_anomalies",
                "severity": "medium",
                "severity_score": anomaly_severity,
                "total_anomalies": anomaly_analysis.get("total_anomalies", 0),
                "message": f"High behavioral anomaly severity detected: {anomaly_severity:.2f}"
            })

        # Engagement decline
        engagement_analysis = findings.get("engagement_analysis", {})
        engagement_trend = engagement_analysis.get("engagement_trend", "stable")

        if engagement_trend == "decreasing":
            alerts.append({
                "type": "engagement_decline",
                "severity": "medium",
                "trend": engagement_trend,
                "message": "Declining engagement trend detected across annotators"
            })

        return alerts