"""Quality Alert Models"""

from dataclasses import dataclass
from enum import Enum


class AlertType(Enum):
    QUALITY_DROP = "quality_drop"
    FATIGUE = "fatigue"


class AlertSeverity(Enum):
    LOW = "low"
    HIGH = "high"


@dataclass
class QualityAlert:
    alert_id: str
    alert_type: AlertType
    severity: AlertSeverity