"""
Real-Time Stream Processor for Quality Analytics
===============================================

High-performance stream processor for real-time quality analytics.
Handles windowed operations, trend detection, and anomaly identification.
"""

import asyncio
import time
import logging
from typing import Dict, List, Optional, Callable, Any
from collections import deque, defaultdict
from dataclasses import dataclass, asdict
from datetime import datetime, timedelta
from concurrent.futures import ThreadPoolExecutor

try:
    import numpy as np
    NUMPY_AVAILABLE = True
except ImportError:
    NUMPY_AVAILABLE = False
    logging.warning("numpy not available - advanced analytics disabled")

try:
    from scipy import stats
    SCIPY_AVAILABLE = True
except ImportError:
    SCIPY_AVAILABLE = False
    logging.warning("scipy not available - statistical analysis disabled")

from ..models.analytics_models import (
    ProcessingResult, AnalyticsMetric, StreamWindow, StreamMetrics,
    AlertCondition, ProcessingMode
)
from ...data.models.data_models import StreamEvent, StreamEventType

logger = logging.getLogger(__name__)

class RealTimeStreamProcessor:
    """
    High-performance stream processor for real-time quality analytics.
    Handles windowed operations, trend detection, and anomaly identification.
    """

    def __init__(
        self,
        processing_mode: ProcessingMode = ProcessingMode.REAL_TIME,
        max_concurrent_operations: int = 100,
        checkpoint_interval: timedelta = timedelta(minutes=1),
        enable_adaptive_processing: bool = True
    ):
        self.processing_mode = processing_mode
        self.max_concurrent_operations = max_concurrent_operations
        self.checkpoint_interval = checkpoint_interval
        self.enable_adaptive_processing = enable_adaptive_processing

        # Stream processing infrastructure
        self.event_queue = asyncio.Queue(maxsize=10000)
        self.processing_semaphore = asyncio.Semaphore(max_concurrent_operations)
        self.thread_pool = ThreadPoolExecutor(max_workers=20)

        # Time windows and buffering
        self.active_windows: Dict[str, Dict[str, Any]] = {}
        self.window_configs: Dict[AnalyticsMetric, StreamWindow] = {}
        self.event_buffers: Dict[str, deque] = defaultdict(deque)

        # Metric calculations and storage
        self.metric_processors: Dict[AnalyticsMetric, Callable] = {}
        self.current_metrics: Dict[AnalyticsMetric, ProcessingResult] = {}
        self.historical_data: Dict[AnalyticsMetric, deque] = defaultdict(lambda: deque(maxlen=1000))

        # Real-time alerting
        self.alert_conditions: List[AlertCondition] = []
        self.alert_states: Dict[str, Dict[str, Any]] = {}

        # Performance monitoring
        self.metrics = StreamMetrics()
        self.start_time = time.time()
        self.processing_times: deque = deque(maxlen=1000)

        # Processing tasks
        self.processing_tasks: List[asyncio.Task] = []
        self.is_running = False

    async def start(self):
        """Start the stream processor"""
        if self.is_running:
            return

        self.is_running = True

        # Initialize metric processors
        self._initialize_metric_processors()

        # Start processing tasks
        self.processing_tasks = [
            asyncio.create_task(self._process_event_stream()),
            asyncio.create_task(self._manage_time_windows()),
            asyncio.create_task(self._checkpoint_state()),
            asyncio.create_task(self._update_performance_metrics()),
        ]

        if self.enable_adaptive_processing:
            self.processing_tasks.append(
                asyncio.create_task(self._adaptive_processing_tuning())
            )

        logger.info(f"Stream processor started in {self.processing_mode.value} mode")

    async def stop(self):
        """Stop the stream processor"""
        self.is_running = False

        # Cancel all tasks
        for task in self.processing_tasks:
            task.cancel()

        await asyncio.gather(*self.processing_tasks, return_exceptions=True)

        # Cleanup resources
        self.thread_pool.shutdown(wait=True)

        logger.info("Stream processor stopped")

    async def ingest_event(self, event: StreamEvent):
        """Ingest a new event for processing"""
        try:
            await asyncio.wait_for(
                self.event_queue.put(event),
                timeout=1.0
            )
        except asyncio.TimeoutError:
            # Queue is full, handle backpressure
            self.metrics.backpressure_events += 1
            logger.warning(f"Event queue full, dropping event {event.id}")

    async def _process_event_stream(self):
        """Main event processing loop"""
        while self.is_running:
            try:
                # Get event with timeout
                event = await asyncio.wait_for(
                    self.event_queue.get(),
                    timeout=0.1
                )

                # Process event with semaphore limit
                async with self.processing_semaphore:
                    await self._process_single_event(event)

            except asyncio.TimeoutError:
                continue  # No events to process
            except Exception as e:
                logger.error(f"Error processing event: {str(e)}")

    async def _process_single_event(self, event: StreamEvent):
        """Process a single event"""
        start_time = time.time()

        try:
            # Route event to appropriate processing logic
            if event.event_type == StreamEventType.QUALITY_SIGNAL:
                await self._process_quality_signal(event)
            elif event.event_type == StreamEventType.ANNOTATION_CREATED:
                await self._process_annotation_event(event)
            elif event.event_type == StreamEventType.PERFORMANCE_METRIC:
                await self._process_performance_metric(event)
            else:
                await self._process_generic_event(event)

            # Track processing time
            processing_time = (time.time() - start_time) * 1000
            self.processing_times.append(processing_time)

            # Update performance metrics
            self._update_processing_metrics(processing_time)

        except Exception as e:
            logger.error(f"Failed to process event {event.id}: {str(e)}")

    async def _process_quality_signal(self, event: StreamEvent):
        """Process quality signal events"""
        signal_data = event.data

        # Extract quality metrics from signal
        quality_metrics = {
            AnalyticsMetric.ACCURACY: signal_data.get('accuracy', 0.0),
            AnalyticsMetric.CONSISTENCY: signal_data.get('consistency', 0.0),
            AnalyticsMetric.EFFICIENCY: signal_data.get('efficiency', 0.0),
        }

        # Process each metric
        for metric_type, value in quality_metrics.items():
            if value > 0:  # Only process valid values
                result = ProcessingResult(
                    metric_type=metric_type,
                    value=value,
                    timestamp=event.timestamp,
                    confidence=signal_data.get('confidence', 1.0),
                    metadata={
                        'source': event.source,
                        'signal_id': event.id
                    }
                )

                await self._update_metric(result)

    async def _process_annotation_event(self, event: StreamEvent):
        """Process annotation events"""
        annotation_data = event.data

        # Extract throughput metric
        throughput_result = ProcessingResult(
            metric_type=AnalyticsMetric.THROUGHPUT,
            value=1.0,  # One annotation processed
            timestamp=event.timestamp,
            confidence=1.0,
            metadata={
                'source': event.source,
                'annotation_id': event.id,
                'event_type': event.event_type.value
            }
        )

        await self._update_metric(throughput_result)

    async def _process_performance_metric(self, event: StreamEvent):
        """Process performance metric events"""
        perf_data = event.data
        metric_type = perf_data.get('metric_type')

        if metric_type and metric_type in [m.value for m in AnalyticsMetric]:
            result = ProcessingResult(
                metric_type=AnalyticsMetric(metric_type),
                value=perf_data.get('value', 0.0),
                timestamp=event.timestamp,
                confidence=perf_data.get('confidence', 1.0),
                metadata=perf_data.get('metadata', {})
            )

            await self._update_metric(result)

    async def _process_generic_event(self, event: StreamEvent):
        """Process generic events"""
        # Default processing for unknown event types
        logger.debug(f"Processing generic event {event.id} of type {event.event_type.value}")

    async def _update_metric(self, result: ProcessingResult):
        """Update metric with new result"""
        # Store current result
        self.current_metrics[result.metric_type] = result

        # Add to historical data
        self.historical_data[result.metric_type].append(result)

        # Add to time windows
        await self._add_to_windows(result)

        # Check alert conditions
        await self._check_alert_conditions(result)

        # Trigger downstream processing
        await self._trigger_downstream_processing(result)

    async def _add_to_windows(self, result: ProcessingResult):
        """Add result to appropriate time windows"""
        window_key = f"{result.metric_type.value}_window"

        if window_key not in self.active_windows:
            self.active_windows[window_key] = {
                'data': deque(maxlen=1000),
                'last_processed': datetime.now()
            }

        self.active_windows[window_key]['data'].append(result)

    async def _check_alert_conditions(self, result: ProcessingResult):
        """Check if result triggers any alert conditions"""
        for condition in self.alert_conditions:
            if condition.metric_type != result.metric_type:
                continue

            # Check threshold condition
            violation = self._evaluate_condition(result.value, condition.threshold, condition.comparison)

            if violation:
                await self._handle_alert_violation(condition, result)
            else:
                await self._reset_alert_state(condition)

    def _evaluate_condition(self, value: float, threshold: float, comparison: str) -> bool:
        """Evaluate alert condition"""
        if comparison == "gt":
            return value > threshold
        elif comparison == "lt":
            return value < threshold
        elif comparison == "eq":
            return abs(value - threshold) < 1e-6
        elif comparison == "ne":
            return abs(value - threshold) >= 1e-6
        else:
            return False

    async def _handle_alert_violation(self, condition: AlertCondition, result: ProcessingResult):
        """Handle alert condition violation"""
        alert_key = f"{condition.metric_type.value}_{condition.threshold}_{condition.comparison}"

        # Initialize or update alert state
        if alert_key not in self.alert_states:
            self.alert_states[alert_key] = {
                "consecutive_violations": 0,
                "first_violation": datetime.now(),
                "last_alert_sent": None
            }

        alert_state = self.alert_states[alert_key]
        alert_state["consecutive_violations"] += 1

        # Check if alert should be triggered
        if (alert_state["consecutive_violations"] >= condition.consecutive_violations and
            (alert_state["last_alert_sent"] is None or
             datetime.now() - alert_state["last_alert_sent"] > condition.cooldown_period)):

            # Trigger alert
            await self._send_alert(condition, result, alert_state)
            alert_state["last_alert_sent"] = datetime.now()

    async def _send_alert(self, condition: AlertCondition, result: ProcessingResult, alert_state: Dict):
        """Send alert notification"""
        alert_data = {
            "type": "metric_alert",
            "metric": condition.metric_type.value,
            "current_value": result.value,
            "threshold": condition.threshold,
            "severity": condition.severity,
            "consecutive_violations": alert_state["consecutive_violations"],
            "duration": (datetime.now() - alert_state["first_violation"]).total_seconds(),
            "timestamp": datetime.now().isoformat()
        }

        logger.warning(f"ALERT: {condition.metric_type.value} = {result.value:.3f} "
                      f"(threshold: {condition.threshold}, severity: {condition.severity})")

        # Would integrate with notification system
        # await self.notification_service.send_alert(alert_data)

    async def _reset_alert_state(self, condition: AlertCondition):
        """Reset alert state when condition is no longer violated"""
        alert_key = f"{condition.metric_type.value}_{condition.threshold}_{condition.comparison}"
        if alert_key in self.alert_states:
            del self.alert_states[alert_key]

    async def _trigger_downstream_processing(self, result: ProcessingResult):
        """Trigger downstream processing for result"""
        # This would trigger notifications to dashboard components
        logger.debug(f"Processed {result.metric_type.value}: {result.value}")

    def _initialize_metric_processors(self):
        """Initialize processing functions for each metric type"""
        self.metric_processors = {
            AnalyticsMetric.QUALITY_SCORE: self._calculate_quality_score,
            AnalyticsMetric.ACCURACY: self._calculate_accuracy_metrics,
            AnalyticsMetric.CONSISTENCY: self._calculate_consistency_metrics,
            AnalyticsMetric.EFFICIENCY: self._calculate_efficiency_metrics,
            AnalyticsMetric.THROUGHPUT: self._calculate_throughput_metrics,
            AnalyticsMetric.ERROR_RATE: self._calculate_error_rate_metrics,
            AnalyticsMetric.LATENCY: self._calculate_latency_metrics
        }

        # Initialize default time windows
        self.window_configs = {
            AnalyticsMetric.QUALITY_SCORE: StreamWindow(
                size=timedelta(minutes=5),
                slide=timedelta(minutes=1)
            ),
            AnalyticsMetric.ACCURACY: StreamWindow(
                size=timedelta(minutes=10),
                slide=timedelta(minutes=2)
            ),
            AnalyticsMetric.THROUGHPUT: StreamWindow(
                size=timedelta(minutes=1),
                slide=timedelta(seconds=10)
            )
        }

    async def _calculate_quality_score(self, window_data: List[ProcessingResult]) -> Optional[ProcessingResult]:
        """Calculate overall quality score from window data"""
        if not window_data:
            return None

        # Weighted average with recency bias
        total_weight = 0
        weighted_sum = 0
        now = datetime.now()

        for result in window_data:
            # More recent data has higher weight
            age_minutes = (now - result.timestamp).total_seconds() / 60
            weight = max(0.1, 1.0 - (age_minutes / 60))  # Decay over 1 hour

            weighted_sum += result.value * weight * result.confidence
            total_weight += weight * result.confidence

        if total_weight == 0:
            return None

        quality_score = weighted_sum / total_weight

        return ProcessingResult(
            metric_type=AnalyticsMetric.QUALITY_SCORE,
            value=quality_score,
            timestamp=now,
            confidence=min(1.0, len(window_data) / 10),  # Higher confidence with more data
            metadata={
                'calculation_method': 'weighted_average',
                'data_points': len(window_data),
                'time_window': '5_minutes'
            }
        )

    async def _calculate_accuracy_metrics(self, window_data: List[ProcessingResult]) -> Optional[ProcessingResult]:
        """Calculate advanced accuracy metrics"""
        if not window_data or not NUMPY_AVAILABLE:
            return None

        values = [r.value for r in window_data]
        confidence_weights = [r.confidence for r in window_data]

        # Weighted statistics
        weighted_mean = np.average(values, weights=confidence_weights)

        # Trend analysis
        if len(values) > 5:
            # Simple linear trend
            x = np.arange(len(values))
            if SCIPY_AVAILABLE:
                try:
                    trend_slope = np.polyfit(x, values, 1)[0]
                except:
                    trend_slope = 0
            else:
                trend_slope = 0
        else:
            trend_slope = 0

        return ProcessingResult(
            metric_type=AnalyticsMetric.ACCURACY,
            value=weighted_mean,
            timestamp=datetime.now(),
            confidence=np.mean(confidence_weights),
            metadata={
                'trend_slope': trend_slope,
                'min_value': min(values),
                'max_value': max(values),
                'data_points': len(values)
            }
        )

    async def _calculate_consistency_metrics(self, window_data: List[ProcessingResult]) -> Optional[ProcessingResult]:
        """Calculate consistency metrics"""
        if not window_data:
            return None

        values = [r.value for r in window_data]

        if len(values) < 2:
            consistency_score = 1.0
        else:
            if NUMPY_AVAILABLE:
                # Calculate coefficient of variation
                mean_val = np.mean(values)
                std_val = np.std(values)
                if mean_val > 0:
                    cv = std_val / mean_val
                    consistency_score = max(0, 1.0 - cv)  # Higher consistency = lower variation
                else:
                    consistency_score = 1.0
            else:
                # Simple consistency calculation without numpy
                mean_val = sum(values) / len(values)
                variance = sum((x - mean_val) ** 2 for x in values) / len(values)
                std_val = variance ** 0.5
                cv = std_val / mean_val if mean_val > 0 else 0
                consistency_score = max(0, 1.0 - cv)

        return ProcessingResult(
            metric_type=AnalyticsMetric.CONSISTENCY,
            value=consistency_score,
            timestamp=datetime.now(),
            confidence=min(1.0, len(values) / 5),
            metadata={
                'data_points': len(values),
                'coefficient_of_variation': cv if 'cv' in locals() else 0
            }
        )

    async def _calculate_efficiency_metrics(self, window_data: List[ProcessingResult]) -> Optional[ProcessingResult]:
        """Calculate efficiency metrics"""
        if not window_data:
            return None

        # Simple average for efficiency
        values = [r.value for r in window_data]
        efficiency_score = sum(values) / len(values)

        return ProcessingResult(
            metric_type=AnalyticsMetric.EFFICIENCY,
            value=efficiency_score,
            timestamp=datetime.now(),
            confidence=1.0,
            metadata={'data_points': len(values)}
        )

    async def _calculate_throughput_metrics(self, window_data: List[ProcessingResult]) -> Optional[ProcessingResult]:
        """Calculate throughput metrics"""
        if not window_data:
            return None

        # Count events per time window
        throughput = len(window_data)

        return ProcessingResult(
            metric_type=AnalyticsMetric.THROUGHPUT,
            value=float(throughput),
            timestamp=datetime.now(),
            confidence=1.0,
            metadata={'events_count': throughput}
        )

    async def _calculate_error_rate_metrics(self, window_data: List[ProcessingResult]) -> Optional[ProcessingResult]:
        """Calculate error rate metrics"""
        if not window_data:
            return None

        # Simple error rate calculation
        error_count = sum(1 for r in window_data if r.value > 0.5)  # Assume >0.5 is an error
        error_rate = error_count / len(window_data)

        return ProcessingResult(
            metric_type=AnalyticsMetric.ERROR_RATE,
            value=error_rate,
            timestamp=datetime.now(),
            confidence=1.0,
            metadata={
                'error_count': error_count,
                'total_events': len(window_data)
            }
        )

    async def _calculate_latency_metrics(self, window_data: List[ProcessingResult]) -> Optional[ProcessingResult]:
        """Calculate latency metrics"""
        if not window_data:
            return None

        # Average latency
        values = [r.value for r in window_data]
        avg_latency = sum(values) / len(values)

        return ProcessingResult(
            metric_type=AnalyticsMetric.LATENCY,
            value=avg_latency,
            timestamp=datetime.now(),
            confidence=1.0,
            metadata={'data_points': len(values)}
        )

    async def _manage_time_windows(self):
        """Manage sliding time windows for metrics"""
        while self.is_running:
            try:
                await asyncio.sleep(10)  # Check every 10 seconds

                now = datetime.now()

                # Process each metric's windows
                for metric_type, window_config in self.window_configs.items():
                    await self._process_metric_windows(metric_type, window_config, now)

            except Exception as e:
                logger.error(f"Error managing time windows: {str(e)}")

    async def _process_metric_windows(self, metric_type: AnalyticsMetric, config: StreamWindow, now: datetime):
        """Process windows for a specific metric"""
        # Get historical data for this metric
        historical_data = list(self.historical_data[metric_type])

        if not historical_data:
            return

        # Create sliding windows
        window_start = now - config.size
        window_data = [
            result for result in historical_data
            if window_start <= result.timestamp <= now
        ]

        if window_data:
            # Calculate metric for this window
            processor = self.metric_processors.get(metric_type)
            if processor:
                try:
                    result = await processor(window_data)
                    if result:
                        await self._publish_windowed_result(result)
                except Exception as e:
                    logger.error(f"Error processing window for {metric_type}: {str(e)}")

    async def _publish_windowed_result(self, result: ProcessingResult):
        """Publish windowed processing result"""
        # This would publish to dashboard or other systems
        logger.debug(f"Windowed result: {result.metric_type.value} = {result.value}")

    async def _checkpoint_state(self):
        """Periodically checkpoint processor state"""
        while self.is_running:
            try:
                await asyncio.sleep(self.checkpoint_interval.total_seconds())

                # Save current state
                self.metrics.last_checkpoint = datetime.now()
                logger.debug("Stream processor state checkpointed")

            except Exception as e:
                logger.error(f"Error checkpointing state: {str(e)}")

    async def _update_performance_metrics(self):
        """Update stream processing performance metrics"""
        while self.is_running:
            try:
                await asyncio.sleep(5.0)  # Update every 5 seconds

                # Calculate events per second
                current_time = time.time()
                uptime = current_time - self.start_time

                if uptime > 0:
                    total_events = sum(len(buffer) for buffer in self.event_buffers.values())
                    self.metrics.events_per_second = total_events / uptime

                # Calculate average processing latency
                if self.processing_times:
                    if NUMPY_AVAILABLE:
                        self.metrics.processing_latency_ms = np.mean(list(self.processing_times))
                    else:
                        times = list(self.processing_times)
                        self.metrics.processing_latency_ms = sum(times) / len(times)

            except Exception as e:
                logger.error(f"Error updating performance metrics: {str(e)}")

    async def _adaptive_processing_tuning(self):
        """Adaptive processing parameter tuning"""
        while self.is_running:
            try:
                await asyncio.sleep(60.0)  # Tune every minute

                # Adjust processing based on current load
                queue_size = self.event_queue.qsize()
                max_size = self.event_queue.maxsize

                if queue_size > max_size * 0.8:
                    # High load - switch to batch processing
                    if self.processing_mode != ProcessingMode.BATCH:
                        logger.info("Switching to batch processing mode due to high load")
                        self.processing_mode = ProcessingMode.BATCH
                elif queue_size < max_size * 0.2:
                    # Low load - switch to real-time processing
                    if self.processing_mode != ProcessingMode.REAL_TIME:
                        logger.info("Switching to real-time processing mode")
                        self.processing_mode = ProcessingMode.REAL_TIME

            except Exception as e:
                logger.error(f"Error in adaptive tuning: {str(e)}")

    def _update_processing_metrics(self, processing_time: float):
        """Update processing metrics"""
        # Update counters (simplified)
        pass

    async def get_current_metrics(self) -> Dict[AnalyticsMetric, ProcessingResult]:
        """Get current metric values"""
        return self.current_metrics.copy()

    async def get_historical_data(
        self,
        metric_type: AnalyticsMetric,
        time_range: timedelta = timedelta(hours=1)
    ) -> List[ProcessingResult]:
        """Get historical data for a metric"""
        cutoff_time = datetime.now() - time_range
        historical = self.historical_data.get(metric_type, deque())

        return [
            result for result in historical
            if result.timestamp >= cutoff_time
        ]

    def add_alert_condition(self, condition: AlertCondition):
        """Add new alert condition"""
        self.alert_conditions.append(condition)
        logger.info(f"Added alert condition for {condition.metric_type.value}")

    async def get_performance_metrics(self) -> StreamMetrics:
        """Get stream processing performance metrics"""
        return self.metrics