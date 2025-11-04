"""
Demo Data Package
================

Contains sample data for populating the AgenticQuality backend database.
Migrated from frontend hardcoded data for proper backend management.
"""

from .client_projects import get_demo_client_projects

__all__ = ['get_demo_client_projects']