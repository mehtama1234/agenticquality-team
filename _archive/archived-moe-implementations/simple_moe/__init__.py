"""
Simple MoE System - Minimal Mixture of Experts
==============================================

A simple, practical MoE system that teams can start using immediately.
No complex dependencies, no over-engineering.

Quick Start:
-----------

from simple_moe import MoE

# Create system
moe = MoE()

# Add an expert
@moe.expert("text_analyzer")
async def analyze_text(data):
    return {"analysis": f"Analyzed: {data['text']}", "confidence": 0.9}

# Process task
result = await moe.process("Analyze this text", {"text": "Hello world"})
"""

from .core import MoE, Expert, Task, Result
from .decorators import expert, domain_expert
from .server import create_api_server

__version__ = "0.1.0"
__all__ = ["MoE", "Expert", "Task", "Result", "expert", "domain_expert", "create_api_server"]

# Simple convenience functions
def create_moe():
    """Create a new MoE system"""
    return MoE()

async def quick_process(description: str, data: dict):
    """Quick one-off processing"""
    moe = MoE()
    return await moe.process(description, data)