"""
Core data models for the Data Pipeline & Ingestion Layer
"""

from dataclasses import dataclass, field
from typing import Dict, List, Optional, Union, Any
from datetime import datetime
from enum import Enum
import uuid

class DocumentType(Enum):
    PDF = "pdf"
    WORD = "docx"
    EXCEL = "xlsx"
    TEXT = "txt"
    HTML = "html"
    XML = "xml"
    JSON = "json"

class ProcessingStage(Enum):
    UPLOADED = "uploaded"
    EXTRACTING = "extracting"
    TRANSFORMING = "transforming"
    VALIDATING = "validating"
    COMPLETED = "completed"
    FAILED = "failed"

class StreamEventType(Enum):
    ANNOTATION_CREATED = "annotation_created"
    ANNOTATION_UPDATED = "annotation_updated"
    ANNOTATION_DELETED = "annotation_deleted"
    QUALITY_SIGNAL = "quality_signal"
    USER_ACTION = "user_action"
    SYSTEM_EVENT = "system_event"
    WORKFLOW_EVENT = "workflow_event"
    ALERT_TRIGGERED = "alert_triggered"
    PERFORMANCE_METRIC = "performance_metric"

class StreamPriority(Enum):
    LOW = 1
    NORMAL = 2
    HIGH = 3
    CRITICAL = 4

@dataclass
class DocumentMetadata:
    """Document metadata and processing information"""
    file_name: str
    file_size: int
    mime_type: str
    upload_timestamp: datetime
    processing_started: Optional[datetime] = None
    processing_completed: Optional[datetime] = None
    processing_duration: Optional[float] = None
    source: str = "unknown"  # Where document came from
    project_id: Optional[str] = None
    domain: Optional[str] = None
    language: Optional[str] = None
    encoding: str = "utf-8"

@dataclass
class ExtractedContent:
    """Raw extracted content from document"""
    raw_text: str
    structured_text: Dict[str, Any]  # Headings, paragraphs, tables
    images: List[Dict[str, Any]]     # Image metadata and base64
    tables: List[Dict[str, Any]]     # Table structures
    metadata: Dict[str, Any]         # Document properties
    extraction_confidence: float     # 0-1, confidence in extraction quality
    extraction_method: str           # OCR, native, hybrid
    processing_notes: List[str]      # Any issues or observations

@dataclass
class ProcessedDocument:
    """Complete processed document with all data"""
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    document_type: DocumentType = DocumentType.PDF
    metadata: DocumentMetadata = field(default_factory=lambda: DocumentMetadata("", 0, "", datetime.now()))
    raw_content: Optional[bytes] = None
    extracted_content: Optional[ExtractedContent] = None
    structured_data: Dict[str, Any] = field(default_factory=dict)
    processing_stage: ProcessingStage = ProcessingStage.UPLOADED
    processing_errors: List[str] = field(default_factory=list)
    quality_score: float = 0.0
    tags: List[str] = field(default_factory=list)
    created_at: datetime = field(default_factory=datetime.now)
    updated_at: datetime = field(default_factory=datetime.now)

@dataclass
class StreamEvent:
    """Base stream event structure"""
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    event_type: StreamEventType = StreamEventType.SYSTEM_EVENT
    timestamp: datetime = field(default_factory=datetime.now)
    source: str = "unknown"  # Source system/user/platform
    priority: StreamPriority = StreamPriority.NORMAL
    data: Dict[str, Any] = field(default_factory=dict)
    metadata: Dict[str, Any] = field(default_factory=dict)
    routing_key: Optional[str] = None
    ttl: Optional[int] = None  # Time to live in seconds
    retry_count: int = 0
    max_retries: int = 3

@dataclass
class StreamBuffer:
    """Buffer configuration for stream processing"""
    max_size: int = 1000
    max_wait_time: float = 1.0  # seconds
    flush_threshold: float = 0.8  # Flush when 80% full
    compression_enabled: bool = True
    persistence_enabled: bool = True

@dataclass
class StreamMetrics:
    """Stream processing metrics"""
    events_received: int = 0
    events_processed: int = 0
    events_failed: int = 0
    average_processing_time: float = 0.0
    buffer_utilization: float = 0.0
    throughput_per_second: float = 0.0
    last_event_timestamp: Optional[datetime] = None
    uptime_seconds: float = 0.0