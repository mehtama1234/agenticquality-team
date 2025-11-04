"""
API Routers Package
===================

Collection of FastAPI routers for different API endpoint groups.
Organizes endpoints by functionality for better maintainability.
"""

# Export routers for easy import
from . import experts, orchestration, generation, admin, analytics

__all__ = ['experts', 'orchestration', 'generation', 'admin', 'analytics']