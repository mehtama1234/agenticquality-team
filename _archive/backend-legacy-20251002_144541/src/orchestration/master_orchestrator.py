"""
Master Orchestrator - Top-Level System Coordinator
==================================================

The master orchestrator coordinates the entire agentic quality system:
1. Receives high-level requests (e.g., "analyze this guideline")
2. Routes to appropriate agent clusters via Domain-Aware Router
3. Coordinates between multiple clusters (guideline analysis + quality automation + workflow)
4. Synthesizes final results from all subsystems
5. Manages cross-cluster learning and optimization

This is the main entry point for the entire backend-moe system.
"""

from typing import Dict, Any, List, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime
import asyncio
import json

from ..contracts.base_contract import AgentContract
from ..memory.memory_manager import MemoryManager
from ..reasoning.meta_reasoning import MetaReasoningEngine, ReasoningTracker
from .domain_aware_router import DomainAwareRouterForIntelligentExpertCoordination as DomainAwareRouterForClusterCoordination
# ✅ FIXED: Import from migrated unified backend-moe system
from backend_moe.experts.guideline_intelligence.orchestrator import GuidelineIntelligenceOrchestrator

# Legacy alias for compatibility during transition
GuidelineIntelligenceOrchestratorForComprehensiveAnalysis = GuidelineIntelligenceOrchestrator


@dataclass
class SystemRequest:
    """High-level system request"""
    request_id: str
    request_type: str  # analyze_guideline, quality_automation, workflow_generation
    input_data: Dict[str, Any]
    domain: str
    priority: str  # high, medium, low
    timeout_seconds: int
    context: Dict[str, Any]


@dataclass
class ClusterResult:
    """Result from an agent cluster"""
    cluster_name: str
    cluster_type: str
    success: bool
    output: Dict[str, Any]
    confidence: float
    processing_time_ms: int
    agents_used: List[str]
    reasoning: str


@dataclass
class SystemResponse:
    """Complete system response"""
    request_id: str
    success: bool
    domain: str
    cluster_results: List[ClusterResult]
    synthesized_result: Dict[str, Any]
    overall_confidence: float
    total_processing_time_ms: int
    recommendations: List[str]
    requires_human_review: bool
    review_reasons: List[str]


class MasterOrchestratorForAgenticQualitySystem(AgentContract):
    """
    Master Orchestrator - Top-level coordinator for the entire agentic quality system

    This orchestrator:
    1. Routes high-level requests to appropriate cluster orchestrators
    2. Coordinates between guideline intelligence, quality automation, and workflow clusters
    3. Synthesizes results from multiple clusters into unified responses
    4. Manages system-wide learning and optimization
    5. Provides the main API interface for the backend-moe system
    """

    def __init__(self):
        super().__init__()
        self.agent_type = "Master_Orchestrator"
        self.capabilities = [
            "system_wide_coordination",
            "multi_cluster_orchestration",
            "domain_aware_routing",
            "result_synthesis",
            "cross_cluster_learning",
            "system_optimization"
        ]
        self.input_types = ["system_request", "guideline_document", "quality_requirements"]
        self.output_types = ["system_response", "multi_cluster_analysis", "optimization_report"]

        # Initialize subsystem components
        self.router = None
        self.cluster_orchestrators = {}
        self._initialize_system_components()

        # Request type to cluster mapping
        self.request_cluster_mapping = {
            "analyze_guideline": ["guideline_intelligence"],
            "quality_automation": ["guideline_intelligence", "quality_automation"],
            "workflow_generation": ["guideline_intelligence", "quality_automation", "workflow_generation"],
            "full_analysis": ["guideline_intelligence", "quality_automation", "workflow_generation"],
            "compliance_check": ["guideline_intelligence", "quality_automation"],
            "format_validation": ["quality_automation"]
        }

        # Domain-specific cluster priorities from project analysis
        self.domain_cluster_priorities = {
            "entertainment": {
                "primary": ["guideline_intelligence"],
                "secondary": ["quality_automation"],
                "optional": ["workflow_generation"]
            },
            "medical": {
                "primary": ["guideline_intelligence", "quality_automation"],
                "secondary": ["workflow_generation"],
                "optional": []
            },
            "legal": {
                "primary": ["guideline_intelligence", "quality_automation"],
                "secondary": ["workflow_generation"],
                "optional": []
            },
            "general": {
                "primary": ["guideline_intelligence"],
                "secondary": ["quality_automation"],
                "optional": ["workflow_generation"]
            }
        }

    def _initialize_system_components(self):
        """Initialize router and cluster orchestrators"""

        try:
            # Initialize domain-aware router
            self.router = DomainAwareRouterForClusterCoordination()

            # Initialize cluster orchestrators
            self.cluster_orchestrators = {
                "guideline_intelligence": GuidelineIntelligenceOrchestratorForComprehensiveAnalysis()
                # TODO: Add quality_automation and workflow_generation orchestrators when built
            }

        except Exception as e:
            print(f"Warning: Error initializing system components: {e}")

    async def executeTask(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute high-level system request"""

        # Convert input to SystemRequest
        system_request = self._parse_system_request(input_data)

        if not system_request:
            return {
                "success": False,
                "error": "Invalid system request format",
                "response": None
            }

        # Start system-wide reasoning tracking
        reasoning_steps = []

        try:
            # Step 1: Analyze request and determine required clusters
            reasoning_steps.append(f"Analyzing {system_request.request_type} request for {system_request.domain} domain...")
            required_clusters = await self._determine_required_clusters(system_request)

            # Step 2: Route request to appropriate clusters via domain-aware router
            reasoning_steps.append(f"Routing to {len(required_clusters)} clusters: {required_clusters}")
            cluster_routing = await self._route_to_clusters(system_request, required_clusters)

            # Step 3: Execute clusters in parallel with priority ordering
            reasoning_steps.append("Executing cluster orchestrators in parallel...")
            cluster_results = await self._execute_clusters_parallel(system_request, cluster_routing)

            # Step 4: Synthesize results from all clusters
            reasoning_steps.append("Synthesizing multi-cluster results...")
            synthesized_result = await self._synthesize_cluster_results(
                cluster_results, system_request
            )

            # Step 5: Generate system-wide recommendations
            reasoning_steps.append("Generating system-wide recommendations...")
            recommendations = await self._generate_system_recommendations(
                cluster_results, synthesized_result, system_request.domain
            )

            # Step 6: Determine human review requirements
            reasoning_steps.append("Evaluating human review requirements...")
            requires_review, review_reasons = await self._evaluate_human_review_needs(
                cluster_results, synthesized_result
            )

            # Step 7: Store system-wide learning
            reasoning_steps.append("Storing system-wide learning patterns...")
            await self._store_system_learning(
                system_request, cluster_results, synthesized_result
            )

            # Build system response
            total_processing_time = sum(result.processing_time_ms for result in cluster_results)

            system_response = SystemResponse(
                request_id=system_request.request_id,
                success=True,
                domain=system_request.domain,
                cluster_results=cluster_results,
                synthesized_result=synthesized_result,
                overall_confidence=self._calculate_system_confidence(cluster_results),
                total_processing_time_ms=total_processing_time,
                recommendations=recommendations,
                requires_human_review=requires_review,
                review_reasons=review_reasons
            )

            result = {
                "success": True,
                "request_id": system_request.request_id,
                "system_response": system_response.__dict__,
                "reasoning_steps": reasoning_steps,
                "clusters_executed": len(cluster_results),
                "system_timestamp": datetime.now().isoformat()
            }

            # System-wide meta-reasoning
            if hasattr(self, '_meta_reasoning_engine') and self._meta_reasoning_engine:
                meta_result = await self._meta_reasoning_engine.evaluate_decision(
                    decision_context="system_wide_orchestration",
                    input_data=input_data,
                    output_data=result,
                    confidence=system_response.overall_confidence
                )
                result["meta_reasoning"] = meta_result

            return result

        except Exception as e:
            return {
                "success": False,
                "error": f"System orchestration failed: {str(e)}",
                "response": None,
                "reasoning_steps": reasoning_steps
            }

    def _parse_system_request(self, input_data: Dict[str, Any]) -> Optional[SystemRequest]:
        """Parse input data into SystemRequest"""

        try:
            return SystemRequest(
                request_id=input_data.get("request_id", f"req_{datetime.now().strftime('%Y%m%d_%H%M%S')}"),
                request_type=input_data.get("request_type", "analyze_guideline"),
                input_data=input_data.get("data", input_data),
                domain=input_data.get("domain", "general"),
                priority=input_data.get("priority", "medium"),
                timeout_seconds=input_data.get("timeout_seconds", 300),
                context=input_data.get("context", {})
            )
        except Exception:
            return None

    async def _determine_required_clusters(self, system_request: SystemRequest) -> List[str]:
        """Determine which cluster orchestrators are needed for this request"""

        # Get base clusters for request type
        base_clusters = self.request_cluster_mapping.get(
            system_request.request_type,
            ["guideline_intelligence"]
        )

        # Apply domain-specific priorities
        domain_config = self.domain_cluster_priorities.get(
            system_request.domain,
            self.domain_cluster_priorities["general"]
        )

        # Filter clusters based on availability and domain priority
        required_clusters = []

        for cluster in base_clusters:
            if cluster in domain_config["primary"]:
                required_clusters.append(cluster)
            elif cluster in domain_config["secondary"] and system_request.priority in ["high", "medium"]:
                required_clusters.append(cluster)
            elif cluster in domain_config["optional"] and system_request.priority == "high":
                required_clusters.append(cluster)

        # Ensure at least guideline_intelligence is included
        if not required_clusters:
            required_clusters = ["guideline_intelligence"]

        return required_clusters

    async def _route_to_clusters(
        self,
        system_request: SystemRequest,
        required_clusters: List[str]
    ) -> Dict[str, Dict[str, Any]]:
        """Route request to clusters via domain-aware router"""

        cluster_routing = {}

        for cluster_name in required_clusters:
            if self.router:
                # Use router to determine optimal routing for this cluster
                routing_decision = await self.router.route_to_cluster(
                    cluster_name=cluster_name,
                    request_data=system_request.input_data,
                    domain=system_request.domain,
                    context=system_request.context
                )
                cluster_routing[cluster_name] = routing_decision
            else:
                # Fallback: direct routing
                cluster_routing[cluster_name] = {
                    "target_cluster": cluster_name,
                    "routing_method": "direct",
                    "confidence": 0.8
                }

        return cluster_routing

    async def _execute_clusters_parallel(
        self,
        system_request: SystemRequest,
        cluster_routing: Dict[str, Dict[str, Any]]
    ) -> List[ClusterResult]:
        """Execute cluster orchestrators in parallel"""

        cluster_tasks = []

        for cluster_name, routing_info in cluster_routing.items():
            if cluster_name in self.cluster_orchestrators:
                orchestrator = self.cluster_orchestrators[cluster_name]

                # Prepare cluster-specific input
                cluster_input = {
                    **system_request.input_data,
                    "domain": system_request.domain,
                    "request_context": system_request.context,
                    "routing_info": routing_info
                }

                # Create async task
                task = asyncio.create_task(
                    self._execute_single_cluster(
                        cluster_name,
                        orchestrator,
                        cluster_input,
                        system_request.timeout_seconds
                    )
                )
                cluster_tasks.append(task)

        # Execute all clusters in parallel
        if cluster_tasks:
            cluster_results = await asyncio.gather(*cluster_tasks, return_exceptions=True)

            # Convert exceptions to error results
            processed_results = []
            for i, result in enumerate(cluster_results):
                if isinstance(result, Exception):
                    cluster_name = list(cluster_routing.keys())[i]
                    error_result = ClusterResult(
                        cluster_name=cluster_name,
                        cluster_type=cluster_name,
                        success=False,
                        output={},
                        confidence=0.0,
                        processing_time_ms=0,
                        agents_used=[],
                        reasoning=f"Cluster execution failed: {str(result)}"
                    )
                    processed_results.append(error_result)
                else:
                    processed_results.append(result)

            return processed_results
        else:
            return []

    async def _execute_single_cluster(
        self,
        cluster_name: str,
        orchestrator: AgentContract,
        cluster_input: Dict[str, Any],
        timeout_seconds: int
    ) -> ClusterResult:
        """Execute a single cluster orchestrator"""

        start_time = datetime.now()

        try:
            # Execute cluster with timeout
            result = await asyncio.wait_for(
                orchestrator.executeTask(cluster_input),
                timeout=timeout_seconds
            )

            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            return ClusterResult(
                cluster_name=cluster_name,
                cluster_type=orchestrator.agent_type,
                success=result.get("success", False),
                output=result,
                confidence=result.get("confidence", 0.0),
                processing_time_ms=int(processing_time),
                agents_used=result.get("expert_results", []),
                reasoning=result.get("reasoning_steps", ["Cluster execution completed"])[-1]
                         if result.get("reasoning_steps") else "Cluster processing completed"
            )

        except asyncio.TimeoutError:
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            return ClusterResult(
                cluster_name=cluster_name,
                cluster_type=cluster_name,
                success=False,
                output={},
                confidence=0.0,
                processing_time_ms=int(processing_time),
                agents_used=[],
                reasoning=f"Cluster execution timed out after {timeout_seconds}s"
            )

        except Exception as e:
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            return ClusterResult(
                cluster_name=cluster_name,
                cluster_type=cluster_name,
                success=False,
                output={},
                confidence=0.0,
                processing_time_ms=int(processing_time),
                agents_used=[],
                reasoning=f"Cluster execution failed: {str(e)}"
            )

    async def _synthesize_cluster_results(
        self,
        cluster_results: List[ClusterResult],
        system_request: SystemRequest
    ) -> Dict[str, Any]:
        """Synthesize results from multiple clusters into unified result"""

        successful_results = [r for r in cluster_results if r.success]

        if not successful_results:
            return {
                "synthesis_success": False,
                "reason": "No clusters executed successfully",
                "cluster_failures": len(cluster_results)
            }

        # Extract results by cluster type
        synthesis = {
            "synthesis_success": True,
            "clusters_executed": len(cluster_results),
            "successful_clusters": len(successful_results),
            "guideline_intelligence": None,
            "quality_automation": None,
            "workflow_generation": None,
            "cross_cluster_insights": {}
        }

        # Organize results by cluster type
        for result in successful_results:
            if result.cluster_name == "guideline_intelligence":
                synthesis["guideline_intelligence"] = result.output.get("intelligence", {})
            elif result.cluster_name == "quality_automation":
                synthesis["quality_automation"] = result.output
            elif result.cluster_name == "workflow_generation":
                synthesis["workflow_generation"] = result.output

        # Generate cross-cluster insights
        if len(successful_results) > 1:
            synthesis["cross_cluster_insights"] = {
                "confidence_correlation": self._analyze_confidence_correlation(successful_results),
                "processing_time_analysis": self._analyze_processing_times(successful_results),
                "cluster_agreement": self._analyze_cluster_agreement(successful_results)
            }

        return synthesis

    def _calculate_system_confidence(self, cluster_results: List[ClusterResult]) -> float:
        """Calculate overall system confidence from cluster results"""

        successful_results = [r for r in cluster_results if r.success]

        if not successful_results:
            return 0.0

        # Weighted average based on cluster importance
        cluster_weights = {
            "guideline_intelligence": 0.4,
            "quality_automation": 0.3,
            "workflow_generation": 0.3
        }

        weighted_confidence = 0.0
        total_weight = 0.0

        for result in successful_results:
            weight = cluster_weights.get(result.cluster_name, 0.2)
            weighted_confidence += result.confidence * weight
            total_weight += weight

        if total_weight > 0:
            return weighted_confidence / total_weight
        else:
            return sum(r.confidence for r in successful_results) / len(successful_results)

    async def _generate_system_recommendations(
        self,
        cluster_results: List[ClusterResult],
        synthesized_result: Dict[str, Any],
        domain: str
    ) -> List[str]:
        """Generate system-wide recommendations"""

        recommendations = []

        # Check cluster execution success
        successful_clusters = [r for r in cluster_results if r.success]
        failed_clusters = [r for r in cluster_results if not r.success]

        if failed_clusters:
            recommendations.append(f"Consider retrying {len(failed_clusters)} failed cluster(s)")

        # Domain-specific system recommendations
        if domain == "entertainment":
            recommendations.extend([
                "Consider entity resolution for character-actor mappings",
                "Validate platform-specific formatting requirements",
                "Monitor for intent preservation in content rewrites"
            ])
        elif domain == "medical":
            recommendations.extend([
                "Ensure HIPAA compliance across all outputs",
                "Validate medical terminology precision",
                "Implement safety-critical quality gates"
            ])

        # Performance recommendations
        total_time = sum(r.processing_time_ms for r in cluster_results)
        if total_time > 30000:  # More than 30 seconds
            recommendations.append("Consider optimizing cluster execution for better performance")

        return recommendations

    async def _evaluate_human_review_needs(
        self,
        cluster_results: List[ClusterResult],
        synthesized_result: Dict[str, Any]
    ) -> Tuple[bool, List[str]]:
        """Evaluate if human review is needed"""

        review_reasons = []

        # Check cluster-level review requirements
        for result in cluster_results:
            if result.success and result.output.get("requires_human_review"):
                review_reasons.extend(result.output.get("review_reasons", []))

        # Check system-level conditions
        successful_results = [r for r in cluster_results if r.success]
        if len(successful_results) < len(cluster_results):
            review_reasons.append("Some clusters failed to execute")

        overall_confidence = self._calculate_system_confidence(cluster_results)
        if overall_confidence < 0.7:
            review_reasons.append("Overall system confidence below threshold")

        return len(review_reasons) > 0, review_reasons

    async def _store_system_learning(
        self,
        system_request: SystemRequest,
        cluster_results: List[ClusterResult],
        synthesized_result: Dict[str, Any]
    ):
        """Store system-wide learning patterns"""

        if not self._memory_manager:
            return

        learning_data = {
            "agent_type": "master_orchestrator",
            "request_type": system_request.request_type,
            "domain": system_request.domain,
            "timestamp": datetime.now().isoformat(),
            "cluster_performance": {
                r.cluster_name: {"success": r.success, "confidence": r.confidence, "time_ms": r.processing_time_ms}
                for r in cluster_results
            },
            "overall_confidence": self._calculate_system_confidence(cluster_results),
            "synthesis_success": synthesized_result.get("synthesis_success", False),
            "total_processing_time": sum(r.processing_time_ms for r in cluster_results)
        }

        await self._memory_manager.store(
            key=f"system_orchestration_{system_request.domain}_{datetime.now().strftime('%Y%m%d_%H%M')}",
            value=learning_data
        )

    def _analyze_confidence_correlation(self, results: List[ClusterResult]) -> Dict[str, Any]:
        """Analyze confidence correlation between clusters"""

        confidences = [r.confidence for r in results]

        return {
            "average_confidence": sum(confidences) / len(confidences),
            "confidence_variance": sum((c - sum(confidences)/len(confidences))**2 for c in confidences) / len(confidences),
            "cluster_agreement": "high" if max(confidences) - min(confidences) < 0.2 else "low"
        }

    def _analyze_processing_times(self, results: List[ClusterResult]) -> Dict[str, Any]:
        """Analyze processing time patterns"""

        times = [r.processing_time_ms for r in results]

        return {
            "total_time_ms": sum(times),
            "average_time_ms": sum(times) / len(times),
            "slowest_cluster": max(results, key=lambda x: x.processing_time_ms).cluster_name,
            "fastest_cluster": min(results, key=lambda x: x.processing_time_ms).cluster_name
        }

    def _analyze_cluster_agreement(self, results: List[ClusterResult]) -> Dict[str, Any]:
        """Analyze agreement between clusters"""

        return {
            "all_successful": all(r.success for r in results),
            "confidence_spread": max(r.confidence for r in results) - min(r.confidence for r in results),
            "consensus_level": "high" if all(r.confidence > 0.7 for r in results) else "medium"
        }

    async def explainReasoning(self) -> Dict[str, Any]:
        """Explain the master orchestrator's reasoning process"""

        return {
            "agent_perspective": "Master System Orchestrator",
            "coordination_scope": "Entire agentic quality system",
            "cluster_types": list(self.cluster_orchestrators.keys()),
            "routing_strategy": "Domain-aware cluster selection with priority ordering",
            "synthesis_method": "Multi-cluster result integration with cross-cluster insights",
            "supported_request_types": list(self.request_cluster_mapping.keys()),
            "confidence_factors": [
                "Individual cluster confidence scores",
                "Cluster execution success rates",
                "Cross-cluster agreement analysis",
                "Domain-specific validation"
            ],
            "learning_capabilities": [
                "System-wide performance optimization",
                "Cluster coordination improvement",
                "Domain-specific routing enhancement",
                "Cross-cluster pattern recognition"
            ]
        }

    def getCapabilities(self) -> List[str]:
        """Return master orchestrator capabilities"""
        return self.capabilities

    def getInputTypes(self) -> List[str]:
        """Return supported input types"""
        return self.input_types

    def getOutputTypes(self) -> List[str]:
        """Return generated output types"""
        return self.output_types