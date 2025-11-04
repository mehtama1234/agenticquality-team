"""
Workflow Building Blocks
========================

Pre-defined building blocks for common workflow patterns.
These blocks can be used in the frontend workflow builder.
"""

from typing import Dict, Any, List
from .workflow_definition import WorkflowBlock, BlockType, FlowControl


class BuildingBlocks:
    """
    Factory for creating common workflow building blocks.
    Provides templates that users can customize in the frontend.
    """

    @staticmethod
    def create_input_block(
        block_id: str,
        name: str = "Input Data",
        input_type: str = "auto",
        schema: Dict[str, Any] = None
    ) -> WorkflowBlock:
        """Create an input block for accepting data."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.INPUT,
            name=name,
            description="Accept input data for workflow processing",
            config={
                "input_type": input_type,  # auto, file, api, manual
                "schema": schema or {},
                "validation": "optional"
            }
        )

    @staticmethod
    def create_output_block(
        block_id: str,
        name: str = "Output Results",
        output_format: str = "json"
    ) -> WorkflowBlock:
        """Create an output block for returning results."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.OUTPUT,
            name=name,
            description="Return processed results from workflow",
            config={
                "output_format": output_format,  # json, csv, xml, pdf
                "include_metadata": True,
                "compression": "none"
            }
        )

    @staticmethod
    def create_expert_agent_block(
        block_id: str,
        agent_id: str,
        name: str = None,
        timeout: int = 30
    ) -> WorkflowBlock:
        """Create a block for a specific expert agent."""
        display_name = name or f"Agent: {agent_id}"
        return WorkflowBlock(
            id=block_id,
            type=BlockType.EXPERT_AGENT,
            name=display_name,
            description=f"Process data using {agent_id}",
            agent_id=agent_id,
            config={
                "timeout": timeout,
                "retry_attempts": 3,
                "quality_threshold": 0.8
            }
        )

    @staticmethod
    def create_orchestrator_block(
        block_id: str,
        orchestrator_type: str = "guideline_intelligence",
        name: str = "Multi-Expert Processing"
    ) -> WorkflowBlock:
        """Create a block for orchestrated multi-agent processing."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.ORCHESTRATOR,
            name=name,
            description="Coordinate multiple expert agents for complex processing",
            agent_type=orchestrator_type,
            config={
                "coordination_mode": "adaptive",
                "timeout": 120,
                "quality_threshold": 0.85,
                "expert_selection": "auto"
            }
        )

    @staticmethod
    def create_validation_gate_block(
        block_id: str,
        quality_threshold: float = 0.9,
        name: str = "Quality Gate"
    ) -> WorkflowBlock:
        """Create a quality validation gate."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.VALIDATION_GATE,
            name=name,
            description=f"Ensure quality meets {quality_threshold:.0%} threshold",
            quality_threshold=quality_threshold,
            config={
                "validation_type": "quality_score",
                "fallback_action": "human_review",
                "strict_mode": False
            },
            validation_rules=[
                "quality_score >= threshold",
                "no_critical_errors",
                "required_fields_present"
            ]
        )

    @staticmethod
    def create_human_review_block(
        block_id: str,
        name: str = "Human Review",
        review_type: str = "quality_check"
    ) -> WorkflowBlock:
        """Create a human review checkpoint."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.HUMAN_REVIEW,
            name=name,
            description="Human review and approval checkpoint",
            config={
                "review_type": review_type,  # quality_check, approval, feedback
                "timeout_hours": 24,
                "escalation_enabled": True,
                "skip_conditions": ["high_confidence", "auto_approved_user"]
            }
        )

    @staticmethod
    def create_parallel_block(
        block_id: str,
        parallel_branches: List[str],
        name: str = "Parallel Processing"
    ) -> WorkflowBlock:
        """Create a parallel execution control block."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.PARALLEL,
            name=name,
            description="Execute multiple branches in parallel",
            flow_control=FlowControl.PARALLEL,
            config={
                "branches": parallel_branches,
                "wait_for_all": True,
                "timeout": 300,
                "failure_policy": "continue"  # continue, stop_all, stop_branch
            }
        )

    @staticmethod
    def create_conditional_block(
        block_id: str,
        condition: str,
        name: str = "Conditional Branch"
    ) -> WorkflowBlock:
        """Create a conditional branching block."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.CONDITIONAL,
            name=name,
            description=f"Branch execution based on: {condition}",
            flow_control=FlowControl.CONDITIONAL,
            conditions={
                "if": condition,
                "then_block": None,  # To be set by user
                "else_block": None   # To be set by user
            },
            config={
                "condition_type": "expression",  # expression, quality_score, field_value
                "evaluation_mode": "runtime"
            }
        )

    @staticmethod
    def create_merge_block(
        block_id: str,
        merge_strategy: str = "combine",
        name: str = "Merge Results"
    ) -> WorkflowBlock:
        """Create a block to merge results from multiple sources."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.MERGE,
            name=name,
            description="Combine results from multiple processing branches",
            config={
                "merge_strategy": merge_strategy,  # combine, union, intersection, custom
                "conflict_resolution": "latest",   # latest, highest_quality, manual
                "preserve_metadata": True
            }
        )

    @staticmethod
    def create_transform_block(
        block_id: str,
        transformation_type: str = "field_mapping",
        name: str = "Data Transform"
    ) -> WorkflowBlock:
        """Create a data transformation block."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.TRANSFORM,
            name=name,
            description="Transform data between processing steps",
            config={
                "transformation_type": transformation_type,  # field_mapping, script, template
                "language": "python",  # python, javascript, jq
                "preserve_original": False
            },
            field_mappings={},  # To be configured by user
            transformation_logic=""  # To be configured by user
        )

    @staticmethod
    def create_split_block(
        block_id: str,
        split_criteria: str = "size",
        name: str = "Split Data"
    ) -> WorkflowBlock:
        """Create a block to split data for parallel processing."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.SPLIT,
            name=name,
            description="Split data into chunks for parallel processing",
            config={
                "split_criteria": split_criteria,  # size, field, condition
                "chunk_size": 100,
                "overlap": 0,
                "preserve_order": True
            }
        )

    @staticmethod
    def create_error_handler_block(
        block_id: str,
        strategy: str = "retry",
        name: str = "Error Handler"
    ) -> WorkflowBlock:
        """Create an error handling block."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.ERROR_HANDLER,
            name=name,
            description="Handle errors and implement recovery strategies",
            config={
                "strategy": strategy,  # retry, fallback, skip, manual
                "max_retries": 3,
                "retry_delay": 5,
                "escalate_after": 10
            },
            error_handling={
                "catch_all": True,
                "log_errors": True,
                "notify_on_failure": False
            }
        )

    @staticmethod
    def create_wait_block(
        block_id: str,
        wait_type: str = "time",
        duration: int = 60,
        name: str = "Wait"
    ) -> WorkflowBlock:
        """Create a wait/delay block."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.WAIT,
            name=name,
            description=f"Wait for {duration} seconds or specific condition",
            config={
                "wait_type": wait_type,  # time, condition, event
                "duration": duration,
                "timeout": 3600,
                "check_interval": 10
            }
        )

    @staticmethod
    def create_feedback_loop_block(
        block_id: str,
        feedback_type: str = "quality",
        name: str = "Feedback Loop"
    ) -> WorkflowBlock:
        """Create a feedback collection and learning block."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.FEEDBACK_LOOP,
            name=name,
            description="Collect feedback and improve processing",
            config={
                "feedback_type": feedback_type,  # quality, performance, user
                "collection_method": "automatic",  # automatic, manual, hybrid
                "learning_enabled": True,
                "feedback_threshold": 0.1
            }
        )


class DomainSpecificBlocks:
    """
    Domain-specific building blocks for common patterns.
    """

    @staticmethod
    def create_entertainment_entity_resolution_block(block_id: str) -> WorkflowBlock:
        """Create block specifically for entertainment entity resolution."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.EXPERT_AGENT,
            name="Character-Actor Mapping",
            description="Resolve character to actor mappings in entertainment content",
            agent_id="entity_resolution_agent",
            config={
                "domain": "entertainment",
                "entity_types": ["character", "actor", "show", "episode"],
                "confidence_threshold": 0.85,
                "disambiguation_enabled": True
            }
        )

    @staticmethod
    def create_content_quality_pipeline_block(block_id: str) -> WorkflowBlock:
        """Create a comprehensive content quality pipeline."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.ORCHESTRATOR,
            name="Content Quality Pipeline",
            description="Full content quality assessment and improvement",
            agent_type="guideline_intelligence",
            config={
                "pipeline_stages": [
                    "entity_resolution",
                    "intent_preservation",
                    "format_validation",
                    "quality_scoring"
                ],
                "quality_gates": True,
                "auto_improvement": True
            }
        )

    @staticmethod
    def create_medical_compliance_block(block_id: str) -> WorkflowBlock:
        """Create medical domain compliance validation block."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.EXPERT_AGENT,
            name="Medical Compliance Check",
            description="Validate content against medical regulations and standards",
            agent_id="compliance_validation_agent",
            config={
                "domain": "medical",
                "regulations": ["HIPAA", "FDA", "medical_terminology"],
                "severity_levels": ["critical", "warning", "info"],
                "auto_fix": False
            }
        )

    @staticmethod
    def create_legal_precision_block(block_id: str) -> WorkflowBlock:
        """Create legal domain precision validation block."""
        return WorkflowBlock(
            id=block_id,
            type=BlockType.EXPERT_AGENT,
            name="Legal Precision Validation",
            description="Ensure legal precision and compliance in content",
            agent_id="compliance_validation_agent",
            config={
                "domain": "legal",
                "precision_level": "high",
                "jurisdiction_aware": True,
                "risk_assessment": True
            }
        )


class BlockCatalog:
    """
    Catalog of all available building blocks for the frontend.
    """

    @classmethod
    def get_all_block_types(cls) -> Dict[str, List[Dict[str, Any]]]:
        """Get catalog of all available block types for frontend display."""
        return {
            "data_blocks": [
                {
                    "type": "input",
                    "name": "Input Data",
                    "description": "Accept data into the workflow",
                    "icon": "📥",
                    "category": "data"
                },
                {
                    "type": "output",
                    "name": "Output Results",
                    "description": "Return results from the workflow",
                    "icon": "📤",
                    "category": "data"
                },
                {
                    "type": "transform",
                    "name": "Transform Data",
                    "description": "Modify data between steps",
                    "icon": "🔄",
                    "category": "data"
                },
                {
                    "type": "merge",
                    "name": "Merge Results",
                    "description": "Combine data from multiple sources",
                    "icon": "🔀",
                    "category": "data"
                },
                {
                    "type": "split",
                    "name": "Split Data",
                    "description": "Divide data for parallel processing",
                    "icon": "📊",
                    "category": "data"
                }
            ],
            "ai_blocks": [
                {
                    "type": "expert_agent",
                    "name": "Expert Agent",
                    "description": "Process with specialized AI agent",
                    "icon": "🤖",
                    "category": "ai"
                },
                {
                    "type": "orchestrator",
                    "name": "Multi-Agent Orchestrator",
                    "description": "Coordinate multiple AI agents",
                    "icon": "🎭",
                    "category": "ai"
                },
                {
                    "type": "custom_agent",
                    "name": "Custom Agent",
                    "description": "Use your generated custom agent",
                    "icon": "⚙️",
                    "category": "ai"
                }
            ],
            "flow_control": [
                {
                    "type": "sequential",
                    "name": "Sequential Flow",
                    "description": "Execute steps in order",
                    "icon": "➡️",
                    "category": "flow"
                },
                {
                    "type": "parallel",
                    "name": "Parallel Flow",
                    "description": "Execute multiple branches simultaneously",
                    "icon": "⚡",
                    "category": "flow"
                },
                {
                    "type": "conditional",
                    "name": "Conditional Branch",
                    "description": "Branch based on conditions",
                    "icon": "🔀",
                    "category": "flow"
                },
                {
                    "type": "loop",
                    "name": "Loop",
                    "description": "Repeat until condition met",
                    "icon": "🔁",
                    "category": "flow"
                },
                {
                    "type": "wait",
                    "name": "Wait/Delay",
                    "description": "Pause execution",
                    "icon": "⏸️",
                    "category": "flow"
                }
            ],
            "quality_blocks": [
                {
                    "type": "validation_gate",
                    "name": "Quality Gate",
                    "description": "Quality threshold checkpoint",
                    "icon": "✅",
                    "category": "quality"
                },
                {
                    "type": "human_review",
                    "name": "Human Review",
                    "description": "Manual review checkpoint",
                    "icon": "👤",
                    "category": "quality"
                },
                {
                    "type": "feedback_loop",
                    "name": "Feedback Loop",
                    "description": "Collect and apply feedback",
                    "icon": "🔄",
                    "category": "quality"
                },
                {
                    "type": "error_handler",
                    "name": "Error Handler",
                    "description": "Handle errors and recovery",
                    "icon": "🛠️",
                    "category": "quality"
                }
            ]
        }

    @classmethod
    def get_domain_specific_blocks(cls) -> Dict[str, List[Dict[str, Any]]]:
        """Get domain-specific pre-configured blocks."""
        return {
            "entertainment": [
                {
                    "type": "entity_resolution",
                    "name": "Character-Actor Mapping",
                    "description": "Resolve character to actor mappings",
                    "icon": "🎬",
                    "agent_id": "entity_resolution_agent"
                },
                {
                    "type": "intent_preservation",
                    "name": "Content Intent Protection",
                    "description": "Preserve content meaning during processing",
                    "icon": "🎯",
                    "agent_id": "intent_preservation_agent"
                }
            ],
            "medical": [
                {
                    "type": "compliance_validation",
                    "name": "Medical Compliance",
                    "description": "Validate medical content compliance",
                    "icon": "🏥",
                    "agent_id": "compliance_validation_agent"
                }
            ],
            "legal": [
                {
                    "type": "legal_precision",
                    "name": "Legal Precision Check",
                    "description": "Ensure legal precision and accuracy",
                    "icon": "⚖️",
                    "agent_id": "compliance_validation_agent"
                }
            ]
        }