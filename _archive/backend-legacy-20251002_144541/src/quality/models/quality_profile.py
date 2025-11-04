"""Quality Profile Models"""

from dataclasses import dataclass


@dataclass
class QualityProfile:
    entity_id: str
    entity_type: str


@dataclass
class AnnotatorProfile(QualityProfile):
    pass


@dataclass
class AgentProfile(QualityProfile):
    pass