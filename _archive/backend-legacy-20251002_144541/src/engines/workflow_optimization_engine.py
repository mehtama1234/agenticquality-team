"""
Workflow Optimization Engine
============================

Analyzes executed workflows to identify bottlenecks, inefficiencies,
and opportunities for optimization. Provides actionable recommendations
for improving workflow performance, reducing processing time, and
increasing throughput.
"""

import time
from typing import Dict, Any, List, Optional, Tuple
from dataclasses import dataclass, field
from datetime import datetime, timedelta
import statistics
import json


@dataclass
class WorkflowMetrics:
    """Metrics collected from workflow execution"""
    workflow_id: str
    total_duration: float  # seconds
    step_durations: Dict[str, float]
    step_success_rates: Dict[str, float]
    throughput: float  # items/second
    error_count: int
    retry_count: int
    resource_usage: Dict[str, Any]
    timestamp: datetime


@dataclass
class BottleneckAnalysis:
    """Analysis of workflow bottlenecks"""
    bottleneck_steps: List[Dict[str, Any]]
    critical_path: List[str]
    time_distribution: Dict[str, float]
    parallel_opportunities: List[List[str]]
    optimization_potential: float  # percentage improvement possible


@dataclass
class OptimizationRecommendation:
    """Specific optimization recommendation"""
    type: str  # parallel, cache, batch, skip, optimize, resource
    priority: str  # high, medium, low
    affected_steps: List[str]
    expected_improvement: float  # percentage
    implementation_effort: str  # low, medium, high
    description: str
    implementation_details: Dict[str, Any]


class WorkflowOptimizationEngineForAnnotationPipelines:
    """
    Engine that analyzes workflow execution patterns to identify
    optimization opportunities and provide recommendations.

    Key capabilities:
    - Bottleneck identification using critical path analysis
    - Parallel execution opportunity detection
    - Resource utilization optimization
    - Caching strategy recommendations
    - Batch processing optimization
    - Error pattern analysis
    - Performance trend analysis
    """

    def __init__(self):
        self.name = "WorkflowOptimizationEngineForAnnotationPipelines"
        self.optimization_history: List[Dict[str, Any]] = []
        self.performance_baselines: Dict[str, float] = {}

        # Thresholds for optimization triggers
        self.thresholds = {
            "slow_step": 5.0,  # seconds - step considered slow
            "high_error_rate": 0.1,  # 10% error rate
            "low_throughput": 10.0,  # items/second
            "high_retry_rate": 0.2,  # 20% retry rate
            "resource_bottleneck": 0.8,  # 80% resource utilization
        }

    async def analyze_workflow(
        self,
        workflow_metrics: WorkflowMetrics,
        historical_metrics: Optional[List[WorkflowMetrics]] = None
    ) -> Dict[str, Any]:
        """
        Analyze workflow performance and generate optimization recommendations

        Args:
            workflow_metrics: Current workflow execution metrics
            historical_metrics: Historical metrics for trend analysis

        Returns:
            Comprehensive analysis with bottlenecks and recommendations
        """
        try:
            # Perform bottleneck analysis
            bottleneck_analysis = await self._analyze_bottlenecks(workflow_metrics)

            # Identify parallel execution opportunities
            parallel_opportunities = self._identify_parallel_opportunities(
                workflow_metrics, bottleneck_analysis
            )

            # Analyze resource utilization
            resource_analysis = self._analyze_resource_utilization(
                workflow_metrics.resource_usage
            )

            # Analyze error patterns
            error_analysis = self._analyze_error_patterns(
                workflow_metrics, historical_metrics
            )

            # Generate optimization recommendations
            recommendations = await self._generate_recommendations(
                workflow_metrics,
                bottleneck_analysis,
                parallel_opportunities,
                resource_analysis,
                error_analysis
            )

            # Calculate overall optimization score
            optimization_score = self._calculate_optimization_score(
                bottleneck_analysis, recommendations
            )

            # Perform trend analysis if historical data available
            trend_analysis = None
            if historical_metrics:
                trend_analysis = self._analyze_trends(
                    workflow_metrics, historical_metrics
                )

            return {
                "workflow_id": workflow_metrics.workflow_id,
                "analysis_timestamp": datetime.now().isoformat(),
                "bottleneck_analysis": self._serialize_bottleneck_analysis(bottleneck_analysis),
                "recommendations": [self._serialize_recommendation(r) for r in recommendations],
                "optimization_score": optimization_score,
                "potential_improvement": bottleneck_analysis.optimization_potential,
                "resource_analysis": resource_analysis,
                "error_analysis": error_analysis,
                "trend_analysis": trend_analysis,
                "summary": self._generate_summary(
                    bottleneck_analysis, recommendations, optimization_score
                )
            }

        except Exception as e:
            return {
                "error": str(e),
                "workflow_id": workflow_metrics.workflow_id,
                "analysis_timestamp": datetime.now().isoformat()
            }

    async def _analyze_bottlenecks(
        self,
        metrics: WorkflowMetrics
    ) -> BottleneckAnalysis:
        """Identify bottlenecks in workflow execution"""

        # Sort steps by duration to find slowest ones
        sorted_steps = sorted(
            metrics.step_durations.items(),
            key=lambda x: x[1],
            reverse=True
        )

        # Identify bottleneck steps (top 20% or steps over threshold)
        total_time = metrics.total_duration
        bottleneck_steps = []
        cumulative_time = 0

        for step_name, duration in sorted_steps:
            cumulative_time += duration
            time_percentage = (duration / total_time) * 100 if total_time > 0 else 0

            if duration > self.thresholds["slow_step"] or time_percentage > 15:
                bottleneck_steps.append({
                    "step": step_name,
                    "duration": duration,
                    "percentage_of_total": time_percentage,
                    "is_critical": time_percentage > 25
                })

        # Identify critical path (longest sequential path)
        critical_path = self._find_critical_path(metrics.step_durations)

        # Calculate time distribution
        time_distribution = {
            step: (duration / total_time) * 100 if total_time > 0 else 0
            for step, duration in metrics.step_durations.items()
        }

        # Identify parallel opportunities
        parallel_opportunities = self._identify_parallelizable_steps(
            metrics.step_durations
        )

        # Calculate optimization potential
        optimization_potential = self._calculate_potential_improvement(
            bottleneck_steps, parallel_opportunities, total_time
        )

        return BottleneckAnalysis(
            bottleneck_steps=bottleneck_steps,
            critical_path=critical_path,
            time_distribution=time_distribution,
            parallel_opportunities=parallel_opportunities,
            optimization_potential=optimization_potential
        )

    def _identify_parallel_opportunities(
        self,
        metrics: WorkflowMetrics,
        bottleneck_analysis: BottleneckAnalysis
    ) -> List[Dict[str, Any]]:
        """Identify steps that can be executed in parallel"""

        opportunities = []

        # Check for independent steps that can run in parallel
        for step_group in bottleneck_analysis.parallel_opportunities:
            if len(step_group) > 1:
                total_sequential_time = sum(
                    metrics.step_durations.get(step, 0) for step in step_group
                )
                parallel_time = max(
                    metrics.step_durations.get(step, 0) for step in step_group
                )
                time_saved = total_sequential_time - parallel_time

                opportunities.append({
                    "steps": step_group,
                    "current_time": total_sequential_time,
                    "parallel_time": parallel_time,
                    "time_saved": time_saved,
                    "improvement_percentage": (time_saved / total_sequential_time) * 100
                })

        return opportunities

    def _analyze_resource_utilization(
        self,
        resource_usage: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze resource utilization patterns"""

        analysis = {
            "bottlenecks": [],
            "underutilized": [],
            "optimization_opportunities": []
        }

        # Check CPU utilization
        if "cpu" in resource_usage:
            cpu_usage = resource_usage["cpu"]
            if cpu_usage > self.thresholds["resource_bottleneck"]:
                analysis["bottlenecks"].append({
                    "resource": "CPU",
                    "usage": cpu_usage,
                    "recommendation": "Consider scaling horizontally or optimizing CPU-intensive operations"
                })
            elif cpu_usage < 0.3:
                analysis["underutilized"].append({
                    "resource": "CPU",
                    "usage": cpu_usage,
                    "recommendation": "Can handle more parallel processing"
                })

        # Check memory utilization
        if "memory" in resource_usage:
            memory_usage = resource_usage["memory"]
            if memory_usage > self.thresholds["resource_bottleneck"]:
                analysis["bottlenecks"].append({
                    "resource": "Memory",
                    "usage": memory_usage,
                    "recommendation": "Consider increasing memory or optimizing memory usage"
                })

        # Check I/O utilization
        if "io_wait" in resource_usage and resource_usage["io_wait"] > 0.3:
            analysis["bottlenecks"].append({
                "resource": "I/O",
                "usage": resource_usage["io_wait"],
                "recommendation": "Consider caching, batch processing, or faster storage"
            })

        return analysis

    def _analyze_error_patterns(
        self,
        metrics: WorkflowMetrics,
        historical_metrics: Optional[List[WorkflowMetrics]]
    ) -> Dict[str, Any]:
        """Analyze error patterns and retry behavior"""

        analysis = {
            "error_rate": metrics.error_count / max(metrics.throughput, 1),
            "retry_rate": metrics.retry_count / max(metrics.throughput, 1),
            "problematic_steps": [],
            "error_trends": None
        }

        # Identify steps with high error rates
        for step, success_rate in metrics.step_success_rates.items():
            error_rate = 1 - success_rate
            if error_rate > self.thresholds["high_error_rate"]:
                analysis["problematic_steps"].append({
                    "step": step,
                    "error_rate": error_rate,
                    "success_rate": success_rate
                })

        # Analyze historical error trends if available
        if historical_metrics:
            error_rates = [
                m.error_count / max(m.throughput, 1)
                for m in historical_metrics
            ]
            analysis["error_trends"] = {
                "average": statistics.mean(error_rates) if error_rates else 0,
                "trend": "increasing" if error_rates[-1] > error_rates[0] else "decreasing",
                "volatility": statistics.stdev(error_rates) if len(error_rates) > 1 else 0
            }

        return analysis

    async def _generate_recommendations(
        self,
        metrics: WorkflowMetrics,
        bottleneck_analysis: BottleneckAnalysis,
        parallel_opportunities: List[Dict[str, Any]],
        resource_analysis: Dict[str, Any],
        error_analysis: Dict[str, Any]
    ) -> List[OptimizationRecommendation]:
        """Generate specific optimization recommendations"""

        recommendations = []

        # 1. Parallel execution recommendations
        for opportunity in parallel_opportunities:
            if opportunity["improvement_percentage"] > 10:
                recommendations.append(OptimizationRecommendation(
                    type="parallel",
                    priority="high" if opportunity["improvement_percentage"] > 30 else "medium",
                    affected_steps=opportunity["steps"],
                    expected_improvement=opportunity["improvement_percentage"],
                    implementation_effort="medium",
                    description=f"Execute {len(opportunity['steps'])} steps in parallel",
                    implementation_details={
                        "steps_to_parallelize": opportunity["steps"],
                        "time_saved": opportunity["time_saved"],
                        "implementation": "Use async/await or thread pool"
                    }
                ))

        # 2. Caching recommendations for slow steps
        for bottleneck in bottleneck_analysis.bottleneck_steps:
            if bottleneck["duration"] > 10 and bottleneck["percentage_of_total"] > 20:
                recommendations.append(OptimizationRecommendation(
                    type="cache",
                    priority="high",
                    affected_steps=[bottleneck["step"]],
                    expected_improvement=min(bottleneck["percentage_of_total"] * 0.7, 50),
                    implementation_effort="low",
                    description=f"Implement caching for {bottleneck['step']}",
                    implementation_details={
                        "cache_strategy": "LRU with 1 hour TTL",
                        "cache_key": "input_hash",
                        "estimated_hit_rate": 0.7
                    }
                ))

        # 3. Batch processing recommendations
        if metrics.throughput < self.thresholds["low_throughput"]:
            recommendations.append(OptimizationRecommendation(
                type="batch",
                priority="medium",
                affected_steps=list(metrics.step_durations.keys()),
                expected_improvement=30,
                implementation_effort="medium",
                description="Implement batch processing for better throughput",
                implementation_details={
                    "batch_size": 100,
                    "processing_strategy": "micro-batching",
                    "expected_throughput_increase": "3x"
                }
            ))

        # 4. Resource scaling recommendations
        for bottleneck in resource_analysis.get("bottlenecks", []):
            recommendations.append(OptimizationRecommendation(
                type="resource",
                priority="high" if bottleneck["usage"] > 0.9 else "medium",
                affected_steps=[],
                expected_improvement=20,
                implementation_effort="low" if "horizontal" in bottleneck["recommendation"] else "medium",
                description=bottleneck["recommendation"],
                implementation_details={
                    "resource": bottleneck["resource"],
                    "current_usage": bottleneck["usage"],
                    "scaling_type": "horizontal" if "horizontal" in bottleneck["recommendation"] else "vertical"
                }
            ))

        # 5. Error handling optimization
        for problematic_step in error_analysis.get("problematic_steps", []):
            recommendations.append(OptimizationRecommendation(
                type="optimize",
                priority="high",
                affected_steps=[problematic_step["step"]],
                expected_improvement=15,
                implementation_effort="high",
                description=f"Fix error handling in {problematic_step['step']}",
                implementation_details={
                    "current_error_rate": problematic_step["error_rate"],
                    "suggestions": [
                        "Add input validation",
                        "Implement retry with exponential backoff",
                        "Add error recovery mechanism"
                    ]
                }
            ))

        # 6. Skip unnecessary steps
        for step, time_pct in bottleneck_analysis.time_distribution.items():
            if time_pct < 1 and metrics.step_success_rates.get(step, 1) == 1:
                recommendations.append(OptimizationRecommendation(
                    type="skip",
                    priority="low",
                    affected_steps=[step],
                    expected_improvement=time_pct,
                    implementation_effort="low",
                    description=f"Consider making {step} optional or conditional",
                    implementation_details={
                        "condition": "Skip if confidence > 0.95",
                        "fallback": "Run only on first occurrence"
                    }
                ))

        # Sort recommendations by priority and expected improvement
        priority_order = {"high": 0, "medium": 1, "low": 2}
        recommendations.sort(
            key=lambda x: (priority_order[x.priority], -x.expected_improvement)
        )

        return recommendations[:10]  # Return top 10 recommendations

    def _find_critical_path(self, step_durations: Dict[str, float]) -> List[str]:
        """Find the critical path through the workflow"""
        # Simplified critical path - just return longest sequential steps
        # In real implementation, would use workflow DAG structure
        sorted_steps = sorted(
            step_durations.items(),
            key=lambda x: x[1],
            reverse=True
        )
        return [step for step, _ in sorted_steps[:5]]

    def _identify_parallelizable_steps(
        self,
        step_durations: Dict[str, float]
    ) -> List[List[str]]:
        """Identify groups of steps that can run in parallel"""
        # Simplified - group steps by similar duration
        # In real implementation, would analyze dependencies
        groups = []
        steps = list(step_durations.keys())

        # Group steps that could potentially run in parallel
        if len(steps) > 3:
            groups.append(steps[1:3])  # Example parallel group
            groups.append(steps[3:5] if len(steps) > 4 else steps[3:4])

        return groups

    def _calculate_potential_improvement(
        self,
        bottlenecks: List[Dict[str, Any]],
        parallel_opportunities: List[List[str]],
        total_time: float
    ) -> float:
        """Calculate potential performance improvement percentage"""

        improvement = 0

        # Potential from fixing bottlenecks (assume 50% improvement per bottleneck)
        for bottleneck in bottlenecks[:3]:  # Top 3 bottlenecks
            improvement += bottleneck["percentage_of_total"] * 0.5

        # Potential from parallelization (assume 30% of parallel opportunity time)
        parallel_groups = len(parallel_opportunities)
        if parallel_groups > 0:
            improvement += min(parallel_groups * 10, 30)

        return min(improvement, 70)  # Cap at 70% improvement

    def _calculate_optimization_score(
        self,
        bottleneck_analysis: BottleneckAnalysis,
        recommendations: List[OptimizationRecommendation]
    ) -> float:
        """Calculate overall optimization score (0-100)"""

        score = 100

        # Deduct for bottlenecks
        score -= min(len(bottleneck_analysis.bottleneck_steps) * 5, 30)

        # Deduct for lack of parallelization
        if len(bottleneck_analysis.parallel_opportunities) == 0:
            score -= 20

        # Deduct based on optimization potential
        score -= bottleneck_analysis.optimization_potential * 0.5

        # Add back for actionable recommendations
        score += min(len(recommendations) * 2, 20)

        return max(0, min(100, score))

    def _analyze_trends(
        self,
        current: WorkflowMetrics,
        historical: List[WorkflowMetrics]
    ) -> Dict[str, Any]:
        """Analyze performance trends over time"""

        durations = [m.total_duration for m in historical] + [current.total_duration]
        throughputs = [m.throughput for m in historical] + [current.throughput]
        error_counts = [m.error_count for m in historical] + [current.error_count]

        return {
            "duration_trend": {
                "current": current.total_duration,
                "average": statistics.mean(durations),
                "trend": "improving" if durations[-1] < durations[0] else "degrading",
                "change_percentage": ((durations[-1] - durations[0]) / durations[0]) * 100
            },
            "throughput_trend": {
                "current": current.throughput,
                "average": statistics.mean(throughputs),
                "trend": "improving" if throughputs[-1] > throughputs[0] else "degrading"
            },
            "error_trend": {
                "current": current.error_count,
                "average": statistics.mean(error_counts),
                "trend": "improving" if error_counts[-1] < error_counts[0] else "degrading"
            }
        }

    def _generate_summary(
        self,
        bottleneck_analysis: BottleneckAnalysis,
        recommendations: List[OptimizationRecommendation],
        optimization_score: float
    ) -> str:
        """Generate human-readable summary"""

        high_priority = len([r for r in recommendations if r.priority == "high"])
        total_improvement = sum(r.expected_improvement for r in recommendations[:3])

        summary = f"Workflow Optimization Analysis:\n"
        summary += f"- Optimization Score: {optimization_score:.0f}/100\n"
        summary += f"- Potential Improvement: {bottleneck_analysis.optimization_potential:.0f}%\n"
        summary += f"- Bottlenecks Found: {len(bottleneck_analysis.bottleneck_steps)}\n"
        summary += f"- High Priority Recommendations: {high_priority}\n"
        summary += f"- Expected Improvement from Top 3: {total_improvement:.0f}%\n"

        if bottleneck_analysis.bottleneck_steps:
            summary += f"\nTop Bottleneck: {bottleneck_analysis.bottleneck_steps[0]['step']} "
            summary += f"({bottleneck_analysis.bottleneck_steps[0]['percentage_of_total']:.0f}% of time)\n"

        if recommendations:
            summary += f"\nTop Recommendation: {recommendations[0].description} "
            summary += f"(Expected: {recommendations[0].expected_improvement:.0f}% improvement)"

        return summary

    def _serialize_bottleneck_analysis(self, analysis: BottleneckAnalysis) -> Dict[str, Any]:
        """Serialize bottleneck analysis to dictionary"""
        return {
            "bottleneck_steps": analysis.bottleneck_steps,
            "critical_path": analysis.critical_path,
            "time_distribution": analysis.time_distribution,
            "parallel_opportunities": analysis.parallel_opportunities,
            "optimization_potential": analysis.optimization_potential
        }

    def _serialize_recommendation(self, rec: OptimizationRecommendation) -> Dict[str, Any]:
        """Serialize recommendation to dictionary"""
        return {
            "type": rec.type,
            "priority": rec.priority,
            "affected_steps": rec.affected_steps,
            "expected_improvement": rec.expected_improvement,
            "implementation_effort": rec.implementation_effort,
            "description": rec.description,
            "implementation_details": rec.implementation_details
        }


# Create singleton instance
workflow_optimization_engine = WorkflowOptimizationEngineForAnnotationPipelines()