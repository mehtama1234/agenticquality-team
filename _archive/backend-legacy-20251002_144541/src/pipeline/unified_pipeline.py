"""
Unified Guideline Processing Pipeline for Backend-MOE
=====================================================

Comprehensive data ingestion toolchain that mirrors backend-main capabilities
while leveraging our Backend-MOE infrastructure.

This pipeline brings together:
1. Multi-format document processing (PDF, Word, Excel, Text)
2. LLM-powered extraction with personas
3. Real-time streaming and analytics
4. Quality assessment and validation
5. Workflow generation from requirements
6. Agent discovery and orchestration
"""

import asyncio
import logging
from typing import List, Dict, Any, Optional, Tuple
from enum import Enum
from dataclasses import dataclass, field
from datetime import datetime
import json
import hashlib
from pathlib import Path

# Backend-MOE components
from ..data.pipeline.document_processor import DocumentProcessorForAnnotationPlatforms
from ..data.pipeline.real_time_streamer import RealTimeStreamerForQualityPlatform
from ..data.models.data_models import (
    ProcessedDocument, DocumentType, StreamEvent, StreamEventType, ProcessingStage
)
from ..analytics.real_time_processor.stream_processor import RealTimeStreamProcessor
from ..analytics.intelligence.intelligence_engine import RealTimeIntelligenceEngine
from ..integration.analytics_pipeline_bridge import AnalyticsPipelineBridge

logger = logging.getLogger(__name__)


# ============= Unified Requirement Categories =============

class UnifiedRequirementCategory(Enum):
    """Comprehensive requirement categories from all pipelines"""
    # Core Requirements
    QUALITY_REQUIREMENTS = "quality_requirements"
    WORKFLOW_STEPS = "workflow_steps"
    DATA_REQUIREMENTS = "data_requirements"

    # Human & Tool Requirements
    HUMAN_SKILLS = "human_skills"
    TOOL_REQUIREMENTS = "tool_requirements"
    TRAINING_REQUIREMENTS = "training_requirements"

    # Validation & Success
    VALIDATION_RULES = "validation_rules"
    SUCCESS_METRICS = "success_metrics"
    QUALITY_GATES = "quality_gates"

    # Constraints & Compliance
    CONSTRAINTS = "constraints"
    COMPLIANCE_REQUIREMENTS = "compliance_requirements"
    SECURITY_REQUIREMENTS = "security_requirements"

    # Edge Cases & Exceptions
    EDGE_CASES = "edge_cases"
    ERROR_HANDLING = "error_handling"
    EXCEPTION_SCENARIOS = "exception_scenarios"

    # Documentation & Output
    OUTPUT_SPECIFICATIONS = "output_specifications"
    DOCUMENTATION_REQUIREMENTS = "documentation_requirements"
    REPORTING_REQUIREMENTS = "reporting_requirements"

    # Assumptions & Unknowns
    ASSUMPTIONS = "assumptions"
    OPEN_QUESTIONS = "open_questions"
    RISKS = "risks"


# ============= Agent Types =============

class UnifiedAgentType(Enum):
    """Comprehensive agent types across all domains"""
    # Processing Agents
    AI_PROCESSOR = "ai_processor"
    DATA_TRANSFORMER = "data_transformer"
    DOCUMENT_PARSER = "document_parser"

    # Quality Agents
    QUALITY_VALIDATOR = "quality_validator"
    CONSISTENCY_CHECKER = "consistency_checker"
    COMPLIANCE_AUDITOR = "compliance_auditor"
    ACCURACY_VERIFIER = "accuracy_verifier"

    # Specialized Domain Agents
    EXPERT_REVIEWER = "expert_reviewer"
    MEDICAL_SPECIALIST = "medical_specialist"
    LEGAL_ADVISOR = "legal_advisor"
    FINANCIAL_ANALYST = "financial_analyst"

    # Workflow Agents
    WORKFLOW_CONTROLLER = "workflow_controller"
    TASK_ROUTER = "task_router"
    PROGRESS_MONITOR = "progress_monitor"

    # Security & Privacy Agents
    PII_DETECTOR = "pii_detector"
    DATA_SANITIZER = "data_sanitizer"
    ACCESS_CONTROLLER = "access_controller"

    # Audio/Visual Agents
    TRANSCRIPTION_AGENT = "transcription_agent"
    SPEAKER_RECOGNITION = "speaker_recognition"
    IMAGE_ANALYZER = "image_analyzer"

    # Language Agents
    TRANSLATION_AGENT = "translation_agent"
    LOCALIZATION_EXPERT = "localization_expert"

    # Hybrid/Adaptive Agents
    INTELLIGENT_ROUTER = "intelligent_router"
    ADAPTIVE_OPTIMIZER = "adaptive_optimizer"
    LEARNING_AGENT = "learning_agent"


# ============= Quality Evaluation Types =============

class QualityEvaluationType(Enum):
    """Types of quality evaluation methods"""
    BINARY = "binary"  # Pass/fail
    THRESHOLD = "threshold"  # Numeric threshold
    MULTI_CRITERIA = "multi_criteria"  # Multiple dimensions
    COMPARATIVE = "comparative"  # Relative to baseline
    STATISTICAL = "statistical"  # Statistical significance
    CONFIDENCE_BASED = "confidence_based"  # Confidence scoring
    RUBRIC_BASED = "rubric_based"  # Detailed rubric


# ============= LLM Personas =============

class LLMPersona(Enum):
    """LLM personas for extraction"""
    QA_MANAGER = "qa_manager"  # Quality requirements focus
    DOMAIN_EXPERT = "domain_expert"  # Technical requirements
    COMPLIANCE_OFFICER = "compliance_officer"  # Regulatory focus
    WORKFLOW_SPECIALIST = "workflow_specialist"  # Process optimization
    TRAINING_COORDINATOR = "training_coordinator"  # Training needs
    SECURITY_ANALYST = "security_analyst"  # Security requirements


# ============= Data Classes =============

@dataclass
class ExtractedRequirement:
    """Unified requirement structure"""
    id: str
    category: UnifiedRequirementCategory
    description: str
    source: str  # EXPLICIT/INFERRED/ASSUMED
    confidence: float
    evidence: List[str] = field(default_factory=list)
    dependencies: List[str] = field(default_factory=list)
    quantitative_metrics: Dict[str, Any] = field(default_factory=dict)
    quality_criteria: Dict[str, Any] = field(default_factory=dict)
    agent_types_needed: List[UnifiedAgentType] = field(default_factory=list)
    validation_method: Optional[QualityEvaluationType] = None
    priority: str = "medium"  # low/medium/high/critical
    risk_level: str = "low"  # low/medium/high
    metadata: Dict[str, Any] = field(default_factory=dict)


@dataclass
class WorkflowStage:
    """Represents a workflow stage"""
    id: str
    name: str
    description: str
    sequence_number: int
    required_agents: List[UnifiedAgentType]
    input_requirements: List[str]
    output_specifications: List[str]
    quality_gates: List[Dict[str, Any]]
    human_touchpoints: List[str]
    estimated_duration_minutes: int
    automation_level: float  # 0-1 (0=manual, 1=fully automated)
    metadata: Dict[str, Any] = field(default_factory=dict)


@dataclass
class GeneratedWorkflow:
    """Complete generated workflow"""
    id: str
    name: str
    domain: str
    stages: List[WorkflowStage]
    total_agents: int
    automation_percentage: float
    estimated_time_reduction: float
    quality_assurance_points: int
    created_at: datetime = field(default_factory=datetime.now)
    metadata: Dict[str, Any] = field(default_factory=dict)


@dataclass
class QMResourcePlan:
    """Quality Management resource planning"""
    total_hours_required: float
    team_size_needed: int
    skill_requirements: List[str]
    tool_requirements: List[str]
    training_hours: float
    cost_estimate: float
    timeline_weeks: int
    risk_mitigation_strategies: List[str]


@dataclass
class ComprehensivePipelineResult:
    """Complete pipeline processing result"""
    document_id: str
    file_path: str
    processing_timestamp: datetime

    # Extraction results
    extracted_requirements: List[ExtractedRequirement]
    requirement_categories: Dict[UnifiedRequirementCategory, int]

    # Workflow generation
    generated_workflow: Optional[GeneratedWorkflow]
    workflow_optimization_suggestions: List[str]

    # Agent discovery
    discovered_agents: List[UnifiedAgentType]
    agent_capabilities_matrix: Dict[str, List[str]]

    # Quality assessment
    quality_rubrics: List[Dict[str, Any]]
    quality_evaluation_type: QualityEvaluationType
    confidence_score: float

    # Resource planning
    resource_plan: Optional[QMResourcePlan]
    estimated_savings: Dict[str, float]

    # Analytics insights
    ai_insights: List[Dict[str, Any]]
    pattern_discoveries: List[str]

    # Metadata
    processing_duration_ms: float
    extraction_methods_used: List[str]
    llm_personas_used: List[LLMPersona]
    validation_status: str
    errors_warnings: List[str] = field(default_factory=list)
    metadata: Dict[str, Any] = field(default_factory=dict)


# ============= Unified Pipeline Orchestrator =============

class UnifiedGuidelinePipelineOrchestrator:
    """
    Main orchestrator for the complete guideline processing pipeline.
    Coordinates all Backend-MOE components for comprehensive extraction and analysis.
    """

    def __init__(self):
        self.document_processor = DocumentProcessorForAnnotationPlatforms()
        self.stream_processor: Optional[RealTimeStreamProcessor] = None
        self.intelligence_engine: Optional[RealTimeIntelligenceEngine] = None
        self.is_initialized = False

        # Extraction patterns
        self.requirement_patterns = self._initialize_requirement_patterns()
        self.agent_patterns = self._initialize_agent_patterns()

        logger.info("Unified Pipeline Orchestrator initialized")

    async def initialize_streaming(self, enable_streaming: bool = False):
        """Initialize streaming components if needed"""
        if enable_streaming and not self.is_initialized:
            self.stream_processor = RealTimeStreamProcessor()
            self.intelligence_engine = RealTimeIntelligenceEngine()

            await self.stream_processor.start()
            await self.intelligence_engine.start()

            self.is_initialized = True
            logger.info("Streaming components initialized")

    async def process_guideline(
        self,
        file_path: str,
        metadata: Dict[str, Any] = None,
        use_llm_personas: bool = True,
        extract_all_components: bool = True,
        enable_streaming: bool = False
    ) -> ComprehensivePipelineResult:
        """
        Process a guideline file through the complete pipeline

        Args:
            file_path: Path to guideline file
            metadata: Additional metadata and options
            use_llm_personas: Whether to use LLM personas for extraction
            extract_all_components: Extract all pipeline components
            enable_streaming: Enable real-time streaming analytics

        Returns:
            Comprehensive pipeline results
        """
        start_time = datetime.now()
        metadata = metadata or {}
        errors_warnings = []

        try:
            # Initialize streaming if requested
            if enable_streaming:
                await self.initialize_streaming(True)

            # ========== Stage 1: Document Processing ==========
            logger.info(f"Stage 1: Processing document: {file_path}")

            processed_doc = await self.document_processor.process_document(
                file_path=file_path,
                project_id=metadata.get('project_id', 'unified_pipeline'),
                domain=metadata.get('domain', 'general')
            )

            # Extract text content
            text_content = ""
            if processed_doc.extracted_content:
                if hasattr(processed_doc.extracted_content, 'raw_text'):
                    text_content = processed_doc.extracted_content.raw_text
                else:
                    text_content = str(processed_doc.extracted_content)

            logger.info(f"Extracted {len(text_content)} characters with confidence {processed_doc.quality_score:.2f}")

            # ========== Stage 2: Requirement Extraction ==========
            logger.info("Stage 2: Extracting requirements")

            extracted_requirements = await self._extract_requirements(
                text_content,
                processed_doc,
                use_llm_personas
            )

            # Categorize requirements
            requirement_categories = self._categorize_requirements(extracted_requirements)

            logger.info(f"Extracted {len(extracted_requirements)} requirements across {len(requirement_categories)} categories")

            # ========== Stage 3: Workflow Generation ==========
            logger.info("Stage 3: Generating workflow")

            generated_workflow = None
            if extract_all_components:
                generated_workflow = await self._generate_workflow(
                    extracted_requirements,
                    metadata.get('domain', 'general')
                )

                if generated_workflow:
                    logger.info(f"Generated workflow with {len(generated_workflow.stages)} stages and {generated_workflow.total_agents} agents")

            # ========== Stage 4: Agent Discovery ==========
            logger.info("Stage 4: Discovering required agents")

            discovered_agents = self._discover_agents(extracted_requirements)
            agent_capabilities = self._map_agent_capabilities(discovered_agents)

            logger.info(f"Discovered {len(discovered_agents)} agent types")

            # ========== Stage 5: Quality Assessment ==========
            logger.info("Stage 5: Assessing quality requirements")

            quality_rubrics = self._extract_quality_rubrics(extracted_requirements)
            quality_eval_type = self._determine_evaluation_type(quality_rubrics)

            logger.info(f"Extracted {len(quality_rubrics)} quality rubrics with {quality_eval_type.value} evaluation")

            # ========== Stage 6: Resource Planning ==========
            logger.info("Stage 6: Planning resources")

            resource_plan = None
            if extract_all_components:
                resource_plan = await self._calculate_resources(
                    extracted_requirements,
                    generated_workflow
                )

                if resource_plan:
                    logger.info(f"Resource plan: {resource_plan.team_size_needed} team members, {resource_plan.total_hours_required:.1f} hours")

            # ========== Stage 7: AI Analytics (if streaming) ==========
            ai_insights = []
            pattern_discoveries = []

            if enable_streaming and self.intelligence_engine:
                logger.info("Stage 7: Generating AI insights")

                # Send quality signal to analytics
                quality_event = StreamEvent(
                    event_type=StreamEventType.QUALITY_SIGNAL,
                    project_id=metadata.get('project_id', 'unified_pipeline'),
                    data={
                        'quality_score': processed_doc.quality_score,
                        'requirements_extracted': len(extracted_requirements),
                        'agents_discovered': len(discovered_agents)
                    },
                    metadata={'source': 'unified_pipeline'}
                )

                # Process through intelligence engine
                from ..analytics.models.analytics_models import ProcessingResult, AnalyticsMetric

                processing_result = ProcessingResult(
                    metric_type=AnalyticsMetric.QUALITY_SCORE,
                    value=processed_doc.quality_score,
                    timestamp=datetime.now(),
                    confidence=0.9,
                    metadata={'document_id': processed_doc.id}
                )

                insights = await self.intelligence_engine.process_result(processing_result)
                ai_insights = [
                    {
                        'type': insight.insight_type.value,
                        'title': insight.title,
                        'description': insight.description,
                        'confidence': insight.confidence
                    }
                    for insight in insights
                ]

                logger.info(f"Generated {len(ai_insights)} AI insights")

            # ========== Calculate savings and metrics ==========
            estimated_savings = self._calculate_savings(
                resource_plan,
                generated_workflow
            )

            # ========== Compile results ==========
            processing_duration = (datetime.now() - start_time).total_seconds() * 1000

            result = ComprehensivePipelineResult(
                document_id=processed_doc.id,
                file_path=file_path,
                processing_timestamp=start_time,

                # Extraction
                extracted_requirements=extracted_requirements,
                requirement_categories=requirement_categories,

                # Workflow
                generated_workflow=generated_workflow,
                workflow_optimization_suggestions=self._generate_optimization_suggestions(generated_workflow),

                # Agents
                discovered_agents=discovered_agents,
                agent_capabilities_matrix=agent_capabilities,

                # Quality
                quality_rubrics=quality_rubrics,
                quality_evaluation_type=quality_eval_type,
                confidence_score=processed_doc.quality_score,

                # Resources
                resource_plan=resource_plan,
                estimated_savings=estimated_savings,

                # Analytics
                ai_insights=ai_insights,
                pattern_discoveries=pattern_discoveries,

                # Metadata
                processing_duration_ms=processing_duration,
                extraction_methods_used=self._get_extraction_methods(processed_doc),
                llm_personas_used=[LLMPersona.QA_MANAGER] if use_llm_personas else [],
                validation_status="completed",
                errors_warnings=errors_warnings,
                metadata={
                    'document_type': processed_doc.document_type.value,
                    'processing_stage': processed_doc.processing_stage.value,
                    **metadata
                }
            )

            logger.info(f"Pipeline completed in {processing_duration:.1f}ms")
            return result

        except Exception as e:
            logger.error(f"Pipeline error: {e}")
            errors_warnings.append(f"Pipeline error: {str(e)}")

            # Return partial result with error
            return ComprehensivePipelineResult(
                document_id="error",
                file_path=file_path,
                processing_timestamp=start_time,
                extracted_requirements=[],
                requirement_categories={},
                generated_workflow=None,
                workflow_optimization_suggestions=[],
                discovered_agents=[],
                agent_capabilities_matrix={},
                quality_rubrics=[],
                quality_evaluation_type=QualityEvaluationType.BINARY,
                confidence_score=0.0,
                resource_plan=None,
                estimated_savings={},
                ai_insights=[],
                pattern_discoveries=[],
                processing_duration_ms=(datetime.now() - start_time).total_seconds() * 1000,
                extraction_methods_used=[],
                llm_personas_used=[],
                validation_status="error",
                errors_warnings=errors_warnings
            )

    # ========== Helper Methods ==========

    async def _extract_requirements(
        self,
        text_content: str,
        processed_doc: ProcessedDocument,
        use_llm_personas: bool
    ) -> List[ExtractedRequirement]:
        """Extract requirements from text content"""
        requirements = []

        # Pattern-based extraction
        for category, patterns in self.requirement_patterns.items():
            for pattern in patterns:
                if pattern.lower() in text_content.lower():
                    req_id = hashlib.md5(f"{category}_{pattern}".encode()).hexdigest()[:8]

                    # Determine source type
                    source = "EXPLICIT" if pattern in text_content else "INFERRED"

                    # Extract evidence context
                    evidence = self._extract_context(text_content, pattern)

                    requirement = ExtractedRequirement(
                        id=req_id,
                        category=category,
                        description=f"Requirement related to: {pattern}",
                        source=source,
                        confidence=0.8 if source == "EXPLICIT" else 0.6,
                        evidence=evidence,
                        agent_types_needed=self._determine_agents_for_requirement(category, pattern)
                    )
                    requirements.append(requirement)

        # Add LLM persona extraction if enabled
        if use_llm_personas:
            # Simulate LLM extraction (would call actual LLM in production)
            llm_requirements = self._simulate_llm_extraction(text_content)
            requirements.extend(llm_requirements)

        return requirements

    def _extract_context(self, text: str, pattern: str, context_size: int = 100) -> List[str]:
        """Extract context around a pattern"""
        evidence = []
        text_lower = text.lower()
        pattern_lower = pattern.lower()

        pos = text_lower.find(pattern_lower)
        if pos != -1:
            start = max(0, pos - context_size)
            end = min(len(text), pos + len(pattern) + context_size)
            context = text[start:end].strip()
            if context:
                evidence.append(context)

        return evidence

    def _simulate_llm_extraction(self, text: str) -> List[ExtractedRequirement]:
        """Simulate LLM persona extraction (placeholder)"""
        simulated_reqs = []

        # Simulate QA Manager persona
        if "quality" in text.lower() or "accuracy" in text.lower():
            simulated_reqs.append(ExtractedRequirement(
                id="llm_qa_001",
                category=UnifiedRequirementCategory.QUALITY_REQUIREMENTS,
                description="Quality standards must meet 95% accuracy threshold",
                source="INFERRED",
                confidence=0.85,
                agent_types_needed=[UnifiedAgentType.QUALITY_VALIDATOR],
                validation_method=QualityEvaluationType.THRESHOLD
            ))

        # Simulate Domain Expert persona
        if "medical" in text.lower() or "healthcare" in text.lower():
            simulated_reqs.append(ExtractedRequirement(
                id="llm_domain_001",
                category=UnifiedRequirementCategory.COMPLIANCE_REQUIREMENTS,
                description="HIPAA compliance required for medical data",
                source="INFERRED",
                confidence=0.9,
                agent_types_needed=[UnifiedAgentType.COMPLIANCE_AUDITOR, UnifiedAgentType.MEDICAL_SPECIALIST]
            ))

        return simulated_reqs

    def _determine_agents_for_requirement(
        self,
        category: UnifiedRequirementCategory,
        pattern: str
    ) -> List[UnifiedAgentType]:
        """Determine which agents are needed for a requirement"""
        agents = []

        # Category-based agent assignment
        category_agents = {
            UnifiedRequirementCategory.QUALITY_REQUIREMENTS: [UnifiedAgentType.QUALITY_VALIDATOR],
            UnifiedRequirementCategory.COMPLIANCE_REQUIREMENTS: [UnifiedAgentType.COMPLIANCE_AUDITOR],
            UnifiedRequirementCategory.DATA_REQUIREMENTS: [UnifiedAgentType.DATA_TRANSFORMER],
            UnifiedRequirementCategory.SECURITY_REQUIREMENTS: [UnifiedAgentType.PII_DETECTOR, UnifiedAgentType.DATA_SANITIZER]
        }

        if category in category_agents:
            agents.extend(category_agents[category])

        # Pattern-based agent assignment
        pattern_lower = pattern.lower()
        if "pii" in pattern_lower or "personal" in pattern_lower:
            agents.append(UnifiedAgentType.PII_DETECTOR)
        if "translation" in pattern_lower or "localization" in pattern_lower:
            agents.append(UnifiedAgentType.TRANSLATION_AGENT)
        if "audio" in pattern_lower or "speaker" in pattern_lower:
            agents.append(UnifiedAgentType.SPEAKER_RECOGNITION)

        return list(set(agents))  # Remove duplicates

    def _categorize_requirements(
        self,
        requirements: List[ExtractedRequirement]
    ) -> Dict[UnifiedRequirementCategory, int]:
        """Categorize requirements by type"""
        categories = {}
        for req in requirements:
            if req.category not in categories:
                categories[req.category] = 0
            categories[req.category] += 1
        return categories

    async def _generate_workflow(
        self,
        requirements: List[ExtractedRequirement],
        domain: str
    ) -> GeneratedWorkflow:
        """Generate workflow from requirements"""
        stages = []

        # Standard workflow stages
        standard_stages = [
            ("Data Preparation", "Prepare and validate input data", 30),
            ("Annotation", "Perform core annotation tasks", 120),
            ("Quality Control", "Validate annotation quality", 45),
            ("Review", "Expert review and feedback", 60),
            ("Delivery", "Package and deliver results", 15)
        ]

        for idx, (name, description, duration) in enumerate(standard_stages):
            # Determine agents for this stage
            stage_agents = []
            if idx == 0:  # Data Prep
                stage_agents = [UnifiedAgentType.DATA_TRANSFORMER, UnifiedAgentType.DOCUMENT_PARSER]
            elif idx == 1:  # Annotation
                stage_agents = [UnifiedAgentType.AI_PROCESSOR, UnifiedAgentType.WORKFLOW_CONTROLLER]
            elif idx == 2:  # Quality Control
                stage_agents = [UnifiedAgentType.QUALITY_VALIDATOR, UnifiedAgentType.CONSISTENCY_CHECKER]
            elif idx == 3:  # Review
                stage_agents = [UnifiedAgentType.EXPERT_REVIEWER]
            elif idx == 4:  # Delivery
                stage_agents = [UnifiedAgentType.DATA_TRANSFORMER]

            # Add domain-specific agents
            if domain == "medical" and idx == 3:
                stage_agents.append(UnifiedAgentType.MEDICAL_SPECIALIST)

            stage = WorkflowStage(
                id=f"stage_{idx+1}",
                name=name,
                description=description,
                sequence_number=idx + 1,
                required_agents=stage_agents,
                input_requirements=[f"Output from stage {idx}" if idx > 0 else "Raw input data"],
                output_specifications=[f"{name} completed output"],
                quality_gates=[{"metric": "accuracy", "threshold": 0.95}] if idx == 2 else [],
                human_touchpoints=["Expert review required"] if idx == 3 else [],
                estimated_duration_minutes=duration,
                automation_level=0.7 if idx in [1, 2] else 0.3
            )
            stages.append(stage)

        # Calculate totals
        total_agents = len(set(agent for stage in stages for agent in stage.required_agents))
        avg_automation = sum(s.automation_level for s in stages) / len(stages)
        time_reduction = avg_automation * 0.7  # 70% time reduction for fully automated

        return GeneratedWorkflow(
            id=hashlib.md5(f"{domain}_{datetime.now()}".encode()).hexdigest()[:8],
            name=f"{domain.title()} Annotation Workflow",
            domain=domain,
            stages=stages,
            total_agents=total_agents,
            automation_percentage=avg_automation * 100,
            estimated_time_reduction=time_reduction * 100,
            quality_assurance_points=sum(1 for s in stages if s.quality_gates)
        )

    def _discover_agents(self, requirements: List[ExtractedRequirement]) -> List[UnifiedAgentType]:
        """Discover all unique agents needed"""
        agents = set()
        for req in requirements:
            agents.update(req.agent_types_needed)
        return list(agents)

    def _map_agent_capabilities(self, agents: List[UnifiedAgentType]) -> Dict[str, List[str]]:
        """Map agent capabilities"""
        capabilities = {}

        agent_capability_map = {
            UnifiedAgentType.QUALITY_VALIDATOR: ["accuracy_check", "threshold_validation", "consistency_check"],
            UnifiedAgentType.PII_DETECTOR: ["pii_identification", "data_masking", "compliance_check"],
            UnifiedAgentType.TRANSLATION_AGENT: ["language_translation", "cultural_adaptation", "terminology_management"],
            UnifiedAgentType.AI_PROCESSOR: ["nlp_processing", "pattern_recognition", "content_generation"],
            UnifiedAgentType.WORKFLOW_CONTROLLER: ["task_routing", "progress_tracking", "dependency_management"]
        }

        for agent in agents:
            if agent in agent_capability_map:
                capabilities[agent.value] = agent_capability_map[agent]
            else:
                capabilities[agent.value] = ["general_processing"]

        return capabilities

    def _extract_quality_rubrics(self, requirements: List[ExtractedRequirement]) -> List[Dict[str, Any]]:
        """Extract quality rubrics from requirements"""
        rubrics = []

        for req in requirements:
            if req.category == UnifiedRequirementCategory.QUALITY_REQUIREMENTS:
                rubric = {
                    'requirement_id': req.id,
                    'metric': 'accuracy' if 'accuracy' in req.description.lower() else 'quality',
                    'threshold': req.quantitative_metrics.get('threshold', 0.95),
                    'evaluation_method': req.validation_method.value if req.validation_method else 'threshold',
                    'priority': req.priority
                }
                rubrics.append(rubric)

        return rubrics

    def _determine_evaluation_type(self, rubrics: List[Dict[str, Any]]) -> QualityEvaluationType:
        """Determine the primary evaluation type"""
        if not rubrics:
            return QualityEvaluationType.BINARY

        # Check evaluation methods in rubrics
        methods = [r.get('evaluation_method', '') for r in rubrics]

        if 'multi_criteria' in methods:
            return QualityEvaluationType.MULTI_CRITERIA
        elif 'statistical' in methods:
            return QualityEvaluationType.STATISTICAL
        elif 'threshold' in methods:
            return QualityEvaluationType.THRESHOLD
        else:
            return QualityEvaluationType.BINARY

    async def _calculate_resources(
        self,
        requirements: List[ExtractedRequirement],
        workflow: Optional[GeneratedWorkflow]
    ) -> QMResourcePlan:
        """Calculate resource requirements"""
        # Base calculations
        base_hours_per_requirement = 2
        total_requirements = len(requirements)
        total_hours = total_requirements * base_hours_per_requirement

        # Adjust for workflow automation
        if workflow:
            automation_factor = workflow.automation_percentage / 100
            total_hours *= (1 - automation_factor * 0.5)  # 50% reduction for full automation

        # Team size calculation
        team_size = max(2, min(10, total_requirements // 20))

        # Skills needed
        skills = list(set(
            agent.value.replace('_', ' ').title()
            for req in requirements
            for agent in req.agent_types_needed
        ))

        # Cost estimation (simplified)
        hourly_rate = 75  # Average hourly rate
        cost_estimate = total_hours * hourly_rate

        return QMResourcePlan(
            total_hours_required=total_hours,
            team_size_needed=team_size,
            skill_requirements=skills[:10],  # Top 10 skills
            tool_requirements=["Annotation Platform", "Quality Tools", "Review System"],
            training_hours=team_size * 8,  # 8 hours training per person
            cost_estimate=cost_estimate,
            timeline_weeks=max(1, int(total_hours / (team_size * 40))),
            risk_mitigation_strategies=[
                "Implement quality checkpoints",
                "Maintain backup resources",
                "Create detailed documentation"
            ]
        )

    def _calculate_savings(
        self,
        resource_plan: Optional[QMResourcePlan],
        workflow: Optional[GeneratedWorkflow]
    ) -> Dict[str, float]:
        """Calculate estimated savings"""
        savings = {}

        if resource_plan and workflow:
            # Time savings
            time_reduction = workflow.estimated_time_reduction / 100
            hours_saved = resource_plan.total_hours_required * time_reduction
            savings['hours_saved'] = hours_saved

            # Cost savings
            cost_saved = hours_saved * 75  # Using same hourly rate
            savings['cost_saved'] = cost_saved

            # Efficiency gain
            savings['efficiency_gain_percent'] = workflow.automation_percentage

            # Quality improvement (estimated)
            savings['quality_improvement_percent'] = 10.0  # Conservative estimate

        return savings

    def _generate_optimization_suggestions(self, workflow: Optional[GeneratedWorkflow]) -> List[str]:
        """Generate workflow optimization suggestions"""
        suggestions = []

        if workflow:
            if workflow.automation_percentage < 50:
                suggestions.append("Increase automation in manual stages")

            if workflow.total_agents > 10:
                suggestions.append("Consider consolidating similar agent functions")

            if workflow.quality_assurance_points < 3:
                suggestions.append("Add more quality checkpoints throughout workflow")

            for stage in workflow.stages:
                if stage.automation_level < 0.5 and stage.estimated_duration_minutes > 60:
                    suggestions.append(f"Consider automating {stage.name} stage to reduce duration")

        return suggestions

    def _get_extraction_methods(self, processed_doc: ProcessedDocument) -> List[str]:
        """Get extraction methods used"""
        methods = []

        if processed_doc.document_type == DocumentType.PDF:
            methods.append("PDF extraction")
        elif processed_doc.document_type == DocumentType.WORD:
            methods.append("DOCX extraction")
        elif processed_doc.document_type == DocumentType.EXCEL:
            methods.append("Excel extraction")
        else:
            methods.append("Text extraction")

        if processed_doc.quality_score > 0.8:
            methods.append("High-confidence extraction")

        return methods

    def _initialize_requirement_patterns(self) -> Dict[UnifiedRequirementCategory, List[str]]:
        """Initialize requirement extraction patterns"""
        return {
            UnifiedRequirementCategory.QUALITY_REQUIREMENTS: [
                "accuracy", "precision", "quality", "threshold", "error rate", "confidence"
            ],
            UnifiedRequirementCategory.WORKFLOW_STEPS: [
                "process", "workflow", "step", "stage", "procedure", "sequence"
            ],
            UnifiedRequirementCategory.COMPLIANCE_REQUIREMENTS: [
                "compliance", "regulation", "legal", "HIPAA", "GDPR", "audit"
            ],
            UnifiedRequirementCategory.SECURITY_REQUIREMENTS: [
                "security", "encryption", "authentication", "authorization", "PII", "privacy"
            ],
            UnifiedRequirementCategory.DATA_REQUIREMENTS: [
                "format", "schema", "structure", "input", "output", "data type"
            ]
        }

    def _initialize_agent_patterns(self) -> Dict[str, UnifiedAgentType]:
        """Initialize agent discovery patterns"""
        return {
            "quality": UnifiedAgentType.QUALITY_VALIDATOR,
            "consistency": UnifiedAgentType.CONSISTENCY_CHECKER,
            "compliance": UnifiedAgentType.COMPLIANCE_AUDITOR,
            "pii": UnifiedAgentType.PII_DETECTOR,
            "translation": UnifiedAgentType.TRANSLATION_AGENT,
            "transcription": UnifiedAgentType.TRANSCRIPTION_AGENT,
            "medical": UnifiedAgentType.MEDICAL_SPECIALIST,
            "legal": UnifiedAgentType.LEGAL_ADVISOR,
            "financial": UnifiedAgentType.FINANCIAL_ANALYST
        }

    async def cleanup(self):
        """Cleanup resources"""
        if self.stream_processor:
            await self.stream_processor.stop()
        if self.intelligence_engine:
            await self.intelligence_engine.stop()

        logger.info("Pipeline resources cleaned up")