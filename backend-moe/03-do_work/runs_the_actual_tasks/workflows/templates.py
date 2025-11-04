"""
Workflow Template Library
=========================

Pre-built workflow templates for common use cases.
Users can start with these templates and customize them.
"""

from typing import Dict, Any, List
from datetime import datetime
from .workflow_definition import WorkflowDefinition, create_simple_agent_workflow, create_entertainment_workflow
from .building_blocks import BuildingBlocks, DomainSpecificBlocks


class WorkflowTemplateLibrary:
    """
    Library of pre-built workflow templates.
    Templates are organized by domain and use case.
    """

    @staticmethod
    def get_all_templates() -> Dict[str, List[Dict[str, Any]]]:
        """Get all available workflow templates organized by category."""
        return {
            "general": [
                {
                    "id": "simple_agent",
                    "name": "Simple Agent Processing",
                    "description": "Basic workflow with single agent processing",
                    "complexity": "simple",
                    "estimated_time": "1-2 minutes",
                    "use_cases": ["Single task automation", "Quick processing"]
                },
                {
                    "id": "quality_pipeline",
                    "name": "Quality Assurance Pipeline",
                    "description": "Complete quality checking workflow with gates",
                    "complexity": "moderate",
                    "estimated_time": "5-10 minutes",
                    "use_cases": ["Quality control", "Content validation"]
                },
                {
                    "id": "parallel_processing",
                    "name": "Parallel Multi-Agent",
                    "description": "Process with multiple agents in parallel",
                    "complexity": "moderate",
                    "estimated_time": "3-5 minutes",
                    "use_cases": ["Fast processing", "Independent tasks"]
                }
            ],
            "entertainment": [
                {
                    "id": "entertainment_content",
                    "name": "Entertainment Content Processing",
                    "description": "Full entertainment content quality pipeline",
                    "complexity": "complex",
                    "estimated_time": "8-15 minutes",
                    "use_cases": ["Character mapping", "Content quality", "Platform formatting"]
                },
                {
                    "id": "character_resolution",
                    "name": "Character-Actor Resolution",
                    "description": "Focus on entity resolution for entertainment",
                    "complexity": "simple",
                    "estimated_time": "2-4 minutes",
                    "use_cases": ["Character mapping", "Entity disambiguation"]
                }
            ],
            "medical": [
                {
                    "id": "medical_compliance",
                    "name": "Medical Compliance Validation",
                    "description": "Comprehensive medical content compliance checking",
                    "complexity": "complex",
                    "estimated_time": "10-20 minutes",
                    "use_cases": ["HIPAA compliance", "Medical terminology", "Safety validation"]
                }
            ],
            "legal": [
                {
                    "id": "legal_precision",
                    "name": "Legal Document Precision",
                    "description": "Legal content precision and compliance validation",
                    "complexity": "complex",
                    "estimated_time": "12-25 minutes",
                    "use_cases": ["Legal precision", "Compliance checking", "Risk assessment"]
                }
            ]
        }

    @staticmethod
    def create_simple_agent_template() -> WorkflowDefinition:
        """Create a simple single-agent workflow template."""
        return create_simple_agent_workflow(
            workflow_id="template_simple_agent",
            agent_id="json_structure_validator",  # Default to a reliable agent
            name="Simple Agent Processing",
            description="Basic workflow template with input → agent → output",
            domain="general"
        )

    @staticmethod
    def create_quality_pipeline_template() -> WorkflowDefinition:
        """Create a comprehensive quality pipeline template."""
        workflow = WorkflowDefinition(
            id="template_quality_pipeline",
            name="Quality Assurance Pipeline",
            description="Complete quality checking workflow with validation gates",
            domain="general",
            tags=["quality", "validation", "pipeline"]
        )

        # Building blocks
        blocks = BuildingBlocks()

        # Add blocks
        input_block = blocks.create_input_block("input_1", "Content Input")
        workflow.add_block(input_block)

        # Primary processing
        processing_block = blocks.create_orchestrator_block(
            "orchestrator_1",
            "guideline_intelligence",
            "Content Processing"
        )
        processing_block.inputs = ["input_1"]
        workflow.add_block(processing_block)

        # Quality validation
        quality_gate = blocks.create_validation_gate_block(
            "quality_1",
            quality_threshold=0.9,
            "Quality Gate (90%)"
        )
        quality_gate.inputs = ["orchestrator_1"]
        workflow.add_block(quality_gate)

        # Human review for low quality
        human_review = blocks.create_human_review_block(
            "review_1",
            "Quality Review"
        )
        human_review.inputs = ["quality_1"]
        workflow.add_block(human_review)

        # Final validation
        final_validation = blocks.create_expert_agent_block(
            "final_1",
            "json_structure_validator",
            "Final Format Check"
        )
        final_validation.inputs = ["review_1"]
        workflow.add_block(final_validation)

        # Output
        output_block = blocks.create_output_block("output_1", "Final Results")
        output_block.inputs = ["final_1"]
        workflow.add_block(output_block)

        # Add execution steps
        from .workflow_definition import WorkflowStep
        steps = [
            WorkflowStep("step_1", "input_1", order=1),
            WorkflowStep("step_2", "orchestrator_1", depends_on=["step_1"], order=2),
            WorkflowStep("step_3", "quality_1", depends_on=["step_2"], order=3),
            WorkflowStep("step_4", "review_1", depends_on=["step_3"],
                        condition="quality_score < 0.9", order=4),
            WorkflowStep("step_5", "final_1", depends_on=["step_4"], order=5),
            WorkflowStep("step_6", "output_1", depends_on=["step_5"], order=6)
        ]

        for step in steps:
            workflow.add_step(step)

        return workflow

    @staticmethod
    def create_parallel_processing_template() -> WorkflowDefinition:
        """Create a parallel multi-agent processing template."""
        workflow = WorkflowDefinition(
            id="template_parallel_processing",
            name="Parallel Multi-Agent Processing",
            description="Process content with multiple agents in parallel for speed",
            domain="general",
            tags=["parallel", "multi-agent", "performance"]
        )

        blocks = BuildingBlocks()

        # Input
        input_block = blocks.create_input_block("input_1", "Source Data")
        workflow.add_block(input_block)

        # Split for parallel processing
        split_block = blocks.create_split_block("split_1", "size", "Split for Parallel")
        split_block.inputs = ["input_1"]
        workflow.add_block(split_block)

        # Parallel agents
        agent1 = blocks.create_expert_agent_block("agent_1", "entity_resolution_agent", "Entity Processing")
        agent1.inputs = ["split_1"]

        agent2 = blocks.create_expert_agent_block("agent_2", "intent_preservation_agent", "Intent Processing")
        agent2.inputs = ["split_1"]

        agent3 = blocks.create_expert_agent_block("agent_3", "json_structure_validator", "Format Processing")
        agent3.inputs = ["split_1"]

        workflow.add_block(agent1)
        workflow.add_block(agent2)
        workflow.add_block(agent3)

        # Merge results
        merge_block = blocks.create_merge_block("merge_1", "combine", "Combine Results")
        merge_block.inputs = ["agent_1", "agent_2", "agent_3"]
        workflow.add_block(merge_block)

        # Final validation
        validation = blocks.create_validation_gate_block("validation_1", 0.85, "Final Quality Check")
        validation.inputs = ["merge_1"]
        workflow.add_block(validation)

        # Output
        output_block = blocks.create_output_block("output_1", "Processed Results")
        output_block.inputs = ["validation_1"]
        workflow.add_block(output_block)

        # Add execution steps with parallel group
        from .workflow_definition import WorkflowStep
        steps = [
            WorkflowStep("step_1", "input_1", order=1),
            WorkflowStep("step_2", "split_1", depends_on=["step_1"], order=2),
            WorkflowStep("step_3a", "agent_1", depends_on=["step_2"], order=3, parallel_group="parallel_agents"),
            WorkflowStep("step_3b", "agent_2", depends_on=["step_2"], order=3, parallel_group="parallel_agents"),
            WorkflowStep("step_3c", "agent_3", depends_on=["step_2"], order=3, parallel_group="parallel_agents"),
            WorkflowStep("step_4", "merge_1", depends_on=["step_3a", "step_3b", "step_3c"], order=4),
            WorkflowStep("step_5", "validation_1", depends_on=["step_4"], order=5),
            WorkflowStep("step_6", "output_1", depends_on=["step_5"], order=6)
        ]

        for step in steps:
            workflow.add_step(step)

        return workflow

    @staticmethod
    def create_entertainment_content_template() -> WorkflowDefinition:
        """Create entertainment content processing template."""
        return create_entertainment_workflow(
            workflow_id="template_entertainment_content",
            name="Entertainment Content Processing"
        )

    @staticmethod
    def create_medical_compliance_template() -> WorkflowDefinition:
        """Create medical compliance validation template."""
        workflow = WorkflowDefinition(
            id="template_medical_compliance",
            name="Medical Compliance Validation",
            description="Comprehensive medical content compliance and safety checking",
            domain="medical",
            tags=["medical", "compliance", "HIPAA", "safety"]
        )

        blocks = BuildingBlocks()
        domain_blocks = DomainSpecificBlocks()

        # Input
        input_block = blocks.create_input_block("input_1", "Medical Content")
        workflow.add_block(input_block)

        # Medical compliance check
        compliance_block = domain_blocks.create_medical_compliance_block("compliance_1")
        compliance_block.inputs = ["input_1"]
        workflow.add_block(compliance_block)

        # Terminology validation
        terminology_block = blocks.create_expert_agent_block(
            "terminology_1",
            "domain_expert_persona",
            "Medical Terminology Check"
        )
        terminology_block.config["domain"] = "medical"
        terminology_block.inputs = ["compliance_1"]
        workflow.add_block(terminology_block)

        # Safety validation
        safety_gate = blocks.create_validation_gate_block(
            "safety_1",
            quality_threshold=0.95,  # Higher threshold for medical
            "Safety Validation Gate"
        )
        safety_gate.inputs = ["terminology_1"]
        workflow.add_block(safety_gate)

        # Mandatory human review for medical
        human_review = blocks.create_human_review_block(
            "review_1",
            "Medical Professional Review",
            "medical_approval"
        )
        human_review.inputs = ["safety_1"]
        workflow.add_block(human_review)

        # Final compliance certification
        final_compliance = blocks.create_expert_agent_block(
            "final_1",
            "compliance_validation_agent",
            "Final Compliance Certification"
        )
        final_compliance.inputs = ["review_1"]
        workflow.add_block(final_compliance)

        # Output
        output_block = blocks.create_output_block("output_1", "Certified Medical Content")
        output_block.inputs = ["final_1"]
        workflow.add_block(output_block)

        # Add execution steps
        from .workflow_definition import WorkflowStep
        steps = [
            WorkflowStep("step_1", "input_1", order=1),
            WorkflowStep("step_2", "compliance_1", depends_on=["step_1"], order=2),
            WorkflowStep("step_3", "terminology_1", depends_on=["step_2"], order=3),
            WorkflowStep("step_4", "safety_1", depends_on=["step_3"], order=4),
            WorkflowStep("step_5", "review_1", depends_on=["step_4"], order=5),
            WorkflowStep("step_6", "final_1", depends_on=["step_5"], order=6),
            WorkflowStep("step_7", "output_1", depends_on=["step_6"], order=7)
        ]

        for step in steps:
            workflow.add_step(step)

        return workflow

    @staticmethod
    def create_legal_precision_template() -> WorkflowDefinition:
        """Create legal document precision template."""
        workflow = WorkflowDefinition(
            id="template_legal_precision",
            name="Legal Document Precision Validation",
            description="Legal content precision, compliance, and risk assessment",
            domain="legal",
            tags=["legal", "precision", "compliance", "risk"]
        )

        blocks = BuildingBlocks()
        domain_blocks = DomainSpecificBlocks()

        # Input
        input_block = blocks.create_input_block("input_1", "Legal Document")
        workflow.add_block(input_block)

        # Legal precision check
        precision_block = domain_blocks.create_legal_precision_block("precision_1")
        precision_block.inputs = ["input_1"]
        workflow.add_block(precision_block)

        # Compliance validation
        compliance_block = blocks.create_expert_agent_block(
            "compliance_1",
            "compliance_validation_agent",
            "Legal Compliance Check"
        )
        compliance_block.config["domain"] = "legal"
        compliance_block.inputs = ["precision_1"]
        workflow.add_block(compliance_block)

        # Risk assessment
        risk_assessment = blocks.create_expert_agent_block(
            "risk_1",
            "domain_expert_persona",
            "Legal Risk Assessment"
        )
        risk_assessment.config["domain"] = "legal"
        risk_assessment.config["assessment_type"] = "risk"
        risk_assessment.inputs = ["compliance_1"]
        workflow.add_block(risk_assessment)

        # High-threshold quality gate
        quality_gate = blocks.create_validation_gate_block(
            "quality_1",
            quality_threshold=0.95,  # High threshold for legal
            "Legal Quality Gate"
        )
        quality_gate.inputs = ["risk_1"]
        workflow.add_block(quality_gate)

        # Legal professional review
        legal_review = blocks.create_human_review_block(
            "review_1",
            "Legal Professional Review",
            "legal_approval"
        )
        legal_review.inputs = ["quality_1"]
        workflow.add_block(legal_review)

        # Final validation
        final_validation = blocks.create_expert_agent_block(
            "final_1",
            "json_structure_validator",
            "Final Document Format"
        )
        final_validation.inputs = ["review_1"]
        workflow.add_block(final_validation)

        # Output
        output_block = blocks.create_output_block("output_1", "Validated Legal Document")
        output_block.inputs = ["final_1"]
        workflow.add_block(output_block)

        # Add execution steps
        from .workflow_definition import WorkflowStep
        steps = [
            WorkflowStep("step_1", "input_1", order=1),
            WorkflowStep("step_2", "precision_1", depends_on=["step_1"], order=2),
            WorkflowStep("step_3", "compliance_1", depends_on=["step_2"], order=3),
            WorkflowStep("step_4", "risk_1", depends_on=["step_3"], order=4),
            WorkflowStep("step_5", "quality_1", depends_on=["step_4"], order=5),
            WorkflowStep("step_6", "review_1", depends_on=["step_5"], order=6),
            WorkflowStep("step_7", "final_1", depends_on=["step_6"], order=7),
            WorkflowStep("step_8", "output_1", depends_on=["step_7"], order=8)
        ]

        for step in steps:
            workflow.add_step(step)

        return workflow

    @staticmethod
    def get_template_by_id(template_id: str) -> WorkflowDefinition:
        """Get a specific template by ID."""
        template_map = {
            "simple_agent": WorkflowTemplateLibrary.create_simple_agent_template,
            "quality_pipeline": WorkflowTemplateLibrary.create_quality_pipeline_template,
            "parallel_processing": WorkflowTemplateLibrary.create_parallel_processing_template,
            "entertainment_content": WorkflowTemplateLibrary.create_entertainment_content_template,
            "medical_compliance": WorkflowTemplateLibrary.create_medical_compliance_template,
            "legal_precision": WorkflowTemplateLibrary.create_legal_precision_template
        }

        if template_id not in template_map:
            raise ValueError(f"Template '{template_id}' not found")

        return template_map[template_id]()

    @staticmethod
    def customize_template(
        template_id: str,
        customizations: Dict[str, Any]
    ) -> WorkflowDefinition:
        """
        Create a customized version of a template.

        Args:
            template_id: Base template to customize
            customizations: Dictionary of customizations to apply
                - name: New workflow name
                - description: New description
                - domain: Target domain
                - agent_substitutions: Dict of agent_id -> new_agent_id
                - quality_thresholds: Dict of block_id -> threshold
                - timeout_adjustments: Dict of block_id -> timeout
        """
        workflow = WorkflowTemplateLibrary.get_template_by_id(template_id)

        # Apply basic customizations
        if "name" in customizations:
            workflow.name = customizations["name"]
        if "description" in customizations:
            workflow.description = customizations["description"]
        if "domain" in customizations:
            workflow.domain = customizations["domain"]

        # Apply agent substitutions
        if "agent_substitutions" in customizations:
            for block in workflow.blocks:
                if block.agent_id and block.agent_id in customizations["agent_substitutions"]:
                    block.agent_id = customizations["agent_substitutions"][block.agent_id]

        # Apply quality threshold adjustments
        if "quality_thresholds" in customizations:
            for block in workflow.blocks:
                if block.id in customizations["quality_thresholds"]:
                    block.quality_threshold = customizations["quality_thresholds"][block.id]

        # Apply timeout adjustments
        if "timeout_adjustments" in customizations:
            for block in workflow.blocks:
                if block.id in customizations["timeout_adjustments"]:
                    if "timeout" in block.config:
                        block.config["timeout"] = customizations["timeout_adjustments"][block.id]

        # Generate new workflow ID
        workflow.id = f"custom_{template_id}_{int(datetime.now().timestamp())}"
        workflow.updated_at = datetime.now().isoformat()

        return workflow