"""
Core MoE System - Clean Architecture Implementation
==================================================

Main entry point for the Mixture of Experts system.
Implements WHO/HOW/DID IT WORK framework with clean abstractions.
"""

from typing import Dict, List, Any, Optional, Union
import asyncio
import logging
from datetime import datetime
from dataclasses import dataclass

from .task import Task, TaskResult, TaskStatus
from .expert import Expert, ExpertCapability
from .who_router import WHORouter, RoutingStrategy
from .how_aggregator import HOWAggregator, AggregationStrategy
from .did_it_work_evaluator import DIDITWORKEvaluator, EvaluationStrategy
from ..domains.domain_registry import DomainRegistry
from ..utils.metrics import MetricsCollector

logger = logging.getLogger(__name__)

@dataclass
class MoEConfig:
    """Configuration for MoE system"""
    # Routing configuration
    default_routing_strategy: RoutingStrategy = RoutingStrategy.MULTI_FACTOR
    max_experts_per_task: int = 3

    # Aggregation configuration
    default_aggregation_strategy: AggregationStrategy = AggregationStrategy.WEIGHTED_CONSENSUS
    quality_threshold: float = 0.8

    # Evaluation configuration
    default_evaluation_strategy: EvaluationStrategy = EvaluationStrategy.COMPREHENSIVE
    learning_enabled: bool = True

    # Performance configuration
    task_timeout_seconds: int = 300
    parallel_execution: bool = True
    enable_caching: bool = True

class MoESystem:
    """
    Main MoE System - Clean, team-friendly interface

    This system provides a simple API for teams while implementing
    sophisticated MoE patterns under the hood.

    Example Usage:
    -------------

    # Simple execution
    moe = MoESystem()
    result = await moe.execute("Analyze document", {"content": "..."})

    # Domain-specific execution
    result = await moe.execute_for_domain("medical", task_data)

    # Custom configuration
    config = MoEConfig(max_experts_per_task=5)
    moe = MoESystem(config)
    """

    def __init__(self, config: Optional[MoEConfig] = None):
        self.config = config or MoEConfig()

        # Core MoE components - WHO/HOW/DID IT WORK
        self.who_router = WHORouter(self.config)
        self.how_aggregator = HOWAggregator(self.config)
        self.did_it_work_evaluator = DIDITWORKEvaluator(self.config)

        # Domain and expert management
        self.domain_registry = DomainRegistry()
        self.experts: Dict[str, Expert] = {}

        # System monitoring
        self.metrics = MetricsCollector()
        self.active_tasks: Dict[str, Task] = {}

        logger.info("MoE System initialized")

    async def execute(self,
                     task_description: str,
                     data: Dict[str, Any],
                     domain: Optional[str] = None,
                     experts: Optional[List[str]] = None) -> TaskResult:
        """
        Main execution method - Simple API for teams

        Args:
            task_description: Human-readable task description
            data: Task input data
            domain: Optional domain hint (auto-detected if not provided)
            experts: Optional specific experts to use

        Returns:
            TaskResult with outputs, confidence, and metadata
        """
        # Create task
        task = Task(
            description=task_description,
            data=data,
            domain=domain,
            requested_experts=experts
        )

        return await self._execute_task(task)

    async def execute_for_domain(self,
                               domain: str,
                               data: Dict[str, Any],
                               task_description: Optional[str] = None) -> TaskResult:
        """
        Domain-specific execution - Optimized for known domains

        Args:
            domain: Target domain (medical, legal, entertainment, etc.)
            data: Task input data
            task_description: Optional description

        Returns:
            TaskResult optimized for the domain
        """
        task = Task(
            description=task_description or f"Process {domain} task",
            data=data,
            domain=domain
        )

        return await self._execute_task(task)

    async def execute_with_experts(self,
                                 expert_ids: List[str],
                                 data: Dict[str, Any],
                                 task_description: Optional[str] = None) -> TaskResult:
        """
        Execute with specific experts - For advanced use cases

        Args:
            expert_ids: List of expert IDs to use
            data: Task input data
            task_description: Optional description

        Returns:
            TaskResult from specified experts
        """
        task = Task(
            description=task_description or "Custom expert execution",
            data=data,
            requested_experts=expert_ids
        )

        return await self._execute_task(task)

    async def _execute_task(self, task: Task) -> TaskResult:
        """
        Internal task execution - Implements WHO/HOW/DID IT WORK pattern
        """
        start_time = datetime.now()
        self.active_tasks[task.id] = task

        try:
            # Update task status
            task.status = TaskStatus.ROUTING

            # WHO: Route to appropriate experts
            routing_result = await self.who_router.route(task, self.experts)
            selected_experts = [self.experts[expert_id] for expert_id in routing_result.expert_ids]

            # Execute with selected experts
            task.status = TaskStatus.EXECUTING
            expert_results = await self._execute_with_experts(task, selected_experts)

            # HOW: Aggregate expert results
            task.status = TaskStatus.AGGREGATING
            aggregated_result = await self.how_aggregator.aggregate(task, expert_results)

            # DID IT WORK: Evaluate and learn
            task.status = TaskStatus.EVALUATING
            evaluation_result = await self.did_it_work_evaluator.evaluate(
                task, expert_results, aggregated_result
            )

            # Create final result
            processing_time = (datetime.now() - start_time).total_seconds()

            result = TaskResult(
                task_id=task.id,
                success=evaluation_result.success,
                output=aggregated_result.output,
                confidence=evaluation_result.confidence,
                processing_time_seconds=processing_time,
                experts_used=routing_result.expert_ids,
                routing_reason=routing_result.reasoning,
                quality_score=evaluation_result.quality_score,
                metadata={
                    'domain': task.domain,
                    'routing_strategy': routing_result.strategy.value,
                    'aggregation_strategy': aggregated_result.strategy.value,
                    'evaluation_strategy': evaluation_result.strategy.value,
                    'expert_count': len(selected_experts),
                    'requires_human_review': evaluation_result.requires_human_review
                }
            )

            task.status = TaskStatus.COMPLETED

            # Collect metrics
            self.metrics.record_task_completion(task, result)

            logger.info(f"Task {task.id} completed successfully in {processing_time:.2f}s")
            return result

        except Exception as e:
            task.status = TaskStatus.FAILED

            # Create error result
            processing_time = (datetime.now() - start_time).total_seconds()
            result = TaskResult(
                task_id=task.id,
                success=False,
                output={},
                confidence=0.0,
                processing_time_seconds=processing_time,
                experts_used=[],
                routing_reason="Task failed during execution",
                quality_score=0.0,
                error=str(e),
                metadata={'error_stage': task.status.value}
            )

            logger.error(f"Task {task.id} failed: {e}")
            return result

        finally:
            # Cleanup
            if task.id in self.active_tasks:
                del self.active_tasks[task.id]

    async def _execute_with_experts(self, task: Task, experts: List[Expert]) -> List[Dict[str, Any]]:
        """Execute task with selected experts"""
        if self.config.parallel_execution:
            # Parallel execution for speed
            expert_tasks = [expert.execute(task) for expert in experts]
            results = await asyncio.gather(*expert_tasks, return_exceptions=True)

            # Handle exceptions
            valid_results = []
            for i, result in enumerate(results):
                if isinstance(result, Exception):
                    logger.warning(f"Expert {experts[i].id} failed: {result}")
                else:
                    valid_results.append(result)

            return valid_results
        else:
            # Sequential execution for reliability
            results = []
            for expert in experts:
                try:
                    result = await expert.execute(task)
                    results.append(result)
                except Exception as e:
                    logger.warning(f"Expert {expert.id} failed: {e}")

            return results

    # System management methods

    def register_expert(self, expert: Expert) -> None:
        """Register a new expert with the system"""
        self.experts[expert.id] = expert
        logger.info(f"Registered expert: {expert.id}")

    def register_domain(self, domain_name: str, config: Dict[str, Any]) -> None:
        """Register a new domain configuration"""
        self.domain_registry.register(domain_name, config)
        logger.info(f"Registered domain: {domain_name}")

    def get_system_status(self) -> Dict[str, Any]:
        """Get current system status"""
        return {
            'experts_count': len(self.experts),
            'active_tasks': len(self.active_tasks),
            'domains_supported': len(self.domain_registry.domains),
            'metrics': self.metrics.get_summary(),
            'config': {
                'max_experts_per_task': self.config.max_experts_per_task,
                'quality_threshold': self.config.quality_threshold,
                'parallel_execution': self.config.parallel_execution,
                'learning_enabled': self.config.learning_enabled
            }
        }

    def get_available_experts(self, domain: Optional[str] = None) -> List[Dict[str, Any]]:
        """Get list of available experts, optionally filtered by domain"""
        experts = []
        for expert in self.experts.values():
            if domain is None or domain in expert.supported_domains:
                experts.append({
                    'id': expert.id,
                    'name': expert.name,
                    'capabilities': [cap.value for cap in expert.capabilities],
                    'supported_domains': expert.supported_domains,
                    'performance_score': expert.performance_score
                })

        return sorted(experts, key=lambda x: x['performance_score'], reverse=True)