"""Shared test configuration and fixtures"""

import pytest
import asyncio
from typing import Dict, Any

# Shared test configuration
pytest_plugins = ["pytest_asyncio"]


@pytest.fixture(scope="session")
def event_loop():
    """Create an event loop for async tests"""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture
def expert_context():
    """Default expert context for testing"""
    return {
        "domain": "unknown",
        "confidence_threshold": 0.7,
        "project_phase": "discovery",
        "human_involvement": "adaptive"
    }