"""
Backend-MOE: Mixture of Experts Quality Analytics Platform
========================================================

Comprehensive backend system providing:
- Data Pipeline & Ingestion Layer for multi-format document processing
- Real-Time Analytics Engine with AI-powered insights
- Integration bridge connecting pipeline to analytics
- System orchestrator for unified control

Main entry point: system_orchestrator.BackendMOEOrchestrator
"""

from .system_orchestrator import BackendMOEOrchestrator, SystemConfig, SystemStatus

__all__ = [
    'BackendMOEOrchestrator',
    'SystemConfig',
    'SystemStatus'
]