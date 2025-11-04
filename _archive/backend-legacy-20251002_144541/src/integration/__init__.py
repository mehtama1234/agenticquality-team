"""
Integration Layer
================

Integration components connecting data pipeline with analytics engine.
"""

from .analytics_pipeline_bridge import AnalyticsPipelineBridge, BridgeConfig, BridgeStatus, BridgeMetrics

__all__ = [
    'AnalyticsPipelineBridge',
    'BridgeConfig',
    'BridgeStatus',
    'BridgeMetrics'
]