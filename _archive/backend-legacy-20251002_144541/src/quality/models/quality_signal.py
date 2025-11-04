"""
Quality Signal Data Models
==========================

Core data structures for quality signals from various sources.
"""

from dataclasses import dataclass, field
from datetime import datetime
from typing import Dict, Any, Optional, List
from enum import Enum
import uuid


class SourceType(Enum):
    """Types of quality signal sources"""
    HUMAN_ANNOTATOR = "human_annotator"
    AI_AGENT = "ai_agent"
    VALIDATION_SYSTEM = "validation_system"
    EXTERNAL_TOOL = "external_tool"
    CONSENSUS_ENGINE = "consensus_engine"


class SignalType(Enum):
    """Types of quality signals"""
    ACCURACY = "accuracy"
    CONSISTENCY = "consistency"
    EFFICIENCY = "efficiency"
    BEHAVIOR = "behavior"
    CONFIDENCE = "confidence"
    ERROR = "error"
    COMPLETION = "completion"
    INTERACTION = "interaction"


@dataclass
class QualitySignal:
    """
    Base quality signal structure that captures quality-related events
    from all sources in the annotation system.
    """

    # Identifiers
    signal_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    source_type: SourceType = SourceType.HUMAN_ANNOTATOR
    source_id: str = ""  # annotator_id, agent_id, system_id
    timestamp: datetime = field(default_factory=datetime.now)

    # Context
    project_id: str = ""
    item_id: str = ""
    task_id: Optional[str] = None
    session_id: Optional[str] = None

    # Signal classification
    signal_type: SignalType = SignalType.ACCURACY
    signal_subtype: Optional[str] = None  # specific accuracy type, etc.

    # Signal data
    raw_data: Dict[str, Any] = field(default_factory=dict)
    processed_data: Dict[str, Any] = field(default_factory=dict)

    # Quality context
    difficulty_level: Optional[float] = None  # 0.0 to 1.0
    domain_specific_context: Dict[str, Any] = field(default_factory=dict)

    # Metadata
    metadata: Dict[str, Any] = field(default_factory=dict)
    tags: List[str] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        """Convert signal to dictionary for storage/transmission"""
        return {
            "signal_id": self.signal_id,
            "source_type": self.source_type.value,
            "source_id": self.source_id,
            "timestamp": self.timestamp.isoformat(),
            "project_id": self.project_id,
            "item_id": self.item_id,
            "task_id": self.task_id,
            "session_id": self.session_id,
            "signal_type": self.signal_type.value,
            "signal_subtype": self.signal_subtype,
            "raw_data": self.raw_data,
            "processed_data": self.processed_data,
            "difficulty_level": self.difficulty_level,
            "domain_specific_context": self.domain_specific_context,
            "metadata": self.metadata,
            "tags": self.tags
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'QualitySignal':
        """Create signal from dictionary"""
        return cls(
            signal_id=data.get("signal_id", str(uuid.uuid4())),
            source_type=SourceType(data.get("source_type", "human_annotator")),
            source_id=data.get("source_id", ""),
            timestamp=datetime.fromisoformat(data.get("timestamp", datetime.now().isoformat())),
            project_id=data.get("project_id", ""),
            item_id=data.get("item_id", ""),
            task_id=data.get("task_id"),
            session_id=data.get("session_id"),
            signal_type=SignalType(data.get("signal_type", "accuracy")),
            signal_subtype=data.get("signal_subtype"),
            raw_data=data.get("raw_data", {}),
            processed_data=data.get("processed_data", {}),
            difficulty_level=data.get("difficulty_level"),
            domain_specific_context=data.get("domain_specific_context", {}),
            metadata=data.get("metadata", {}),
            tags=data.get("tags", [])
        )


@dataclass
class AccuracySignal(QualitySignal):
    """Accuracy-specific quality signal"""

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.signal_type = SignalType.ACCURACY

    @property
    def precision(self) -> Optional[float]:
        return self.processed_data.get("precision")

    @property
    def recall(self) -> Optional[float]:
        return self.processed_data.get("recall")

    @property
    def f1_score(self) -> Optional[float]:
        return self.processed_data.get("f1_score")

    @property
    def iou_score(self) -> Optional[float]:
        return self.processed_data.get("iou_score")


@dataclass
class BehaviorSignal(QualitySignal):
    """Behavior-specific quality signal"""

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.signal_type = SignalType.BEHAVIOR

    @property
    def annotation_time(self) -> Optional[float]:
        return self.processed_data.get("annotation_time")

    @property
    def mouse_movements(self) -> Optional[int]:
        return self.processed_data.get("mouse_movements")

    @property
    def tool_switches(self) -> Optional[int]:
        return self.processed_data.get("tool_switches")

    @property
    def undo_count(self) -> Optional[int]:
        return self.processed_data.get("undo_count")

    @property
    def hesitation_score(self) -> Optional[float]:
        return self.processed_data.get("hesitation_score")


@dataclass
class EfficiencySignal(QualitySignal):
    """Efficiency-specific quality signal"""

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.signal_type = SignalType.EFFICIENCY

    @property
    def items_per_hour(self) -> Optional[float]:
        return self.processed_data.get("items_per_hour")

    @property
    def quality_speed_ratio(self) -> Optional[float]:
        return self.processed_data.get("quality_speed_ratio")

    @property
    def resource_usage(self) -> Optional[Dict[str, float]]:
        return self.processed_data.get("resource_usage")


@dataclass
class ConsistencySignal(QualitySignal):
    """Consistency-specific quality signal"""

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.signal_type = SignalType.CONSISTENCY

    @property
    def self_consistency(self) -> Optional[float]:
        return self.processed_data.get("self_consistency")

    @property
    def inter_annotator_agreement(self) -> Optional[float]:
        return self.processed_data.get("inter_annotator_agreement")

    @property
    def guideline_adherence(self) -> Optional[float]:
        return self.processed_data.get("guideline_adherence")


class QualitySignalFactory:
    """Factory for creating specific signal types"""

    @staticmethod
    def create_accuracy_signal(
        source_id: str,
        project_id: str,
        item_id: str,
        precision: float,
        recall: float,
        f1_score: float,
        **kwargs
    ) -> AccuracySignal:
        """Create an accuracy signal"""

        processed_data = {
            "precision": precision,
            "recall": recall,
            "f1_score": f1_score
        }

        return AccuracySignal(
            source_id=source_id,
            project_id=project_id,
            item_id=item_id,
            processed_data=processed_data,
            **kwargs
        )

    @staticmethod
    def create_behavior_signal(
        source_id: str,
        project_id: str,
        item_id: str,
        annotation_time: float,
        mouse_movements: int,
        tool_switches: int,
        **kwargs
    ) -> BehaviorSignal:
        """Create a behavior signal"""

        processed_data = {
            "annotation_time": annotation_time,
            "mouse_movements": mouse_movements,
            "tool_switches": tool_switches,
            "items_per_hour": 3600 / annotation_time if annotation_time > 0 else 0
        }

        return BehaviorSignal(
            source_id=source_id,
            project_id=project_id,
            item_id=item_id,
            processed_data=processed_data,
            **kwargs
        )

    @staticmethod
    def create_efficiency_signal(
        source_id: str,
        project_id: str,
        item_id: str,
        items_per_hour: float,
        quality_score: float,
        **kwargs
    ) -> EfficiencySignal:
        """Create an efficiency signal"""

        processed_data = {
            "items_per_hour": items_per_hour,
            "quality_speed_ratio": quality_score / max(items_per_hour, 1)
        }

        return EfficiencySignal(
            source_id=source_id,
            project_id=project_id,
            item_id=item_id,
            processed_data=processed_data,
            **kwargs
        )

    @staticmethod
    def create_consistency_signal(
        source_id: str,
        project_id: str,
        item_id: str,
        self_consistency: float,
        inter_annotator_agreement: float,
        **kwargs
    ) -> ConsistencySignal:
        """Create a consistency signal"""

        processed_data = {
            "self_consistency": self_consistency,
            "inter_annotator_agreement": inter_annotator_agreement,
            "guideline_adherence": (self_consistency + inter_annotator_agreement) / 2
        }

        return ConsistencySignal(
            source_id=source_id,
            project_id=project_id,
            item_id=item_id,
            processed_data=processed_data,
            **kwargs
        )