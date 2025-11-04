"""
Simple Decorators for Easy Expert Registration
==============================================

Makes it super easy for teams to add experts to the MoE system.
"""

from typing import List, Optional, Callable
from functools import wraps

# Global MoE instance for decorators
_global_moe = None

def set_global_moe(moe_instance):
    """Set the global MoE instance for decorators"""
    global _global_moe
    _global_moe = moe_instance

def expert(name: str,
          domains: Optional[List[str]] = None,
          capabilities: Optional[List[str]] = None):
    """
    Decorator to register a function as an expert

    Example:
    -------
    @expert("text_analyzer", domains=["general"], capabilities=["text_analysis"])
    async def analyze_text(data):
        return {"analysis": "...", "confidence": 0.9}
    """
    def decorator(func: Callable):
        if _global_moe is not None:
            from .core import Expert
            expert_instance = Expert(name, func, domains, capabilities)
            _global_moe.add_expert(expert_instance)

        @wraps(func)
        async def wrapper(*args, **kwargs):
            return await func(*args, **kwargs)

        return wrapper
    return decorator

def domain_expert(domain: str, name: Optional[str] = None):
    """
    Decorator for domain-specific experts

    Example:
    -------
    @domain_expert("medical")
    async def medical_analyzer(data):
        return {"diagnosis": "...", "confidence": 0.95}
    """
    def decorator(func: Callable):
        expert_name = name or f"{domain}_{func.__name__}"
        return expert(expert_name, domains=[domain])(func)
    return decorator

def simple_expert(func: Callable):
    """
    Simple decorator that uses function name as expert name

    Example:
    -------
    @simple_expert
    def quick_analyzer(data):
        return {"result": "quick analysis", "confidence": 0.8}
    """
    expert_name = func.__name__
    return expert(expert_name)(func)