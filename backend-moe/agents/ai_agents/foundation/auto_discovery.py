"""
Expert Auto-Discovery System - Automated Expert Management
========================================================

Autonomous system for discovering, evaluating, and integrating new experts.
Reduces manual expert management by automatically:
- Discovering potential experts (AI agents, APIs, human workers)
- Evaluating capabilities through systematic testing
- Integrating qualified experts into the MoE system
- Monitoring performance and lifecycle management
"""

import asyncio
import json
import hashlib
import uuid
from typing import Dict, List, Any, Optional, Tuple, Set, Callable
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
from abc import ABC, abstractmethod
import logging

from ..core.task import Task, TaskResult
from ..core.flexible_config import get_config
from .base import UnifiedExpert, ExpertType, ExpertCapability, ExpertiseLevel
from .registry import get_global_registry

logger = logging.getLogger(__name__)


class DiscoveryMethod(Enum):
    """Methods for discovering potential experts"""
    API_ENDPOINT_SCAN = "api_endpoint_scan"
    CAPABILITY_REGISTRY = "capability_registry"
    HUMAN_WORKER_POOL = "human_worker_pool"
    AI_AGENT_DIRECTORY = "ai_agent_directory"
    PLUGIN_SYSTEM = "plugin_system"
    PEER_RECOMMENDATION = "peer_recommendation"


class ExpertStatus(Enum):
    """Status of discovered experts in the evaluation pipeline"""
    DISCOVERED = "discovered"
    EVALUATING = "evaluating"
    TESTING = "testing"
    QUALIFIED = "qualified"
    INTEGRATED = "integrated"
    REJECTED = "rejected"
    MONITORING = "monitoring"
    DEPRECATED = "deprecated"


@dataclass
class DiscoveredExpert:
    """Information about a discovered potential expert"""
    discovery_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    discovery_method: DiscoveryMethod = DiscoveryMethod.API_ENDPOINT_SCAN

    # Basic information
    name: str = ""
    description: str = ""
    endpoint_url: Optional[str] = None
    contact_info: Dict[str, str] = field(default_factory=dict)

    # Capability claims
    claimed_capabilities: List[str] = field(default_factory=list)
    claimed_domains: List[str] = field(default_factory=list)
    claimed_expert_type: Optional[str] = None

    # Discovery metadata
    discovered_at: datetime = field(default_factory=datetime.now)
    discovery_confidence: float = 0.5
    discovery_context: Dict[str, Any] = field(default_factory=dict)

    # Evaluation status
    status: ExpertStatus = ExpertStatus.DISCOVERED
    evaluation_results: Dict[str, Any] = field(default_factory=dict)

    # Integration details
    integration_config: Dict[str, Any] = field(default_factory=dict)
    expert_instance: Optional[UnifiedExpert] = None


@dataclass
class EvaluationTest:
    """Test case for evaluating expert capabilities"""
    test_id: str
    test_name: str
    capability: ExpertCapability
    domain: str
    test_task: Dict[str, Any]
    expected_output_schema: Dict[str, Any]
    success_criteria: Dict[str, Any]
    timeout_seconds: int = 60
    max_retries: int = 2


@dataclass
class EvaluationResult:
    """Result of expert capability evaluation"""
    test_id: str
    expert_id: str
    success: bool
    confidence: float
    processing_time_ms: int
    output: Dict[str, Any]
    error_message: Optional[str] = None
    evaluation_metadata: Dict[str, Any] = field(default_factory=dict)


class BaseExpertDiscoverer(ABC):
    """Base class for expert discovery implementations"""

    @abstractmethod
    async def discover_experts(self, discovery_config: Dict[str, Any]) -> List[DiscoveredExpert]:
        """Discover potential experts using this method"""
        pass

    @abstractmethod
    def get_discovery_method(self) -> DiscoveryMethod:
        """Get the discovery method this discoverer implements"""
        pass


class APIEndpointDiscoverer(BaseExpertDiscoverer):
    """Discovers experts through API endpoint scanning"""

    def get_discovery_method(self) -> DiscoveryMethod:
        return DiscoveryMethod.API_ENDPOINT_SCAN

    async def discover_experts(self, discovery_config: Dict[str, Any]) -> List[DiscoveredExpert]:
        """Scan for API endpoints that might be experts"""

        endpoints = discovery_config.get("endpoints", [])
        discovered = []

        for endpoint in endpoints:
            try:
                # Basic endpoint health check
                health_response = await self._check_endpoint_health(endpoint)

                if health_response.get("healthy", False):
                    # Try to extract capability information
                    capabilities = await self._extract_capabilities(endpoint)

                    discovered_expert = DiscoveredExpert(
                        name=f"API Expert {endpoint.split('/')[-1]}",
                        description=f"Auto-discovered API endpoint at {endpoint}",
                        endpoint_url=endpoint,
                        discovery_method=self.get_discovery_method(),
                        claimed_capabilities=capabilities.get("capabilities", []),
                        claimed_domains=capabilities.get("domains", []),
                        claimed_expert_type=capabilities.get("expert_type", "unknown"),
                        discovery_confidence=capabilities.get("confidence", 0.6),
                        discovery_context={"endpoint": endpoint, "health": health_response}
                    )

                    discovered.append(discovered_expert)

            except Exception as e:
                logger.warning(f"Failed to discover expert at {endpoint}: {e}")

        return discovered

    async def _check_endpoint_health(self, endpoint: str) -> Dict[str, Any]:
        """Check if endpoint is healthy and responsive"""
        # Simulate health check - in practice would make HTTP request
        return {"healthy": True, "response_time_ms": 150}

    async def _extract_capabilities(self, endpoint: str) -> Dict[str, Any]:
        """Extract capability information from endpoint"""
        # Simulate capability extraction - in practice would call /capabilities endpoint
        return {
            "capabilities": ["text_analysis", "classification"],
            "domains": ["general"],
            "expert_type": "content_processing",
            "confidence": 0.7
        }


class HumanWorkerDiscoverer(BaseExpertDiscoverer):
    """Discovers human workers from worker pools"""

    def get_discovery_method(self) -> DiscoveryMethod:
        return DiscoveryMethod.HUMAN_WORKER_POOL

    async def discover_experts(self, discovery_config: Dict[str, Any]) -> List[DiscoveredExpert]:
        """Discover available human workers"""

        worker_pools = discovery_config.get("worker_pools", [])
        discovered = []

        for pool_config in worker_pools:
            workers = await self._query_worker_pool(pool_config)

            for worker in workers:
                discovered_expert = DiscoveredExpert(
                    name=worker.get("name", f"Human Worker {worker.get('id', 'unknown')}"),
                    description=worker.get("description", "Human crowd worker"),
                    discovery_method=self.get_discovery_method(),
                    claimed_capabilities=worker.get("skills", []),
                    claimed_domains=worker.get("domains", []),
                    claimed_expert_type="human",
                    discovery_confidence=worker.get("reliability_score", 0.7),
                    contact_info={"worker_id": worker.get("id"), "pool": pool_config.get("name")},
                    discovery_context={"worker_data": worker, "pool": pool_config}
                )

                discovered.append(discovered_expert)

        return discovered

    async def _query_worker_pool(self, pool_config: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Query worker pool for available workers"""
        # Simulate worker pool query - in practice would call worker pool API
        return [
            {
                "id": "worker_123",
                "name": "Data Analyst Expert",
                "skills": ["data_analysis", "accuracy_analysis"],
                "domains": ["quality", "annotation"],
                "reliability_score": 0.85,
                "hourly_rate": 25.00,
                "availability": "weekdays_9_5"
            }
        ]


class ExpertAutoDiscoverySystem:
    """
    Main auto-discovery system that coordinates expert discovery, evaluation, and integration.

    This system automatically manages the expert lifecycle without manual intervention.
    """

    def __init__(self, config: Dict[str, Any] = None):
        self.config = config or {}

        # Discovery configuration
        self.discovery_interval_hours = get_config("auto_discovery.interval_hours", default=24)
        self.max_concurrent_evaluations = get_config("auto_discovery.max_concurrent_evals", default=5)
        self.evaluation_timeout_minutes = get_config("auto_discovery.eval_timeout_minutes", default=30)

        # Quality thresholds
        self.min_success_rate = get_config("auto_discovery.min_success_rate", default=0.8)
        self.min_confidence = get_config("auto_discovery.min_confidence", default=0.7)
        self.min_test_coverage = get_config("auto_discovery.min_test_coverage", default=0.6)

        # Discoverers
        self.discoverers: Dict[DiscoveryMethod, BaseExpertDiscoverer] = {
            DiscoveryMethod.API_ENDPOINT_SCAN: APIEndpointDiscoverer(),
            DiscoveryMethod.HUMAN_WORKER_POOL: HumanWorkerDiscoverer(),
        }

        # State tracking
        self.discovered_experts: Dict[str, DiscoveredExpert] = {}
        self.evaluation_tests: List[EvaluationTest] = []
        self.last_discovery_run: Optional[datetime] = None

        # Integration tracking
        self.integration_success_rate = 0.0
        self.integrated_experts: Set[str] = set()

        # Initialize evaluation tests
        self._initialize_evaluation_tests()

    async def run_discovery_cycle(self) -> Dict[str, Any]:
        """
        Run a complete discovery cycle: discover, evaluate, integrate.

        Returns summary of cycle results.
        """

        logger.info("Starting expert auto-discovery cycle")
        cycle_start = datetime.now()

        # Phase 1: Discovery
        discovery_results = await self._run_discovery_phase()

        # Phase 2: Evaluation
        evaluation_results = await self._run_evaluation_phase()

        # Phase 3: Integration
        integration_results = await self._run_integration_phase()

        # Phase 4: Cleanup
        cleanup_results = await self._run_cleanup_phase()

        cycle_duration = (datetime.now() - cycle_start).total_seconds()
        self.last_discovery_run = datetime.now()

        cycle_summary = {
            "cycle_duration_seconds": cycle_duration,
            "discovery": discovery_results,
            "evaluation": evaluation_results,
            "integration": integration_results,
            "cleanup": cleanup_results,
            "total_experts_discovered": len(self.discovered_experts),
            "total_experts_integrated": len(self.integrated_experts)
        }

        logger.info(f"Discovery cycle completed in {cycle_duration:.2f}s: "
                   f"{discovery_results['new_experts']} discovered, "
                   f"{integration_results['newly_integrated']} integrated")

        return cycle_summary

    async def _run_discovery_phase(self) -> Dict[str, Any]:
        """Run discovery phase - find new potential experts"""

        logger.info("Running discovery phase")

        discovery_config = self.config.get("discovery", {})
        all_discovered = []

        # Run each discoverer
        for method, discoverer in self.discoverers.items():
            method_config = discovery_config.get(method.value, {})

            if method_config.get("enabled", True):
                try:
                    discovered = await discoverer.discover_experts(method_config)
                    all_discovered.extend(discovered)
                    logger.info(f"{method.value} discovered {len(discovered)} potential experts")

                except Exception as e:
                    logger.error(f"Discovery method {method.value} failed: {e}")

        # Deduplicate and add to tracking
        new_experts = 0
        for expert in all_discovered:
            expert_hash = self._calculate_expert_hash(expert)

            if expert_hash not in self.discovered_experts:
                self.discovered_experts[expert_hash] = expert
                new_experts += 1

        return {
            "total_discovered": len(all_discovered),
            "new_experts": new_experts,
            "methods_used": list(self.discoverers.keys()),
            "discovery_methods": {
                method.value: len([e for e in all_discovered if e.discovery_method == method])
                for method in self.discoverers.keys()
            }
        }

    async def _run_evaluation_phase(self) -> Dict[str, Any]:
        """Run evaluation phase - test discovered experts"""

        logger.info("Running evaluation phase")

        # Get experts that need evaluation
        candidates = [
            expert for expert in self.discovered_experts.values()
            if expert.status == ExpertStatus.DISCOVERED
        ]

        evaluation_results = []

        # Limit concurrent evaluations
        semaphore = asyncio.Semaphore(self.max_concurrent_evaluations)

        async def evaluate_expert(expert: DiscoveredExpert):
            async with semaphore:
                return await self._evaluate_expert(expert)

        # Run evaluations concurrently
        if candidates:
            evaluation_tasks = [evaluate_expert(expert) for expert in candidates]
            evaluation_results = await asyncio.gather(*evaluation_tasks, return_exceptions=True)

        # Process results
        successful_evaluations = 0
        qualified_experts = 0

        for i, result in enumerate(evaluation_results):
            if isinstance(result, Exception):
                logger.error(f"Evaluation failed for expert {candidates[i].name}: {result}")
                candidates[i].status = ExpertStatus.REJECTED
            else:
                successful_evaluations += 1
                if result.get("qualified", False):
                    qualified_experts += 1
                    candidates[i].status = ExpertStatus.QUALIFIED
                else:
                    candidates[i].status = ExpertStatus.REJECTED

                candidates[i].evaluation_results = result

        return {
            "candidates_evaluated": len(candidates),
            "successful_evaluations": successful_evaluations,
            "qualified_experts": qualified_experts,
            "qualification_rate": qualified_experts / max(1, successful_evaluations)
        }

    async def _evaluate_expert(self, expert: DiscoveredExpert) -> Dict[str, Any]:
        """Evaluate a single expert's capabilities"""

        logger.info(f"Evaluating expert: {expert.name}")
        expert.status = ExpertStatus.EVALUATING

        # Select relevant tests based on claimed capabilities
        relevant_tests = self._select_relevant_tests(expert)

        if not relevant_tests:
            return {
                "qualified": False,
                "reason": "No relevant tests found for claimed capabilities",
                "test_results": []
            }

        # Run tests
        test_results = []

        for test in relevant_tests:
            try:
                result = await self._run_evaluation_test(expert, test)
                test_results.append(result)

            except asyncio.TimeoutError:
                test_results.append(EvaluationResult(
                    test_id=test.test_id,
                    expert_id=expert.discovery_id,
                    success=False,
                    confidence=0.0,
                    processing_time_ms=test.timeout_seconds * 1000,
                    output={},
                    error_message="Test timeout"
                ))
            except Exception as e:
                test_results.append(EvaluationResult(
                    test_id=test.test_id,
                    expert_id=expert.discovery_id,
                    success=False,
                    confidence=0.0,
                    processing_time_ms=0,
                    output={},
                    error_message=str(e)
                ))

        # Analyze results
        analysis = self._analyze_test_results(test_results)

        # Determine qualification
        qualified = (
            analysis["success_rate"] >= self.min_success_rate and
            analysis["avg_confidence"] >= self.min_confidence and
            analysis["test_coverage"] >= self.min_test_coverage
        )

        return {
            "qualified": qualified,
            "test_results": [
                {
                    "test_id": r.test_id,
                    "success": r.success,
                    "confidence": r.confidence,
                    "processing_time_ms": r.processing_time_ms,
                    "error": r.error_message
                }
                for r in test_results
            ],
            "analysis": analysis,
            "qualification_criteria": {
                "min_success_rate": self.min_success_rate,
                "min_confidence": self.min_confidence,
                "min_test_coverage": self.min_test_coverage
            }
        }

    async def _run_integration_phase(self) -> Dict[str, Any]:
        """Run integration phase - integrate qualified experts"""

        logger.info("Running integration phase")

        # Get qualified experts that haven't been integrated
        qualified_experts = [
            expert for expert in self.discovered_experts.values()
            if expert.status == ExpertStatus.QUALIFIED
        ]

        newly_integrated = 0
        integration_failures = 0

        for expert in qualified_experts:
            try:
                success = await self._integrate_expert(expert)
                if success:
                    newly_integrated += 1
                    expert.status = ExpertStatus.INTEGRATED
                    self.integrated_experts.add(expert.discovery_id)
                else:
                    integration_failures += 1
                    expert.status = ExpertStatus.REJECTED

            except Exception as e:
                logger.error(f"Integration failed for {expert.name}: {e}")
                integration_failures += 1
                expert.status = ExpertStatus.REJECTED

        # Update integration success rate
        total_attempts = newly_integrated + integration_failures
        if total_attempts > 0:
            self.integration_success_rate = newly_integrated / total_attempts

        return {
            "qualified_experts": len(qualified_experts),
            "newly_integrated": newly_integrated,
            "integration_failures": integration_failures,
            "integration_success_rate": self.integration_success_rate
        }

    async def _integrate_expert(self, discovered_expert: DiscoveredExpert) -> bool:
        """Integrate a qualified expert into the MoE system"""

        logger.info(f"Integrating expert: {discovered_expert.name}")

        try:
            # Create expert instance based on type
            expert_instance = await self._create_expert_instance(discovered_expert)

            if not expert_instance:
                logger.error(f"Failed to create expert instance for {discovered_expert.name}")
                return False

            # Register with expert registry
            registry = get_global_registry()
            success = registry.register_expert(expert_instance)

            if success:
                discovered_expert.expert_instance = expert_instance
                logger.info(f"Successfully integrated expert: {expert_instance.expert_id}")
                return True
            else:
                logger.error(f"Failed to register expert: {discovered_expert.name}")
                return False

        except Exception as e:
            logger.error(f"Expert integration failed: {e}")
            return False

    async def _create_expert_instance(self, discovered_expert: DiscoveredExpert) -> Optional[UnifiedExpert]:
        """Create an expert instance from discovered expert information"""

        # Determine expert type
        expert_type_map = {
            "quality_analysis": ExpertType.QUALITY_ANALYSIS,
            "guideline_intelligence": ExpertType.GUIDELINE_INTELLIGENCE,
            "validation": ExpertType.VALIDATION,
            "content_processing": ExpertType.CONTENT_PROCESSING,
            "human": ExpertType.QUALITY_ANALYSIS  # Default for human workers
        }

        expert_type = expert_type_map.get(
            discovered_expert.claimed_expert_type,
            ExpertType.CONTENT_PROCESSING
        )

        # Map capabilities
        capability_map = {
            "accuracy_analysis": ExpertCapability.ACCURACY_ANALYSIS,
            "text_analysis": ExpertCapability.TEXT_ANALYSIS,
            "classification": ExpertCapability.CLASSIFICATION,
            "data_analysis": ExpertCapability.ACCURACY_ANALYSIS,
        }

        capabilities = [
            capability_map.get(cap, ExpertCapability.TEXT_ANALYSIS)
            for cap in discovered_expert.claimed_capabilities
            if cap in capability_map
        ]

        # Create appropriate expert subclass
        if discovered_expert.discovery_method == DiscoveryMethod.API_ENDPOINT_SCAN:
            return await self._create_api_expert(discovered_expert, expert_type, capabilities)
        elif discovered_expert.discovery_method == DiscoveryMethod.HUMAN_WORKER_POOL:
            return await self._create_human_expert(discovered_expert, expert_type, capabilities)
        else:
            return await self._create_generic_expert(discovered_expert, expert_type, capabilities)

    async def _create_api_expert(self, discovered_expert: DiscoveredExpert, expert_type: ExpertType, capabilities: List[ExpertCapability]) -> Optional[UnifiedExpert]:
        """Create an API-based expert wrapper"""

        # This would create a wrapper that calls the API endpoint
        # For now, return a placeholder expert
        return None  # Placeholder - would implement API wrapper expert

    async def _create_human_expert(self, discovered_expert: DiscoveredExpert, expert_type: ExpertType, capabilities: List[ExpertCapability]) -> Optional[UnifiedExpert]:
        """Create a human worker expert wrapper"""

        # This would create a wrapper that manages human worker tasks
        # For now, return a placeholder expert
        return None  # Placeholder - would implement human worker wrapper expert

    async def _create_generic_expert(self, discovered_expert: DiscoveredExpert, expert_type: ExpertType, capabilities: List[ExpertCapability]) -> Optional[UnifiedExpert]:
        """Create a generic expert wrapper"""

        # This would create a generic wrapper expert
        # For now, return a placeholder expert
        return None  # Placeholder - would implement generic wrapper expert

    async def _run_cleanup_phase(self) -> Dict[str, Any]:
        """Run cleanup phase - remove deprecated experts and clean up state"""

        logger.info("Running cleanup phase")

        # Remove old rejected experts
        cutoff_date = datetime.now() - timedelta(days=7)
        old_rejected = [
            expert_id for expert_id, expert in self.discovered_experts.items()
            if expert.status == ExpertStatus.REJECTED and expert.discovered_at < cutoff_date
        ]

        for expert_id in old_rejected:
            del self.discovered_experts[expert_id]

        # Check integrated experts for deprecation
        deprecated_count = 0
        registry = get_global_registry()

        for expert_id in list(self.integrated_experts):
            expert = registry.get_expert(expert_id)
            if expert and self._should_deprecate_expert(expert):
                registry.unregister_expert(expert_id)
                self.integrated_experts.remove(expert_id)
                deprecated_count += 1

        return {
            "old_rejected_removed": len(old_rejected),
            "experts_deprecated": deprecated_count,
            "current_discovered": len(self.discovered_experts),
            "current_integrated": len(self.integrated_experts)
        }

    def _should_deprecate_expert(self, expert: UnifiedExpert) -> bool:
        """Check if an expert should be deprecated"""

        # Deprecate if performance is consistently poor
        if expert.metrics.total_tasks_processed >= 10:
            if expert.metrics.success_rate < 0.3 or expert.get_performance_score() < 0.2:
                return True

        # Deprecate if not used recently
        if expert.metrics.total_tasks_processed == 0:
            # Check how long since integration - if > 30 days and no tasks, deprecate
            return True  # Simplified - would check actual integration date

        return False

    def _initialize_evaluation_tests(self) -> None:
        """Initialize standard evaluation tests for different capabilities"""

        # Accuracy analysis test
        self.evaluation_tests.append(EvaluationTest(
            test_id="accuracy_basic",
            test_name="Basic Accuracy Analysis",
            capability=ExpertCapability.ACCURACY_ANALYSIS,
            domain="general",
            test_task={
                "type": "accuracy_analysis",
                "data": {
                    "annotations": [{"label": "A", "confidence": 0.9}],
                    "ground_truth": [{"label": "A"}]
                }
            },
            expected_output_schema={
                "type": "object",
                "properties": {
                    "accuracy_score": {"type": "number"},
                    "analysis": {"type": "object"}
                }
            },
            success_criteria={
                "has_accuracy_score": True,
                "response_time_ms": 5000,
                "confidence_threshold": 0.7
            }
        ))

        # Text analysis test
        self.evaluation_tests.append(EvaluationTest(
            test_id="text_basic",
            test_name="Basic Text Analysis",
            capability=ExpertCapability.TEXT_ANALYSIS,
            domain="general",
            test_task={
                "type": "text_analysis",
                "data": {
                    "text": "This is a sample text for analysis."
                }
            },
            expected_output_schema={
                "type": "object",
                "properties": {
                    "analysis": {"type": "object"},
                    "features": {"type": "array"}
                }
            },
            success_criteria={
                "has_analysis": True,
                "response_time_ms": 3000,
                "confidence_threshold": 0.6
            }
        ))

    def _select_relevant_tests(self, expert: DiscoveredExpert) -> List[EvaluationTest]:
        """Select evaluation tests relevant to expert's claimed capabilities"""

        relevant_tests = []

        for test in self.evaluation_tests:
            # Check if expert claims this capability
            if any(cap in test.capability.value for cap in expert.claimed_capabilities):
                relevant_tests.append(test)

            # Check domain match
            if test.domain in expert.claimed_domains or test.domain == "general":
                if test not in relevant_tests:
                    relevant_tests.append(test)

        return relevant_tests

    async def _run_evaluation_test(self, expert: DiscoveredExpert, test: EvaluationTest) -> EvaluationResult:
        """Run a single evaluation test against an expert"""

        start_time = datetime.now()

        try:
            # Simulate test execution - in practice would call expert's process method
            await asyncio.sleep(0.1)  # Simulate processing time

            # Simulate successful test result
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            result = EvaluationResult(
                test_id=test.test_id,
                expert_id=expert.discovery_id,
                success=True,
                confidence=0.8,
                processing_time_ms=int(processing_time),
                output={"test_result": "success", "analysis": {"score": 0.85}},
                evaluation_metadata={"test_name": test.test_name}
            )

            return result

        except Exception as e:
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            return EvaluationResult(
                test_id=test.test_id,
                expert_id=expert.discovery_id,
                success=False,
                confidence=0.0,
                processing_time_ms=int(processing_time),
                output={},
                error_message=str(e)
            )

    def _analyze_test_results(self, test_results: List[EvaluationResult]) -> Dict[str, Any]:
        """Analyze test results to determine expert qualification"""

        if not test_results:
            return {
                "success_rate": 0.0,
                "avg_confidence": 0.0,
                "avg_processing_time": 0.0,
                "test_coverage": 0.0,
                "error_rate": 1.0
            }

        successful_tests = [r for r in test_results if r.success]

        success_rate = len(successful_tests) / len(test_results)
        avg_confidence = sum(r.confidence for r in successful_tests) / max(1, len(successful_tests))
        avg_processing_time = sum(r.processing_time_ms for r in test_results) / len(test_results)
        test_coverage = len(test_results) / len(self.evaluation_tests)
        error_rate = sum(1 for r in test_results if r.error_message) / len(test_results)

        return {
            "success_rate": success_rate,
            "avg_confidence": avg_confidence,
            "avg_processing_time": avg_processing_time,
            "test_coverage": test_coverage,
            "error_rate": error_rate,
            "total_tests": len(test_results),
            "successful_tests": len(successful_tests)
        }

    def _calculate_expert_hash(self, expert: DiscoveredExpert) -> str:
        """Calculate unique hash for expert to avoid duplicates"""

        hash_data = {
            "name": expert.name,
            "endpoint": expert.endpoint_url,
            "capabilities": sorted(expert.claimed_capabilities),
            "contact": expert.contact_info.get("worker_id") or expert.contact_info.get("email", "")
        }

        hash_string = json.dumps(hash_data, sort_keys=True)
        return hashlib.md5(hash_string.encode()).hexdigest()

    def get_discovery_statistics(self) -> Dict[str, Any]:
        """Get statistics about the auto-discovery system"""

        status_counts = {}
        for status in ExpertStatus:
            status_counts[status.value] = len([
                e for e in self.discovered_experts.values() if e.status == status
            ])

        discovery_method_counts = {}
        for method in DiscoveryMethod:
            discovery_method_counts[method.value] = len([
                e for e in self.discovered_experts.values() if e.discovery_method == method
            ])

        return {
            "total_discovered": len(self.discovered_experts),
            "total_integrated": len(self.integrated_experts),
            "status_breakdown": status_counts,
            "discovery_method_breakdown": discovery_method_counts,
            "integration_success_rate": self.integration_success_rate,
            "last_discovery_run": self.last_discovery_run.isoformat() if self.last_discovery_run else None,
            "evaluation_tests_available": len(self.evaluation_tests),
            "discoverers_registered": len(self.discoverers)
        }


# Global auto-discovery system instance
_global_auto_discovery = None


def get_auto_discovery_system() -> ExpertAutoDiscoverySystem:
    """Get the global auto-discovery system instance"""
    global _global_auto_discovery
    if _global_auto_discovery is None:
        _global_auto_discovery = ExpertAutoDiscoverySystem()
    return _global_auto_discovery


async def run_auto_discovery() -> Dict[str, Any]:
    """Run auto-discovery cycle using global instance"""
    return await get_auto_discovery_system().run_discovery_cycle()