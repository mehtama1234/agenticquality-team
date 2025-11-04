"""
Efficiency Analysis Agent
========================

Specialized quality agent that analyzes efficiency patterns in annotation workflows.
Measures productivity, identifies bottlenecks, and optimizes annotation processes.
"""

import asyncio
from typing import Dict, Any, List, Tuple, Optional
from collections import defaultdict, Counter
from datetime import datetime, timedelta
import statistics
import numpy as np

from .base_quality_agent import BaseQualityAgent, QualityInsight
from ..models.quality_signal import QualitySignal, SignalType, SourceType


class EfficiencyAnalysisAgentForAnnotationProductivity(BaseQualityAgent):
    """
    Agent that analyzes efficiency patterns across multiple dimensions:
    - Annotation speed and throughput
    - Time-to-completion patterns
    - Resource utilization efficiency
    - Workflow bottleneck identification
    - Cost-effectiveness analysis
    """

    def __init__(self):
        super().__init__("efficiency_analysis_agent")

        # Efficiency-specific configuration
        self.config.update({
            "target_throughput_per_hour": 10.0,
            "acceptable_speed_variance": 0.3,
            "bottleneck_threshold": 0.5,
            "efficiency_decline_threshold": 0.2,
            "cost_per_annotation_target": 2.50,
            "domain_specific": {
                "medical": {
                    "complexity_factor": 1.5,
                    "quality_weight": 0.8,
                    "speed_weight": 0.2
                },
                "legal": {
                    "research_time_factor": 2.0,
                    "accuracy_priority": True
                },
                "financial": {
                    "precision_time_cost": 1.3,
                    "regulatory_overhead": 0.2
                }
            }
        })

        # Efficiency tracking state
        self.annotator_performance: Dict[str, Dict[str, Any]] = defaultdict(dict)
        self.workflow_metrics: Dict[str, List[float]] = defaultdict(list)
        self.bottleneck_patterns: Dict[str, List[Dict[str, Any]]] = defaultdict(list)

    def get_agent_type(self) -> str:
        return "efficiency_analysis"

    def get_supported_signal_types(self) -> List[str]:
        return [
            SignalType.EFFICIENCY.value,
            SignalType.BEHAVIORAL.value,  # For productivity patterns
            SignalType.ACCURACY.value     # For speed-quality tradeoffs
        ]

    async def analyze(self, signals: List[QualitySignal]) -> QualityInsight:
        """
        Analyze efficiency patterns and productivity metrics.

        Args:
            signals: List of quality signals to analyze

        Returns:
            QualityInsight with efficiency analysis results
        """
        insight = self._create_insight_template(signals)

        try:
            # Filter signals for efficiency analysis
            relevant_signals = self.filter_signals(signals)

            if len(relevant_signals) < 3:
                insight.quality_score = 0.5
                insight.confidence_score = 0.3
                insight.findings["insufficient_data"] = True
                insight.recommendations.append(
                    "Insufficient data for meaningful efficiency analysis"
                )
                return insight

            # Perform comprehensive efficiency analysis
            throughput_results = await self._analyze_annotation_throughput(relevant_signals)
            speed_results = await self._analyze_annotation_speed(relevant_signals)
            utilization_results = await self._analyze_resource_utilization(relevant_signals)
            bottleneck_results = await self._analyze_workflow_bottlenecks(relevant_signals)
            cost_results = await self._analyze_cost_effectiveness(relevant_signals)

            # Calculate overall efficiency score
            efficiency_metrics = {
                "throughput_efficiency": throughput_results.get("efficiency_score", 0.5),
                "speed_efficiency": speed_results.get("efficiency_score", 0.5),
                "utilization_efficiency": utilization_results.get("efficiency_score", 0.5),
                "workflow_efficiency": 1.0 - bottleneck_results.get("bottleneck_severity", 0.5),
                "cost_efficiency": cost_results.get("efficiency_score", 0.5)
            }

            # Weighted average based on signal quality and availability
            weights = self._calculate_efficiency_weights(relevant_signals)
            overall_efficiency = sum(
                score * weights.get(metric, 0.2)
                for metric, score in efficiency_metrics.items()
            )

            insight.quality_score = overall_efficiency
            insight.confidence_score = self._calculate_confidence(relevant_signals, efficiency_metrics)

            # Detailed findings
            insight.findings.update({
                "efficiency_metrics": efficiency_metrics,
                "throughput_analysis": throughput_results,
                "speed_analysis": speed_results,
                "utilization_analysis": utilization_results,
                "bottleneck_analysis": bottleneck_results,
                "cost_analysis": cost_results,
                "metric_weights": weights
            })

            # Core metrics
            insight.metrics.update({
                "overall_efficiency_score": overall_efficiency,
                "annotations_per_hour": throughput_results.get("average_throughput", 0),
                "average_completion_time": speed_results.get("average_completion_time", 0),
                "resource_utilization": utilization_results.get("utilization_percentage", 0),
                "identified_bottlenecks": len(bottleneck_results.get("bottlenecks", [])),
                "cost_per_annotation": cost_results.get("cost_per_annotation", 0),
                "efficiency_trend": self._calculate_efficiency_trend(relevant_signals)
            })

            # Generate actionable recommendations
            insight.recommendations.extend(
                self._generate_efficiency_recommendations(efficiency_metrics, insight.findings)
            )

            # Generate alerts for efficiency issues
            insight.alerts.extend(
                self._generate_efficiency_alerts(efficiency_metrics, insight.findings)
            )

        except Exception as e:
            insight.quality_score = 0.0
            insight.confidence_score = 0.1
            insight.findings["analysis_error"] = str(e)
            insight.alerts.append({
                "type": "analysis_error",
                "severity": "high",
                "message": f"Efficiency analysis failed: {str(e)}"
            })

        self._update_metrics(insight)
        return insight

    async def _analyze_annotation_throughput(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze annotation throughput patterns"""

        # Group signals by annotator and time periods
        annotator_throughput = defaultdict(list)
        hourly_throughput = defaultdict(int)

        for signal in signals:
            completion_data = signal.raw_data.get("completion_data", {})
            if "completed_at" in completion_data:
                annotator_id = signal.source_id
                completed_at = completion_data["completed_at"]

                # Parse completion time
                if isinstance(completed_at, str):
                    try:
                        completed_at = datetime.fromisoformat(completed_at.replace('Z', '+00:00'))
                    except:
                        continue

                # Group by hour for throughput calculation
                hour_key = completed_at.replace(minute=0, second=0, microsecond=0)
                hourly_throughput[hour_key] += 1

                # Track per annotator
                annotator_throughput[annotator_id].append({
                    "timestamp": completed_at,
                    "task_complexity": completion_data.get("complexity_score", 1.0),
                    "annotation_type": signal.raw_data.get("annotation_type", "standard")
                })

        # Calculate throughput metrics
        hourly_counts = list(hourly_throughput.values())
        average_throughput = statistics.mean(hourly_counts) if hourly_counts else 0
        throughput_variance = statistics.variance(hourly_counts) if len(hourly_counts) > 1 else 0

        # Analyze per-annotator throughput
        annotator_stats = {}
        for annotator_id, completions in annotator_throughput.items():
            if len(completions) >= 2:
                # Calculate time-based throughput
                sorted_completions = sorted(completions, key=lambda x: x["timestamp"])
                time_span = (sorted_completions[-1]["timestamp"] - sorted_completions[0]["timestamp"]).total_seconds() / 3600.0

                if time_span > 0:
                    throughput_rate = len(completions) / time_span
                    complexity_adjusted_rate = throughput_rate / statistics.mean([c["task_complexity"] for c in completions])

                    annotator_stats[annotator_id] = {
                        "raw_throughput": throughput_rate,
                        "complexity_adjusted_throughput": complexity_adjusted_rate,
                        "total_annotations": len(completions),
                        "active_hours": time_span
                    }

        # Calculate efficiency score
        target_throughput = self.config["target_throughput_per_hour"]
        efficiency_ratio = average_throughput / target_throughput if target_throughput > 0 else 0
        efficiency_score = min(1.0, efficiency_ratio)

        return {
            "efficiency_score": efficiency_score,
            "average_throughput": average_throughput,
            "throughput_variance": throughput_variance,
            "target_throughput": target_throughput,
            "annotator_performance": annotator_stats,
            "peak_hours": self._identify_peak_throughput_hours(hourly_throughput),
            "throughput_trend": self._calculate_throughput_trend(hourly_counts)
        }

    async def _analyze_annotation_speed(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze annotation speed and completion time patterns"""

        completion_times = []
        annotator_speeds = defaultdict(list)
        task_type_speeds = defaultdict(list)

        for signal in signals:
            timing_data = signal.raw_data.get("timing_data", {})
            start_time = timing_data.get("start_time")
            end_time = timing_data.get("end_time")

            if start_time and end_time:
                # Parse times
                try:
                    if isinstance(start_time, str):
                        start_time = datetime.fromisoformat(start_time.replace('Z', '+00:00'))
                    if isinstance(end_time, str):
                        end_time = datetime.fromisoformat(end_time.replace('Z', '+00:00'))

                    completion_time = (end_time - start_time).total_seconds() / 60.0  # Minutes

                    if completion_time > 0 and completion_time < 480:  # Reasonable bounds (8 hours max)
                        completion_times.append(completion_time)

                        # Track by annotator
                        annotator_speeds[signal.source_id].append(completion_time)

                        # Track by task type
                        task_type = signal.raw_data.get("task_type", "standard")
                        task_type_speeds[task_type].append(completion_time)

                except:
                    continue

        if not completion_times:
            return {"efficiency_score": 0.5, "average_completion_time": 0}

        # Calculate speed metrics
        average_time = statistics.mean(completion_times)
        median_time = statistics.median(completion_times)
        speed_variance = statistics.variance(completion_times)

        # Analyze speed patterns by annotator
        annotator_speed_analysis = {}
        for annotator_id, times in annotator_speeds.items():
            if len(times) >= 3:
                annotator_avg = statistics.mean(times)
                annotator_consistency = 1.0 / (1.0 + statistics.variance(times) / annotator_avg) if annotator_avg > 0 else 0

                annotator_speed_analysis[annotator_id] = {
                    "average_time": annotator_avg,
                    "consistency_score": annotator_consistency,
                    "speed_rank": "fast" if annotator_avg < median_time * 0.8 else "slow" if annotator_avg > median_time * 1.2 else "normal",
                    "total_annotations": len(times)
                }

        # Calculate efficiency score (lower time = higher efficiency)
        # Use median as baseline for robustness against outliers
        baseline_time = 30.0  # 30 minutes baseline
        efficiency_ratio = baseline_time / median_time if median_time > 0 else 0
        efficiency_score = min(1.0, efficiency_ratio)

        return {
            "efficiency_score": efficiency_score,
            "average_completion_time": average_time,
            "median_completion_time": median_time,
            "speed_variance": speed_variance,
            "annotator_analysis": annotator_speed_analysis,
            "task_type_speeds": {k: statistics.mean(v) for k, v in task_type_speeds.items()},
            "speed_distribution": self._calculate_speed_distribution(completion_times)
        }

    async def _analyze_resource_utilization(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze resource utilization patterns"""

        # Track active time vs total time
        annotator_sessions = defaultdict(list)
        daily_utilization = defaultdict(list)

        for signal in signals:
            session_data = signal.raw_data.get("session_data", {})
            if "session_start" in session_data and "session_end" in session_data:
                try:
                    start = datetime.fromisoformat(session_data["session_start"].replace('Z', '+00:00'))
                    end = datetime.fromisoformat(session_data["session_end"].replace('Z', '+00:00'))

                    session_duration = (end - start).total_seconds() / 3600.0  # Hours
                    active_time = session_data.get("active_time_hours", session_duration * 0.7)  # Assume 70% if not provided

                    if session_duration > 0:
                        utilization_rate = active_time / session_duration

                        annotator_sessions[signal.source_id].append({
                            "date": start.date(),
                            "session_duration": session_duration,
                            "active_time": active_time,
                            "utilization_rate": utilization_rate
                        })

                        daily_utilization[start.date()].append(utilization_rate)

                except:
                    continue

        # Calculate utilization metrics
        all_utilization_rates = []
        annotator_utilization = {}

        for annotator_id, sessions in annotator_sessions.items():
            if sessions:
                rates = [s["utilization_rate"] for s in sessions]
                avg_utilization = statistics.mean(rates)
                total_hours = sum(s["session_duration"] for s in sessions)
                total_active = sum(s["active_time"] for s in sessions)

                annotator_utilization[annotator_id] = {
                    "average_utilization": avg_utilization,
                    "total_session_hours": total_hours,
                    "total_active_hours": total_active,
                    "utilization_consistency": 1.0 - (statistics.variance(rates) / avg_utilization) if avg_utilization > 0 else 0,
                    "session_count": len(sessions)
                }

                all_utilization_rates.extend(rates)

        # Calculate overall efficiency
        overall_utilization = statistics.mean(all_utilization_rates) if all_utilization_rates else 0.5
        target_utilization = 0.75  # 75% target utilization

        efficiency_score = min(1.0, overall_utilization / target_utilization)

        return {
            "efficiency_score": efficiency_score,
            "utilization_percentage": overall_utilization * 100,
            "target_utilization": target_utilization * 100,
            "annotator_utilization": annotator_utilization,
            "daily_patterns": {str(date): statistics.mean(rates) for date, rates in daily_utilization.items()},
            "utilization_trends": self._calculate_utilization_trends(daily_utilization)
        }

    async def _analyze_workflow_bottlenecks(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Identify and analyze workflow bottlenecks"""

        # Track workflow stages and their durations
        stage_durations = defaultdict(list)
        queue_times = defaultdict(list)
        workflow_patterns = defaultdict(list)

        for signal in signals:
            workflow_data = signal.raw_data.get("workflow_data", {})

            # Analyze stage-by-stage timing
            stages = workflow_data.get("stages", {})
            for stage_name, stage_info in stages.items():
                duration = stage_info.get("duration_minutes", 0)
                if duration > 0:
                    stage_durations[stage_name].append(duration)

            # Track queue times
            queue_time = workflow_data.get("queue_time_minutes", 0)
            if queue_time > 0:
                queue_times[signal.raw_data.get("task_type", "standard")].append(queue_time)

            # Track overall workflow patterns
            total_workflow_time = workflow_data.get("total_time_minutes", 0)
            if total_workflow_time > 0:
                workflow_patterns[signal.raw_data.get("task_type", "standard")].append(total_workflow_time)

        # Identify bottlenecks
        bottlenecks = []
        for stage_name, durations in stage_durations.items():
            if len(durations) >= 3:
                avg_duration = statistics.mean(durations)
                duration_variance = statistics.variance(durations)

                # High variance or long duration indicates bottleneck
                bottleneck_score = (avg_duration / 60.0) + (duration_variance / avg_duration) if avg_duration > 0 else 0

                if bottleneck_score > self.config["bottleneck_threshold"]:
                    bottlenecks.append({
                        "stage": stage_name,
                        "average_duration": avg_duration,
                        "variance": duration_variance,
                        "bottleneck_severity": min(1.0, bottleneck_score),
                        "occurrence_count": len(durations)
                    })

        # Calculate overall bottleneck severity
        bottleneck_severity = statistics.mean([b["bottleneck_severity"] for b in bottlenecks]) if bottlenecks else 0

        # Analyze queue performance
        queue_analysis = {}
        for task_type, times in queue_times.items():
            if times:
                queue_analysis[task_type] = {
                    "average_queue_time": statistics.mean(times),
                    "max_queue_time": max(times),
                    "queue_consistency": 1.0 - (statistics.variance(times) / statistics.mean(times)) if statistics.mean(times) > 0 else 0
                }

        return {
            "bottleneck_severity": bottleneck_severity,
            "bottlenecks": sorted(bottlenecks, key=lambda x: x["bottleneck_severity"], reverse=True)[:5],
            "stage_performance": {stage: statistics.mean(durations) for stage, durations in stage_durations.items()},
            "queue_analysis": queue_analysis,
            "workflow_efficiency": 1.0 - bottleneck_severity
        }

    async def _analyze_cost_effectiveness(self, signals: List[QualitySignal]) -> Dict[str, Any]:
        """Analyze cost-effectiveness of annotation processes"""

        # Extract cost and value data
        total_cost = 0
        total_annotations = 0
        cost_per_annotator = defaultdict(float)
        value_metrics = []

        for signal in signals:
            cost_data = signal.raw_data.get("cost_data", {})
            quality_data = signal.raw_data.get("quality_data", {})

            # Track costs
            annotation_cost = cost_data.get("cost_per_annotation", self.config["cost_per_annotation_target"])
            total_cost += annotation_cost
            total_annotations += 1

            cost_per_annotator[signal.source_id] += annotation_cost

            # Calculate value (quality * speed)
            quality_score = quality_data.get("quality_score", 0.8)
            completion_time = signal.raw_data.get("timing_data", {}).get("completion_time_minutes", 30)

            if completion_time > 0:
                value_score = quality_score / (completion_time / 30.0)  # Normalized to 30-minute baseline
                value_metrics.append({
                    "cost": annotation_cost,
                    "value": value_score,
                    "roi": value_score / annotation_cost if annotation_cost > 0 else 0
                })

        # Calculate cost efficiency
        avg_cost = total_cost / total_annotations if total_annotations > 0 else 0
        target_cost = self.config["cost_per_annotation_target"]

        # Lower cost = higher efficiency
        cost_efficiency = target_cost / avg_cost if avg_cost > 0 else 0
        cost_efficiency = min(1.0, cost_efficiency)

        # Calculate ROI metrics
        avg_roi = statistics.mean([v["roi"] for v in value_metrics]) if value_metrics else 0

        return {
            "efficiency_score": cost_efficiency,
            "cost_per_annotation": avg_cost,
            "target_cost": target_cost,
            "total_cost": total_cost,
            "total_annotations": total_annotations,
            "average_roi": avg_roi,
            "annotator_costs": dict(cost_per_annotator),
            "cost_optimization_potential": max(0, (avg_cost - target_cost) / avg_cost) if avg_cost > 0 else 0
        }

    def _calculate_efficiency_weights(self, signals: List[QualitySignal]) -> Dict[str, float]:
        """Calculate weights for different efficiency metrics based on data quality"""

        # Analyze signal availability for each metric
        timing_signals = sum(1 for s in signals if "timing_data" in s.raw_data)
        workflow_signals = sum(1 for s in signals if "workflow_data" in s.raw_data)
        session_signals = sum(1 for s in signals if "session_data" in s.raw_data)
        cost_signals = sum(1 for s in signals if "cost_data" in s.raw_data)

        total_signals = len(signals)

        weights = {}
        weights["throughput_efficiency"] = min(1.0, timing_signals / max(1, total_signals)) * 0.25
        weights["speed_efficiency"] = min(1.0, timing_signals / max(1, total_signals)) * 0.25
        weights["utilization_efficiency"] = min(1.0, session_signals / max(1, total_signals)) * 0.2
        weights["workflow_efficiency"] = min(1.0, workflow_signals / max(1, total_signals)) * 0.2
        weights["cost_efficiency"] = min(1.0, cost_signals / max(1, total_signals)) * 0.1

        # Normalize weights
        total_weight = sum(weights.values())
        if total_weight > 0:
            weights = {k: v / total_weight for k, v in weights.items()}
        else:
            weights = {k: 0.2 for k in weights.keys()}

        return weights

    def _calculate_confidence(self, signals: List[QualitySignal], efficiency_metrics: Dict[str, float]) -> float:
        """Calculate confidence score for efficiency analysis"""

        # Base confidence on data volume
        data_confidence = min(1.0, len(signals) / 15.0)

        # Confidence based on metric consistency
        metric_variance = statistics.variance(efficiency_metrics.values())
        consistency_confidence = max(0.5, 1.0 - metric_variance)

        # Confidence based on time span (more time = better trends)
        time_span_hours = self._calculate_time_span_hours(signals)
        temporal_confidence = min(1.0, time_span_hours / 24.0)

        return (data_confidence + consistency_confidence + temporal_confidence) / 3.0

    def _calculate_time_span_hours(self, signals: List[QualitySignal]) -> float:
        """Calculate time span of signals in hours"""
        if len(signals) < 2:
            return 0.0

        timestamps = [signal.timestamp for signal in signals]
        return (max(timestamps) - min(timestamps)).total_seconds() / 3600.0

    def _identify_peak_throughput_hours(self, hourly_throughput: Dict[datetime, int]) -> List[Dict[str, Any]]:
        """Identify peak throughput hours"""
        if not hourly_throughput:
            return []

        sorted_hours = sorted(hourly_throughput.items(), key=lambda x: x[1], reverse=True)
        avg_throughput = statistics.mean(hourly_throughput.values())

        peak_hours = []
        for hour, count in sorted_hours[:5]:  # Top 5 hours
            if count > avg_throughput * 1.2:  # 20% above average
                peak_hours.append({
                    "hour": hour.strftime("%Y-%m-%d %H:00"),
                    "throughput": count,
                    "above_average": (count - avg_throughput) / avg_throughput
                })

        return peak_hours

    def _calculate_throughput_trend(self, hourly_counts: List[float]) -> str:
        """Calculate throughput trend direction"""
        if len(hourly_counts) < 3:
            return "insufficient_data"

        # Simple linear trend over time
        x = list(range(len(hourly_counts)))
        correlation = np.corrcoef(x, hourly_counts)[0, 1] if len(hourly_counts) > 1 else 0

        if correlation > 0.3:
            return "increasing"
        elif correlation < -0.3:
            return "decreasing"
        else:
            return "stable"

    def _calculate_speed_distribution(self, completion_times: List[float]) -> Dict[str, int]:
        """Calculate distribution of completion times"""
        if not completion_times:
            return {}

        distribution = {
            "fast": sum(1 for t in completion_times if t <= 15),  # <= 15 minutes
            "normal": sum(1 for t in completion_times if 15 < t <= 45),  # 15-45 minutes
            "slow": sum(1 for t in completion_times if t > 45)  # > 45 minutes
        }

        return distribution

    def _calculate_utilization_trends(self, daily_utilization: Dict[Any, List[float]]) -> Dict[str, Any]:
        """Calculate utilization trends over time"""
        if len(daily_utilization) < 3:
            return {"trend": "insufficient_data"}

        # Sort by date and calculate trend
        sorted_dates = sorted(daily_utilization.keys())
        daily_averages = [statistics.mean(daily_utilization[date]) for date in sorted_dates]

        # Calculate trend
        x = list(range(len(daily_averages)))
        correlation = np.corrcoef(x, daily_averages)[0, 1] if len(daily_averages) > 1 else 0

        trend = "stable"
        if correlation > 0.3:
            trend = "improving"
        elif correlation < -0.3:
            trend = "declining"

        return {
            "trend": trend,
            "correlation": correlation,
            "daily_averages": daily_averages,
            "utilization_range": {
                "min": min(daily_averages),
                "max": max(daily_averages),
                "variance": statistics.variance(daily_averages) if len(daily_averages) > 1 else 0
            }
        }

    def _calculate_efficiency_trend(self, signals: List[QualitySignal]) -> str:
        """Calculate overall efficiency trend"""
        # Group signals by day and calculate daily efficiency scores
        daily_signals = defaultdict(list)

        for signal in signals:
            date = signal.timestamp.date()
            daily_signals[date].append(signal)

        if len(daily_signals) < 3:
            return "insufficient_data"

        daily_efficiency_scores = []
        for date, day_signals in sorted(daily_signals.items()):
            # Calculate simple efficiency for this day
            if day_signals:
                # Use completion count as proxy for efficiency
                daily_efficiency_scores.append(len(day_signals))

        # Calculate trend
        x = list(range(len(daily_efficiency_scores)))
        correlation = np.corrcoef(x, daily_efficiency_scores)[0, 1] if len(daily_efficiency_scores) > 1 else 0

        if correlation > 0.3:
            return "improving"
        elif correlation < -0.3:
            return "declining"
        else:
            return "stable"

    def _generate_efficiency_recommendations(self, efficiency_metrics: Dict[str, float], findings: Dict[str, Any]) -> List[str]:
        """Generate recommendations based on efficiency analysis"""
        recommendations = []

        # Throughput recommendations
        if efficiency_metrics["throughput_efficiency"] < 0.7:
            throughput_analysis = findings.get("throughput_analysis", {})
            avg_throughput = throughput_analysis.get("average_throughput", 0)
            target = throughput_analysis.get("target_throughput", 10)

            recommendations.append(
                f"Increase annotation throughput from {avg_throughput:.1f} to {target:.1f} per hour through process optimization"
            )

        # Speed recommendations
        if efficiency_metrics["speed_efficiency"] < 0.7:
            speed_analysis = findings.get("speed_analysis", {})
            slow_annotators = [
                annotator for annotator, data in speed_analysis.get("annotator_analysis", {}).items()
                if data.get("speed_rank") == "slow"
            ]

            if slow_annotators:
                recommendations.append(
                    f"Provide speed training to {len(slow_annotators)} slower annotators"
                )

        # Utilization recommendations
        if efficiency_metrics["utilization_efficiency"] < 0.7:
            utilization_analysis = findings.get("utilization_analysis", {})
            utilization_pct = utilization_analysis.get("utilization_percentage", 0)

            recommendations.append(
                f"Improve resource utilization from {utilization_pct:.1f}% to target 75% through better scheduling"
            )

        # Bottleneck recommendations
        bottleneck_analysis = findings.get("bottleneck_analysis", {})
        bottlenecks = bottleneck_analysis.get("bottlenecks", [])

        if bottlenecks:
            top_bottleneck = bottlenecks[0]
            recommendations.append(
                f"Address bottleneck in {top_bottleneck['stage']} stage (severity: {top_bottleneck['bottleneck_severity']:.2f})"
            )

        # Cost recommendations
        if efficiency_metrics["cost_efficiency"] < 0.8:
            cost_analysis = findings.get("cost_analysis", {})
            optimization_potential = cost_analysis.get("cost_optimization_potential", 0)

            if optimization_potential > 0.1:
                recommendations.append(
                    f"Optimize costs with {optimization_potential:.1%} potential savings per annotation"
                )

        return recommendations

    def _generate_efficiency_alerts(self, efficiency_metrics: Dict[str, float], findings: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate alerts for critical efficiency issues"""
        alerts = []

        # Critical efficiency drops
        for metric, score in efficiency_metrics.items():
            if score < 0.5:
                alerts.append({
                    "type": "critical_efficiency_drop",
                    "severity": "high",
                    "metric": metric,
                    "score": score,
                    "message": f"Critical efficiency drop in {metric}: {score:.2f}"
                })

        # High bottleneck severity
        bottleneck_analysis = findings.get("bottleneck_analysis", {})
        bottleneck_severity = bottleneck_analysis.get("bottleneck_severity", 0)

        if bottleneck_severity > 0.7:
            alerts.append({
                "type": "severe_bottleneck",
                "severity": "high",
                "severity_score": bottleneck_severity,
                "message": f"Severe workflow bottlenecks detected (severity: {bottleneck_severity:.2f})"
            })

        # Cost overruns
        cost_analysis = findings.get("cost_analysis", {})
        cost_per_annotation = cost_analysis.get("cost_per_annotation", 0)
        target_cost = cost_analysis.get("target_cost", 0)

        if target_cost > 0 and cost_per_annotation > target_cost * 1.5:
            alerts.append({
                "type": "cost_overrun",
                "severity": "medium",
                "current_cost": cost_per_annotation,
                "target_cost": target_cost,
                "message": f"Cost per annotation ${cost_per_annotation:.2f} exceeds target ${target_cost:.2f}"
            })

        return alerts