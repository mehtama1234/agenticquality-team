"""Quality Rubric Models"""

from dataclasses import dataclass
from typing import List


@dataclass
class RubricDimension:
    name: str
    weight: float


@dataclass
class QualityRubric:
    rubric_id: str
    name: str
    dimensions: List[RubricDimension]