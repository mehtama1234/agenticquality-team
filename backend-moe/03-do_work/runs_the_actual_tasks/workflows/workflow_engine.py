"""
Workflow Execution Engine
=========================

Executes user-defined workflows using the Domain-Aware Router and expert agents.
Handles complex flow control, parallel execution, and error recovery.
"""

import asyncio
from typing import Dict, Any, List, Optional, Set
from dataclasses import dataclass
from datetime import datetime
import logging

from .workflow_definition import WorkflowDefinition, WorkflowBlock, WorkflowStep, BlockType, FlowControl
from ..orchestration.domain_aware_router import DomainAwareRouterForIntelligentExpertCoordination
from ..registry.agent_registry import AgentRegistryForExpertManagement
from ..memory.remembering_things_helper import RememberingThingsHelper
from ..learning.learning_engine import LearningEngine
from ..meta_reasoning.meta_reasoning_engine import MetaReasoningEngine


@dataclass
class ExecutionContext:
    """Context for workflow execution"""
    workflow_id: str
    execution_id: str
    data: Dict[str, Any]  # Data flowing through the workflow
    variables: Dict[str, Any]  # Workflow variables
    step_results: Dict[str, Any]  # Results from completed steps
    current_step: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    status: str = "pending"  # pending, running, completed, failed, paused


@dataclass
class ExecutionResult:
    """Result of workflow execution"""
    execution_id: str
    workflow_id: str
    success: bool
    result: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    execution_time_ms: float = 0
    steps_completed: int = 0
    steps_total: int = 0
    metadata: Dict[str, Any] = None


class WorkflowExecutionEngine:
    """
    Executes workflows defined by users using the MOE system.

    Features:
    - Sequential and parallel execution
    - Conditional branching and loops
    - Integration with Domain-Aware Router
    - Error handling and recovery
    - Real-time progress tracking
    - Performance optimization
    """

    def __init__(
        self,
        domain_router: DomainAwareRouterForIntelligentExpertCoordination,
        agent_registry: AgentRegistryForExpertManagement,
        memory_manager: RememberingThingsHelper,
        learning_engine: LearningEngine = None,
        meta_reasoning_engine: MetaReasoningEngine = None
    ):
        self.domain_router = domain_router
        self.agent_registry = agent_registry
        self.memory_manager = memory_manager
        self.learning_engine = learning_engine
        self.meta_reasoning_engine = meta_reasoning_engine

        # Execution tracking
        self.active_executions: Dict[str, ExecutionContext] = {}
        self.execution_history: List[ExecutionResult] = []

        # Performance tracking
        self.performance_stats = {
            "total_executions": 0,
            "successful_executions": 0,
            "average_execution_time": 0.0,
            "block_performance": {}
        }

        # Setup logging
        self.logger = logging.getLogger(__name__)

    async def execute_workflow(
        self,
        workflow: WorkflowDefinition,
        input_data: Dict[str, Any],
        execution_id: Optional[str] = None
    ) -> ExecutionResult:
        """
        Execute a complete workflow.

        Args:
            workflow: Workflow definition to execute
            input_data: Input data for the workflow
            execution_id: Optional execution ID for tracking

        Returns:
            ExecutionResult with success status and results
        """
        if execution_id is None:
            execution_id = f"exec_{workflow.id}_{int(datetime.utcnow().timestamp())}"

        start_time = datetime.utcnow()

        # Validate workflow before execution
        validation_errors = workflow.validate()
        if validation_errors:
            return ExecutionResult(
                execution_id=execution_id,
                workflow_id=workflow.id,
                success=False,
                error=f"Workflow validation failed: {', '.join(validation_errors)}",
                steps_total=len(workflow.steps)
            )

        # Create execution context
        context = ExecutionContext(
            workflow_id=workflow.id,
            execution_id=execution_id,
            data=input_data.copy(),
            variables={},
            step_results={},
            started_at=start_time,
            status="running"
        )

        self.active_executions[execution_id] = context

        try:
            # Execute workflow steps
            result = await self._execute_workflow_steps(workflow, context)

            # Calculate execution time
            end_time = datetime.utcnow()
            execution_time_ms = (end_time - start_time).total_seconds() * 1000

            # Create final result
            execution_result = ExecutionResult(
                execution_id=execution_id,
                workflow_id=workflow.id,
                success=result.get("success", False),
                result=result.get("final_output"),
                error=result.get("error"),
                execution_time_ms=execution_time_ms,
                steps_completed=len(context.step_results),
                steps_total=len(workflow.steps),
                metadata={
                    "workflow_domain": workflow.domain,
                    "execution_context": {
                        "variables": context.variables,
                        "step_results": list(context.step_results.keys())
                    }
                }
            )

            # Update performance stats
            await self._update_performance_stats(execution_result)

            # Store execution history
            self.execution_history.append(execution_result)

            # Learn from execution if learning engine available
            if self.learning_engine:
                await self._learn_from_execution(workflow, execution_result, context)

            context.status = "completed" if execution_result.success else "failed"
            context.completed_at = end_time

            return execution_result

        except Exception as e:
            self.logger.error(f"Workflow execution failed: {str(e)}")

            end_time = datetime.utcnow()
            execution_time_ms = (end_time - start_time).total_seconds() * 1000

            context.status = "failed"
            context.completed_at = end_time

            return ExecutionResult(
                execution_id=execution_id,
                workflow_id=workflow.id,
                success=False,
                error=f"Execution failed: {str(e)}",
                execution_time_ms=execution_time_ms,
                steps_completed=len(context.step_results),
                steps_total=len(workflow.steps)
            )

        finally:
            # Clean up active execution
            if execution_id in self.active_executions:
                del self.active_executions[execution_id]

    async def _execute_workflow_steps(
        self,
        workflow: WorkflowDefinition,
        context: ExecutionContext
    ) -> Dict[str, Any]:
        """Execute all steps in the workflow according to their dependencies."""

        # Build execution plan
        execution_plan = self._build_execution_plan(workflow.steps)

        final_outputs = []

        try:
            # Execute steps in order
            for execution_group in execution_plan:
                if execution_group["type"] == "parallel":
                    # Execute parallel steps
                    group_results = await self._execute_parallel_steps(
                        workflow, execution_group["steps"], context
                    )
                    for step_id, result in group_results.items():
                        context.step_results[step_id] = result
                else:
                    # Execute sequential steps
                    for step in execution_group["steps"]:
                        result = await self._execute_single_step(workflow, step, context)
                        context.step_results[step.step_id] = result

                        # Check for early termination conditions
                        if not result.get("success", False) and not workflow.error_handling.get("continue_on_error", False):
                            raise Exception(f"Step {step.step_id} failed: {result.get('error')}")

            # Collect final outputs from output blocks
            for block in workflow.blocks:
                if block.type == BlockType.OUTPUT:
                    # Find the step that executed this block
                    step_id = None
                    for step in workflow.steps:
                        if step.block_id == block.id:
                            step_id = step.step_id
                            break

                    if step_id and step_id in context.step_results:
                        final_outputs.append(context.step_results[step_id])

            # Return final result
            if final_outputs:
                if len(final_outputs) == 1:
                    final_output = final_outputs[0]
                else:
                    final_output = {"outputs": final_outputs}
            else:
                # No explicit output blocks, return last step result
                if context.step_results:
                    final_output = list(context.step_results.values())[-1]
                else:
                    final_output = {"message": "Workflow completed with no output"}

            return {
                "success": True,
                "final_output": final_output,
                "execution_summary": {
                    "steps_executed": len(context.step_results),
                    "execution_time": (datetime.utcnow() - context.started_at).total_seconds()
                }
            }

        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "partial_results": context.step_results
            }

    def _build_execution_plan(self, steps: List[WorkflowStep]) -> List[Dict[str, Any]]:
        """Build execution plan respecting dependencies and parallel groups."""

        # Sort steps by order and dependencies
        sorted_steps = sorted(steps, key=lambda s: s.order)

        execution_plan = []
        processed_steps = set()
        parallel_groups = {}

        for step in sorted_steps:
            if step.step_id in processed_steps:
                continue

            # Check if this is part of a parallel group
            if step.parallel_group:
                if step.parallel_group not in parallel_groups:
                    # Find all steps in this parallel group
                    group_steps = [s for s in sorted_steps if s.parallel_group == step.parallel_group]
                    parallel_groups[step.parallel_group] = group_steps

                    execution_plan.append({
                        "type": "parallel",
                        "steps": group_steps,
                        "group_id": step.parallel_group
                    })

                    # Mark all steps in group as processed
                    for group_step in group_steps:
                        processed_steps.add(group_step.step_id)
            else:
                # Sequential step
                execution_plan.append({
                    "type": "sequential",
                    "steps": [step]
                })
                processed_steps.add(step.step_id)

        return execution_plan

    async def _execute_parallel_steps(
        self,
        workflow: WorkflowDefinition,
        steps: List[WorkflowStep],
        context: ExecutionContext
    ) -> Dict[str, Dict[str, Any]]:
        """Execute multiple steps in parallel."""

        tasks = []
        step_ids = []

        for step in steps:
            task = self._execute_single_step(workflow, step, context)
            tasks.append(task)
            step_ids.append(step.step_id)

        # Execute all tasks in parallel
        results = await asyncio.gather(*tasks, return_exceptions=True)

        # Process results
        step_results = {}
        for step_id, result in zip(step_ids, results):
            if isinstance(result, Exception):
                step_results[step_id] = {
                    "success": False,
                    "error": str(result),
                    "step_id": step_id
                }
            else:
                step_results[step_id] = result

        return step_results

    async def _execute_single_step(
        self,
        workflow: WorkflowDefinition,
        step: WorkflowStep,
        context: ExecutionContext
    ) -> Dict[str, Any]:
        """Execute a single workflow step."""

        context.current_step = step.step_id

        # Get the block for this step
        block = workflow.get_block(step.block_id)
        if not block:
            return {
                "success": False,
                "error": f"Block {step.block_id} not found",
                "step_id": step.step_id
            }

        # Check step condition if present
        if step.condition and not self._evaluate_condition(step.condition, context):
            return {
                "success": True,
                "result": "Step skipped due to condition",
                "step_id": step.step_id,
                "skipped": True
            }

        # Prepare input data for this step
        step_input = await self._prepare_step_input(block, context)

        try:
            # Execute based on block type
            if block.type == BlockType.INPUT:
                result = await self._execute_input_block(block, step_input, context)
            elif block.type == BlockType.OUTPUT:
                result = await self._execute_output_block(block, step_input, context)
            elif block.type in [BlockType.EXPERT_AGENT, BlockType.ORCHESTRATOR, BlockType.CUSTOM_AGENT]:
                result = await self._execute_agent_block(block, step_input, context)
            elif block.type == BlockType.TRANSFORM:
                result = await self._execute_transform_block(block, step_input, context)
            elif block.type == BlockType.MERGE:
                result = await self._execute_merge_block(block, step_input, context)
            elif block.type == BlockType.SPLIT:
                result = await self._execute_split_block(block, step_input, context)
            elif block.type == BlockType.VALIDATION_GATE:
                result = await self._execute_validation_block(block, step_input, context)
            elif block.type == BlockType.CONDITIONAL:
                result = await self._execute_conditional_block(block, step_input, context)
            else:
                result = {
                    "success": False,
                    "error": f"Unsupported block type: {block.type}",
                    "step_id": step.step_id
                }

            # Add step metadata
            result["step_id"] = step.step_id
            result["block_id"] = block.id
            result["block_type"] = block.type.value
            result["executed_at"] = datetime.utcnow().isoformat()

            return result

        except Exception as e:
            self.logger.error(f"Step execution failed: {step.step_id}, error: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "step_id": step.step_id,
                "block_id": block.id
            }

    async def _execute_agent_block(
        self,
        block: WorkflowBlock,
        input_data: Dict[str, Any],
        context: ExecutionContext
    ) -> Dict[str, Any]:
        """Execute an agent block using the Domain-Aware Router."""

        try:
            if block.agent_id:
                # Direct agent execution
                agent = await self.agent_registry.getAgent(block.agent_id)
                if not agent:
                    return {
                        "success": False,
                        "error": f"Agent {block.agent_id} not found"
                    }

                # Execute agent directly
                result = await agent.process(input_data)
                return {
                    "success": result.get("success", True),
                    "result": result,
                    "agent_used": block.agent_id
                }

            else:
                # Use router to select optimal agent
                domain = context.data.get("domain", "general")

                routing_result = await self.domain_router.routeToOptimalExpertCluster({
                    "request_data": input_data,
                    "domain": domain,
                    "block_config": block.config
                })

                if not routing_result.get("success"):
                    return {
                        "success": False,
                        "error": f"Routing failed: {routing_result.get('error')}"
                    }

                # Execute with routed cluster (simplified - in practice would coordinate with orchestrators)
                return {
                    "success": True,
                    "result": input_data,  # Placeholder
                    "routing_decision": routing_result.get("routing_decision"),
                    "note": "Router-based execution (placeholder implementation)"
                }

        except Exception as e:
            return {
                "success": False,
                "error": f"Agent execution failed: {str(e)}"
            }

    async def _execute_input_block(
        self,
        block: WorkflowBlock,
        input_data: Dict[str, Any],
        context: ExecutionContext
    ) -> Dict[str, Any]:
        """Execute input block - passes through initial data."""
        return {
            "success": True,
            "result": context.data,
            "block_type": "input"
        }

    async def _execute_output_block(
        self,
        block: WorkflowBlock,
        input_data: Dict[str, Any],
        context: ExecutionContext
    ) -> Dict[str, Any]:
        """Execute output block - formats final output."""
        output_format = block.config.get("output_format", "json")

        return {
            "success": True,
            "result": input_data,
            "output_format": output_format,
            "block_type": "output"
        }

    async def _execute_transform_block(
        self,
        block: WorkflowBlock,
        input_data: Dict[str, Any],
        context: ExecutionContext
    ) -> Dict[str, Any]:
        """Execute data transformation block."""
        try:
            # Apply field mappings if present
            if block.field_mappings:
                transformed_data = {}
                for source_field, target_field in block.field_mappings.items():
                    if source_field in input_data:
                        transformed_data[target_field] = input_data[source_field]
                result_data = transformed_data
            else:
                result_data = input_data

            # Apply transformation logic if present
            if block.transformation_logic:
                # In practice, this could execute Python code, JavaScript, or other transformation logic
                # For now, we'll just pass through
                pass

            return {
                "success": True,
                "result": result_data,
                "block_type": "transform"
            }

        except Exception as e:
            return {
                "success": False,
                "error": f"Transform failed: {str(e)}"
            }

    async def _execute_merge_block(
        self,
        block: WorkflowBlock,
        input_data: Dict[str, Any],
        context: ExecutionContext
    ) -> Dict[str, Any]:
        """Merge results from multiple input connections."""
        try:
            merged_data = {}

            # Collect data from all input connections
            for input_connection in block.inputs:
                # Find the step that produced this input
                for step_id, step_result in context.step_results.items():
                    step = next((s for s in context.step_results if s == step_id), None)
                    if step and step_result.get("success"):
                        merged_data[input_connection] = step_result.get("result", {})

            return {
                "success": True,
                "result": merged_data,
                "block_type": "merge"
            }

        except Exception as e:
            return {
                "success": False,
                "error": f"Merge failed: {str(e)}"
            }

    async def _execute_validation_block(
        self,
        block: WorkflowBlock,
        input_data: Dict[str, Any],
        context: ExecutionContext
    ) -> Dict[str, Any]:
        """Execute quality validation gate."""
        try:
            # Check quality threshold
            quality_score = input_data.get("quality_score", 0.0)
            threshold = block.quality_threshold or 0.8

            passed = quality_score >= threshold

            return {
                "success": True,
                "result": input_data if passed else None,
                "validation_passed": passed,
                "quality_score": quality_score,
                "threshold": threshold,
                "block_type": "validation_gate"
            }

        except Exception as e:
            return {
                "success": False,
                "error": f"Validation failed: {str(e)}"
            }

    async def _prepare_step_input(
        self,
        block: WorkflowBlock,
        context: ExecutionContext
    ) -> Dict[str, Any]:
        """Prepare input data for a step based on its connections."""
        if not block.inputs:
            # No input connections, use workflow input data
            return context.data

        # Collect results from input connections
        input_data = {}
        for input_connection in block.inputs:
            # Find the step that produced this connection
            for step_id, step_result in context.step_results.items():
                if step_result.get("success") and "result" in step_result:
                    input_data.update(step_result["result"])

        return input_data

    def _evaluate_condition(self, condition: str, context: ExecutionContext) -> bool:
        """Evaluate a step condition."""
        # Simple condition evaluation - in practice would be more sophisticated
        # For now, just return True
        return True

    async def _update_performance_stats(self, result: ExecutionResult):
        """Update performance statistics."""
        self.performance_stats["total_executions"] += 1
        if result.success:
            self.performance_stats["successful_executions"] += 1

        # Update average execution time
        total = self.performance_stats["total_executions"]
        current_avg = self.performance_stats["average_execution_time"]
        new_avg = ((current_avg * (total - 1)) + result.execution_time_ms) / total
        self.performance_stats["average_execution_time"] = new_avg

    async def _learn_from_execution(
        self,
        workflow: WorkflowDefinition,
        result: ExecutionResult,
        context: ExecutionContext
    ):
        """Learn from workflow execution for future optimizations."""
        if self.learning_engine:
            learning_data = {
                "workflow_id": workflow.id,
                "domain": workflow.domain,
                "execution_time": result.execution_time_ms,
                "success": result.success,
                "steps_completed": result.steps_completed,
                "error": result.error
            }

            await self.learning_engine.record_workflow_execution(learning_data)

    # Additional helper methods would go here...
    async def _execute_split_block(self, block: WorkflowBlock, input_data: Dict[str, Any], context: ExecutionContext) -> Dict[str, Any]:
        """Split data for parallel processing."""
        return {"success": True, "result": input_data, "block_type": "split"}

    async def _execute_conditional_block(self, block: WorkflowBlock, input_data: Dict[str, Any], context: ExecutionContext) -> Dict[str, Any]:
        """Execute conditional branching."""
        return {"success": True, "result": input_data, "block_type": "conditional"}

    def get_execution_status(self, execution_id: str) -> Optional[Dict[str, Any]]:
        """Get current status of an executing workflow."""
        if execution_id in self.active_executions:
            context = self.active_executions[execution_id]
            return {
                "execution_id": execution_id,
                "workflow_id": context.workflow_id,
                "status": context.status,
                "current_step": context.current_step,
                "steps_completed": len(context.step_results),
                "started_at": context.started_at.isoformat() if context.started_at else None
            }
        return None

    def get_performance_stats(self) -> Dict[str, Any]:
        """Get workflow engine performance statistics."""
        return self.performance_stats.copy()