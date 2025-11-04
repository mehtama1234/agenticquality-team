#!/usr/bin/env python3
"""
Adaptive System Orchestrator
============================
Master orchestrator that coordinates all components of the adaptive system:
- Feedback ingestion and processing
- Pattern recognition and change classification
- Multi-component adaptation
- Staging and safety systems
- Meta-adaptation learning

This is the main entry point for the complete adaptive system that can
self-modify based on operational feedback and evolving requirements.
"""

import json
import asyncio
import yaml
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional, Callable
from dataclasses import dataclass, asdict
from pathlib import Path
import logging
import schedule
import time

# Import all adaptive system components
from .feedback_processor import AdaptiveFeedbackProcessor, FeedbackSource
from .pattern_recognition_engine import PatternRecognitionEngine, ErrorPattern, ChangePattern
from .multi_component_adapter import MultiComponentAdapter, AdaptationResult
from .staging_safety_system import StagingSafetySystem, RolloutConfig, RolloutStrategy
from .meta_adaptation_learning import MetaAdaptationLearningSystem, LearningStrategy

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@dataclass
class SystemConfiguration:
    """Configuration for the adaptive system"""
    feedback_check_interval_hours: int = 6
    automatic_adaptation_enabled: bool = True
    max_adaptations_per_day: int = 5
    emergency_rollback_enabled: bool = True
    meta_learning_enabled: bool = True
    default_rollout_strategy: RolloutStrategy = RolloutStrategy.GRADUAL
    feedback_sources_config: Dict[str, Any] = None
    safety_thresholds: Dict[str, float] = None

    def __post_init__(self):
        if self.feedback_sources_config is None:
            self.feedback_sources_config = {
                'excel_corrections_dir': '/data/feedback/excel',
                'guidelines_dir': '/data/feedback/guidelines',
                'crowd_worker_feedback_dir': '/data/feedback/crowd_workers',
                'check_interval_minutes': 30
            }

        if self.safety_thresholds is None:
            self.safety_thresholds = {
                'max_error_rate': 0.15,
                'min_system_stability': 0.7,
                'rollback_threshold': 0.2,
                'emergency_rollback_threshold': 0.4
            }

class AdaptiveSystemOrchestrator:
    """
    Master orchestrator for the complete adaptive system that can self-modify
    based on operational feedback and continuously evolve its learning mechanisms
    """

    def __init__(self, config: SystemConfiguration = None):
        self.config = config or SystemConfiguration()

        # Initialize all system components
        self.feedback_processor = AdaptiveFeedbackProcessor()
        self.pattern_engine = PatternRecognitionEngine()
        self.component_adapter = MultiComponentAdapter()
        self.safety_system = StagingSafetySystem()
        self.meta_learning_system = MetaAdaptationLearningSystem()

        # System state
        self.system_running = False
        self.last_adaptation_time = None
        self.adaptations_today = 0
        self.emergency_mode = False

        # Performance tracking
        self.system_metrics = {
            'total_adaptations': 0,
            'successful_adaptations': 0,
            'failed_adaptations': 0,
            'rollbacks_triggered': 0,
            'meta_patterns_learned': 0,
            'average_adaptation_effectiveness': 0.0
        }

        logger.info("Adaptive System Orchestrator initialized")

    async def start_system(self):
        """Start the adaptive system with continuous monitoring and adaptation"""

        if self.system_running:
            logger.warning("Adaptive system is already running")
            return

        logger.info("🚀 Starting Adaptive System Orchestrator")
        self.system_running = True

        try:
            # Start background tasks
            tasks = [
                asyncio.create_task(self._continuous_feedback_monitoring()),
                asyncio.create_task(self._periodic_adaptation_cycle()),
                asyncio.create_task(self._system_health_monitoring()),
                asyncio.create_task(self._meta_learning_cycle()),
                asyncio.create_task(self._daily_maintenance())
            ]

            # Wait for all tasks to complete (they run indefinitely)
            await asyncio.gather(*tasks)

        except KeyboardInterrupt:
            logger.info("Received shutdown signal")
        except Exception as e:
            logger.error(f"Adaptive system encountered error: {str(e)}")
        finally:
            await self.stop_system()

    async def stop_system(self):
        """Stop the adaptive system gracefully"""

        logger.info("🛑 Stopping Adaptive System Orchestrator")
        self.system_running = False

        # Generate final system report
        await self._generate_system_report()

        logger.info("Adaptive System Orchestrator stopped")

    async def _continuous_feedback_monitoring(self):
        """Continuously monitor for new feedback sources"""

        logger.info("Starting continuous feedback monitoring")

        while self.system_running:
            try:
                # Discover feedback sources
                feedback_sources = await self._discover_feedback_sources()

                if feedback_sources:
                    logger.info(f"Found {len(feedback_sources)} new feedback sources")

                    # Process feedback immediately if not in emergency mode
                    if not self.emergency_mode:
                        await self._process_feedback_batch(feedback_sources)

                # Wait before next check
                await asyncio.sleep(self.config.feedback_sources_config['check_interval_minutes'] * 60)

            except Exception as e:
                logger.error(f"Error in feedback monitoring: {str(e)}")
                await asyncio.sleep(300)  # Wait 5 minutes on error

    async def _periodic_adaptation_cycle(self):
        """Run periodic adaptation cycles"""

        logger.info("Starting periodic adaptation cycles")

        while self.system_running:
            try:
                # Check if it's time for an adaptation cycle
                if await self._should_run_adaptation_cycle():
                    logger.info("Triggering periodic adaptation cycle")

                    # Get recent feedback sources
                    feedback_sources = await self._get_recent_feedback_sources()

                    if feedback_sources:
                        await self._run_complete_adaptation_cycle(feedback_sources)

                # Wait for next cycle check
                await asyncio.sleep(3600)  # Check every hour

            except Exception as e:
                logger.error(f"Error in adaptation cycle: {str(e)}")
                await asyncio.sleep(3600)

    async def _system_health_monitoring(self):
        """Monitor overall system health and trigger emergency responses"""

        logger.info("Starting system health monitoring")

        while self.system_running:
            try:
                health_status = await self._assess_system_health()

                if health_status['status'] == 'critical':
                    logger.critical("System health critical - entering emergency mode")
                    await self._enter_emergency_mode(health_status['issues'])

                elif health_status['status'] == 'degraded' and not self.emergency_mode:
                    logger.warning("System health degraded - increasing monitoring")
                    await self._handle_degraded_performance(health_status['issues'])

                elif health_status['status'] == 'healthy' and self.emergency_mode:
                    logger.info("System health recovered - exiting emergency mode")
                    await self._exit_emergency_mode()

                # Wait before next health check
                await asyncio.sleep(60)  # Check every minute

            except Exception as e:
                logger.error(f"Error in health monitoring: {str(e)}")
                await asyncio.sleep(300)

    async def _meta_learning_cycle(self):
        """Run meta-learning cycles to improve the system's learning capabilities"""

        logger.info("Starting meta-learning cycles")

        while self.system_running:
            try:
                if self.config.meta_learning_enabled and not self.emergency_mode:
                    # Run meta-learning analysis
                    meta_insights = await self.meta_learning_system.get_meta_learning_insights()

                    # Check if meta-learning should trigger system improvements
                    if await self._should_apply_meta_learning(meta_insights):
                        logger.info("Applying meta-learning improvements")
                        await self._apply_meta_learning_improvements(meta_insights)

                # Wait before next meta-learning cycle (daily)
                await asyncio.sleep(86400)  # 24 hours

            except Exception as e:
                logger.error(f"Error in meta-learning cycle: {str(e)}")
                await asyncio.sleep(3600)

    async def _daily_maintenance(self):
        """Perform daily maintenance tasks"""

        logger.info("Starting daily maintenance cycles")

        while self.system_running:
            try:
                # Reset daily counters
                if datetime.now().hour == 0:  # Midnight
                    self.adaptations_today = 0
                    logger.info("Daily counters reset")

                # Generate daily reports
                if datetime.now().hour == 1:  # 1 AM
                    await self._generate_daily_report()

                # Cleanup old data
                if datetime.now().hour == 2:  # 2 AM
                    await self._cleanup_old_data()

                # Wait one hour
                await asyncio.sleep(3600)

            except Exception as e:
                logger.error(f"Error in daily maintenance: {str(e)}")
                await asyncio.sleep(3600)

    async def _discover_feedback_sources(self) -> List[FeedbackSource]:
        """Discover new feedback sources from configured directories"""

        feedback_sources = []
        config = self.config.feedback_sources_config

        try:
            # Check Excel corrections directory
            excel_dir = Path(config['excel_corrections_dir'])
            if excel_dir.exists():
                for excel_file in excel_dir.glob("*.xlsx"):
                    # Check if file is new (modified in last check interval)
                    if self._is_file_new(excel_file, config['check_interval_minutes']):
                        feedback_sources.append(FeedbackSource(
                            source_type='excel_corrections',
                            file_path=str(excel_file),
                            timestamp=datetime.fromtimestamp(excel_file.stat().st_mtime)
                        ))

            # Check guidelines directory
            guidelines_dir = Path(config['guidelines_dir'])
            if guidelines_dir.exists():
                for guideline_file in guidelines_dir.glob("*.txt"):
                    if self._is_file_new(guideline_file, config['check_interval_minutes']):
                        feedback_sources.append(FeedbackSource(
                            source_type='modified_guidelines',
                            file_path=str(guideline_file),
                            timestamp=datetime.fromtimestamp(guideline_file.stat().st_mtime)
                        ))

            # Check crowd worker feedback directory
            crowd_dir = Path(config['crowd_worker_feedback_dir'])
            if crowd_dir.exists():
                for feedback_file in crowd_dir.glob("*.json"):
                    if self._is_file_new(feedback_file, config['check_interval_minutes']):
                        feedback_sources.append(FeedbackSource(
                            source_type='crowd_worker_feedback',
                            file_path=str(feedback_file),
                            timestamp=datetime.fromtimestamp(feedback_file.stat().st_mtime)
                        ))

        except Exception as e:
            logger.error(f"Error discovering feedback sources: {str(e)}")

        return feedback_sources

    def _is_file_new(self, file_path: Path, check_interval_minutes: int) -> bool:
        """Check if file was modified within the check interval"""

        if not file_path.exists():
            return False

        file_mtime = datetime.fromtimestamp(file_path.stat().st_mtime)
        cutoff_time = datetime.now() - timedelta(minutes=check_interval_minutes)

        return file_mtime > cutoff_time

    async def _process_feedback_batch(self, feedback_sources: List[FeedbackSource]):
        """Process a batch of feedback sources"""

        try:
            logger.info(f"Processing batch of {len(feedback_sources)} feedback sources")

            # Process through feedback processor
            change_patterns = await self.feedback_processor.process_feedback_batch(feedback_sources)

            if change_patterns:
                logger.info(f"Identified {len(change_patterns)} change patterns")

                # Check if we should apply adaptations immediately or wait
                if await self._should_apply_immediate_adaptations(change_patterns):
                    await self._apply_adaptations_safely(change_patterns)
                else:
                    logger.info("Deferring adaptations - storing patterns for next cycle")
                    await self._store_pending_changes(change_patterns)

        except Exception as e:
            logger.error(f"Error processing feedback batch: {str(e)}")

    async def _should_run_adaptation_cycle(self) -> bool:
        """Determine if an adaptation cycle should run"""

        # Don't run if in emergency mode
        if self.emergency_mode:
            return False

        # Check if enough time has passed since last adaptation
        if self.last_adaptation_time:
            time_since_last = datetime.now() - self.last_adaptation_time
            if time_since_last.total_seconds() < self.config.feedback_check_interval_hours * 3600:
                return False

        # Check daily adaptation limit
        if self.adaptations_today >= self.config.max_adaptations_per_day:
            logger.info("Daily adaptation limit reached")
            return False

        # Check if there are pending changes
        pending_changes = await self._get_pending_changes()
        if not pending_changes:
            return False

        return True

    async def _get_recent_feedback_sources(self) -> List[FeedbackSource]:
        """Get feedback sources from recent time period"""

        # For this implementation, we'll discover sources from the last adaptation cycle
        cutoff_time = datetime.now() - timedelta(hours=self.config.feedback_check_interval_hours)

        all_sources = await self._discover_feedback_sources()
        recent_sources = [source for source in all_sources if source.timestamp > cutoff_time]

        return recent_sources

    async def _run_complete_adaptation_cycle(self, feedback_sources: List[FeedbackSource]):
        """Run a complete adaptation cycle with meta-learning"""

        cycle_start = datetime.now()
        logger.info(f"Starting complete adaptation cycle with {len(feedback_sources)} feedback sources")

        try:
            if self.config.meta_learning_enabled:
                # Use meta-learning system for complete cycle
                cycle_result = await self.meta_learning_system.learn_from_adaptation_cycle(
                    feedback_sources, self.config.default_rollout_strategy
                )

                # Update system metrics
                self._update_system_metrics(cycle_result)

                if cycle_result['success']:
                    self.system_metrics['successful_adaptations'] += len(cycle_result.get('adaptations_applied', []))
                    logger.info(f"Adaptation cycle completed successfully")
                else:
                    self.system_metrics['failed_adaptations'] += 1
                    logger.warning(f"Adaptation cycle failed: {cycle_result.get('error', 'Unknown error')}")

            else:
                # Run traditional adaptation cycle
                await self._run_traditional_adaptation_cycle(feedback_sources)

            self.last_adaptation_time = datetime.now()
            self.adaptations_today += 1

        except Exception as e:
            logger.error(f"Adaptation cycle failed: {str(e)}")
            self.system_metrics['failed_adaptations'] += 1

        cycle_duration = (datetime.now() - cycle_start).total_seconds()
        logger.info(f"Adaptation cycle completed in {cycle_duration:.2f} seconds")

    async def _run_traditional_adaptation_cycle(self, feedback_sources: List[FeedbackSource]):
        """Run traditional adaptation cycle without meta-learning"""

        # Process feedback
        change_patterns = await self.feedback_processor.process_feedback_batch(feedback_sources)

        if not change_patterns:
            logger.info("No change patterns identified")
            return

        # Apply adaptations
        await self._apply_adaptations_safely(change_patterns)

    async def _should_apply_immediate_adaptations(self, change_patterns: List[ChangePattern]) -> bool:
        """Determine if adaptations should be applied immediately"""

        # Check for critical patterns
        critical_patterns = [cp for cp in change_patterns
                           if cp.change_type.value in ['quality_threshold', 'escalation_policy']]

        if critical_patterns:
            logger.info(f"Found {len(critical_patterns)} critical patterns - applying immediately")
            return True

        # Check daily limits
        if self.adaptations_today >= self.config.max_adaptations_per_day:
            return False

        # Check system stability
        health_status = await self._assess_system_health()
        if health_status['status'] != 'healthy':
            return False

        return True

    async def _apply_adaptations_safely(self, change_patterns: List[ChangePattern]):
        """Apply adaptations with safety measures"""

        try:
            # Apply changes through multi-component adapter
            adaptation_results = await self.component_adapter.apply_change_patterns(change_patterns)

            # Deploy with safety system
            rollout_config = RolloutConfig(
                strategy=self.config.default_rollout_strategy,
                success_threshold=0.95,
                rollback_threshold=self.config.safety_thresholds['rollback_threshold']
            )

            deployment_result = await self.safety_system.deploy_with_safety(
                adaptation_results, rollout_config
            )

            # Update metrics
            if deployment_result['success']:
                self.system_metrics['successful_adaptations'] += len(adaptation_results)
                logger.info(f"Successfully applied {len(adaptation_results)} adaptations")
            else:
                self.system_metrics['failed_adaptations'] += len(adaptation_results)
                if deployment_result.get('rollback_triggered'):
                    self.system_metrics['rollbacks_triggered'] += 1

        except Exception as e:
            logger.error(f"Error applying adaptations: {str(e)}")
            self.system_metrics['failed_adaptations'] += len(change_patterns)

    async def _assess_system_health(self) -> Dict[str, Any]:
        """Assess overall system health"""

        health_status = {
            'status': 'healthy',
            'issues': [],
            'metrics': {}
        }

        try:
            # Check recent error rates
            recent_error_rate = await self._calculate_recent_error_rate()
            health_status['metrics']['error_rate'] = recent_error_rate

            if recent_error_rate > self.config.safety_thresholds['emergency_rollback_threshold']:
                health_status['status'] = 'critical'
                health_status['issues'].append(f"Error rate {recent_error_rate:.2%} exceeds emergency threshold")
            elif recent_error_rate > self.config.safety_thresholds['max_error_rate']:
                health_status['status'] = 'degraded'
                health_status['issues'].append(f"Error rate {recent_error_rate:.2%} exceeds normal threshold")

            # Check system stability
            system_stability = await self._calculate_system_stability()
            health_status['metrics']['stability'] = system_stability

            if system_stability < self.config.safety_thresholds['min_system_stability']:
                if health_status['status'] == 'healthy':
                    health_status['status'] = 'degraded'
                health_status['issues'].append(f"System stability {system_stability:.2%} below threshold")

            # Check recent rollbacks
            recent_rollbacks = await self._count_recent_rollbacks()
            health_status['metrics']['recent_rollbacks'] = recent_rollbacks

            if recent_rollbacks > 3:  # More than 3 rollbacks in recent period
                health_status['status'] = 'critical'
                health_status['issues'].append(f"Too many recent rollbacks: {recent_rollbacks}")

        except Exception as e:
            logger.error(f"Error assessing system health: {str(e)}")
            health_status['status'] = 'unknown'
            health_status['issues'].append(f"Health assessment error: {str(e)}")

        return health_status

    async def _enter_emergency_mode(self, issues: List[str]):
        """Enter emergency mode and halt adaptations"""

        if self.emergency_mode:
            return

        logger.critical("ENTERING EMERGENCY MODE")
        self.emergency_mode = True

        # Log all issues
        for issue in issues:
            logger.critical(f"Emergency issue: {issue}")

        # Disable automatic adaptations
        logger.warning("Automatic adaptations disabled")

        # Send alerts (in real implementation, this would send actual alerts)
        await self._send_emergency_alerts(issues)

    async def _exit_emergency_mode(self):
        """Exit emergency mode and resume normal operations"""

        logger.info("EXITING EMERGENCY MODE - System health recovered")
        self.emergency_mode = False

        # Send recovery notification
        await self._send_recovery_notification()

    async def _handle_degraded_performance(self, issues: List[str]):
        """Handle degraded system performance"""

        logger.warning("System performance degraded")

        for issue in issues:
            logger.warning(f"Performance issue: {issue}")

        # Implement conservative measures
        # (In real implementation, this could reduce adaptation frequency, etc.)

    async def _should_apply_meta_learning(self, meta_insights: Dict[str, Any]) -> bool:
        """Determine if meta-learning improvements should be applied"""

        # Check if there are enough meta-patterns to make decisions
        if meta_insights['total_meta_patterns'] < 5:
            return False

        # Check recent performance
        recent_performance = meta_insights.get('recent_performance', [])
        if recent_performance:
            effective_count = len([p for p in recent_performance
                                 if p['effectiveness'] in ['effective', 'highly_effective']])
            effectiveness_ratio = effective_count / len(recent_performance)

            # Apply meta-learning if effectiveness is low
            return effectiveness_ratio < 0.7

        return False

    async def _apply_meta_learning_improvements(self, meta_insights: Dict[str, Any]):
        """Apply improvements learned through meta-learning"""

        logger.info("Applying meta-learning improvements")

        # Update learning parameters based on most effective patterns
        for pattern_type, info in meta_insights.get('pattern_effectiveness', {}).items():
            if info['avg_success_rate'] > 0.8:
                logger.info(f"High-performing pattern type: {pattern_type}")
                # In real implementation, this would adjust system parameters

        self.system_metrics['meta_patterns_learned'] = meta_insights['total_meta_patterns']

    def _update_system_metrics(self, cycle_result: Dict[str, Any]):
        """Update system metrics based on cycle result"""

        self.system_metrics['total_adaptations'] += 1

        if cycle_result.get('effectiveness'):
            effectiveness_mapping = {
                'highly_effective': 1.0,
                'effective': 0.8,
                'moderately_effective': 0.6,
                'ineffective': 0.3,
                'harmful': 0.0
            }

            effectiveness_score = effectiveness_mapping.get(cycle_result['effectiveness'], 0.5)

            # Update average effectiveness with exponential moving average
            alpha = 0.1
            current_avg = self.system_metrics['average_adaptation_effectiveness']
            self.system_metrics['average_adaptation_effectiveness'] = (
                alpha * effectiveness_score + (1 - alpha) * current_avg
            )

    # Placeholder methods for database operations and calculations
    async def _store_pending_changes(self, change_patterns: List[ChangePattern]):
        """Store change patterns for later processing"""
        # In real implementation, store in database
        pass

    async def _get_pending_changes(self) -> List[ChangePattern]:
        """Get pending change patterns"""
        # In real implementation, query from database
        return []

    async def _calculate_recent_error_rate(self) -> float:
        """Calculate recent system error rate"""
        # Simulate error rate calculation
        import random
        return random.uniform(0.02, 0.08)

    async def _calculate_system_stability(self) -> float:
        """Calculate system stability metric"""
        # Simulate stability calculation
        import random
        return random.uniform(0.85, 0.98)

    async def _count_recent_rollbacks(self) -> int:
        """Count recent rollbacks"""
        # Simulate rollback count
        import random
        return random.randint(0, 2)

    async def _send_emergency_alerts(self, issues: List[str]):
        """Send emergency alerts"""
        logger.critical(f"EMERGENCY ALERT: {'; '.join(issues)}")

    async def _send_recovery_notification(self):
        """Send system recovery notification"""
        logger.info("RECOVERY NOTIFICATION: System health restored")

    async def _generate_daily_report(self):
        """Generate daily system report"""

        report = {
            'date': datetime.now().strftime('%Y-%m-%d'),
            'total_adaptations_today': self.adaptations_today,
            'system_metrics': self.system_metrics.copy(),
            'emergency_mode_activated': self.emergency_mode,
            'meta_learning_enabled': self.config.meta_learning_enabled
        }

        logger.info(f"Daily Report: {json.dumps(report, indent=2)}")

    async def _generate_system_report(self):
        """Generate comprehensive system report"""

        report = {
            'timestamp': datetime.now().isoformat(),
            'system_metrics': self.system_metrics,
            'configuration': asdict(self.config),
            'emergency_mode': self.emergency_mode,
            'last_adaptation_time': self.last_adaptation_time.isoformat() if self.last_adaptation_time else None
        }

        logger.info(f"System Report: {json.dumps(report, indent=2)}")

    async def _cleanup_old_data(self):
        """Cleanup old data and logs"""
        logger.info("Performing data cleanup")
        # In real implementation, clean up old database records, logs, etc.

    async def get_system_status(self) -> Dict[str, Any]:
        """Get current system status"""

        health_status = await self._assess_system_health()

        return {
            'running': self.system_running,
            'emergency_mode': self.emergency_mode,
            'health_status': health_status,
            'metrics': self.system_metrics,
            'last_adaptation_time': self.last_adaptation_time.isoformat() if self.last_adaptation_time else None,
            'adaptations_today': self.adaptations_today,
            'configuration': asdict(self.config)
        }

    async def trigger_manual_adaptation(self, feedback_sources: List[FeedbackSource] = None) -> Dict[str, Any]:
        """Manually trigger an adaptation cycle"""

        logger.info("Manual adaptation cycle triggered")

        if feedback_sources is None:
            feedback_sources = await self._discover_feedback_sources()

        if not feedback_sources:
            return {'success': False, 'error': 'No feedback sources found'}

        try:
            await self._run_complete_adaptation_cycle(feedback_sources)
            return {'success': True, 'feedback_sources_processed': len(feedback_sources)}

        except Exception as e:
            logger.error(f"Manual adaptation failed: {str(e)}")
            return {'success': False, 'error': str(e)}

# Example usage and testing
async def test_adaptive_system_orchestrator():
    """Test the adaptive system orchestrator"""

    config = SystemConfiguration(
        feedback_check_interval_hours=1,  # Short interval for testing
        max_adaptations_per_day=10,
        meta_learning_enabled=True
    )

    orchestrator = AdaptiveSystemOrchestrator(config)

    # Get system status
    status = await orchestrator.get_system_status()
    print(f"System Status: {json.dumps(status, indent=2, default=str)}")

    # Test manual adaptation trigger
    result = await orchestrator.trigger_manual_adaptation()
    print(f"Manual adaptation result: {result}")

    # Get updated status
    status = await orchestrator.get_system_status()
    print(f"Updated Status: {json.dumps(status, indent=2, default=str)}")

async def run_adaptive_system():
    """Run the adaptive system for production"""

    config = SystemConfiguration(
        feedback_check_interval_hours=6,
        automatic_adaptation_enabled=True,
        max_adaptations_per_day=5,
        meta_learning_enabled=True,
        default_rollout_strategy=RolloutStrategy.GRADUAL
    )

    orchestrator = AdaptiveSystemOrchestrator(config)

    try:
        await orchestrator.start_system()
    except KeyboardInterrupt:
        logger.info("Shutdown requested")
    finally:
        await orchestrator.stop_system()

if __name__ == "__main__":
    import sys

    if len(sys.argv) > 1 and sys.argv[1] == 'test':
        asyncio.run(test_adaptive_system_orchestrator())
    else:
        asyncio.run(run_adaptive_system())