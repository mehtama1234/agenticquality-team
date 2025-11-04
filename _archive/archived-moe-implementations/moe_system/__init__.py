"""
Mixture of Experts System
========================

A clean, production-ready MoE system implementing the WHO/HOW/DID IT WORK framework.
Designed for easy adoption by development teams.

Quick Start:
-----------

from moe_system import MoESystem

# Initialize system
moe = MoESystem()

# Simple task execution
result = await moe.execute("Analyze this document", document_data)

# Domain-specific execution
result = await moe.execute_for_domain("medical", task_data)

# Custom expert selection
result = await moe.execute_with_experts(["expert_a", "expert_b"], task_data)
"""

from .core.moe_system import MoESystem
from .core.expert import Expert, ExpertCapability
from .core.task import Task, TaskResult
from .domains.domain_config import DomainConfig
from .utils.simple_client import SimpleMoEClient

__version__ = "1.0.0"

# Simple API for teams
__all__ = [
    "MoESystem",
    "Expert", 
    "ExpertCapability",
    "Task",
    "TaskResult",
    "DomainConfig",
    "SimpleMoEClient"
]

# Default system instance for simple usage
default_system = None

def get_default_system() -> MoESystem:
    """Get or create the default MoE system instance"""
    global default_system
    if default_system is None:
        default_system = MoESystem()
    return default_system

# Convenience functions for simple usage
async def execute(task_description: str, data: dict, domain: str = None) -> dict:
    """Simple task execution using default system"""
    system = get_default_system()
    return await system.execute(task_description, data, domain)

async def execute_for_domain(domain: str, data: dict) -> dict:
    """Domain-specific execution using default system"""
    system = get_default_system()
    return await system.execute_for_domain(domain, data)
