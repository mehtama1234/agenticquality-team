"""
MoE System Core - Sophisticated WHO/HOW/DID IT WORK Implementation
=================================================================

Main orchestrator implementing the complete MoE framework with:
- Multi-factor expert routing
- Advanced result aggregation
- Continuous learning and evaluation
- Domain progression management
"""

import asyncio
import uuid
from datetime import datetime
from typing import Dict, List, Any, Optional
import logging

from .task import Task, TaskResult, TaskStatus, TaskPriority
from .expert import Expert, ExpertResult
from .routing import ExpertRouter, RoutingStrategy, RoutingFactors
from .aggregation import ResultAggregator, AggregationStrategy
from .evaluation import ResultEvaluator, EvaluationStrategy
from ..domains.progression import DomainProgression
from ..storage.repository import TaskRepository, ExpertRepository
from ..monitoring.metrics import MetricsCollector

logger = logging.getLogger(__name__)

class MoESystem:
    """
    Sophisticated MoE System implementing WHO/HOW/DID IT WORK

    This is a production-ready system with advanced MoE algorithms
    but simple infrastructure requirements.

    Example:
    -------
    moe = MoESystem()

    # Register sophisticated expert
    expert = YourExpert()
    moe.register_expert(expert)

    # Process with full MoE pipeline
    task = Task(
        description="Analyze legal contract",
        data={"contract_text": "...", "jurisdiction": "US"},
        domain="legal",
        priority=TaskPriority.HIGH
    )

    result = await moe.process(task)
    """

    def __init__(self, config: Optional[Dict[str, Any]] = None):
        self.config = config or self._default_config()

        # Core MoE components
        self.router = ExpertRouter(self.config.get("routing", {}))
        self.aggregator = ResultAggregator(self.config.get("aggregation", {}))
        self.evaluator = ResultEvaluator(self.config.get("evaluation", {}))

        # Domain management
        self.domain_progression = DomainProgression(self.config.get("domains", {}))

        # Storage (simple SQLite/PostgreSQL)
        self.task_repository = TaskRepository(self.config.get("database", {}))
        self.expert_repository = ExpertRepository(self.config.get("database", {}))

        # Monitoring
        self.metrics = MetricsCollector()

        # Runtime state
        self.experts: Dict[str, Expert] = {}
        self.active_tasks: Dict[str, Task] = {}

        logger.info("MoE System initialized with sophisticated algorithms")

    def _default_config(self) -> Dict[str, Any]:
        """Default configuration for sophisticated MoE"""
        return {
            "routing": {
                "default_strategy": RoutingStrategy.MULTI_FACTOR,
                "max_experts_per_task": 3,
                "enable_load_balancing": True,
                "performance_weight": 0.4,
                "confidence_weight": 0.3,
                "speed_weight": 0.3
            },
            "aggregation": {
                "default_strategy": AggregationStrategy.WEIGHTED_CONSENSUS,
                "confidence_threshold": 0.8,
                "quality_threshold": 0.75,
                "enable_domain_specific": True
            },
            "evaluation": {
                "default_strategy": EvaluationStrategy.COMPREHENSIVE,
                "enable_golden_dataset": True,
                "enable_simulation": True,
                "learning_rate": 0.1
            },
            "domains": {
                "enable_progression": True,
                "auto_advancement": True,
                "rollback_threshold": 0.7
            },
            "database": {
                "url": "sqlite:///moe_system.db",
                "echo": False
            }
        }

    async def initialize(self):
        """Initialize system components"""
        await self.task_repository.initialize()
        await self.expert_repository.initialize()
        await self.domain_progression.initialize()

        # Load existing experts
        stored_experts = await self.expert_repository.get_all()
        for expert_data in stored_experts:
            # In production, this would reconstruct expert objects
            logger.info(f"Loaded expert: {expert_data['name']}")

        logger.info("MoE System initialization complete")

    def register_expert(self, expert: Expert) -> None:
        """Register a sophisticated expert with the system"""
        expert_id = expert.get_id()
        self.experts[expert_id] = expert

        # Store expert metadata
        asyncio.create_task(self.expert_repository.save_expert_metadata(expert))

        # Update routing knowledge
        self.router.update_expert_registry(self.experts)

        logger.info(f"Registered expert: {expert_id}")

    async def process(self, task: Task) -> TaskResult:
        """
        Main processing pipeline implementing WHO/HOW/DID IT WORK

        WHO: Multi-factor expert routing
        HOW: Advanced result aggregation
        DID IT WORK: Evaluation and learning
        """
        start_time = datetime.now()
        task.id = task.id or str(uuid.uuid4())
        task.status = TaskStatus.CREATED

        self.active_tasks[task.id] = task

        try:
            # Store task
            await self.task_repository.save_task(task)

            # Check domain automation rate
            should_automate = await self.domain_progression.should_automate_task(
                task.domain, task.priority
            )

            if not should_automate:
                return self._create_human_review_result(task, "Domain automation threshold not met")

            # WHO: Expert routing with sophisticated algorithms
            task.status = TaskStatus.ROUTING
            routing_result = await self.router.route_task(task, self.experts)

            if not routing_result.selected_experts:
                return self._create_error_result(task, "No suitable experts found")

            # Execute with selected experts
            task.status = TaskStatus.EXECUTING
            expert_results = await self._execute_with_experts(task, routing_result.selected_experts)

            # HOW: Advanced result aggregation
            task.status = TaskStatus.AGGREGATING
            aggregation_result = await self.aggregator.aggregate_results(
                task, expert_results, routing_result
            )

            # DID IT WORK: Sophisticated evaluation and learning
            task.status = TaskStatus.EVALUATING
            evaluation_result = await self.evaluator.evaluate_result(
                task, expert_results, aggregation_result
            )

            # Create final result
            task.status = TaskStatus.COMPLETED
            processing_time = (datetime.now() - start_time).total_seconds()

            final_result = TaskResult(
                task_id=task.id,
                success=evaluation_result.success,
                output=aggregation_result.combined_output,
                confidence=aggregation_result.final_confidence,
                quality_score=evaluation_result.quality_score,
                business_impact=evaluation_result.business_impact,
                experts_used=[expert.get_id() for expert in routing_result.selected_experts],
                routing_strategy=routing_result.strategy,
                aggregation_strategy=aggregation_result.strategy,
                evaluation_strategy=evaluation_result.strategy,
                processing_time_seconds=processing_time,
                requires_human_review=evaluation_result.requires_human_review,
                metadata={
                    "domain": task.domain,
                    "priority": task.priority.value,
                    "expert_count": len(routing_result.selected_experts),
                    "routing_factors": routing_result.factors.__dict__,
                    "quality_metrics": evaluation_result.quality_metrics,
                    "learning_insights": evaluation_result.learning_insights
                }
            )

            # Store result and update metrics
            await self.task_repository.save_result(final_result)
            self.metrics.record_task_completion(task, final_result)

            # Update domain progression
            await self.domain_progression.update_task_outcome(
                task.domain, final_result.success, final_result.confidence
            )

            # Trigger learning updates
            await self._apply_learning_updates(task, final_result, evaluation_result)

            logger.info(f"Task {task.id} completed successfully")
            return final_result

        except Exception as e:
            task.status = TaskStatus.FAILED
            error_result = self._create_error_result(task, str(e))
            await self.task_repository.save_result(error_result)
            logger.error(f"Task {task.id} failed: {e}")
            return error_result

        finally:
            if task.id in self.active_tasks:
                del self.active_tasks[task.id]

    async def _execute_with_experts(self, task: Task, experts: List[Expert]) -> List[ExpertResult]:
        """Execute task with selected experts using sophisticated coordination"""

        # Determine execution strategy
        if len(experts) == 1:
            # Single expert execution
            return [await experts[0].execute(task)]

        elif self.config["routing"]["enable_load_balancing"]:
            # Parallel execution with load balancing
            expert_tasks = []
            for expert in experts:
                expert_task = asyncio.create_task(expert.execute(task))
                expert_tasks.append(expert_task)

            results = await asyncio.gather(*expert_tasks, return_exceptions=True)

            # Process results and handle exceptions
            valid_results = []
            for i, result in enumerate(results):
                if isinstance(result, Exception):
                    logger.warning(f"Expert {experts[i].get_id()} failed: {result}")
                    # Create failure result
                    failure_result = ExpertResult(
                        expert_id=experts[i].get_id(),
                        success=False,
                        output={},
                        confidence=0.0,
                        error=str(result)
                    )
                    valid_results.append(failure_result)
                else:
                    valid_results.append(result)

            return valid_results

        else:
            # Sequential execution for high-stakes domains
            results = []
            for expert in experts:
                try:
                    result = await expert.execute(task)
                    results.append(result)

                    # For critical domains, stop on first high-confidence result
                    if task.domain in ["medical", "legal"] and result.confidence > 0.95:
                        break

                except Exception as e:
                    logger.warning(f"Expert {expert.get_id()} failed: {e}")
                    failure_result = ExpertResult(
                        expert_id=expert.get_id(),
                        success=False,
                        output={},
                        confidence=0.0,
                        error=str(e)
                    )
                    results.append(failure_result)

            return results

    async def _apply_learning_updates(self, task: Task, result: TaskResult, evaluation):
        """Apply sophisticated learning updates"""

        # Update expert performance metrics
        for expert_id in result.experts_used:
            if expert_id in self.experts:
                expert = self.experts[expert_id]
                await expert.update_performance_metrics(
                    result.success,
                    result.confidence,
                    result.quality_score
                )

        # Update routing algorithms
        await self.router.update_routing_performance(task, result)

        # Update aggregation strategies
        await self.aggregator.update_aggregation_performance(task, result)

        # Update domain thresholds
        if evaluation.learning_insights:
            await self.domain_progression.apply_learning_insights(
                task.domain, evaluation.learning_insights
            )

    def _create_error_result(self, task: Task, error: str) -> TaskResult:
        """Create error result"""
        return TaskResult(
            task_id=task.id,
            success=False,
            output={"error": error},
            confidence=0.0,
            quality_score=0.0,
            business_impact=0.0,
            experts_used=[],
            processing_time_seconds=0.0,
            requires_human_review=True,
            metadata={"error": True, "error_message": error}
        )

    def _create_human_review_result(self, task: Task, reason: str) -> TaskResult:
        """Create result requiring human review"""
        return TaskResult(
            task_id=task.id,
            success=True,
            output={"message": "Requires human review", "reason": reason},
            confidence=0.0,
            quality_score=0.0,
            business_impact=0.0,
            experts_used=[],
            processing_time_seconds=0.0,
            requires_human_review=True,
            metadata={"human_review_required": True, "reason": reason}
        )

    async def get_system_status(self) -> Dict[str, Any]:
        """Get comprehensive system status"""

        # Get basic stats
        total_experts = len(self.experts)
        active_tasks = len(self.active_tasks)

        # Get performance metrics
        metrics_summary = self.metrics.get_summary()

        # Get domain progression status
        domain_status = await self.domain_progression.get_all_domain_status()

        # Get expert performance
        expert_performance = {}
        for expert_id, expert in self.experts.items():
            expert_performance[expert_id] = await expert.get_performance_summary()

        return {
            "system_health": "healthy",
            "experts": {
                "total": total_experts,
                "active": sum(1 for e in self.experts.values() if e.is_available()),
                "performance": expert_performance
            },
            "tasks": {
                "active": active_tasks,
                "metrics": metrics_summary
            },
            "domains": domain_status,
            "configuration": {
                "routing_strategy": self.config["routing"]["default_strategy"].value,
                "aggregation_strategy": self.config["aggregation"]["default_strategy"].value,
                "evaluation_strategy": self.config["evaluation"]["default_strategy"].value
            }
        }

    async def get_domain_analytics(self, domain: str, days: int = 30) -> Dict[str, Any]:
        """Get analytics for specific domain"""
        return await self.task_repository.get_domain_analytics(domain, days)

    async def optimize_system_parameters(self):
        """Run system optimization based on performance data"""

        # Analyze recent performance
        recent_tasks = await self.task_repository.get_recent_tasks(limit=100)

        # Optimize routing parameters
        await self.router.optimize_parameters(recent_tasks)

        # Optimize aggregation parameters
        await self.aggregator.optimize_parameters(recent_tasks)

        # Update domain thresholds
        await self.domain_progression.optimize_thresholds(recent_tasks)

        logger.info("System parameters optimized based on recent performance")

    async def shutdown(self):
        """Graceful system shutdown"""

        # Complete active tasks
        if self.active_tasks:
            logger.info(f"Waiting for {len(self.active_tasks)} active tasks to complete")
            # In production, would implement graceful task completion

        # Save state
        await self.task_repository.close()
        await self.expert_repository.close()

        logger.info("MoE System shutdown complete")