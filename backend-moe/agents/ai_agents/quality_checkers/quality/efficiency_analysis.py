"""
Efficiency Analysis Expert - Migrated Quality Agent
=================================================

Migrated from backend/src/agents/efficiency_analysis_agent.py
Sophisticated efficiency analysis for annotation workflow optimization.

Analyzes:
- Annotation speed and throughput
- Time-to-completion patterns
- Resource utilization efficiency
- Workflow bottleneck identification
- Cost-effectiveness analysis

Preserves all sophisticated analysis logic while integrating
with the unified MoE system.
"""

import asyncio
import statistics
import numpy as np
from typing import Dict, Any, List, Tuple, Optional, Set
from collections import defaultdict, Counter
from datetime import datetime, timedelta

from ..base import QualityAnalysisExpert, ExpertCapability


class EfficiencyAnalysisExpert(QualityAnalysisExpert):
    """
    Expert for analyzing efficiency patterns in annotation workflows.

    This expert provides sophisticated efficiency analysis including:
    - Throughput and speed measurement
    - Resource utilization tracking
    - Workflow bottleneck identification
    - Cost-effectiveness optimization
    - Performance trend analysis
    """

    def __init__(self):
        super().__init__(
            expert_id="efficiency_analysis",
            name="Efficiency Analysis Expert",
            description="Analyzes annotation workflow efficiency and productivity patterns",
            capabilities=[
                ExpertCapability.EFFICIENCY_ANALYSIS,
                ExpertCapability.PERFORMANCE_MONITORING,
                ExpertCapability.BOTTLENECK_DETECTION
            ]
        )

        # Efficiency analysis configuration
        self.config = {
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
        }

        # Performance tracking
        self.processing_cost = 0.7  # Medium-high cost for comprehensive efficiency analysis
        self.expected_processing_time = 2.5  # seconds

    async def process(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """Process efficiency analysis task"""

        data = task.get("data", {})
        task_type = task.get("type", "efficiency_analysis")

        if task_type == "efficiency_analysis":
            return await self._analyze_efficiency_comprehensive(data)
        elif task_type == "throughput_analysis":
            return await self._analyze_annotation_throughput(data)
        elif task_type == "bottleneck_analysis":
            return await self._analyze_workflow_bottlenecks(data)
        elif task_type == "cost_analysis":
            return await self._analyze_cost_effectiveness(data)
        else:
            # Default comprehensive analysis
            return await self._comprehensive_efficiency_analysis(data)

    async def _comprehensive_efficiency_analysis(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Perform comprehensive efficiency analysis"""

        # Extract efficiency analysis data
        signals = data.get("signals", [])
        workflow_data = data.get("workflow_data", [])
        session_data = data.get("session_data", [])
        domain = data.get("domain", "general")

        if len(signals) < 3:
            return {
                "output": {
                    "error": "Insufficient data for meaningful efficiency analysis",
                    "efficiency_metrics": {},
                    "recommendations": []
                },
                "confidence": 0.0,
                "metadata": {"analysis_type": "insufficient_data"}
            }

        # Comprehensive efficiency analysis
        analysis_results = {}

        # 1. Annotation throughput analysis
        throughput_results = await self._analyze_annotation_throughput_comprehensive(
            signals, workflow_data
        )
        analysis_results["throughput_analysis"] = throughput_results

        # 2. Speed and completion time analysis
        speed_results = await self._analyze_annotation_speed_comprehensive(
            signals, session_data
        )
        analysis_results["speed_analysis"] = speed_results

        # 3. Resource utilization analysis
        utilization_results = await self._analyze_resource_utilization_comprehensive(
            signals, session_data
        )
        analysis_results["utilization_analysis"] = utilization_results

        # 4. Workflow bottleneck analysis
        bottleneck_results = await self._analyze_workflow_bottlenecks_comprehensive(
            signals, workflow_data
        )
        analysis_results["bottleneck_analysis"] = bottleneck_results

        # 5. Cost-effectiveness analysis
        cost_results = await self._analyze_cost_effectiveness_comprehensive(
            signals, domain
        )
        analysis_results["cost_analysis"] = cost_results

        # Calculate overall efficiency metrics
        efficiency_metrics = {
            "throughput_efficiency": throughput_results.get("efficiency_score", 0.5),
            "speed_efficiency": speed_results.get("efficiency_score", 0.5),
            "utilization_efficiency": utilization_results.get("efficiency_score", 0.5),
            "workflow_efficiency": 1.0 - bottleneck_results.get("bottleneck_severity", 0.5),
            "cost_efficiency": cost_results.get("efficiency_score", 0.5)
        }

        # Calculate weighted overall efficiency score
        weights = self._calculate_efficiency_weights(signals)
        overall_efficiency = sum(
            score * weights.get(metric, 0.2)
            for metric, score in efficiency_metrics.items()
        )

        # Generate actionable recommendations
        recommendations = self._generate_efficiency_recommendations(analysis_results, domain)

        # Generate alerts
        alerts = self._generate_efficiency_alerts(analysis_results, efficiency_metrics)

        return {
            "output": {
                "overall_efficiency_score": overall_efficiency,
                "efficiency_metrics": efficiency_metrics,
                "comprehensive_analysis": analysis_results,
                "key_findings": self._extract_key_efficiency_findings(analysis_results),
                "recommendations": recommendations,
                "alerts": alerts,
                "efficiency_summary": self._generate_efficiency_summary(analysis_results)
            },
            "confidence": 0.88,
            "metadata": {
                "analysis_type": "comprehensive_efficiency",
                "domain": domain,
                "signals_analyzed": len(signals),
                "workflow_items_analyzed": len(workflow_data),
                "analysis_depth": "sophisticated"
            }
        }

    async def _analyze_annotation_throughput_comprehensive(
        self,
        signals: List[Dict],
        workflow_data: List[Dict]
    ) -> Dict[str, Any]:
        """Comprehensive annotation throughput analysis"""

        # Group signals by annotator and time periods
        annotator_throughput = defaultdict(list)
        hourly_throughput = defaultdict(int)

        for signal in signals:
            completion_data = signal.get("completion_data", {})
            if "completed_at" in completion_data:
                annotator_id = signal.get("source_id", "unknown")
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
                    "annotation_type": signal.get("annotation_type", "standard")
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
                        "raw_throughput": round(throughput_rate, 2),
                        "complexity_adjusted_throughput": round(complexity_adjusted_rate, 2),
                        "total_annotations": len(completions),
                        "active_hours": round(time_span, 2)
                    }

        # Calculate efficiency score
        target_throughput = self.config["target_throughput_per_hour"]
        efficiency_ratio = average_throughput / target_throughput if target_throughput > 0 else 0
        efficiency_score = min(1.0, efficiency_ratio)

        return {
            "status": "completed",
            "efficiency_score": round(efficiency_score, 4),
            "average_throughput": round(average_throughput, 2),
            "throughput_variance": round(throughput_variance, 4),
            "target_throughput": target_throughput,
            "annotator_performance": annotator_stats,
            "peak_hours": self._identify_peak_throughput_hours(hourly_throughput),
            "throughput_trend": self._calculate_throughput_trend(hourly_counts)
        }

    async def _analyze_annotation_speed_comprehensive(
        self,
        signals: List[Dict],
        session_data: List[Dict]
    ) -> Dict[str, Any]:
        """Comprehensive annotation speed analysis"""

        completion_times = []
        annotator_speeds = defaultdict(list)
        task_type_speeds = defaultdict(list)

        for signal in signals:
            timing_data = signal.get("timing_data", {})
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
                        annotator_speeds[signal.get("source_id", "unknown")].append(completion_time)

                        # Track by task type
                        task_type = signal.get("task_type", "standard")
                        task_type_speeds[task_type].append(completion_time)

                except:
                    continue

        if not completion_times:
            return {"status": "insufficient_data", "efficiency_score": 0.5, "average_completion_time": 0}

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
                    "average_time": round(annotator_avg, 2),
                    "consistency_score": round(annotator_consistency, 4),
                    "speed_rank": "fast" if annotator_avg < median_time * 0.8 else "slow" if annotator_avg > median_time * 1.2 else "normal",
                    "total_annotations": len(times)
                }

        # Calculate efficiency score (lower time = higher efficiency)
        baseline_time = 30.0  # 30 minutes baseline
        efficiency_ratio = baseline_time / median_time if median_time > 0 else 0
        efficiency_score = min(1.0, efficiency_ratio)

        return {
            "status": "completed",
            "efficiency_score": round(efficiency_score, 4),
            "average_completion_time": round(average_time, 2),
            "median_completion_time": round(median_time, 2),
            "speed_variance": round(speed_variance, 4),
            "annotator_analysis": annotator_speed_analysis,
            "task_type_speeds": {k: round(statistics.mean(v), 2) for k, v in task_type_speeds.items()},
            "speed_distribution": self._calculate_speed_distribution(completion_times)
        }

    async def _analyze_resource_utilization_comprehensive(
        self,
        signals: List[Dict],
        session_data: List[Dict]
    ) -> Dict[str, Any]:
        """Comprehensive resource utilization analysis"""

        # Track active time vs total time
        annotator_sessions = defaultdict(list)
        daily_utilization = defaultdict(list)

        for signal in signals:
            session_info = signal.get("session_data", {})
            if "session_start" in session_info and "session_end" in session_info:
                try:
                    start = datetime.fromisoformat(session_info["session_start"].replace('Z', '+00:00'))
                    end = datetime.fromisoformat(session_info["session_end"].replace('Z', '+00:00'))

                    session_duration = (end - start).total_seconds() / 3600.0  # Hours
                    active_time = session_info.get("active_time_hours", session_duration * 0.7)  # Assume 70% if not provided

                    if session_duration > 0:
                        utilization_rate = active_time / session_duration

                        annotator_sessions[signal.get("source_id", "unknown")].append({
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
                    "average_utilization": round(avg_utilization, 4),
                    "total_session_hours": round(total_hours, 2),
                    "total_active_hours": round(total_active, 2),
                    "utilization_consistency": round(1.0 - (statistics.variance(rates) / avg_utilization), 4) if avg_utilization > 0 else 0,
                    "session_count": len(sessions)
                }

                all_utilization_rates.extend(rates)

        # Calculate overall efficiency
        overall_utilization = statistics.mean(all_utilization_rates) if all_utilization_rates else 0.5
        target_utilization = 0.75  # 75% target utilization

        efficiency_score = min(1.0, overall_utilization / target_utilization)

        return {
            "status": "completed",
            "efficiency_score": round(efficiency_score, 4),
            "utilization_percentage": round(overall_utilization * 100, 2),
            "target_utilization": target_utilization * 100,
            "annotator_utilization": annotator_utilization,
            "daily_patterns": {str(date): round(statistics.mean(rates), 4) for date, rates in daily_utilization.items()},
            "utilization_trends": self._calculate_utilization_trends(daily_utilization)
        }

    async def _analyze_workflow_bottlenecks_comprehensive(
        self,
        signals: List[Dict],
        workflow_data: List[Dict]
    ) -> Dict[str, Any]:
        """Comprehensive workflow bottleneck analysis"""

        # Track workflow stages and their durations
        stage_durations = defaultdict(list)
        queue_times = defaultdict(list)
        workflow_patterns = defaultdict(list)

        for signal in signals:
            workflow_info = signal.get("workflow_data", {})

            # Analyze stage-by-stage timing
            stages = workflow_info.get("stages", {})
            for stage_name, stage_info in stages.items():
                duration = stage_info.get("duration_minutes", 0)
                if duration > 0:
                    stage_durations[stage_name].append(duration)

            # Track queue times
            queue_time = workflow_info.get("queue_time_minutes", 0)
            if queue_time > 0:
                queue_times[signal.get("task_type", "standard")].append(queue_time)

            # Track overall workflow patterns
            total_workflow_time = workflow_info.get("total_time_minutes", 0)
            if total_workflow_time > 0:
                workflow_patterns[signal.get("task_type", "standard")].append(total_workflow_time)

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
                        "average_duration": round(avg_duration, 2),
                        "variance": round(duration_variance, 4),
                        "bottleneck_severity": round(min(1.0, bottleneck_score), 4),
                        "occurrence_count": len(durations)
                    })

        # Calculate overall bottleneck severity
        bottleneck_severity = statistics.mean([b["bottleneck_severity"] for b in bottlenecks]) if bottlenecks else 0

        # Analyze queue performance
        queue_analysis = {}
        for task_type, times in queue_times.items():
            if times:
                queue_analysis[task_type] = {
                    "average_queue_time": round(statistics.mean(times), 2),
                    "max_queue_time": round(max(times), 2),
                    "queue_consistency": round(1.0 - (statistics.variance(times) / statistics.mean(times)), 4) if statistics.mean(times) > 0 else 0
                }

        return {
            "status": "completed",
            "bottleneck_severity": round(bottleneck_severity, 4),
            "bottlenecks": sorted(bottlenecks, key=lambda x: x["bottleneck_severity"], reverse=True)[:5],
            "stage_performance": {stage: round(statistics.mean(durations), 2) for stage, durations in stage_durations.items()},
            "queue_analysis": queue_analysis,
            "workflow_efficiency": round(1.0 - bottleneck_severity, 4)
        }

    async def _analyze_cost_effectiveness_comprehensive(
        self,
        signals: List[Dict],
        domain: str
    ) -> Dict[str, Any]:
        """Comprehensive cost-effectiveness analysis"""

        # Extract cost and value data
        total_cost = 0
        total_annotations = 0
        cost_per_annotator = defaultdict(float)
        value_metrics = []

        for signal in signals:
            cost_data = signal.get("cost_data", {})
            quality_data = signal.get("quality_data", {})

            # Track costs
            annotation_cost = cost_data.get("cost_per_annotation", self.config["cost_per_annotation_target"])
            total_cost += annotation_cost
            total_annotations += 1

            cost_per_annotator[signal.get("source_id", "unknown")] += annotation_cost

            # Calculate value (quality * speed)
            quality_score = quality_data.get("quality_score", 0.8)
            completion_time = signal.get("timing_data", {}).get("completion_time_minutes", 30)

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
            "status": "completed",
            "efficiency_score": round(cost_efficiency, 4),
            "cost_per_annotation": round(avg_cost, 2),
            "target_cost": target_cost,
            "total_cost": round(total_cost, 2),
            "total_annotations": total_annotations,
            "average_roi": round(avg_roi, 4),
            "annotator_costs": {k: round(v, 2) for k, v in cost_per_annotator.items()},
            "cost_optimization_potential": round(max(0, (avg_cost - target_cost) / avg_cost), 4) if avg_cost > 0 else 0
        }

    # Helper methods (implementations preserved from original)

    def _calculate_efficiency_weights(self, signals: List[Dict]) -> Dict[str, float]:
        """Calculate weights for different efficiency metrics based on data quality"""

        # Analyze signal availability for each metric
        timing_signals = sum(1 for s in signals if "timing_data" in s)
        workflow_signals = sum(1 for s in signals if "workflow_data" in s)
        session_signals = sum(1 for s in signals if "session_data" in s)
        cost_signals = sum(1 for s in signals if "cost_data" in s)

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
                    "above_average": round((count - avg_throughput) / avg_throughput, 3)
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

        return {
            "fast": sum(1 for t in completion_times if t <= 15),  # <= 15 minutes
            "normal": sum(1 for t in completion_times if 15 < t <= 45),  # 15-45 minutes
            "slow": sum(1 for t in completion_times if t > 45)  # > 45 minutes
        }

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
            "correlation": round(correlation, 4),
            "daily_averages": [round(avg, 4) for avg in daily_averages],
            "utilization_range": {
                "min": round(min(daily_averages), 4),
                "max": round(max(daily_averages), 4),
                "variance": round(statistics.variance(daily_averages), 4) if len(daily_averages) > 1 else 0
            }
        }

    def _generate_efficiency_recommendations(
        self,
        analysis_results: Dict[str, Any],
        domain: str
    ) -> List[str]:
        """Generate efficiency recommendations"""

        recommendations = []

        # Throughput recommendations
        throughput_analysis = analysis_results.get("throughput_analysis", {})
        if throughput_analysis.get("efficiency_score", 1.0) < 0.7:
            avg_throughput = throughput_analysis.get("average_throughput", 0)
            target = throughput_analysis.get("target_throughput", 10)
            recommendations.append(f"Increase annotation throughput from {avg_throughput:.1f} to {target:.1f} per hour through process optimization")

        # Speed recommendations
        speed_analysis = analysis_results.get("speed_analysis", {})
        if speed_analysis.get("efficiency_score", 1.0) < 0.7:
            slow_annotators = [
                annotator for annotator, data in speed_analysis.get("annotator_analysis", {}).items()
                if data.get("speed_rank") == "slow"
            ]
            if slow_annotators:
                recommendations.append(f"Provide speed training to {len(slow_annotators)} slower annotators")

        # Utilization recommendations
        utilization_analysis = analysis_results.get("utilization_analysis", {})
        if utilization_analysis.get("efficiency_score", 1.0) < 0.7:
            utilization_pct = utilization_analysis.get("utilization_percentage", 0)
            recommendations.append(f"Improve resource utilization from {utilization_pct:.1f}% to target 75% through better scheduling")

        # Bottleneck recommendations
        bottleneck_analysis = analysis_results.get("bottleneck_analysis", {})
        bottlenecks = bottleneck_analysis.get("bottlenecks", [])
        if bottlenecks:
            top_bottleneck = bottlenecks[0]
            recommendations.append(f"Address bottleneck in {top_bottleneck['stage']} stage (severity: {top_bottleneck['bottleneck_severity']:.2f})")

        # Cost recommendations
        cost_analysis = analysis_results.get("cost_analysis", {})
        if cost_analysis.get("efficiency_score", 1.0) < 0.8:
            optimization_potential = cost_analysis.get("cost_optimization_potential", 0)
            if optimization_potential > 0.1:
                recommendations.append(f"Optimize costs with {optimization_potential:.1%} potential savings per annotation")

        return recommendations

    def _generate_efficiency_alerts(
        self,
        analysis_results: Dict[str, Any],
        efficiency_metrics: Dict[str, float]
    ) -> List[Dict[str, Any]]:
        """Generate efficiency alerts"""

        alerts = []

        # Critical efficiency drops
        for metric, score in efficiency_metrics.items():
            if score < 0.5:
                alerts.append({
                    "type": "critical_efficiency_drop",
                    "severity": "critical",
                    "metric": metric,
                    "score": score,
                    "message": f"Critical efficiency drop in {metric}: {score:.2f}",
                    "action_required": "immediate_optimization"
                })

        # High bottleneck severity
        bottleneck_analysis = analysis_results.get("bottleneck_analysis", {})
        bottleneck_severity = bottleneck_analysis.get("bottleneck_severity", 0)
        if bottleneck_severity > 0.7:
            alerts.append({
                "type": "severe_bottleneck",
                "severity": "warning",
                "severity_score": bottleneck_severity,
                "message": f"Severe workflow bottlenecks detected (severity: {bottleneck_severity:.2f})",
                "action_required": "workflow_optimization"
            })

        # Cost overruns
        cost_analysis = analysis_results.get("cost_analysis", {})
        cost_per_annotation = cost_analysis.get("cost_per_annotation", 0)
        target_cost = cost_analysis.get("target_cost", 0)
        if target_cost > 0 and cost_per_annotation > target_cost * 1.5:
            alerts.append({
                "type": "cost_overrun",
                "severity": "warning",
                "current_cost": cost_per_annotation,
                "target_cost": target_cost,
                "message": f"Cost per annotation ${cost_per_annotation:.2f} exceeds target ${target_cost:.2f}",
                "action_required": "cost_optimization"
            })

        return alerts

    def _extract_key_efficiency_findings(self, analysis_results: Dict[str, Any]) -> List[str]:
        """Extract key efficiency findings"""

        findings = []

        # Check throughput performance
        throughput_analysis = analysis_results.get("throughput_analysis", {})
        if throughput_analysis.get("efficiency_score", 0) > 0.9:
            findings.append("Excellent throughput performance detected")
        elif throughput_analysis.get("efficiency_score", 0) < 0.6:
            findings.append("Throughput performance below expectations")

        # Check for significant bottlenecks
        bottleneck_analysis = analysis_results.get("bottleneck_analysis", {})
        bottlenecks = bottleneck_analysis.get("bottlenecks", [])
        if len(bottlenecks) > 2:
            findings.append(f"Multiple workflow bottlenecks identified: {len(bottlenecks)} stages affected")

        # Check cost efficiency
        cost_analysis = analysis_results.get("cost_analysis", {})
        if cost_analysis.get("cost_optimization_potential", 0) > 0.2:
            findings.append("Significant cost optimization opportunities available")

        return findings

    def _generate_efficiency_summary(self, analysis_results: Dict[str, Any]) -> Dict[str, Any]:
        """Generate efficiency summary"""

        # Find strongest and weakest dimensions
        efficiency_scores = {}
        for analysis_type, analysis in analysis_results.items():
            if isinstance(analysis, dict) and "efficiency_score" in analysis:
                efficiency_scores[analysis_type] = analysis["efficiency_score"]

        strongest_dimension = max(efficiency_scores.items(), key=lambda x: x[1]) if efficiency_scores else ("none", 0)
        weakest_dimension = min(efficiency_scores.items(), key=lambda x: x[1]) if efficiency_scores else ("none", 0)

        # Overall status
        avg_efficiency = statistics.mean(efficiency_scores.values()) if efficiency_scores else 0.5
        overall_status = "excellent" if avg_efficiency > 0.8 else "good" if avg_efficiency > 0.6 else "needs_improvement"

        return {
            "overall_status": overall_status,
            "average_efficiency": round(avg_efficiency, 3),
            "strongest_dimension": strongest_dimension[0],
            "weakest_dimension": weakest_dimension[0],
            "key_metrics": {
                "throughput_score": analysis_results.get("throughput_analysis", {}).get("efficiency_score", 0),
                "speed_score": analysis_results.get("speed_analysis", {}).get("efficiency_score", 0),
                "utilization_score": analysis_results.get("utilization_analysis", {}).get("efficiency_score", 0)
            },
            "improvement_priorities": [weakest_dimension[0]] if weakest_dimension[1] < 0.7 else []
        }