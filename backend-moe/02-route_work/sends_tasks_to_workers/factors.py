"""
Routing Factors Calculator
=========================

Analyzes tasks to determine routing factors (stakes, novelty, speed, trust, etc.)
used for intelligent expert selection.
"""

import re
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta

from ..core.task import Task, TaskPriority, TaskType
from ..core.config import DomainStakes
from .strategies import RoutingFactors


class RoutingFactorsCalculator:
    """
    Calculates routing factors from task characteristics.

    Implements sophisticated analysis to determine:
    - Stakes: How critical is success/failure?
    - Novelty: How familiar/routine is this task?
    - Speed: How urgent is the response needed?
    - Trust: What confidence level is required?
    - Complexity: How complex is the task?
    - Cost Sensitivity: How important is cost optimization?
    """

    def __init__(self, config: Dict[str, Any] = None):
        self.config = config or {}
        self.task_history: List[Dict[str, Any]] = []

    def calculate_factors(self, task: Task) -> RoutingFactors:
        """Calculate all routing factors for a task"""

        stakes = self._calculate_stakes(task)
        novelty = self._calculate_novelty(task)
        speed = self._calculate_speed_requirement(task)
        trust = self._calculate_trust_requirement(task)
        complexity = self._calculate_complexity(task)
        cost_sensitivity = self._calculate_cost_sensitivity(task)

        return RoutingFactors(
            stakes=stakes,
            novelty=novelty,
            speed=speed,
            trust=trust,
            complexity=complexity,
            cost_sensitivity=cost_sensitivity
        )

    def _calculate_stakes(self, task: Task) -> float:
        """Calculate stakes factor (0.0 = low, 1.0 = critical)"""

        # Base stakes from domain
        domain_stakes_map = {
            DomainStakes.LOW: 0.2,      # Entertainment, gaming
            DomainStakes.MEDIUM: 0.5,   # Business, productivity
            DomainStakes.HIGH: 0.8,     # Financial, legal
            DomainStakes.CRITICAL: 0.95 # Medical, safety
        }

        base_stakes = domain_stakes_map.get(task.context.domain_stakes, 0.5)

        # Adjust based on priority
        priority_multipliers = {
            TaskPriority.LOW: 0.8,
            TaskPriority.MEDIUM: 1.0,
            TaskPriority.HIGH: 1.2,
            TaskPriority.URGENT: 1.4,
            TaskPriority.CRITICAL: 1.6
        }

        priority_multiplier = priority_multipliers.get(task.priority, 1.0)
        stakes = base_stakes * priority_multiplier

        # Adjust based on business criticality
        stakes = stakes * (0.5 + 0.5 * task.context.business_criticality)

        # Check for high-stakes keywords in description/data
        high_stakes_keywords = [
            "patient", "medical", "health", "safety", "emergency",
            "legal", "contract", "compliance", "regulation",
            "financial", "money", "payment", "trading", "investment",
            "critical", "urgent", "deadline", "production"
        ]

        text_to_check = f"{task.description} {str(task.data)}".lower()
        keyword_matches = sum(1 for keyword in high_stakes_keywords if keyword in text_to_check)

        if keyword_matches > 0:
            stakes = min(1.0, stakes + keyword_matches * 0.1)

        # Special adjustments for specific task types
        if task.task_type == TaskType.TRADE_EXECUTION:
            stakes = max(0.8, stakes)  # Trading is always high stakes
        elif task.task_type in [TaskType.DATA_ANNOTATION, TaskType.QUALITY_ANALYSIS]:
            stakes = max(0.4, stakes)  # These have medium base stakes

        return max(0.0, min(1.0, stakes))

    def _calculate_novelty(self, task: Task) -> float:
        """Calculate novelty factor (0.0 = routine, 1.0 = novel)"""

        # Base novelty from task type frequency
        base_novelty = 0.5

        # Check task history for similar tasks
        similar_tasks = self._find_similar_tasks(task)

        if len(similar_tasks) == 0:
            # Completely new type of task
            novelty = 0.9
        elif len(similar_tasks) < 3:
            # Rare task type
            novelty = 0.7
        elif len(similar_tasks) < 10:
            # Occasional task type
            novelty = 0.4
        else:
            # Common task type
            novelty = 0.2

        # Adjust based on data characteristics
        data_size = len(str(task.data))
        if data_size > 10000:  # Large/complex data
            novelty += 0.2
        elif data_size < 100:  # Very simple data
            novelty -= 0.1

        # Check for novelty indicators in task description
        novelty_keywords = [
            "new", "novel", "first time", "experimental", "prototype",
            "unique", "custom", "special", "unprecedented", "innovative"
        ]

        text_to_check = f"{task.description} {str(task.metadata)}".lower()
        novelty_matches = sum(1 for keyword in novelty_keywords if keyword in text_to_check)

        if novelty_matches > 0:
            novelty = min(1.0, novelty + novelty_matches * 0.15)

        # Domain-specific novelty adjustments
        if task.domain == "research":
            novelty += 0.2  # Research tasks are inherently more novel
        elif task.domain in ["quality", "validation"]:
            novelty -= 0.1  # Quality tasks tend to be more routine

        return max(0.0, min(1.0, novelty))

    def _calculate_speed_requirement(self, task: Task) -> float:
        """Calculate speed requirement (0.0 = no rush, 1.0 = urgent)"""

        # Base speed from priority
        priority_speed_map = {
            TaskPriority.LOW: 0.1,
            TaskPriority.MEDIUM: 0.3,
            TaskPriority.HIGH: 0.6,
            TaskPriority.URGENT: 0.9,
            TaskPriority.CRITICAL: 1.0
        }

        base_speed = priority_speed_map.get(task.priority, 0.3)

        # Check deadline urgency
        if task.deadline:
            time_to_deadline = (task.deadline - datetime.now()).total_seconds()
            if time_to_deadline < 300:  # 5 minutes
                speed = 1.0
            elif time_to_deadline < 1800:  # 30 minutes
                speed = 0.8
            elif time_to_deadline < 3600:  # 1 hour
                speed = 0.6
            else:
                speed = base_speed
        else:
            speed = base_speed

        # Trading-specific speed requirements
        if task.domain == "trading":
            if task.time_horizon == "milliseconds":
                speed = 1.0
            elif task.time_horizon == "seconds":
                speed = 0.9
            elif task.time_horizon == "minutes":
                speed = 0.7

        # Check for speed indicators in description
        speed_keywords = [
            "urgent", "immediate", "asap", "rush", "emergency",
            "real-time", "live", "instant", "fast", "quick"
        ]

        text_to_check = f"{task.description}".lower()
        speed_matches = sum(1 for keyword in speed_keywords if keyword in text_to_check)

        if speed_matches > 0:
            speed = min(1.0, speed + speed_matches * 0.2)

        # Timeout-based speed calculation
        timeout_seconds = task.context.timeout_seconds
        if timeout_seconds < 60:
            speed = max(speed, 0.8)
        elif timeout_seconds < 300:
            speed = max(speed, 0.6)

        return max(0.0, min(1.0, speed))

    def _calculate_trust_requirement(self, task: Task) -> float:
        """Calculate trust requirement (0.0 = low trust needed, 1.0 = high trust required)"""

        # Base trust from stakes (higher stakes need higher trust)
        stakes = self._calculate_stakes(task)
        base_trust = stakes * 0.8 + 0.2  # Minimum 20% trust required

        # Domain-specific trust requirements
        domain_trust_map = {
            "medical": 0.95,
            "legal": 0.90,
            "financial": 0.85,
            "safety": 0.95,
            "security": 0.90,
            "compliance": 0.85,
            "quality": 0.80,
            "business": 0.70,
            "entertainment": 0.60,
            "general": 0.65
        }

        domain_trust = domain_trust_map.get(task.domain, 0.65)
        trust = max(base_trust, domain_trust)

        # Adjust based on confidence requirements
        if task.context.min_confidence > 0.9:
            trust = max(trust, 0.9)
        elif task.context.min_confidence > 0.8:
            trust = max(trust, 0.8)

        # Check for trust indicators
        trust_keywords = [
            "accurate", "precise", "reliable", "verified", "validated",
            "certified", "compliant", "audited", "guaranteed", "critical"
        ]

        text_to_check = f"{task.description} {str(task.metadata)}".lower()
        trust_matches = sum(1 for keyword in trust_keywords if keyword in text_to_check)

        if trust_matches > 0:
            trust = min(1.0, trust + trust_matches * 0.1)

        # Human review requirement indicates high trust needs
        if task.context.require_human_review:
            trust = max(trust, 0.8)

        return max(0.0, min(1.0, trust))

    def _calculate_complexity(self, task: Task) -> float:
        """Calculate complexity factor (0.0 = simple, 1.0 = complex)"""

        base_complexity = 0.5

        # Data size complexity
        data_size = len(str(task.data))
        if data_size > 50000:
            complexity = 0.9
        elif data_size > 10000:
            complexity = 0.7
        elif data_size > 1000:
            complexity = 0.5
        else:
            complexity = 0.3

        # Number of data fields
        if isinstance(task.data, dict):
            field_count = len(task.data)
            if field_count > 20:
                complexity += 0.2
            elif field_count > 10:
                complexity += 0.1

        # Task type complexity
        complex_task_types = [
            TaskType.PORTFOLIO_OPTIMIZATION,
            TaskType.BEHAVIORAL_ANALYSIS,
            TaskType.MARKET_ANALYSIS
        ]

        if task.task_type in complex_task_types:
            complexity += 0.2

        # Multi-step or workflow complexity
        if task.context.workflow_id or len(task.context.previous_results) > 0:
            complexity += 0.1

        # Success criteria complexity
        if len(task.success_criteria) > 3:
            complexity += 0.1

        # Domain-specific complexity
        if task.domain in ["medical", "legal", "research"]:
            complexity += 0.1

        return max(0.0, min(1.0, complexity))

    def _calculate_cost_sensitivity(self, task: Task) -> float:
        """Calculate cost sensitivity (0.0 = cost doesn't matter, 1.0 = cost critical)"""

        # Base cost sensitivity from priority (higher priority = less cost sensitive)
        priority_cost_map = {
            TaskPriority.CRITICAL: 0.1,  # Cost doesn't matter for critical tasks
            TaskPriority.URGENT: 0.2,
            TaskPriority.HIGH: 0.4,
            TaskPriority.MEDIUM: 0.6,
            TaskPriority.LOW: 0.8  # Low priority tasks should be cost-conscious
        }

        base_cost_sensitivity = priority_cost_map.get(task.priority, 0.6)

        # Domain-specific cost sensitivity
        domain_cost_map = {
            "entertainment": 0.8,  # Entertainment can be cost-sensitive
            "business": 0.6,
            "quality": 0.5,
            "legal": 0.3,  # Legal accuracy matters more than cost
            "financial": 0.2,  # Financial decisions need quality over cost
            "medical": 0.1,  # Medical decisions prioritize quality
        }

        domain_cost_sensitivity = domain_cost_map.get(task.domain, 0.6)
        cost_sensitivity = max(base_cost_sensitivity, domain_cost_sensitivity)

        # Check for cost-related keywords
        cost_keywords = [
            "budget", "cost", "cheap", "efficient", "economical",
            "optimize", "minimize", "reduce", "save"
        ]

        text_to_check = f"{task.description} {str(task.metadata)}".lower()
        cost_matches = sum(1 for keyword in cost_keywords if keyword in text_to_check)

        if cost_matches > 0:
            cost_sensitivity = min(1.0, cost_sensitivity + cost_matches * 0.2)

        return max(0.0, min(1.0, cost_sensitivity))

    def _find_similar_tasks(self, task: Task) -> List[Dict[str, Any]]:
        """Find similar tasks in history for novelty assessment"""
        similar_tasks = []

        for historical_task in self.task_history:
            similarity_score = 0

            # Task type similarity
            if historical_task.get("task_type") == str(task.task_type):
                similarity_score += 0.4

            # Domain similarity
            if historical_task.get("domain") == task.domain:
                similarity_score += 0.3

            # Description similarity (simple keyword matching)
            if task.description and historical_task.get("description"):
                desc_words = set(task.description.lower().split())
                hist_words = set(historical_task.get("description", "").lower().split())
                if desc_words and hist_words:
                    word_overlap = len(desc_words.intersection(hist_words)) / len(desc_words.union(hist_words))
                    similarity_score += word_overlap * 0.3

            # Consider similar if score > 0.6
            if similarity_score > 0.6:
                similar_tasks.append(historical_task)

        return similar_tasks

    def update_task_history(self, task: Task, result: Dict[str, Any]):
        """Update task history for future novelty calculations"""
        task_record = {
            "task_type": str(task.task_type),
            "domain": task.domain,
            "description": task.description,
            "timestamp": datetime.now().isoformat(),
            "success": result.get("success", False),
            "processing_time_ms": result.get("processing_time_ms", 0)
        }

        self.task_history.append(task_record)

        # Keep only recent history (last 1000 tasks)
        if len(self.task_history) > 1000:
            self.task_history = self.task_history[-1000:]

    def explain_factors(self, task: Task, factors: RoutingFactors) -> Dict[str, str]:
        """Provide explanations for calculated factors"""
        explanations = {}

        # Stakes explanation
        if factors.stakes > 0.8:
            explanations["stakes"] = f"High stakes ({factors.stakes:.2f}) due to {task.context.domain_stakes.value} domain and {task.priority.value} priority"
        elif factors.stakes > 0.5:
            explanations["stakes"] = f"Medium stakes ({factors.stakes:.2f}) - moderate business impact expected"
        else:
            explanations["stakes"] = f"Low stakes ({factors.stakes:.2f}) - limited impact if issues occur"

        # Speed explanation
        if factors.speed > 0.8:
            explanations["speed"] = f"High speed requirement ({factors.speed:.2f}) - urgent response needed"
        elif factors.speed > 0.5:
            explanations["speed"] = f"Moderate speed requirement ({factors.speed:.2f}) - timely response expected"
        else:
            explanations["speed"] = f"Low speed requirement ({factors.speed:.2f}) - quality over speed"

        # Trust explanation
        if factors.trust > 0.8:
            explanations["trust"] = f"High trust requirement ({factors.trust:.2f}) - accuracy critical"
        else:
            explanations["trust"] = f"Standard trust requirement ({factors.trust:.2f}) - normal confidence levels"

        # Novelty explanation
        if factors.novelty > 0.7:
            explanations["novelty"] = f"High novelty ({factors.novelty:.2f}) - unfamiliar task type"
        elif factors.novelty > 0.4:
            explanations["novelty"] = f"Moderate novelty ({factors.novelty:.2f}) - some unique aspects"
        else:
            explanations["novelty"] = f"Low novelty ({factors.novelty:.2f}) - routine task type"

        return explanations