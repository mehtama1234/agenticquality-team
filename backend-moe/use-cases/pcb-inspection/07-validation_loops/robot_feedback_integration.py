"""
🔧 Robot Feedback Integration
Processes real-time feedback from production line robots to improve annotation quality
"""

import json
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
from enum import Enum
import numpy as np

from ..config import (
    ROBOT_FEEDBACK_CONFIG, PERFORMANCE_TARGETS,
    calculate_defect_cost, CRITICAL_DEFECTS
)

class ReworkResult(Enum):
    SUCCESS = "success"
    FAILED = "failed"
    PARTIAL = "partial"
    DAMAGE = "damage"
    IMPOSSIBLE = "impossible"

@dataclass
class RobotFeedback:
    """Feedback from production line robot"""
    board_id: str
    timestamp: datetime
    annotation_id: str
    annotator_id: str
    ai_agent_id: Optional[str]

    # Rework attempts
    rework_attempted: bool
    rework_result: Optional[ReworkResult]
    rework_details: Dict

    # Defect outcomes
    defects_confirmed: List[str]
    defects_false_positive: List[str]
    defects_missed: List[Dict]  # Found by robot or downstream

    # Production impact
    line_stopped: bool
    stop_duration_seconds: Optional[float]
    production_impact_cost: float

@dataclass
class PerformanceUpdate:
    """Performance metric update based on feedback"""
    entity_id: str  # Annotator or AI agent ID
    entity_type: str  # "annotator" or "ai_agent"
    metric: str
    old_value: float
    new_value: float
    adjustment: float
    reason: str

class RobotFeedbackProcessor:
    """
    Processes robot feedback to improve annotation system

    Responsibilities:
    - Track robot rework success/failure
    - Identify annotation errors (false positives/negatives)
    - Adjust annotator and AI weights
    - Update defect models
    - Generate alerts for systemic issues
    """

    def __init__(self):
        self.feedback_config = ROBOT_FEEDBACK_CONFIG
        self.performance_targets = PERFORMANCE_TARGETS
        self.feedback_history = []
        self.performance_metrics = self._initialize_metrics()
        self.alert_thresholds = self.feedback_config["alert_thresholds"]

    def _initialize_metrics(self) -> Dict:
        """Initialize performance tracking metrics"""
        return {
            "annotators": {},  # Per-annotator metrics
            "ai_agents": {},   # Per-AI agent metrics
            "defect_models": {},  # Per defect type metrics
            "production_metrics": {
                "false_stops": 0,
                "missed_critical": 0,
                "rework_success_rate": 0.0,
                "line_efficiency": 1.0
            }
        }

    def process_feedback(self, feedback: RobotFeedback) -> Dict:
        """
        Process single robot feedback event

        Args:
            feedback: Robot feedback from production line

        Returns:
            Dictionary with updates and alerts
        """
        result = {
            "feedback_id": f"FB_{feedback.board_id}_{feedback.timestamp}",
            "performance_updates": [],
            "alerts": [],
            "model_updates": [],
            "training_data": []
        }

        # Store feedback
        self.feedback_history.append(feedback)

        # Process based on outcome type
        if feedback.defects_false_positive:
            updates = self._process_false_positives(feedback)
            result["performance_updates"].extend(updates)

        if feedback.defects_missed:
            updates = self._process_missed_defects(feedback)
            result["performance_updates"].extend(updates)
            result["alerts"].extend(self._check_critical_misses(feedback))

        if feedback.rework_attempted:
            updates = self._process_rework_outcome(feedback)
            result["performance_updates"].extend(updates)

        if feedback.line_stopped:
            self._process_line_stoppage(feedback)
            if feedback.defects_false_positive:
                result["alerts"].append(self._generate_false_stop_alert(feedback))

        # Update models based on feedback
        model_updates = self._update_defect_models(feedback)
        result["model_updates"] = model_updates

        # Collect training data from failures
        training_data = self._collect_training_data(feedback)
        result["training_data"] = training_data

        # Check for systemic issues
        systemic_alerts = self._check_systemic_issues()
        result["alerts"].extend(systemic_alerts)

        # Apply performance updates
        self._apply_performance_updates(result["performance_updates"])

        return result

    def _process_false_positives(self, feedback: RobotFeedback) -> List[PerformanceUpdate]:
        """Process false positive detections"""
        updates = []

        for defect_id in feedback.defects_false_positive:
            # Reduce confidence in entity that detected it
            if feedback.annotator_id:
                update = PerformanceUpdate(
                    entity_id=feedback.annotator_id,
                    entity_type="annotator",
                    metric="precision",
                    old_value=self._get_metric(feedback.annotator_id, "precision"),
                    new_value=0,  # Will calculate
                    adjustment=-0.02,  # 2% penalty per false positive
                    reason=f"False positive: {defect_id}"
                )
                update.new_value = max(0.5, update.old_value + update.adjustment)
                updates.append(update)

            if feedback.ai_agent_id:
                update = PerformanceUpdate(
                    entity_id=feedback.ai_agent_id,
                    entity_type="ai_agent",
                    metric="precision",
                    old_value=self._get_metric(feedback.ai_agent_id, "precision"),
                    new_value=0,
                    adjustment=-0.01,  # Smaller penalty for AI
                    reason=f"False positive: {defect_id}"
                )
                update.new_value = max(0.5, update.old_value + update.adjustment)
                updates.append(update)

        return updates

    def _process_missed_defects(self, feedback: RobotFeedback) -> List[PerformanceUpdate]:
        """Process missed defect detections"""
        updates = []

        for missed_defect in feedback.defects_missed:
            severity = missed_defect.get("severity", "unknown")

            # Severe penalty for missed critical defects
            if severity == "critical" or missed_defect.get("type") in CRITICAL_DEFECTS:
                penalty = -0.08  # 8% penalty for critical miss
            elif severity == "major":
                penalty = -0.04  # 4% penalty for major miss
            else:
                penalty = -0.02  # 2% penalty for minor miss

            if feedback.annotator_id:
                update = PerformanceUpdate(
                    entity_id=feedback.annotator_id,
                    entity_type="annotator",
                    metric="recall",
                    old_value=self._get_metric(feedback.annotator_id, "recall"),
                    new_value=0,
                    adjustment=penalty,
                    reason=f"Missed {severity} defect: {missed_defect.get('type')}"
                )
                update.new_value = max(0.5, update.old_value + update.adjustment)
                updates.append(update)

            if feedback.ai_agent_id:
                update = PerformanceUpdate(
                    entity_id=feedback.ai_agent_id,
                    entity_type="ai_agent",
                    metric="recall",
                    old_value=self._get_metric(feedback.ai_agent_id, "recall"),
                    new_value=0,
                    adjustment=penalty * 0.5,  # Half penalty for AI
                    reason=f"Missed {severity} defect"
                )
                update.new_value = max(0.5, update.old_value + update.adjustment)
                updates.append(update)

        return updates

    def _process_rework_outcome(self, feedback: RobotFeedback) -> List[PerformanceUpdate]:
        """Process robot rework attempt outcome"""
        updates = []

        if feedback.rework_result == ReworkResult.SUCCESS:
            # Successful rework - small bonus
            if feedback.annotator_id:
                update = PerformanceUpdate(
                    entity_id=feedback.annotator_id,
                    entity_type="annotator",
                    metric="rework_planning",
                    old_value=self._get_metric(feedback.annotator_id, "rework_planning"),
                    new_value=0,
                    adjustment=0.01,  # 1% bonus
                    reason="Successful robot rework"
                )
                update.new_value = min(1.0, update.old_value + update.adjustment)
                updates.append(update)

        elif feedback.rework_result == ReworkResult.FAILED:
            # Failed rework - penalty
            failure_reason = feedback.rework_details.get("failure_reason", "unknown")

            if "grasp" in failure_reason.lower():
                metric = "grasp_planning"
                penalty = -0.05
            elif "approach" in failure_reason.lower():
                metric = "approach_planning"
                penalty = -0.04
            else:
                metric = "rework_planning"
                penalty = -0.03

            if feedback.annotator_id:
                update = PerformanceUpdate(
                    entity_id=feedback.annotator_id,
                    entity_type="annotator",
                    metric=metric,
                    old_value=self._get_metric(feedback.annotator_id, metric),
                    new_value=0,
                    adjustment=penalty,
                    reason=f"Rework failed: {failure_reason}"
                )
                update.new_value = max(0.5, update.old_value + update.adjustment)
                updates.append(update)

        elif feedback.rework_result == ReworkResult.DAMAGE:
            # Component damaged - severe penalty
            if feedback.annotator_id:
                update = PerformanceUpdate(
                    entity_id=feedback.annotator_id,
                    entity_type="annotator",
                    metric="rework_safety",
                    old_value=self._get_metric(feedback.annotator_id, "rework_safety"),
                    new_value=0,
                    adjustment=-0.10,  # 10% penalty for damage
                    reason="Component damaged during rework"
                )
                update.new_value = max(0.3, update.old_value + update.adjustment)
                updates.append(update)

        return updates

    def _process_line_stoppage(self, feedback: RobotFeedback):
        """Process production line stoppage"""
        # Update production metrics
        self.performance_metrics["production_metrics"]["false_stops"] += 1

        # Calculate efficiency impact
        if feedback.stop_duration_seconds:
            efficiency_loss = feedback.stop_duration_seconds / 3600  # Hours lost
            current_efficiency = self.performance_metrics["production_metrics"]["line_efficiency"]
            self.performance_metrics["production_metrics"]["line_efficiency"] = max(
                0.5, current_efficiency - efficiency_loss * 0.01
            )

    def _check_critical_misses(self, feedback: RobotFeedback) -> List[str]:
        """Check for critical defect misses and generate alerts"""
        alerts = []

        for missed_defect in feedback.defects_missed:
            if missed_defect.get("type") in CRITICAL_DEFECTS:
                alerts.append(
                    f"CRITICAL MISS: {missed_defect['type']} on board {feedback.board_id} "
                    f"by annotator {feedback.annotator_id}"
                )

                # Update critical miss counter
                self.performance_metrics["production_metrics"]["missed_critical"] += 1

                # Check if exceeds threshold
                miss_rate = (self.performance_metrics["production_metrics"]["missed_critical"] /
                           max(100, len(self.feedback_history)))
                if miss_rate > self.alert_thresholds["critical_miss_rate"]:
                    alerts.append(
                        f"SYSTEM ALERT: Critical miss rate {miss_rate:.2%} exceeds "
                        f"threshold {self.alert_thresholds['critical_miss_rate']:.2%}"
                    )

        return alerts

    def _generate_false_stop_alert(self, feedback: RobotFeedback) -> str:
        """Generate alert for false positive line stoppage"""
        cost = feedback.production_impact_cost
        return (
            f"FALSE STOP: Line stopped for {feedback.stop_duration_seconds}s "
            f"due to false positive. Cost: ${cost:.2f}"
        )

    def _update_defect_models(self, feedback: RobotFeedback) -> List[Dict]:
        """Update defect detection models based on feedback"""
        updates = []

        # Update model for each defect type
        for missed_defect in feedback.defects_missed:
            defect_type = missed_defect.get("type")

            if defect_type not in self.performance_metrics["defect_models"]:
                self.performance_metrics["defect_models"][defect_type] = {
                    "detection_threshold": 0.85,
                    "miss_count": 0,
                    "false_positive_count": 0
                }

            # Lower threshold to catch more
            self.performance_metrics["defect_models"][defect_type]["miss_count"] += 1

            if self.performance_metrics["defect_models"][defect_type]["miss_count"] % 5 == 0:
                # Every 5 misses, lower threshold
                old_threshold = self.performance_metrics["defect_models"][defect_type]["detection_threshold"]
                new_threshold = max(0.70, old_threshold - 0.02)
                self.performance_metrics["defect_models"][defect_type]["detection_threshold"] = new_threshold

                updates.append({
                    "defect_type": defect_type,
                    "update_type": "threshold_reduction",
                    "old_value": old_threshold,
                    "new_value": new_threshold,
                    "reason": f"Missed {self.performance_metrics['defect_models'][defect_type]['miss_count']} times"
                })

        # Adjust for false positives
        for defect_id in feedback.defects_false_positive:
            # Extract defect type from ID (implementation specific)
            defect_type = self._extract_defect_type(defect_id)

            if defect_type in self.performance_metrics["defect_models"]:
                self.performance_metrics["defect_models"][defect_type]["false_positive_count"] += 1

                if self.performance_metrics["defect_models"][defect_type]["false_positive_count"] % 10 == 0:
                    # Every 10 false positives, raise threshold
                    old_threshold = self.performance_metrics["defect_models"][defect_type]["detection_threshold"]
                    new_threshold = min(0.95, old_threshold + 0.01)
                    self.performance_metrics["defect_models"][defect_type]["detection_threshold"] = new_threshold

                    updates.append({
                        "defect_type": defect_type,
                        "update_type": "threshold_increase",
                        "old_value": old_threshold,
                        "new_value": new_threshold,
                        "reason": "Reducing false positives"
                    })

        return updates

    def _collect_training_data(self, feedback: RobotFeedback) -> List[Dict]:
        """Collect training data from feedback for model improvement"""
        training_data = []

        # Collect missed defects for retraining
        for missed_defect in feedback.defects_missed:
            training_data.append({
                "type": "missed_defect",
                "board_id": feedback.board_id,
                "defect": missed_defect,
                "annotation_id": feedback.annotation_id,
                "purpose": "improve_recall"
            })

        # Collect false positives for retraining
        for false_positive_id in feedback.defects_false_positive:
            training_data.append({
                "type": "false_positive",
                "board_id": feedback.board_id,
                "defect_id": false_positive_id,
                "annotation_id": feedback.annotation_id,
                "purpose": "improve_precision"
            })

        # Collect failed rework for planning improvement
        if feedback.rework_result == ReworkResult.FAILED:
            training_data.append({
                "type": "failed_rework",
                "board_id": feedback.board_id,
                "rework_details": feedback.rework_details,
                "annotation_id": feedback.annotation_id,
                "purpose": "improve_rework_planning"
            })

        return training_data

    def _check_systemic_issues(self) -> List[str]:
        """Check for systemic issues across feedback"""
        alerts = []

        # Check recent feedback window (last 100 or last hour)
        recent_feedback = self._get_recent_feedback(hours=1)

        if len(recent_feedback) >= 10:
            # Calculate metrics
            false_stop_rate = sum(1 for f in recent_feedback if f.line_stopped and f.defects_false_positive) / len(recent_feedback)
            rework_failure_rate = sum(1 for f in recent_feedback if f.rework_result == ReworkResult.FAILED) / max(1, sum(1 for f in recent_feedback if f.rework_attempted))

            # Check thresholds
            if false_stop_rate > self.alert_thresholds["false_stop_rate"]:
                alerts.append(
                    f"HIGH FALSE STOP RATE: {false_stop_rate:.1%} in last hour "
                    f"(threshold: {self.alert_thresholds['false_stop_rate']:.1%})"
                )

            if rework_failure_rate > self.alert_thresholds["rework_failure_rate"]:
                alerts.append(
                    f"HIGH REWORK FAILURE: {rework_failure_rate:.1%} in last hour "
                    f"(threshold: {self.alert_thresholds['rework_failure_rate']:.1%})"
                )

        return alerts

    def _apply_performance_updates(self, updates: List[PerformanceUpdate]):
        """Apply performance updates to metrics"""
        for update in updates:
            if update.entity_type == "annotator":
                if update.entity_id not in self.performance_metrics["annotators"]:
                    self.performance_metrics["annotators"][update.entity_id] = {}

                self.performance_metrics["annotators"][update.entity_id][update.metric] = update.new_value

            elif update.entity_type == "ai_agent":
                if update.entity_id not in self.performance_metrics["ai_agents"]:
                    self.performance_metrics["ai_agents"][update.entity_id] = {}

                self.performance_metrics["ai_agents"][update.entity_id][update.metric] = update.new_value

    def _get_metric(self, entity_id: str, metric: str) -> float:
        """Get current metric value for entity"""
        # Check annotators
        if entity_id in self.performance_metrics["annotators"]:
            return self.performance_metrics["annotators"][entity_id].get(metric, 0.90)

        # Check AI agents
        if entity_id in self.performance_metrics["ai_agents"]:
            return self.performance_metrics["ai_agents"][entity_id].get(metric, 0.85)

        # Default value
        return 0.85

    def _extract_defect_type(self, defect_id: str) -> str:
        """Extract defect type from defect ID"""
        # Implementation specific - parse defect ID format
        # For now, return generic type
        if "bridge" in defect_id.lower():
            return "solder_bridge"
        elif "missing" in defect_id.lower():
            return "missing_component"
        else:
            return "unknown"

    def _get_recent_feedback(self, hours: int = 1) -> List[RobotFeedback]:
        """Get feedback from recent time window"""
        cutoff = datetime.now() - timedelta(hours=hours)
        return [f for f in self.feedback_history if f.timestamp >= cutoff]

    def generate_daily_report(self) -> Dict:
        """Generate daily performance report"""
        today_feedback = self._get_recent_feedback(hours=24)

        report = {
            "date": datetime.now().date(),
            "total_boards": len(today_feedback),
            "metrics": {
                "false_positives": sum(len(f.defects_false_positive) for f in today_feedback),
                "missed_defects": sum(len(f.defects_missed) for f in today_feedback),
                "critical_misses": sum(1 for f in today_feedback for d in f.defects_missed if d.get("type") in CRITICAL_DEFECTS),
                "line_stoppages": sum(1 for f in today_feedback if f.line_stopped),
                "rework_attempts": sum(1 for f in today_feedback if f.rework_attempted),
                "rework_successes": sum(1 for f in today_feedback if f.rework_result == ReworkResult.SUCCESS)
            },
            "production_impact": {
                "total_downtime_minutes": sum(f.stop_duration_seconds / 60 for f in today_feedback if f.stop_duration_seconds) ,
                "total_cost_impact": sum(f.production_impact_cost for f in today_feedback),
                "line_efficiency": self.performance_metrics["production_metrics"]["line_efficiency"]
            },
            "top_issues": self._identify_top_issues(today_feedback),
            "recommendations": self._generate_recommendations(today_feedback)
        }

        return report

    def _identify_top_issues(self, feedback_list: List[RobotFeedback]) -> List[Dict]:
        """Identify top issues from feedback"""
        issues = {}

        for feedback in feedback_list:
            # Count missed defects by type
            for defect in feedback.defects_missed:
                defect_type = defect.get("type", "unknown")
                if defect_type not in issues:
                    issues[defect_type] = {"count": 0, "severity": defect.get("severity", "unknown")}
                issues[defect_type]["count"] += 1

        # Sort by count and return top 5
        sorted_issues = sorted(issues.items(), key=lambda x: x[1]["count"], reverse=True)
        return [
            {"type": issue[0], "count": issue[1]["count"], "severity": issue[1]["severity"]}
            for issue in sorted_issues[:5]
        ]

    def _generate_recommendations(self, feedback_list: List[RobotFeedback]) -> List[str]:
        """Generate recommendations based on feedback"""
        recommendations = []

        # Check performance metrics
        if len(feedback_list) > 0:
            false_positive_rate = sum(len(f.defects_false_positive) for f in feedback_list) / (len(feedback_list) * 5)  # Assume avg 5 defects per board
            miss_rate = sum(len(f.defects_missed) for f in feedback_list) / len(feedback_list)

            if false_positive_rate > 0.10:
                recommendations.append("High false positive rate - consider raising detection thresholds")

            if miss_rate > 0.05:
                recommendations.append("High miss rate - consider additional training on missed defect types")

            # Check rework success
            rework_attempts = sum(1 for f in feedback_list if f.rework_attempted)
            if rework_attempts > 0:
                rework_success_rate = sum(1 for f in feedback_list if f.rework_result == ReworkResult.SUCCESS) / rework_attempts
                if rework_success_rate < 0.85:
                    recommendations.append("Low rework success rate - review robot path planning annotations")

        return recommendations

def create_robot_feedback_example():
    """Example robot feedback processing"""
    processor = RobotFeedbackProcessor()

    # Example feedback from production
    feedback = RobotFeedback(
        board_id="PCB_2024_001",
        timestamp=datetime.now(),
        annotation_id="ANN_001",
        annotator_id="pcb_001",
        ai_agent_id="pcb_ai_v2",
        rework_attempted=True,
        rework_result=ReworkResult.SUCCESS,
        rework_details={"action": "component_placement", "time_seconds": 12},
        defects_confirmed=["missing_U1"],
        defects_false_positive=["scratch_001"],  # Not actually a defect
        defects_missed=[
            {"type": "solder_bridge", "severity": "major", "location": {"x": 23, "y": 45}}
        ],
        line_stopped=True,
        stop_duration_seconds=45,
        production_impact_cost=15.50
    )

    # Process feedback
    result = processor.process_feedback(feedback)

    print("Robot Feedback Processing Result:")
    print(f"  Performance Updates: {len(result['performance_updates'])}")
    for update in result['performance_updates']:
        print(f"    - {update.entity_id}: {update.metric} {update.old_value:.2f} -> {update.new_value:.2f} ({update.reason})")

    print(f"  Alerts: {len(result['alerts'])}")
    for alert in result['alerts']:
        print(f"    - {alert}")

    print(f"  Training Data Collected: {len(result['training_data'])} samples")

    # Generate daily report
    report = processor.generate_daily_report()
    print("\nDaily Report Summary:")
    print(f"  Total Boards: {report['total_boards']}")
    print(f"  Critical Misses: {report['metrics']['critical_misses']}")
    print(f"  Line Efficiency: {report['production_impact']['line_efficiency']:.1%}")

if __name__ == "__main__":
    create_robot_feedback_example()