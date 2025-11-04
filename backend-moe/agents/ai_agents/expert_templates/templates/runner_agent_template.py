"""
Orchestrator Agent Template
==========================

Template for generating orchestrator agents in the MOE system.
Orchestrators coordinate multiple expert agents for complex tasks.
"""

ORCHESTRATOR_AGENT_TEMPLATE = '''"""
{description}
{orchestration_context}

Coordinates multiple expert agents to achieve complex outcomes.
"""

import asyncio
from typing import Dict, Any, List, Optional, Type
from datetime import datetime

from ...contracts.base_contract import AgentContract
from ..memory.memory_manager import MemoryManager
from ..learning.learning_engine import LearningEngine
from ..meta_reasoning.meta_reasoning_engine import MetaReasoningEngine
from ..orchestration.base_orchestrator import BaseOrchestrator


class {class_name}(BaseOrchestrator):
    """
    {agent_description}

    Orchestration Capabilities:
{orchestration_capabilities}

    Expert Coordination:
{expert_coordination}
    """

    def __init__(
        self,
        expert_agents: List[AgentContract],
        memory_manager: MemoryManager = None,
        learning_engine: LearningEngine = None,
        meta_reasoning_engine: MetaReasoningEngine = None
    ):
        super().__init__(expert_agents, memory_manager, learning_engine, meta_reasoning_engine)

        self.orchestrator_type = "{orchestrator_type}"
        self.domain = "{domain}"
        self.version = "1.0.0"
        self.team_owner = "{team_owner}"

        # Expert agent registry
        self.expert_registry = self._initialize_expert_registry(expert_agents)

    async def orchestrate(self, request: Dict[str, Any]) -> Dict[str, Any]:
        """
        Main orchestration method that coordinates expert agents.

        Args:
            request: {request_description}

        Returns:
            {orchestration_output_description}
        """
        try:
            # Phase 1: Request analysis and planning
            orchestration_plan = await self._analyze_and_plan_orchestration(request)

            # Record orchestration start
            await self._record_orchestration_decision("orchestration_start", {{
                "request_type": request.get("type", "unknown"),
                "plan": orchestration_plan,
                "experts_needed": len(orchestration_plan.get("expert_sequence", []))
            }})

            # Phase 2: Expert coordination
            orchestration_result = await self._execute_orchestration_plan(
                request, orchestration_plan
            )

            # Phase 3: Result synthesis and validation
            final_result = await self._synthesize_and_validate_results(
                orchestration_result, request
            )

            # Record successful completion
            await self._record_orchestration_decision("orchestration_complete", {{
                "success": True,
                "experts_used": len(orchestration_result.get("expert_results", [])),
                "synthesis_quality": final_result.get("quality_score", 0.0)
            }})

            return self._create_orchestration_success_response(final_result)

        except Exception as e:
            await self._record_orchestration_decision("orchestration_error", {{
                "error": str(e),
                "error_type": type(e).__name__
            }})

            if self.meta_reasoning_engine:
                await self.meta_reasoning_engine.reflect_on_failure(
                    "orchestration",
                    str(e),
                    {{"request": request}}
                )

            return self._create_orchestration_error_response(f"Orchestration failed: {{str(e)}}")

    async def _analyze_and_plan_orchestration(
        self,
        request: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Analyze request and create orchestration plan.

        Args:
            request: Incoming orchestration request

        Returns:
            Orchestration plan with expert sequence and coordination strategy
        """
{orchestration_planning_logic}

    async def _execute_orchestration_plan(
        self,
        request: Dict[str, Any],
        plan: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Execute the orchestration plan by coordinating expert agents.

        Args:
            request: Original request
            plan: Orchestration plan

        Returns:
            Aggregated results from expert agents
        """
        expert_results = {{}}
        execution_sequence = plan.get("expert_sequence", [])

        for step in execution_sequence:
            step_type = step.get("type", "sequential")
            experts = step.get("experts", [])
            dependencies = step.get("dependencies", [])

            # Wait for dependencies if any
            await self._wait_for_dependencies(dependencies, expert_results)

            if step_type == "parallel":
                step_results = await self._execute_parallel_experts(
                    experts, request, expert_results
                )
            else:
                step_results = await self._execute_sequential_experts(
                    experts, request, expert_results
                )

            expert_results.update(step_results)

        return {{
            "expert_results": expert_results,
            "execution_plan": plan,
            "execution_metadata": {{
                "total_experts": len(expert_results),
                "execution_time": datetime.utcnow().isoformat()
            }}
        }}

    async def _execute_parallel_experts(
        self,
        expert_names: List[str],
        request: Dict[str, Any],
        context: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Execute multiple experts in parallel.
        """
        tasks = []
        for expert_name in expert_names:
            expert = self.expert_registry.get(expert_name)
            if expert:
                expert_input = self._prepare_expert_input(expert_name, request, context)
                tasks.append(expert.process(expert_input))

        results = await asyncio.gather(*tasks, return_exceptions=True)

        parallel_results = {{}}
        for i, (expert_name, result) in enumerate(zip(expert_names, results)):
            if isinstance(result, Exception):
                parallel_results[expert_name] = {{
                    "success": False,
                    "error": str(result)
                }}
            else:
                parallel_results[expert_name] = result

        return parallel_results

    async def _execute_sequential_experts(
        self,
        expert_names: List[str],
        request: Dict[str, Any],
        context: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Execute experts sequentially, passing results between them.
        """
        sequential_results = {{}}
        current_context = context.copy()

        for expert_name in expert_names:
            expert = self.expert_registry.get(expert_name)
            if expert:
                expert_input = self._prepare_expert_input(
                    expert_name, request, current_context
                )
                result = await expert.process(expert_input)

                sequential_results[expert_name] = result

                # Update context with result for next expert
                if result.get("success"):
                    current_context[f"{{expert_name}}_result"] = result.get("result", {{}})

        return sequential_results

    def _prepare_expert_input(
        self,
        expert_name: str,
        original_request: Dict[str, Any],
        context: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Prepare input for specific expert based on orchestration context.
        """
{expert_input_preparation}

    async def _synthesize_and_validate_results(
        self,
        orchestration_result: Dict[str, Any],
        original_request: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Synthesize results from multiple experts into cohesive output.
        """
{result_synthesis_logic}

    def _initialize_expert_registry(
        self,
        expert_agents: List[AgentContract]
    ) -> Dict[str, AgentContract]:
        """
        Initialize registry of available expert agents.
        """
        registry = {{}}
        for expert in expert_agents:
            contract_info = expert.get_contract_info()
            agent_id = contract_info.get("agent_id", expert.__class__.__name__.lower())
            registry[agent_id] = expert

        return registry

{additional_orchestration_methods}

    def get_contract_info(self) -> Dict[str, Any]:
        """
        Returns comprehensive orchestrator contract information.
        """
        available_experts = [
            expert.get_contract_info()["agent_id"]
            for expert in self.expert_registry.values()
        ]

        return {{
            "orchestrator_id": "{orchestrator_id}",
            "name": "{class_name}",
            "version": self.version,
            "description": "{agent_description}",
            "orchestrator_type": self.orchestrator_type,
            "domain": self.domain,
            "team_owner": self.team_owner,
            "available_experts": available_experts,
            "orchestration_capabilities": {orchestration_capabilities},
            "coordination_patterns": {coordination_patterns},
            "created_at": datetime.utcnow().isoformat(),
            "compliance_level": "orchestrator_compliant"
        }}

    async def get_orchestration_metrics(self) -> Dict[str, Any]:
        """
        Get performance metrics for orchestration activities.
        """
        if not self.memory_manager:
            return {{"message": "Memory manager not available"}}

        metrics = await self.memory_manager.get_orchestrator_metrics(
            self.get_contract_info()["orchestrator_id"]
        )

        return {{
            "total_orchestrations": metrics.get("total_orchestrations", 0),
            "success_rate": metrics.get("success_rate", 0.0),
            "average_orchestration_time": metrics.get("avg_orchestration_time", 0.0),
            "expert_coordination_efficiency": metrics.get("coordination_efficiency", 0.0),
            "synthesis_quality_score": metrics.get("synthesis_quality", 0.0),
            "last_updated": datetime.utcnow().isoformat()
        }}


# Export for registration
__all__ = ['{class_name}']
'''