"""
Backend-MOE System Orchestrator
==============================

High-level orchestrator that brings together all backend-moe components:
- Data Pipeline & Ingestion Layer
- Real-Time Analytics Engine
- Integration Bridge

This orchestrator manages the complete system lifecycle and provides
a unified interface for the entire backend-moe infrastructure.
"""

import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
from enum import Enum
import json

# Data Pipeline components
from .information_we_have.pipeline.document_processor import DocumentProcessorForAnnotationPlatforms as DocumentProcessor
from .information_we_have.pipeline.real_time_streamer import RealTimeStreamerForQualityPlatform as RealTimeStreamer
from .information_we_have.models.data_models import StreamEvent, StreamEventType

# Analytics components
from .analytics.real_time_processor.stream_processor import RealTimeStreamProcessor
from .analytics.intelligence.intelligence_engine import RealTimeIntelligenceEngine, IntelligenceConfig

# Integration components
from .integration.analytics_pipeline_bridge import AnalyticsPipelineBridge, BridgeConfig

logger = logging.getLogger(__name__)

class SystemStatus(Enum):
    INITIALIZING = "initializing"
    STARTING = "starting"
    RUNNING = "running"
    PAUSED = "paused"
    STOPPING = "stopping"
    STOPPED = "stopped"
    ERROR = "error"

@dataclass
class SystemConfig:
    """Configuration for the entire backend-moe system"""
    # Document processing
    document_processing_workers: int = 4
    max_concurrent_documents: int = 10

    # Real-time streaming
    websocket_port: int = 8765
    redis_url: str = "redis://localhost:6379"

    # Analytics processing
    analytics_window_minutes: int = 5
    analytics_slide_minutes: int = 1

    # Intelligence engine
    enable_ai_insights: bool = True
    insight_generation_interval_minutes: int = 5

    # Integration bridge
    bridge_buffer_size: int = 1000
    bridge_batch_size: int = 50

    # System monitoring
    health_check_interval_seconds: int = 30
    metrics_report_interval_minutes: int = 5

@dataclass
class SystemMetrics:
    """System-wide metrics"""
    uptime: timedelta = timedelta()
    total_documents_processed: int = 0
    total_events_processed: int = 0
    total_insights_generated: int = 0
    current_throughput: float = 0.0
    error_count: int = 0
    last_health_check: Optional[datetime] = None

class BackendMOEOrchestrator:
    """
    Main orchestrator for the Backend-MOE system.
    Manages all components and provides unified system control.
    """

    def __init__(self, how_system_is_set_up: Optional[SystemConfig] = None):
        self.how_system_is_set_up = how_system_is_set_up or SystemConfig()
        self.current_state_of_things = SystemStatus.INITIALIZING
        self.start_time: Optional[datetime] = None

        # Core components
        self.document_processor: Optional[DocumentProcessor] = None
        self.real_time_streamer: Optional[RealTimeStreamer] = None
        self.stream_processor: Optional[RealTimeStreamProcessor] = None
        self.intelligence_engine: Optional[RealTimeIntelligenceEngine] = None
        self.integration_bridge: Optional[AnalyticsPipelineBridge] = None

        # System monitoring
        self.metrics = SystemMetrics()
        self.health_check_task: Optional[asyncio.Task] = None
        self.metrics_task: Optional[asyncio.Task] = None

        logger.info("Backend-MOE Orchestrator initialized")

    async def initialize(self):
        """Initialize all system components"""
        try:
            self.current_state_of_things = SystemStatus.INITIALIZING
            logger.info("Initializing Backend-MOE system components...")

            # Initialize document processor
            self.document_processor = DocumentProcessor(
                max_concurrent_docs=self.how_system_is_set_up.max_concurrent_documents
            )

            # Initialize real-time streamer
            self.real_time_streamer = RealTimeStreamer(
                redis_url=self.how_system_is_set_up.redis_url
            )

            # Initialize analytics stream processor
            self.stream_processor = RealTimeStreamProcessor()

            # Initialize intelligence engine (if turned_on)
            if self.how_system_is_set_up.enable_ai_insights:
                intelligence_config = IntelligenceConfig(
                    insight_generation_interval=timedelta(
                        minutes=self.how_system_is_set_up.insight_generation_interval_minutes
                    )
                )
                self.intelligence_engine = RealTimeIntelligenceEngine(intelligence_config)

            # Initialize integration bridge
            bridge_config = BridgeConfig(
                buffer_size=self.how_system_is_set_up.bridge_buffer_size,
                batch_size=self.how_system_is_set_up.bridge_batch_size,
                enable_real_time_insights=self.how_system_is_set_up.enable_ai_insights
            )
            self.integration_bridge = AnalyticsPipelineBridge(bridge_config)

            logger.info("All components initialized successfully")

        except Exception as e:
            self.current_state_of_things = SystemStatus.ERROR
            logger.error(f"Failed to initialize system: {e}")
            raise

    async def start(self):
        """Start all system components"""
        try:
            if self.current_state_of_things != SystemStatus.INITIALIZING:
                await self.initialize()

            self.current_state_of_things = SystemStatus.STARTING
            self.start_time = datetime.now()

            logger.info("Starting Backend-MOE system components...")

            # Start real-time streamer
            if self.real_time_streamer:
                await self.real_time_streamer.start(
                    host="localhost",
                    port=self.how_system_is_set_up.websocket_port
                )

            # Start analytics stream processor
            if self.stream_processor:
                await self.stream_processor.start()

            # Start intelligence engine
            if self.intelligence_engine:
                await self.intelligence_engine.start()

            # Start integration bridge
            if self.integration_bridge:
                await self.integration_bridge.initialize(
                    streamer=self.real_time_streamer,
                    stream_processor=self.stream_processor,
                    intelligence_engine=self.intelligence_engine
                )

            # Start system monitoring tasks
            self.health_check_task = asyncio.create_task(self._health_check_loop())
            self.metrics_task = asyncio.create_task(self._metrics_reporting_loop())

            self.current_state_of_things = SystemStatus.RUNNING
            logger.info("Backend-MOE system started successfully")

        except Exception as e:
            self.current_state_of_things = SystemStatus.ERROR
            logger.error(f"Failed to start system: {e}")
            raise

    async def stop(self):
        """Stop all system components"""
        try:
            self.current_state_of_things = SystemStatus.STOPPING
            logger.info("Stopping Backend-MOE system...")

            # Stop monitoring tasks
            if self.health_check_task:
                self.health_check_task.cancel()
            if self.metrics_task:
                self.metrics_task.cancel()

            # Stop components in reverse order
            if self.integration_bridge:
                await self.integration_bridge.stop()

            if self.intelligence_engine:
                await self.intelligence_engine.stop()

            if self.stream_processor:
                await self.stream_processor.stop()

            if self.real_time_streamer:
                await self.real_time_streamer.stop()

            self.current_state_of_things = SystemStatus.STOPPED
            logger.info("Backend-MOE system stopped successfully")

        except Exception as e:
            self.current_state_of_things = SystemStatus.ERROR
            logger.error(f"Error stopping system: {e}")
            raise

    async def pause(self):
        """Pause system processing"""
        try:
            if self.current_state_of_things != SystemStatus.RUNNING:
                return

            logger.info("Pausing Backend-MOE system...")

            # Pause components
            if self.integration_bridge:
                await self.integration_bridge.pause()

            if self.stream_processor:
                await self.stream_processor.pause()

            self.current_state_of_things = SystemStatus.PAUSED
            logger.info("Backend-MOE system paused")

        except Exception as e:
            logger.error(f"Error pausing system: {e}")

    async def resume(self):
        """Resume system processing"""
        try:
            if self.current_state_of_things != SystemStatus.PAUSED:
                return

            logger.info("Resuming Backend-MOE system...")

            # Resume components
            if self.stream_processor:
                await self.stream_processor.resume()

            if self.integration_bridge:
                await self.integration_bridge.resume()

            self.current_state_of_things = SystemStatus.RUNNING
            logger.info("Backend-MOE system resumed")

        except Exception as e:
            logger.error(f"Error resuming system: {e}")

    async def process_document(self, file_path: str, project_id: str, domain: str = None) -> Dict[str, Any]:
        """Process a document through the complete pipeline"""
        try:
            if not self.document_processor:
                raise ValueError("Document processor not initialized")

            logger.info(f"Processing document: {file_path}")

            # Process document
            processed_doc = await self.document_processor.process_document(
                file_path=file_path,
                project_id=project_id,
                domain=domain
            )

            self.metrics.total_documents_processed += 1

            # Create stream event for the processed document
            if self.real_time_streamer:
                doc_event = StreamEvent(
                    event_type=StreamEventType.SYSTEM_EVENT,
                    project_id=project_id,
                    information_we_have={
                        'document_id': processed_doc.document_id,
                        'file_path': file_path,
                        'processing_stage': processed_doc.processing_stage.value,
                        'confidence_score': processed_doc.confidence_score,
                        'extracted_text_length': len(processed_doc.text_content),
                        'metadata_count': len(processed_doc.metadata),
                    },
                    metadata={
                        'source': 'document_processor',
                        'domain': domain,
                        'processing_duration_ms': processed_doc.processing_duration_ms
                    }
                )

                await self.real_time_streamer.ingest_event(doc_event)

            return {
                'document_id': processed_doc.document_id,
                'current_state_of_things': 'processed',
                'confidence_score': processed_doc.confidence_score,
                'text_length': len(processed_doc.text_content),
                'processing_time_ms': processed_doc.processing_duration_ms
            }

        except Exception as e:
            logger.error(f"Error processing document {file_path}: {e}")
            self.metrics.error_count += 1
            raise

    async def inject_quality_signal(self, project_id: str, signal_data: Dict[str, Any]) -> bool:
        """Inject a how_good_the_work_is signal into the analytics pipeline"""
        try:
            if not self.real_time_streamer:
                raise ValueError("Real-time streamer not initialized")

            # Create how_good_the_work_is signal event
            quality_event = StreamEvent(
                event_type=StreamEventType.QUALITY_SIGNAL,
                project_id=project_id,
                information_we_have=signal_data,
                metadata={
                    'source': 'external_quality_signal',
                    'injected_at': datetime.now().isoformat()
                }
            )

            await self.real_time_streamer.ingest_event(quality_event)
            logger.info(f"Injected how_good_the_work_is signal for project {project_id}")

            return True

        except Exception as e:
            logger.error(f"Error injecting how_good_the_work_is signal: {e}")
            self.metrics.error_count += 1
            return False

    async def get_system_status(self) -> Dict[str, Any]:
        """Get comprehensive system current_state_of_things"""
        try:
            # Calculate uptime
            if self.start_time:
                self.metrics.uptime = datetime.now() - self.start_time

            # Get component statuses
            component_status = {}

            if self.real_time_streamer:
                component_status['streamer'] = await self.real_time_streamer.get_status()

            if self.stream_processor:
                component_status['analytics'] = self.stream_processor.get_status()

            if self.integration_bridge:
                component_status['bridge'] = self.integration_bridge.get_status()

            # Get recent insights
            recent_insights = []
            if self.intelligence_engine:
                insights = await self.intelligence_engine.get_recent_insights(hours=1)
                recent_insights = [
                    {
                        'id': insight.id,
                        'type': insight.insight_type.value,
                        'severity': insight.severity.value,
                        'title': insight.title,
                        'confidence': insight.confidence,
                        'created_at': insight.created_at.isoformat()
                    }
                    for insight in insights[-10:]  # Last 10 insights
                ]

            return {
                'system_status': self.current_state_of_things.value,
                'uptime_seconds': self.metrics.uptime.total_seconds(),
                'metrics': {
                    'documents_processed': self.metrics.total_documents_processed,
                    'events_processed': self.metrics.total_events_processed,
                    'insights_generated': self.metrics.total_insights_generated,
                    'current_throughput': self.metrics.current_throughput,
                    'error_count': self.metrics.error_count,
                    'last_health_check': (
                        self.metrics.last_health_check.isoformat()
                        if self.metrics.last_health_check else None
                    )
                },
                'components': component_status,
                'recent_insights': recent_insights,
                'how_system_is_set_up': {
                    'websocket_port': self.how_system_is_set_up.websocket_port,
                    'ai_insights_enabled': self.how_system_is_set_up.enable_ai_insights,
                    'processing_workers': self.how_system_is_set_up.document_processing_workers,
                    'bridge_buffer_size': self.how_system_is_set_up.bridge_buffer_size
                }
            }

        except Exception as e:
            logger.error(f"Error getting system current_state_of_things: {e}")
            return {
                'system_status': 'error',
                'error': str(e)
            }

    async def get_analytics_summary(self, hours: int = 24) -> Dict[str, Any]:
        """Get analytics summary for the specified time period"""
        try:
            summary = {}

            # Get measurement_of_performance statistics
            if self.intelligence_engine:
                stats = await self.intelligence_engine.get_metric_statistics()
                summary['metric_statistics'] = stats

                # Get recent insights by type
                insights = await self.intelligence_engine.get_recent_insights(hours=hours)
                insight_summary = {}
                for insight in insights:
                    insight_type = insight.insight_type.value
                    if insight_type not in insight_summary:
                        insight_summary[insight_type] = {'count': 0, 'high_severity': 0}
                    insight_summary[insight_type]['count'] += 1
                    if insight.severity.value in ['high', 'critical']:
                        insight_summary[insight_type]['high_severity'] += 1

                summary['insights_by_type'] = insight_summary

            # Get bridge metrics
            if self.integration_bridge:
                bridge_status = self.integration_bridge.get_status()
                summary['processing_metrics'] = bridge_status['metrics']

            return summary

        except Exception as e:
            logger.error(f"Error getting analytics summary: {e}")
            return {'error': str(e)}

    async def _health_check_loop(self):
        """Background health monitoring"""
        while self.current_state_of_things in [SystemStatus.RUNNING, SystemStatus.PAUSED]:
            try:
                await asyncio.sleep(self.how_system_is_set_up.health_check_interval_seconds)

                # Update health check time
                self.metrics.last_health_check = datetime.now()

                # Check component health
                health_issues = []

                # Check if components are responsive
                if self.integration_bridge:
                    bridge_status = self.integration_bridge.get_status()
                    if bridge_status['metrics']['error_rate'] > 0.1:
                        health_issues.append("High error rate in integration bridge")

                if health_issues:
                    logger.warning(f"Health issues detected: {health_issues}")

            except Exception as e:
                logger.error(f"Error in health check: {e}")

    async def _metrics_reporting_loop(self):
        """Background metrics reporting"""
        while self.current_state_of_things in [SystemStatus.RUNNING, SystemStatus.PAUSED]:
            try:
                await asyncio.sleep(self.how_system_is_set_up.metrics_report_interval_minutes * 60)

                # Calculate throughput
                if self.integration_bridge:
                    bridge_status = self.integration_bridge.get_status()
                    self.metrics.total_events_processed = bridge_status['metrics']['events_processed']

                # Log system metrics
                logger.info(
                    f"System Metrics - "
                    f"Uptime: {self.metrics.uptime.total_seconds():.0f}s, "
                    f"Documents: {self.metrics.total_documents_processed}, "
                    f"Events: {self.metrics.total_events_processed}, "
                    f"Errors: {self.metrics.error_count}"
                )

            except Exception as e:
                logger.error(f"Error in metrics reporting: {e}")

    async def export_configuration(self) -> str:
        """Export current system configuration"""
        config_data = {
            'system_config': {
                'document_processing_workers': self.how_system_is_set_up.document_processing_workers,
                'websocket_port': self.how_system_is_set_up.websocket_port,
                'redis_url': self.how_system_is_set_up.redis_url,
                'analytics_window_minutes': self.how_system_is_set_up.analytics_window_minutes,
                'enable_ai_insights': self.how_system_is_set_up.enable_ai_insights,
                'bridge_buffer_size': self.how_system_is_set_up.bridge_buffer_size
            },
            'exported_at': datetime.now().isoformat(),
            'system_version': '1.0.0'
        }

        return json.dumps(config_data, indent=2)

    async def import_configuration(self, config_json: str) -> bool:
        """Import system configuration (requires restart)"""
        try:
            config_data = json.loads(config_json)
            system_config = config_data.get('system_config', {})

            # Update configuration
            for key, value in system_config.items():
                if hasattr(self.how_system_is_set_up, key):
                    setattr(self.how_system_is_set_up, key, value)

            logger.info("Configuration imported successfully - restart required")
            return True

        except Exception as e:
            logger.error(f"Error importing configuration: {e}")
            return False