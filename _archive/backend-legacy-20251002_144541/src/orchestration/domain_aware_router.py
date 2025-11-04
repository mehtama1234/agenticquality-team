"""
Domain-Aware Router - Intelligent Cluster Routing
================================================

Routes requests to appropriate agent clusters based on:
1. Domain classification (entertainment ≠ medical ≠ legal)
2. Request complexity analysis
3. Historical performance patterns
4. Resource availability and load balancing

This router sits between Master Orchestrator and individual cluster orchestrators.
"""

from typing import Dict, Any, List, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime
import asyncio

from ..contracts.base_contract import AgentContract
from ..memory.memory_manager import MemoryManager
from ..reasoning.meta_reasoning import MetaReasoningEngine, ReasoningTracker


@dataclass
class RoutingDecision:
    """Router decision for cluster routing"""
    target_cluster: str
    routing_method: str  # direct, load_balanced, fallback
    confidence: float
    reasoning: str
    alternative_clusters: List[str]
    estimated_processing_time: int
    resource_requirements: Dict[str, Any]


@dataclass
class ClusterStatus:
    """Status information for a cluster"""
    cluster_name: str
    availability: str  # available, busy, offline
    current_load: float  # 0.0 to 1.0
    average_response_time: int  # milliseconds
    success_rate: float  # 0.0 to 1.0
    last_updated: datetime


class DomainAwareRouterForIntelligentExpertCoordination(AgentContract):
    """
    Domain-Aware Router - Routes requests to optimal agent clusters

    This router provides intelligent routing by:
    - Analyzing domain characteristics (entertainment vs medical vs legal)
    - Evaluating request complexity and requirements
    - Monitoring cluster performance and availability
    - Learning from routing success/failure patterns
    - Load balancing across available clusters
    """

    def __init__(self):
        super().__init__()
        self.agent_type = "Domain_Aware_Router"
        self.capabilities = [
            "domain_classification",
            "cluster_routing",
            "load_balancing",
            "performance_monitoring",
            "routing_optimization",
            "fallback_management"
        ]
        self.input_types = ["routing_request", "cluster_request", "system_request"]
        self.output_types = ["routing_decision", "cluster_selection", "routing_analysis"]

        # Domain-specific routing configurations from project analysis
        self.domain_routing_config = {
            "entertainment": {
                "primary_clusters": ["guideline_intelligence"],
                "secondary_clusters": ["quality_automation"],
                "required_capabilities": ["entity_resolution", "intent_preservation", "platform_formatting"],
                "complexity_factors": ["character_actor_mapping", "platform_variants", "content_personalization"],
                "expected_error_patterns": ["entity_confusion", "intent_loss", "format_differences"],
                "processing_priority": "medium",
                "timeout_multiplier": 1.0
            },
            "medical": {
                "primary_clusters": ["guideline_intelligence", "quality_automation"],
                "secondary_clusters": ["workflow_generation"],
                "required_capabilities": ["compliance_validation", "terminology_precision", "safety_checks"],
                "complexity_factors": ["regulatory_compliance", "safety_critical", "terminology_validation"],
                "expected_error_patterns": ["compliance_violations", "terminology_errors", "safety_issues"],
                "processing_priority": "high",
                "timeout_multiplier": 1.5
            },
            "legal": {
                "primary_clusters": ["guideline_intelligence", "quality_automation"],
                "secondary_clusters": ["workflow_generation"],
                "required_capabilities": ["legal_precision", "compliance_checking", "jurisdictional_validation"],
                "complexity_factors": ["legal_precision", "multi_jurisdiction", "compliance_critical"],
                "expected_error_patterns": ["legal_imprecision", "jurisdictional_conflicts", "compliance_gaps"],
                "processing_priority": "high",
                "timeout_multiplier": 1.3
            },
            "financial": {
                "primary_clusters": ["guideline_intelligence", "quality_automation"],
                "secondary_clusters": ["workflow_generation"],
                "required_capabilities": ["financial_accuracy", "regulatory_compliance", "risk_assessment"],
                "complexity_factors": ["financial_precision", "regulatory_requirements", "risk_calculations"],
                "expected_error_patterns": ["calculation_errors", "regulatory_violations", "risk_miscalculation"],
                "processing_priority": "high",
                "timeout_multiplier": 1.4
            },
            "general": {
                "primary_clusters": ["guideline_intelligence"],
                "secondary_clusters": ["quality_automation"],
                "required_capabilities": ["basic_analysis", "format_validation"],
                "complexity_factors": ["text_analysis", "format_validation"],
                "expected_error_patterns": ["format_errors", "basic_validation_issues"],
                "processing_priority": "medium",
                "timeout_multiplier": 1.0
            }
        }

        # Cluster capability mapping
        self.cluster_capabilities = {
            "guideline_intelligence": [
                "requirement_extraction", "quality_analysis", "domain_classification",
                "entity_resolution", "intent_preservation", "format_validation"
            ],
            "quality_automation": [
                "compliance_validation", "rubric_extraction", "quality_gates",
                "error_detection", "format_checking", "validation_automation"
            ],
            "workflow_generation": [
                "workflow_creation", "stage_identification", "agent_assignment",
                "human_touchpoints", "quality_gates_insertion", "optimization"
            ]
        }

        # Cluster status tracking
        self.cluster_status = {}
        self._initialize_cluster_status()

        # Routing performance history
        self.routing_history = []

        # Load balancing weights
        self.load_balancing_weights = {
            "response_time": 0.3,
            "success_rate": 0.4,
            "current_load": 0.2,
            "capability_match": 0.1
        }

    def _initialize_cluster_status(self):
        """Initialize cluster status tracking"""

        for cluster_name in self.cluster_capabilities.keys():
            self.cluster_status[cluster_name] = ClusterStatus(
                cluster_name=cluster_name,
                availability="available",
                current_load=0.0,
                average_response_time=1000,  # 1 second default
                success_rate=0.8,
                last_updated=datetime.now()
            )

    async def executeTask(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute routing decision for cluster coordination"""

        # Input validation
        if not input_data:
            return {
                "success": False,
                "error": "Missing routing request data",
                "routing_decision": None
            }

        request_data = input_data.get("request_data", input_data)
        cluster_name = input_data.get("cluster_name")
        domain = input_data.get("domain", "general")
        context = input_data.get("context", {})

        # Start routing reasoning
        reasoning_steps = []

        try:
            # Step 1: Analyze domain and request requirements
            reasoning_steps.append(f"Analyzing {domain} domain routing requirements...")
            domain_requirements = await self._analyze_domain_requirements(request_data, domain)

            # Step 2: Evaluate cluster capabilities and availability
            reasoning_steps.append("Evaluating cluster capabilities and availability...")
            available_clusters = await self._evaluate_cluster_availability(domain_requirements)

            # Step 3: Calculate routing scores for each viable cluster
            reasoning_steps.append("Calculating routing scores for viable clusters...")
            routing_scores = await self._calculate_routing_scores(
                available_clusters, domain_requirements, domain
            )

            # Step 4: Select optimal cluster with load balancing
            reasoning_steps.append("Selecting optimal cluster with load balancing...")
            optimal_routing = await self._select_optimal_cluster(
                routing_scores, cluster_name, domain_requirements
            )

            # Step 5: Generate fallback options
            reasoning_steps.append("Generating fallback routing options...")
            fallback_options = await self._generate_fallback_options(
                routing_scores, optimal_routing.target_cluster
            )

            # Step 6: Store routing decision for learning
            reasoning_steps.append("Storing routing decision for performance learning...")
            await self._store_routing_decision(
                domain, optimal_routing, domain_requirements, context
            )

            result = {
                "success": True,
                "routing_decision": optimal_routing.__dict__,
                "domain_analysis": domain_requirements,
                "available_clusters": [cluster.cluster_name for cluster in available_clusters],
                "routing_scores": routing_scores,
                "fallback_options": [option.__dict__ for option in fallback_options],
                "reasoning_steps": reasoning_steps,
                "routing_timestamp": datetime.now().isoformat()
            }

            # Meta-reasoning on routing decision
            if hasattr(self, '_meta_reasoning_engine') and self._meta_reasoning_engine:
                meta_result = await self._meta_reasoning_engine.evaluate_decision(
                    decision_context="cluster_routing_decision",
                    input_data=input_data,
                    output_data=result,
                    confidence=optimal_routing.confidence
                )
                result["meta_reasoning"] = meta_result

            return result

        except Exception as e:
            return {
                "success": False,
                "error": f"Routing decision failed: {str(e)}",
                "routing_decision": None,
                "reasoning_steps": reasoning_steps
            }

    async def route_to_cluster(
        self,
        cluster_name: str,
        request_data: Dict[str, Any],
        domain: str,
        context: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Convenience method for Master Orchestrator to route to specific cluster"""

        routing_input = {
            "cluster_name": cluster_name,
            "request_data": request_data,
            "domain": domain,
            "context": context
        }

        result = await self.executeTask(routing_input)

        if result.get("success"):
            return result["routing_decision"]
        else:
            # Fallback routing decision
            return {
                "target_cluster": cluster_name,
                "routing_method": "fallback",
                "confidence": 0.5,
                "reasoning": f"Fallback routing due to error: {result.get('error')}",
                "alternative_clusters": [],
                "estimated_processing_time": 5000,
                "resource_requirements": {}
            }

    async def _analyze_domain_requirements(self, request_data: Dict[str, Any], domain: str) -> Dict[str, Any]:
        """Analyze domain-specific requirements for routing"""

        domain_config = self.domain_routing_config.get(domain, self.domain_routing_config["general"])

        # Analyze request complexity
        complexity_score = await self._calculate_request_complexity(request_data, domain)

        # Identify required capabilities
        required_capabilities = domain_config["required_capabilities"].copy()

        # Check for specific patterns in request data
        if isinstance(request_data, dict) and "guideline_text" in request_data:
            text = request_data["guideline_text"].lower()

            # Add domain-specific capability requirements
            if domain == "entertainment":
                if "character" in text and "actor" in text:
                    required_capabilities.append("entity_resolution")
                if "web" in text and "app" in text:
                    required_capabilities.append("platform_formatting")

            elif domain == "medical":
                if any(term in text for term in ["hipaa", "patient", "medical"]):
                    required_capabilities.append("compliance_validation")
                if any(term in text for term in ["diagnosis", "treatment", "medication"]):
                    required_capabilities.append("terminology_precision")

        return {
            "domain": domain,
            "complexity_score": complexity_score,
            "required_capabilities": required_capabilities,
            "expected_error_patterns": domain_config["expected_error_patterns"],
            "processing_priority": domain_config["processing_priority"],
            "timeout_multiplier": domain_config["timeout_multiplier"],
            "primary_clusters": domain_config["primary_clusters"],
            "secondary_clusters": domain_config["secondary_clusters"]
        }

    async def _calculate_request_complexity(self, request_data: Dict[str, Any], domain: str) -> float:
        """Calculate complexity score for the request"""

        complexity_score = 0.5  # Base complexity

        if isinstance(request_data, dict):
            # Text length complexity
            if "guideline_text" in request_data:
                text_length = len(request_data["guideline_text"])
                complexity_score += min(text_length / 10000, 0.3)  # Max 0.3 boost

            # Multi-field complexity
            field_count = len(request_data)
            complexity_score += min(field_count / 20, 0.2)  # Max 0.2 boost

            # Domain-specific complexity factors
            domain_config = self.domain_routing_config.get(domain, {})
            complexity_factors = domain_config.get("complexity_factors", [])

            if "guideline_text" in request_data:
                text = request_data["guideline_text"].lower()
                for factor in complexity_factors:
                    if factor.replace("_", " ") in text:
                        complexity_score += 0.1

        return min(complexity_score, 1.0)

    async def _evaluate_cluster_availability(self, domain_requirements: Dict[str, Any]) -> List[ClusterStatus]:
        """Evaluate which clusters are available and suitable"""

        available_clusters = []
        required_capabilities = set(domain_requirements["required_capabilities"])

        for cluster_name, status in self.cluster_status.items():
            # Check availability
            if status.availability != "available":
                continue

            # Check capability match
            cluster_caps = set(self.cluster_capabilities.get(cluster_name, []))
            capability_overlap = len(required_capabilities & cluster_caps)

            if capability_overlap > 0:  # Has at least some required capabilities
                available_clusters.append(status)

        return available_clusters

    async def _calculate_routing_scores(
        self,
        available_clusters: List[ClusterStatus],
        domain_requirements: Dict[str, Any],
        domain: str
    ) -> Dict[str, float]:
        """Calculate routing scores for each available cluster"""

        routing_scores = {}
        required_capabilities = set(domain_requirements["required_capabilities"])

        for cluster_status in available_clusters:
            cluster_name = cluster_status.cluster_name
            score = 0.0

            # Capability match score (40% weight)
            cluster_caps = set(self.cluster_capabilities.get(cluster_name, []))
            capability_match = len(required_capabilities & cluster_caps) / max(len(required_capabilities), 1)
            score += capability_match * 0.4

            # Performance score (30% weight)
            performance_score = cluster_status.success_rate
            score += performance_score * 0.3

            # Load score (20% weight) - lower load is better
            load_score = 1.0 - cluster_status.current_load
            score += load_score * 0.2

            # Response time score (10% weight) - faster is better
            max_time = 10000  # 10 seconds
            response_score = max(0, 1.0 - (cluster_status.average_response_time / max_time))
            score += response_score * 0.1

            # Domain priority boost
            if cluster_name in domain_requirements.get("primary_clusters", []):
                score += 0.1
            elif cluster_name in domain_requirements.get("secondary_clusters", []):
                score += 0.05

            routing_scores[cluster_name] = min(score, 1.0)

        return routing_scores

    async def _select_optimal_cluster(
        self,
        routing_scores: Dict[str, float],
        preferred_cluster: Optional[str],
        domain_requirements: Dict[str, Any]
    ) -> RoutingDecision:
        """Select the optimal cluster for routing"""

        if not routing_scores:
            # No clusters available - create fallback decision
            return RoutingDecision(
                target_cluster="guideline_intelligence",  # Default fallback
                routing_method="fallback",
                confidence=0.3,
                reasoning="No optimal clusters available, using fallback",
                alternative_clusters=[],
                estimated_processing_time=5000,
                resource_requirements={}
            )

        # If specific cluster requested and available, use it
        if preferred_cluster and preferred_cluster in routing_scores:
            if routing_scores[preferred_cluster] > 0.5:  # Minimum acceptable score
                return self._create_routing_decision(
                    preferred_cluster, routing_scores[preferred_cluster],
                    "direct", "Preferred cluster meets requirements"
                )

        # Select highest scoring cluster
        optimal_cluster = max(routing_scores, key=routing_scores.get)
        optimal_score = routing_scores[optimal_cluster]

        # Determine routing method
        if optimal_score > 0.8:
            routing_method = "optimal"
            reasoning = "High confidence optimal cluster selection"
        elif optimal_score > 0.6:
            routing_method = "load_balanced"
            reasoning = "Load-balanced cluster selection"
        else:
            routing_method = "best_available"
            reasoning = "Best available cluster with acceptable score"

        return self._create_routing_decision(
            optimal_cluster, optimal_score, routing_method, reasoning
        )

    def _create_routing_decision(
        self,
        cluster_name: str,
        confidence: float,
        routing_method: str,
        reasoning: str
    ) -> RoutingDecision:
        """Create a routing decision object"""

        cluster_status = self.cluster_status.get(cluster_name)
        estimated_time = cluster_status.average_response_time if cluster_status else 3000

        return RoutingDecision(
            target_cluster=cluster_name,
            routing_method=routing_method,
            confidence=confidence,
            reasoning=reasoning,
            alternative_clusters=[],  # Will be filled by fallback generation
            estimated_processing_time=estimated_time,
            resource_requirements=self._estimate_resource_requirements(cluster_name)
        )

    def _estimate_resource_requirements(self, cluster_name: str) -> Dict[str, Any]:
        """Estimate resource requirements for cluster"""

        base_requirements = {
            "cpu_cores": 1,
            "memory_mb": 512,
            "timeout_seconds": 30
        }

        # Cluster-specific adjustments
        if cluster_name == "guideline_intelligence":
            base_requirements.update({
                "cpu_cores": 2,
                "memory_mb": 1024,
                "timeout_seconds": 60
            })
        elif cluster_name == "quality_automation":
            base_requirements.update({
                "cpu_cores": 1,
                "memory_mb": 768,
                "timeout_seconds": 45
            })
        elif cluster_name == "workflow_generation":
            base_requirements.update({
                "cpu_cores": 3,
                "memory_mb": 1536,
                "timeout_seconds": 90
            })

        return base_requirements

    async def _generate_fallback_options(
        self,
        routing_scores: Dict[str, float],
        selected_cluster: str
    ) -> List[RoutingDecision]:
        """Generate fallback routing options"""

        fallback_options = []

        # Get alternative clusters (excluding selected one)
        alternatives = {k: v for k, v in routing_scores.items() if k != selected_cluster}

        # Sort by score and take top 2 alternatives
        sorted_alternatives = sorted(alternatives.items(), key=lambda x: x[1], reverse=True)

        for cluster_name, score in sorted_alternatives[:2]:
            if score > 0.3:  # Minimum fallback threshold
                fallback = RoutingDecision(
                    target_cluster=cluster_name,
                    routing_method="fallback",
                    confidence=score * 0.8,  # Reduce confidence for fallbacks
                    reasoning=f"Fallback option with score {score:.2f}",
                    alternative_clusters=[],
                    estimated_processing_time=self.cluster_status[cluster_name].average_response_time,
                    resource_requirements=self._estimate_resource_requirements(cluster_name)
                )
                fallback_options.append(fallback)

        return fallback_options

    async def _store_routing_decision(
        self,
        domain: str,
        routing_decision: RoutingDecision,
        domain_requirements: Dict[str, Any],
        context: Dict[str, Any]
    ):
        """Store routing decision for learning and optimization"""

        if not self._memory_manager:
            return

        routing_data = {
            "agent_type": "domain_aware_router",
            "domain": domain,
            "timestamp": datetime.now().isoformat(),
            "target_cluster": routing_decision.target_cluster,
            "routing_method": routing_decision.routing_method,
            "confidence": routing_decision.confidence,
            "complexity_score": domain_requirements["complexity_score"],
            "required_capabilities": domain_requirements["required_capabilities"],
            "estimated_time": routing_decision.estimated_processing_time
        }

        await self._memory_manager.store(
            key=f"routing_decision_{domain}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            value=routing_data
        )

        # Store in routing history for performance analysis
        self.routing_history.append({
            "timestamp": datetime.now(),
            "domain": domain,
            "decision": routing_decision,
            "requirements": domain_requirements
        })

        # Keep only recent history (last 1000 decisions)
        if len(self.routing_history) > 1000:
            self.routing_history = self.routing_history[-1000:]

    async def update_cluster_status(self, cluster_name: str, status_update: Dict[str, Any]):
        """Update cluster status based on performance feedback"""

        if cluster_name in self.cluster_status:
            status = self.cluster_status[cluster_name]

            # Update available fields
            if "availability" in status_update:
                status.availability = status_update["availability"]
            if "current_load" in status_update:
                status.current_load = status_update["current_load"]
            if "response_time" in status_update:
                # Update with exponential moving average
                alpha = 0.3
                status.average_response_time = int(
                    alpha * status_update["response_time"] +
                    (1 - alpha) * status.average_response_time
                )
            if "success" in status_update:
                # Update success rate with exponential moving average
                alpha = 0.2
                success = 1.0 if status_update["success"] else 0.0
                status.success_rate = alpha * success + (1 - alpha) * status.success_rate

            status.last_updated = datetime.now()

    async def explainReasoning(self) -> Dict[str, Any]:
        """Explain the router's reasoning process"""

        return {
            "agent_perspective": "Domain-Aware Router",
            "routing_strategy": "Domain-specific cluster selection with load balancing",
            "supported_domains": list(self.domain_routing_config.keys()),
            "available_clusters": list(self.cluster_capabilities.keys()),
            "routing_factors": [
                "Domain classification and requirements",
                "Cluster capability matching",
                "Performance and availability metrics",
                "Load balancing considerations",
                "Historical routing success patterns"
            ],
            "load_balancing_weights": self.load_balancing_weights,
            "confidence_factors": [
                "Capability match score",
                "Cluster performance history",
                "Current load and availability",
                "Domain-specific optimization"
            ],
            "learning_capabilities": [
                "Routing performance optimization",
                "Cluster status monitoring",
                "Domain-specific pattern recognition",
                "Load balancing improvement"
            ]
        }

    def getCapabilities(self) -> List[str]:
        """Return router capabilities"""
        return self.capabilities

    def getInputTypes(self) -> List[str]:
        """Return supported input types"""
        return self.input_types

    def getOutputTypes(self) -> List[str]:
        """Return generated output types"""
        return self.output_types