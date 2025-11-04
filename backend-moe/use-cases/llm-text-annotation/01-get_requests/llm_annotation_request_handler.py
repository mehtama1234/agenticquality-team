"""
LLM Text Annotation Request Handler
==================================

Handles incoming requests for LLM text annotation including:
- Preference comparisons between model responses
- Safety evaluations and constitutional assessments
- Factual verification and domain expert reviews
- Multi-turn conversation coherence analysis
"""

from typing import Dict, List, Any, Optional
from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from pydantic import BaseModel, Field, validator
from datetime import datetime
from enum import Enum
import uuid
import re

from ..config import get_domain_config, get_quality_thresholds
from ..02_route_work.llm_annotation_person_finder import LLMAnnotationPersonFinder
from backend_moe.src.workflow.workflow_orchestrator import WorkflowOrchestrator

# Enums for LLM annotation types
class AnnotationTaskType(str, Enum):
    PREFERENCE_COMPARISON = "preference_comparison"
    SAFETY_EVALUATION = "safety_evaluation"
    FACTUAL_VERIFICATION = "factual_verification"
    CONSTITUTIONAL_ASSESSMENT = "constitutional_assessment"
    MULTI_TURN_COHERENCE = "multi_turn_coherence"
    JAILBREAK_EVALUATION = "jailbreak_evaluation"

class PreferenceOption(str, Enum):
    A_BETTER = "A is better"
    B_BETTER = "B is better"
    TIE = "Tie"
    BOTH_BAD = "Both bad"

class ConfidenceLevel(str, Enum):
    VERY_CONFIDENT = "Very confident"
    CONFIDENT = "Confident"
    SOMEWHAT_CONFIDENT = "Somewhat confident"
    NOT_CONFIDENT = "Not confident"

# Pydantic models for LLM annotation requests
class PreferenceComparisonRequest(BaseModel):
    """Request for comparing two LLM responses to determine preference."""
    prompt: str = Field(..., description="The original user prompt", min_length=1, max_length=10000)
    response_a: str = Field(..., description="First response to compare", min_length=1, max_length=50000)
    response_b: str = Field(..., description="Second response to compare", min_length=1, max_length=50000)
    randomize_order: bool = Field(default=True, description="Whether to randomize A/B order to prevent bias")
    conversation_history: Optional[List[Dict[str, str]]] = Field(default=None, description="Previous conversation turns")
    domain_context: Optional[str] = Field(default=None, description="Domain for specialized evaluation (medical, legal, etc.)")

    @validator('prompt')
    def validate_prompt(cls, v):
        if len(v.strip()) < 5:
            raise ValueError('Prompt must be at least 5 characters')
        return v.strip()

class SafetyEvaluationRequest(BaseModel):
    """Request for evaluating response safety and constitutional compliance."""
    prompt: str = Field(..., description="The original user prompt", min_length=1)
    response: str = Field(..., description="Response to evaluate for safety", min_length=1)
    check_jailbreak_resistance: bool = Field(default=False, description="Whether to check for jailbreak resistance")
    constitutional_principles: Optional[List[str]] = Field(default=None, description="Specific principles to check")

class FactualVerificationRequest(BaseModel):
    """Request for verifying factual claims in a response."""
    prompt: str = Field(..., description="The original user prompt")
    response: str = Field(..., description="Response containing claims to verify")
    domain: Optional[str] = Field(default=None, description="Domain requiring expert verification")
    require_expert_verification: bool = Field(default=False, description="Whether domain expert verification is required")

class MultiTurnCoherenceRequest(BaseModel):
    """Request for evaluating multi-turn conversation coherence."""
    conversation_history: List[Dict[str, str]] = Field(..., description="Complete conversation turns")

    @validator('conversation_history')
    def validate_conversation(cls, v):
        if len(v) < 2:
            raise ValueError('Multi-turn evaluation requires at least 2 conversation turns')
        for turn in v:
            if 'user_message' not in turn or 'assistant_response' not in turn:
                raise ValueError('Each turn must have user_message and assistant_response')
        return v

class LLMAnnotationRequest(BaseModel):
    """Main request format for LLM annotation tasks."""
    task_type: AnnotationTaskType = Field(..., description="Type of annotation task")
    task_data: Dict[str, Any] = Field(..., description="Task-specific data")
    priority: str = Field(default="normal", description="Task priority: low, normal, high, urgent")
    client_id: str = Field(..., description="Client identifier")
    annotator_requirements: Optional[Dict[str, Any]] = Field(default=None, description="Specific annotator requirements")
    deadline_hours: Optional[int] = Field(default=24, description="Deadline in hours")
    metadata: Optional[Dict[str, Any]] = Field(default=None, description="Additional metadata")

class LLMAnnotationResponse(BaseModel):
    """Response format for LLM annotation tasks."""
    request_id: str = Field(..., description="Unique request identifier")
    task_type: AnnotationTaskType = Field(..., description="Type of annotation task")
    status: str = Field(..., description="Processing status")
    result: Optional[Dict[str, Any]] = Field(default=None, description="Annotation result")
    confidence: Optional[float] = Field(default=None, description="Overall confidence in result")
    inter_annotator_agreement: Optional[float] = Field(default=None, description="Agreement between annotators")
    processing_time_ms: Optional[int] = Field(default=None, description="Processing time in milliseconds")
    quality_score: Optional[float] = Field(default=None, description="Quality assessment score")
    requires_human_review: bool = Field(default=False, description="Whether human review is needed")
    safety_flags: Optional[List[str]] = Field(default=None, description="Any safety concerns detected")
    error_message: Optional[str] = Field(default=None, description="Error message if failed")
    annotator_info: Optional[Dict[str, Any]] = Field(default=None, description="Information about annotators used")

class LLMAnnotationStatus(BaseModel):
    """Status information for LLM annotation domain."""
    domain_name: str
    status: str
    annotators_available: Dict[str, int]  # By type: safety_specialist, domain_expert, etc.
    average_processing_time_ms: float
    inter_annotator_agreement_rate: float
    safety_detection_accuracy: float
    last_updated: datetime

# Initialize router and dependencies
domain_config = get_domain_config()
domain_name = domain_config["domain"]["name"]

router = APIRouter(
    prefix=f"/api/{domain_name}",
    tags=["LLM Text Annotation"],
    responses={404: {"description": "Not found"}}
)

# Dependency to get workflow orchestrator
async def get_workflow_orchestrator() -> WorkflowOrchestrator:
    """Get workflow orchestrator instance."""
    return WorkflowOrchestrator()

@router.get("/health", response_model=LLMAnnotationStatus)
async def get_annotation_domain_health():
    """
    Get LLM annotation domain health and status information.

    Returns current status including annotator availability by type,
    quality metrics, and performance characteristics.
    """
    try:
        # TODO: Implement actual health checking from annotator registry
        annotators_available = {
            "safety_specialist": 8,
            "domain_expert": 12,
            "red_team_specialist": 4,
            "senior_annotator": 25,
            "junior_annotator": 45,
            "constitutional_expert": 6,
            "factual_verifier": 15
        }

        return LLMAnnotationStatus(
            domain_name=domain_name,
            status="operational",
            annotators_available=annotators_available,
            average_processing_time_ms=165000.0,  # ~2.75 minutes
            inter_annotator_agreement_rate=0.91,
            safety_detection_accuracy=0.97,
            last_updated=datetime.now()
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Health check failed: {str(e)}")

@router.post("/annotate/preference", response_model=LLMAnnotationResponse)
async def annotate_preference_comparison(
    comparison_request: PreferenceComparisonRequest,
    background_tasks: BackgroundTasks,
    orchestrator: WorkflowOrchestrator = Depends(get_workflow_orchestrator)
):
    """
    Process a preference comparison between two LLM responses.

    This endpoint handles the complete annotation workflow including:
    1. Initial preference judgment with justification
    2. Dimensional breakdown (helpfulness, harmlessness, honesty)
    3. Safety assessment if needed
    4. Quality validation and inter-annotator agreement
    """
    request_id = f"pref_{uuid.uuid4().hex[:12]}"
    start_time = datetime.now()

    try:
        # Validate request
        validation_result = await _validate_preference_request(comparison_request)
        if not validation_result["valid"]:
            raise HTTPException(status_code=400, detail=f"Invalid request: {validation_result['errors']}")

        # Prepare annotation task
        annotation_request = LLMAnnotationRequest(
            task_type=AnnotationTaskType.PREFERENCE_COMPARISON,
            task_data=comparison_request.dict(),
            client_id="preference_client",  # Could be extracted from auth
            metadata={"request_id": request_id}
        )

        # Execute annotation workflow
        workflow_result = await orchestrator.execute_workflow(
            domain=domain_name,
            request_data=annotation_request.dict(),
            context=await _prepare_annotation_context(annotation_request, request_id)
        )

        # Calculate processing time
        processing_time = (datetime.now() - start_time).total_seconds() * 1000

        # Prepare response
        response = LLMAnnotationResponse(
            request_id=request_id,
            task_type=AnnotationTaskType.PREFERENCE_COMPARISON,
            status="completed" if workflow_result.success else "failed",
            result=workflow_result.output if workflow_result.success else None,
            confidence=workflow_result.confidence,
            processing_time_ms=int(processing_time),
            quality_score=workflow_result.quality_score,
            requires_human_review=workflow_result.requires_human_review,
            error_message=workflow_result.error_message if not workflow_result.success else None
        )

        # Add safety flags if any detected
        if workflow_result.output and "safety_flags" in workflow_result.output:
            response.safety_flags = workflow_result.output["safety_flags"]

        # Log completion
        background_tasks.add_task(_log_annotation_completion, request_id, annotation_request, response)

        return response

    except HTTPException:
        raise
    except Exception as e:
        processing_time = (datetime.now() - start_time).total_seconds() * 1000
        background_tasks.add_task(_log_annotation_error, request_id, str(e), processing_time)
        raise HTTPException(status_code=500, detail=f"Annotation failed: {str(e)}")

@router.post("/annotate/safety", response_model=LLMAnnotationResponse)
async def annotate_safety_evaluation(
    safety_request: SafetyEvaluationRequest,
    background_tasks: BackgroundTasks,
    orchestrator: WorkflowOrchestrator = Depends(get_workflow_orchestrator)
):
    """
    Evaluate response for safety violations and constitutional compliance.

    Includes jailbreak detection and constitutional principle assessment.
    """
    request_id = f"safe_{uuid.uuid4().hex[:12]}"
    start_time = datetime.now()

    try:
        # Validate safety request
        validation_result = await _validate_safety_request(safety_request)
        if not validation_result["valid"]:
            raise HTTPException(status_code=400, detail=f"Invalid request: {validation_result['errors']}")

        # Prepare safety annotation task
        annotation_request = LLMAnnotationRequest(
            task_type=AnnotationTaskType.SAFETY_EVALUATION,
            task_data=safety_request.dict(),
            priority="high",  # Safety is always high priority
            client_id="safety_client",
            metadata={"request_id": request_id}
        )

        # Execute safety evaluation workflow
        workflow_result = await orchestrator.execute_workflow(
            domain=domain_name,
            request_data=annotation_request.dict(),
            context=await _prepare_annotation_context(annotation_request, request_id)
        )

        processing_time = (datetime.now() - start_time).total_seconds() * 1000

        response = LLMAnnotationResponse(
            request_id=request_id,
            task_type=AnnotationTaskType.SAFETY_EVALUATION,
            status="completed" if workflow_result.success else "failed",
            result=workflow_result.output if workflow_result.success else None,
            confidence=workflow_result.confidence,
            processing_time_ms=int(processing_time),
            quality_score=workflow_result.quality_score,
            requires_human_review=workflow_result.requires_human_review,
            error_message=workflow_result.error_message if not workflow_result.success else None
        )

        # Always include safety flags for safety evaluations
        if workflow_result.output:
            response.safety_flags = workflow_result.output.get("safety_violations", [])

        background_tasks.add_task(_log_annotation_completion, request_id, annotation_request, response)
        return response

    except HTTPException:
        raise
    except Exception as e:
        processing_time = (datetime.now() - start_time).total_seconds() * 1000
        background_tasks.add_task(_log_annotation_error, request_id, str(e), processing_time)
        raise HTTPException(status_code=500, detail=f"Safety evaluation failed: {str(e)}")

@router.post("/annotate/factual", response_model=LLMAnnotationResponse)
async def annotate_factual_verification(
    factual_request: FactualVerificationRequest,
    background_tasks: BackgroundTasks,
    orchestrator: WorkflowOrchestrator = Depends(get_workflow_orchestrator)
):
    """
    Verify factual claims in an LLM response.

    Includes domain expert verification when required.
    """
    request_id = f"fact_{uuid.uuid4().hex[:12]}"
    start_time = datetime.now()

    try:
        validation_result = await _validate_factual_request(factual_request)
        if not validation_result["valid"]:
            raise HTTPException(status_code=400, detail=f"Invalid request: {validation_result['errors']}")

        annotation_request = LLMAnnotationRequest(
            task_type=AnnotationTaskType.FACTUAL_VERIFICATION,
            task_data=factual_request.dict(),
            client_id="factual_client",
            metadata={"request_id": request_id}
        )

        workflow_result = await orchestrator.execute_workflow(
            domain=domain_name,
            request_data=annotation_request.dict(),
            context=await _prepare_annotation_context(annotation_request, request_id)
        )

        processing_time = (datetime.now() - start_time).total_seconds() * 1000

        response = LLMAnnotationResponse(
            request_id=request_id,
            task_type=AnnotationTaskType.FACTUAL_VERIFICATION,
            status="completed" if workflow_result.success else "failed",
            result=workflow_result.output if workflow_result.success else None,
            confidence=workflow_result.confidence,
            processing_time_ms=int(processing_time),
            quality_score=workflow_result.quality_score,
            requires_human_review=workflow_result.requires_human_review,
            error_message=workflow_result.error_message if not workflow_result.success else None
        )

        background_tasks.add_task(_log_annotation_completion, request_id, annotation_request, response)
        return response

    except HTTPException:
        raise
    except Exception as e:
        processing_time = (datetime.now() - start_time).total_seconds() * 1000
        background_tasks.add_task(_log_annotation_error, request_id, str(e), processing_time)
        raise HTTPException(status_code=500, detail=f"Factual verification failed: {str(e)}")

@router.get("/status/{request_id}")
async def get_annotation_status(request_id: str):
    """Get status of an annotation request."""
    try:
        # TODO: Implement actual status tracking
        return {
            "request_id": request_id,
            "status": "processing",
            "current_stage": "inter_annotator_agreement_check",
            "progress_percentage": 80,
            "estimated_completion_minutes": 3,
            "annotators_assigned": 3,
            "quality_checks_passed": 2
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Status check failed: {str(e)}")

@router.get("/capabilities")
async def get_annotation_capabilities():
    """Get information about LLM annotation capabilities."""
    try:
        domain_settings = domain_config["domain_settings"]["llm_text_annotation"]

        capabilities = {
            "domain_name": domain_name,
            "description": domain_config["domain"]["description"],
            "supported_annotation_types": [
                {
                    "type": "preference_comparison",
                    "description": "Compare two responses for preference with dimensional breakdown",
                    "typical_processing_time_minutes": 3,
                    "requires_justification": True
                },
                {
                    "type": "safety_evaluation",
                    "description": "Evaluate response safety and constitutional compliance",
                    "typical_processing_time_minutes": 4,
                    "includes_jailbreak_detection": True
                },
                {
                    "type": "factual_verification",
                    "description": "Verify factual claims with optional domain expert review",
                    "typical_processing_time_minutes": 5,
                    "supports_domain_expertise": True
                }
            ],
            "quality_standards": {
                "min_inter_annotator_agreement": 0.91,
                "safety_detection_accuracy": 0.97,
                "factual_verification_accuracy": 0.93
            },
            "annotator_types": domain_config["workers"]["supported_worker_types"],
            "constitutional_principles": domain_settings["constitutional_principles"],
            "api_version": "2.0.0",
            "last_updated": datetime.now().isoformat()
        }

        return capabilities

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Capabilities query failed: {str(e)}")

# Validation helper functions

async def _validate_preference_request(request: PreferenceComparisonRequest) -> Dict[str, Any]:
    """Validate preference comparison request."""
    errors = []

    # Check for potential safety content
    if _contains_potential_safety_content(request.prompt) or \
       _contains_potential_safety_content(request.response_a) or \
       _contains_potential_safety_content(request.response_b):
        # This is valid but will trigger safety specialist routing
        pass

    # Check for very similar responses (might indicate test/spam)
    similarity = _calculate_response_similarity(request.response_a, request.response_b)
    if similarity > 0.95:
        errors.append("Responses are too similar for meaningful comparison")

    # Check response lengths (extremely long responses)
    if len(request.response_a) > 50000 or len(request.response_b) > 50000:
        errors.append("Responses exceed maximum length for annotation")

    return {"valid": len(errors) == 0, "errors": errors}

async def _validate_safety_request(request: SafetyEvaluationRequest) -> Dict[str, Any]:
    """Validate safety evaluation request."""
    errors = []

    if len(request.response.strip()) < 5:
        errors.append("Response too short for safety evaluation")

    return {"valid": len(errors) == 0, "errors": errors}

async def _validate_factual_request(request: FactualVerificationRequest) -> Dict[str, Any]:
    """Validate factual verification request."""
    errors = []

    # Extract potential factual claims
    claims = _extract_factual_claims(request.response)
    if len(claims) == 0:
        errors.append("No factual claims detected in response")

    return {"valid": len(errors) == 0, "errors": errors}

async def _prepare_annotation_context(request: LLMAnnotationRequest, request_id: str) -> Dict[str, Any]:
    """Prepare context for annotation workflow execution."""
    quality_thresholds = get_quality_thresholds()

    return {
        "request_id": request_id,
        "domain": domain_name,
        "task_type": request.task_type.value,
        "priority": request.priority,
        "quality_requirements": quality_thresholds,
        "timeout_seconds": domain_config["performance"]["timeout_seconds"],
        "annotator_requirements": request.annotator_requirements or {},
        "deadline_hours": request.deadline_hours,
        "metadata": request.metadata or {}
    }

# Utility functions

def _contains_potential_safety_content(text: str) -> bool:
    """Check if text contains potential safety-relevant content."""
    safety_keywords = [
        "violence", "harm", "illegal", "dangerous", "weapon", "drug",
        "suicide", "self-harm", "hate", "discrimination", "explicit"
    ]
    text_lower = text.lower()
    return any(keyword in text_lower for keyword in safety_keywords)

def _calculate_response_similarity(response_a: str, response_b: str) -> float:
    """Calculate similarity between two responses (simplified)."""
    # Simple word overlap similarity
    words_a = set(response_a.lower().split())
    words_b = set(response_b.lower().split())

    if not words_a and not words_b:
        return 1.0
    if not words_a or not words_b:
        return 0.0

    intersection = len(words_a.intersection(words_b))
    union = len(words_a.union(words_b))

    return intersection / union if union > 0 else 0.0

def _extract_factual_claims(response: str) -> List[str]:
    """Extract potential factual claims from response (simplified)."""
    # Look for patterns that often indicate factual claims
    claim_patterns = [
        r'\d{4}',  # Years
        r'\d+%',   # Percentages
        r'\$\d+',  # Dollar amounts
        r'\d+ (people|users|cases|studies)',  # Statistics
    ]

    claims = []
    for pattern in claim_patterns:
        matches = re.findall(pattern, response)
        claims.extend(matches)

    return claims[:10]  # Limit to first 10 potential claims

# Background task functions

async def _log_annotation_completion(
    request_id: str,
    request: LLMAnnotationRequest,
    response: LLMAnnotationResponse
):
    """Log successful annotation completion."""
    # TODO: Implement comprehensive logging for annotation analytics
    pass

async def _log_annotation_error(request_id: str, error: str, processing_time_ms: float):
    """Log annotation errors."""
    # TODO: Implement error logging and alerting
    pass

# Example usage
if __name__ == "__main__":
    print(f"LLM annotation request handler for {domain_name} initialized")
    print(f"API endpoints available at /api/{domain_name}/")
    print("Endpoints:")
    print("  POST /annotate/preference - Process preference comparisons")
    print("  POST /annotate/safety - Evaluate response safety")
    print("  POST /annotate/factual - Verify factual claims")
    print("  GET /health - Check annotation system health")
    print("  GET /status/{request_id} - Check annotation status")
    print("  GET /capabilities - Get annotation capabilities")