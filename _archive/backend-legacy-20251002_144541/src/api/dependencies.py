"""
API Dependencies
================

Minimal dependency injection for the API.
"""

from fastapi import Depends, HTTPException, Header, status
from typing import Optional, Dict, Any
import os
from functools import lru_cache

from ..memory.memory_manager import MemoryManager
from ..orchestration.master_orchestrator import MasterOrchestratorForAgenticQualitySystem
from ..contracts.registry import AgentRegistry

# Global instances (singleton pattern)
_memory_manager = None
_orchestrator = None
_agent_registry = None


@lru_cache()
def get_settings():
    """Get cached application settings"""
    return {
        "app_name": "AgenticQuality Backend",
        "version": "1.0.0",
        "debug": os.getenv("DEBUG", "false").lower() == "true"
    }


def get_memory_manager() -> MemoryManager:
    """Get or create memory manager singleton"""
    global _memory_manager
    if _memory_manager is None:
        _memory_manager = MemoryManager()
    return _memory_manager


def get_orchestrator():
    """Get or create orchestrator singleton"""
    global _orchestrator
    if _orchestrator is None:
        _orchestrator = MasterOrchestratorForAgenticQualitySystem()
    return _orchestrator


def get_agent_registry() -> AgentRegistry:
    """Get or create agent registry singleton"""
    global _agent_registry
    if _agent_registry is None:
        _agent_registry = AgentRegistry()
    return _agent_registry


async def verify_api_key(x_api_key: Optional[str] = Header(None)):
    """Verify API key if required"""
    # For now, no API key required
    # In production, implement actual API key verification
    return True


def get_current_user(api_key_valid: bool = Depends(verify_api_key)):
    """Get current user from API key"""
    if not api_key_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key"
        )
    return {"user_id": "default", "role": "admin"}