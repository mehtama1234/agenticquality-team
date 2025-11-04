"""
Base Quality Agent
==================

Abstract base class for all quality analysis agents in the Quality MOE system.
Provides common interface and functionality for specialized quality analysis.
"""

from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
from dataclasses import dataclass, field
from datetime import datetime
import uuid

from ..models.quality_signal import QualitySignal


@dataclass
class QualityInsight:
    """Result from quality agent analysis"""

    insight_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    agent_name: str = ""
    timestamp: datetime = field(default_factory=datetime.now)

    # Core analysis results
    quality_score: float = 0.0
    confidence_score: float = 0.0

    # Detailed findings
    findings: Dict[str, Any] = field(default_factory=dict)
    metrics: Dict[str, float] = field(default_factory=dict)

    # Context and metadata
    signals_analyzed: int = 0
    analysis_context: Dict[str, Any] = field(default_factory=dict)

    # Recommendations and alerts
    recommendations: List[str] = field(default_factory=list)
    alerts: List[Dict[str, Any]] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        """Convert insight to dictionary"""
        return {
            "insight_id": self.insight_id,
            "agent_name": self.agent_name,
            "timestamp": self.timestamp.isoformat(),
            "quality_score": self.quality_score,
            "confidence_score": self.confidence_score,
            "findings": self.findings,
            "metrics": self.metrics,
            "signals_analyzed": self.signals_analyzed,
            "analysis_context": self.analysis_context,
            "recommendations": self.recommendations,
            "alerts": self.alerts
        }


@dataclass
class QualityFeedback:
    """Feedback for agent learning"""

    feedback_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    insight_id: str = ""
    feedback_type: str = ""  # correction, validation, rating
    feedback_value: Any = None
    feedback_source: str = ""  # quality_manager, system, client
    timestamp: datetime = field(default_factory=datetime.now)

    context: Dict[str, Any] = field(default_factory=dict)


class BaseQualityAgent(ABC):
    """
    Abstract base class for quality analysis agents.

    All quality agents in the MOE system inherit from this class
    and implement domain-specific quality analysis logic.
    """

    def __init__(self, agent_name: str):
        self.agent_name = agent_name
        self.agent_id = str(uuid.uuid4())

        # Agent state
        self.confidence_level = 0.8  # Default confidence
        self.learning_rate = 0.1
        self.analysis_history: List[QualityInsight] = []
        self.feedback_history: List[QualityFeedback] = []

        # Configuration
        self.config: Dict[str, Any] = {
            "min_signals_for_analysis": 1,
            "confidence_threshold": 0.7,
            "enable_learning": True,
            "domain_specific": {}
        }

        # Metrics
        self.metrics = {
            "analyses_performed": 0,
            "feedback_received": 0,
            "accuracy_score": 0.8,
            "last_analysis": None
        }

    @abstractmethod
    async def analyze(self, signals: List[QualitySignal]) -> QualityInsight:
        """
        Analyze quality signals and return insights.

        Args:
            signals: List of quality signals to analyze

        Returns:
            QualityInsight object with analysis results
        """
        pass

    @abstractmethod
    def get_agent_type(self) -> str:
        """Return the type of quality analysis this agent performs"""
        pass

    @abstractmethod
    def get_supported_signal_types(self) -> List[str]:
        """Return list of signal types this agent can analyze"""
        pass

    async def can_analyze(self, signals: List[QualitySignal]) -> bool:
        """
        Check if this agent can analyze the given signals.

        Args:
            signals: List of signals to check

        Returns:
            True if agent can analyze these signals
        """
        if len(signals) < self.config["min_signals_for_analysis"]:
            return False

        supported_types = self.get_supported_signal_types()
        signal_types = [signal.signal_type.value for signal in signals]

        # Check if any signal types are supported
        return any(sig_type in supported_types for sig_type in signal_types)

    async def learn(self, feedback: QualityFeedback) -> None:
        """
        Learn from feedback to improve future analysis.

        Args:
            feedback: Feedback about previous analysis
        """
        if not self.config["enable_learning"]:
            return

        self.feedback_history.append(feedback)
        self.metrics["feedback_received"] += 1

        # Simple learning: adjust confidence based on feedback
        if feedback.feedback_type == "validation":
            if feedback.feedback_value == "correct":
                self.confidence_level = min(1.0, self.confidence_level + self.learning_rate * 0.1)
            elif feedback.feedback_value == "incorrect":
                self.confidence_level = max(0.1, self.confidence_level - self.learning_rate * 0.2)

        # Update accuracy metric
        correct_feedback = len([f for f in self.feedback_history[-10:]
                               if f.feedback_type == "validation" and f.feedback_value == "correct"])
        total_feedback = len([f for f in self.feedback_history[-10:]
                             if f.feedback_type == "validation"])

        if total_feedback > 0:
            self.metrics["accuracy_score"] = correct_feedback / total_feedback

    def configure(self, domain_config: Dict[str, Any]) -> None:
        """
        Configure agent for specific domain or project.

        Args:
            domain_config: Domain-specific configuration
        """
        self.config.update(domain_config)

    def get_confidence(self) -> float:
        """Get current agent confidence level"""
        return self.confidence_level

    def get_metrics(self) -> Dict[str, Any]:
        """Get agent performance metrics"""
        return {
            **self.metrics,
            "confidence_level": self.confidence_level,
            "total_insights": len(self.analysis_history),
            "total_feedback": len(self.feedback_history),
            "agent_id": self.agent_id,
            "agent_name": self.agent_name
        }

    def filter_signals(self, signals: List[QualitySignal]) -> List[QualitySignal]:
        """
        Filter signals to only those relevant for this agent.

        Args:
            signals: All available signals

        Returns:
            Filtered list of relevant signals
        """
        supported_types = self.get_supported_signal_types()
        return [
            signal for signal in signals
            if signal.signal_type.value in supported_types
        ]

    def _create_insight_template(self, signals: List[QualitySignal]) -> QualityInsight:
        """Create a basic insight template with common fields filled"""
        return QualityInsight(
            agent_name=self.agent_name,
            signals_analyzed=len(signals),
            analysis_context={
                "agent_confidence": self.confidence_level,
                "signal_sources": list(set(s.source_id for s in signals)),
                "signal_types": list(set(s.signal_type.value for s in signals)),
                "projects": list(set(s.project_id for s in signals))
            }
        )

    def _update_metrics(self, insight: QualityInsight):
        """Update agent metrics after analysis"""
        self.metrics["analyses_performed"] += 1
        self.metrics["last_analysis"] = datetime.now().isoformat()
        self.analysis_history.append(insight)

        # Keep only last 100 insights to manage memory
        if len(self.analysis_history) > 100:
            self.analysis_history = self.analysis_history[-100:]