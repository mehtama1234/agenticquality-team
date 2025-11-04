"""
Orchestration Package
====================

High-level orchestration and routing components for the agentic quality system.

Components:
- MasterOrchestrator: Top-level system coordinator
- DomainAwareRouter: Intelligent cluster routing
- (Future): WorkflowOrchestrator, QualityOrchestrator

Architecture:
```
MasterOrchestrator
    ↓ (uses)
DomainAwareRouter
    ↓ (routes to)
ClusterOrchestrators
    ↓ (coordinate)
IndividualAgents
```
"""

from .master_orchestrator import MasterOrchestratorForAgenticQualitySystem
from .domain_aware_router import DomainAwareRouterForClusterCoordination

__all__ = [
    'MasterOrchestratorForAgenticQualitySystem',
    'DomainAwareRouterForClusterCoordination'
]