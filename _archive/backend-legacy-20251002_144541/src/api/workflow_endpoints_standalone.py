"""
Standalone Workflow API Endpoints
==================================

FastAPI endpoints for workflow management that work independently of MOE dependencies.
Provides user-configurable workflow building blocks for frontend integration.
"""

from typing import Dict, Any, List, Optional
from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel, Field
import asyncio
import uuid
import json
from datetime import datetime


router = APIRouter(prefix="/api/workflows", tags=["workflows"])

# Pydantic models for API requests/responses
class WorkflowExecutionRequest(BaseModel):
    workflow_id: str
    input_data: Dict[str, Any]
    execution_config: Optional[Dict[str, Any]] = Field(default_factory=dict)

class WorkflowExecutionResponse(BaseModel):
    execution_id: str
    status: str
    workflow_id: str
    started_at: str
    estimated_completion: Optional[str] = None
    current_step: Optional[str] = None

class WorkflowStatusResponse(BaseModel):
    execution_id: str
    status: str
    progress: float
    current_step: Optional[str] = None
    completed_steps: List[str]
    pending_steps: List[str]
    output_data: Optional[Dict[str, Any]] = None
    error_message: Optional[str] = None
    execution_time_seconds: float
    quality_score: Optional[float] = None

class BuildingBlockResponse(BaseModel):
    type: str
    name: str
    description: str
    icon: str
    category: str
    config_schema: Dict[str, Any] = Field(default_factory=dict)


# Active executions tracking
active_executions: Dict[str, Dict[str, Any]] = {}


@router.get("/building-blocks", response_model=Dict[str, List[BuildingBlockResponse]])
async def get_building_blocks():
    """Get all available workflow building blocks for frontend workflow builder"""
    try:
        return {
            "data_blocks": [
                BuildingBlockResponse(
                    type="input",
                    name="Input Data",
                    description="Accept data into the workflow",
                    icon="📥",
                    category="data"
                ),
                BuildingBlockResponse(
                    type="output",
                    name="Output Results",
                    description="Return results from the workflow",
                    icon="📤",
                    category="data"
                ),
                BuildingBlockResponse(
                    type="transform",
                    name="Transform Data",
                    description="Modify data between steps",
                    icon="🔄",
                    category="data"
                ),
                BuildingBlockResponse(
                    type="merge",
                    name="Merge Results",
                    description="Combine data from multiple sources",
                    icon="🔀",
                    category="data"
                ),
                BuildingBlockResponse(
                    type="split",
                    name="Split Data",
                    description="Divide data for parallel processing",
                    icon="📊",
                    category="data"
                )
            ],
            "ai_blocks": [
                BuildingBlockResponse(
                    type="expert_agent",
                    name="Expert Agent",
                    description="Process with specialized AI agent",
                    icon="🤖",
                    category="ai",
                    config_schema={"agent_id": "string", "timeout": "number"}
                ),
                BuildingBlockResponse(
                    type="orchestrator",
                    name="Multi-Agent Orchestrator",
                    description="Coordinate multiple AI agents",
                    icon="🎭",
                    category="ai"
                ),
                BuildingBlockResponse(
                    type="custom_agent",
                    name="Custom Agent",
                    description="Use your generated custom agent",
                    icon="⚙️",
                    category="ai"
                )
            ],
            "flow_control": [
                BuildingBlockResponse(
                    type="sequential",
                    name="Sequential Flow",
                    description="Execute steps in order",
                    icon="➡️",
                    category="flow"
                ),
                BuildingBlockResponse(
                    type="parallel",
                    name="Parallel Flow",
                    description="Execute multiple branches simultaneously",
                    icon="⚡",
                    category="flow"
                ),
                BuildingBlockResponse(
                    type="conditional",
                    name="Conditional Branch",
                    description="Branch based on conditions",
                    icon="🔀",
                    category="flow"
                ),
                BuildingBlockResponse(
                    type="loop",
                    name="Loop",
                    description="Repeat until condition met",
                    icon="🔁",
                    category="flow"
                ),
                BuildingBlockResponse(
                    type="wait",
                    name="Wait/Delay",
                    description="Pause execution",
                    icon="⏸️",
                    category="flow"
                )
            ],
            "quality_blocks": [
                BuildingBlockResponse(
                    type="validation_gate",
                    name="Quality Gate",
                    description="Quality threshold checkpoint",
                    icon="✅",
                    category="quality"
                ),
                BuildingBlockResponse(
                    type="human_review",
                    name="Human Review",
                    description="Manual review checkpoint",
                    icon="👤",
                    category="quality"
                ),
                BuildingBlockResponse(
                    type="feedback_loop",
                    name="Feedback Loop",
                    description="Collect and apply feedback",
                    icon="🔄",
                    category="quality"
                ),
                BuildingBlockResponse(
                    type="error_handler",
                    name="Error Handler",
                    description="Handle errors and recovery",
                    icon="🛠️",
                    category="quality"
                )
            ],
            "entertainment_blocks": [
                BuildingBlockResponse(
                    type="entity_resolution",
                    name="Character-Actor Mapping",
                    description="Resolve character to actor mappings",
                    icon="🎬",
                    category="entertainment",
                    config_schema={"agent_id": "entity_resolution_agent"}
                ),
                BuildingBlockResponse(
                    type="intent_preservation",
                    name="Content Intent Protection",
                    description="Preserve content meaning during processing",
                    icon="🎯",
                    category="entertainment",
                    config_schema={"agent_id": "intent_preservation_agent"}
                )
            ],
            "medical_blocks": [
                BuildingBlockResponse(
                    type="compliance_validation",
                    name="Medical Compliance",
                    description="Validate medical content compliance",
                    icon="🏥",
                    category="medical",
                    config_schema={"agent_id": "compliance_validation_agent"}
                )
            ],
            "legal_blocks": [
                BuildingBlockResponse(
                    type="legal_precision",
                    name="Legal Precision Check",
                    description="Ensure legal precision and accuracy",
                    icon="⚖️",
                    category="legal",
                    config_schema={"agent_id": "compliance_validation_agent"}
                )
            ]
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get building blocks: {str(e)}")


@router.get("/templates", response_model=List[Dict[str, Any]])
async def get_workflow_templates():
    """Get pre-built workflow templates"""
    try:
        return [
            {
                "id": "simple_agent",
                "name": "Simple Agent Processing",
                "description": "Basic workflow with input → agent → output",
                "domain": "general",
                "tags": ["basic", "single-agent"],
                "complexity": "simple",
                "estimated_time": "2-5 minutes"
            },
            {
                "id": "quality_pipeline",
                "name": "Quality Assurance Pipeline",
                "description": "Multi-stage quality checking with validation gates",
                "domain": "general",
                "tags": ["quality", "validation"],
                "complexity": "medium",
                "estimated_time": "5-10 minutes"
            },
            {
                "id": "parallel_processing",
                "name": "Parallel Processing",
                "description": "Process data through multiple agents simultaneously",
                "domain": "general",
                "tags": ["parallel", "efficiency"],
                "complexity": "medium",
                "estimated_time": "3-8 minutes"
            },
            {
                "id": "entertainment_content",
                "name": "Entertainment Content Processing",
                "description": "Specialized workflow for entertainment content with entity resolution",
                "domain": "entertainment",
                "tags": ["entertainment", "entity-resolution"],
                "complexity": "complex",
                "estimated_time": "8-15 minutes"
            },
            {
                "id": "medical_compliance",
                "name": "Medical Content Compliance",
                "description": "Medical content validation with regulatory compliance",
                "domain": "medical",
                "tags": ["medical", "compliance"],
                "complexity": "complex",
                "estimated_time": "10-20 minutes"
            },
            {
                "id": "legal_precision",
                "name": "Legal Document Precision",
                "description": "Legal document processing with precision validation",
                "domain": "legal",
                "tags": ["legal", "precision"],
                "complexity": "complex",
                "estimated_time": "12-25 minutes"
            }
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get templates: {str(e)}")


@router.get("/templates/{template_id}", response_model=Dict[str, Any])
async def get_workflow_template(template_id: str):
    """Get specific workflow template by ID"""
    try:
        templates = {
            "simple_agent": {
                "id": "simple_agent",
                "name": "Simple Agent Processing",
                "description": "Basic workflow with input → agent → output",
                "domain": "general",
                "version": "1.0.0",
                "blocks": [
                    {
                        "id": "input_1",
                        "type": "input",
                        "name": "Input Data",
                        "description": "Accept input data for processing",
                        "config": {"input_type": "auto"},
                        "position": {"x": 100, "y": 100}
                    },
                    {
                        "id": "agent_1",
                        "type": "expert_agent",
                        "name": "Processing Agent",
                        "description": "Process data with expert agent",
                        "agent_id": "json_structure_validator",
                        "config": {"timeout": 30},
                        "position": {"x": 300, "y": 100}
                    },
                    {
                        "id": "output_1",
                        "type": "output",
                        "name": "Output Results",
                        "description": "Return processed results",
                        "config": {"output_format": "json"},
                        "position": {"x": 500, "y": 100}
                    }
                ],
                "steps": [
                    {"step_id": "step_1", "block_id": "input_1", "order": 1},
                    {"step_id": "step_2", "block_id": "agent_1", "depends_on": ["step_1"], "order": 2},
                    {"step_id": "step_3", "block_id": "output_1", "depends_on": ["step_2"], "order": 3}
                ]
            },
            "entertainment_content": {
                "id": "entertainment_content",
                "name": "Entertainment Content Processing",
                "description": "Specialized workflow for entertainment content",
                "domain": "entertainment",
                "version": "1.0.0",
                "blocks": [
                    {
                        "id": "input_1",
                        "type": "input",
                        "name": "Content Input",
                        "description": "Accept entertainment content",
                        "position": {"x": 100, "y": 200}
                    },
                    {
                        "id": "entity_1",
                        "type": "expert_agent",
                        "name": "Entity Resolution",
                        "description": "Resolve character-actor mappings",
                        "agent_id": "entity_resolution_agent",
                        "position": {"x": 250, "y": 150}
                    },
                    {
                        "id": "intent_1",
                        "type": "expert_agent",
                        "name": "Intent Preservation",
                        "description": "Preserve content intent",
                        "agent_id": "intent_preservation_agent",
                        "position": {"x": 250, "y": 250}
                    },
                    {
                        "id": "merge_1",
                        "type": "merge",
                        "name": "Merge Results",
                        "description": "Combine entity and intent results",
                        "position": {"x": 450, "y": 200}
                    },
                    {
                        "id": "quality_1",
                        "type": "validation_gate",
                        "name": "Quality Gate",
                        "description": "Check quality threshold",
                        "quality_threshold": 0.9,
                        "position": {"x": 650, "y": 200}
                    },
                    {
                        "id": "output_1",
                        "type": "output",
                        "name": "Final Output",
                        "description": "Return processed content",
                        "position": {"x": 850, "y": 200}
                    }
                ],
                "steps": [
                    {"step_id": "step_1", "block_id": "input_1", "order": 1},
                    {"step_id": "step_2a", "block_id": "entity_1", "depends_on": ["step_1"], "order": 2, "parallel_group": "parallel_1"},
                    {"step_id": "step_2b", "block_id": "intent_1", "depends_on": ["step_1"], "order": 2, "parallel_group": "parallel_1"},
                    {"step_id": "step_3", "block_id": "merge_1", "depends_on": ["step_2a", "step_2b"], "order": 3},
                    {"step_id": "step_4", "block_id": "quality_1", "depends_on": ["step_3"], "order": 4},
                    {"step_id": "step_5", "block_id": "output_1", "depends_on": ["step_4"], "order": 5}
                ]
            }
        }

        template = templates.get(template_id)
        if not template:
            raise HTTPException(status_code=404, detail=f"Template {template_id} not found")

        return template

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get template: {str(e)}")


@router.post("/execute", response_model=WorkflowExecutionResponse)
async def execute_workflow(
    request: WorkflowExecutionRequest,
    background_tasks: BackgroundTasks
):
    """Execute a workflow asynchronously"""
    try:
        execution_id = str(uuid.uuid4())

        # Store execution info
        active_executions[execution_id] = {
            "workflow_id": request.workflow_id,
            "status": "running",
            "started_at": datetime.utcnow().isoformat(),
            "input_data": request.input_data,
            "execution_config": request.execution_config,
            "progress": 0.0,
            "current_step": "initializing",
            "completed_steps": [],
            "pending_steps": ["step_1", "step_2", "step_3"]
        }

        # Execute workflow in background (mock execution for now)
        background_tasks.add_task(
            _execute_workflow_background,
            execution_id,
            request.workflow_id,
            request.input_data
        )

        return WorkflowExecutionResponse(
            execution_id=execution_id,
            status="running",
            workflow_id=request.workflow_id,
            started_at=active_executions[execution_id]["started_at"],
            current_step="initializing"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to execute workflow: {str(e)}")


async def _execute_workflow_background(
    execution_id: str,
    workflow_id: str,
    input_data: Dict[str, Any]
):
    """Background task for workflow execution (mock implementation)"""
    try:
        # Update status
        active_executions[execution_id]["status"] = "running"
        active_executions[execution_id]["current_step"] = "step_1"
        active_executions[execution_id]["progress"] = 0.33

        # Simulate processing time
        await asyncio.sleep(2)

        # Update progress
        active_executions[execution_id]["current_step"] = "step_2"
        active_executions[execution_id]["progress"] = 0.66
        active_executions[execution_id]["completed_steps"] = ["step_1"]

        await asyncio.sleep(2)

        # Complete execution
        active_executions[execution_id].update({
            "status": "completed",
            "progress": 1.0,
            "current_step": None,
            "completed_steps": ["step_1", "step_2", "step_3"],
            "pending_steps": [],
            "output_data": {
                "result": "Mock processing completed successfully",
                "processed_items": len(input_data),
                "quality_score": 0.95
            },
            "execution_time_seconds": 4.0,
            "quality_score": 0.95
        })

    except Exception as e:
        active_executions[execution_id].update({
            "status": "failed",
            "error_message": str(e),
            "current_step": None
        })


@router.get("/executions/{execution_id}/status", response_model=WorkflowStatusResponse)
async def get_execution_status(execution_id: str):
    """Get status of a workflow execution"""
    if execution_id not in active_executions:
        raise HTTPException(status_code=404, detail="Execution not found")

    execution_data = active_executions[execution_id]

    return WorkflowStatusResponse(
        execution_id=execution_id,
        status=execution_data["status"],
        progress=execution_data.get("progress", 0.0),
        current_step=execution_data.get("current_step"),
        completed_steps=execution_data.get("completed_steps", []),
        pending_steps=execution_data.get("pending_steps", []),
        output_data=execution_data.get("output_data"),
        error_message=execution_data.get("error_message"),
        execution_time_seconds=execution_data.get("execution_time_seconds", 0.0),
        quality_score=execution_data.get("quality_score")
    )


@router.get("/executions", response_model=List[Dict[str, Any]])
async def get_active_executions():
    """Get list of all active workflow executions"""
    return [
        {
            "execution_id": exec_id,
            "workflow_id": data["workflow_id"],
            "status": data["status"],
            "started_at": data["started_at"],
            "progress": data.get("progress", 0.0),
            "current_step": data.get("current_step")
        }
        for exec_id, data in active_executions.items()
    ]


@router.get("/domains", response_model=List[str])
async def get_supported_domains():
    """Get list of supported workflow domains"""
    return ["general", "entertainment", "medical", "legal", "financial", "technical"]


@router.get("/agents", response_model=List[Dict[str, Any]])
async def get_available_agents():
    """Get list of available agents for workflow building"""
    return [
        {
            "agent_id": "json_structure_validator",
            "name": "JSON Structure Validator",
            "description": "Validates and fixes JSON structure issues",
            "domains": ["general"],
            "capabilities": ["validation", "format_fixing"]
        },
        {
            "agent_id": "entity_resolution_agent",
            "name": "Entity Resolution Agent",
            "description": "Resolves character-actor mappings in entertainment content",
            "domains": ["entertainment"],
            "capabilities": ["entity_resolution", "disambiguation"]
        },
        {
            "agent_id": "intent_preservation_agent",
            "name": "Intent Preservation Agent",
            "description": "Preserves content intent during processing",
            "domains": ["entertainment", "general"],
            "capabilities": ["intent_analysis", "content_preservation"]
        },
        {
            "agent_id": "compliance_validation_agent",
            "name": "Compliance Validation Agent",
            "description": "Validates content against regulatory standards",
            "domains": ["medical", "legal"],
            "capabilities": ["compliance_checking", "regulation_validation"]
        }
    ]


@router.post("/validate", response_model=Dict[str, Any])
async def validate_workflow_definition(workflow_data: Dict[str, Any]):
    """Validate a workflow definition without creating it"""
    try:
        # Basic validation logic
        errors = []
        warnings = []

        # Check required fields
        if not workflow_data.get("name"):
            errors.append("Workflow name is required")
        if not workflow_data.get("blocks"):
            errors.append("Workflow must have at least one block")
        if not workflow_data.get("steps"):
            errors.append("Workflow must have at least one step")

        # Check block references
        block_ids = {block.get("id") for block in workflow_data.get("blocks", [])}
        for step in workflow_data.get("steps", []):
            if step.get("block_id") not in block_ids:
                errors.append(f"Step {step.get('step_id')} references non-existent block {step.get('block_id')}")

        # Performance warnings
        agent_blocks = [b for b in workflow_data.get("blocks", []) if b.get("type") in ["expert_agent", "orchestrator"]]
        if len(agent_blocks) > 10:
            warnings.append("Large number of agent blocks may impact performance")

        return {
            "valid": len(errors) == 0,
            "errors": errors,
            "warnings": warnings
        }

    except Exception as e:
        return {
            "valid": False,
            "errors": [f"Failed to parse workflow: {str(e)}"],
            "warnings": []
        }