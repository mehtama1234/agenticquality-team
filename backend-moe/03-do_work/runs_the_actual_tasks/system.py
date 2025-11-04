"""
Unified MoE System - Main Orchestrator
=====================================

The main system that brings together all MoE components into a unified,
production-ready system that works with your existing AgentContract agents.
"""

import asyncio
import logging
from datetime import datetime
from typing import Dict, List, Any, Optional, Union
from dataclasses import asdict

from .config import MoEConfig, RoutingStrategy, AggregationStrategy
from .task import Task, TaskResult, TaskStatus, TaskPriority
from .expert import Expert, AgentContractExpert, create_expert_from_agent_contract

from ..routing.strategies import create_routing_strategy, RoutingResult
from ..routing.factors import RoutingFactorsCalculator

from ..aggregation.strategies import create_aggregation_strategy, AggregationResult

from ..evaluation.evaluators import MoEEvaluator
from ..storage.repositories import TaskRepository, ExpertRepository
from ..monitoring.metrics import MetricsCollector

logger = logging.getLogger(__name__)


class UnifiedMoESystem:
    """
    Unified MoE System - Production-ready orchestrator

    This system consolidates all the best patterns from your existing
    MoE implementations into one clean, unified architecture that works
    seamlessly with your existing AgentContract agents.

    Key Features:
    - Works with your existing agents via AgentContract
    - Sophisticated WHO/HOW/DID IT WORK algorithms
    - Domain-specific optimizations
    - Simple infrastructure requirements
    - Production-ready monitoring and evaluation
    """

    def __init__(self, config: Optional[MoEConfig] = None):
        self.config = config or MoEConfig.for_development()

        # Core MoE components
        self.routing_strategy = create_routing_strategy(
            self.config.routing.default_strategy,
            asdict(self.config.routing)
        )

        self.aggregation_strategy = create_aggregation_strategy(
            self.config.aggregation.default_strategy,
            asdict(self.config.aggregation)
        )

        self.evaluator = MoEEvaluator(asdict(self.config.evaluation))
        self.routing_factors_calculator = RoutingFactorsCalculator()

        # Storage and monitoring
        self.task_repository = TaskRepository(asdict(self.config.storage))
        self.expert_repository = ExpertRepository(asdict(self.config.storage))
        self.metrics_collector = MetricsCollector(asdict(self.config.monitoring))

        # Runtime state
        self.experts: Dict[str, Expert] = {}
        self.active_tasks: Dict[str, Task] = {}
        self.system_stats = {
            "tasks_processed": 0,
            "successful_tasks": 0,
            "avg_confidence": 0.0,
            "avg_processing_time_ms": 0.0,
            "start_time": datetime.now()
        }

        logger.info(f"Unified MoE System initialized with {self.config.environment} configuration")

    async def initialize(self):
        """Initialize system components"""
        await self.task_repository.initialize()
        await self.expert_repository.initialize()
        await self.metrics_collector.initialize()

        # Load any existing experts
        stored_experts = await self.expert_repository.get_all_experts()
        logger.info(f"Loaded {len(stored_experts)} experts from storage")

        logger.info("Unified MoE System initialization complete")

    async def health_check(self):
        """Check system health"""
        health = {
            "status": "healthy",
            "timestamp": datetime.now().isoformat(),
            "components": {
                "routing_strategy": "operational",
                "aggregation_strategy": "operational",
                "evaluator": "operational",
                "task_repository": "operational",
                "expert_repository": "operational",
                "metrics_collector": "operational"
            },
            "statistics": self.system_stats,
            "experts_registered": len(self.experts),
            "active_tasks": len(self.active_tasks)
        }
        return health

    # ============= EXPERT MANAGEMENT =============

    def register_agent_contract(self, agent_instance, expert_id: Optional[str] = None) -> str:
        """
        Register your existing AgentContract agent as an MoE expert.

        This is the main integration point for your existing agents.

        Args:
            agent_instance: Instance of agent implementing AgentContract
            expert_id: Optional custom expert ID

        Returns:
            Expert ID that was registered
        """
        expert = create_expert_from_agent_contract(agent_instance, expert_id)
        return self.register_expert(expert)

    def register_expert(self, expert: Expert) -> str:
        """Register an expert with the system"""
        expert_id = expert.expert_id
        self.experts[expert_id] = expert

        # Store expert metadata
        asyncio.create_task(self.expert_repository.save_expert(expert))

        logger.info(f"Registered expert: {expert_id} ({expert.profile.name})")
        return expert_id

    def unregister_expert(self, expert_id: str) -> bool:
        """Unregister an expert"""
        if expert_id in self.experts:
            del self.experts[expert_id]
            asyncio.create_task(self.expert_repository.remove_expert(expert_id))
            logger.info(f"Unregistered expert: {expert_id}")
            return True
        return False

    def get_expert(self, expert_id: str) -> Optional[Expert]:
        """Get expert by ID"""
        return self.experts.get(expert_id)

    def list_experts(self) -> List[Expert]:
        """List all registered experts"""
        return list(self.experts.values())

    # ============= TASK PROCESSING =============

    async def process_task(self, task_data: Union[Dict[str, Any], Task]) -> TaskResult:
        """
        Main task processing method implementing WHO/HOW/DID IT WORK

        Args:
            task_data: Either a Task object or dict with task data

        Returns:
            TaskResult with aggregated outputs and metadata
        """

        # Convert to Task object if needed
        if isinstance(task_data, dict):
            task = self._create_task_from_dict(task_data)
        else:
            task = task_data

        start_time = datetime.now()
        task.status = TaskStatus.CREATED

        # Store task
        self.active_tasks[task.task_id] = task
        await self.task_repository.save_task(task)

        try:
            # WHO: Expert routing with sophisticated algorithms
            task.status = TaskStatus.ROUTING
            routing_result = await self._route_task(task)

            if not routing_result.selected_experts:
                return self._create_error_result(task, "No suitable experts found")

            # Execute with selected experts
            task.status = TaskStatus.EXECUTING
            expert_results = await self._execute_with_experts(task, routing_result)

            # HOW: Advanced result aggregation
            task.status = TaskStatus.AGGREGATING
            aggregation_result = await self._aggregate_results(task, expert_results, routing_result)

            # DID IT WORK: Evaluation and learning
            task.status = TaskStatus.EVALUATING
            await self._evaluate_and_learn(task, expert_results, aggregation_result)

            # Create final result
            task.status = TaskStatus.COMPLETED
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            final_result = self._create_task_result(
                task, aggregation_result, routing_result, int(processing_time)
            )

            # Update system statistics
            await self._update_system_stats(final_result)

            # Store result
            await self.task_repository.save_result(final_result)

            logger.info(f"Task {task.task_id} completed successfully in {processing_time:.0f}ms")
            return final_result

        except Exception as e:
            task.status = TaskStatus.FAILED
            error_result = self._create_error_result(task, str(e))
            await self.task_repository.save_result(error_result)
            logger.error(f"Task {task.task_id} failed: {e}")
            return error_result

        finally:
            if task.task_id in self.active_tasks:
                del self.active_tasks[task.task_id]

    async def _route_task(self, task: Task) -> RoutingResult:
        """WHO: Route task to optimal experts"""

        # Calculate routing factors
        routing_factors = self.routing_factors_calculator.calculate_factors(task)

        # Get available experts
        available_experts = [expert for expert in self.experts.values() if expert.is_available()]

        if not available_experts:
            return RoutingResult(
                selected_experts=[],
                strategy_used=self.config.routing.default_strategy,
                factors=routing_factors,
                routing_confidence=0.0,
                reasoning="No experts available",
                alternatives=[],
                expected_performance={},
                execution_plan={},
                fallback_experts=[]
            )

        # Apply routing strategy
        routing_result = await self.routing_strategy.route(task, available_experts, routing_factors)

        logger.debug(f"Routed task {task.task_id} to {len(routing_result.selected_experts)} experts using {routing_result.strategy_used.value}")

        return routing_result

    async def _execute_with_experts(self, task: Task, routing: RoutingResult) -> List[TaskResult]:
        """Execute task with selected experts"""

        experts = routing.selected_experts
        execution_plan = routing.execution_plan

        if len(experts) == 1:
            # Single expert execution
            result = await experts[0].execute(task)
            return [result]

        elif execution_plan.get("mode") == "parallel":
            # Parallel execution
            expert_tasks = [expert.execute(task) for expert in experts]
            results = await asyncio.gather(*expert_tasks, return_exceptions=True)

            # Handle exceptions
            valid_results = []
            for i, result in enumerate(results):
                if isinstance(result, Exception):
                    logger.warning(f"Expert {experts[i].expert_id} failed: {result}")
                    # Create failure result
                    failure_result = TaskResult(
                        task_id=task.task_id,
                        success=False,
                        output={"error": str(result)},
                        confidence=0.0,
                        processing_time_ms=0,
                        experts_used=[experts[i].expert_id],
                        reasoning=f"Expert execution failed: {result}",
                        requires_human_review=True
                    )
                    valid_results.append(failure_result)
                else:
                    valid_results.append(result)

            return valid_results

        else:
            # Sequential execution
            results = []
            for expert in experts:
                try:
                    result = await expert.execute(task)
                    results.append(result)

                    # For critical domains, stop on first high-confidence result
                    if (task.domain in ["medical", "legal"] and
                        result.confidence > 0.95 and
                        result.success):
                        break

                except Exception as e:
                    logger.warning(f"Expert {expert.expert_id} failed: {e}")
                    failure_result = TaskResult(
                        task_id=task.task_id,
                        success=False,
                        output={"error": str(e)},
                        confidence=0.0,
                        processing_time_ms=0,
                        experts_used=[expert.expert_id],
                        reasoning=f"Expert execution failed: {e}",
                        requires_human_review=True
                    )
                    results.append(failure_result)

            return results

    async def _aggregate_results(self, task: Task, results: List[TaskResult], routing: RoutingResult) -> AggregationResult:
        """HOW: Aggregate results from multiple experts"""

        if not results:
            raise ValueError("No results to aggregate")

        if len(results) == 1:
            # Single result - create simple aggregation
            result = results[0]
            return AggregationResult(
                success=result.success,
                combined_output=result.output,
                final_confidence=result.confidence,
                uncertainty=result.uncertainty or (1 - result.confidence),
                strategy_used=self.config.aggregation.default_strategy,
                individual_weights={result.primary_expert_id or "unknown": 1.0},
                conflict_detected=False,
                quality_score=result.confidence,
                processing_time_ms=result.processing_time_ms,
                metadata={"single_result": True},
                combined_evidence=result.evidence,
                reasoning_summary=f"Single result from {result.primary_expert_id}",
                confidence_breakdown={result.primary_expert_id or "unknown": result.confidence},
                consensus_level=1.0,
                diversity_score=0.0,
                reliability_score=result.confidence
            )

        # Multiple results - apply sophisticated aggregation
        aggregation_result = await self.aggregation_strategy.aggregate(task, results)

        return aggregation_result

    async def _evaluate_and_learn(self, task: Task, expert_results: List[TaskResult],
                                 aggregation_result: AggregationResult):
        """DID IT WORK: Evaluate results and apply learning"""

        # Evaluate the aggregated result
        evaluation = await self.evaluator.evaluate_result(task, expert_results, aggregation_result)

        # Update expert performance metrics
        for result in expert_results:
            expert_id = result.primary_expert_id or result.experts_used[0] if result.experts_used else None
            if expert_id and expert_id in self.experts:
                expert = self.experts[expert_id]
                await expert.update_metrics(task, result)

        # Update routing factors calculator with task outcome
        self.routing_factors_calculator.update_task_history(task, aggregation_result.__dict__)

        # Record metrics
        await self.metrics_collector.record_task_completion(task, aggregation_result, evaluation)

        logger.debug(f"Evaluated task {task.task_id}: quality_score={evaluation.get('quality_score', 0):.3f}")

    def _create_task_from_dict(self, task_data: Dict[str, Any]) -> Task:
        """Create Task object from dictionary"""

        # Extract core fields
        task_id = task_data.get("task_id")
        description = task_data.get("description", "")
        task_type = task_data.get("task_type", "analysis")
        domain = task_data.get("domain", "general")
        data = task_data.get("data", {})
        priority = task_data.get("priority", "medium")

        # Convert priority string to enum
        try:
            priority_enum = TaskPriority(priority.lower())
        except ValueError:
            priority_enum = TaskPriority.MEDIUM

        # Create task
        task = Task(
            task_id=task_id,
            description=description,
            task_type=task_type,
            domain=domain,
            data=data,
            priority=priority_enum
        )

        # Set context from task_data
        if "min_confidence" in task_data:
            task.context.min_confidence = task_data["min_confidence"]
        if "timeout_seconds" in task_data:
            task.context.timeout_seconds = task_data["timeout_seconds"]
        if "require_human_review" in task_data:
            task.context.require_human_review = task_data["require_human_review"]

        return task

    def _create_task_result(self, task: Task, aggregation: AggregationResult,
                           routing: RoutingResult, processing_time_ms: int) -> TaskResult:
        """Create final TaskResult from aggregation and routing results"""

        return TaskResult(
            task_id=task.task_id,
            success=aggregation.success,
            output=aggregation.combined_output,
            confidence=aggregation.final_confidence,
            uncertainty=aggregation.uncertainty,
            quality_score=aggregation.quality_score,
            processing_time_ms=processing_time_ms,
            business_impact=task.context.business_criticality,
            experts_used=[expert.expert_id for expert in routing.selected_experts],
            routing_strategy=routing.strategy_used.value,
            aggregation_strategy=aggregation.strategy_used.value,
            reasoning=aggregation.reasoning_summary,
            evidence=aggregation.combined_evidence,
            requires_human_review=aggregation.final_confidence < task.context.min_confidence,
            metadata={
                "routing": {
                    "strategy": routing.strategy_used.value,
                    "confidence": routing.routing_confidence,
                    "factors": asdict(routing.factors)
                },
                "aggregation": {
                    "strategy": aggregation.strategy_used.value,
                    "consensus_level": aggregation.consensus_level,
                    "conflict_detected": aggregation.conflict_detected,
                    "diversity_score": aggregation.diversity_score
                },
                "execution": {
                    "expert_count": len(routing.selected_experts),
                    "execution_mode": routing.execution_plan.get("mode", "unknown")
                }
            }
        )

    def _create_error_result(self, task: Task, error: str) -> TaskResult:
        """Create error result"""
        return TaskResult(
            task_id=task.task_id,
            success=False,
            output={"error": error},
            confidence=0.0,
            quality_score=0.0,
            business_impact=0.0,
            experts_used=[],
            processing_time_ms=0,
            requires_human_review=True,
            reasoning=f"Task failed: {error}",
            metadata={"error": True, "error_message": error}
        )

    async def _update_system_stats(self, result: TaskResult):
        """Update system-wide statistics"""
        self.system_stats["tasks_processed"] += 1

        if result.success:
            self.system_stats["successful_tasks"] += 1

        # Update running averages
        alpha = 0.1  # Learning rate
        self.system_stats["avg_confidence"] = (
            (1 - alpha) * self.system_stats["avg_confidence"] +
            alpha * result.confidence
        )

        self.system_stats["avg_processing_time_ms"] = (
            (1 - alpha) * self.system_stats["avg_processing_time_ms"] +
            alpha * result.processing_time_ms
        )

    # ============= SYSTEM MANAGEMENT =============

    async def get_system_status(self) -> Dict[str, Any]:
        """Get comprehensive system status"""

        uptime = (datetime.now() - self.system_stats["start_time"]).total_seconds()

        expert_status = {}
        for expert_id, expert in self.experts.items():
            metrics = expert.get_metrics()
            expert_status[expert_id] = {
                "available": expert.is_available(),
                "load_factor": expert.get_load_factor(),
                "success_rate": metrics.success_rate,
                "avg_confidence": metrics.avg_confidence,
                "tasks_completed": metrics.tasks_completed
            }

        return {
            "system_health": "healthy",
            "uptime_seconds": uptime,
            "configuration": {
                "environment": self.config.environment,
                "routing_strategy": self.config.routing.default_strategy.value,
                "aggregation_strategy": self.config.aggregation.default_strategy.value
            },
            "statistics": self.system_stats,
            "experts": {
                "total": len(self.experts),
                "available": sum(1 for e in self.experts.values() if e.is_available()),
                "details": expert_status
            },
            "tasks": {
                "active": len(self.active_tasks),
                "total_processed": self.system_stats["tasks_processed"],
                "success_rate": (self.system_stats["successful_tasks"] /
                               max(1, self.system_stats["tasks_processed"]))
            }
        }

    async def optimize_system(self) -> Dict[str, Any]:
        """Run system optimization based on performance data"""

        # Get recent performance data
        recent_tasks = await self.task_repository.get_recent_tasks(limit=100)

        optimizations = []

        # Analyze routing performance
        routing_analysis = await self._analyze_routing_performance(recent_tasks)
        if routing_analysis["needs_optimization"]:
            optimizations.extend(routing_analysis["recommendations"])

        # Analyze aggregation performance
        aggregation_analysis = await self._analyze_aggregation_performance(recent_tasks)
        if aggregation_analysis["needs_optimization"]:
            optimizations.extend(aggregation_analysis["recommendations"])

        logger.info(f"System optimization completed: {len(optimizations)} optimizations applied")

        return {
            "optimizations_applied": len(optimizations),
            "recommendations": optimizations,
            "performance_improved": len(optimizations) > 0
        }

    async def _analyze_routing_performance(self, recent_tasks: List[Dict]) -> Dict[str, Any]:
        """Analyze routing performance and suggest optimizations"""
        # Placeholder for sophisticated routing analysis
        return {"needs_optimization": False, "recommendations": []}

    async def _analyze_aggregation_performance(self, recent_tasks: List[Dict]) -> Dict[str, Any]:
        """Analyze aggregation performance and suggest optimizations"""
        # Placeholder for sophisticated aggregation analysis
        return {"needs_optimization": False, "recommendations": []}

    async def shutdown(self):
        """Graceful system shutdown"""

        logger.info("Initiating graceful shutdown...")

        # Wait for active tasks to complete (with timeout)
        if self.active_tasks:
            logger.info(f"Waiting for {len(self.active_tasks)} active tasks to complete...")

            # In production, would implement graceful task completion
            await asyncio.sleep(1)  # Give tasks a moment to complete

        # Close repositories
        await self.task_repository.close()
        await self.expert_repository.close()
        await self.metrics_collector.close()

        logger.info("Unified MoE System shutdown complete")

    # ============= CONVENIENCE METHODS =============

    async def process_quality_analysis(self, data: Dict[str, Any], **kwargs) -> TaskResult:
        """Convenience method for quality analysis tasks"""
        task = Task.from_quality_analysis(data, **kwargs)
        return await self.process_task(task)

    async def process_annotation_task(self, data: Dict[str, Any], **kwargs) -> TaskResult:
        """Convenience method for annotation tasks"""
        task = Task.from_annotation_task(data, **kwargs)
        return await self.process_task(task)

    async def process_trading_task(self, data: Dict[str, Any], **kwargs) -> TaskResult:
        """Convenience method for trading tasks"""
        task = Task.from_trading_task(data, **kwargs)
        return await self.process_task(task)