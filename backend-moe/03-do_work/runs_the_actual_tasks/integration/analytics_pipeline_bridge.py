"""
Analytics Pipeline Bridge
=========================

Integration layer connecting the Data Pipeline & Ingestion Layer
with the Real-Time Analytics Engine.
"""

import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Callable
from dataclasses import dataclass
from enum import Enum
import json

# Data Pipeline imports
from ..data.models.data_models import StreamEvent, StreamEventType, ProcessingStage
from ..data.pipeline.real_time_streamer import RealTimeStreamerForQualityPlatform as RealTimeStreamer

# Analytics imports
from ..analytics.models.analytics_models import AnalyticsMetric, ProcessingResult
from ..analytics.real_time_processor.stream_processor import RealTimeStreamProcessor
from ..analytics.intelligence.intelligence_engine import RealTimeIntelligenceEngine

logger = logging.getLogger(__name__)

class BridgeStatus(Enum):
    INITIALIZING = "initializing"
    RUNNING = "running"
    PAUSED = "paused"
    ERROR = "error"
    STOPPED = "stopped"

@dataclass
class BridgeConfig:
    """Configuration for the analytics pipeline bridge"""
    buffer_size: int = 1000
    batch_size: int = 50
    processing_interval_ms: int = 100
    error_retry_attempts: int = 3
    error_retry_delay_ms: int = 1000
    metrics_reporting_interval: int = 30  # seconds
    enable_real_time_insights: bool = True
    quality_threshold: float = 0.7

@dataclass
class BridgeMetrics:
    """Metrics for monitoring bridge performance"""
    events_processed: int = 0
    events_failed: int = 0
    average_processing_time_ms: float = 0.0
    last_processed_time: Optional[datetime] = None
    buffer_utilization: float = 0.0
    error_rate: float = 0.0

class AnalyticsPipelineBridge:
    """
    High-performance bridge that connects data pipeline streams to analytics processing.
    Handles event routing, buffering, transformation, and error recovery.
    """

    def __init__(self, config: Optional[BridgeConfig] = None):
        self.config = config or BridgeConfig()
        self.status = BridgeStatus.INITIALIZING

        # Components
        self.streamer: Optional[RealTimeStreamer] = None
        self.stream_processor: Optional[RealTimeStreamProcessor] = None
        self.intelligence_engine: Optional[RealTimeIntelligenceEngine] = None

        # Event processing
        self.event_buffer: asyncio.Queue = asyncio.Queue(maxsize=self.config.buffer_size)
        self.processing_tasks: List[asyncio.Task] = []

        # Metrics and monitoring
        self.metrics = BridgeMetrics()
        self.event_handlers: Dict[StreamEventType, List[Callable]] = {}
        self.last_metrics_report = datetime.now()

        logger.info("Analytics Pipeline Bridge initialized")

    async def initialize(self,
                        streamer: RealTimeStreamer,
                        stream_processor: RealTimeStreamProcessor,
                        intelligence_engine: Optional[RealTimeIntelligenceEngine] = None):
        """Initialize the bridge with required components"""
        try:
            self.streamer = streamer
            self.stream_processor = stream_processor
            self.intelligence_engine = intelligence_engine

            # Set up event subscriptions
            await self._setup_event_subscriptions()

            # Start processing tasks
            await self._start_processing_tasks()

            self.status = BridgeStatus.RUNNING
            logger.info("Analytics Pipeline Bridge initialized and running")

        except Exception as e:
            self.status = BridgeStatus.ERROR
            logger.error(f"Failed to initialize bridge: {e}")
            raise

    async def _setup_event_subscriptions(self):
        """Set up subscriptions to stream events"""
        if not self.streamer:
            raise ValueError("Streamer not initialized")

        # Subscribe to relevant event types
        relevant_events = [
            StreamEventType.ANNOTATION_CREATED,
            StreamEventType.QUALITY_SIGNAL,
            StreamEventType.SYSTEM_EVENT
        ]

        for event_type in relevant_events:
            self.event_handlers[event_type] = [self._handle_stream_event]

        logger.info(f"Subscribed to {len(relevant_events)} event types")

    async def _start_processing_tasks(self):
        """Start background processing tasks"""
        # Main event processing task
        task = asyncio.create_task(self._process_events_loop())
        self.processing_tasks.append(task)

        # Metrics reporting task
        task = asyncio.create_task(self._metrics_reporting_loop())
        self.processing_tasks.append(task)

        # Health check task
        task = asyncio.create_task(self._health_check_loop())
        self.processing_tasks.append(task)

        logger.info(f"Started {len(self.processing_tasks)} background tasks")

    async def _handle_stream_event(self, event: StreamEvent):
        """Handle incoming stream event"""
        try:
            # Add event to processing buffer
            if self.event_buffer.full():
                logger.warning("Event buffer full, dropping oldest event")
                try:
                    self.event_buffer.get_nowait()
                except asyncio.QueueEmpty:
                    pass

            await self.event_buffer.put(event)

        except Exception as e:
            logger.error(f"Error handling stream event: {e}")
            self.metrics.events_failed += 1

    async def _process_events_loop(self):
        """Main event processing loop"""
        while self.status == BridgeStatus.RUNNING:
            try:
                # Process events in batches
                events_batch = []
                batch_start_time = datetime.now()

                # Collect batch of events
                for _ in range(self.config.batch_size):
                    try:
                        event = await asyncio.wait_for(
                            self.event_buffer.get(),
                            timeout=self.config.processing_interval_ms / 1000
                        )
                        events_batch.append(event)
                    except asyncio.TimeoutError:
                        break

                if events_batch:
                    await self._process_event_batch(events_batch)

                    # Update metrics
                    processing_time = (datetime.now() - batch_start_time).total_seconds() * 1000
                    self._update_processing_metrics(len(events_batch), processing_time)

                # Small delay to prevent CPU spinning
                await asyncio.sleep(self.config.processing_interval_ms / 1000)

            except Exception as e:
                logger.error(f"Error in event processing loop: {e}")
                self.metrics.events_failed += len(events_batch) if 'events_batch' in locals() else 1
                await asyncio.sleep(1)  # Error recovery delay

    async def _process_event_batch(self, events: List[StreamEvent]):
        """Process a batch of events"""
        for event in events:
            try:
                # Transform event to analytics format
                processing_results = await self._transform_event_to_analytics(event)

                # Send to stream processor
                if processing_results and self.stream_processor:
                    for result in processing_results:
                        await self.stream_processor.process_result(result)

                        # Generate insights if intelligence engine available
                        if (self.intelligence_engine and
                            self.config.enable_real_time_insights and
                            result.confidence >= self.config.quality_threshold):

                            insights = await self.intelligence_engine.process_result(result)
                            if insights:
                                await self._handle_generated_insights(insights, event)

                self.metrics.events_processed += 1

            except Exception as e:
                logger.error(f"Error processing event {event.event_id}: {e}")
                self.metrics.events_failed += 1

    async def _transform_event_to_analytics(self, event: StreamEvent) -> List[ProcessingResult]:
        """Transform stream event into analytics processing results"""
        results = []

        try:
            current_time = datetime.now()

            if event.event_type == StreamEventType.ANNOTATION_CREATED:
                # Extract quality metrics from annotation event
                quality_score = await self._extract_quality_score_from_annotation(event)
                if quality_score is not None:
                    results.append(ProcessingResult(
                        metric_type=AnalyticsMetric.QUALITY_SCORE,
                        value=quality_score,
                        timestamp=current_time,
                        confidence=event.metadata.get('confidence', 0.8),
                        metadata={
                            'source_event_id': event.event_id,
                            'project_id': event.project_id,
                            'annotation_data': event.data
                        }
                    ))

                # Extract efficiency metric
                processing_time = event.metadata.get('processing_time_ms', 0)
                if processing_time > 0:
                    # Convert to efficiency score (inverse of processing time, normalized)
                    efficiency = max(0, 1 - (processing_time / 10000))  # 10s = 0 efficiency
                    results.append(ProcessingResult(
                        metric_type=AnalyticsMetric.EFFICIENCY,
                        value=efficiency,
                        timestamp=current_time,
                        confidence=0.9,
                        metadata={
                            'source_event_id': event.event_id,
                            'processing_time_ms': processing_time
                        }
                    ))

            elif event.event_type == StreamEventType.QUALITY_SIGNAL:
                # Direct quality signal
                signal_type = event.metadata.get('signal_type', 'unknown')
                signal_value = event.data.get('value', 0) if isinstance(event.data, dict) else 0

                # Map signal type to analytics metric
                metric_mapping = {
                    'accuracy': AnalyticsMetric.ACCURACY,
                    'consistency': AnalyticsMetric.CONSISTENCY,
                    'user_satisfaction': AnalyticsMetric.USER_SATISFACTION,
                    'error_rate': AnalyticsMetric.ERROR_RATE
                }

                metric_type = metric_mapping.get(signal_type, AnalyticsMetric.QUALITY_SCORE)

                results.append(ProcessingResult(
                    metric_type=metric_type,
                    value=float(signal_value),
                    timestamp=current_time,
                    confidence=event.metadata.get('confidence', 0.7),
                    metadata={
                        'source_event_id': event.event_id,
                        'signal_type': signal_type,
                        'original_data': event.data
                    }
                ))

            elif event.event_type == StreamEventType.SYSTEM_EVENT:
                # System performance metrics
                if 'throughput' in event.data:
                    results.append(ProcessingResult(
                        metric_type=AnalyticsMetric.THROUGHPUT,
                        value=float(event.data['throughput']),
                        timestamp=current_time,
                        confidence=0.95,
                        metadata={
                            'source_event_id': event.event_id,
                            'system_data': event.data
                        }
                    ))

                if 'latency_ms' in event.data:
                    # Convert latency to normalized score (lower is better)
                    latency_ms = float(event.data['latency_ms'])
                    latency_score = max(0, 1 - (latency_ms / 5000))  # 5s = 0 score
                    results.append(ProcessingResult(
                        metric_type=AnalyticsMetric.LATENCY,
                        value=latency_score,
                        timestamp=current_time,
                        confidence=0.9,
                        metadata={
                            'source_event_id': event.event_id,
                            'latency_ms': latency_ms
                        }
                    ))

        except Exception as e:
            logger.error(f"Error transforming event to analytics: {e}")

        return results

    async def _extract_quality_score_from_annotation(self, event: StreamEvent) -> Optional[float]:
        """Extract quality score from annotation event data"""
        try:
            if not isinstance(event.data, dict):
                return None

            # Try various ways to extract quality score
            if 'quality_score' in event.data:
                return float(event.data['quality_score'])

            if 'confidence' in event.data:
                return float(event.data['confidence'])

            # Calculate based on completion metrics
            if 'completed_fields' in event.data and 'total_fields' in event.data:
                completed = event.data['completed_fields']
                total = event.data['total_fields']
                if total > 0:
                    return completed / total

            # Default quality heuristic
            if 'annotation_text' in event.data:
                text_length = len(str(event.data['annotation_text']))
                # Simple heuristic: longer annotations tend to be higher quality
                return min(1.0, text_length / 500)  # Normalize to 500 chars = 1.0 quality

            return 0.5  # Default neutral quality

        except Exception as e:
            logger.error(f"Error extracting quality score: {e}")
            return None

    async def _handle_generated_insights(self, insights, source_event: StreamEvent):
        """Handle insights generated by the intelligence engine"""
        try:
            for insight in insights:
                logger.info(f"Generated insight: {insight.title} (severity: {insight.severity.value})")

                # Optionally send insights back to stream for other consumers
                if self.streamer:
                    insight_event = StreamEvent(
                        event_type=StreamEventType.SYSTEM_EVENT,
                        project_id=source_event.project_id,
                        data={
                            'insight_id': insight.id,
                            'insight_type': insight.insight_type.value,
                            'severity': insight.severity.value,
                            'title': insight.title,
                            'description': insight.description,
                            'confidence': insight.confidence
                        },
                        metadata={
                            'source': 'intelligence_engine',
                            'triggered_by': source_event.event_id
                        }
                    )
                    await self.streamer.ingest_event(insight_event)

        except Exception as e:
            logger.error(f"Error handling generated insights: {e}")

    def _update_processing_metrics(self, events_count: int, processing_time_ms: float):
        """Update processing metrics"""
        self.metrics.last_processed_time = datetime.now()

        # Update average processing time
        if self.metrics.events_processed > 0:
            total_time = (self.metrics.average_processing_time_ms * self.metrics.events_processed +
                         processing_time_ms)
            self.metrics.average_processing_time_ms = total_time / (self.metrics.events_processed + events_count)
        else:
            self.metrics.average_processing_time_ms = processing_time_ms / events_count

        # Update buffer utilization
        self.metrics.buffer_utilization = self.event_buffer.qsize() / self.config.buffer_size

        # Update error rate
        total_events = self.metrics.events_processed + self.metrics.events_failed
        self.metrics.error_rate = self.metrics.events_failed / max(1, total_events)

    async def _metrics_reporting_loop(self):
        """Background task for periodic metrics reporting"""
        while self.status == BridgeStatus.RUNNING:
            try:
                await asyncio.sleep(self.config.metrics_reporting_interval)

                current_time = datetime.now()
                if (current_time - self.last_metrics_report).total_seconds() >= self.config.metrics_reporting_interval:
                    await self._report_metrics()
                    self.last_metrics_report = current_time

            except Exception as e:
                logger.error(f"Error in metrics reporting: {e}")

    async def _report_metrics(self):
        """Report current bridge metrics"""
        logger.info(
            f"Bridge Metrics - "
            f"Processed: {self.metrics.events_processed}, "
            f"Failed: {self.metrics.events_failed}, "
            f"Avg Time: {self.metrics.average_processing_time_ms:.2f}ms, "
            f"Buffer: {self.metrics.buffer_utilization:.1%}, "
            f"Error Rate: {self.metrics.error_rate:.2%}"
        )

    async def _health_check_loop(self):
        """Background task for health monitoring"""
        while self.status == BridgeStatus.RUNNING:
            try:
                await asyncio.sleep(10)  # Check every 10 seconds

                # Check if processing has stalled
                if (self.metrics.last_processed_time and
                    (datetime.now() - self.metrics.last_processed_time).total_seconds() > 60):
                    logger.warning("Processing appears stalled - no events processed in 60 seconds")

                # Check error rate
                if self.metrics.error_rate > 0.1:  # 10% error rate
                    logger.warning(f"High error rate detected: {self.metrics.error_rate:.2%}")

                # Check buffer utilization
                if self.metrics.buffer_utilization > 0.8:  # 80% buffer utilization
                    logger.warning(f"High buffer utilization: {self.metrics.buffer_utilization:.1%}")

            except Exception as e:
                logger.error(f"Error in health check: {e}")

    async def pause(self):
        """Pause bridge processing"""
        if self.status == BridgeStatus.RUNNING:
            self.status = BridgeStatus.PAUSED
            logger.info("Analytics Pipeline Bridge paused")

    async def resume(self):
        """Resume bridge processing"""
        if self.status == BridgeStatus.PAUSED:
            self.status = BridgeStatus.RUNNING
            logger.info("Analytics Pipeline Bridge resumed")

    async def stop(self):
        """Stop bridge processing and cleanup"""
        self.status = BridgeStatus.STOPPED

        # Cancel all processing tasks
        for task in self.processing_tasks:
            task.cancel()

        # Wait for tasks to complete
        if self.processing_tasks:
            await asyncio.gather(*self.processing_tasks, return_exceptions=True)

        logger.info("Analytics Pipeline Bridge stopped")

    def get_status(self) -> Dict[str, Any]:
        """Get current bridge status and metrics"""
        return {
            'status': self.status.value,
            'metrics': {
                'events_processed': self.metrics.events_processed,
                'events_failed': self.metrics.events_failed,
                'average_processing_time_ms': self.metrics.average_processing_time_ms,
                'buffer_utilization': self.metrics.buffer_utilization,
                'error_rate': self.metrics.error_rate,
                'last_processed_time': self.metrics.last_processed_time.isoformat() if self.metrics.last_processed_time else None
            },
            'config': {
                'buffer_size': self.config.buffer_size,
                'batch_size': self.config.batch_size,
                'processing_interval_ms': self.config.processing_interval_ms,
                'enable_real_time_insights': self.config.enable_real_time_insights
            }
        }

    async def get_recent_events(self, limit: int = 100) -> List[Dict[str, Any]]:
        """Get recent processed events for debugging"""
        # This would typically be implemented with a circular buffer
        # For now, return empty list as this requires additional state tracking
        return []

    async def force_flush_buffer(self) -> int:
        """Force flush the event buffer and return number of events processed"""
        events_processed = 0

        try:
            while not self.event_buffer.empty():
                event = self.event_buffer.get_nowait()
                await self._process_event_batch([event])
                events_processed += 1

        except asyncio.QueueEmpty:
            pass
        except Exception as e:
            logger.error(f"Error during force flush: {e}")

        return events_processed