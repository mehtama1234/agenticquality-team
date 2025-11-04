#!/usr/bin/env python3
"""
Pattern Recognition and Change Classification Engine
=================================================
Analyzes feedback patterns to identify systematic issues and classify
the types of changes needed across different system components.

This engine takes raw feedback items and transforms them into actionable
change patterns that can drive system adaptation.
"""

import json
import asyncio
from datetime import datetime, timedelta
from typing import List, Dict, Any, Set, Optional, Tuple
from dataclasses import dataclass, asdict
from collections import defaultdict, Counter
from pathlib import Path
import sqlite3
import logging
from enum import Enum

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ChangeType(Enum):
    """Types of changes that can be applied to the system"""
    ROUTING_RULES = "routing_rules"
    AI_MODEL_CONFIG = "ai_model_config"
    WORKFLOW_DEFINITION = "workflow_definition"
    QUALITY_THRESHOLD = "quality_threshold"
    EXPERT_CERTIFICATION = "expert_certification"
    AUTOMATION_LEVEL = "automation_level"
    ESCALATION_POLICY = "escalation_policy"

class PatternSeverity(Enum):
    """Severity levels for identified patterns"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

@dataclass
class ErrorPattern:
    """Represents a systematic error pattern identified from feedback"""
    pattern_id: str
    pattern_type: str  # e.g., "domain_specific_error", "capacity_issue", "quality_drift"
    description: str
    frequency: int
    confidence: float
    affected_domains: List[str]
    affected_components: List[str]
    severity: PatternSeverity
    examples: List[Dict[str, Any]]
    first_observed: datetime
    last_observed: datetime
    suggested_changes: List[Dict[str, Any]]

@dataclass
class ChangePattern:
    """Represents a specific change that should be applied to the system"""
    change_id: str
    change_type: ChangeType
    component_path: str  # e.g., "routing_rules.medical_specialties"
    current_config: Dict[str, Any]
    proposed_config: Dict[str, Any]
    confidence: float
    justification: str
    impact_assessment: Dict[str, Any]
    rollback_plan: Dict[str, Any]
    prerequisites: List[str]
    error_patterns: List[str]  # IDs of error patterns that drive this change

class PatternRecognitionEngine:
    """
    Advanced pattern recognition engine that identifies systematic issues
    and classifies the types of changes needed.
    """

    def __init__(self, db_path: str = "adaptive_system.db"):
        self.db_path = db_path
        self._init_database()

        # Pattern detection thresholds
        self.min_pattern_frequency = 3
        self.min_pattern_confidence = 0.7
        self.pattern_time_window_days = 30

        # Change classification rules
        self.domain_routing_rules = {
            'medical': ['cardiologist', 'oncologist', 'radiologist'],
            'legal': ['contract_specialist', 'compliance_officer'],
            'financial': ['cpa', 'tax_specialist', 'auditor']
        }

    def _init_database(self):
        """Initialize database tables for pattern storage"""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS error_patterns (
                    pattern_id TEXT PRIMARY KEY,
                    pattern_type TEXT NOT NULL,
                    description TEXT NOT NULL,
                    frequency INTEGER NOT NULL,
                    confidence REAL NOT NULL,
                    affected_domains TEXT NOT NULL,  -- JSON array
                    affected_components TEXT NOT NULL,  -- JSON array
                    severity TEXT NOT NULL,
                    examples TEXT NOT NULL,  -- JSON array
                    first_observed TEXT NOT NULL,
                    last_observed TEXT NOT NULL,
                    suggested_changes TEXT NOT NULL,  -- JSON array
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
            """)

            conn.execute("""
                CREATE TABLE IF NOT EXISTS change_patterns (
                    change_id TEXT PRIMARY KEY,
                    change_type TEXT NOT NULL,
                    component_path TEXT NOT NULL,
                    current_config TEXT NOT NULL,  -- JSON
                    proposed_config TEXT NOT NULL,  -- JSON
                    confidence REAL NOT NULL,
                    justification TEXT NOT NULL,
                    impact_assessment TEXT NOT NULL,  -- JSON
                    rollback_plan TEXT NOT NULL,  -- JSON
                    prerequisites TEXT NOT NULL,  -- JSON array
                    error_patterns TEXT NOT NULL,  -- JSON array
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    status TEXT NOT NULL DEFAULT 'pending'
                )
            """)

            conn.execute("""
                CREATE TABLE IF NOT EXISTS pattern_evolution (
                    evolution_id TEXT PRIMARY KEY,
                    pattern_id TEXT NOT NULL,
                    evolution_type TEXT NOT NULL,
                    old_values TEXT NOT NULL,  -- JSON
                    new_values TEXT NOT NULL,  -- JSON
                    trigger_event TEXT NOT NULL,
                    confidence_change REAL NOT NULL,
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
            """)

            conn.commit()

    async def analyze_feedback_patterns(self, feedback_items: List[Dict[str, Any]]) -> List[ErrorPattern]:
        """
        Analyze feedback items to identify systematic error patterns
        """
        logger.info(f"Analyzing {len(feedback_items)} feedback items for patterns")

        # Group feedback by various dimensions
        error_clusters = self._cluster_feedback_items(feedback_items)

        # Identify patterns within each cluster
        error_patterns = []
        for cluster_key, cluster_items in error_clusters.items():
            patterns = await self._identify_cluster_patterns(cluster_key, cluster_items)
            error_patterns.extend(patterns)

        # Store patterns in database
        await self._store_error_patterns(error_patterns)

        logger.info(f"Identified {len(error_patterns)} error patterns")
        return error_patterns

    def _cluster_feedback_items(self, feedback_items: List[Dict[str, Any]]) -> Dict[str, List[Dict[str, Any]]]:
        """
        Cluster feedback items by domain, error type, and other dimensions
        """
        clusters = defaultdict(list)

        for item in feedback_items:
            # Create cluster keys based on multiple dimensions
            domain = item.get('domain', 'unknown')
            error_type = item.get('error_type', 'unknown')
            component = item.get('component', 'unknown')

            # Primary clustering by domain + error type
            primary_key = f"{domain}::{error_type}"
            clusters[primary_key].append(item)

            # Secondary clustering by component
            component_key = f"component::{component}"
            clusters[component_key].append(item)

            # Tertiary clustering by specific patterns
            if 'pattern_indicators' in item:
                for indicator in item['pattern_indicators']:
                    pattern_key = f"pattern::{indicator}"
                    clusters[pattern_key].append(item)

        # Filter clusters with minimum frequency
        filtered_clusters = {
            key: items for key, items in clusters.items()
            if len(items) >= self.min_pattern_frequency
        }

        return filtered_clusters

    async def _identify_cluster_patterns(self, cluster_key: str, cluster_items: List[Dict[str, Any]]) -> List[ErrorPattern]:
        """
        Identify specific error patterns within a cluster
        """
        patterns = []

        # Analyze temporal distribution
        temporal_pattern = self._analyze_temporal_distribution(cluster_items)

        # Analyze error characteristics
        error_characteristics = self._analyze_error_characteristics(cluster_items)

        # Analyze impact and severity
        impact_analysis = self._analyze_impact_severity(cluster_items)

        # Create error pattern if criteria are met
        if len(cluster_items) >= self.min_pattern_frequency:
            pattern = ErrorPattern(
                pattern_id=f"pattern_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{hash(cluster_key) % 10000:04d}",
                pattern_type=self._classify_pattern_type(cluster_key, cluster_items),
                description=self._generate_pattern_description(cluster_key, cluster_items),
                frequency=len(cluster_items),
                confidence=self._calculate_pattern_confidence(cluster_items),
                affected_domains=list(set(item.get('domain', 'unknown') for item in cluster_items)),
                affected_components=list(set(item.get('component', 'unknown') for item in cluster_items)),
                severity=self._determine_pattern_severity(impact_analysis),
                examples=cluster_items[:5],  # Store first 5 examples
                first_observed=min(item.get('timestamp', datetime.now()) for item in cluster_items),
                last_observed=max(item.get('timestamp', datetime.now()) for item in cluster_items),
                suggested_changes=self._generate_suggested_changes(cluster_key, cluster_items)
            )
            patterns.append(pattern)

        return patterns

    def _analyze_temporal_distribution(self, cluster_items: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyze how errors are distributed over time"""
        timestamps = [item.get('timestamp', datetime.now()) for item in cluster_items]

        if not timestamps:
            return {'trend': 'unknown', 'frequency': 0}

        # Sort timestamps
        timestamps.sort()

        # Calculate time gaps
        time_gaps = []
        for i in range(1, len(timestamps)):
            gap = (timestamps[i] - timestamps[i-1]).total_seconds() / 3600  # hours
            time_gaps.append(gap)

        avg_gap = sum(time_gaps) / len(time_gaps) if time_gaps else 0

        # Determine trend
        recent_items = len([t for t in timestamps if (datetime.now() - t).days <= 7])
        older_items = len([t for t in timestamps if (datetime.now() - t).days > 7])

        if recent_items > older_items * 2:
            trend = 'increasing'
        elif older_items > recent_items * 2:
            trend = 'decreasing'
        else:
            trend = 'stable'

        return {
            'trend': trend,
            'frequency': len(timestamps),
            'avg_time_gap_hours': avg_gap,
            'recent_vs_older_ratio': recent_items / max(older_items, 1)
        }

    def _analyze_error_characteristics(self, cluster_items: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyze the characteristics of errors in the cluster"""

        # Count error types
        error_types = Counter(item.get('error_type', 'unknown') for item in cluster_items)

        # Count affected domains
        domains = Counter(item.get('domain', 'unknown') for item in cluster_items)

        # Count correction types
        correction_types = Counter(item.get('correction_type', 'unknown') for item in cluster_items)

        # Analyze confidence scores
        confidence_scores = [item.get('confidence', 0.5) for item in cluster_items if 'confidence' in item]
        avg_confidence = sum(confidence_scores) / len(confidence_scores) if confidence_scores else 0.5

        return {
            'primary_error_type': error_types.most_common(1)[0][0] if error_types else 'unknown',
            'error_type_distribution': dict(error_types),
            'primary_domain': domains.most_common(1)[0][0] if domains else 'unknown',
            'domain_distribution': dict(domains),
            'correction_types': dict(correction_types),
            'avg_confidence': avg_confidence,
            'confidence_variance': self._calculate_variance(confidence_scores)
        }

    def _analyze_impact_severity(self, cluster_items: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyze the impact and severity of the error pattern"""

        # Count high-impact errors
        high_impact_count = len([item for item in cluster_items if item.get('impact_level', 'low') == 'high'])

        # Analyze affected users/tasks
        affected_users = set()
        affected_tasks = set()

        for item in cluster_items:
            if 'user_id' in item:
                affected_users.add(item['user_id'])
            if 'task_id' in item:
                affected_tasks.add(item['task_id'])

        # Calculate financial impact if available
        financial_impact = sum(item.get('cost_impact', 0) for item in cluster_items)

        # Quality impact
        quality_impact = sum(item.get('quality_impact', 0) for item in cluster_items) / len(cluster_items)

        return {
            'high_impact_ratio': high_impact_count / len(cluster_items),
            'affected_users_count': len(affected_users),
            'affected_tasks_count': len(affected_tasks),
            'total_financial_impact': financial_impact,
            'avg_quality_impact': quality_impact,
            'frequency': len(cluster_items)
        }

    def _classify_pattern_type(self, cluster_key: str, cluster_items: List[Dict[str, Any]]) -> str:
        """Classify the type of pattern based on cluster characteristics"""

        # Check cluster key for hints
        if 'capacity' in cluster_key.lower():
            return 'capacity_issue'
        elif 'domain' in cluster_key.lower():
            return 'domain_specific_error'
        elif 'quality' in cluster_key.lower():
            return 'quality_drift'
        elif 'routing' in cluster_key.lower():
            return 'routing_error'
        elif 'automation' in cluster_key.lower():
            return 'automation_failure'

        # Analyze cluster items for pattern type
        error_types = [item.get('error_type', '') for item in cluster_items]

        if any('overload' in et.lower() or 'capacity' in et.lower() for et in error_types):
            return 'capacity_issue'
        elif any('wrong_expert' in et.lower() or 'routing' in et.lower() for et in error_types):
            return 'routing_error'
        elif any('accuracy' in et.lower() or 'quality' in et.lower() for et in error_types):
            return 'quality_drift'
        elif any('timeout' in et.lower() or 'performance' in et.lower() for et in error_types):
            return 'performance_issue'
        else:
            return 'general_error'

    def _generate_pattern_description(self, cluster_key: str, cluster_items: List[Dict[str, Any]]) -> str:
        """Generate a human-readable description of the pattern"""

        pattern_type = self._classify_pattern_type(cluster_key, cluster_items)
        frequency = len(cluster_items)
        primary_domain = Counter(item.get('domain', 'unknown') for item in cluster_items).most_common(1)[0][0]

        if pattern_type == 'capacity_issue':
            return f"Capacity overload detected in {primary_domain} domain with {frequency} incidents. Tasks taking longer than expected or being rejected due to expert unavailability."
        elif pattern_type == 'domain_specific_error':
            return f"Domain-specific errors in {primary_domain} with {frequency} incidents. Experts may need additional training or certification requirements may need adjustment."
        elif pattern_type == 'quality_drift':
            return f"Quality drift detected in {primary_domain} with {frequency} incidents. Accuracy falling below acceptable thresholds, requiring process adjustments."
        elif pattern_type == 'routing_error':
            return f"Routing errors in {primary_domain} with {frequency} incidents. Tasks being assigned to inappropriate experts or automation levels."
        elif pattern_type == 'automation_failure':
            return f"Automation failures in {primary_domain} with {frequency} incidents. AI models producing incorrect results requiring human intervention."
        else:
            return f"General error pattern in {primary_domain} with {frequency} incidents requiring investigation."

    def _calculate_pattern_confidence(self, cluster_items: List[Dict[str, Any]]) -> float:
        """Calculate confidence score for the identified pattern"""

        # Base confidence on frequency
        frequency_score = min(len(cluster_items) / 10, 1.0)  # Max 1.0 at 10+ incidents

        # Boost confidence for recent patterns
        recent_count = len([item for item in cluster_items
                          if (datetime.now() - item.get('timestamp', datetime.now())).days <= 7])
        recency_score = recent_count / len(cluster_items)

        # Boost confidence for consistent patterns
        error_types = [item.get('error_type', '') for item in cluster_items]
        consistency_score = Counter(error_types).most_common(1)[0][1] / len(cluster_items)

        # Combined confidence
        confidence = (frequency_score * 0.4 + recency_score * 0.3 + consistency_score * 0.3)

        return min(confidence, 1.0)

    def _determine_pattern_severity(self, impact_analysis: Dict[str, Any]) -> PatternSeverity:
        """Determine severity level based on impact analysis"""

        high_impact_ratio = impact_analysis.get('high_impact_ratio', 0)
        frequency = impact_analysis.get('frequency', 0)
        financial_impact = impact_analysis.get('total_financial_impact', 0)
        quality_impact = impact_analysis.get('avg_quality_impact', 0)

        # Calculate severity score
        severity_score = 0

        if high_impact_ratio > 0.7:
            severity_score += 3
        elif high_impact_ratio > 0.4:
            severity_score += 2
        elif high_impact_ratio > 0.2:
            severity_score += 1

        if frequency > 20:
            severity_score += 3
        elif frequency > 10:
            severity_score += 2
        elif frequency > 5:
            severity_score += 1

        if financial_impact > 10000:
            severity_score += 3
        elif financial_impact > 5000:
            severity_score += 2
        elif financial_impact > 1000:
            severity_score += 1

        if quality_impact > 0.3:
            severity_score += 2
        elif quality_impact > 0.1:
            severity_score += 1

        # Map to severity levels
        if severity_score >= 8:
            return PatternSeverity.CRITICAL
        elif severity_score >= 5:
            return PatternSeverity.HIGH
        elif severity_score >= 3:
            return PatternSeverity.MEDIUM
        else:
            return PatternSeverity.LOW

    def _generate_suggested_changes(self, cluster_key: str, cluster_items: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Generate suggested changes based on the pattern"""

        pattern_type = self._classify_pattern_type(cluster_key, cluster_items)
        suggestions = []

        if pattern_type == 'capacity_issue':
            suggestions.extend([
                {
                    'change_type': 'routing_rules',
                    'description': 'Add load balancing rules to distribute work more evenly',
                    'priority': 'high'
                },
                {
                    'change_type': 'expert_certification',
                    'description': 'Expand expert pool by allowing cross-training',
                    'priority': 'medium'
                }
            ])

        elif pattern_type == 'domain_specific_error':
            suggestions.extend([
                {
                    'change_type': 'routing_rules',
                    'description': 'Route specific case types to specialists',
                    'priority': 'high'
                },
                {
                    'change_type': 'quality_threshold',
                    'description': 'Increase review requirements for this domain',
                    'priority': 'medium'
                }
            ])

        elif pattern_type == 'quality_drift':
            suggestions.extend([
                {
                    'change_type': 'quality_threshold',
                    'description': 'Tighten quality thresholds and increase sampling',
                    'priority': 'high'
                },
                {
                    'change_type': 'workflow_definition',
                    'description': 'Add additional quality gates',
                    'priority': 'medium'
                }
            ])

        elif pattern_type == 'routing_error':
            suggestions.extend([
                {
                    'change_type': 'routing_rules',
                    'description': 'Update routing logic based on error patterns',
                    'priority': 'high'
                },
                {
                    'change_type': 'ai_model_config',
                    'description': 'Retrain routing model with new examples',
                    'priority': 'medium'
                }
            ])

        return suggestions

    async def generate_change_patterns(self, error_patterns: List[ErrorPattern]) -> List[ChangePattern]:
        """
        Generate specific change patterns from identified error patterns
        """
        logger.info(f"Generating change patterns from {len(error_patterns)} error patterns")

        change_patterns = []

        for error_pattern in error_patterns:
            # Generate changes based on pattern type and suggestions
            changes = await self._create_changes_for_pattern(error_pattern)
            change_patterns.extend(changes)

        # Store change patterns in database
        await self._store_change_patterns(change_patterns)

        logger.info(f"Generated {len(change_patterns)} change patterns")
        return change_patterns

    async def _create_changes_for_pattern(self, error_pattern: ErrorPattern) -> List[ChangePattern]:
        """Create specific change patterns for an error pattern"""

        changes = []

        for suggestion in error_pattern.suggested_changes:
            change_type = ChangeType(suggestion['change_type'])

            if change_type == ChangeType.ROUTING_RULES:
                change = await self._create_routing_rule_change(error_pattern, suggestion)
                if change:
                    changes.append(change)

            elif change_type == ChangeType.QUALITY_THRESHOLD:
                change = await self._create_quality_threshold_change(error_pattern, suggestion)
                if change:
                    changes.append(change)

            elif change_type == ChangeType.AI_MODEL_CONFIG:
                change = await self._create_ai_model_config_change(error_pattern, suggestion)
                if change:
                    changes.append(change)

            elif change_type == ChangeType.WORKFLOW_DEFINITION:
                change = await self._create_workflow_definition_change(error_pattern, suggestion)
                if change:
                    changes.append(change)

        return changes

    async def _create_routing_rule_change(self, error_pattern: ErrorPattern, suggestion: Dict[str, Any]) -> Optional[ChangePattern]:
        """Create a routing rule change pattern"""

        if error_pattern.pattern_type == 'capacity_issue':
            # Load balancing change
            return ChangePattern(
                change_id=f"routing_{error_pattern.pattern_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                change_type=ChangeType.ROUTING_RULES,
                component_path="routing_rules.load_balancing",
                current_config={
                    "max_concurrent_tasks_per_expert": 5,
                    "overflow_strategy": "queue"
                },
                proposed_config={
                    "max_concurrent_tasks_per_expert": 3,
                    "overflow_strategy": "redistribute",
                    "cross_training_enabled": True
                },
                confidence=error_pattern.confidence,
                justification=f"Capacity overload detected with {error_pattern.frequency} incidents. Reducing concurrent tasks and enabling redistribution.",
                impact_assessment={
                    "estimated_throughput_change": -0.1,
                    "estimated_quality_improvement": 0.15,
                    "affected_experts": len(set(ex.get('expert_id', '') for ex in error_pattern.examples if ex.get('expert_id')))
                },
                rollback_plan={
                    "action": "revert_config",
                    "monitoring_period_hours": 48,
                    "rollback_triggers": ["throughput_drop > 20%", "expert_utilization < 60%"]
                },
                prerequisites=["expert_availability_check", "workload_analysis"],
                error_patterns=[error_pattern.pattern_id]
            )

        elif error_pattern.pattern_type == 'domain_specific_error':
            # Specialist routing change
            primary_domain = error_pattern.affected_domains[0] if error_pattern.affected_domains else 'unknown'

            return ChangePattern(
                change_id=f"routing_{error_pattern.pattern_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                change_type=ChangeType.ROUTING_RULES,
                component_path=f"routing_rules.domain_specialists.{primary_domain}",
                current_config={
                    "specialist_required": False,
                    "confidence_threshold": 0.8
                },
                proposed_config={
                    "specialist_required": True,
                    "confidence_threshold": 0.9,
                    "required_certifications": self.domain_routing_rules.get(primary_domain, [])
                },
                confidence=error_pattern.confidence,
                justification=f"Domain-specific errors in {primary_domain} require specialist expertise",
                impact_assessment={
                    "estimated_accuracy_improvement": 0.2,
                    "estimated_cost_increase": 0.15,
                    "estimated_throughput_change": -0.05
                },
                rollback_plan={
                    "action": "revert_config",
                    "monitoring_period_hours": 72,
                    "rollback_triggers": ["accuracy_improvement < 10%", "cost_increase > 25%"]
                },
                prerequisites=["specialist_availability_check"],
                error_patterns=[error_pattern.pattern_id]
            )

        return None

    async def _create_quality_threshold_change(self, error_pattern: ErrorPattern, suggestion: Dict[str, Any]) -> Optional[ChangePattern]:
        """Create a quality threshold change pattern"""

        if error_pattern.pattern_type == 'quality_drift':
            primary_domain = error_pattern.affected_domains[0] if error_pattern.affected_domains else 'general'

            return ChangePattern(
                change_id=f"quality_{error_pattern.pattern_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                change_type=ChangeType.QUALITY_THRESHOLD,
                component_path=f"quality_thresholds.{primary_domain}",
                current_config={
                    "accuracy_threshold": 0.95,
                    "review_sampling_rate": 0.1,
                    "escalation_threshold": 0.90
                },
                proposed_config={
                    "accuracy_threshold": 0.98,
                    "review_sampling_rate": 0.2,
                    "escalation_threshold": 0.95
                },
                confidence=error_pattern.confidence,
                justification=f"Quality drift detected requiring tighter thresholds in {primary_domain}",
                impact_assessment={
                    "estimated_quality_improvement": 0.25,
                    "estimated_cost_increase": 0.20,
                    "estimated_throughput_change": -0.15
                },
                rollback_plan={
                    "action": "gradual_revert",
                    "monitoring_period_hours": 168,  # 1 week
                    "rollback_triggers": ["cost_increase > 30%", "expert_burnout_detected"]
                },
                prerequisites=["quality_measurement_validation"],
                error_patterns=[error_pattern.pattern_id]
            )

        return None

    async def _create_ai_model_config_change(self, error_pattern: ErrorPattern, suggestion: Dict[str, Any]) -> Optional[ChangePattern]:
        """Create an AI model configuration change pattern"""

        if error_pattern.pattern_type in ['automation_failure', 'routing_error']:

            return ChangePattern(
                change_id=f"ai_model_{error_pattern.pattern_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                change_type=ChangeType.AI_MODEL_CONFIG,
                component_path="ai_models.task_routing",
                current_config={
                    "model_version": "v1.2.3",
                    "confidence_threshold": 0.8,
                    "retraining_frequency": "monthly"
                },
                proposed_config={
                    "model_version": "v1.2.4_retrained",
                    "confidence_threshold": 0.85,
                    "retraining_frequency": "weekly",
                    "additional_training_data": f"error_pattern_{error_pattern.pattern_id}_examples"
                },
                confidence=error_pattern.confidence * 0.8,  # Lower confidence for model changes
                justification=f"Model retraining required due to systematic {error_pattern.pattern_type} errors",
                impact_assessment={
                    "estimated_accuracy_improvement": 0.1,
                    "retraining_cost": 5000,
                    "deployment_risk": "medium"
                },
                rollback_plan={
                    "action": "model_rollback",
                    "monitoring_period_hours": 24,
                    "rollback_triggers": ["accuracy_drop > 5%", "prediction_latency > 2x"]
                },
                prerequisites=["model_validation", "a_b_testing_setup"],
                error_patterns=[error_pattern.pattern_id]
            )

        return None

    async def _create_workflow_definition_change(self, error_pattern: ErrorPattern, suggestion: Dict[str, Any]) -> Optional[ChangePattern]:
        """Create a workflow definition change pattern"""

        if error_pattern.pattern_type == 'quality_drift':
            primary_domain = error_pattern.affected_domains[0] if error_pattern.affected_domains else 'general'

            return ChangePattern(
                change_id=f"workflow_{error_pattern.pattern_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                change_type=ChangeType.WORKFLOW_DEFINITION,
                component_path=f"workflows.{primary_domain}_annotation",
                current_config={
                    "steps": [
                        {"id": "initial_annotation", "human_review_rate": 0.1},
                        {"id": "quality_check", "threshold": 0.95}
                    ]
                },
                proposed_config={
                    "steps": [
                        {"id": "initial_annotation", "human_review_rate": 0.2},
                        {"id": "peer_review", "sampling_rate": 0.1},
                        {"id": "quality_check", "threshold": 0.98},
                        {"id": "final_validation", "specialist_review": True}
                    ]
                },
                confidence=error_pattern.confidence,
                justification=f"Additional quality gates needed for {primary_domain} due to quality drift",
                impact_assessment={
                    "estimated_quality_improvement": 0.3,
                    "estimated_cost_increase": 0.25,
                    "estimated_throughput_change": -0.2
                },
                rollback_plan={
                    "action": "remove_added_steps",
                    "monitoring_period_hours": 120,  # 5 days
                    "rollback_triggers": ["throughput_drop > 25%", "cost_increase > 35%"]
                },
                prerequisites=["workflow_testing", "expert_training"],
                error_patterns=[error_pattern.pattern_id]
            )

        return None

    async def _store_error_patterns(self, error_patterns: List[ErrorPattern]):
        """Store error patterns in database"""
        with sqlite3.connect(self.db_path) as conn:
            for pattern in error_patterns:
                conn.execute("""
                    INSERT OR REPLACE INTO error_patterns
                    (pattern_id, pattern_type, description, frequency, confidence,
                     affected_domains, affected_components, severity, examples,
                     first_observed, last_observed, suggested_changes)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    pattern.pattern_id,
                    pattern.pattern_type,
                    pattern.description,
                    pattern.frequency,
                    pattern.confidence,
                    json.dumps(pattern.affected_domains),
                    json.dumps(pattern.affected_components),
                    pattern.severity.value,
                    json.dumps([asdict(ex) for ex in pattern.examples] if hasattr(pattern.examples[0], '__dict__') else pattern.examples),
                    pattern.first_observed.isoformat(),
                    pattern.last_observed.isoformat(),
                    json.dumps(pattern.suggested_changes)
                ))
            conn.commit()

    async def _store_change_patterns(self, change_patterns: List[ChangePattern]):
        """Store change patterns in database"""
        with sqlite3.connect(self.db_path) as conn:
            for change in change_patterns:
                conn.execute("""
                    INSERT OR REPLACE INTO change_patterns
                    (change_id, change_type, component_path, current_config,
                     proposed_config, confidence, justification, impact_assessment,
                     rollback_plan, prerequisites, error_patterns)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    change.change_id,
                    change.change_type.value,
                    change.component_path,
                    json.dumps(change.current_config),
                    json.dumps(change.proposed_config),
                    change.confidence,
                    change.justification,
                    json.dumps(change.impact_assessment),
                    json.dumps(change.rollback_plan),
                    json.dumps(change.prerequisites),
                    json.dumps(change.error_patterns)
                ))
            conn.commit()

    def _calculate_variance(self, values: List[float]) -> float:
        """Calculate variance of a list of values"""
        if not values:
            return 0.0

        mean = sum(values) / len(values)
        variance = sum((x - mean) ** 2 for x in values) / len(values)
        return variance

# Example usage and testing
async def test_pattern_recognition():
    """Test the pattern recognition engine"""

    engine = PatternRecognitionEngine()

    # Sample feedback items for testing
    sample_feedback = [
        {
            'feedback_id': 'fb_001',
            'domain': 'medical',
            'error_type': 'wrong_expert_assignment',
            'component': 'routing_system',
            'timestamp': datetime.now() - timedelta(days=1),
            'confidence': 0.8,
            'impact_level': 'high',
            'cost_impact': 500,
            'quality_impact': 0.2,
            'user_id': 'expert_123',
            'task_id': 'task_456',
            'correction_type': 'routing_correction'
        },
        {
            'feedback_id': 'fb_002',
            'domain': 'medical',
            'error_type': 'wrong_expert_assignment',
            'component': 'routing_system',
            'timestamp': datetime.now() - timedelta(hours=12),
            'confidence': 0.9,
            'impact_level': 'medium',
            'cost_impact': 300,
            'quality_impact': 0.15,
            'user_id': 'expert_124',
            'task_id': 'task_457',
            'correction_type': 'routing_correction'
        },
        {
            'feedback_id': 'fb_003',
            'domain': 'medical',
            'error_type': 'wrong_expert_assignment',
            'component': 'routing_system',
            'timestamp': datetime.now() - timedelta(hours=6),
            'confidence': 0.85,
            'impact_level': 'high',
            'cost_impact': 800,
            'quality_impact': 0.25,
            'user_id': 'expert_125',
            'task_id': 'task_458',
            'correction_type': 'routing_correction'
        }
    ]

    # Analyze patterns
    error_patterns = await engine.analyze_feedback_patterns(sample_feedback)

    # Generate change patterns
    change_patterns = await engine.generate_change_patterns(error_patterns)

    print("Error Patterns Identified:")
    for pattern in error_patterns:
        print(f"- {pattern.pattern_id}: {pattern.description}")
        print(f"  Confidence: {pattern.confidence:.2f}, Severity: {pattern.severity.value}")

    print("\nChange Patterns Generated:")
    for change in change_patterns:
        print(f"- {change.change_id}: {change.change_type.value}")
        print(f"  Component: {change.component_path}")
        print(f"  Justification: {change.justification}")

if __name__ == "__main__":
    asyncio.run(test_pattern_recognition())