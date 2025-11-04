"""
MoE Framework - Sophisticated Mixture of Experts with Simple Infrastructure
===========================================================================

A production-ready MoE system implementing the full WHO/HOW/DID IT WORK framework
from MoEVision.pdf, but designed for simple deployment without complex infrastructure.

Features:
- Multi-factor expert routing (stakes, novelty, speed, trust)
- Domain-specific aggregation strategies
- Progressive automation scaling (85% → 40%)
- Continuous learning and adaptation
- Golden dataset evaluation
- Business impact tracking
- Simple deployment (Docker Compose, not Kubernetes)

Quick Start:
-----------

from moe_framework import MoESystem, Expert

# Create system
moe = MoESystem()

# Add sophisticated expert
class DocumentAnalyzer(Expert):
    capabilities = ["document_parsing", "text_analysis"]
    domains = ["legal", "medical"]

    async def execute(self, task):
        # Your sophisticated analysis
        return ExpertResult(
            output={"analysis": "..."},
            confidence=0.92,
            quality_metrics={"accuracy": 0.95}
        )

moe.register_expert(DocumentAnalyzer())

# Process with full MoE pipeline
result = await moe.process(task_data)
"""

from .core.system import MoESystem
from .core.expert import Expert, ExpertResult, ExpertCapability
from .core.task import Task, TaskResult, TaskPriority
from .core.routing import RoutingStrategy, RoutingFactors
from .core.aggregation import AggregationStrategy
from .core.evaluation import EvaluationStrategy
from .domains.progression import DomainProgression, DomainStakes
from .utils.client import MoEClient

__version__ = "1.0.0"
__all__ = [
    "MoESystem",
    "Expert",
    "ExpertResult",
    "ExpertCapability",
    "Task",
    "TaskResult",
    "TaskPriority",
    "RoutingStrategy",
    "RoutingFactors",
    "AggregationStrategy",
    "EvaluationStrategy",
    "DomainProgression",
    "DomainStakes",
    "MoEClient"
]