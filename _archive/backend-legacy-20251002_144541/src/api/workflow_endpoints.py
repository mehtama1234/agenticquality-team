"""
Workflow API Endpoints
======================

FastAPI endpoints for workflow management and execution.
Integrates user-configurable workflows with Domain-Aware Router and MOE system.
"""

from typing import Dict, Any, List, Optional
from fastapi import APIRouter, HTTPException, BackgroundTasks, Depends
from pydantic import BaseModel, Field
import asyncio
import uuid
from datetime import datetime

from ..workflows import (
    WorkflowDefinition,
    WorkflowExecutionEngine,
    BuildingBlocks,
    DomainSpecificBlocks,
    BlockCatalog,
    WorkflowTemplateLibrary
)
from ..orchestration.domain_aware_router import DomainAwareRouterForIntelligentExpertCoordination
from ..core.meta_reasoning_engine import MetaReasoningEngineForQualityImprovement
from ..memory.cross_project_memory import CrossProjectMemoryForIntelligentWorkflows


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

class WorkflowCreateRequest(BaseModel):
    name: str
    description: str
    domain: str = "general"
    tags: List[str] = Field(default_factory=list)
    blocks: List[Dict[str, Any]]
    steps: List[Dict[str, Any]]
    input_schema: Dict[str, Any] = Field(default_factory=dict)
    output_schema: Dict[str, Any] = Field(default_factory=dict)
    timeout_seconds: int = 300

class WorkflowUpdateRequest(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    blocks: Optional[List[Dict[str, Any]]] = None
    steps: Optional[List[Dict[str, Any]]] = None
    tags: Optional[List[str]] = None
    timeout_seconds: Optional[int] = None

class BuildingBlockResponse(BaseModel):
    type: str
    name: str
    description: str
    icon: str
    category: str
    config_schema: Dict[str, Any] = Field(default_factory=dict)


# Global instances (in production, these would be dependency injected)
workflow_engine = None
domain_router = None
meta_reasoning_engine = None
cross_project_memory = None

# Active executions tracking
active_executions: Dict[str, Dict[str, Any]] = {}


async def get_workflow_engine() -> WorkflowExecutionEngine:
    """Dependency to get workflow engine instance"""
    global workflow_engine, domain_router, meta_reasoning_engine, cross_project_memory

    if workflow_engine is None:
        if domain_router is None:
            domain_router = DomainAwareRouterForIntelligentExpertCoordination()
        if meta_reasoning_engine is None:
            meta_reasoning_engine = MetaReasoningEngineForQualityImprovement()
        if cross_project_memory is None:
            cross_project_memory = CrossProjectMemoryForIntelligentWorkflows()

        workflow_engine = WorkflowExecutionEngine(
            domain_router=domain_router,
            meta_reasoning_engine=meta_reasoning_engine,
            cross_project_memory=cross_project_memory
        )

    return workflow_engine


@router.get("/building-blocks", response_model=Dict[str, List[BuildingBlockResponse]])
async def get_building_blocks():
    """Get all available workflow building blocks for frontend workflow builder"""
    try:
        # Get standard building blocks
        standard_blocks = BlockCatalog.get_all_block_types()

        # Get domain-specific blocks
        domain_blocks = BlockCatalog.get_domain_specific_blocks()

        # Convert to response format
        response = {}

        # Add standard categories
        for category, blocks in standard_blocks.items():
            response[category] = [
                BuildingBlockResponse(
                    type=block["type"],
                    name=block["name"],
                    description=block["description"],
                    icon=block["icon"],
                    category=block["category"]
                ) for block in blocks
            ]

        # Add domain-specific categories
        for domain, blocks in domain_blocks.items():
            response[f"{domain}_blocks"] = [
                BuildingBlockResponse(
                    type=block["type"],
                    name=block["name"],
                    description=block["description"],
                    icon=block["icon"],
                    category=domain,
                    config_schema={"agent_id": block.get("agent_id")}
                ) for block in blocks
            ]

        return response

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get building blocks: {str(e)}")


@router.get("/templates", response_model=List[Dict[str, Any]])
async def get_workflow_templates():
    """Get pre-built workflow templates"""
    try:
        templates = WorkflowTemplateLibrary.get_all_templates()
        return [
            {
                "id": template_id,
                "name": template["name"],
                "description": template["description"],
                "domain": template["domain"],
                "tags": template.get("tags", []),
                "complexity": template.get("complexity", "medium"),
                "estimated_time": template.get("estimated_time", "5-10 minutes")
            }
            for template_id, template in templates.items()
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get templates: {str(e)}")


@router.get("/templates/{template_id}", response_model=Dict[str, Any])
async def get_workflow_template(template_id: str):
    """Get specific workflow template by ID"""
    try:
        template = WorkflowTemplateLibrary.get_template_by_id(template_id)
        if not template:
            raise HTTPException(status_code=404, detail=f"Template {template_id} not found")

        return template.to_dict()

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get template: {str(e)}")


@router.post("/templates/{template_id}/customize", response_model=Dict[str, Any])
async def customize_workflow_template(
    template_id: str,
    customizations: Dict[str, Any]
):
    """Customize a workflow template with user-specific parameters"""
    try:
        customized_workflow = WorkflowTemplateLibrary.customize_template(
            template_id,
            customizations
        )

        if not customized_workflow:
            raise HTTPException(status_code=404, detail=f"Template {template_id} not found")

        return customized_workflow.to_dict()

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to customize template: {str(e)}")


@router.post("/", response_model=Dict[str, Any])
async def create_workflow(request: WorkflowCreateRequest):
    """Create a new workflow definition"""
    try:
        workflow_id = str(uuid.uuid4())

        # Create workflow definition from request
        workflow = WorkflowDefinition(
            id=workflow_id,
            name=request.name,
            description=request.description,
            domain=request.domain,
            tags=request.tags,
            input_schema=request.input_schema,
            output_schema=request.output_schema,
            timeout_seconds=request.timeout_seconds
        )

        # Add blocks from request
        for block_data in request.blocks:
            from ..workflows.workflow_definition import WorkflowBlock
            block = WorkflowBlock.from_dict({**block_data, "id": block_data.get("id", str(uuid.uuid4()))})
            workflow.add_block(block)

        # Add steps from request
        for step_data in request.steps:
            from ..workflows.workflow_definition import WorkflowStep
            step = WorkflowStep.from_dict({**step_data, "step_id": step_data.get("step_id", str(uuid.uuid4()))})
            workflow.add_step(step)

        # Validate workflow
        validation_errors = workflow.validate()
        if validation_errors:
            raise HTTPException(
                status_code=400,
                detail=f"Workflow validation failed: {'; '.join(validation_errors)}"
            )

        # Store workflow (in production, this would be in a database)
        # For now, we'll just return the created workflow

        return {
            "workflow_id": workflow_id,
            "message": "Workflow created successfully",
            "workflow": workflow.to_dict()
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create workflow: {str(e)}")


@router.post("/execute", response_model=WorkflowExecutionResponse)
async def execute_workflow(
    request: WorkflowExecutionRequest,
    background_tasks: BackgroundTasks,
    engine: WorkflowExecutionEngine = Depends(get_workflow_engine)
):
    """Execute a workflow asynchronously"""
    try:
        execution_id = str(uuid.uuid4())

        # Get workflow definition (in production, from database)
        # For now, create a simple workflow or use template
        if request.workflow_id.startswith("template_"):
            workflow = WorkflowTemplateLibrary.get_template_by_id(request.workflow_id)
            if not workflow:
                raise HTTPException(status_code=404, detail=f"Template {request.workflow_id} not found")
        else:
            # For demo, create a simple agent workflow
            from ..workflows.workflow_definition import create_simple_agent_workflow
            workflow = create_simple_agent_workflow(
                workflow_id=request.workflow_id,
                agent_id="json_structure_validator",
                name="Simple JSON Validation",
                description="Validate JSON structure"
            )

        # Store execution info
        active_executions[execution_id] = {
            "workflow_id": request.workflow_id,
            "status": "running",
            "started_at": datetime.utcnow().isoformat(),
            "input_data": request.input_data,
            "execution_config": request.execution_config,
            "progress": 0.0,
            "current_step": None,
            "completed_steps": [],
            "pending_steps": [step.step_id for step in workflow.steps]
        }

        # Execute workflow in background
        background_tasks.add_task(
            _execute_workflow_background,
            execution_id,
            workflow,
            request.input_data,
            request.execution_config,
            engine
        )

        return WorkflowExecutionResponse(
            execution_id=execution_id,
            status="running",
            workflow_id=request.workflow_id,
            started_at=active_executions[execution_id]["started_at"],
            current_step="initializing"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to execute workflow: {str(e)}")


async def _execute_workflow_background(
    execution_id: str,
    workflow: WorkflowDefinition,
    input_data: Dict[str, Any],
    execution_config: Dict[str, Any],
    engine: WorkflowExecutionEngine
):
    """Background task for workflow execution"""
    try:
        # Update status
        active_executions[execution_id]["status"] = "running"
        active_executions[execution_id]["current_step"] = "executing"

        # Execute workflow
        result = await engine.execute_workflow(workflow, input_data, execution_config)

        # Update completion status
        active_executions[execution_id].update({
            "status": "completed" if result.success else "failed",
            "progress": 1.0,
            "current_step": None,
            "completed_steps": list(result.step_results.keys()),
            "pending_steps": [],
            "output_data": result.output_data,
            "error_message": result.error_message,
            "execution_time_seconds": result.execution_time_seconds,
            "quality_score": result.quality_score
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


@router.delete("/executions/{execution_id}")
async def cancel_execution(execution_id: str):
    """Cancel a running workflow execution"""
    if execution_id not in active_executions:
        raise HTTPException(status_code=404, detail="Execution not found")

    execution_data = active_executions[execution_id]

    if execution_data["status"] == "running":
        execution_data["status"] = "cancelled"
        execution_data["current_step"] = None
        execution_data["error_message"] = "Execution cancelled by user"

    return {"message": "Execution cancelled successfully"}


@router.get("/domains", response_model=List[str])
async def get_supported_domains():
    """Get list of supported workflow domains"""
    return ["general", "entertainment", "medical", "legal", "financial", "technical"]


@router.get("/agents", response_model=List[Dict[str, Any]])
async def get_available_agents():
    """Get list of available agents for workflow building"""
    # In production, this would query the agent registry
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
        workflow = WorkflowDefinition.from_dict(workflow_data)
        validation_errors = workflow.validate()

        return {
            "valid": len(validation_errors) == 0,
            "errors": validation_errors,
            "warnings": _get_workflow_warnings(workflow)
        }

    except Exception as e:
        return {
            "valid": False,
            "errors": [f"Failed to parse workflow: {str(e)}"],
            "warnings": []
        }


def _get_workflow_warnings(workflow: WorkflowDefinition) -> List[str]:
    """Get workflow warnings for optimization suggestions"""
    warnings = []

    # Check for potential performance issues
    agent_blocks = [b for b in workflow.blocks if b.type.value in ["expert_agent", "orchestrator"]]
    if len(agent_blocks) > 10:
        warnings.append("Large number of agent blocks may impact performance")

    # Check for missing quality gates
    has_quality_gate = any(b.type.value == "validation_gate" for b in workflow.blocks)
    if not has_quality_gate and len(agent_blocks) > 3:
        warnings.append("Consider adding quality gates for complex workflows")

    # Check timeout settings
    if workflow.timeout_seconds > 600:
        warnings.append("Long timeout may impact user experience")

    return warnings