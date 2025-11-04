"""
Dimension Learning Engine
========================

Automatic learning system that updates expert dimension scores based on
task outcomes, human feedback, and performance trends. Supports any number
of configurable dimensions.
"""

import asyncio
import numpy as np
from typing import Dict, Any, Optional, List, Tuple
from datetime import datetime, timedelta
from dataclasses import dataclass

from .evaluation_config import (
    EVALUATION_DIMENSIONS, get_domain_weights, get_all_dimensions,
    get_dimension_config, get_critical_dimensions
)
from .dimension_measurement import DimensionMeasurer, DimensionMeasurementContext
from ..core.task import Task, TaskResult


@dataclass
class LearningEvent:
    """Record of a learning event for dimension updates"""
    timestamp: datetime
    expert_id: str
    task_domain: str
    dimension_updates: Dict[str, float]
    update_source: str  # 'task_outcome', 'human_feedback', 'performance_trend'
    confidence: float
    metadata: Dict[str, Any]


class DimensionLearningEngine:
    """
    Main learning engine that automatically updates expert dimension scores
    based on various feedback sources.
    """

    def __init__(self, config: Dict[str, Any] = None):
        self.config = config or {}
        self.dimension_measurer = DimensionMeasurer()
        self.learning_history: List[LearningEvent] = []

        # Learning parameters
        self.learning_rate = self.config.get("learning_rate", 0.1)
        self.min_learning_rate = self.config.get("min_learning_rate", 0.01)
        self.max_learning_rate = self.config.get("max_learning_rate", 0.3)
        self.human_feedback_weight = self.config.get("human_feedback_weight", 0.7)
        self.trend_analysis_window = self.config.get("trend_analysis_window", 20)

    async def update_from_task_outcome(self,
                                     task: Task,
                                     result: TaskResult,
                                     expert: Any,  # Expert object
                                     context: Optional[Dict] = None) -> Dict[str, float]:
        """
        Update expert dimension scores based on task outcome.
        Returns the dimension updates that were applied.
        """
        context = context or {}

        # Create measurement context
        measurement_context = DimensionMeasurementContext(
            task=task,
            result=result,
            expert_history=self._get_expert_history(expert.expert_id),
            domain_context=context,
            human_feedback={}
        )

        # Measure all dimensions for this task outcome
        measured_scores = self.dimension_measurer.measure_all_dimensions(measurement_context)

        # Calculate dimension updates
        dimension_updates = {}
        domain_weights = get_domain_weights(task.domain)

        for dimension_name, measured_score in measured_scores.items():
            current_score = expert.metrics.evaluation_metrics.get_dimension(dimension_name)

            # Calculate adaptive learning rate based on domain importance
            domain_weight = domain_weights.get(dimension_name, 0.1)
            adaptive_learning_rate = self._calculate_adaptive_learning_rate(
                dimension_name, domain_weight, result.success, expert.expert_id
            )

            # Calculate update magnitude
            if result.success:
                # Positive update - move towards measured score if it's better
                if measured_score > current_score:
                    update_magnitude = (measured_score - current_score) * adaptive_learning_rate
                else:
                    # Smaller positive update even if measured score is lower
                    update_magnitude = (measured_score - current_score) * adaptive_learning_rate * 0.3
            else:
                # Negative update for failure - more aggressive for critical dimensions
                if dimension_name in get_critical_dimensions():
                    penalty_factor = 1.5
                else:
                    penalty_factor = 1.0

                update_magnitude = (measured_score - current_score) * adaptive_learning_rate * penalty_factor

            # Apply update
            new_score = current_score + update_magnitude
            dimension_updates[dimension_name] = update_magnitude

            # Update expert metrics
            expert.metrics.evaluation_metrics.set_dimension(dimension_name, new_score)

        # Record learning event
        learning_event = LearningEvent(
            timestamp=datetime.now(),
            expert_id=expert.expert_id,
            task_domain=task.domain,
            dimension_updates=dimension_updates,
            update_source="task_outcome",
            confidence=result.confidence,
            metadata={
                "task_success": result.success,
                "measured_scores": measured_scores,
                "processing_time_ms": result.processing_time_ms
            }
        )

        self.learning_history.append(learning_event)
        return dimension_updates

    async def update_from_human_feedback(self,
                                       expert: Any,
                                       task_domain: str,
                                       feedback: Dict[str, float],
                                       feedback_confidence: float = 1.0) -> Dict[str, float]:
        """
        Update expert dimension scores based on human feedback.

        Args:
            expert: Expert object to update
            task_domain: Domain context for weighting
            feedback: Dict mapping dimension names to feedback scores (0.0-1.0)
            feedback_confidence: Confidence in the human feedback (0.0-1.0)
        """
        dimension_updates = {}
        domain_weights = get_domain_weights(task_domain)

        for dimension_name, feedback_score in feedback.items():
            if dimension_name not in get_all_dimensions():
                continue  # Skip unknown dimensions

            current_score = expert.metrics.evaluation_metrics.get_dimension(dimension_name)

            # Human feedback gets high weight
            learning_rate = self.human_feedback_weight * feedback_confidence

            # Adjust based on domain importance
            domain_weight = domain_weights.get(dimension_name, 0.1)
            if domain_weight > 0.2:  # Important dimension for this domain
                learning_rate *= 1.2

            # Calculate update
            update_magnitude = (feedback_score - current_score) * learning_rate
            new_score = current_score + update_magnitude

            dimension_updates[dimension_name] = update_magnitude

            # Update expert metrics
            expert.metrics.evaluation_metrics.set_dimension(dimension_name, new_score)

        # Record learning event
        learning_event = LearningEvent(
            timestamp=datetime.now(),
            expert_id=expert.expert_id,
            task_domain=task_domain,
            dimension_updates=dimension_updates,
            update_source="human_feedback",
            confidence=feedback_confidence,
            metadata={
                "feedback_scores": feedback,
                "domain_weights": domain_weights
            }
        )

        self.learning_history.append(learning_event)
        return dimension_updates

    async def analyze_performance_trends(self, expert: Any, analysis_window_days: int = 30) -> Dict[str, Any]:
        """
        Analyze performance trends and suggest dimension adjustments.

        Returns:
            Dict containing trend analysis and suggested updates
        """
        expert_id = expert.expert_id
        cutoff_date = datetime.now() - timedelta(days=analysis_window_days)

        # Get recent learning events for this expert
        recent_events = [
            event for event in self.learning_history
            if event.expert_id == expert_id and event.timestamp >= cutoff_date
        ]

        if len(recent_events) < 5:
            return {
                "trends": {},
                "suggested_updates": {},
                "confidence": 0.0,
                "message": "Insufficient data for trend analysis"
            }

        # Analyze trends by dimension
        dimension_trends = {}
        suggested_updates = {}

        for dimension_name in get_all_dimensions():
            # Get dimension scores over time
            dimension_history = []
            timestamps = []

            for event in recent_events:
                if dimension_name in event.dimension_updates:
                    # Reconstruct score at that time
                    current_score = expert.metrics.evaluation_metrics.get_dimension(dimension_name)
                    # Approximate historical score (simplified)
                    historical_score = current_score - sum(
                        e.dimension_updates.get(dimension_name, 0)
                        for e in recent_events
                        if e.timestamp > event.timestamp
                    )
                    dimension_history.append(historical_score)
                    timestamps.append(event.timestamp)

            if len(dimension_history) >= 3:
                # Calculate trend
                scores = np.array(dimension_history)
                time_indices = np.arange(len(scores))

                # Linear regression for trend
                if len(scores) > 1:
                    trend_slope = np.polyfit(time_indices, scores, 1)[0]
                    trend_direction = "improving" if trend_slope > 0.01 else "declining" if trend_slope < -0.01 else "stable"

                    dimension_trends[dimension_name] = {
                        "slope": float(trend_slope),
                        "direction": trend_direction,
                        "recent_average": float(np.mean(scores[-3:])),
                        "volatility": float(np.std(scores))
                    }

                    # Suggest adjustments for declining trends in important dimensions
                    domain_weights = get_domain_weights("general")  # Use general as baseline
                    domain_weight = domain_weights.get(dimension_name, 0.1)

                    if trend_direction == "declining" and domain_weight > 0.1:
                        # Suggest small improvement for declining important dimensions
                        current_score = expert.metrics.evaluation_metrics.get_dimension(dimension_name)
                        suggested_improvement = min(0.1, (0.8 - current_score) * 0.2)
                        if suggested_improvement > 0.01:
                            suggested_updates[dimension_name] = suggested_improvement

        # Calculate overall confidence in analysis
        total_events = len(recent_events)
        confidence = min(1.0, total_events / 20.0)  # Full confidence with 20+ events

        return {
            "trends": dimension_trends,
            "suggested_updates": suggested_updates,
            "confidence": confidence,
            "analysis_period_days": analysis_window_days,
            "total_events_analyzed": total_events,
            "expert_id": expert_id
        }

    async def apply_trend_adjustments(self, expert: Any, trend_analysis: Dict[str, Any]) -> Dict[str, float]:
        """Apply suggested updates from trend analysis"""
        suggested_updates = trend_analysis.get("suggested_updates", {})
        confidence = trend_analysis.get("confidence", 0.0)

        if confidence < 0.3:  # Don't apply if low confidence
            return {}

        applied_updates = {}

        for dimension_name, suggested_update in suggested_updates.items():
            current_score = expert.metrics.evaluation_metrics.get_dimension(dimension_name)

            # Apply update with confidence weighting
            actual_update = suggested_update * confidence * 0.5  # Conservative application
            new_score = current_score + actual_update

            applied_updates[dimension_name] = actual_update
            expert.metrics.evaluation_metrics.set_dimension(dimension_name, new_score)

        # Record learning event
        if applied_updates:
            learning_event = LearningEvent(
                timestamp=datetime.now(),
                expert_id=expert.expert_id,
                task_domain="trend_analysis",
                dimension_updates=applied_updates,
                update_source="performance_trend",
                confidence=confidence,
                metadata=trend_analysis
            )
            self.learning_history.append(learning_event)

        return applied_updates

    def _calculate_adaptive_learning_rate(self,
                                        dimension_name: str,
                                        domain_weight: float,
                                        task_success: bool,
                                        expert_id: str) -> float:
        """Calculate adaptive learning rate based on various factors"""
        base_rate = self.learning_rate

        # Adjust based on domain importance
        importance_factor = 1.0 + domain_weight

        # Adjust based on success/failure
        outcome_factor = 1.0 if task_success else 1.5  # Learn more from failures

        # Adjust based on dimension criticality
        dim_config = get_dimension_config(dimension_name)
        criticality_factor = 1.2 if (dim_config and dim_config.critical_threshold) else 1.0

        # Adjust based on recent learning frequency
        recent_updates = len([
            event for event in self.learning_history[-50:]  # Last 50 events
            if event.expert_id == expert_id and dimension_name in event.dimension_updates
        ])

        frequency_factor = max(0.5, 1.0 - recent_updates * 0.02)  # Diminishing returns

        adaptive_rate = base_rate * importance_factor * outcome_factor * criticality_factor * frequency_factor

        return max(self.min_learning_rate, min(self.max_learning_rate, adaptive_rate))

    def _get_expert_history(self, expert_id: str) -> Dict[str, Any]:
        """Get historical data for an expert for measurement context"""
        expert_events = [event for event in self.learning_history if event.expert_id == expert_id]

        # Build history by dimension
        history = {}
        for dimension_name in get_all_dimensions():
            dimension_scores = []
            processing_times = []

            for event in expert_events[-50:]:  # Last 50 events
                if dimension_name in event.dimension_updates:
                    # This is simplified - in full implementation would track actual scores
                    dimension_scores.append(0.7)  # Placeholder

                if "processing_time_ms" in event.metadata:
                    processing_times.append(event.metadata["processing_time_ms"])

            if dimension_scores:
                history[f"{dimension_name}_history"] = dimension_scores
            if processing_times:
                history["processing_time_history"] = processing_times

        return history

    async def get_learning_insights(self, expert_id: Optional[str] = None, days: int = 30) -> Dict[str, Any]:
        """Get insights about the learning process"""
        cutoff_date = datetime.now() - timedelta(days=days)

        if expert_id:
            events = [e for e in self.learning_history if e.expert_id == expert_id and e.timestamp >= cutoff_date]
        else:
            events = [e for e in self.learning_history if e.timestamp >= cutoff_date]

        if not events:
            return {"insights": [], "total_events": 0}

        insights = []

        # Learning source distribution
        source_counts = {}
        for event in events:
            source_counts[event.update_source] = source_counts.get(event.update_source, 0) + 1

        insights.append({
            "type": "learning_sources",
            "data": source_counts,
            "message": f"Learning events by source: {source_counts}"
        })

        # Most updated dimensions
        dimension_updates = {}
        for event in events:
            for dim_name, update in event.dimension_updates.items():
                if dim_name not in dimension_updates:
                    dimension_updates[dim_name] = []
                dimension_updates[dim_name].append(abs(update))

        avg_updates = {
            dim: np.mean(updates) for dim, updates in dimension_updates.items()
            if len(updates) > 0
        }

        top_updated = sorted(avg_updates.items(), key=lambda x: x[1], reverse=True)[:5]

        insights.append({
            "type": "most_updated_dimensions",
            "data": top_updated,
            "message": f"Dimensions with most learning activity: {[dim for dim, _ in top_updated]}"
        })

        # Learning velocity by domain
        domain_learning = {}
        for event in events:
            domain = event.task_domain
            if domain not in domain_learning:
                domain_learning[domain] = []
            total_update = sum(abs(u) for u in event.dimension_updates.values())
            domain_learning[domain].append(total_update)

        domain_velocity = {
            domain: np.mean(updates) for domain, updates in domain_learning.items()
            if len(updates) > 0
        }

        insights.append({
            "type": "domain_learning_velocity",
            "data": domain_velocity,
            "message": f"Learning velocity by domain: {domain_velocity}"
        })

        return {
            "insights": insights,
            "total_events": len(events),
            "period_days": days,
            "expert_id": expert_id
        }

    def get_learning_stats(self) -> Dict[str, Any]:
        """Get overall learning system statistics"""
        total_events = len(self.learning_history)

        if total_events == 0:
            return {"total_events": 0, "message": "No learning events recorded"}

        # Recent activity
        recent_cutoff = datetime.now() - timedelta(days=7)
        recent_events = [e for e in self.learning_history if e.timestamp >= recent_cutoff]

        # Unique experts
        unique_experts = len(set(e.expert_id for e in self.learning_history))

        # Average updates per dimension
        all_dimensions = get_all_dimensions()
        dimension_activity = {dim: 0 for dim in all_dimensions}

        for event in self.learning_history:
            for dim_name in event.dimension_updates:
                if dim_name in dimension_activity:
                    dimension_activity[dim_name] += 1

        return {
            "total_events": total_events,
            "recent_events_7_days": len(recent_events),
            "unique_experts": unique_experts,
            "dimension_activity": dimension_activity,
            "learning_rate": self.learning_rate,
            "human_feedback_weight": self.human_feedback_weight,
            "events_per_expert": total_events / max(1, unique_experts)
        }