"""
Unified MoE System - Clean Architecture
=======================================

A production-ready Mixture of Experts system that consolidates all the best
patterns from your existing MoE implementations into one unified architecture.

Quick Start:
-----------

```python
from backend_moe import UnifiedMoESystem, MoEConfig
from your_agents import YourQualityAgent

# Initialize system
config = MoEConfig.for_quality_domain()
moe = UnifiedMoESystem(config)
await moe.initialize()

# Register your existing agents
quality_agent = YourQualityAgent()
moe.register_agent_contract(quality_agent)

# Process tasks
result = await moe.process_task({
    "data": {"text": "Document to analyze"},
    "domain": "quality",
    "task_type": "accuracy_analysis"
})
```
"""

from .core.system import UnifiedMoESystem
from .core.config import MoEConfig, RoutingStrategy, AggregationStrategy, EvaluationStrategy
from .core.task import Task, TaskResult, TaskPriority, TaskType
from .core.expert import Expert, AgentContractExpert, create_expert_from_agent_contract

__version__ = "1.0.0"
__all__ = [
    # Main system
    "UnifiedMoESystem",

    # Configuration
    "MoEConfig",
    "RoutingStrategy",
    "AggregationStrategy",
    "EvaluationStrategy",

    # Task abstractions
    "Task",
    "TaskResult",
    "TaskPriority",
    "TaskType",

    # Expert abstractions
    "Expert",
    "AgentContractExpert",
    "create_expert_from_agent_contract",
]