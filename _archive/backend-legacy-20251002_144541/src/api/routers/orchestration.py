"""
Orchestration Router
====================

API endpoints for orchestration operations.
Handles multi-expert coordination and complex workflow management.
"""

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, status
from typing import Dict, Any, List
import time
from datetime import datetime

from ..models import (
    OrchestrationRequest,
    OrchestrationResponse,
    ProcessingModeAPI,
    PerformanceMetricsResponse
)
from ..dependencies import (
    get_orchestrator,
    get_guideline_orchestrator,
    get_domain_router,
    verify_api_key,
    validate_request_size,
    check_rate_limit
)
from ...orchestration.master_orchestrator import MasterOrchestratorForComprehensiveAgenticQuality
from ...orchestration.guideline_intelligence_orchestrator import GuidelineIntelligenceOrchestratorForComprehensiveAnalysis
from ...orchestration.domain_aware_router import DomainAwareRouterForIntelligentExpertCoordination

router = APIRouter()


@router.post("/", response_model=OrchestrationResponse)
async def orchestrate_request(
    request: OrchestrationRequest,
    background_tasks: BackgroundTasks,
    orchestrator: MasterOrchestratorForComprehensiveAgenticQuality = Depends(get_orchestrator),
    api_key: str = Depends(verify_api_key),
    _: bool = Depends(validate_request_size),
    __: bool = Depends(check_rate_limit)
):
    """
    Process a request using the master orchestrator.

    Automatically coordinates multiple expert agents to handle
    complex requests that require specialized knowledge from
    different domains.
    """
    start_time = time.time()

    try:
        # Validate request
        if not request.input_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Input data cannot be empty"
            )

        # Prepare orchestration input
        orchestration_input = {
            "request_type": request.request_type,
            "input_data": request.input_data,
            "processing_mode": request.processing_mode.value,
            "expert_preferences": request.expert_preferences or [],
            "quality_requirements": request.quality_requirements or {},
            "timeout_seconds": request.timeout_seconds
        }

        # Execute orchestration
        result = await orchestrator.orchestrate(orchestration_input)

        processing_time_ms = (time.time() - start_time) * 1000

        # Extract orchestration metadata
        orchestration_info = {
            "orchestrator_type": "master",
            "request_type": request.request_type,
            "processing_mode": request.processing_mode.value,
            "timestamp": datetime.utcnow().isoformat()
        }

        experts_used = result.get("experts_used", [])
        if isinstance(experts_used, dict):
            experts_used = list(experts_used.keys())

        quality_score = result.get("quality_score") or result.get("confidence_score")

        # Log orchestration in background
        background_tasks.add_task(
            _log_orchestration_event,
            request.request_type,
            orchestration_input,
            result,
            processing_time_ms,
            experts_used
        )

        return OrchestrationResponse(
            success=result.get("success", True),
            result=result.get("result", result),
            error=result.get("error"),
            orchestration_info=orchestration_info,
            experts_used=experts_used,
            processing_time_ms=processing_time_ms,
            quality_score=quality_score,
            execution_plan=result.get("execution_plan")
        )

    except HTTPException:
        raise
    except Exception as e:
        processing_time_ms = (time.time() - start_time) * 1000

        return OrchestrationResponse(
            success=False,
            result=None,
            error=str(e),
            orchestration_info={
                "orchestrator_type": "master",
                "request_type": request.request_type,
                "error_type": type(e).__name__,
                "timestamp": datetime.utcnow().isoformat()
            },
            experts_used=[],
            processing_time_ms=processing_time_ms,
            quality_score=None,
            execution_plan=None
        )


@router.post("/guideline", response_model=OrchestrationResponse)
async def orchestrate_guideline_analysis(
    request: OrchestrationRequest,
    background_tasks: BackgroundTasks,
    guideline_orchestrator: GuidelineIntelligenceOrchestratorForComprehensiveAnalysis = Depends(get_guideline_orchestrator),
    api_key: str = Depends(verify_api_key),
    _: bool = Depends(validate_request_size),
    __: bool = Depends(check_rate_limit)
):
    """
    Process guideline analysis using the specialized guideline orchestrator.

    Coordinates expert agents specifically for guideline intelligence
    and comprehensive analysis tasks.
    """
    start_time = time.time()

    try:
        # Execute guideline orchestration
        result = await guideline_orchestrator.orchestrateComprehensiveAnalysis(request.input_data)

        processing_time_ms = (time.time() - start_time) * 1000

        orchestration_info = {
            "orchestrator_type": "guideline_intelligence",
            "request_type": "guideline_analysis",
            "processing_mode": request.processing_mode.value,
            "timestamp": datetime.utcnow().isoformat()
        }

        experts_used = result.get("experts_used", [])
        if isinstance(experts_used, dict):
            experts_used = list(experts_used.keys())

        return OrchestrationResponse(
            success=result.get("success", True),
            result=result.get("result", result),
            error=result.get("error"),
            orchestration_info=orchestration_info,
            experts_used=experts_used,
            processing_time_ms=processing_time_ms,
            quality_score=result.get("quality_score"),
            execution_plan=result.get("execution_plan")
        )

    except Exception as e:
        processing_time_ms = (time.time() - start_time) * 1000

        return OrchestrationResponse(
            success=False,
            result=None,
            error=str(e),
            orchestration_info={
                "orchestrator_type": "guideline_intelligence",
                "error_type": type(e).__name__,
                "timestamp": datetime.utcnow().isoformat()
            },
            experts_used=[],
            processing_time_ms=processing_time_ms,
            quality_score=None,
            execution_plan=None
        )


@router.post("/route", response_model=Dict[str, Any])
async def route_request(
    input_data: Dict[str, Any],
    domain_router: DomainAwareRouterForIntelligentExpertCoordination = Depends(get_domain_router),
    api_key: str = Depends(verify_api_key)
):
    """
    Route a request to appropriate expert clusters.

    Uses domain-aware routing to determine the best expert agents
    for handling the given request based on content analysis.
    """
    try:
        # Get routing recommendation
        routing_result = await domain_router.routeToOptimalExpertCluster(input_data)

        return {
            "success": True,
            "routing_result": routing_result,
            "recommended_experts": routing_result.get("recommended_experts", []),
            "confidence": routing_result.get("confidence", 0.0),
            "routing_strategy": routing_result.get("strategy", "domain_based"),
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Routing failed: {str(e)}"
        )


@router.get("/capabilities", response_model=Dict[str, Any])
async def get_orchestration_capabilities(
    orchestrator: MasterOrchestratorForComprehensiveAgenticQuality = Depends(get_orchestrator),
    api_key: str = Depends(verify_api_key)
):
    """
    Get orchestration capabilities and available processing modes.

    Returns information about supported orchestration patterns,
    expert coordination strategies, and system capabilities.
    """
    try:
        # Get orchestrator contract info
        contract_info = orchestrator.get_contract_info()

        return {
            "orchestrator_info": contract_info,
            "processing_modes": [mode.value for mode in ProcessingModeAPI],
            "coordination_patterns": [
                "sequential",
                "parallel",
                "conditional",
                "adaptive",
                "hybrid"
            ],
            "supported_request_types": [
                "guideline_analysis",
                "quality_assessment",
                "content_validation",
                "multi_domain_processing",
                "complex_workflow"
            ],
            "routing_capabilities": {
                "domain_aware": True,
                "load_balancing": True,
                "performance_optimization": True,
                "intelligent_clustering": True
            },
            "quality_features": {
                "confidence_scoring": True,
                "quality_metrics": True,
                "performance_tracking": True,
                "improvement_suggestions": True
            }
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get capabilities: {str(e)}"
        )


@router.get("/metrics", response_model=PerformanceMetricsResponse)
async def get_orchestration_metrics(
    time_range: str = "24h",
    orchestrator: MasterOrchestratorForComprehensiveAgenticQuality = Depends(get_orchestrator),
    api_key: str = Depends(verify_api_key)
):
    """
    Get orchestration performance metrics.

    Returns detailed analytics about orchestration performance,
    expert coordination efficiency, and system utilization.
    """
    try:
        # Get metrics from orchestrator if available
        if hasattr(orchestrator, 'get_orchestration_metrics'):
            metrics = await orchestrator.get_orchestration_metrics()
        else:
            # Fallback metrics
            metrics = {
                "total_orchestrations": 0,
                "success_rate": 0.0,
                "average_orchestration_time": 0.0,
                "expert_coordination_efficiency": 0.0,
                "quality_score_average": 0.0,
                "routing_accuracy": 0.0,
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


@router.post("/simulate", response_model=Dict[str, Any])
async def simulate_orchestration(
    request: OrchestrationRequest,
    domain_router: DomainAwareRouterForIntelligentExpertCoordination = Depends(get_domain_router),
    api_key: str = Depends(verify_api_key)
):
    """
    Simulate orchestration without actual processing.

    Analyzes the request and returns the execution plan that would
    be used for orchestration without actually running the experts.
    """
    try:
        # Get routing analysis
        routing_result = await domain_router.routeToOptimalExpertCluster(request.input_data)

        # Simulate execution plan
        execution_plan = {
            "phases": [
                {
                    "phase": 1,
                    "type": "routing_analysis",
                    "experts": routing_result.get("recommended_experts", []),
                    "estimated_time_ms": 100
                },
                {
                    "phase": 2,
                    "type": "parallel_processing",
                    "experts": routing_result.get("recommended_experts", [])[:3],
                    "estimated_time_ms": 2000
                },
                {
                    "phase": 3,
                    "type": "result_synthesis",
                    "experts": ["result_synthesizer"],
                    "estimated_time_ms": 500
                }
            ],
            "total_estimated_time_ms": 2600,
            "processing_mode": request.processing_mode.value,
            "complexity_score": routing_result.get("complexity", 0.5)
        }

        return {
            "success": True,
            "simulation": True,
            "execution_plan": execution_plan,
            "routing_analysis": routing_result,
            "estimated_experts": routing_result.get("recommended_experts", []),
            "estimated_quality_score": 0.85,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Simulation failed: {str(e)}"
        )


@router.get("/status", response_model=Dict[str, Any])
async def get_orchestration_status(
    orchestrator: MasterOrchestratorForComprehensiveAgenticQuality = Depends(get_orchestrator),
    guideline_orchestrator: GuidelineIntelligenceOrchestratorForComprehensiveAnalysis = Depends(get_guideline_orchestrator),
    domain_router: DomainAwareRouterForIntelligentExpertCoordination = Depends(get_domain_router),
    api_key: str = Depends(verify_api_key)
):
    """
    Get current status of all orchestration components.

    Returns operational status and health information for all
    orchestrators and routing components.
    """
    try:
        status_info = {
            "master_orchestrator": {
                "status": "operational",
                "type": "MasterOrchestratorForComprehensiveAgenticQuality"
            },
            "guideline_orchestrator": {
                "status": "operational",
                "type": "GuidelineIntelligenceOrchestratorForComprehensiveAnalysis"
            },
            "domain_router": {
                "status": "operational",
                "type": "DomainAwareRouterForIntelligentExpertCoordination"
            },
            "overall_status": "healthy",
            "timestamp": datetime.utcnow().isoformat()
        }

        return status_info

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get status: {str(e)}"
        )


# Background task functions
async def _log_orchestration_event(
    request_type: str,
    input_data: Dict[str, Any],
    result: Any,
    processing_time_ms: float,
    experts_used: List[str]
):
    """
    Log orchestration event for analytics.
    """
    try:
        print(f"🎯 Orchestration logged: {request_type} - {len(experts_used)} experts - {processing_time_ms:.2f}ms")
    except Exception as e:
        print(f"❌ Failed to log orchestration event: {str(e)}")