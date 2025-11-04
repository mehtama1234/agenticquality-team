"""
Task Definition - Core MoE Data Structures
==========================================

Clean, simple task representations for the MoE system.
Designed for easy use by development teams.
"""

from typing import Dict, List, Any, Optional
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
import uuid

class TaskStatus(Enum):
    """Task execution status"""
    CREATED = "created"
    ROUTING = "routing"
    EXECUTING = "executing"
    AGGREGATING = "aggregating"
    EVALUATING = "evaluating"
    COMPLETED = "completed"
    FAILED = "failed"

class TaskPriority(Enum):
    """Task priority levels"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

@dataclass
class Task:
    """
    Core Task representation - Simple and clean

    Example:
    -------
    task = Task(
        description="Analyze medical document",
        data={"content": "...", "patient_id": "123"},
        domain="medical"
    )
    """
    # Core task data
    description: str
    data: Dict[str, Any]

    # Optional configuration
    domain: Optional[str] = None
    priority: TaskPriority = TaskPriority.MEDIUM
    requested_experts: Optional[List[str]] = None
    timeout_seconds: Optional[int] = None

    # System-managed fields
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = field(default_factory=datetime.now)
    status: TaskStatus = TaskStatus.CREATED

    # Context and metadata
    context: Dict[str, Any] = field(default_factory=dict)
    requirements: Dict[str, Any] = field(default_factory=dict)

    def __post_init__(self):
        """Post-initialization processing"""
        # Auto-detect domain if not provided
        if self.domain is None:
            self.domain = self._auto_detect_domain()

        # Set default timeout based on priority
        if self.timeout_seconds is None:
            timeout_map = {
                TaskPriority.LOW: 600,      # 10 minutes
                TaskPriority.MEDIUM: 300,   # 5 minutes
                TaskPriority.HIGH: 180,     # 3 minutes
                TaskPriority.CRITICAL: 60   # 1 minute
            }
            self.timeout_seconds = timeout_map[self.priority]

    def _auto_detect_domain(self) -> str:
        """Auto-detect domain from task description and data"""
        description_lower = self.description.lower()

        # Medical keywords
        medical_keywords = ["medical", "patient", "diagnosis", "treatment", "clinical", "hospital"]
        if any(keyword in description_lower for keyword in medical_keywords):
            return "medical"

        # Legal keywords
        legal_keywords = ["legal", "contract", "compliance", "regulation", "law", "court"]
        if any(keyword in description_lower for keyword in legal_keywords):
            return "legal"

        # Entertainment keywords
        entertainment_keywords = ["entertainment", "content", "media", "platform", "audience"]
        if any(keyword in description_lower for keyword in entertainment_keywords):
            return "entertainment"

        # Financial keywords
        financial_keywords = ["trading", "financial", "market", "portfolio", "investment"]
        if any(keyword in description_lower for keyword in financial_keywords):
            return "financial"

        # Default to general
        return "general"

    def to_dict(self) -> Dict[str, Any]:
        """Convert task to dictionary for serialization"""
        return {
            'id': self.id,
            'description': self.description,
            'domain': self.domain,
            'priority': self.priority.value,
            'status': self.status.value,
            'created_at': self.created_at.isoformat(),
            'timeout_seconds': self.timeout_seconds,
            'requested_experts': self.requested_experts,
            'data': self.data,
            'context': self.context,
            'requirements': self.requirements
        }

@dataclass
class TaskResult:
    """
    Task execution result - Clean output for teams

    Example:
    -------
    result = TaskResult(
        task_id="123",
        success=True,
        output={"analysis": "...", "confidence": 0.95},
        confidence=0.95,
        processing_time_seconds=2.5
    )
    """
    # Core result data
    task_id: str
    success: bool
    output: Dict[str, Any]
    confidence: float

    # Performance metrics
    processing_time_seconds: float
    experts_used: List[str]
    routing_reason: str
    quality_score: float

    # Optional fields
    error: Optional[str] = None
    warnings: List[str] = field(default_factory=list)
    metadata: Dict[str, Any] = field(default_factory=dict)

    # Quality indicators
    requires_human_review: bool = False
    review_reasons: List[str] = field(default_factory=list)

    def __post_init__(self):
        """Post-initialization processing"""
        # Determine if human review is needed
        if not self.requires_human_review:
            self.requires_human_review = (
                self.confidence < 0.8 or
                self.quality_score < 0.7 or
                len(self.warnings) > 0
            )

    def to_dict(self) -> Dict[str, Any]:
        """Convert result to dictionary for serialization"""
        return {
            'task_id': self.task_id,
            'success': self.success,
            'output': self.output,
            'confidence': self.confidence,
            'processing_time_seconds': self.processing_time_seconds,
            'experts_used': self.experts_used,
            'routing_reason': self.routing_reason,
            'quality_score': self.quality_score,
            'error': self.error,
            'warnings': self.warnings,
            'metadata': self.metadata,
            'requires_human_review': self.requires_human_review,
            'review_reasons': self.review_reasons
        }

    def is_high_quality(self) -> bool:
        """Check if result meets high quality standards"""
        return (
            self.success and
            self.confidence >= 0.9 and
            self.quality_score >= 0.85 and
            len(self.warnings) == 0
        )

    def get_summary(self) -> str:
        """Get human-readable result summary"""
        if not self.success:
            return f"Task failed: {self.error}"

        quality = "high" if self.is_high_quality() else "medium" if self.quality_score >= 0.7 else "low"
        review_note = " (requires review)" if self.requires_human_review else ""

        return (
            f"Task completed successfully in {self.processing_time_seconds:.1f}s "
            f"with {quality} quality (confidence: {self.confidence:.2f}){review_note}"
        )

# Utility functions for teams

def create_simple_task(description: str, data: Dict[str, Any], domain: str = None) -> Task:
    """Create a simple task - convenience function for teams"""
    return Task(description=description, data=data, domain=domain)

def create_priority_task(description: str, data: Dict[str, Any], priority: TaskPriority) -> Task:
    """Create a task with specific priority"""
    return Task(description=description, data=data, priority=priority)

def create_expert_task(description: str, data: Dict[str, Any], experts: List[str]) -> Task:
    """Create a task for specific experts"""
    return Task(description=description, data=data, requested_experts=experts)