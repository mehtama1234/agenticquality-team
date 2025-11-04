"""
Dynamic Adjustment Engine
=========================

Intelligent system for automatic workflow adjustments based on quality insights.
Implements adaptive responses to quality degradation, efficiency issues, and drift.
"""

import asyncio
from typing import Dict, Any, List, Optional, Tuple, Set
from collections import defaultdict, deque
from datetime import datetime, timedelta
from enum import Enum
import json
import uuid
from dataclasses import dataclass, field

from .agents.base_quality_agent import QualityInsight
from .alert_manager import Alert, AlertSeverity, AlertCategory


class AdjustmentType(Enum):
    """Types of adjustments that can be made"""
    THRESHOLD_ADJUSTMENT = "threshold_adjustment"
    WORKFLOW_MODIFICATION = "workflow_modification"
    RESOURCE_REALLOCATION = "resource_reallocation"
    TRAINING_INTERVENTION = "training_intervention"
    QUALITY_GATE_ADJUSTMENT = "quality_gate_adjustment"
    NOTIFICATION_TUNING = "notification_tuning"
    PROCESS_OPTIMIZATION = "process_optimization"


class AdjustmentStatus(Enum):
    """Status of adjustments"""
    PROPOSED = "proposed"
    APPROVED = "approved"
    IMPLEMENTED = "implemented"
    MONITORING = "monitoring"
    SUCCESSFUL = "successful"
    FAILED = "failed"
    ROLLED_BACK = "rolled_back"


@dataclass
class AdjustmentRule:
    """Rule for automatic adjustments"""
    rule_id: str
    name: str
    description: str
    trigger_conditions: Dict[str, Any]
    adjustment_type: AdjustmentType
    adjustment_parameters: Dict[str, Any]
    confidence_threshold: float = 0.8
    auto_approve: bool = False
    rollback_conditions: Dict[str, Any] = field(default_factory=dict)
    max_adjustments_per_day: int = 5
    enabled: bool = True


@dataclass
class Adjustment:
    """An adjustment instance"""
    adjustment_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    rule_id: str = ""
    adjustment_type: AdjustmentType = AdjustmentType.THRESHOLD_ADJUSTMENT
    status: AdjustmentStatus = AdjustmentStatus.PROPOSED

    title: str = ""
    description: str = ""
    rationale: str = ""

    target_entities: List[str] = field(default_factory=list)
    parameters: Dict[str, Any] = field(default_factory=dict)
    expected_impact: Dict[str, Any] = field(default_factory=dict)

    triggered_by: str = ""  # Alert ID or insight ID
    trigger_data: Dict[str, Any] = field(default_factory=dict)

    created_at: datetime = field(default_factory=datetime.now)
    approved_at: Optional[datetime] = None
    implemented_at: Optional[datetime] = None
    monitoring_until: Optional[datetime] = None

    before_metrics: Dict[str, float] = field(default_factory=dict)
    after_metrics: Dict[str, float] = field(default_factory=dict)

    confidence_score: float = 0.0
    risk_score: float = 0.0

    def to_dict(self) -> Dict[str, Any]:
        """Convert adjustment to dictionary"""
        return {
            "adjustment_id": self.adjustment_id,
            "rule_id": self.rule_id,
            "adjustment_type": self.adjustment_type.value,
            "status": self.status.value,
            "title": self.title,
            "description": self.description,
            "rationale": self.rationale,
            "target_entities": self.target_entities,
            "parameters": self.parameters,
            "expected_impact": self.expected_impact,
            "triggered_by": self.triggered_by,
            "trigger_data": self.trigger_data,
            "created_at": self.created_at.isoformat(),
            "approved_at": self.approved_at.isoformat() if self.approved_at else None,
            "implemented_at": self.implemented_at.isoformat() if self.implemented_at else None,
            "monitoring_until": self.monitoring_until.isoformat() if self.monitoring_until else None,
            "before_metrics": self.before_metrics,
            "after_metrics": self.after_metrics,
            "confidence_score": self.confidence_score,
            "risk_score": self.risk_score
        }


class DynamicAdjustmentEngineForQualityOptimization:
    """
    Dynamic adjustment engine that:
    - Analyzes quality insights and alerts
    - Proposes automatic adjustments
    - Implements approved adjustments
    - Monitors adjustment effectiveness
    - Rolls back failed adjustments
    """

    def __init__(self):
        self.adjustment_rules: Dict[str, AdjustmentRule] = {}
        self.pending_adjustments: Dict[str, Adjustment] = {}
        self.active_adjustments: Dict[str, Adjustment] = {}
        self.adjustment_history: deque = deque(maxlen=500)

        # Monitoring and effectiveness tracking
        self.effectiveness_tracker: Dict[str, Dict[str, Any]] = defaultdict(dict)
        self.adjustment_counters: Dict[str, int] = defaultdict(int)

        # Safety mechanisms
        self.max_concurrent_adjustments = 3
        self.adjustment_cooldown_hours = 2
        self.risk_threshold = 0.7

        # Performance metrics
        self.metrics = {
            "adjustments_proposed": 0,
            "adjustments_implemented": 0,
            "adjustments_successful": 0,
            "adjustments_rolled_back": 0,
            "average_effectiveness_score": 0.0,
            "auto_approval_rate": 0.0
        }

        # Initialize default adjustment rules
        self._initialize_default_rules()

    async def process_quality_insights(self, insights: List[QualityInsight]) -> List[Adjustment]:
        """
        Process quality insights and propose adjustments.

        Args:
            insights: List of quality insights

        Returns:
            List of proposed adjustments
        """
        proposed_adjustments = []

        for insight in insights:
            try:
                # Analyze insight for adjustment opportunities
                adjustments = await self._analyze_insight_for_adjustments(insight)
                proposed_adjustments.extend(adjustments)

            except Exception as e:
                print(f"Error processing insight {insight.insight_id}: {str(e)}")
                continue

        # Process alerts from insights
        for insight in insights:
            if hasattr(insight, 'alerts') and insight.alerts:
                for alert_data in insight.alerts:
                    try:
                        alert_adjustments = await self._analyze_alert_for_adjustments(insight, alert_data)
                        proposed_adjustments.extend(alert_adjustments)
                    except Exception as e:
                        print(f"Error processing alert: {str(e)}")
                        continue

        # Filter and prioritize adjustments
        filtered_adjustments = await self._filter_and_prioritize_adjustments(proposed_adjustments)

        # Process each proposed adjustment
        for adjustment in filtered_adjustments:
            await self._process_proposed_adjustment(adjustment)

        # Check for automatic approvals
        await self._check_automatic_approvals()

        # Monitor existing adjustments
        await self._monitor_active_adjustments()

        return filtered_adjustments

    async def _analyze_insight_for_adjustments(self, insight: QualityInsight) -> List[Adjustment]:
        """Analyze quality insight for potential adjustments"""

        adjustments = []

        # Check each adjustment rule
        for rule in self.adjustment_rules.values():
            if not rule.enabled:
                continue

            # Check if insight triggers this rule
            if await self._insight_matches_rule_conditions(insight, rule):
                adjustment = await self._create_adjustment_from_rule(insight, rule)
                if adjustment:
                    adjustments.append(adjustment)

        return adjustments

    async def _analyze_alert_for_adjustments(self, insight: QualityInsight, alert_data: Dict[str, Any]) -> List[Adjustment]:
        """Analyze alert for potential adjustments"""

        adjustments = []
        alert_type = alert_data.get("type", "")
        severity = alert_data.get("severity", "medium")

        # Map alert types to potential adjustments
        if alert_type == "critical_accuracy_drop":
            adjustments.extend(await self._handle_accuracy_drop(insight, alert_data))

        elif alert_type == "critical_consistency_drop":
            adjustments.extend(await self._handle_consistency_drop(insight, alert_data))

        elif alert_type == "critical_efficiency_drop":
            adjustments.extend(await self._handle_efficiency_drop(insight, alert_data))

        elif alert_type == "high_behavioral_anomalies":
            adjustments.extend(await self._handle_behavioral_anomalies(insight, alert_data))

        elif alert_type == "critical_drift_detected":
            adjustments.extend(await self._handle_drift_detection(insight, alert_data))

        return adjustments

    async def _handle_accuracy_drop(self, insight: QualityInsight, alert_data: Dict[str, Any]) -> List[Adjustment]:
        """Handle accuracy drop with targeted adjustments"""

        adjustments = []

        # Threshold adjustment
        if insight.quality_score < 0.6:
            adjustments.append(Adjustment(
                adjustment_type=AdjustmentType.THRESHOLD_ADJUSTMENT,
                title="Lower Quality Threshold Temporarily",
                description="Temporarily lower quality thresholds to prevent workflow blockage",
                rationale=f"Accuracy dropped to {insight.quality_score:.2f}, temporarily lowering thresholds",
                target_entities=list(set(insight.analysis_context.get("projects", []))),
                parameters={
                    "original_threshold": 0.8,
                    "new_threshold": 0.7,
                    "duration_hours": 24
                },
                expected_impact={
                    "workflow_continuity": "improved",
                    "temporary_quality_reduction": "acceptable"
                },
                triggered_by=insight.insight_id,
                trigger_data=alert_data,
                confidence_score=0.8,
                risk_score=0.3
            ))

        # Training intervention
        if "annotators" in insight.analysis_context.get("signal_sources", []):
            adjustments.append(Adjustment(
                adjustment_type=AdjustmentType.TRAINING_INTERVENTION,
                title="Accuracy Training Intervention",
                description="Trigger targeted training for low-performing annotators",
                rationale="Accuracy issues detected, require immediate training intervention",
                target_entities=insight.analysis_context.get("signal_sources", []),
                parameters={
                    "training_type": "accuracy_focused",
                    "urgency": "high",
                    "estimated_duration_hours": 4
                },
                expected_impact={
                    "accuracy_improvement": "high",
                    "short_term_productivity_loss": "moderate"
                },
                triggered_by=insight.insight_id,
                trigger_data=alert_data,
                confidence_score=0.9,
                risk_score=0.2
            ))

        return adjustments

    async def _handle_consistency_drop(self, insight: QualityInsight, alert_data: Dict[str, Any]) -> List[Adjustment]:
        """Handle consistency drop with workflow modifications"""

        adjustments = []

        # Add additional review step
        adjustments.append(Adjustment(
            adjustment_type=AdjustmentType.WORKFLOW_MODIFICATION,
            title="Add Consistency Review Step",
            description="Add additional review step to catch consistency issues",
            rationale=f"Consistency score dropped to {insight.quality_score:.2f}",
            target_entities=list(set(insight.analysis_context.get("projects", []))),
            parameters={
                "review_type": "consistency_check",
                "sample_rate": 0.3,
                "reviewer_assignment": "senior_annotators"
            },
            expected_impact={
                "consistency_improvement": "high",
                "workflow_slowdown": "moderate"
            },
            triggered_by=insight.insight_id,
            trigger_data=alert_data,
            confidence_score=0.85,
            risk_score=0.4
        ))

        return adjustments

    async def _handle_efficiency_drop(self, insight: QualityInsight, alert_data: Dict[str, Any]) -> List[Adjustment]:
        """Handle efficiency drop with process optimization"""

        adjustments = []

        # Process optimization
        adjustments.append(Adjustment(
            adjustment_type=AdjustmentType.PROCESS_OPTIMIZATION,
            title="Optimize Workflow Process",
            description="Optimize workflow to improve efficiency",
            rationale=f"Efficiency issues detected with score {insight.quality_score:.2f}",
            target_entities=list(set(insight.analysis_context.get("projects", []))),
            parameters={
                "optimization_type": "bottleneck_removal",
                "parallel_processing": True,
                "batch_size_adjustment": True
            },
            expected_impact={
                "efficiency_improvement": "high",
                "resource_utilization": "improved"
            },
            triggered_by=insight.insight_id,
            trigger_data=alert_data,
            confidence_score=0.75,
            risk_score=0.3
        ))

        # Resource reallocation
        if insight.quality_score < 0.5:
            adjustments.append(Adjustment(
                adjustment_type=AdjustmentType.RESOURCE_REALLOCATION,
                title="Reallocate Resources",
                description="Reallocate resources to address efficiency bottlenecks",
                rationale="Critical efficiency drop requires resource reallocation",
                target_entities=list(set(insight.analysis_context.get("signal_sources", []))),
                parameters={
                    "reallocation_type": "load_balancing",
                    "priority_boost": True,
                    "additional_resources": 0.2
                },
                expected_impact={
                    "efficiency_recovery": "high",
                    "cost_increase": "moderate"
                },
                triggered_by=insight.insight_id,
                trigger_data=alert_data,
                confidence_score=0.7,
                risk_score=0.5
            ))

        return adjustments

    async def _handle_behavioral_anomalies(self, insight: QualityInsight, alert_data: Dict[str, Any]) -> List[Adjustment]:
        """Handle behavioral anomalies with interventions"""

        adjustments = []

        # Notification tuning
        adjustments.append(Adjustment(
            adjustment_type=AdjustmentType.NOTIFICATION_TUNING,
            title="Increase Monitoring Frequency",
            description="Increase monitoring frequency for behavioral anomalies",
            rationale="Behavioral anomalies detected, need closer monitoring",
            target_entities=list(set(insight.analysis_context.get("signal_sources", []))),
            parameters={
                "monitoring_frequency": "increased",
                "alert_sensitivity": "high",
                "intervention_threshold": 0.6
            },
            expected_impact={
                "early_detection": "improved",
                "intervention_speed": "faster"
            },
            triggered_by=insight.insight_id,
            trigger_data=alert_data,
            confidence_score=0.8,
            risk_score=0.2
        ))

        return adjustments

    async def _handle_drift_detection(self, insight: QualityInsight, alert_data: Dict[str, Any]) -> List[Adjustment]:
        """Handle drift detection with adaptive measures"""

        adjustments = []

        # Quality gate adjustment
        adjustments.append(Adjustment(
            adjustment_type=AdjustmentType.QUALITY_GATE_ADJUSTMENT,
            title="Adapt Quality Gates for Drift",
            description="Adjust quality gates to account for detected drift",
            rationale="Drift detected, quality gates need adaptation",
            target_entities=list(set(insight.analysis_context.get("projects", []))),
            parameters={
                "gate_adjustment_type": "drift_adaptive",
                "adaptation_factor": 0.9,
                "monitoring_period_days": 7
            },
            expected_impact={
                "drift_accommodation": "good",
                "quality_maintenance": "preserved"
            },
            triggered_by=insight.insight_id,
            trigger_data=alert_data,
            confidence_score=0.75,
            risk_score=0.4
        ))

        return adjustments

    async def _insight_matches_rule_conditions(self, insight: QualityInsight, rule: AdjustmentRule) -> bool:
        """Check if insight matches rule trigger conditions"""

        conditions = rule.trigger_conditions

        # Check quality score threshold
        if "quality_score_threshold" in conditions:
            if insight.quality_score >= conditions["quality_score_threshold"]:
                return False

        # Check confidence threshold
        if "confidence_threshold" in conditions:
            if insight.confidence_score < conditions["confidence_threshold"]:
                return False

        # Check agent type
        if "agent_types" in conditions:
            if insight.agent_name not in conditions["agent_types"]:
                return False

        # Check specific metrics
        if "metrics" in conditions:
            for metric_name, threshold in conditions["metrics"].items():
                metric_value = insight.metrics.get(metric_name)
                if metric_value is None or metric_value >= threshold:
                    return False

        return True

    async def _create_adjustment_from_rule(self, insight: QualityInsight, rule: AdjustmentRule) -> Optional[Adjustment]:
        """Create adjustment from matching rule"""

        try:
            adjustment = Adjustment(
                rule_id=rule.rule_id,
                adjustment_type=rule.adjustment_type,
                title=rule.name,
                description=rule.description,
                rationale=f"Triggered by rule: {rule.name}",
                target_entities=list(set(insight.analysis_context.get("projects", []))),
                parameters=rule.adjustment_parameters.copy(),
                triggered_by=insight.insight_id,
                trigger_data={"rule_triggered": rule.rule_id},
                confidence_score=insight.confidence_score
            )

            # Calculate risk score
            adjustment.risk_score = await self._calculate_risk_score(adjustment, insight)

            return adjustment

        except Exception as e:
            print(f"Error creating adjustment from rule {rule.rule_id}: {str(e)}")
            return None

    async def _filter_and_prioritize_adjustments(self, adjustments: List[Adjustment]) -> List[Adjustment]:
        """Filter and prioritize proposed adjustments"""

        filtered = []

        for adjustment in adjustments:
            # Check daily limits
            today = datetime.now().date()
            daily_count = sum(1 for a in self.adjustment_history
                            if datetime.fromisoformat(a["created_at"].replace('Z', '+00:00')).date() == today
                            and a["adjustment_type"] == adjustment.adjustment_type.value)

            rule = self.adjustment_rules.get(adjustment.rule_id)
            max_daily = rule.max_adjustments_per_day if rule else 5

            if daily_count >= max_daily:
                continue

            # Check cooldown
            if await self._is_in_cooldown(adjustment):
                continue

            # Check risk threshold
            if adjustment.risk_score > self.risk_threshold:
                continue

            # Check concurrent adjustments limit
            if len(self.active_adjustments) >= self.max_concurrent_adjustments:
                continue

            filtered.append(adjustment)

        # Sort by priority (confidence_score - risk_score)
        filtered.sort(key=lambda a: a.confidence_score - a.risk_score, reverse=True)

        return filtered

    async def _process_proposed_adjustment(self, adjustment: Adjustment) -> None:
        """Process a proposed adjustment"""

        # Store in pending adjustments
        self.pending_adjustments[adjustment.adjustment_id] = adjustment

        # Log proposal
        print(f"Proposed adjustment: {adjustment.title} (confidence: {adjustment.confidence_score:.2f}, risk: {adjustment.risk_score:.2f})")

        self.metrics["adjustments_proposed"] += 1

    async def _check_automatic_approvals(self) -> None:
        """Check for adjustments that can be automatically approved"""

        for adjustment_id, adjustment in list(self.pending_adjustments.items()):
            rule = self.adjustment_rules.get(adjustment.rule_id)

            if (rule and rule.auto_approve and
                adjustment.confidence_score >= rule.confidence_threshold and
                adjustment.risk_score <= 0.3):

                await self._approve_adjustment(adjustment_id, "system_auto_approval")

    async def approve_adjustment(self, adjustment_id: str, approver: str) -> bool:
        """Manually approve an adjustment"""
        return await self._approve_adjustment(adjustment_id, approver)

    async def _approve_adjustment(self, adjustment_id: str, approver: str) -> bool:
        """Approve an adjustment"""

        adjustment = self.pending_adjustments.get(adjustment_id)
        if not adjustment:
            return False

        adjustment.status = AdjustmentStatus.APPROVED
        adjustment.approved_at = datetime.now()
        adjustment.parameters["approved_by"] = approver

        # Move to active adjustments
        self.active_adjustments[adjustment_id] = adjustment
        del self.pending_adjustments[adjustment_id]

        # Implement the adjustment
        await self._implement_adjustment(adjustment)

        return True

    async def _implement_adjustment(self, adjustment: Adjustment) -> None:
        """Implement an approved adjustment"""

        try:
            # Capture before metrics
            adjustment.before_metrics = await self._capture_current_metrics(adjustment)

            # Implement based on adjustment type
            success = False

            if adjustment.adjustment_type == AdjustmentType.THRESHOLD_ADJUSTMENT:
                success = await self._implement_threshold_adjustment(adjustment)

            elif adjustment.adjustment_type == AdjustmentType.WORKFLOW_MODIFICATION:
                success = await self._implement_workflow_modification(adjustment)

            elif adjustment.adjustment_type == AdjustmentType.RESOURCE_REALLOCATION:
                success = await self._implement_resource_reallocation(adjustment)

            elif adjustment.adjustment_type == AdjustmentType.TRAINING_INTERVENTION:
                success = await self._implement_training_intervention(adjustment)

            elif adjustment.adjustment_type == AdjustmentType.QUALITY_GATE_ADJUSTMENT:
                success = await self._implement_quality_gate_adjustment(adjustment)

            elif adjustment.adjustment_type == AdjustmentType.NOTIFICATION_TUNING:
                success = await self._implement_notification_tuning(adjustment)

            elif adjustment.adjustment_type == AdjustmentType.PROCESS_OPTIMIZATION:
                success = await self._implement_process_optimization(adjustment)

            if success:
                adjustment.status = AdjustmentStatus.IMPLEMENTED
                adjustment.implemented_at = datetime.now()
                adjustment.monitoring_until = datetime.now() + timedelta(hours=24)  # Default monitoring period

                print(f"Successfully implemented adjustment: {adjustment.title}")
                self.metrics["adjustments_implemented"] += 1

            else:
                adjustment.status = AdjustmentStatus.FAILED
                print(f"Failed to implement adjustment: {adjustment.title}")

        except Exception as e:
            adjustment.status = AdjustmentStatus.FAILED
            print(f"Error implementing adjustment {adjustment.adjustment_id}: {str(e)}")

    async def _monitor_active_adjustments(self) -> None:
        """Monitor active adjustments for effectiveness"""

        now = datetime.now()

        for adjustment_id, adjustment in list(self.active_adjustments.items()):
            if adjustment.status == AdjustmentStatus.IMPLEMENTED:
                # Check if monitoring period is over
                if adjustment.monitoring_until and now > adjustment.monitoring_until:
                    await self._evaluate_adjustment_effectiveness(adjustment)

                # Check for rollback conditions
                elif await self._should_rollback_adjustment(adjustment):
                    await self._rollback_adjustment(adjustment)

    async def _evaluate_adjustment_effectiveness(self, adjustment: Adjustment) -> None:
        """Evaluate the effectiveness of an adjustment"""

        try:
            # Capture after metrics
            adjustment.after_metrics = await self._capture_current_metrics(adjustment)

            # Calculate effectiveness score
            effectiveness_score = await self._calculate_effectiveness_score(adjustment)

            # Update adjustment status
            if effectiveness_score >= 0.7:
                adjustment.status = AdjustmentStatus.SUCCESSFUL
                self.metrics["adjustments_successful"] += 1
            else:
                adjustment.status = AdjustmentStatus.FAILED

            # Store in history
            self.adjustment_history.append(adjustment.to_dict())

            # Remove from active adjustments
            del self.active_adjustments[adjustment.adjustment_id]

            # Update effectiveness tracking
            self._update_effectiveness_metrics(effectiveness_score)

            print(f"Adjustment {adjustment.title} completed with effectiveness score: {effectiveness_score:.2f}")

        except Exception as e:
            print(f"Error evaluating adjustment {adjustment.adjustment_id}: {str(e)}")

    async def _should_rollback_adjustment(self, adjustment: Adjustment) -> bool:
        """Check if adjustment should be rolled back"""

        rule = self.adjustment_rules.get(adjustment.rule_id)
        if not rule or not rule.rollback_conditions:
            return False

        # Check rollback conditions
        current_metrics = await self._capture_current_metrics(adjustment)

        for metric_name, threshold in rule.rollback_conditions.items():
            current_value = current_metrics.get(metric_name)
            if current_value is not None and current_value < threshold:
                return True

        return False

    async def _rollback_adjustment(self, adjustment: Adjustment) -> None:
        """Rollback an adjustment"""

        try:
            # Implement rollback based on adjustment type
            rollback_success = await self._implement_rollback(adjustment)

            if rollback_success:
                adjustment.status = AdjustmentStatus.ROLLED_BACK
                self.metrics["adjustments_rolled_back"] += 1
                print(f"Successfully rolled back adjustment: {adjustment.title}")
            else:
                print(f"Failed to rollback adjustment: {adjustment.title}")

            # Move to history
            self.adjustment_history.append(adjustment.to_dict())
            del self.active_adjustments[adjustment.adjustment_id]

        except Exception as e:
            print(f"Error rolling back adjustment {adjustment.adjustment_id}: {str(e)}")

    async def _capture_current_metrics(self, adjustment: Adjustment) -> Dict[str, float]:
        """Capture current metrics for adjustment evaluation"""

        # This would integrate with actual metric collection systems
        # For now, return mock metrics
        return {
            "quality_score": 0.8,
            "efficiency_score": 0.75,
            "consistency_score": 0.85,
            "user_satisfaction": 0.9
        }

    async def _calculate_effectiveness_score(self, adjustment: Adjustment) -> float:
        """Calculate the effectiveness score of an adjustment"""

        before_metrics = adjustment.before_metrics
        after_metrics = adjustment.after_metrics

        if not before_metrics or not after_metrics:
            return 0.5

        # Calculate improvement across metrics
        improvements = []

        for metric_name in before_metrics:
            if metric_name in after_metrics:
                before_value = before_metrics[metric_name]
                after_value = after_metrics[metric_name]

                if before_value > 0:
                    improvement = (after_value - before_value) / before_value
                    improvements.append(improvement)

        if not improvements:
            return 0.5

        # Average improvement, clamped to [0, 1]
        avg_improvement = sum(improvements) / len(improvements)
        effectiveness_score = max(0.0, min(1.0, 0.5 + avg_improvement))

        return effectiveness_score

    async def _calculate_risk_score(self, adjustment: Adjustment, insight: QualityInsight) -> float:
        """Calculate risk score for an adjustment"""

        risk_factors = []

        # Base risk by adjustment type
        type_risks = {
            AdjustmentType.THRESHOLD_ADJUSTMENT: 0.2,
            AdjustmentType.WORKFLOW_MODIFICATION: 0.5,
            AdjustmentType.RESOURCE_REALLOCATION: 0.6,
            AdjustmentType.TRAINING_INTERVENTION: 0.3,
            AdjustmentType.QUALITY_GATE_ADJUSTMENT: 0.4,
            AdjustmentType.NOTIFICATION_TUNING: 0.1,
            AdjustmentType.PROCESS_OPTIMIZATION: 0.7
        }

        base_risk = type_risks.get(adjustment.adjustment_type, 0.5)
        risk_factors.append(base_risk)

        # Risk based on confidence
        confidence_risk = 1.0 - insight.confidence_score
        risk_factors.append(confidence_risk * 0.5)

        # Risk based on scope
        scope_risk = min(1.0, len(adjustment.target_entities) / 10.0) * 0.3
        risk_factors.append(scope_risk)

        # Calculate overall risk
        overall_risk = sum(risk_factors) / len(risk_factors)

        return min(1.0, overall_risk)

    async def _is_in_cooldown(self, adjustment: Adjustment) -> bool:
        """Check if adjustment type is in cooldown period"""

        cutoff_time = datetime.now() - timedelta(hours=self.adjustment_cooldown_hours)

        # Check recent adjustments of same type for same targets
        for historical_adjustment in self.adjustment_history:
            hist_time = datetime.fromisoformat(historical_adjustment["created_at"].replace('Z', '+00:00'))
            hist_type = historical_adjustment["adjustment_type"]
            hist_targets = set(historical_adjustment["target_entities"])

            if (hist_time > cutoff_time and
                hist_type == adjustment.adjustment_type.value and
                hist_targets.intersection(set(adjustment.target_entities))):
                return True

        return False

    def _update_effectiveness_metrics(self, effectiveness_score: float) -> None:
        """Update effectiveness metrics"""

        current_avg = self.metrics["average_effectiveness_score"]
        implemented_count = self.metrics["adjustments_implemented"]

        if implemented_count == 1:
            self.metrics["average_effectiveness_score"] = effectiveness_score
        else:
            weight = 1.0 / implemented_count
            self.metrics["average_effectiveness_score"] = (
                (1 - weight) * current_avg + weight * effectiveness_score
            )

    def _initialize_default_rules(self) -> None:
        """Initialize default adjustment rules"""

        default_rules = [
            AdjustmentRule(
                rule_id="accuracy_threshold_adjustment",
                name="Accuracy Threshold Adjustment",
                description="Adjust thresholds when accuracy drops critically",
                trigger_conditions={
                    "quality_score_threshold": 0.6,
                    "agent_types": ["accuracy_analysis_agent"]
                },
                adjustment_type=AdjustmentType.THRESHOLD_ADJUSTMENT,
                adjustment_parameters={
                    "threshold_reduction": 0.1,
                    "duration_hours": 24
                },
                confidence_threshold=0.8,
                auto_approve=True
            ),
            AdjustmentRule(
                rule_id="training_intervention_rule",
                name="Training Intervention",
                description="Trigger training when quality issues are detected",
                trigger_conditions={
                    "quality_score_threshold": 0.7,
                    "confidence_threshold": 0.8
                },
                adjustment_type=AdjustmentType.TRAINING_INTERVENTION,
                adjustment_parameters={
                    "training_type": "quality_focused",
                    "urgency": "medium"
                },
                confidence_threshold=0.85,
                auto_approve=False
            ),
            AdjustmentRule(
                rule_id="workflow_optimization_rule",
                name="Workflow Optimization",
                description="Optimize workflow when efficiency drops",
                trigger_conditions={
                    "quality_score_threshold": 0.6,
                    "agent_types": ["efficiency_analysis_agent"]
                },
                adjustment_type=AdjustmentType.PROCESS_OPTIMIZATION,
                adjustment_parameters={
                    "optimization_type": "efficiency_focused"
                },
                confidence_threshold=0.75,
                auto_approve=False
            )
        ]

        for rule in default_rules:
            self.adjustment_rules[rule.rule_id] = rule

    # Implementation methods for different adjustment types
    async def _implement_threshold_adjustment(self, adjustment: Adjustment) -> bool:
        """Implement threshold adjustment"""
        print(f"Implementing threshold adjustment: {adjustment.parameters}")
        return True

    async def _implement_workflow_modification(self, adjustment: Adjustment) -> bool:
        """Implement workflow modification"""
        print(f"Implementing workflow modification: {adjustment.parameters}")
        return True

    async def _implement_resource_reallocation(self, adjustment: Adjustment) -> bool:
        """Implement resource reallocation"""
        print(f"Implementing resource reallocation: {adjustment.parameters}")
        return True

    async def _implement_training_intervention(self, adjustment: Adjustment) -> bool:
        """Implement training intervention"""
        print(f"Implementing training intervention: {adjustment.parameters}")
        return True

    async def _implement_quality_gate_adjustment(self, adjustment: Adjustment) -> bool:
        """Implement quality gate adjustment"""
        print(f"Implementing quality gate adjustment: {adjustment.parameters}")
        return True

    async def _implement_notification_tuning(self, adjustment: Adjustment) -> bool:
        """Implement notification tuning"""
        print(f"Implementing notification tuning: {adjustment.parameters}")
        return True

    async def _implement_process_optimization(self, adjustment: Adjustment) -> bool:
        """Implement process optimization"""
        print(f"Implementing process optimization: {adjustment.parameters}")
        return True

    async def _implement_rollback(self, adjustment: Adjustment) -> bool:
        """Implement adjustment rollback"""
        print(f"Rolling back adjustment: {adjustment.title}")
        return True

    async def get_adjustment_statistics(self) -> Dict[str, Any]:
        """Get adjustment statistics"""

        return {
            "pending_adjustments": len(self.pending_adjustments),
            "active_adjustments": len(self.active_adjustments),
            "total_proposed": self.metrics["adjustments_proposed"],
            "total_implemented": self.metrics["adjustments_implemented"],
            "total_successful": self.metrics["adjustments_successful"],
            "total_rolled_back": self.metrics["adjustments_rolled_back"],
            "success_rate": self.metrics["adjustments_successful"] / max(1, self.metrics["adjustments_implemented"]),
            "average_effectiveness": self.metrics["average_effectiveness_score"],
            "auto_approval_rate": self.metrics["auto_approval_rate"]
        }