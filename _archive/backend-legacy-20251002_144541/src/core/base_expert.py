"""Base expert implementation - ONLY after tests are written!"""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field, field_validator
import uuid
import asyncio


class ExpertContext(BaseModel):
    """Context for expert analysis"""
    domain: str = "unknown"
    confidence_threshold: float = 0.7
    project_phase: str = "discovery"
    human_involvement: str = "adaptive"

    @field_validator('confidence_threshold')
    @classmethod
    def validate_threshold(cls, v):
        if not 0.0 <= v <= 1.0:
            raise ValueError('Confidence threshold must be between 0 and 1')
        return v


@dataclass
class ExpertDecision:
    """Record of an expert decision"""
    decision_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: datetime = field(default_factory=datetime.now)
    input_data: Any = None
    output: Dict = field(default_factory=dict)
    confidence: float = 0.0
    reasoning: str = ""
    evidence: List[str] = field(default_factory=list)
    alternatives: List[Dict] = field(default_factory=list)


class BaseExpert(ABC):
    """Abstract base class for all experts"""

    def __init__(self, expert_id: str):
        self.expert_id = expert_id
        self.created_at = datetime.now()
        self.decision_history: List[ExpertDecision] = []
        self._confidence = 0.5
        self.memory = None  # Will be injected by system
        self.tracer = None  # Will be injected by system
        self.learned_patterns = {}

    def analyze(self, input_data: Any, context: ExpertContext) -> Dict:
        """Main analysis method with validation and tracking"""

        # Validate input
        if not self.validate_input(input_data):
            raise ValueError("Invalid input: cannot be None or invalid format")

        # Perform analysis (sync wrapper for async process)
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        try:
            result = loop.run_until_complete(self.process(input_data, context.model_dump()))
        finally:
            loop.close()

        # Ensure confidence is in result
        if "confidence" not in result:
            result["confidence"] = self.get_confidence(input_data)

        # Create decision record
        decision = ExpertDecision(
            input_data=input_data,
            output=result,
            confidence=result.get("confidence", self._confidence),
            reasoning=result.get("reasoning", "Standard analysis procedure"),
            evidence=result.get("evidence", []),
            alternatives=result.get("alternatives", [])
        )

        self.decision_history.append(decision)

        # Check confidence threshold
        if decision.confidence < context.confidence_threshold:
            result["requires_human_review"] = True
            result["reason"] = "confidence_below_threshold"

        result["decision_id"] = decision.decision_id
        return result

    async def analyze_async(self, input_data: Any, context: ExpertContext) -> Dict:
        """Async version of analyze method"""

        # Validate input
        if not self.validate_input(input_data):
            raise ValueError("Invalid input: cannot be None or invalid format")

        # Perform analysis
        result = await self.process(input_data, context.model_dump())

        # Ensure confidence is in result
        if "confidence" not in result:
            result["confidence"] = self.get_confidence(input_data)

        # Create decision record
        decision = ExpertDecision(
            input_data=input_data,
            output=result,
            confidence=result.get("confidence", self._confidence),
            reasoning=result.get("reasoning", "Standard analysis procedure"),
            evidence=result.get("evidence", []),
            alternatives=result.get("alternatives", [])
        )

        self.decision_history.append(decision)

        # Check confidence threshold
        if decision.confidence < context.confidence_threshold:
            result["requires_human_review"] = True
            result["reason"] = "confidence_below_threshold"

        result["decision_id"] = decision.decision_id
        return result

    @abstractmethod
    async def process(self, input_data: Any, context: Dict) -> Dict:
        """Actual analysis implementation - must be overridden"""
        pass

    @abstractmethod
    def validate_input(self, input_data: Any) -> bool:
        """Validate input data - must be overridden"""
        pass

    @abstractmethod
    def get_confidence(self, input_data: Any) -> float:
        """Get confidence for input - must be overridden"""
        pass

    def explain_decision(self, decision_id: str) -> Dict:
        """Explain a specific decision"""
        decision = next((d for d in self.decision_history if d.decision_id == decision_id), None)

        if not decision:
            raise ValueError(f"Decision {decision_id} not found")

        return {
            "what": f"Analysis of {type(decision.input_data).__name__}",
            "why": decision.reasoning or "Standard analysis procedure",
            "evidence": decision.evidence,
            "alternatives": decision.alternatives,
            "confidence": decision.confidence
        }

    def set_confidence(self, confidence: float):
        """Set confidence for testing"""
        self._confidence = confidence

    async def learn_from_feedback(self, feedback: Dict) -> bool:
        """Update agent based on feedback"""
        if feedback.get("correction"):
            self.learned_patterns = feedback["correction"]

        if self.memory:
            await self.memory.add({
                "expert_id": self.expert_id,
                "feedback": feedback,
                "timestamp": datetime.now().isoformat()
            })

        return True

    def load_improvements(self, improvements: Dict):
        """Load improvement patterns"""
        self.learned_patterns.update(improvements)