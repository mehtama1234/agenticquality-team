"""
Data Pipeline Components
=======================

Core pipeline components for document processing and data ingestion.
"""

from .document_processor import DocumentProcessorForAnnotationPlatforms
from .real_time_streamer import RealTimeStreamerForQualityPlatform

__all__ = [
    'DocumentProcessorForAnnotationPlatforms',
    'RealTimeStreamerForQualityPlatform'
]