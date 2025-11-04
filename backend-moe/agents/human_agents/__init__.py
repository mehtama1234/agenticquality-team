"""
People - Real Human Workers Only
================================

Everything related to actual human workers in the MoE system:

- human_workers/: Integration with real human workers
- crowd_workers/: Crowd sourcing human workers
- expert_humans/: Domain expert human workers

This domain contains ONLY real people, not AI agents.
AI workers are in the separate ai_workers/ domain.
"""

# Import human worker components
try:
    from .human_workers.connects_to_human_workers import HumanWorkerAdapter
    from .human_workers.persistent_human_worker_adapter import PersistentHumanWorkerAdapter
    HUMAN_WORKERS_AVAILABLE = True
except ImportError:
    HUMAN_WORKERS_AVAILABLE = False

__all__ = []

# Add human worker components if available
if HUMAN_WORKERS_AVAILABLE:
    __all__.extend([
        "HumanWorkerAdapter",
        "PersistentHumanWorkerAdapter"
    ])