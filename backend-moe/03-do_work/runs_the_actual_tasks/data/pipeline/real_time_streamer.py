"""
Real-Time Data Streamer for Quality Platform
==========================================

High-performance real-time data streaming system for annotation and quality events.
Handles WebSocket connections, event buffering, and intelligent routing.
"""

import asyncio
import json
import time
import uuid
import logging
from typing import AsyncGenerator, Callable, Dict, List, Optional, Any
from dataclasses import asdict
from collections import defaultdict, deque
from datetime import datetime

try:
    import websockets
    WEBSOCKETS_AVAILABLE = True
except ImportError:
    WEBSOCKETS_AVAILABLE = False
    logging.warning("websockets not available - WebSocket functionality disabled")

try:
    # Try to import redis (modern async redis client)
    import redis.asyncio as aioredis
    REDIS_AVAILABLE = True
except ImportError:
    try:
        # Fallback to old aioredis if available
        import aioredis
        REDIS_AVAILABLE = True
    except (ImportError, TypeError) as e:
        # TypeError can occur with Python 3.12 compatibility issues
        REDIS_AVAILABLE = False
        logging.warning(f"Redis client not available - Redis persistence disabled: {e}")

from ..models.data_models import (
    StreamEvent, StreamEventType, StreamPriority, StreamBuffer, StreamMetrics
)

logger = logging.getLogger(__name__)

class RealTimeStreamerForQualityPlatform:
    """
    High-performance real-time data streaming system for annotation and quality events.
    Handles WebSocket connections, event buffering, and intelligent routing.
    """

    def __init__(
        self,
        redis_url: str = "redis://localhost:6379",
        max_connections: int = 1000,
        buffer_config: Optional[StreamBuffer] = None,
        enable_persistence: bool = REDIS_AVAILABLE
    ):
        self.redis_url = redis_url
        self.max_connections = max_connections
        self.buffer_config = buffer_config or StreamBuffer()
        self.enable_persistence = enable_persistence and REDIS_AVAILABLE

        if not WEBSOCKETS_AVAILABLE:
            logger.error("WebSocket functionality disabled - websockets library not available")
            return

        # Connection management
        self.websocket_connections: Dict[str, Any] = {}
        self.connection_metadata: Dict[str, Dict[str, Any]] = {}

        # Event processing
        self.event_handlers: Dict[StreamEventType, List[Callable]] = {}
        self.event_buffers: Dict[str, List[StreamEvent]] = {}
        self.processing_queue = asyncio.Queue()

        # Metrics and monitoring
        self.metrics = StreamMetrics()
        self.start_time = time.time()

        # Redis connection for persistence
        self.redis_client: Optional[Any] = None

        # Processing tasks
        self.processing_tasks: List[asyncio.Task] = []
        self.is_running = False
        self.websocket_server = None

    async def start(self, host: str = "localhost", port: int = 8765):
        """Start the real-time streaming server"""
        if not WEBSOCKETS_AVAILABLE:
            logger.error("Cannot start streaming server - websockets library not available")
            return

        if self.is_running:
            logger.warning("Streamer is already running")
            return

        self.is_running = True

        # Initialize Redis if persistence is enabled
        if self.enable_persistence and REDIS_AVAILABLE:
            try:
                self.redis_client = await aioredis.from_url(self.redis_url)
                logger.info("Connected to Redis for event persistence")
            except Exception as e:
                logger.warning(f"Failed to connect to Redis: {str(e)} - persistence disabled")
                self.enable_persistence = False

        try:
            # Start WebSocket server
            self.websocket_server = await websockets.serve(
                self._handle_websocket_connection,
                host,
                port,
                max_size=10**6,  # 1MB max message size
                max_queue=100,   # Max queued messages per connection
                ping_interval=30,
                ping_timeout=10
            )

            # Start background processing tasks
            self.processing_tasks = [
                asyncio.create_task(self._process_events()),
                asyncio.create_task(self._flush_buffers_periodically()),
                asyncio.create_task(self._update_metrics()),
                asyncio.create_task(self._cleanup_connections())
            ]

            logger.info(f"Real-time streamer started on {host}:{port}")

        except Exception as e:
            logger.error(f"Failed to start streaming server: {str(e)}")
            self.is_running = False
            raise

    async def stop(self):
        """Stop the streaming server and cleanup resources"""
        if not self.is_running:
            return

        self.is_running = False

        # Cancel processing tasks
        for task in self.processing_tasks:
            task.cancel()

        await asyncio.gather(*self.processing_tasks, return_exceptions=True)

        # Close WebSocket server
        if self.websocket_server:
            self.websocket_server.close()
            await self.websocket_server.wait_closed()

        # Close all WebSocket connections
        if WEBSOCKETS_AVAILABLE:
            for connection in self.websocket_connections.values():
                try:
                    await connection.close()
                except:
                    pass

        # Close Redis connection
        if self.redis_client:
            await self.redis_client.close()

        logger.info("Real-time streamer stopped")

    async def _handle_websocket_connection(self, websocket, path):
        """Handle incoming WebSocket connections"""
        if not WEBSOCKETS_AVAILABLE:
            return

        connection_id = str(uuid.uuid4())

        try:
            # Register connection
            self.websocket_connections[connection_id] = websocket
            self.connection_metadata[connection_id] = {
                "connected_at": datetime.now(),
                "path": path,
                "remote_address": getattr(websocket, 'remote_address', 'unknown'),
                "events_sent": 0,
                "events_received": 0
            }

            logger.info(f"New WebSocket connection: {connection_id}")

            # Send connection acknowledgment
            await websocket.send(json.dumps({
                "type": "connection_ack",
                "connection_id": connection_id,
                "timestamp": datetime.now().isoformat()
            }))

            # Handle incoming messages
            async for message in websocket:
                try:
                    await self._process_websocket_message(connection_id, message)
                    self.connection_metadata[connection_id]["events_received"] += 1
                except Exception as e:
                    logger.error(f"Error processing message from {connection_id}: {str(e)}")
                    await websocket.send(json.dumps({
                        "type": "error",
                        "message": "Failed to process message",
                        "error": str(e)
                    }))

        except Exception as e:
            if "ConnectionClosed" not in str(type(e)):
                logger.error(f"WebSocket error for {connection_id}: {str(e)}")
        finally:
            # Cleanup connection
            self.websocket_connections.pop(connection_id, None)
            self.connection_metadata.pop(connection_id, None)
            logger.info(f"WebSocket connection closed: {connection_id}")

    async def _process_websocket_message(self, connection_id: str, message: str):
        """Process incoming WebSocket message"""
        try:
            data = json.loads(message)

            # Create stream event
            event = StreamEvent(
                event_type=StreamEventType(data.get("event_type", "system_event")),
                source=connection_id,
                data=data.get("data", {}),
                metadata=data.get("metadata", {}),
                priority=StreamPriority(data.get("priority", StreamPriority.NORMAL.value))
            )

            # Add to processing queue
            await self.ingest_event(event)

        except json.JSONDecodeError as e:
            raise ValueError(f"Invalid JSON message: {str(e)}")
        except ValueError as e:
            raise ValueError(f"Invalid event format: {str(e)}")

    async def ingest_event(self, event: StreamEvent):
        """Ingest a stream event for processing"""
        # Update metrics
        self.metrics.events_received += 1
        self.metrics.last_event_timestamp = event.timestamp

        # Add to appropriate buffer
        buffer_key = f"{event.event_type.value}_{event.priority.value}"

        if buffer_key not in self.event_buffers:
            self.event_buffers[buffer_key] = []

        self.event_buffers[buffer_key].append(event)

        # Check if buffer needs immediate flushing
        if (len(self.event_buffers[buffer_key]) >=
            self.buffer_config.max_size * self.buffer_config.flush_threshold):
            await self._flush_buffer(buffer_key)

        # Add to processing queue for real-time handlers
        try:
            await asyncio.wait_for(
                self.processing_queue.put(event),
                timeout=0.1
            )
        except asyncio.TimeoutError:
            logger.warning(f"Processing queue full, dropping event {event.id}")

        # Persist to Redis if enabled
        if self.enable_persistence and self.redis_client:
            await self._persist_event(event)

    async def _process_events(self):
        """Background task to process events from the queue"""
        while self.is_running:
            try:
                # Get event with timeout
                event = await asyncio.wait_for(
                    self.processing_queue.get(),
                    timeout=1.0
                )

                start_time = time.time()

                # Process event with registered handlers
                await self._execute_event_handlers(event)

                processing_time = time.time() - start_time

                # Update metrics
                self.metrics.events_processed += 1
                self._update_average_processing_time(processing_time)

            except asyncio.TimeoutError:
                continue  # No events to process
            except Exception as e:
                logger.error(f"Error processing event: {str(e)}")
                self.metrics.events_failed += 1

    async def _execute_event_handlers(self, event: StreamEvent):
        """Execute all registered handlers for an event type"""
        handlers = self.event_handlers.get(event.event_type, [])

        if handlers:
            # Execute handlers concurrently
            handler_tasks = [handler(event) for handler in handlers]
            results = await asyncio.gather(*handler_tasks, return_exceptions=True)

            # Log any handler failures
            for i, result in enumerate(results):
                if isinstance(result, Exception):
                    logger.error(f"Handler {i} failed for event {event.id}: {str(result)}")

    async def _flush_buffers_periodically(self):
        """Periodically flush event buffers"""
        while self.is_running:
            try:
                await asyncio.sleep(self.buffer_config.max_wait_time)

                # Flush all buffers
                for buffer_key in list(self.event_buffers.keys()):
                    if self.event_buffers[buffer_key]:
                        await self._flush_buffer(buffer_key)

            except Exception as e:
                logger.error(f"Error flushing buffers: {str(e)}")

    async def _flush_buffer(self, buffer_key: str):
        """Flush a specific event buffer"""
        events = self.event_buffers.get(buffer_key, [])
        if not events:
            return

        logger.debug(f"Flushing {len(events)} events from buffer {buffer_key}")

        # Process buffered events
        for event in events:
            await self._route_event_to_systems(event)

        # Clear buffer
        self.event_buffers[buffer_key] = []

    async def _route_event_to_systems(self, event: StreamEvent):
        """Route events to appropriate downstream systems"""
        routing_map = {
            StreamEventType.QUALITY_SIGNAL: ["quality_system"],
            StreamEventType.ANNOTATION_CREATED: ["quality_system", "analytics_system"],
            StreamEventType.ANNOTATION_UPDATED: ["quality_system", "analytics_system"],
            StreamEventType.WORKFLOW_EVENT: ["workflow_engine"],
            StreamEventType.ALERT_TRIGGERED: ["notification_system"],
            StreamEventType.PERFORMANCE_METRIC: ["analytics_system"]
        }

        target_systems = routing_map.get(event.event_type, ["default_handler"])

        # Route to each target system
        for system in target_systems:
            try:
                await self._send_to_system(system, event)
            except Exception as e:
                logger.error(f"Failed to route event {event.id} to {system}: {str(e)}")

    async def _send_to_system(self, system_name: str, event: StreamEvent):
        """Send event to a specific downstream system"""
        # This would integrate with actual system endpoints
        logger.debug(f"Routing event {event.id} to {system_name}")

        # Example routing logic - would be implemented based on actual systems
        if system_name == "quality_system":
            # Route to quality aggregation layer
            pass
        elif system_name == "analytics_system":
            # Route to analytics engine
            pass
        elif system_name == "workflow_engine":
            # Route to workflow engine
            pass

    async def _persist_event(self, event: StreamEvent):
        """Persist event to Redis for durability"""
        if not self.redis_client:
            return

        try:
            # Store event with TTL
            key = f"event:{event.id}"
            value = json.dumps(asdict(event), default=str)
            ttl = event.ttl or 3600  # Default 1 hour

            await self.redis_client.setex(key, ttl, value)

            # Add to event type index
            await self.redis_client.lpush(
                f"events:{event.event_type.value}",
                event.id
            )
            await self.redis_client.expire(
                f"events:{event.event_type.value}",
                ttl
            )

        except Exception as e:
            logger.error(f"Failed to persist event {event.id}: {str(e)}")

    async def _update_metrics(self):
        """Update streaming metrics"""
        while self.is_running:
            try:
                await asyncio.sleep(5.0)  # Update every 5 seconds

                # Calculate throughput
                current_time = time.time()
                uptime = current_time - self.start_time
                self.metrics.uptime_seconds = uptime

                if uptime > 0:
                    self.metrics.throughput_per_second = (
                        self.metrics.events_processed / uptime
                    )

                # Calculate buffer utilization
                total_events_buffered = sum(len(buffer) for buffer in self.event_buffers.values())
                total_buffer_capacity = len(self.event_buffers) * self.buffer_config.max_size

                if total_buffer_capacity > 0:
                    self.metrics.buffer_utilization = (
                        total_events_buffered / total_buffer_capacity
                    )

            except Exception as e:
                logger.error(f"Error updating metrics: {str(e)}")

    async def _cleanup_connections(self):
        """Cleanup dead connections"""
        while self.is_running:
            try:
                await asyncio.sleep(60.0)  # Check every minute

                if not WEBSOCKETS_AVAILABLE:
                    continue

                dead_connections = []
                for connection_id, websocket in self.websocket_connections.items():
                    if hasattr(websocket, 'closed') and websocket.closed:
                        dead_connections.append(connection_id)

                # Remove dead connections
                for connection_id in dead_connections:
                    self.websocket_connections.pop(connection_id, None)
                    self.connection_metadata.pop(connection_id, None)
                    logger.info(f"Removed dead connection: {connection_id}")

            except Exception as e:
                logger.error(f"Error during connection cleanup: {str(e)}")

    def _update_average_processing_time(self, processing_time: float):
        """Update average processing time metric"""
        if self.metrics.events_processed == 1:
            self.metrics.average_processing_time = processing_time
        else:
            # Exponential moving average
            alpha = 0.1  # Smoothing factor
            self.metrics.average_processing_time = (
                alpha * processing_time +
                (1 - alpha) * self.metrics.average_processing_time
            )

    def register_event_handler(
        self,
        event_type: StreamEventType,
        handler: Callable[[StreamEvent], Any]
    ):
        """Register a handler for specific event types"""
        if event_type not in self.event_handlers:
            self.event_handlers[event_type] = []

        self.event_handlers[event_type].append(handler)
        logger.info(f"Registered handler for {event_type.value}")

    async def broadcast_to_connections(
        self,
        event: StreamEvent,
        connection_filter: Optional[Callable[[str, Dict], bool]] = None
    ):
        """Broadcast event to connected WebSocket clients"""
        if not WEBSOCKETS_AVAILABLE or not self.websocket_connections:
            return

        message = json.dumps({
            "id": event.id,
            "event_type": event.event_type.value,
            "timestamp": event.timestamp.isoformat(),
            "data": event.data,
            "metadata": event.metadata
        })

        # Send to filtered connections
        send_tasks = []
        for connection_id, websocket in self.websocket_connections.items():
            # Apply filter if provided
            if connection_filter and not connection_filter(
                connection_id,
                self.connection_metadata.get(connection_id, {})
            ):
                continue

            if not (hasattr(websocket, 'closed') and websocket.closed):
                send_tasks.append(self._safe_send(websocket, connection_id, message))

        # Send to all matching connections concurrently
        if send_tasks:
            await asyncio.gather(*send_tasks, return_exceptions=True)

    async def _safe_send(self, websocket, connection_id: str, message: str):
        """Safely send message to WebSocket connection"""
        if not WEBSOCKETS_AVAILABLE:
            return

        try:
            await websocket.send(message)
            self.connection_metadata[connection_id]["events_sent"] += 1
        except Exception as e:
            # Connection issues are handled in cleanup
            logger.debug(f"Failed to send message to {connection_id}: {str(e)}")

    async def get_metrics(self) -> StreamMetrics:
        """Get current streaming metrics"""
        return self.metrics

    async def get_connection_stats(self) -> Dict[str, Any]:
        """Get connection statistics"""
        return {
            "active_connections": len(self.websocket_connections),
            "max_connections": self.max_connections,
            "connection_utilization": len(self.websocket_connections) / self.max_connections,
            "connections_metadata": self.connection_metadata,
            "websockets_available": WEBSOCKETS_AVAILABLE,
            "redis_available": REDIS_AVAILABLE
        }

    # Standalone event ingestion methods for non-WebSocket sources
    async def ingest_quality_signal(
        self,
        signal_data: Dict[str, Any],
        source: str = "quality_system"
    ):
        """Ingest quality signal event"""
        event = StreamEvent(
            event_type=StreamEventType.QUALITY_SIGNAL,
            source=source,
            data=signal_data,
            priority=StreamPriority.HIGH
        )
        await self.ingest_event(event)

    async def ingest_annotation_event(
        self,
        annotation_data: Dict[str, Any],
        event_type: StreamEventType,
        source: str = "annotation_platform"
    ):
        """Ingest annotation-related event"""
        event = StreamEvent(
            event_type=event_type,
            source=source,
            data=annotation_data,
            priority=StreamPriority.NORMAL
        )
        await self.ingest_event(event)

    async def ingest_system_event(
        self,
        system_data: Dict[str, Any],
        source: str = "backend_system"
    ):
        """Ingest system event"""
        event = StreamEvent(
            event_type=StreamEventType.SYSTEM_EVENT,
            source=source,
            data=system_data,
            priority=StreamPriority.LOW
        )
        await self.ingest_event(event)