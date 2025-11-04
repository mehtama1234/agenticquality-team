"""
Workflow Definition System
==========================

Defines the structure and schema for user-configurable workflows.
Supports YAML/JSON serialization for frontend workflow builder.
"""

from typing import Dict, Any, List, Optional, Union
from dataclasses import dataclass, field
from enum import Enum
import json
import yaml
from datetime import datetime


class BlockType(Enum):
    """Types of workflow building blocks"""
    # Agent Blocks
    EXPERT_AGENT = "expert_agent"
    ORCHESTRATOR = "orchestrator"
    CUSTOM_AGENT = "custom_agent"

    # Flow Control
    SEQUENTIAL = "sequential"
    PARALLEL = "parallel"
    CONDITIONAL = "conditional"
    LOOP = "loop"
    WAIT = "wait"

    # Data Blocks
    INPUT = "input"
    OUTPUT = "output"
    TRANSFORM = "transform"
    MERGE = "merge"
    SPLIT = "split"

    # Quality Control
    VALIDATION_GATE = "validation_gate"
    HUMAN_REVIEW = "human_review"
    FEEDBACK_LOOP = "feedback_loop"
    ERROR_HANDLER = "error_handler"


class FlowControl(Enum):
    """Flow control patterns"""
    SEQUENCE = "sequence"
    PARALLEL = "parallel"
    BRANCH = "branch"
    MERGE = "merge"
    LOOP = "loop"
    CONDITIONAL = "conditional"


@dataclass
class WorkflowBlock:
    """
    Individual building block in a workflow.
    Represents a single operation or control structure.
    """
    id: str
    type: BlockType
    name: str
    description: str
    config: Dict[str, Any] = field(default_factory=dict)
    position: Dict[str, float] = field(default_factory=dict)  # x, y coordinates for UI
    inputs: List[str] = field(default_factory=list)  # Input connection IDs
    outputs: List[str] = field(default_factory=list)  # Output connection IDs

    # Agent-specific fields
    agent_id: Optional[str] = None
    agent_type: Optional[str] = None

    # Flow control fields
    flow_control: Optional[FlowControl] = None
    conditions: Optional[Dict[str, Any]] = None

    # Data transformation fields
    transformation_logic: Optional[str] = None
    field_mappings: Optional[Dict[str, str]] = None

    # Quality control fields
    quality_threshold: Optional[float] = None
    validation_rules: Optional[List[str]] = None

    # Error handling
    error_handling: Optional[Dict[str, Any]] = None
    retry_config: Optional[Dict[str, Any]] = None

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization"""
        result = {
            "id": self.id,
            "type": self.type.value,
            "name": self.name,
            "description": self.description,
            "config": self.config,
            "position": self.position,
            "inputs": self.inputs,
            "outputs": self.outputs
        }

        # Add optional fields if present
        if self.agent_id:
            result["agent_id"] = self.agent_id
        if self.agent_type:
            result["agent_type"] = self.agent_type
        if self.flow_control:
            result["flow_control"] = self.flow_control.value
        if self.conditions:
            result["conditions"] = self.conditions
        if self.transformation_logic:
            result["transformation_logic"] = self.transformation_logic
        if self.field_mappings:
            result["field_mappings"] = self.field_mappings
        if self.quality_threshold is not None:
            result["quality_threshold"] = self.quality_threshold
        if self.validation_rules:
            result["validation_rules"] = self.validation_rules
        if self.error_handling:
            result["error_handling"] = self.error_handling
        if self.retry_config:
            result["retry_config"] = self.retry_config

        return result

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'WorkflowBlock':
        """Create from dictionary"""
        return cls(
            id=data["id"],
            type=BlockType(data["type"]),
            name=data["name"],
            description=data["description"],
            config=data.get("config", {}),
            position=data.get("position", {}),
            inputs=data.get("inputs", []),
            outputs=data.get("outputs", []),
            agent_id=data.get("agent_id"),
            agent_type=data.get("agent_type"),
            flow_control=FlowControl(data["flow_control"]) if "flow_control" in data else None,
            conditions=data.get("conditions"),
            transformation_logic=data.get("transformation_logic"),
            field_mappings=data.get("field_mappings"),
            quality_threshold=data.get("quality_threshold"),
            validation_rules=data.get("validation_rules"),
            error_handling=data.get("error_handling"),
            retry_config=data.get("retry_config")
        )


@dataclass
class WorkflowStep:
    """
    Execution step in a workflow.
    Links blocks together in execution order.
    """
    step_id: str
    block_id: str
    depends_on: List[str] = field(default_factory=list)  # Step IDs this depends on
    parallel_group: Optional[str] = None  # For parallel execution
    condition: Optional[str] = None  # Condition for execution
    order: int = 0

    def to_dict(self) -> Dict[str, Any]:
        return {
            "step_id": self.step_id,
            "block_id": self.block_id,
            "depends_on": self.depends_on,
            "parallel_group": self.parallel_group,
            "condition": self.condition,
            "order": self.order
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'WorkflowStep':
        return cls(
            step_id=data["step_id"],
            block_id=data["block_id"],
            depends_on=data.get("depends_on", []),
            parallel_group=data.get("parallel_group"),
            condition=data.get("condition"),
            order=data.get("order", 0)
        )


@dataclass
class WorkflowDefinition:
    """
    Complete workflow definition that can be executed by the workflow engine.
    Serializable to/from YAML/JSON for frontend workflow builder.
    """
    id: str
    name: str
    description: str
    version: str = "1.0.0"
    domain: str = "general"
    tags: List[str] = field(default_factory=list)

    # Workflow structure
    blocks: List[WorkflowBlock] = field(default_factory=list)
    steps: List[WorkflowStep] = field(default_factory=list)

    # Metadata
    created_by: str = "system"
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    updated_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())

    # Configuration
    timeout_seconds: int = 300
    retry_policy: Dict[str, Any] = field(default_factory=dict)
    error_handling: Dict[str, Any] = field(default_factory=dict)

    # Input/Output schemas
    input_schema: Dict[str, Any] = field(default_factory=dict)
    output_schema: Dict[str, Any] = field(default_factory=dict)

    def add_block(self, block: WorkflowBlock) -> None:
        """Add a block to the workflow"""
        self.blocks.append(block)
        self.updated_at = datetime.utcnow().isoformat()

    def add_step(self, step: WorkflowStep) -> None:
        """Add an execution step to the workflow"""
        self.steps.append(step)
        self.updated_at = datetime.utcnow().isoformat()

    def get_block(self, block_id: str) -> Optional[WorkflowBlock]:
        """Get a block by ID"""
        for block in self.blocks:
            if block.id == block_id:
                return block
        return None

    def get_step(self, step_id: str) -> Optional[WorkflowStep]:
        """Get a step by ID"""
        for step in self.steps:
            if step.step_id == step_id:
                return step
        return None

    def validate(self) -> List[str]:
        """Validate workflow definition and return list of errors"""
        errors = []

        # Check for required fields
        if not self.name:
            errors.append("Workflow name is required")
        if not self.blocks:
            errors.append("Workflow must have at least one block")
        if not self.steps:
            errors.append("Workflow must have at least one step")

        # Validate block references in steps
        block_ids = {block.id for block in self.blocks}
        for step in self.steps:
            if step.block_id not in block_ids:
                errors.append(f"Step {step.step_id} references non-existent block {step.block_id}")

        # Validate step dependencies
        step_ids = {step.step_id for step in self.steps}
        for step in self.steps:
            for dep in step.depends_on:
                if dep not in step_ids:
                    errors.append(f"Step {step.step_id} depends on non-existent step {dep}")

        # Check for circular dependencies
        if self._has_circular_dependencies():
            errors.append("Workflow has circular dependencies")

        return errors

    def _has_circular_dependencies(self) -> bool:
        """Check for circular dependencies in workflow steps"""
        # Simple cycle detection using DFS
        visited = set()
        rec_stack = set()

        def has_cycle(step_id: str) -> bool:
            visited.add(step_id)
            rec_stack.add(step_id)

            step = self.get_step(step_id)
            if step:
                for dep in step.depends_on:
                    if dep not in visited:
                        if has_cycle(dep):
                            return True
                    elif dep in rec_stack:
                        return True

            rec_stack.remove(step_id)
            return False

        for step in self.steps:
            if step.step_id not in visited:
                if has_cycle(step.step_id):
                    return True

        return False

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization"""
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "version": self.version,
            "domain": self.domain,
            "tags": self.tags,
            "blocks": [block.to_dict() for block in self.blocks],
            "steps": [step.to_dict() for step in self.steps],
            "created_by": self.created_by,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
            "timeout_seconds": self.timeout_seconds,
            "retry_policy": self.retry_policy,
            "error_handling": self.error_handling,
            "input_schema": self.input_schema,
            "output_schema": self.output_schema
        }

    def to_json(self) -> str:
        """Serialize to JSON string"""
        return json.dumps(self.to_dict(), indent=2)

    def to_yaml(self) -> str:
        """Serialize to YAML string"""
        return yaml.dump(self.to_dict(), default_flow_style=False)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'WorkflowDefinition':
        """Create from dictionary"""
        workflow = cls(
            id=data["id"],
            name=data["name"],
            description=data["description"],
            version=data.get("version", "1.0.0"),
            domain=data.get("domain", "general"),
            tags=data.get("tags", []),
            created_by=data.get("created_by", "system"),
            created_at=data.get("created_at", datetime.utcnow().isoformat()),
            updated_at=data.get("updated_at", datetime.utcnow().isoformat()),
            timeout_seconds=data.get("timeout_seconds", 300),
            retry_policy=data.get("retry_policy", {}),
            error_handling=data.get("error_handling", {}),
            input_schema=data.get("input_schema", {}),
            output_schema=data.get("output_schema", {})
        )

        # Add blocks and steps
        for block_data in data.get("blocks", []):
            workflow.add_block(WorkflowBlock.from_dict(block_data))

        for step_data in data.get("steps", []):
            workflow.add_step(WorkflowStep.from_dict(step_data))

        return workflow

    @classmethod
    def from_json(cls, json_str: str) -> 'WorkflowDefinition':
        """Create from JSON string"""
        data = json.loads(json_str)
        return cls.from_dict(data)

    @classmethod
    def from_yaml(cls, yaml_str: str) -> 'WorkflowDefinition':
        """Create from YAML string"""
        data = yaml.safe_load(yaml_str)
        return cls.from_dict(data)


# Helper functions for creating common workflow patterns
def create_simple_agent_workflow(
    workflow_id: str,
    agent_id: str,
    name: str,
    description: str,
    domain: str = "general"
) -> WorkflowDefinition:
    """Create a simple workflow with input -> agent -> output"""
    workflow = WorkflowDefinition(
        id=workflow_id,
        name=name,
        description=description,
        domain=domain
    )

    # Input block
    input_block = WorkflowBlock(
        id="input_1",
        type=BlockType.INPUT,
        name="Input Data",
        description="Accept input data for processing",
        config={"input_type": "auto"}
    )

    # Agent block
    agent_block = WorkflowBlock(
        id="agent_1",
        type=BlockType.EXPERT_AGENT,
        name=f"Agent: {agent_id}",
        description=f"Process data with {agent_id}",
        agent_id=agent_id,
        inputs=["input_1"],
        config={"timeout": 30}
    )

    # Output block
    output_block = WorkflowBlock(
        id="output_1",
        type=BlockType.OUTPUT,
        name="Output Results",
        description="Return processed results",
        inputs=["agent_1"],
        config={"output_format": "json"}
    )

    workflow.add_block(input_block)
    workflow.add_block(agent_block)
    workflow.add_block(output_block)

    # Add execution steps
    workflow.add_step(WorkflowStep("step_1", "input_1", order=1))
    workflow.add_step(WorkflowStep("step_2", "agent_1", depends_on=["step_1"], order=2))
    workflow.add_step(WorkflowStep("step_3", "output_1", depends_on=["step_2"], order=3))

    return workflow


def create_entertainment_workflow(workflow_id: str, name: str) -> WorkflowDefinition:
    """Create a typical entertainment domain workflow"""
    workflow = WorkflowDefinition(
        id=workflow_id,
        name=name,
        description="Entertainment content processing workflow",
        domain="entertainment",
        tags=["entertainment", "content", "quality"]
    )

    # Input
    input_block = WorkflowBlock(
        id="input_1",
        type=BlockType.INPUT,
        name="Content Input",
        description="Accept entertainment content for processing"
    )

    # Entity Resolution
    entity_block = WorkflowBlock(
        id="entity_1",
        type=BlockType.EXPERT_AGENT,
        name="Entity Resolution",
        description="Resolve character-actor mappings",
        agent_id="entity_resolution_agent",
        inputs=["input_1"]
    )

    # Intent Preservation (parallel with entity)
    intent_block = WorkflowBlock(
        id="intent_1",
        type=BlockType.EXPERT_AGENT,
        name="Intent Preservation",
        description="Preserve content intent during processing",
        agent_id="intent_preservation_agent",
        inputs=["input_1"]
    )

    # Merge results
    merge_block = WorkflowBlock(
        id="merge_1",
        type=BlockType.MERGE,
        name="Merge Results",
        description="Combine entity and intent results",
        inputs=["entity_1", "intent_1"]
    )

    # JSON validation
    json_block = WorkflowBlock(
        id="json_1",
        type=BlockType.EXPERT_AGENT,
        name="JSON Validation",
        description="Validate output format",
        agent_id="json_structure_validator",
        inputs=["merge_1"]
    )

    # Quality gate
    quality_block = WorkflowBlock(
        id="quality_1",
        type=BlockType.VALIDATION_GATE,
        name="Quality Gate",
        description="Check quality threshold",
        quality_threshold=0.9,
        inputs=["json_1"]
    )

    # Output
    output_block = WorkflowBlock(
        id="output_1",
        type=BlockType.OUTPUT,
        name="Final Output",
        description="Return processed content",
        inputs=["quality_1"]
    )

    # Add all blocks
    for block in [input_block, entity_block, intent_block, merge_block,
                  json_block, quality_block, output_block]:
        workflow.add_block(block)

    # Add execution steps
    workflow.add_step(WorkflowStep("step_1", "input_1", order=1))
    workflow.add_step(WorkflowStep("step_2a", "entity_1", depends_on=["step_1"], order=2, parallel_group="parallel_1"))
    workflow.add_step(WorkflowStep("step_2b", "intent_1", depends_on=["step_1"], order=2, parallel_group="parallel_1"))
    workflow.add_step(WorkflowStep("step_3", "merge_1", depends_on=["step_2a", "step_2b"], order=3))
    workflow.add_step(WorkflowStep("step_4", "json_1", depends_on=["step_3"], order=4))
    workflow.add_step(WorkflowStep("step_5", "quality_1", depends_on=["step_4"], order=5))
    workflow.add_step(WorkflowStep("step_6", "output_1", depends_on=["step_5"], order=6))

    return workflow