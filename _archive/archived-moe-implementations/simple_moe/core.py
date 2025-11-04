"""
Simple MoE Core - Clean and Minimal
===================================

Core MoE system without over-engineering.
Focus on WHO/HOW/DID IT WORK that actually works.
"""

import asyncio
import json
import uuid
from datetime import datetime
from typing import Dict, List, Any, Optional, Callable
from dataclasses import dataclass, asdict
from enum import Enum

class TaskStatus(Enum):
    PENDING = "pending"
    ROUTING = "routing"
    EXECUTING = "executing"
    AGGREGATING = "aggregating"
    COMPLETED = "completed"
    FAILED = "failed"

@dataclass
class Task:
    """Simple task representation"""
    id: str
    description: str
    data: Dict[str, Any]
    domain: Optional[str] = None
    status: TaskStatus = TaskStatus.PENDING
    created_at: datetime = None

    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.now()
        if self.domain is None:
            self.domain = self._detect_domain()

    def _detect_domain(self) -> str:
        """Simple domain detection"""
        desc = self.description.lower()
        if any(word in desc for word in ["medical", "health", "patient", "diagnosis"]):
            return "medical"
        elif any(word in desc for word in ["legal", "contract", "law", "compliance"]):
            return "legal"
        elif any(word in desc for word in ["trade", "financial", "market", "money"]):
            return "financial"
        elif any(word in desc for word in ["content", "creative", "entertainment", "media"]):
            return "entertainment"
        return "general"

@dataclass
class Result:
    """Simple result representation"""
    task_id: str
    success: bool
    output: Dict[str, Any]
    confidence: float
    experts_used: List[str]
    processing_time_ms: float
    metadata: Dict[str, Any] = None

    def __post_init__(self):
        if self.metadata is None:
            self.metadata = {}

class Expert:
    """Simple expert class"""

    def __init__(self,
                 name: str,
                 func: Callable,
                 domains: List[str] = None,
                 capabilities: List[str] = None):
        self.name = name
        self.func = func
        self.domains = domains or ["general"]
        self.capabilities = capabilities or []

        # Simple performance tracking
        self.total_tasks = 0
        self.successful_tasks = 0
        self.avg_confidence = 0.0
        self.avg_time_ms = 0.0

    async def execute(self, task: Task) -> Dict[str, Any]:
        """Execute task with this expert"""
        start_time = datetime.now()

        try:
            # Call the expert function
            if asyncio.iscoroutinefunction(self.func):
                result = await self.func(task.data)
            else:
                result = self.func(task.data)

            # Ensure result has required fields
            if not isinstance(result, dict):
                result = {"output": result, "confidence": 0.8}

            if "confidence" not in result:
                result["confidence"] = 0.8

            # Calculate timing
            elapsed = (datetime.now() - start_time).total_seconds() * 1000
            result["processing_time_ms"] = elapsed
            result["expert"] = self.name

            # Update performance metrics
            self._update_metrics(True, result["confidence"], elapsed)

            return result

        except Exception as e:
            elapsed = (datetime.now() - start_time).total_seconds() * 1000
            self._update_metrics(False, 0.0, elapsed)

            return {
                "output": {},
                "confidence": 0.0,
                "error": str(e),
                "processing_time_ms": elapsed,
                "expert": self.name
            }

    def _update_metrics(self, success: bool, confidence: float, time_ms: float):
        """Update simple performance metrics"""
        self.total_tasks += 1
        if success:
            self.successful_tasks += 1

        # Simple moving average
        alpha = 0.1
        self.avg_confidence = (1 - alpha) * self.avg_confidence + alpha * confidence
        self.avg_time_ms = (1 - alpha) * self.avg_time_ms + alpha * time_ms

    @property
    def success_rate(self) -> float:
        return self.successful_tasks / max(self.total_tasks, 1)

    @property
    def performance_score(self) -> float:
        """Simple performance score"""
        return self.success_rate * 0.6 + self.avg_confidence * 0.4

    def can_handle(self, task: Task) -> bool:
        """Check if expert can handle task"""
        return task.domain in self.domains or "general" in self.domains

class MoE:
    """
    Simple MoE System - WHO/HOW/DID IT WORK

    Example:
    -------
    moe = MoE()

    # Add experts
    @moe.expert("analyzer")
    async def analyze(data):
        return {"result": "analyzed", "confidence": 0.9}

    # Process task
    result = await moe.process("Analyze data", {"input": "test"})
    """

    def __init__(self):
        self.experts: Dict[str, Expert] = {}
        self.task_history: List[Task] = []
        self.results_history: List[Result] = []

        # Simple configuration
        self.config = {
            "max_experts_per_task": 3,
            "min_confidence_threshold": 0.7,
            "enable_consensus": True,
            "parallel_execution": True
        }

    def expert(self, name: str, domains: List[str] = None, capabilities: List[str] = None):
        """Decorator to register an expert"""
        def decorator(func):
            expert = Expert(name, func, domains, capabilities)
            self.add_expert(expert)
            return func
        return decorator

    def add_expert(self, expert: Expert):
        """Add an expert to the system"""
        self.experts[expert.name] = expert

    async def process(self, description: str, data: Dict[str, Any], domain: str = None) -> Result:
        """
        Main processing method - implements WHO/HOW/DID IT WORK
        """
        # Create task
        task = Task(
            id=str(uuid.uuid4()),
            description=description,
            data=data,
            domain=domain
        )

        self.task_history.append(task)
        start_time = datetime.now()

        try:
            # WHO: Route to experts
            task.status = TaskStatus.ROUTING
            selected_experts = self._route_task(task)

            if not selected_experts:
                return self._create_error_result(task, "No suitable experts found")

            # Execute with experts
            task.status = TaskStatus.EXECUTING
            expert_results = await self._execute_with_experts(task, selected_experts)

            # HOW: Aggregate results
            task.status = TaskStatus.AGGREGATING
            final_output, confidence = self._aggregate_results(expert_results)

            # Create result
            task.status = TaskStatus.COMPLETED
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            result = Result(
                task_id=task.id,
                success=True,
                output=final_output,
                confidence=confidence,
                experts_used=[expert.name for expert in selected_experts],
                processing_time_ms=processing_time,
                metadata={
                    "domain": task.domain,
                    "expert_count": len(selected_experts),
                    "aggregation_method": "weighted_average" if len(selected_experts) > 1 else "single"
                }
            )

            # DID IT WORK: Simple learning (store for analysis)
            self.results_history.append(result)
            self._simple_learning(task, result)

            return result

        except Exception as e:
            task.status = TaskStatus.FAILED
            return self._create_error_result(task, str(e))

    def _route_task(self, task: Task) -> List[Expert]:
        """WHO: Simple expert routing"""
        # Filter experts that can handle the task
        capable_experts = [
            expert for expert in self.experts.values()
            if expert.can_handle(task)
        ]

        if not capable_experts:
            return []

        # Simple routing: pick best performing experts
        capable_experts.sort(key=lambda e: e.performance_score, reverse=True)

        # Return top experts (up to max)
        max_experts = self.config["max_experts_per_task"]
        return capable_experts[:max_experts]

    async def _execute_with_experts(self, task: Task, experts: List[Expert]) -> List[Dict[str, Any]]:
        """Execute task with selected experts"""
        if self.config["parallel_execution"] and len(experts) > 1:
            # Parallel execution
            tasks = [expert.execute(task) for expert in experts]
            results = await asyncio.gather(*tasks, return_exceptions=True)

            # Filter out exceptions
            valid_results = [
                result for result in results
                if not isinstance(result, Exception)
            ]
            return valid_results
        else:
            # Sequential execution
            results = []
            for expert in experts:
                try:
                    result = await expert.execute(task)
                    results.append(result)
                except Exception:
                    pass  # Skip failed experts
            return results

    def _aggregate_results(self, expert_results: List[Dict[str, Any]]) -> tuple[Dict[str, Any], float]:
        """HOW: Simple result aggregation"""
        if not expert_results:
            return {}, 0.0

        if len(expert_results) == 1:
            result = expert_results[0]
            return result.get("output", result), result.get("confidence", 0.8)

        # Simple weighted aggregation
        total_confidence = 0.0
        total_weight = 0.0
        combined_output = {}

        for result in expert_results:
            confidence = result.get("confidence", 0.0)
            output = result.get("output", result)

            if not isinstance(output, dict):
                output = {"result": output}

            # Weight by confidence
            weight = confidence
            total_weight += weight
            total_confidence += confidence * weight

            # Combine outputs (simple merge)
            for key, value in output.items():
                if key not in combined_output:
                    combined_output[key] = []
                combined_output[key].append({"value": value, "weight": weight})

        # Finalize combined output
        final_output = {}
        for key, values in combined_output.items():
            if len(values) == 1:
                final_output[key] = values[0]["value"]
            else:
                # For multiple values, take highest weighted
                best_value = max(values, key=lambda x: x["weight"])
                final_output[key] = best_value["value"]

        avg_confidence = total_confidence / max(total_weight, 1)
        return final_output, avg_confidence

    def _simple_learning(self, task: Task, result: Result):
        """DID IT WORK: Simple learning and adaptation"""
        # Simple learning: adjust expert performance based on results
        if result.success and result.confidence > self.config["min_confidence_threshold"]:
            # Good result - boost experts used
            for expert_name in result.experts_used:
                if expert_name in self.experts:
                    expert = self.experts[expert_name]
                    # Boost slightly (this is very simple learning)
                    expert.avg_confidence = min(1.0, expert.avg_confidence * 1.01)

    def _create_error_result(self, task: Task, error: str) -> Result:
        """Create error result"""
        return Result(
            task_id=task.id,
            success=False,
            output={"error": error},
            confidence=0.0,
            experts_used=[],
            processing_time_ms=0.0,
            metadata={"error": True}
        )

    def get_stats(self) -> Dict[str, Any]:
        """Get simple system statistics"""
        total_tasks = len(self.results_history)
        if total_tasks == 0:
            return {"total_tasks": 0}

        recent_results = self.results_history[-10:]  # Last 10 results
        success_rate = sum(1 for r in recent_results if r.success) / len(recent_results)
        avg_confidence = sum(r.confidence for r in recent_results) / len(recent_results)
        avg_time = sum(r.processing_time_ms for r in recent_results) / len(recent_results)

        return {
            "total_tasks": total_tasks,
            "total_experts": len(self.experts),
            "recent_success_rate": success_rate,
            "avg_confidence": avg_confidence,
            "avg_processing_time_ms": avg_time,
            "expert_performance": {
                name: {
                    "success_rate": expert.success_rate,
                    "avg_confidence": expert.avg_confidence,
                    "total_tasks": expert.total_tasks
                }
                for name, expert in self.experts.items()
            }
        }

    def save_state(self, filename: str = "moe_state.json"):
        """Save system state to JSON file"""
        state = {
            "config": self.config,
            "expert_stats": {
                name: {
                    "total_tasks": expert.total_tasks,
                    "successful_tasks": expert.successful_tasks,
                    "avg_confidence": expert.avg_confidence,
                    "avg_time_ms": expert.avg_time_ms
                }
                for name, expert in self.experts.items()
            },
            "recent_results": [asdict(result) for result in self.results_history[-50:]]
        }

        with open(filename, 'w') as f:
            json.dump(state, f, indent=2, default=str)

    def load_state(self, filename: str = "moe_state.json"):
        """Load system state from JSON file"""
        try:
            with open(filename, 'r') as f:
                state = json.load(f)

            # Restore config
            self.config.update(state.get("config", {}))

            # Restore expert stats
            expert_stats = state.get("expert_stats", {})
            for name, stats in expert_stats.items():
                if name in self.experts:
                    expert = self.experts[name]
                    expert.total_tasks = stats.get("total_tasks", 0)
                    expert.successful_tasks = stats.get("successful_tasks", 0)
                    expert.avg_confidence = stats.get("avg_confidence", 0.0)
                    expert.avg_time_ms = stats.get("avg_time_ms", 0.0)

            return True
        except FileNotFoundError:
            return False