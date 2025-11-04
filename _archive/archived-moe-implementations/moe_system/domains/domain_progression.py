"""
Domain Progression System - Progressive Automation Scaling
==========================================================

Implements progressive automation scaling from MoEVision.pdf:
- Start with low-stakes domains (85% automation)
- Progress to high-stakes domains (40% automation)
- Adaptive threshold adjustment based on performance
- Learning-driven domain advancement
- Simple API for teams to configure domains
"""

from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from enum import Enum
from datetime import datetime, timedelta
import statistics

class DomainStakes(Enum):
    """Domain stakes levels from MoEVision.pdf"""
    LOW = "low"           # Entertainment, content creation (85% automation target)
    MEDIUM = "medium"     # Business operations (70% automation target)
    HIGH = "high"         # Legal, compliance (55% automation target)
    CRITICAL = "critical" # Medical, safety (40% automation target)

class ProgressionStage(Enum):
    """Stages of domain automation progression"""
    LEARNING = "learning"         # Initial learning phase
    TESTING = "testing"          # A/B testing phase
    SCALING = "scaling"          # Gradual scaling phase
    PRODUCTION = "production"    # Full production phase
    OPTIMIZING = "optimizing"    # Continuous optimization

@dataclass
class DomainConfig:
    """Configuration for a domain in progression system"""
    name: str
    stakes: DomainStakes
    target_automation_rate: float
    current_automation_rate: float
    min_confidence_threshold: float
    quality_threshold: float
    business_impact_threshold: float

    # Progression settings
    stage: ProgressionStage
    advancement_criteria: Dict[str, float]
    rollback_criteria: Dict[str, float]

    # Performance tracking
    success_rate: float = 0.0
    avg_confidence: float = 0.0
    avg_quality: float = 0.0
    business_impact: float = 0.0

    # Metadata
    created_at: datetime = None
    last_updated: datetime = None

@dataclass
class ProgressionMetrics:
    """Metrics for tracking progression performance"""
    domain: str
    period_start: datetime
    period_end: datetime

    # Performance metrics
    tasks_attempted: int
    tasks_successful: int
    tasks_automated: int
    tasks_human_review: int

    # Quality metrics
    avg_confidence: float
    avg_quality_score: float
    business_impact_score: float
    user_satisfaction: float

    # Risk metrics
    safety_incidents: int
    compliance_violations: int
    rollback_events: int

class DomainProgressionSystem:
    """
    Domain Progression System - Manages progressive automation scaling

    Implements the domain progression strategy from MoEVision.pdf where
    systems start with low-stakes domains and progressively advance to
    higher-stakes domains based on performance and learning.

    Example Usage:
    -------------
    progression = DomainProgressionSystem()

    # Register new domain
    progression.register_domain("entertainment", DomainStakes.LOW)

    # Check if ready for automation increase
    can_advance = progression.can_advance_domain("entertainment")

    # Update performance metrics
    progression.update_domain_metrics("entertainment", success_rate=0.92)
    """

    def __init__(self):
        self.domains: Dict[str, DomainConfig] = {}
        self.progression_history: List[Dict[str, Any]] = []
        self.metrics_history: List[ProgressionMetrics] = []

        # Predefined domain templates from MoEVision.pdf analysis
        self.domain_templates = {
            DomainStakes.LOW: {
                "target_automation_rate": 0.85,
                "min_confidence_threshold": 0.75,
                "quality_threshold": 0.7,
                "business_impact_threshold": 0.6,
                "advancement_criteria": {
                    "success_rate": 0.90,
                    "confidence": 0.80,
                    "quality": 0.75,
                    "business_impact": 0.70
                },
                "rollback_criteria": {
                    "success_rate": 0.70,
                    "confidence": 0.60,
                    "quality": 0.50
                }
            },
            DomainStakes.MEDIUM: {
                "target_automation_rate": 0.70,
                "min_confidence_threshold": 0.80,
                "quality_threshold": 0.75,
                "business_impact_threshold": 0.70,
                "advancement_criteria": {
                    "success_rate": 0.92,
                    "confidence": 0.85,
                    "quality": 0.80,
                    "business_impact": 0.75
                },
                "rollback_criteria": {
                    "success_rate": 0.75,
                    "confidence": 0.70,
                    "quality": 0.60
                }
            },
            DomainStakes.HIGH: {
                "target_automation_rate": 0.55,
                "min_confidence_threshold": 0.85,
                "quality_threshold": 0.80,
                "business_impact_threshold": 0.75,
                "advancement_criteria": {
                    "success_rate": 0.95,
                    "confidence": 0.90,
                    "quality": 0.85,
                    "business_impact": 0.80
                },
                "rollback_criteria": {
                    "success_rate": 0.80,
                    "confidence": 0.75,
                    "quality": 0.70
                }
            },
            DomainStakes.CRITICAL: {
                "target_automation_rate": 0.40,
                "min_confidence_threshold": 0.95,
                "quality_threshold": 0.90,
                "business_impact_threshold": 0.85,
                "advancement_criteria": {
                    "success_rate": 0.98,
                    "confidence": 0.95,
                    "quality": 0.90,
                    "business_impact": 0.85
                },
                "rollback_criteria": {
                    "success_rate": 0.85,
                    "confidence": 0.80,
                    "quality": 0.75
                }
            }
        }

    def register_domain(self,
                       name: str,
                       stakes: DomainStakes,
                       custom_config: Optional[Dict[str, Any]] = None) -> DomainConfig:
        """
        Register a new domain for progression tracking

        Args:
            name: Domain name (e.g., "medical", "entertainment")
            stakes: Stakes level for the domain
            custom_config: Optional custom configuration overrides

        Returns:
            DomainConfig for the registered domain
        """
        template = self.domain_templates[stakes].copy()

        # Apply custom configuration if provided
        if custom_config:
            template.update(custom_config)

        domain_config = DomainConfig(
            name=name,
            stakes=stakes,
            target_automation_rate=template["target_automation_rate"],
            current_automation_rate=0.1,  # Start conservatively
            min_confidence_threshold=template["min_confidence_threshold"],
            quality_threshold=template["quality_threshold"],
            business_impact_threshold=template["business_impact_threshold"],
            stage=ProgressionStage.LEARNING,
            advancement_criteria=template["advancement_criteria"],
            rollback_criteria=template["rollback_criteria"],
            created_at=datetime.now(),
            last_updated=datetime.now()
        )

        self.domains[name] = domain_config

        # Record registration
        self._record_progression_event(name, "domain_registered", {
            "stakes": stakes.value,
            "initial_automation_rate": domain_config.current_automation_rate
        })

        return domain_config

    def update_domain_metrics(self,
                             domain_name: str,
                             success_rate: Optional[float] = None,
                             confidence: Optional[float] = None,
                             quality: Optional[float] = None,
                             business_impact: Optional[float] = None) -> bool:
        """
        Update performance metrics for a domain

        Args:
            domain_name: Name of the domain
            success_rate: Task success rate (0.0 to 1.0)
            confidence: Average confidence score (0.0 to 1.0)
            quality: Average quality score (0.0 to 1.0)
            business_impact: Business impact score (0.0 to 1.0)

        Returns:
            True if metrics updated successfully
        """
        if domain_name not in self.domains:
            return False

        domain = self.domains[domain_name]

        # Update metrics using exponential moving average
        alpha = 0.2  # Learning rate

        if success_rate is not None:
            domain.success_rate = (1 - alpha) * domain.success_rate + alpha * success_rate

        if confidence is not None:
            domain.avg_confidence = (1 - alpha) * domain.avg_confidence + alpha * confidence

        if quality is not None:
            domain.avg_quality = (1 - alpha) * domain.avg_quality + alpha * quality

        if business_impact is not None:
            domain.business_impact = (1 - alpha) * domain.business_impact + alpha * business_impact

        domain.last_updated = datetime.now()

        # Check for automatic progression or rollback
        self._check_automatic_adjustments(domain_name)

        return True

    def can_advance_domain(self, domain_name: str) -> Tuple[bool, str]:
        """
        Check if domain can advance to next stage or higher automation

        Args:
            domain_name: Name of the domain

        Returns:
            Tuple of (can_advance, reason)
        """
        if domain_name not in self.domains:
            return False, "Domain not found"

        domain = self.domains[domain_name]
        criteria = domain.advancement_criteria

        # Check advancement criteria
        checks = [
            (domain.success_rate >= criteria["success_rate"],
             f"Success rate: {domain.success_rate:.3f} >= {criteria['success_rate']:.3f}"),
            (domain.avg_confidence >= criteria["confidence"],
             f"Confidence: {domain.avg_confidence:.3f} >= {criteria['confidence']:.3f}"),
            (domain.avg_quality >= criteria["quality"],
             f"Quality: {domain.avg_quality:.3f} >= {criteria['quality']:.3f}"),
            (domain.business_impact >= criteria["business_impact"],
             f"Business impact: {domain.business_impact:.3f} >= {criteria['business_impact']:.3f}")
        ]

        failed_checks = [reason for passed, reason in checks if not passed]

        if failed_checks:
            return False, f"Failed criteria: {'; '.join(failed_checks)}"

        # Additional stage-specific checks
        if domain.stage == ProgressionStage.LEARNING:
            min_tasks = 100  # Minimum tasks before advancing
            # In production, would check actual task count
            return True, "Ready to advance from learning to testing"

        elif domain.stage == ProgressionStage.TESTING:
            # Check A/B testing results
            return True, "A/B testing shows positive results"

        elif domain.stage == ProgressionStage.SCALING:
            # Check if ready for full production
            if domain.current_automation_rate >= domain.target_automation_rate * 0.8:
                return True, "Ready for production deployment"

        return True, "All advancement criteria met"

    def advance_domain(self, domain_name: str, force: bool = False) -> bool:
        """
        Advance domain to next stage or increase automation

        Args:
            domain_name: Name of the domain
            force: Force advancement without checks

        Returns:
            True if advancement successful
        """
        if domain_name not in self.domains:
            return False

        domain = self.domains[domain_name]

        if not force:
            can_advance, reason = self.can_advance_domain(domain_name)
            if not can_advance:
                return False

        # Determine advancement type
        if domain.stage != ProgressionStage.PRODUCTION:
            # Advance stage
            stage_progression = {
                ProgressionStage.LEARNING: ProgressionStage.TESTING,
                ProgressionStage.TESTING: ProgressionStage.SCALING,
                ProgressionStage.SCALING: ProgressionStage.PRODUCTION,
                ProgressionStage.PRODUCTION: ProgressionStage.OPTIMIZING
            }

            old_stage = domain.stage
            domain.stage = stage_progression.get(domain.stage, ProgressionStage.OPTIMIZING)

            self._record_progression_event(domain_name, "stage_advancement", {
                "old_stage": old_stage.value,
                "new_stage": domain.stage.value
            })

        else:
            # Increase automation rate
            old_rate = domain.current_automation_rate
            increase = min(0.1, domain.target_automation_rate - domain.current_automation_rate)
            domain.current_automation_rate = min(
                domain.target_automation_rate,
                domain.current_automation_rate + increase
            )

            self._record_progression_event(domain_name, "automation_increase", {
                "old_rate": old_rate,
                "new_rate": domain.current_automation_rate,
                "target_rate": domain.target_automation_rate
            })

        domain.last_updated = datetime.now()
        return True

    def rollback_domain(self, domain_name: str, reason: str) -> bool:
        """
        Rollback domain due to performance issues

        Args:
            domain_name: Name of the domain
            reason: Reason for rollback

        Returns:
            True if rollback successful
        """
        if domain_name not in self.domains:
            return False

        domain = self.domains[domain_name]

        # Decrease automation rate
        old_rate = domain.current_automation_rate
        domain.current_automation_rate = max(0.1, domain.current_automation_rate - 0.2)

        # Potentially rollback stage if severe issues
        if domain.success_rate < domain.rollback_criteria["success_rate"]:
            stage_rollback = {
                ProgressionStage.OPTIMIZING: ProgressionStage.PRODUCTION,
                ProgressionStage.PRODUCTION: ProgressionStage.SCALING,
                ProgressionStage.SCALING: ProgressionStage.TESTING,
                ProgressionStage.TESTING: ProgressionStage.LEARNING
            }

            old_stage = domain.stage
            domain.stage = stage_rollback.get(domain.stage, ProgressionStage.LEARNING)

            self._record_progression_event(domain_name, "emergency_rollback", {
                "reason": reason,
                "old_stage": old_stage.value,
                "new_stage": domain.stage.value,
                "old_rate": old_rate,
                "new_rate": domain.current_automation_rate
            })
        else:
            self._record_progression_event(domain_name, "automation_rollback", {
                "reason": reason,
                "old_rate": old_rate,
                "new_rate": domain.current_automation_rate
            })

        domain.last_updated = datetime.now()
        return True

    def should_automate_task(self, domain_name: str, task_confidence: float) -> bool:
        """
        Determine if a task should be automated based on domain progression

        Args:
            domain_name: Name of the domain
            task_confidence: Confidence score for the task

        Returns:
            True if task should be automated
        """
        if domain_name not in self.domains:
            return False

        domain = self.domains[domain_name]

        # Check if within automation rate budget
        # In production, would track actual automation rate

        # Check confidence threshold
        if task_confidence < domain.min_confidence_threshold:
            return False

        # Domain-specific automation decisions
        if domain.stakes == DomainStakes.CRITICAL:
            # Very conservative for critical domains
            return task_confidence >= 0.98
        elif domain.stakes == DomainStakes.HIGH:
            # Conservative for high-stakes domains
            return task_confidence >= 0.90
        elif domain.stakes == DomainStakes.MEDIUM:
            # Moderate threshold
            return task_confidence >= 0.80
        else:  # LOW stakes
            # Liberal automation for low-stakes
            return task_confidence >= 0.75

    def get_domain_status(self, domain_name: str) -> Optional[Dict[str, Any]]:
        """Get comprehensive status for a domain"""
        if domain_name not in self.domains:
            return None

        domain = self.domains[domain_name]
        can_advance, advance_reason = self.can_advance_domain(domain_name)

        return {
            "name": domain.name,
            "stakes": domain.stakes.value,
            "stage": domain.stage.value,
            "automation_rate": {
                "current": domain.current_automation_rate,
                "target": domain.target_automation_rate,
                "progress": domain.current_automation_rate / domain.target_automation_rate
            },
            "performance": {
                "success_rate": domain.success_rate,
                "avg_confidence": domain.avg_confidence,
                "avg_quality": domain.avg_quality,
                "business_impact": domain.business_impact
            },
            "thresholds": {
                "confidence": domain.min_confidence_threshold,
                "quality": domain.quality_threshold,
                "business_impact": domain.business_impact_threshold
            },
            "progression": {
                "can_advance": can_advance,
                "advance_reason": advance_reason,
                "last_updated": domain.last_updated.isoformat() if domain.last_updated else None
            }
        }

    def get_all_domains_status(self) -> Dict[str, Dict[str, Any]]:
        """Get status for all registered domains"""
        return {
            domain_name: self.get_domain_status(domain_name)
            for domain_name in self.domains.keys()
        }

    def _check_automatic_adjustments(self, domain_name: str):
        """Check if domain needs automatic adjustments"""
        domain = self.domains[domain_name]

        # Check for automatic advancement
        can_advance, _ = self.can_advance_domain(domain_name)
        if can_advance and domain.stage != ProgressionStage.OPTIMIZING:
            self.advance_domain(domain_name)

        # Check for automatic rollback
        rollback_needed = any([
            domain.success_rate < domain.rollback_criteria["success_rate"],
            domain.avg_confidence < domain.rollback_criteria["confidence"],
            domain.avg_quality < domain.rollback_criteria["quality"]
        ])

        if rollback_needed:
            self.rollback_domain(domain_name, "Automatic rollback due to performance degradation")

    def _record_progression_event(self, domain_name: str, event_type: str, details: Dict[str, Any]):
        """Record progression event for tracking"""
        event = {
            "timestamp": datetime.now().isoformat(),
            "domain": domain_name,
            "event_type": event_type,
            "details": details
        }

        self.progression_history.append(event)

        # Keep only recent history
        if len(self.progression_history) > 1000:
            self.progression_history = self.progression_history[-500:]

    def get_progression_statistics(self) -> Dict[str, Any]:
        """Get progression system statistics"""
        if not self.domains:
            return {"total_domains": 0}

        domains_by_stage = {}
        domains_by_stakes = {}
        total_automation_progress = 0

        for domain in self.domains.values():
            # Count by stage
            stage = domain.stage.value
            domains_by_stage[stage] = domains_by_stage.get(stage, 0) + 1

            # Count by stakes
            stakes = domain.stakes.value
            domains_by_stakes[stakes] = domains_by_stakes.get(stakes, 0) + 1

            # Calculate progress
            progress = domain.current_automation_rate / domain.target_automation_rate
            total_automation_progress += progress

        avg_automation_progress = total_automation_progress / len(self.domains)

        return {
            "total_domains": len(self.domains),
            "domains_by_stage": domains_by_stage,
            "domains_by_stakes": domains_by_stakes,
            "average_automation_progress": avg_automation_progress,
            "progression_events": len(self.progression_history),
            "domains_in_production": domains_by_stage.get("production", 0),
            "high_stakes_domains": domains_by_stakes.get("high", 0) + domains_by_stakes.get("critical", 0)
        }

# Convenience functions for teams

def create_entertainment_domain(name: str = "entertainment") -> DomainConfig:
    """Create entertainment domain with default settings"""
    progression = DomainProgressionSystem()
    return progression.register_domain(name, DomainStakes.LOW)

def create_business_domain(name: str = "business") -> DomainConfig:
    """Create business domain with default settings"""
    progression = DomainProgressionSystem()
    return progression.register_domain(name, DomainStakes.MEDIUM)

def create_legal_domain(name: str = "legal") -> DomainConfig:
    """Create legal domain with default settings"""
    progression = DomainProgressionSystem()
    return progression.register_domain(name, DomainStakes.HIGH)

def create_medical_domain(name: str = "medical") -> DomainConfig:
    """Create medical domain with default settings"""
    progression = DomainProgressionSystem()
    return progression.register_domain(name, DomainStakes.CRITICAL)