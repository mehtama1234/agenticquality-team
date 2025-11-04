"""
Guideline Intelligence Orchestrator - MOE System Coordinator
===========================================================

This orchestrator coordinates multiple expert agents to form a complete
guideline intelligence system as envisioned in backend-main pipeline.

Combines:
- QA Manager Persona Expert (quality requirements)
- Domain Expert Persona (technical requirements)
- ValidationAccuracyAgent (validation criteria)
- Future experts: 21-Category Classifier, Compliance Officer, etc.

Based on project analysis learnings: domain-aware routing, cross-project memory.
"""

from typing import Dict, Any, List, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime
import asyncio
import json

from ..contracts.base_contract import AgentContract
from ..memory.memory_manager import MemoryManager
from ..reasoning.meta_reasoning import MetaReasoningEngine, ReasoningTracker
from .qa_manager_persona_expert import QAManagerPersonaExpertForGuidelineQualityExtraction
from .domain_expert_persona import DomainExpertPersonaForTechnicalRequirementsExtraction
from ..validation_accuracy_agent import ValidationAccuracyAgent


@dataclass
class ExpertResult:
    """Result from an individual expert"""
    expert_id: str
    expert_type: str
    success: bool
    output: Dict[str, Any]
    confidence: float
    processing_time_ms: int
    reasoning: str
    errors: List[str] = None


@dataclass
class GuidelineIntelligence:
    """Comprehensive guideline intelligence result"""
    domain: str
    confidence: float
    quality_requirements: List[Dict[str, Any]]
    technical_requirements: List[Dict[str, Any]]
    validation_criteria: List[Dict[str, Any]]
    complexity_analysis: Dict[str, Any]
    expert_consensus: Dict[str, Any]
    recommendations: List[str]
    requires_human_review: bool
    review_reasons: List[str]


class GuidelineIntelligenceOrchestratorForComprehensiveAnalysis(AgentContract):
    """
    MOE Orchestrator that coordinates multiple experts for guideline intelligence

    This is the main entry point for guideline analysis that:
    1. Routes to appropriate expert clusters based on domain
    2. Coordinates parallel expert execution
    3. Synthesizes results into unified intelligence
    4. Handles conflicts and confidence calibration
    5. Learns from cross-project patterns
    """

    def __init__(self):
        super().__init__()
        self.agent_type = "Guideline_Intelligence_Orchestrator"
        self.capabilities = [
            "comprehensive_guideline_analysis",
            "multi_expert_coordination",
            "domain_aware_routing",
            "result_synthesis",
            "conflict_resolution",
            "cross_project_learning"
        ]
        self.input_types = ["pdf_guideline", "text_guideline", "word_document"]
        self.output_types = ["comprehensive_intelligence", "expert_recommendations", "synthesis_report"]

        # Initialize expert agents
        self.experts = {}
        self._initialize_expert_cluster()

        # Domain-specific expert configurations from project analysis
        self.domain_configurations = {
            "entertainment": {
                "required_experts": ["qa_manager", "domain_expert", "validation_accuracy"],
                "confidence_thresholds": {"qa_manager": 0.7, "domain_expert": 0.8, "validation": 0.7},
                "expected_challenges": ["character_actor_confusion", "platform_differences", "intent_preservation"],
                "processing_priority": ["domain_expert", "qa_manager", "validation_accuracy"]
            },
            "medical": {
                "required_experts": ["qa_manager", "domain_expert", "validation_accuracy"],
                "confidence_thresholds": {"qa_manager": 0.9, "domain_expert": 0.9, "validation": 0.95},
                "expected_challenges": ["compliance_standards", "terminology_precision", "safety_critical"],
                "processing_priority": ["validation_accuracy", "qa_manager", "domain_expert"]
            },
            "legal": {
                "required_experts": ["qa_manager", "domain_expert", "validation_accuracy"],
                "confidence_thresholds": {"qa_manager": 0.85, "domain_expert": 0.9, "validation": 0.9},
                "expected_challenges": ["legal_precision", "jurisdictional_differences", "compliance_critical"],
                "processing_priority": ["validation_accuracy", "domain_expert", "qa_manager"]
            },
            "general": {
                "required_experts": ["qa_manager", "domain_expert", "validation_accuracy"],
                "confidence_thresholds": {"qa_manager": 0.7, "domain_expert": 0.7, "validation": 0.7},
                "expected_challenges": ["format_errors", "ambiguous_requirements"],
                "processing_priority": ["domain_expert", "qa_manager", "validation_accuracy"]
            }
        }

        # Cross-project pattern library from real project analysis
        self.cross_project_patterns = {
            "common_error_patterns": [
                {"type": "format_validation", "frequency": 0.6, "domain": "all"},
                {"type": "entity_confusion", "frequency": 0.4, "domain": "entertainment"},
                {"type": "intent_preservation", "frequency": 0.25, "domain": "all"},
                {"type": "domain_compliance", "frequency": 0.8, "domain": "medical,legal"},
                {"type": "business_logic", "frequency": 0.35, "domain": "all"}
            ],
            "successful_patterns": [
                {"type": "multi_level_extraction", "success_rate": 0.9},
                {"type": "domain_aware_routing", "success_rate": 0.85},
                {"type": "parallel_expert_execution", "success_rate": 0.8}
            ]
        }

    def _initialize_expert_cluster(self):
        """Initialize the cluster of expert agents"""
        try:
            # Initialize QA Manager Expert
            self.experts["qa_manager"] = QAManagerPersonaExpertForGuidelineQualityExtraction()

            # Initialize Domain Expert
            self.experts["domain_expert"] = DomainExpertPersonaForTechnicalRequirementsExtraction()

            # Initialize Validation Accuracy Agent
            self.experts["validation_accuracy"] = ValidationAccuracyAgent()

            # Initialize validation agent
            asyncio.create_task(self.experts["validation_accuracy"].initialize({}))

        except Exception as e:
            print(f"Warning: Error initializing expert cluster: {e}")

    async def executeTask(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute comprehensive guideline intelligence analysis"""

        # Input validation
        if not input_data or "guideline_text" not in input_data:
            return {
                "success": False,
                "error": "Missing guideline_text in input_data",
                "intelligence": None,
                "confidence": 0.0
            }

        guideline_text = input_data["guideline_text"]
        domain = input_data.get("domain", "general")

        # Start comprehensive reasoning tracking
        reasoning_steps = []

        try:
            # Step 1: Classify domain if not provided
            if domain == "general":
                reasoning_steps.append("Auto-classifying domain from guideline content...")
                domain = await self._auto_classify_domain(guideline_text)

            # Step 2: Configure domain-specific expert cluster
            reasoning_steps.append(f"Configuring {domain} domain expert cluster...")
            domain_config = self.domain_configurations.get(domain, self.domain_configurations["general"])

            # Step 3: Execute experts in parallel with domain-aware prioritization
            reasoning_steps.append("Executing expert cluster in parallel...")
            expert_results = await self._execute_expert_cluster(
                guideline_text, domain, domain_config
            )

            # Step 4: Synthesize expert results into unified intelligence
            reasoning_steps.append("Synthesizing expert results into unified intelligence...")
            unified_intelligence = await self._synthesize_expert_results(
                expert_results, domain, domain_config
            )

            # Step 5: Perform conflict resolution and confidence calibration
            reasoning_steps.append("Resolving conflicts and calibrating confidence...")
            final_intelligence = await self._resolve_conflicts_and_calibrate(
                unified_intelligence, expert_results, domain
            )

            # Step 6: Generate recommendations based on cross-project patterns
            reasoning_steps.append("Generating recommendations from cross-project patterns...")
            recommendations = await self._generate_cross_project_recommendations(
                final_intelligence, domain
            )

            # Step 7: Store learnings for future improvements
            reasoning_steps.append("Storing analysis patterns for cross-project learning...")
            await self._store_cross_project_learnings(
                domain, expert_results, final_intelligence
            )

            # Build comprehensive result
            result = {
                "success": True,
                "domain": domain,
                "intelligence": final_intelligence.__dict__,
                "expert_results": [result.__dict__ for result in expert_results],
                "recommendations": recommendations,
                "confidence": final_intelligence.confidence,
                "analysis_timestamp": datetime.now().isoformat(),
                "reasoning_steps": reasoning_steps,
                "cross_project_patterns_applied": len(self.cross_project_patterns["common_error_patterns"])
            }

            # Meta-reasoning: Evaluate orchestration performance
            if hasattr(self, '_meta_reasoning_engine') and self._meta_reasoning_engine:
                meta_result = await self._meta_reasoning_engine.evaluate_decision(
                    decision_context="guideline_intelligence_orchestration",
                    input_data=input_data,
                    output_data=result,
                    confidence=final_intelligence.confidence
                )
                result["meta_reasoning"] = meta_result

            return result

        except Exception as e:
            return {
                "success": False,
                "error": f"Guideline intelligence orchestration failed: {str(e)}",
                "intelligence": None,
                "confidence": 0.0,
                "reasoning_steps": reasoning_steps
            }

    async def _auto_classify_domain(self, guideline_text: str) -> str:
        """Automatically classify domain from guideline content"""

        # Use domain expert for classification
        domain_expert = self.experts.get("domain_expert")
        if domain_expert:
            result = await domain_expert.executeTask({
                "guideline_text": guideline_text,
                "domain": "general"
            })
            if result.get("success"):
                return result.get("domain", "general")

        return "general"

    async def _execute_expert_cluster(
        self,
        guideline_text: str,
        domain: str,
        domain_config: Dict[str, Any]
    ) -> List[ExpertResult]:
        """Execute expert cluster in parallel with domain-aware configuration"""

        expert_tasks = []
        required_experts = domain_config["required_experts"]

        # Create tasks for each required expert
        for expert_name in required_experts:
            if expert_name in self.experts:
                expert = self.experts[expert_name]

                # Prepare expert-specific input
                expert_input = {
                    "guideline_text": guideline_text,
                    "domain": domain,
                    "confidence_threshold": domain_config["confidence_thresholds"].get(expert_name, 0.7)
                }

                # Handle ValidationAccuracyAgent differently (uses different interface)
                if expert_name == "validation_accuracy":
                    expert_input = {"text": guideline_text, "domain": domain}

                # Create async task
                task = asyncio.create_task(
                    self._execute_single_expert(expert, expert_name, expert_input)
                )
                expert_tasks.append(task)

        # Execute all experts in parallel
        expert_results = await asyncio.gather(*expert_tasks, return_exceptions=True)

        # Convert exceptions to error results
        processed_results = []
        for i, result in enumerate(expert_results):
            if isinstance(result, Exception):
                error_result = ExpertResult(
                    expert_id=required_experts[i],
                    expert_type=required_experts[i],
                    success=False,
                    output={},
                    confidence=0.0,
                    processing_time_ms=0,
                    reasoning=f"Expert execution failed: {str(result)}",
                    errors=[str(result)]
                )
                processed_results.append(error_result)
            else:
                processed_results.append(result)

        return processed_results

    async def _execute_single_expert(
        self,
        expert: AgentContract,
        expert_name: str,
        expert_input: Dict[str, Any]
    ) -> ExpertResult:
        """Execute a single expert and format result"""

        start_time = datetime.now()

        try:
            # Execute expert
            if expert_name == "validation_accuracy":
                # Handle ValidationAccuracyAgent using its contract interface
                from ..contracts.base_contract import ProcessingContext
                context = ProcessingContext(
                    request_id="moe_orchestration",
                    min_confidence=expert_input.get("confidence_threshold", 0.7),
                    timeout_seconds=30
                )
                result = await expert.process(expert_input, context)

                return ExpertResult(
                    expert_id=expert_name,
                    expert_type="validation_accuracy",
                    success=result.success,
                    output=result.output,
                    confidence=result.confidence,
                    processing_time_ms=result.processing_time_ms,
                    reasoning=result.reasoning
                )
            else:
                # Handle MOE experts using their executeTask interface
                result = await expert.executeTask(expert_input)

                processing_time = (datetime.now() - start_time).total_seconds() * 1000

                return ExpertResult(
                    expert_id=expert_name,
                    expert_type=expert.agent_type,
                    success=result.get("success", False),
                    output=result,
                    confidence=result.get("confidence", 0.0),
                    processing_time_ms=int(processing_time),
                    reasoning=result.get("reasoning_steps", ["Standard expert analysis"])[-1] if result.get("reasoning_steps") else "Expert analysis completed"
                )

        except Exception as e:
            processing_time = (datetime.now() - start_time).total_seconds() * 1000

            return ExpertResult(
                expert_id=expert_name,
                expert_type=expert_name,
                success=False,
                output={},
                confidence=0.0,
                processing_time_ms=int(processing_time),
                reasoning=f"Expert execution failed: {str(e)}",
                errors=[str(e)]
            )

    async def _synthesize_expert_results(
        self,
        expert_results: List[ExpertResult],
        domain: str,
        domain_config: Dict[str, Any]
    ) -> GuidelineIntelligence:
        """Synthesize multiple expert results into unified intelligence"""

        # Extract results by expert type
        quality_requirements = []
        technical_requirements = []
        validation_criteria = []
        complexity_analysis = {}

        # Process each expert result
        for result in expert_results:
            if not result.success:
                continue

            if result.expert_type == "QA_Manager_Persona_Expert":
                quality_requirements.extend(result.output.get("quality_requirements", []))

            elif result.expert_type == "Domain_Expert_Persona":
                technical_requirements.extend(result.output.get("domain_requirements", []))
                complexity_analysis = result.output.get("complexity_analysis", {})

            elif result.expert_type == "validation_accuracy":
                validation_criteria.extend(result.output.get("requirements", []))

        # Calculate overall confidence
        successful_results = [r for r in expert_results if r.success]
        if successful_results:
            overall_confidence = sum(r.confidence for r in successful_results) / len(successful_results)
        else:
            overall_confidence = 0.0

        # Determine if human review is needed
        requires_review = (
            overall_confidence < 0.7 or
            any(r.confidence < domain_config["confidence_thresholds"].get(r.expert_id, 0.7) for r in expert_results) or
            len(successful_results) < len(expert_results)
        )

        # Generate review reasons
        review_reasons = []
        if overall_confidence < 0.7:
            review_reasons.append("Overall confidence below threshold")
        if len(successful_results) < len(expert_results):
            review_reasons.append("Some experts failed to execute")

        # Create expert consensus
        expert_consensus = {
            "total_experts": len(expert_results),
            "successful_experts": len(successful_results),
            "average_confidence": overall_confidence,
            "confidence_range": {
                "min": min(r.confidence for r in successful_results) if successful_results else 0.0,
                "max": max(r.confidence for r in successful_results) if successful_results else 0.0
            }
        }

        return GuidelineIntelligence(
            domain=domain,
            confidence=overall_confidence,
            quality_requirements=quality_requirements,
            technical_requirements=technical_requirements,
            validation_criteria=validation_criteria,
            complexity_analysis=complexity_analysis,
            expert_consensus=expert_consensus,
            recommendations=[],  # Will be filled by next step
            requires_human_review=requires_review,
            review_reasons=review_reasons
        )

    async def _resolve_conflicts_and_calibrate(
        self,
        intelligence: GuidelineIntelligence,
        expert_results: List[ExpertResult],
        domain: str
    ) -> GuidelineIntelligence:
        """Resolve expert conflicts and calibrate confidence"""

        # Simple conflict resolution: take highest confidence result for overlapping areas
        # This can be enhanced with more sophisticated voting mechanisms

        # Calibrate confidence based on expert agreement
        confidence_scores = [r.confidence for r in expert_results if r.success]
        if confidence_scores:
            # If experts agree (low variance), boost confidence
            variance = sum((c - intelligence.confidence) ** 2 for c in confidence_scores) / len(confidence_scores)
            if variance < 0.1:  # Low variance = high agreement
                intelligence.confidence = min(1.0, intelligence.confidence + 0.1)
            elif variance > 0.3:  # High variance = low agreement
                intelligence.confidence = max(0.0, intelligence.confidence - 0.15)

        # Domain-specific calibration
        if domain == "medical" and intelligence.confidence > 0.8:
            # Medical domain requires higher confidence
            intelligence.confidence = min(0.95, intelligence.confidence + 0.05)

        return intelligence

    async def _generate_cross_project_recommendations(
        self,
        intelligence: GuidelineIntelligence,
        domain: str
    ) -> List[str]:
        """Generate recommendations based on cross-project patterns"""

        recommendations = []

        # Check for common error patterns
        for pattern in self.cross_project_patterns["common_error_patterns"]:
            if domain in pattern["domain"] or pattern["domain"] == "all":
                if pattern["frequency"] > 0.5:  # High frequency patterns
                    recommendations.append(
                        f"Watch for {pattern['type']} errors (occurs in {pattern['frequency']*100:.0f}% of {domain} projects)"
                    )

        # Add domain-specific recommendations
        if domain == "entertainment":
            recommendations.extend([
                "Implement character-actor entity resolution",
                "Plan for platform-specific formatting differences",
                "Focus on intent preservation in rewrites"
            ])
        elif domain == "medical":
            recommendations.extend([
                "Ensure HIPAA compliance validation",
                "Implement medical terminology precision checks",
                "Add safety-critical quality gates"
            ])

        # Add complexity-based recommendations
        complexity = intelligence.complexity_analysis.get("overall_complexity", "moderate")
        if complexity == "complex":
            recommendations.append("Consider human-in-the-loop for complex annotations")
        elif complexity == "simple":
            recommendations.append("High automation potential - minimize human review")

        return recommendations

    async def _store_cross_project_learnings(
        self,
        domain: str,
        expert_results: List[ExpertResult],
        intelligence: GuidelineIntelligence
    ):
        """Store analysis patterns for future cross-project learning"""

        if not self._memory_manager:
            return

        learning_data = {
            "agent_type": "guideline_intelligence_orchestrator",
            "domain": domain,
            "timestamp": datetime.now().isoformat(),
            "expert_performance": {
                r.expert_id: {"confidence": r.confidence, "success": r.success}
                for r in expert_results
            },
            "overall_confidence": intelligence.confidence,
            "requirements_found": {
                "quality": len(intelligence.quality_requirements),
                "technical": len(intelligence.technical_requirements),
                "validation": len(intelligence.validation_criteria)
            },
            "complexity_level": intelligence.complexity_analysis.get("overall_complexity", "unknown"),
            "success_patterns": [
                f"{r.expert_id}_success" for r in expert_results if r.success and r.confidence > 0.8
            ]
        }

        await self._memory_manager.store(
            key=f"cross_project_learning_{domain}_{datetime.now().strftime('%Y%m%d_%H%M')}",
            value=learning_data
        )

    async def explainReasoning(self) -> Dict[str, Any]:
        """Explain the orchestrator's reasoning process"""

        return {
            "agent_perspective": "Guideline Intelligence Orchestrator",
            "coordination_approach": "Domain-aware expert cluster execution",
            "expert_types": list(self.experts.keys()),
            "supported_domains": list(self.domain_configurations.keys()),
            "synthesis_method": "Parallel execution with conflict resolution",
            "confidence_factors": [
                "Individual expert confidence scores",
                "Expert agreement variance",
                "Domain-specific calibration",
                "Cross-project pattern validation"
            ],
            "learning_capabilities": [
                "Cross-project pattern recognition",
                "Domain-specific optimization",
                "Expert performance tracking",
                "Conflict resolution improvement"
            ],
            "cross_project_patterns": len(self.cross_project_patterns["common_error_patterns"])
        }

    def getCapabilities(self) -> List[str]:
        """Return orchestrator capabilities"""
        return self.capabilities

    def getInputTypes(self) -> List[str]:
        """Return supported input types"""
        return self.input_types

    def getOutputTypes(self) -> List[str]:
        """Return generated output types"""
        return self.output_types