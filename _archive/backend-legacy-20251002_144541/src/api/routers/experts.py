"""
Expert Agents Router
====================

API endpoints for individual expert agent operations.
Handles direct interaction with specialist MOE experts.
"""

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, status
from typing import Dict, Any, List
import time
from datetime import datetime

from ..models import (
    ExpertProcessingRequest,
    ExpertProcessingResponse,
    ExpertListResponse,
    PerformanceMetricsResponse,
    FeedbackRequest,
    FeedbackResponse
)
from ..dependencies import (
    get_agent_registry,
    get_expert_agent,
    verify_api_key,
    validate_request_size,
    check_rate_limit
)
from ...registry.agent_registry import AgentRegistryForExpertManagement
from ...contracts.base_contract import AgentContract

router = APIRouter()


@router.get("/", response_model=ExpertListResponse)
async def list_experts(
    registry: AgentRegistryForExpertManagement = Depends(get_agent_registry),
    api_key: str = Depends(verify_api_key)
):
    """
    Get list of all available expert agents.

    Returns information about all registered expert agents including
    their capabilities, domains, and current status.
    """
    try:
        agents_info = await registry.getAllAgents()

        # Categorize agents
        categories = {
            "extraction": [],
            "validation": [],
            "processing": [],
            "analysis": [],
            "other": []
        }

        for agent_id, agent_info in agents_info.items():
            agent_type = agent_info.get("type", "").lower()
            if "extraction" in agent_type or "persona" in agent_type:
                categories["extraction"].append(agent_id)
            elif "validation" in agent_type or "validator" in agent_type:
                categories["validation"].append(agent_id)
            elif "resolution" in agent_type or "preservation" in agent_type:
                categories["processing"].append(agent_id)
            elif "rubric" in agent_type or "analysis" in agent_type:
                categories["analysis"].append(agent_id)
            else:
                categories["other"].append(agent_id)

        return ExpertListResponse(
            experts=list(agents_info.values()),
            total_count=len(agents_info),
            categories=categories
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list experts: {str(e)}"
        )


@router.get("/{agent_id}", response_model=Dict[str, Any])
async def get_expert_info(
    agent_id: str,
    registry: AgentRegistryForExpertManagement = Depends(get_agent_registry),
    api_key: str = Depends(verify_api_key)
):
    """
    Get detailed information about a specific expert agent.

    Returns comprehensive details including capabilities, performance metrics,
    and configuration information.
    """
    try:
        agent_info = await registry.getAgentInfo(agent_id)

        if not agent_info:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Expert agent '{agent_id}' not found"
            )

        # Get the actual agent for additional info
        agent = await registry.getAgent(agent_id)
        if agent:
            contract_info = agent.get_contract_info()
            agent_info.update(contract_info)

            # Add performance metrics if available
            if hasattr(agent, 'get_performance_metrics'):
                try:
                    metrics = await agent.get_performance_metrics()
                    agent_info["performance_metrics"] = metrics
                except Exception as e:
                    agent_info["performance_metrics"] = {"error": str(e)}

        return agent_info

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get expert info: {str(e)}"
        )


@router.post("/{agent_id}/process", response_model=ExpertProcessingResponse)
async def process_with_expert(
    agent_id: str,
    request: ExpertProcessingRequest,
    background_tasks: BackgroundTasks,
    agent: AgentContract = Depends(get_expert_agent),
    api_key: str = Depends(verify_api_key),
    _: bool = Depends(validate_request_size),
    __: bool = Depends(check_rate_limit)
):
    """
    Process input data with a specific expert agent.

    Sends input data to the specified expert agent for processing
    and returns the result along with metadata.
    """
    start_time = time.time()

    try:
        # Validate input data
        if not request.input_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Input data cannot be empty"
            )

        # Process with the expert
        result = await agent.process(request.input_data)

        processing_time_ms = (time.time() - start_time) * 1000

        # Extract metadata from result
        confidence_score = None
        if isinstance(result, dict):
            confidence_score = result.get("confidence_score") or result.get("confidence")

        # Get agent contract info
        agent_info = agent.get_contract_info()

        # Log processing in background
        background_tasks.add_task(
            _log_processing_event,
            agent_id,
            request.input_data,
            result,
            processing_time_ms
        )

        return ExpertProcessingResponse(
            success=result.get("success", True) if isinstance(result, dict) else True,
            result=result.get("result", result) if isinstance(result, dict) else result,
            error=result.get("error") if isinstance(result, dict) else None,
            agent_info=agent_info,
            processing_time_ms=processing_time_ms,
            confidence_score=confidence_score,
            metadata={
                "timestamp": datetime.utcnow().isoformat(),
                "processing_options": request.processing_options,
                "agent_version": agent_info.get("version", "1.0.0")
            }
        )

    except HTTPException:
        raise
    except Exception as e:
        processing_time_ms = (time.time() - start_time) * 1000

        return ExpertProcessingResponse(
            success=False,
            result=None,
            error=str(e),
            agent_info=agent.get_contract_info() if agent else {"agent_id": agent_id},
            processing_time_ms=processing_time_ms,
            confidence_score=None,
            metadata={
                "timestamp": datetime.utcnow().isoformat(),
                "error_type": type(e).__name__
            }
        )


@router.get("/{agent_id}/metrics", response_model=PerformanceMetricsResponse)
async def get_expert_metrics(
    agent_id: str,
    time_range: str = "24h",
    agent: AgentContract = Depends(get_expert_agent),
    api_key: str = Depends(verify_api_key)
):
    """
    Get performance metrics for a specific expert agent.

    Returns detailed performance analytics including success rates,
    processing times, and usage statistics.
    """
    try:
        # Get metrics from agent if available
        if hasattr(agent, 'get_performance_metrics'):
            metrics = await agent.get_performance_metrics()
        else:
            # Fallback metrics
            metrics = {
                "total_processes": 0,
                "success_rate": 0.0,
                "average_processing_time": 0.0,
                "error_rate": 0.0,
                "last_updated": datetime.utcnow().isoformat()
            }

        return PerformanceMetricsResponse(
            metrics=metrics,
            time_range=time_range,
            last_updated=metrics.get("last_updated", datetime.utcnow().isoformat())
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get metrics: {str(e)}"
        )


@router.post("/{agent_id}/feedback", response_model=FeedbackResponse)
async def submit_expert_feedback(
    agent_id: str,
    feedback: FeedbackRequest,
    background_tasks: BackgroundTasks,
    agent: AgentContract = Depends(get_expert_agent),
    api_key: str = Depends(verify_api_key)
):
    """
    Submit feedback for an expert agent.

    Allows users to provide feedback on agent performance which
    can be used for continuous improvement.
    """
    try:
        feedback_id = f"fb_{agent_id}_{int(time.time())}"

        # Process feedback in background
        background_tasks.add_task(
            _process_feedback,
            agent_id,
            feedback_id,
            feedback.dict()
        )

        return FeedbackResponse(
            feedback_id=feedback_id,
            success=True,
            message="Feedback received successfully",
            will_improve=feedback.feedback_type in ["negative", "suggestion"]
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to submit feedback: {str(e)}"
        )


@router.post("/{agent_id}/validate", response_model=Dict[str, Any])
async def validate_expert_input(
    agent_id: str,
    input_data: Dict[str, Any],
    agent: AgentContract = Depends(get_expert_agent),
    api_key: str = Depends(verify_api_key)
):
    """
    Validate input data for an expert agent without processing.

    Checks if the provided input data is valid for the specified
    expert agent according to its input schema.
    """
    try:
        # Use agent's validate_input method
        is_valid = agent.validate_input(input_data)

        validation_details = {
            "is_valid": is_valid,
            "agent_id": agent_id,
            "input_schema": agent.get_contract_info().get("input_schema", {}),
            "timestamp": datetime.utcnow().isoformat()
        }

        if not is_valid:
            validation_details["errors"] = [
                "Input data does not meet agent requirements"
            ]

        return validation_details

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Validation failed: {str(e)}"
        )


@router.get("/{agent_id}/schema", response_model=Dict[str, Any])
async def get_expert_schema(
    agent_id: str,
    agent: AgentContract = Depends(get_expert_agent),
    api_key: str = Depends(verify_api_key)
):
    """
    Get input/output schema for an expert agent.

    Returns the expected input and output schemas for the agent,
    useful for API clients to understand data requirements.
    """
    try:
        contract_info = agent.get_contract_info()

        return {
            "agent_id": agent_id,
            "input_schema": contract_info.get("input_schema", {}),
            "output_schema": contract_info.get("output_schema", {}),
            "description": contract_info.get("description", ""),
            "capabilities": contract_info.get("capabilities", []),
            "version": contract_info.get("version", "1.0.0")
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get schema: {str(e)}"
        )


# Background task functions
async def _log_processing_event(
    agent_id: str,
    input_data: Dict[str, Any],
    result: Any,
    processing_time_ms: float
):
    """
    Log processing event for analytics.
    """
    try:
        # In production, this would write to a proper logging/analytics system
        print(f"📊 Processing logged: {agent_id} - {processing_time_ms:.2f}ms")
    except Exception as e:
        print(f"❌ Failed to log processing event: {str(e)}")


async def _process_feedback(
    agent_id: str,
    feedback_id: str,
    feedback_data: Dict[str, Any]
):
    """
    Process feedback for agent improvement.
    """
    try:
        # In production, this would:
        # 1. Store feedback in database
        # 2. Trigger learning/improvement processes
        # 3. Update agent performance metrics
        print(f"📝 Feedback processed: {feedback_id} for agent {agent_id}")
    except Exception as e:
        print(f"❌ Failed to process feedback: {str(e)}")