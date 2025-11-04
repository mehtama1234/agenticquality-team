"""
Alert Manager
=============

Intelligent alerting system for Quality Aggregation Layer.
Manages alert generation, escalation, deduplication, and notification routing.
"""

import asyncio
from typing import Dict, Any, List, Optional, Set, Tuple
from collections import defaultdict, deque
from datetime import datetime, timedelta
from enum import Enum
import uuid
import json
from dataclasses import dataclass, field

from .agents.base_quality_agent import QualityInsight


class AlertSeverity(Enum):
    """Alert severity levels"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class AlertStatus(Enum):
    """Alert status states"""
    OPEN = "open"
    ACKNOWLEDGED = "acknowledged"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"
    SUPPRESSED = "suppressed"


class AlertCategory(Enum):
    """Alert categories"""
    QUALITY_DEGRADATION = "quality_degradation"
    CONSISTENCY_ISSUE = "consistency_issue"
    EFFICIENCY_DROP = "efficiency_drop"
    BEHAVIORAL_ANOMALY = "behavioral_anomaly"
    DRIFT_DETECTED = "drift_detected"
    SYSTEM_ERROR = "system_error"
    THRESHOLD_BREACH = "threshold_breach"


@dataclass
class AlertRule:
    """Alert rule configuration"""
    rule_id: str
    name: str
    category: AlertCategory
    severity: AlertSeverity
    condition: Dict[str, Any]
    threshold: float
    cooldown_minutes: int = 30
    escalation_minutes: int = 60
    enabled: bool = True
    notification_channels: List[str] = field(default_factory=list)


@dataclass
class Alert:
    """Quality alert instance"""
    alert_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    rule_id: str = ""
    category: AlertCategory = AlertCategory.QUALITY_DEGRADATION
    severity: AlertSeverity = AlertSeverity.MEDIUM
    status: AlertStatus = AlertStatus.OPEN

    title: str = ""
    message: str = ""
    description: str = ""

    source_agent: str = ""
    source_insight_id: str = ""
    affected_entities: List[str] = field(default_factory=list)

    created_at: datetime = field(default_factory=datetime.now)
    updated_at: datetime = field(default_factory=datetime.now)
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None

    metadata: Dict[str, Any] = field(default_factory=dict)
    escalation_level: int = 0
    suppression_count: int = 0

    def to_dict(self) -> Dict[str, Any]:
        """Convert alert to dictionary"""
        return {
            "alert_id": self.alert_id,
            "rule_id": self.rule_id,
            "category": self.category.value,
            "severity": self.severity.value,
            "status": self.status.value,
            "title": self.title,
            "message": self.message,
            "description": self.description,
            "source_agent": self.source_agent,
            "source_insight_id": self.source_insight_id,
            "affected_entities": self.affected_entities,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
            "acknowledged_at": self.acknowledged_at.isoformat() if self.acknowledged_at else None,
            "resolved_at": self.resolved_at.isoformat() if self.resolved_at else None,
            "metadata": self.metadata,
            "escalation_level": self.escalation_level,
            "suppression_count": self.suppression_count
        }


class AlertManagerForQualityAggregation:
    """
    Intelligent alert manager that handles:
    - Alert generation from quality insights
    - Alert deduplication and correlation
    - Severity-based escalation
    - Notification routing and delivery
    - Alert lifecycle management
    """

    def __init__(self):
        self.alert_rules: Dict[str, AlertRule] = {}
        self.active_alerts: Dict[str, Alert] = {}
        self.alert_history: deque = deque(maxlen=1000)

        # Alert correlation and deduplication
        self.correlation_window_minutes = 10
        self.alert_fingerprints: Dict[str, List[str]] = defaultdict(list)
        self.suppression_rules: Dict[str, Dict[str, Any]] = {}

        # Escalation tracking
        self.escalation_schedules: Dict[str, List[datetime]] = {}
        self.notification_channels: Dict[str, Dict[str, Any]] = {}

        # Performance metrics
        self.metrics = {
            "alerts_generated": 0,
            "alerts_deduplicated": 0,
            "alerts_escalated": 0,
            "alerts_resolved": 0,
            "average_resolution_time": 0.0,
            "false_positive_rate": 0.0
        }

        # Initialize default alert rules
        self._initialize_default_rules()

    async def process_quality_insights(self, insights: List[QualityInsight]) -> List[Alert]:
        """
        Process quality insights and generate alerts.

        Args:
            insights: List of quality insights from agents

        Returns:
            List of generated alerts
        """
        generated_alerts = []

        for insight in insights:
            try:
                # Extract alerts from insight
                insight_alerts = insight.alerts if hasattr(insight, 'alerts') else []

                for alert_data in insight_alerts:
                    # Create alert from insight data
                    alert = await self._create_alert_from_insight(insight, alert_data)

                    if alert:
                        # Check for deduplication
                        existing_alert = await self._check_for_duplicate(alert)

                        if existing_alert:
                            # Update existing alert
                            await self._update_existing_alert(existing_alert, alert)
                        else:
                            # Process new alert
                            processed_alert = await self._process_new_alert(alert)
                            if processed_alert:
                                generated_alerts.append(processed_alert)

            except Exception as e:
                # Log error but continue processing other insights
                print(f"Error processing insight {insight.insight_id}: {str(e)}")
                continue

        # Check for escalations
        await self._check_escalations()

        # Update metrics
        self.metrics["alerts_generated"] += len(generated_alerts)

        return generated_alerts

    async def _create_alert_from_insight(self, insight: QualityInsight, alert_data: Dict[str, Any]) -> Optional[Alert]:
        """Create alert from quality insight data"""

        try:
            # Map alert type to category
            alert_type = alert_data.get("type", "unknown")
            category = self._map_alert_type_to_category(alert_type)

            # Map severity
            severity_str = alert_data.get("severity", "medium")
            severity = AlertSeverity(severity_str.lower())

            # Create alert
            alert = Alert(
                category=category,
                severity=severity,
                title=self._generate_alert_title(alert_type, alert_data),
                message=alert_data.get("message", "Quality alert detected"),
                description=self._generate_alert_description(insight, alert_data),
                source_agent=insight.agent_name,
                source_insight_id=insight.insight_id,
                affected_entities=self._extract_affected_entities(insight, alert_data),
                metadata={
                    "insight_quality_score": insight.quality_score,
                    "insight_confidence": insight.confidence_score,
                    "alert_type": alert_type,
                    "original_alert_data": alert_data,
                    "signals_analyzed": insight.signals_analyzed,
                    "analysis_context": insight.analysis_context
                }
            )

            # Find matching rule
            matching_rule = await self._find_matching_rule(alert)
            if matching_rule:
                alert.rule_id = matching_rule.rule_id
                alert.severity = matching_rule.severity  # Rule can override severity

            return alert

        except Exception as e:
            print(f"Error creating alert from insight: {str(e)}")
            return None

    async def _check_for_duplicate(self, alert: Alert) -> Optional[Alert]:
        """Check if alert is a duplicate of existing alert"""

        # Generate fingerprint for the alert
        fingerprint = self._generate_alert_fingerprint(alert)

        # Check for recent similar alerts
        cutoff_time = datetime.now() - timedelta(minutes=self.correlation_window_minutes)

        for existing_alert_id in self.alert_fingerprints.get(fingerprint, []):
            existing_alert = self.active_alerts.get(existing_alert_id)

            if existing_alert and existing_alert.created_at > cutoff_time:
                # Check if it's truly a duplicate
                if self._is_duplicate_alert(alert, existing_alert):
                    return existing_alert

        return None

    async def _update_existing_alert(self, existing_alert: Alert, new_alert: Alert) -> None:
        """Update existing alert with new information"""

        existing_alert.updated_at = datetime.now()
        existing_alert.suppression_count += 1

        # Update severity if new alert is more severe
        if new_alert.severity.value == "critical" and existing_alert.severity.value != "critical":
            existing_alert.severity = new_alert.severity
            existing_alert.escalation_level += 1

        # Merge metadata
        existing_alert.metadata.update(new_alert.metadata)

        # Add affected entities
        for entity in new_alert.affected_entities:
            if entity not in existing_alert.affected_entities:
                existing_alert.affected_entities.append(entity)

        self.metrics["alerts_deduplicated"] += 1

    async def _process_new_alert(self, alert: Alert) -> Optional[Alert]:
        """Process a new alert through the pipeline"""

        # Check suppression rules
        if await self._is_suppressed(alert):
            return None

        # Apply enrichment
        await self._enrich_alert(alert)

        # Store alert
        self.active_alerts[alert.alert_id] = alert
        self.alert_history.append(alert.to_dict())

        # Add to fingerprint tracking
        fingerprint = self._generate_alert_fingerprint(alert)
        self.alert_fingerprints[fingerprint].append(alert.alert_id)

        # Schedule escalation if needed
        await self._schedule_escalation(alert)

        # Send notifications
        await self._send_notifications(alert)

        return alert

    async def acknowledge_alert(self, alert_id: str, acknowledger: str) -> bool:
        """Acknowledge an alert"""

        alert = self.active_alerts.get(alert_id)
        if not alert:
            return False

        if alert.status == AlertStatus.OPEN:
            alert.status = AlertStatus.ACKNOWLEDGED
            alert.acknowledged_at = datetime.now()
            alert.updated_at = datetime.now()
            alert.metadata["acknowledged_by"] = acknowledger

            # Cancel escalation
            if alert_id in self.escalation_schedules:
                del self.escalation_schedules[alert_id]

            return True

        return False

    async def resolve_alert(self, alert_id: str, resolver: str, resolution_notes: str = "") -> bool:
        """Resolve an alert"""

        alert = self.active_alerts.get(alert_id)
        if not alert:
            return False

        alert.status = AlertStatus.RESOLVED
        alert.resolved_at = datetime.now()
        alert.updated_at = datetime.now()
        alert.metadata["resolved_by"] = resolver
        alert.metadata["resolution_notes"] = resolution_notes

        # Remove from active alerts
        del self.active_alerts[alert_id]

        # Cancel escalation
        if alert_id in self.escalation_schedules:
            del self.escalation_schedules[alert_id]

        # Update metrics
        self.metrics["alerts_resolved"] += 1
        resolution_time = (alert.resolved_at - alert.created_at).total_seconds() / 60.0
        self._update_average_resolution_time(resolution_time)

        return True

    async def get_active_alerts(self, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Get active alerts with optional filtering"""

        alerts = list(self.active_alerts.values())

        if filters:
            # Apply filters
            if "severity" in filters:
                alerts = [a for a in alerts if a.severity.value == filters["severity"]]

            if "category" in filters:
                alerts = [a for a in alerts if a.category.value == filters["category"]]

            if "status" in filters:
                alerts = [a for a in alerts if a.status.value == filters["status"]]

            if "source_agent" in filters:
                alerts = [a for a in alerts if a.source_agent == filters["source_agent"]]

        # Sort by severity and creation time
        severity_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
        alerts.sort(key=lambda a: (severity_order.get(a.severity.value, 4), a.created_at), reverse=True)

        return [alert.to_dict() for alert in alerts]

    async def get_alert_statistics(self) -> Dict[str, Any]:
        """Get alert statistics and metrics"""

        active_count = len(self.active_alerts)

        # Count by severity
        severity_counts = defaultdict(int)
        category_counts = defaultdict(int)

        for alert in self.active_alerts.values():
            severity_counts[alert.severity.value] += 1
            category_counts[alert.category.value] += 1

        # Calculate trends (last 24 hours vs previous 24 hours)
        now = datetime.now()
        last_24h = [a for a in self.alert_history if (now - datetime.fromisoformat(a["created_at"].replace('Z', '+00:00'))).days < 1]
        prev_24h = [a for a in self.alert_history if 1 <= (now - datetime.fromisoformat(a["created_at"].replace('Z', '+00:00'))).days < 2]

        trend = "stable"
        if len(last_24h) > len(prev_24h) * 1.2:
            trend = "increasing"
        elif len(last_24h) < len(prev_24h) * 0.8:
            trend = "decreasing"

        return {
            "active_alerts": active_count,
            "severity_breakdown": dict(severity_counts),
            "category_breakdown": dict(category_counts),
            "alert_trend": trend,
            "total_generated": self.metrics["alerts_generated"],
            "total_resolved": self.metrics["alerts_resolved"],
            "deduplication_rate": self.metrics["alerts_deduplicated"] / max(1, self.metrics["alerts_generated"]),
            "average_resolution_time_minutes": self.metrics["average_resolution_time"],
            "escalation_rate": self.metrics["alerts_escalated"] / max(1, self.metrics["alerts_generated"])
        }

    def _initialize_default_rules(self) -> None:
        """Initialize default alert rules"""

        default_rules = [
            AlertRule(
                rule_id="critical_accuracy_drop",
                name="Critical Accuracy Drop",
                category=AlertCategory.QUALITY_DEGRADATION,
                severity=AlertSeverity.CRITICAL,
                condition={"metric": "accuracy_score", "operator": "less_than", "value": 0.6},
                threshold=0.6,
                cooldown_minutes=15,
                escalation_minutes=30
            ),
            AlertRule(
                rule_id="consistency_degradation",
                name="Consistency Degradation",
                category=AlertCategory.CONSISTENCY_ISSUE,
                severity=AlertSeverity.HIGH,
                condition={"metric": "consistency_score", "operator": "less_than", "value": 0.7},
                threshold=0.7,
                cooldown_minutes=30,
                escalation_minutes=60
            ),
            AlertRule(
                rule_id="efficiency_drop",
                name="Efficiency Drop",
                category=AlertCategory.EFFICIENCY_DROP,
                severity=AlertSeverity.MEDIUM,
                condition={"metric": "efficiency_score", "operator": "less_than", "value": 0.6},
                threshold=0.6,
                cooldown_minutes=45,
                escalation_minutes=90
            ),
            AlertRule(
                rule_id="behavioral_anomaly",
                name="Behavioral Anomaly Detected",
                category=AlertCategory.BEHAVIORAL_ANOMALY,
                severity=AlertSeverity.MEDIUM,
                condition={"metric": "anomaly_severity", "operator": "greater_than", "value": 0.7},
                threshold=0.7,
                cooldown_minutes=60,
                escalation_minutes=120
            ),
            AlertRule(
                rule_id="concept_drift",
                name="Concept Drift Detected",
                category=AlertCategory.DRIFT_DETECTED,
                severity=AlertSeverity.HIGH,
                condition={"metric": "drift_severity", "operator": "greater_than", "value": 0.6},
                threshold=0.6,
                cooldown_minutes=120,
                escalation_minutes=240
            )
        ]

        for rule in default_rules:
            self.alert_rules[rule.rule_id] = rule

    def _map_alert_type_to_category(self, alert_type: str) -> AlertCategory:
        """Map alert type to category"""

        type_mapping = {
            "critical_accuracy_drop": AlertCategory.QUALITY_DEGRADATION,
            "critical_quality_degradation": AlertCategory.QUALITY_DEGRADATION,
            "critical_consistency_drop": AlertCategory.CONSISTENCY_ISSUE,
            "inconsistent_annotations": AlertCategory.CONSISTENCY_ISSUE,
            "critical_efficiency_drop": AlertCategory.EFFICIENCY_DROP,
            "severe_bottleneck": AlertCategory.EFFICIENCY_DROP,
            "high_behavioral_anomalies": AlertCategory.BEHAVIORAL_ANOMALY,
            "engagement_decline": AlertCategory.BEHAVIORAL_ANOMALY,
            "critical_drift_detected": AlertCategory.DRIFT_DETECTED,
            "rapid_drift_acceleration": AlertCategory.DRIFT_DETECTED,
            "analysis_error": AlertCategory.SYSTEM_ERROR,
            "threshold_breach": AlertCategory.THRESHOLD_BREACH
        }

        return type_mapping.get(alert_type, AlertCategory.QUALITY_DEGRADATION)

    def _generate_alert_title(self, alert_type: str, alert_data: Dict[str, Any]) -> str:
        """Generate human-readable alert title"""

        title_templates = {
            "critical_accuracy_drop": "Critical Accuracy Drop Detected",
            "critical_quality_degradation": "Critical Quality Degradation",
            "critical_consistency_drop": "Critical Consistency Drop",
            "inconsistent_annotations": "Inconsistent Annotations Detected",
            "critical_efficiency_drop": "Critical Efficiency Drop",
            "severe_bottleneck": "Severe Workflow Bottleneck",
            "high_behavioral_anomalies": "High Behavioral Anomalies",
            "engagement_decline": "Engagement Decline Detected",
            "critical_drift_detected": "Critical Drift Detected",
            "rapid_drift_acceleration": "Rapid Drift Acceleration",
            "analysis_error": "Analysis Error",
            "threshold_breach": "Threshold Breach"
        }

        base_title = title_templates.get(alert_type, f"Quality Alert: {alert_type}")

        # Add context if available
        if "score" in alert_data:
            base_title += f" (Score: {alert_data['score']:.2f})"

        return base_title

    def _generate_alert_description(self, insight: QualityInsight, alert_data: Dict[str, Any]) -> str:
        """Generate detailed alert description"""

        description_parts = []

        # Base message
        description_parts.append(alert_data.get("message", "Quality alert detected"))

        # Add insight context
        description_parts.append(f"Quality Score: {insight.quality_score:.2f}")
        description_parts.append(f"Confidence: {insight.confidence_score:.2f}")
        description_parts.append(f"Signals Analyzed: {insight.signals_analyzed}")

        # Add specific alert details
        for key, value in alert_data.items():
            if key not in ["type", "severity", "message"] and isinstance(value, (int, float, str)):
                description_parts.append(f"{key.replace('_', ' ').title()}: {value}")

        return "\n".join(description_parts)

    def _extract_affected_entities(self, insight: QualityInsight, alert_data: Dict[str, Any]) -> List[str]:
        """Extract affected entities from insight and alert data"""

        entities = []

        # From insight context
        context = insight.analysis_context or {}
        if "projects" in context:
            entities.extend(context["projects"])
        if "signal_sources" in context:
            entities.extend(context["signal_sources"])

        # From alert data
        if "annotators" in alert_data:
            entities.extend(alert_data["annotators"])
        if "projects" in alert_data:
            entities.extend(alert_data["projects"])

        # Remove duplicates and return
        return list(set(entities))

    async def _find_matching_rule(self, alert: Alert) -> Optional[AlertRule]:
        """Find matching alert rule for alert"""

        for rule in self.alert_rules.values():
            if not rule.enabled:
                continue

            if rule.category == alert.category:
                # Check if alert matches rule conditions
                if self._alert_matches_rule_condition(alert, rule):
                    return rule

        return None

    def _alert_matches_rule_condition(self, alert: Alert, rule: AlertRule) -> bool:
        """Check if alert matches rule condition"""

        condition = rule.condition
        metric = condition.get("metric")
        operator = condition.get("operator")
        value = condition.get("value")

        if not metric or not operator:
            return False

        # Extract metric value from alert metadata
        alert_value = alert.metadata.get(metric)
        if alert_value is None:
            return False

        # Apply condition
        if operator == "less_than":
            return alert_value < value
        elif operator == "greater_than":
            return alert_value > value
        elif operator == "equals":
            return alert_value == value
        elif operator == "not_equals":
            return alert_value != value

        return False

    def _generate_alert_fingerprint(self, alert: Alert) -> str:
        """Generate fingerprint for alert deduplication"""

        # Create fingerprint based on key alert characteristics
        fingerprint_parts = [
            alert.category.value,
            alert.source_agent,
            str(sorted(alert.affected_entities))
        ]

        # Add alert type if available
        alert_type = alert.metadata.get("alert_type", "")
        if alert_type:
            fingerprint_parts.append(alert_type)

        fingerprint = "|".join(fingerprint_parts)
        return fingerprint

    def _is_duplicate_alert(self, alert1: Alert, alert2: Alert) -> bool:
        """Check if two alerts are duplicates"""

        # Check key characteristics
        if (alert1.category == alert2.category and
            alert1.source_agent == alert2.source_agent and
            set(alert1.affected_entities) == set(alert2.affected_entities)):

            # Check alert type
            type1 = alert1.metadata.get("alert_type", "")
            type2 = alert2.metadata.get("alert_type", "")

            if type1 == type2:
                return True

        return False

    async def _is_suppressed(self, alert: Alert) -> bool:
        """Check if alert should be suppressed"""

        # Check global suppression rules
        for rule_name, rule_config in self.suppression_rules.items():
            if self._alert_matches_suppression_rule(alert, rule_config):
                return True

        # Check cooldown periods
        if alert.rule_id:
            rule = self.alert_rules.get(alert.rule_id)
            if rule:
                return await self._is_in_cooldown(alert, rule)

        return False

    def _alert_matches_suppression_rule(self, alert: Alert, rule_config: Dict[str, Any]) -> bool:
        """Check if alert matches suppression rule"""

        # Implement suppression rule logic
        if "categories" in rule_config:
            if alert.category.value not in rule_config["categories"]:
                return False

        if "agents" in rule_config:
            if alert.source_agent not in rule_config["agents"]:
                return False

        return True

    async def _is_in_cooldown(self, alert: Alert, rule: AlertRule) -> bool:
        """Check if alert is in cooldown period"""

        if rule.cooldown_minutes <= 0:
            return False

        # Check for recent alerts of same type
        cutoff_time = datetime.now() - timedelta(minutes=rule.cooldown_minutes)

        for existing_alert in self.active_alerts.values():
            if (existing_alert.rule_id == rule.rule_id and
                existing_alert.created_at > cutoff_time and
                set(existing_alert.affected_entities) == set(alert.affected_entities)):
                return True

        return False

    async def _enrich_alert(self, alert: Alert) -> None:
        """Enrich alert with additional context"""

        # Add timestamp-based enrichment
        alert.metadata["hour_of_day"] = alert.created_at.hour
        alert.metadata["day_of_week"] = alert.created_at.weekday()

        # Add historical context
        similar_alerts = await self._get_similar_historical_alerts(alert)
        if similar_alerts:
            alert.metadata["historical_frequency"] = len(similar_alerts)
            alert.metadata["last_occurrence"] = max(a["created_at"] for a in similar_alerts)

    async def _get_similar_historical_alerts(self, alert: Alert) -> List[Dict[str, Any]]:
        """Get similar historical alerts"""

        # Look for alerts with same category and type in last 7 days
        cutoff_time = datetime.now() - timedelta(days=7)
        alert_type = alert.metadata.get("alert_type", "")

        similar_alerts = []
        for historical_alert in self.alert_history:
            hist_time = datetime.fromisoformat(historical_alert["created_at"].replace('Z', '+00:00'))
            hist_type = historical_alert.get("metadata", {}).get("alert_type", "")

            if (hist_time > cutoff_time and
                historical_alert["category"] == alert.category.value and
                hist_type == alert_type):
                similar_alerts.append(historical_alert)

        return similar_alerts

    async def _schedule_escalation(self, alert: Alert) -> None:
        """Schedule alert escalation"""

        if alert.rule_id:
            rule = self.alert_rules.get(alert.rule_id)
            if rule and rule.escalation_minutes > 0:
                escalation_time = datetime.now() + timedelta(minutes=rule.escalation_minutes)
                self.escalation_schedules[alert.alert_id] = [escalation_time]

    async def _check_escalations(self) -> None:
        """Check and process alert escalations"""

        now = datetime.now()

        for alert_id, escalation_times in list(self.escalation_schedules.items()):
            alert = self.active_alerts.get(alert_id)

            if not alert or alert.status != AlertStatus.OPEN:
                # Remove escalation if alert is no longer active or open
                del self.escalation_schedules[alert_id]
                continue

            # Check if escalation time has passed
            if escalation_times and escalation_times[0] <= now:
                await self._escalate_alert(alert)
                escalation_times.pop(0)

                # Schedule next escalation if needed
                if alert.escalation_level < 3:  # Max 3 escalation levels
                    next_escalation = now + timedelta(minutes=60)  # 1 hour intervals
                    escalation_times.append(next_escalation)

                if not escalation_times:
                    del self.escalation_schedules[alert_id]

    async def _escalate_alert(self, alert: Alert) -> None:
        """Escalate an alert"""

        alert.escalation_level += 1
        alert.updated_at = datetime.now()

        # Increase severity if not already critical
        if alert.severity != AlertSeverity.CRITICAL:
            if alert.escalation_level >= 2:
                alert.severity = AlertSeverity.CRITICAL
            elif alert.escalation_level >= 1:
                alert.severity = AlertSeverity.HIGH

        # Send escalation notification
        await self._send_escalation_notification(alert)

        self.metrics["alerts_escalated"] += 1

    async def _send_notifications(self, alert: Alert) -> None:
        """Send alert notifications"""

        # Determine notification channels
        channels = []

        if alert.rule_id:
            rule = self.alert_rules.get(alert.rule_id)
            if rule and rule.notification_channels:
                channels.extend(rule.notification_channels)

        # Default channels based on severity
        if alert.severity == AlertSeverity.CRITICAL:
            channels.extend(["email", "slack", "pagerduty"])
        elif alert.severity == AlertSeverity.HIGH:
            channels.extend(["email", "slack"])
        elif alert.severity == AlertSeverity.MEDIUM:
            channels.extend(["slack"])

        # Send notifications (implementation would depend on actual notification services)
        for channel in set(channels):
            await self._send_notification_to_channel(alert, channel)

    async def _send_notification_to_channel(self, alert: Alert, channel: str) -> None:
        """Send notification to specific channel"""

        # This would integrate with actual notification services
        # For now, just log the notification
        print(f"Sending {alert.severity.value} alert to {channel}: {alert.title}")

    async def _send_escalation_notification(self, alert: Alert) -> None:
        """Send escalation notification"""

        escalation_message = f"ESCALATED: {alert.title} (Level {alert.escalation_level})"
        print(f"Escalation notification: {escalation_message}")

    def _update_average_resolution_time(self, resolution_time_minutes: float) -> None:
        """Update average resolution time metric"""

        current_avg = self.metrics["average_resolution_time"]
        resolved_count = self.metrics["alerts_resolved"]

        # Calculate weighted average
        if resolved_count == 1:
            self.metrics["average_resolution_time"] = resolution_time_minutes
        else:
            weight = 1.0 / resolved_count
            self.metrics["average_resolution_time"] = (
                (1 - weight) * current_avg + weight * resolution_time_minutes
            )