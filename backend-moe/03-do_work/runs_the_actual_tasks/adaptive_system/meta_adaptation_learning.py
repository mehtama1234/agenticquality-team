#!/usr/bin/env python3
"""
Meta-Adaptation Learning System
==============================
A sophisticated meta-learning system that learns how to learn better as understanding
of the domain evolves. This system adapts its own learning mechanisms, feedback processing
strategies, and adaptation patterns based on historical performance and emerging patterns.

This represents the highest level of the adaptive system hierarchy.
"""

import json
import asyncio
import numpy as np
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional, Tuple, Set, Callable
from dataclasses import dataclass, asdict
from pathlib import Path
import sqlite3
import logging
from enum import Enum
from collections import defaultdict, deque
import statistics
import pickle

# Import our adaptive system components
from feedback_processor import AdaptiveFeedbackProcessor, FeedbackSource
from pattern_recognition_engine import PatternRecognitionEngine, ErrorPattern, ChangePattern
from multi_component_adapter import MultiComponentAdapter, AdaptationResult
from staging_safety_system import StagingSafetySystem, RolloutConfig, RolloutStrategy

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class LearningStrategy(Enum):
    """Meta-learning strategies"""
    CONSERVATIVE = "conservative"  # Slow, safe learning
    AGGRESSIVE = "aggressive"     # Fast adaptation, higher risk
    BALANCED = "balanced"         # Moderate learning rate
    ADAPTIVE = "adaptive"         # Strategy changes based on context

class AdaptationEffectiveness(Enum):
    """Effectiveness levels of adaptations"""
    HIGHLY_EFFECTIVE = "highly_effective"    # > 90% success, clear improvement
    EFFECTIVE = "effective"                  # 70-90% success, measurable improvement
    MODERATELY_EFFECTIVE = "moderately_effective"  # 50-70% success, some improvement
    INEFFECTIVE = "ineffective"              # < 50% success, no clear improvement
    HARMFUL = "harmful"                      # Made things worse

@dataclass
class MetaLearningPattern:
    """A meta-pattern about how to adapt the system"""
    pattern_id: str
    pattern_type: str  # e.g., "feedback_processing", "pattern_recognition", "adaptation_strategy"
    description: str
    conditions: Dict[str, Any]  # When this pattern applies
    adaptations: Dict[str, Any]  # What to change in the learning process
    effectiveness: AdaptationEffectiveness
    confidence: float
    usage_count: int
    success_rate: float
    last_used: datetime
    created_at: datetime

@dataclass
class LearningContext:
    """Context information for meta-learning decisions"""
    domain: str
    error_rate: float
    adaptation_frequency: float
    system_stability: float
    feedback_quality: float
    recent_performance: List[float]
    historical_patterns: List[str]

@dataclass
class AdaptationOutcome:
    """Outcome of an adaptation with detailed metrics"""
    adaptation_id: str
    change_patterns: List[str]
    components_affected: List[str]
    deployment_strategy: str
    success: bool
    performance_before: Dict[str, float]
    performance_after: Dict[str, float]
    improvement_metrics: Dict[str, float]
    rollback_occurred: bool
    time_to_stable: Optional[float]
    cost_impact: Optional[float]
    user_satisfaction_impact: Optional[float]
    created_at: datetime

class MetaAdaptationLearningSystem:
    """
    Meta-adaptation learning system that continuously improves its own
    learning and adaptation mechanisms based on historical performance
    """

    def __init__(self, db_path: str = "adaptive_system.db"):
        self.db_path = db_path
        self._init_database()

        # Core learning components
        self.feedback_processor = AdaptiveFeedbackProcessor()
        self.pattern_engine = PatternRecognitionEngine()
        self.component_adapter = MultiComponentAdapter()
        self.safety_system = StagingSafetySystem()

        # Meta-learning state
        self.current_strategy = LearningStrategy.BALANCED
        self.meta_patterns = {}
        self.learning_history = deque(maxlen=1000)
        self.context_cache = {}

        # Learning parameters that can be adapted
        self.learning_parameters = {
            'pattern_confidence_threshold': 0.7,
            'feedback_batch_size': 50,
            'adaptation_frequency_hours': 24,
            'safety_monitoring_interval_seconds': 30,
            'rollback_sensitivity': 0.15,
            'canary_percentage': 5,
            'gradual_rollout_phases': [10, 25, 50, 100]
        }

        # Performance tracking
        self.performance_history = deque(maxlen=100)
        self.adaptation_effectiveness_tracker = {}

        # Load existing meta-patterns
        self._load_meta_patterns()

    def _init_database(self):
        """Initialize database for meta-learning"""
        with sqlite3.connect(self.db_path) as conn:
            # Meta-learning patterns
            conn.execute("""
                CREATE TABLE IF NOT EXISTS meta_learning_patterns (
                    pattern_id TEXT PRIMARY KEY,
                    pattern_type TEXT NOT NULL,
                    description TEXT NOT NULL,
                    conditions TEXT NOT NULL,  -- JSON
                    adaptations TEXT NOT NULL,  -- JSON
                    effectiveness TEXT NOT NULL,
                    confidence REAL NOT NULL,
                    usage_count INTEGER NOT NULL DEFAULT 0,
                    success_rate REAL NOT NULL DEFAULT 0.0,
                    last_used TEXT,
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
            """)

            # Adaptation outcomes
            conn.execute("""
                CREATE TABLE IF NOT EXISTS adaptation_outcomes (
                    adaptation_id TEXT PRIMARY KEY,
                    change_patterns TEXT NOT NULL,  -- JSON array
                    components_affected TEXT NOT NULL,  -- JSON array
                    deployment_strategy TEXT NOT NULL,
                    success BOOLEAN NOT NULL,
                    performance_before TEXT NOT NULL,  -- JSON
                    performance_after TEXT NOT NULL,  -- JSON
                    improvement_metrics TEXT NOT NULL,  -- JSON
                    rollback_occurred BOOLEAN NOT NULL,
                    time_to_stable REAL,
                    cost_impact REAL,
                    user_satisfaction_impact REAL,
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
            """)

            # Learning context history
            conn.execute("""
                CREATE TABLE IF NOT EXISTS learning_context_history (
                    context_id TEXT PRIMARY KEY,
                    domain TEXT NOT NULL,
                    error_rate REAL NOT NULL,
                    adaptation_frequency REAL NOT NULL,
                    system_stability REAL NOT NULL,
                    feedback_quality REAL NOT NULL,
                    recent_performance TEXT NOT NULL,  -- JSON array
                    historical_patterns TEXT NOT NULL,  -- JSON array
                    learning_strategy TEXT NOT NULL,
                    adaptations_made TEXT NOT NULL,  -- JSON array
                    effectiveness_achieved TEXT NOT NULL,
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
            """)

            # Meta-learning evolution
            conn.execute("""
                CREATE TABLE IF NOT EXISTS meta_learning_evolution (
                    evolution_id TEXT PRIMARY KEY,
                    evolution_type TEXT NOT NULL,  -- parameter_adjustment, strategy_change, pattern_discovery
                    old_value TEXT NOT NULL,  -- JSON
                    new_value TEXT NOT NULL,  -- JSON
                    trigger_condition TEXT NOT NULL,
                    expected_improvement TEXT NOT NULL,
                    actual_outcome TEXT,  -- JSON (filled in later)
                    success BOOLEAN,
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    evaluated_at TEXT
                )
            """)

            conn.commit()

    async def learn_from_adaptation_cycle(self,
                                        feedback_sources: List[FeedbackSource],
                                        deployment_strategy: Optional[RolloutStrategy] = None) -> Dict[str, Any]:
        """
        Execute a complete adaptation cycle and learn from the outcomes
        """
        cycle_id = f"meta_cycle_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        logger.info(f"Starting meta-adaptation cycle {cycle_id}")

        cycle_result = {
            'cycle_id': cycle_id,
            'start_time': datetime.now(),
            'feedback_sources_count': len(feedback_sources),
            'learning_context': None,
            'adaptations_applied': [],
            'meta_learning_outcomes': [],
            'effectiveness': None,
            'meta_adaptations': [],
            'success': False
        }

        try:
            # Step 1: Assess current learning context
            context = await self._assess_learning_context(feedback_sources)
            cycle_result['learning_context'] = asdict(context)

            # Step 2: Select optimal learning strategy based on context
            strategy = await self._select_learning_strategy(context)
            if strategy != self.current_strategy:
                logger.info(f"Switching learning strategy from {self.current_strategy.value} to {strategy.value}")
                self.current_strategy = strategy

            # Step 3: Adapt learning parameters based on meta-patterns
            parameter_adaptations = await self._adapt_learning_parameters(context)
            cycle_result['meta_adaptations'] = parameter_adaptations

            # Step 4: Process feedback with adapted parameters
            change_patterns = await self._process_feedback_with_meta_learning(
                feedback_sources, context, strategy
            )

            # Step 5: Apply adaptations with meta-learned deployment strategy
            if change_patterns:
                deployment_strategy = deployment_strategy or await self._select_deployment_strategy(context)
                adaptation_outcomes = await self._execute_adaptations_with_meta_learning(
                    change_patterns, deployment_strategy, context
                )
                cycle_result['adaptations_applied'] = adaptation_outcomes

                # Step 6: Evaluate adaptation effectiveness
                effectiveness = await self._evaluate_adaptation_effectiveness(adaptation_outcomes, context)
                cycle_result['effectiveness'] = effectiveness.value

                # Step 7: Update meta-learning patterns based on outcomes
                meta_learning_outcomes = await self._update_meta_learning_patterns(
                    context, strategy, adaptation_outcomes, effectiveness
                )
                cycle_result['meta_learning_outcomes'] = meta_learning_outcomes

                cycle_result['success'] = effectiveness in [
                    AdaptationEffectiveness.EFFECTIVE,
                    AdaptationEffectiveness.HIGHLY_EFFECTIVE
                ]
            else:
                logger.info("No change patterns identified, cycle completed without adaptations")
                cycle_result['success'] = True

        except Exception as e:
            logger.error(f"Meta-adaptation cycle {cycle_id} failed: {str(e)}")
            cycle_result['error'] = str(e)

        cycle_result['end_time'] = datetime.now()
        cycle_result['duration_seconds'] = (cycle_result['end_time'] - cycle_result['start_time']).total_seconds()

        # Store cycle results for future meta-learning
        await self._store_learning_cycle_results(cycle_result)

        logger.info(f"Meta-adaptation cycle {cycle_id} completed. Success: {cycle_result['success']}")
        return cycle_result

    async def _assess_learning_context(self, feedback_sources: List[FeedbackSource]) -> LearningContext:
        """Assess the current learning context for meta-learning decisions"""

        # Analyze feedback sources
        domains = set()
        error_indicators = []
        feedback_quality_scores = []

        for source in feedback_sources:
            if hasattr(source, 'domain') and source.domain:
                domains.add(source.domain)

            # Estimate error rate from feedback source
            if hasattr(source, 'error_count') and hasattr(source, 'total_count'):
                error_rate = source.error_count / max(source.total_count, 1)
                error_indicators.append(error_rate)

            # Estimate feedback quality
            if hasattr(source, 'quality_score'):
                feedback_quality_scores.append(source.quality_score)
            else:
                # Estimate based on source type and recency
                quality_score = 0.8  # Default
                if source.source_type == 'excel_corrections':
                    quality_score = 0.9
                elif source.source_type == 'modified_guidelines':
                    quality_score = 0.95
                elif source.source_type == 'crowd_worker_feedback':
                    quality_score = 0.7
                feedback_quality_scores.append(quality_score)

        # Get recent system performance
        recent_performance = await self._get_recent_performance_metrics()

        # Calculate aggregated metrics
        primary_domain = list(domains)[0] if domains else 'general'
        avg_error_rate = statistics.mean(error_indicators) if error_indicators else 0.05
        avg_feedback_quality = statistics.mean(feedback_quality_scores) if feedback_quality_scores else 0.8

        # Get historical patterns
        historical_patterns = await self._get_recent_pattern_types()

        # Calculate adaptation frequency (adaptations per day)
        adaptation_frequency = await self._calculate_recent_adaptation_frequency()

        # Calculate system stability
        system_stability = await self._calculate_system_stability()

        return LearningContext(
            domain=primary_domain,
            error_rate=avg_error_rate,
            adaptation_frequency=adaptation_frequency,
            system_stability=system_stability,
            feedback_quality=avg_feedback_quality,
            recent_performance=recent_performance,
            historical_patterns=historical_patterns
        )

    async def _select_learning_strategy(self, context: LearningContext) -> LearningStrategy:
        """Select optimal learning strategy based on context"""

        # Check if we have a meta-pattern for this context
        strategy_pattern = await self._find_applicable_meta_pattern(
            "learning_strategy", context
        )

        if strategy_pattern and strategy_pattern.confidence > 0.8:
            suggested_strategy = strategy_pattern.adaptations.get('strategy')
            if suggested_strategy:
                logger.info(f"Using meta-learned strategy: {suggested_strategy}")
                return LearningStrategy(suggested_strategy)

        # Fallback to heuristic-based strategy selection
        if context.system_stability < 0.7:
            return LearningStrategy.CONSERVATIVE
        elif context.error_rate > 0.15:
            return LearningStrategy.AGGRESSIVE
        elif context.feedback_quality > 0.9 and context.system_stability > 0.9:
            return LearningStrategy.ADAPTIVE
        else:
            return LearningStrategy.BALANCED

    async def _adapt_learning_parameters(self, context: LearningContext) -> List[Dict[str, Any]]:
        """Adapt learning parameters based on meta-patterns and context"""

        parameter_adaptations = []

        # Check for parameter adaptation patterns
        param_patterns = await self._find_applicable_meta_patterns(
            "parameter_adaptation", context
        )

        for pattern in param_patterns:
            if pattern.confidence > 0.7:
                for param_name, new_value in pattern.adaptations.items():
                    if param_name in self.learning_parameters:
                        old_value = self.learning_parameters[param_name]
                        self.learning_parameters[param_name] = new_value

                        parameter_adaptations.append({
                            'parameter': param_name,
                            'old_value': old_value,
                            'new_value': new_value,
                            'pattern_id': pattern.pattern_id,
                            'confidence': pattern.confidence
                        })

        # Context-based parameter adjustments
        if context.error_rate > 0.1:
            # Increase monitoring frequency
            if self.learning_parameters['safety_monitoring_interval_seconds'] > 15:
                old_value = self.learning_parameters['safety_monitoring_interval_seconds']
                self.learning_parameters['safety_monitoring_interval_seconds'] = 15
                parameter_adaptations.append({
                    'parameter': 'safety_monitoring_interval_seconds',
                    'old_value': old_value,
                    'new_value': 15,
                    'reason': 'High error rate detected'
                })

        if context.system_stability < 0.8:
            # Make rollbacks more sensitive
            if self.learning_parameters['rollback_sensitivity'] < 0.2:
                old_value = self.learning_parameters['rollback_sensitivity']
                self.learning_parameters['rollback_sensitivity'] = 0.2
                parameter_adaptations.append({
                    'parameter': 'rollback_sensitivity',
                    'old_value': old_value,
                    'new_value': 0.2,
                    'reason': 'Low system stability'
                })

        if context.feedback_quality > 0.9:
            # Lower pattern confidence threshold for high-quality feedback
            if self.learning_parameters['pattern_confidence_threshold'] > 0.6:
                old_value = self.learning_parameters['pattern_confidence_threshold']
                self.learning_parameters['pattern_confidence_threshold'] = 0.6
                parameter_adaptations.append({
                    'parameter': 'pattern_confidence_threshold',
                    'old_value': old_value,
                    'new_value': 0.6,
                    'reason': 'High feedback quality'
                })

        return parameter_adaptations

    async def _process_feedback_with_meta_learning(self,
                                                 feedback_sources: List[FeedbackSource],
                                                 context: LearningContext,
                                                 strategy: LearningStrategy) -> List[ChangePattern]:
        """Process feedback using meta-learned approaches"""

        # Adapt feedback processing based on strategy
        if strategy == LearningStrategy.AGGRESSIVE:
            # Process larger batches, lower thresholds
            batch_size = min(self.learning_parameters['feedback_batch_size'] * 2, 200)
            confidence_threshold = self.learning_parameters['pattern_confidence_threshold'] * 0.8
        elif strategy == LearningStrategy.CONSERVATIVE:
            # Process smaller batches, higher thresholds
            batch_size = max(self.learning_parameters['feedback_batch_size'] // 2, 20)
            confidence_threshold = self.learning_parameters['pattern_confidence_threshold'] * 1.2
        else:
            # Use current parameters
            batch_size = self.learning_parameters['feedback_batch_size']
            confidence_threshold = self.learning_parameters['pattern_confidence_threshold']

        # Process feedback with adapted parameters
        logger.info(f"Processing feedback with batch_size={batch_size}, confidence_threshold={confidence_threshold}")

        # Get feedback items
        feedback_items = []
        for source in feedback_sources:
            items = await self.feedback_processor.parse_feedback_source(source)
            feedback_items.extend(items[:batch_size])  # Respect batch size

        # Identify patterns with adapted confidence threshold
        self.pattern_engine.min_pattern_confidence = confidence_threshold
        error_patterns = await self.pattern_engine.analyze_feedback_patterns(feedback_items)

        # Generate change patterns
        change_patterns = await self.pattern_engine.generate_change_patterns(error_patterns)

        return change_patterns

    async def _select_deployment_strategy(self, context: LearningContext) -> RolloutStrategy:
        """Select deployment strategy based on meta-learning and context"""

        # Check for deployment strategy patterns
        strategy_pattern = await self._find_applicable_meta_pattern(
            "deployment_strategy", context
        )

        if strategy_pattern and strategy_pattern.confidence > 0.75:
            suggested_strategy = strategy_pattern.adaptations.get('deployment_strategy')
            if suggested_strategy:
                return RolloutStrategy(suggested_strategy)

        # Context-based strategy selection
        if context.system_stability < 0.7 or context.error_rate > 0.1:
            return RolloutStrategy.CANARY
        elif context.system_stability > 0.9 and context.error_rate < 0.05:
            return RolloutStrategy.GRADUAL
        else:
            return RolloutStrategy.GRADUAL

    async def _execute_adaptations_with_meta_learning(self,
                                                    change_patterns: List[ChangePattern],
                                                    deployment_strategy: RolloutStrategy,
                                                    context: LearningContext) -> List[AdaptationOutcome]:
        """Execute adaptations using meta-learned approaches"""

        # Create rollout config based on meta-learning
        rollout_config = RolloutConfig(
            strategy=deployment_strategy,
            percentage_per_phase=self.learning_parameters['gradual_rollout_phases'],
            canary_percentage=self.learning_parameters['canary_percentage'],
            success_threshold=0.95,
            rollback_threshold=1.0 - self.learning_parameters['rollback_sensitivity']
        )

        # Apply changes through multi-component adapter
        adaptation_results = await self.component_adapter.apply_change_patterns(change_patterns)

        # Deploy with safety system
        deployment_result = await self.safety_system.deploy_with_safety(
            adaptation_results, rollout_config
        )

        # Convert to adaptation outcomes
        outcomes = []
        for change_id, result in adaptation_results.items():
            # Measure performance before/after (simulated)
            performance_before = await self._measure_component_performance(result.component_type, 'before')
            performance_after = await self._measure_component_performance(result.component_type, 'after')

            improvement_metrics = {}
            for metric, after_value in performance_after.items():
                before_value = performance_before.get(metric, 0)
                if before_value > 0:
                    improvement = (after_value - before_value) / before_value
                    improvement_metrics[metric] = improvement

            outcome = AdaptationOutcome(
                adaptation_id=f"adapt_{change_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                change_patterns=[cp.change_id for cp in change_patterns if cp.change_id == change_id],
                components_affected=[result.component_type.value],
                deployment_strategy=deployment_strategy.value,
                success=result.success,
                performance_before=performance_before,
                performance_after=performance_after,
                improvement_metrics=improvement_metrics,
                rollback_occurred=deployment_result.get('rollback_triggered', False),
                time_to_stable=deployment_result.get('duration_seconds'),
                cost_impact=self._estimate_cost_impact(improvement_metrics),
                user_satisfaction_impact=self._estimate_satisfaction_impact(improvement_metrics),
                created_at=datetime.now()
            )
            outcomes.append(outcome)

        return outcomes

    async def _evaluate_adaptation_effectiveness(self,
                                               outcomes: List[AdaptationOutcome],
                                               context: LearningContext) -> AdaptationEffectiveness:
        """Evaluate overall effectiveness of adaptations"""

        if not outcomes:
            return AdaptationEffectiveness.INEFFECTIVE

        # Calculate success rate
        successful_adaptations = sum(1 for outcome in outcomes if outcome.success)
        success_rate = successful_adaptations / len(outcomes)

        # Calculate average improvement
        all_improvements = []
        for outcome in outcomes:
            if outcome.improvement_metrics:
                improvements = [v for v in outcome.improvement_metrics.values() if v is not None]
                all_improvements.extend(improvements)

        avg_improvement = statistics.mean(all_improvements) if all_improvements else 0

        # Check for rollbacks
        rollback_occurred = any(outcome.rollback_occurred for outcome in outcomes)

        # Determine effectiveness
        if rollback_occurred or avg_improvement < -0.05:
            return AdaptationEffectiveness.HARMFUL
        elif success_rate >= 0.9 and avg_improvement >= 0.15:
            return AdaptationEffectiveness.HIGHLY_EFFECTIVE
        elif success_rate >= 0.7 and avg_improvement >= 0.05:
            return AdaptationEffectiveness.EFFECTIVE
        elif success_rate >= 0.5:
            return AdaptationEffectiveness.MODERATELY_EFFECTIVE
        else:
            return AdaptationEffectiveness.INEFFECTIVE

    async def _update_meta_learning_patterns(self,
                                           context: LearningContext,
                                           strategy: LearningStrategy,
                                           outcomes: List[AdaptationOutcome],
                                           effectiveness: AdaptationEffectiveness) -> List[Dict[str, Any]]:
        """Update meta-learning patterns based on outcomes"""

        meta_learning_outcomes = []

        # Update strategy effectiveness
        strategy_outcome = await self._update_strategy_pattern(
            context, strategy, effectiveness
        )
        if strategy_outcome:
            meta_learning_outcomes.append(strategy_outcome)

        # Update parameter effectiveness
        parameter_outcomes = await self._update_parameter_patterns(
            context, outcomes, effectiveness
        )
        meta_learning_outcomes.extend(parameter_outcomes)

        # Update deployment strategy effectiveness
        deployment_outcomes = await self._update_deployment_patterns(
            context, outcomes, effectiveness
        )
        meta_learning_outcomes.extend(deployment_outcomes)

        # Discover new patterns if highly effective
        if effectiveness == AdaptationEffectiveness.HIGHLY_EFFECTIVE:
            new_patterns = await self._discover_new_meta_patterns(
                context, strategy, outcomes
            )
            meta_learning_outcomes.extend(new_patterns)

        # Store outcomes in database
        for outcome in outcomes:
            await self._store_adaptation_outcome(outcome)

        return meta_learning_outcomes

    async def _update_strategy_pattern(self,
                                     context: LearningContext,
                                     strategy: LearningStrategy,
                                     effectiveness: AdaptationEffectiveness) -> Optional[Dict[str, Any]]:
        """Update learning strategy patterns"""

        pattern_id = f"strategy_{strategy.value}_{context.domain}"

        # Find existing pattern or create new one
        existing_pattern = self.meta_patterns.get(pattern_id)

        if existing_pattern:
            # Update existing pattern
            existing_pattern.usage_count += 1
            success = effectiveness in [AdaptationEffectiveness.EFFECTIVE, AdaptationEffectiveness.HIGHLY_EFFECTIVE]

            # Update success rate with exponential moving average
            alpha = 0.1
            existing_pattern.success_rate = (alpha * (1.0 if success else 0.0) +
                                           (1 - alpha) * existing_pattern.success_rate)

            existing_pattern.last_used = datetime.now()
            existing_pattern.effectiveness = effectiveness

            await self._store_meta_pattern(existing_pattern)

            return {
                'action': 'updated_strategy_pattern',
                'pattern_id': pattern_id,
                'new_success_rate': existing_pattern.success_rate,
                'usage_count': existing_pattern.usage_count
            }

        elif effectiveness in [AdaptationEffectiveness.EFFECTIVE, AdaptationEffectiveness.HIGHLY_EFFECTIVE]:
            # Create new pattern for effective strategy
            new_pattern = MetaLearningPattern(
                pattern_id=pattern_id,
                pattern_type="learning_strategy",
                description=f"Strategy {strategy.value} effective for {context.domain} domain",
                conditions={
                    'domain': context.domain,
                    'error_rate_range': [max(0, context.error_rate - 0.02), context.error_rate + 0.02],
                    'stability_range': [max(0, context.system_stability - 0.1), min(1, context.system_stability + 0.1)]
                },
                adaptations={'strategy': strategy.value},
                effectiveness=effectiveness,
                confidence=0.7,
                usage_count=1,
                success_rate=1.0,
                last_used=datetime.now(),
                created_at=datetime.now()
            )

            self.meta_patterns[pattern_id] = new_pattern
            await self._store_meta_pattern(new_pattern)

            return {
                'action': 'created_strategy_pattern',
                'pattern_id': pattern_id,
                'strategy': strategy.value,
                'effectiveness': effectiveness.value
            }

        return None

    async def _update_parameter_patterns(self,
                                       context: LearningContext,
                                       outcomes: List[AdaptationOutcome],
                                       effectiveness: AdaptationEffectiveness) -> List[Dict[str, Any]]:
        """Update parameter adaptation patterns"""

        parameter_outcomes = []

        # Track which parameters were used and their effectiveness
        current_params = self.learning_parameters.copy()

        for param_name, param_value in current_params.items():
            pattern_id = f"param_{param_name}_{context.domain}"

            # Create or update parameter pattern
            if effectiveness in [AdaptationEffectiveness.EFFECTIVE, AdaptationEffectiveness.HIGHLY_EFFECTIVE]:
                existing_pattern = self.meta_patterns.get(pattern_id)

                if existing_pattern:
                    # Update existing pattern
                    existing_pattern.usage_count += 1
                    existing_pattern.success_rate = (0.1 * 1.0 + 0.9 * existing_pattern.success_rate)
                    existing_pattern.adaptations[param_name] = param_value
                    existing_pattern.last_used = datetime.now()
                    existing_pattern.effectiveness = effectiveness

                    await self._store_meta_pattern(existing_pattern)

                    parameter_outcomes.append({
                        'action': 'updated_parameter_pattern',
                        'pattern_id': pattern_id,
                        'parameter': param_name,
                        'value': param_value
                    })

                else:
                    # Create new effective parameter pattern
                    new_pattern = MetaLearningPattern(
                        pattern_id=pattern_id,
                        pattern_type="parameter_adaptation",
                        description=f"Effective {param_name} setting for {context.domain}",
                        conditions={
                            'domain': context.domain,
                            'error_rate_range': [max(0, context.error_rate - 0.05), context.error_rate + 0.05]
                        },
                        adaptations={param_name: param_value},
                        effectiveness=effectiveness,
                        confidence=0.6,
                        usage_count=1,
                        success_rate=1.0,
                        last_used=datetime.now(),
                        created_at=datetime.now()
                    )

                    self.meta_patterns[pattern_id] = new_pattern
                    await self._store_meta_pattern(new_pattern)

                    parameter_outcomes.append({
                        'action': 'created_parameter_pattern',
                        'pattern_id': pattern_id,
                        'parameter': param_name,
                        'value': param_value
                    })

        return parameter_outcomes

    async def _update_deployment_patterns(self,
                                        context: LearningContext,
                                        outcomes: List[AdaptationOutcome],
                                        effectiveness: AdaptationEffectiveness) -> List[Dict[str, Any]]:
        """Update deployment strategy patterns"""

        deployment_outcomes = []

        # Get deployment strategies used
        strategies_used = set(outcome.deployment_strategy for outcome in outcomes)

        for strategy in strategies_used:
            pattern_id = f"deploy_{strategy}_{context.domain}"

            if effectiveness in [AdaptationEffectiveness.EFFECTIVE, AdaptationEffectiveness.HIGHLY_EFFECTIVE]:
                existing_pattern = self.meta_patterns.get(pattern_id)

                if existing_pattern:
                    existing_pattern.usage_count += 1
                    existing_pattern.success_rate = (0.1 * 1.0 + 0.9 * existing_pattern.success_rate)
                    existing_pattern.last_used = datetime.now()
                    existing_pattern.effectiveness = effectiveness

                    await self._store_meta_pattern(existing_pattern)

                    deployment_outcomes.append({
                        'action': 'updated_deployment_pattern',
                        'pattern_id': pattern_id,
                        'strategy': strategy
                    })

                else:
                    new_pattern = MetaLearningPattern(
                        pattern_id=pattern_id,
                        pattern_type="deployment_strategy",
                        description=f"Effective deployment strategy {strategy} for {context.domain}",
                        conditions={
                            'domain': context.domain,
                            'stability_range': [max(0, context.system_stability - 0.1), min(1, context.system_stability + 0.1)]
                        },
                        adaptations={'deployment_strategy': strategy},
                        effectiveness=effectiveness,
                        confidence=0.7,
                        usage_count=1,
                        success_rate=1.0,
                        last_used=datetime.now(),
                        created_at=datetime.now()
                    )

                    self.meta_patterns[pattern_id] = new_pattern
                    await self._store_meta_pattern(new_pattern)

                    deployment_outcomes.append({
                        'action': 'created_deployment_pattern',
                        'pattern_id': pattern_id,
                        'strategy': strategy
                    })

        return deployment_outcomes

    async def _discover_new_meta_patterns(self,
                                        context: LearningContext,
                                        strategy: LearningStrategy,
                                        outcomes: List[AdaptationOutcome]) -> List[Dict[str, Any]]:
        """Discover new meta-patterns from highly effective adaptations"""

        discoveries = []

        # Look for unique combinations that were highly effective
        combination_key = f"{context.domain}_{strategy.value}_{context.error_rate:.2f}"

        # Check if this specific combination hasn't been seen before
        existing_combinations = [p.pattern_id for p in self.meta_patterns.values()
                               if combination_key in p.pattern_id]

        if not existing_combinations:
            # Discover new combination pattern
            pattern_id = f"combo_{combination_key}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"

            new_pattern = MetaLearningPattern(
                pattern_id=pattern_id,
                pattern_type="combination_pattern",
                description=f"Highly effective combination: {strategy.value} for {context.domain} with error rate {context.error_rate:.2f}",
                conditions={
                    'domain': context.domain,
                    'error_rate_range': [context.error_rate - 0.01, context.error_rate + 0.01],
                    'stability_range': [context.system_stability - 0.05, context.system_stability + 0.05]
                },
                adaptations={
                    'strategy': strategy.value,
                    'parameters': self.learning_parameters.copy()
                },
                effectiveness=AdaptationEffectiveness.HIGHLY_EFFECTIVE,
                confidence=0.8,
                usage_count=1,
                success_rate=1.0,
                last_used=datetime.now(),
                created_at=datetime.now()
            )

            self.meta_patterns[pattern_id] = new_pattern
            await self._store_meta_pattern(new_pattern)

            discoveries.append({
                'action': 'discovered_combination_pattern',
                'pattern_id': pattern_id,
                'description': new_pattern.description
            })

        return discoveries

    # Helper methods for context assessment
    async def _get_recent_performance_metrics(self) -> List[float]:
        """Get recent system performance metrics"""
        # Simulate recent performance data
        # In real implementation, this would query actual metrics
        return [0.95, 0.92, 0.96, 0.94, 0.93]

    async def _get_recent_pattern_types(self) -> List[str]:
        """Get recent pattern types identified"""
        # Query recent patterns from database
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.execute("""
                SELECT DISTINCT pattern_type FROM error_patterns
                WHERE created_at >= datetime('now', '-7 days')
                LIMIT 10
            """)
            return [row[0] for row in cursor.fetchall()]

    async def _calculate_recent_adaptation_frequency(self) -> float:
        """Calculate recent adaptation frequency (per day)"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.execute("""
                SELECT COUNT(*) FROM adaptations
                WHERE created_at >= datetime('now', '-7 days')
            """)
            count = cursor.fetchone()[0]
            return count / 7.0  # per day

    async def _calculate_system_stability(self) -> float:
        """Calculate system stability metric"""
        # Check recent rollbacks and failures
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.execute("""
                SELECT COUNT(*) FROM adaptations
                WHERE created_at >= datetime('now', '-24 hours')
                AND (status = 'failed' OR status = 'rolled_back')
            """)
            failed_count = cursor.fetchone()[0]

            cursor = conn.execute("""
                SELECT COUNT(*) FROM adaptations
                WHERE created_at >= datetime('now', '-24 hours')
            """)
            total_count = cursor.fetchone()[0]

            if total_count == 0:
                return 1.0

            success_rate = 1.0 - (failed_count / total_count)
            return success_rate

    async def _find_applicable_meta_pattern(self, pattern_type: str, context: LearningContext) -> Optional[MetaLearningPattern]:
        """Find the most applicable meta-pattern for given context"""
        applicable_patterns = await self._find_applicable_meta_patterns(pattern_type, context)
        if applicable_patterns:
            # Return pattern with highest confidence * success_rate
            return max(applicable_patterns, key=lambda p: p.confidence * p.success_rate)
        return None

    async def _find_applicable_meta_patterns(self, pattern_type: str, context: LearningContext) -> List[MetaLearningPattern]:
        """Find all applicable meta-patterns for given context"""
        applicable = []

        for pattern in self.meta_patterns.values():
            if pattern.pattern_type != pattern_type:
                continue

            # Check if pattern conditions match context
            conditions = pattern.conditions

            # Domain match
            if 'domain' in conditions and conditions['domain'] != context.domain:
                continue

            # Error rate range check
            if 'error_rate_range' in conditions:
                range_min, range_max = conditions['error_rate_range']
                if not (range_min <= context.error_rate <= range_max):
                    continue

            # Stability range check
            if 'stability_range' in conditions:
                range_min, range_max = conditions['stability_range']
                if not (range_min <= context.system_stability <= range_max):
                    continue

            applicable.append(pattern)

        return applicable

    async def _measure_component_performance(self, component_type, timing: str) -> Dict[str, float]:
        """Measure component performance metrics"""
        # Simulate performance measurement
        # In real implementation, this would gather actual metrics
        base_metrics = {
            'accuracy': 0.94,
            'response_time': 1.5,
            'throughput': 100.0,
            'error_rate': 0.03
        }

        if timing == 'after':
            # Simulate slight improvement
            return {
                'accuracy': base_metrics['accuracy'] + 0.02,
                'response_time': base_metrics['response_time'] * 0.95,
                'throughput': base_metrics['throughput'] * 1.05,
                'error_rate': base_metrics['error_rate'] * 0.9
            }

        return base_metrics

    def _estimate_cost_impact(self, improvement_metrics: Dict[str, float]) -> Optional[float]:
        """Estimate cost impact of improvements"""
        if not improvement_metrics:
            return None

        # Simple cost model: improvements in efficiency reduce costs
        efficiency_improvements = [v for k, v in improvement_metrics.items()
                                 if k in ['throughput', 'response_time']]

        if efficiency_improvements:
            avg_improvement = statistics.mean(efficiency_improvements)
            # Estimate cost reduction (negative is good)
            return -avg_improvement * 1000  # $1000 per 1% improvement

        return 0.0

    def _estimate_satisfaction_impact(self, improvement_metrics: Dict[str, float]) -> Optional[float]:
        """Estimate user satisfaction impact"""
        if not improvement_metrics:
            return None

        # Simple satisfaction model: accuracy and response time improvements
        satisfaction_factors = []

        if 'accuracy' in improvement_metrics:
            satisfaction_factors.append(improvement_metrics['accuracy'] * 2)  # Accuracy weighted highly

        if 'response_time' in improvement_metrics:
            satisfaction_factors.append(-improvement_metrics['response_time'])  # Faster is better

        if satisfaction_factors:
            return statistics.mean(satisfaction_factors)

        return 0.0

    # Database operations
    async def _store_meta_pattern(self, pattern: MetaLearningPattern):
        """Store meta-learning pattern in database"""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                INSERT OR REPLACE INTO meta_learning_patterns
                (pattern_id, pattern_type, description, conditions, adaptations,
                 effectiveness, confidence, usage_count, success_rate, last_used)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                pattern.pattern_id,
                pattern.pattern_type,
                pattern.description,
                json.dumps(pattern.conditions),
                json.dumps(pattern.adaptations),
                pattern.effectiveness.value,
                pattern.confidence,
                pattern.usage_count,
                pattern.success_rate,
                pattern.last_used.isoformat() if pattern.last_used else None
            ))
            conn.commit()

    async def _store_adaptation_outcome(self, outcome: AdaptationOutcome):
        """Store adaptation outcome in database"""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                INSERT OR REPLACE INTO adaptation_outcomes
                (adaptation_id, change_patterns, components_affected, deployment_strategy,
                 success, performance_before, performance_after, improvement_metrics,
                 rollback_occurred, time_to_stable, cost_impact, user_satisfaction_impact)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                outcome.adaptation_id,
                json.dumps(outcome.change_patterns),
                json.dumps(outcome.components_affected),
                outcome.deployment_strategy,
                outcome.success,
                json.dumps(outcome.performance_before),
                json.dumps(outcome.performance_after),
                json.dumps(outcome.improvement_metrics),
                outcome.rollback_occurred,
                outcome.time_to_stable,
                outcome.cost_impact,
                outcome.user_satisfaction_impact
            ))
            conn.commit()

    async def _store_learning_cycle_results(self, cycle_result: Dict[str, Any]):
        """Store learning cycle results for future analysis"""
        # Store in learning context history table
        context = cycle_result.get('learning_context')
        if context:
            context_id = f"context_{cycle_result['cycle_id']}"

            with sqlite3.connect(self.db_path) as conn:
                conn.execute("""
                    INSERT INTO learning_context_history
                    (context_id, domain, error_rate, adaptation_frequency, system_stability,
                     feedback_quality, recent_performance, historical_patterns,
                     learning_strategy, adaptations_made, effectiveness_achieved)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    context_id,
                    context['domain'],
                    context['error_rate'],
                    context['adaptation_frequency'],
                    context['system_stability'],
                    context['feedback_quality'],
                    json.dumps(context['recent_performance']),
                    json.dumps(context['historical_patterns']),
                    self.current_strategy.value,
                    json.dumps(cycle_result.get('adaptations_applied', [])),
                    cycle_result.get('effectiveness', 'unknown')
                ))
                conn.commit()

    def _load_meta_patterns(self):
        """Load existing meta-patterns from database"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.execute("SELECT * FROM meta_learning_patterns")
                for row in cursor.fetchall():
                    pattern = MetaLearningPattern(
                        pattern_id=row[0],
                        pattern_type=row[1],
                        description=row[2],
                        conditions=json.loads(row[3]),
                        adaptations=json.loads(row[4]),
                        effectiveness=AdaptationEffectiveness(row[5]),
                        confidence=row[6],
                        usage_count=row[7],
                        success_rate=row[8],
                        last_used=datetime.fromisoformat(row[9]) if row[9] else None,
                        created_at=datetime.fromisoformat(row[10])
                    )
                    self.meta_patterns[pattern.pattern_id] = pattern

            logger.info(f"Loaded {len(self.meta_patterns)} meta-learning patterns")

        except Exception as e:
            logger.warning(f"Could not load meta-patterns: {str(e)}")

    async def get_meta_learning_insights(self) -> Dict[str, Any]:
        """Get insights about meta-learning performance"""

        insights = {
            'total_meta_patterns': len(self.meta_patterns),
            'current_strategy': self.current_strategy.value,
            'learning_parameters': self.learning_parameters.copy(),
            'pattern_effectiveness': {},
            'recent_performance': [],
            'meta_learning_stats': {}
        }

        # Analyze pattern effectiveness
        for pattern_type in ['learning_strategy', 'parameter_adaptation', 'deployment_strategy']:
            type_patterns = [p for p in self.meta_patterns.values() if p.pattern_type == pattern_type]
            if type_patterns:
                avg_success_rate = statistics.mean([p.success_rate for p in type_patterns])
                insights['pattern_effectiveness'][pattern_type] = {
                    'count': len(type_patterns),
                    'avg_success_rate': avg_success_rate,
                    'most_effective': max(type_patterns, key=lambda p: p.success_rate).pattern_id
                }

        # Get recent performance from database
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.execute("""
                SELECT effectiveness_achieved, created_at FROM learning_context_history
                WHERE created_at >= datetime('now', '-30 days')
                ORDER BY created_at DESC
                LIMIT 10
            """)

            for row in cursor.fetchall():
                insights['recent_performance'].append({
                    'effectiveness': row[0],
                    'date': row[1]
                })

        # Calculate meta-learning statistics
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.execute("""
                SELECT COUNT(*) FROM adaptation_outcomes
                WHERE created_at >= datetime('now', '-7 days')
            """)
            insights['meta_learning_stats']['adaptations_last_week'] = cursor.fetchone()[0]

            cursor = conn.execute("""
                SELECT AVG(CASE WHEN success THEN 1.0 ELSE 0.0 END) FROM adaptation_outcomes
                WHERE created_at >= datetime('now', '-7 days')
            """)
            result = cursor.fetchone()[0]
            insights['meta_learning_stats']['success_rate_last_week'] = result if result else 0.0

        return insights

# Example usage and testing
async def test_meta_adaptation_learning():
    """Test the meta-adaptation learning system"""

    meta_system = MetaAdaptationLearningSystem()

    # Create sample feedback sources
    feedback_sources = [
        FeedbackSource(
            source_type='excel_corrections',
            file_path='/mock/corrections.xlsx',
            domain='medical',
            timestamp=datetime.now()
        ),
        FeedbackSource(
            source_type='modified_guidelines',
            file_path='/mock/guidelines.txt',
            domain='medical',
            timestamp=datetime.now()
        )
    ]

    # Run a meta-learning cycle
    result = await meta_system.learn_from_adaptation_cycle(feedback_sources)

    print(f"Meta-learning cycle completed: {result['success']}")
    print(f"Adaptations applied: {len(result['adaptations_applied'])}")
    print(f"Meta-learning outcomes: {len(result['meta_learning_outcomes'])}")

    # Get insights
    insights = await meta_system.get_meta_learning_insights()
    print(f"Meta-patterns learned: {insights['total_meta_patterns']}")
    print(f"Current strategy: {insights['current_strategy']}")

if __name__ == "__main__":
    asyncio.run(test_meta_adaptation_learning())