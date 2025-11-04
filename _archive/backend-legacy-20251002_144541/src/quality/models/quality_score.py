"""Quality Score Models"""

from dataclasses import dataclass
from typing import Dict, Any


@dataclass
class QualityDimensions:
    accuracy: float = 0.0
    consistency: float = 0.0
    efficiency: float = 0.0


@dataclass
class QualityScore:
    entity_id: str
    overall_score: float
    dimensions: QualityDimensions