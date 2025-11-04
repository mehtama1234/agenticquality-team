"""
MoE API Layer
=============

FastAPI endpoints for the unified MoE system.
"""

from .endpoints import create_moe_app

__all__ = ["create_moe_app"]