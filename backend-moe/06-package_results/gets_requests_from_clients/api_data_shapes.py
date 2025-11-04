"""
API Models
==========

Pydantic models for request/response validation in the MOE System API.
Defines data structures for all API endpoints.
"""

from pydantic import BaseModel, Field, validator
from typing import Dict, Any, List, Optional, Union
from enum import Enum
from datetime import datetime


class AgentTypeAPI(str, Enum):
    """Agent types for API requests."""
    EXPERT = "expert"
    ORCHESTRATOR = "orchestrator"
    VALIDATOR = "validator"
    PROCESSOR = "processor"
    ANALYZER = "analyzer"


class ComplexityLevelAPI(str, Enum):
    """Complexity levels for agent generation."""
    SIMPLE = "simple"
    MODERATE = "moderate"
    COMPLEX = "complex"
    ENTERPRISE = "enterprise"


class ProcessingModeAPI(str, Enum):
    """Processing modes for orchestration."""
    SEQUENTIAL = "sequential"
    PARALLEL = "parallel"
    ADAPTIVE = "adaptive"
    CONDITIONAL = "conditional"


# Expert Processing Models
class ExpertProcessingRequest(BaseModel):
    """
    Request model for expert agent processing.
    """
    agent_id: str = Field(..., description="ID of the expert agent to use")
    input_data: Dict[str, Any] = Field(..., description="Input data for processing")
    processing_options: Optional[Dict[str, Any]] = Field(default=None, description="Optional processing parameters")
    timeout_seconds: Optional[int] = Field(default=30, description="Processing timeout in seconds")

    @validator('timeout_seconds')
    def validate_timeout(cls, v):
        if v is not None and (v < 1 or v > 300):
            raise ValueError('Timeout must be between 1 and 300 seconds')
        return v


class ExpertProcessingResponse(BaseModel):
    """
    Response model for expert agent processing.
    """
    success: bool = Field(..., description="Whether processing was successful")
    result: Optional[Dict[str, Any]] = Field(default=None, description="Processing result")
    error: Optional[str] = Field(default=None, description="Error message if failed")
    agent_info: Dict[str, Any] = Field(..., description="Information about the agent used")
    processing_time_ms: float = Field(..., description="Processing time in milliseconds")
    confidence_score: Optional[float] = Field(default=None, description="Confidence score (0-1)")
    metadata: Optional[Dict[str, Any]] = Field(default=None, description="Additional metadata")


# Orchestration Models
class OrchestrationRequest(BaseModel):
    """
    Request model for orchestration processing.
    """
    request_type: str = Field(..., description="Type of orchestration request")
    input_data: Dict[str, Any] = Field(..., description="Input data for orchestration")
    processing_mode: ProcessingModeAPI = Field(default=ProcessingModeAPI.ADAPTIVE, description="Processing mode")
    expert_preferences: Optional[List[str]] = Field(default=None, description="Preferred expert agents")
    quality_requirements: Optional[Dict[str, Any]] = Field(default=None, description="Quality requirements")
    timeout_seconds: Optional[int] = Field(default=120, description="Orchestration timeout in seconds")

    @validator('timeout_seconds')
    def validate_timeout(cls, v):
        if v is not None and (v < 1 or v > 600):
            raise ValueError('Timeout must be between 1 and 600 seconds')
        return v


class OrchestrationResponse(BaseModel):
    """
    Response model for orchestration processing.
    """
    success: bool = Field(..., description="Whether orchestration was successful")
    result: Optional[Dict[str, Any]] = Field(default=None, description="Orchestration result")
    error: Optional[str] = Field(default=None, description="Error message if failed")
    orchestration_info: Dict[str, Any] = Field(..., description="Information about the orchestration")
    experts_used: List[str] = Field(..., description="List of expert agents used")
    processing_time_ms: float = Field(..., description="Total processing time in milliseconds")
    quality_score: Optional[float] = Field(default=None, description="Overall quality score")
    execution_plan: Optional[Dict[str, Any]] = Field(default=None, description="Execution plan details")


# Agent Generation Models
class AgentGenerationRequestAPI(BaseModel):
    """
    Request model for agent generation.
    """
    name: str = Field(..., description="Name of the agent to generate")
    description: str = Field(..., description="Description of the agent's purpose")
    agent_type: AgentTypeAPI = Field(..., description="Type of agent to generate")
    domain: str = Field(..., description="Domain the agent will operate in")
    requirements: List[str] = Field(..., description="List of functional requirements")
    input_schema: Dict[str, Any] = Field(..., description="Expected input schema")
    output_schema: Dict[str, Any] = Field(..., description="Expected output schema")
    complexity: ComplexityLevelAPI = Field(default=ComplexityLevelAPI.MODERATE, description="Complexity level")
    team_owner: Optional[str] = Field(default="AI Engineering", description="Team responsible for the agent")
    dependencies: Optional[List[str]] = Field(default=None, description="Agent dependencies")
    examples: Optional[List[Dict[str, Any]]] = Field(default=None, description="Example inputs/outputs")

    @validator('requirements')
    def validate_requirements(cls, v):
        if not v or len(v) == 0:
            raise ValueError('At least one requirement must be specified')
        return v

    @validator('name')
    def validate_name(cls, v):
        if not v or len(v.strip()) == 0:
            raise ValueError('Agent name cannot be empty')
        return v.strip()


class AgentGenerationResponseAPI(BaseModel):
    """
    Response model for agent generation.
    """
    success: bool = Field(..., description="Whether generation was successful")
    agent_id: Optional[str] = Field(default=None, description="ID of the generated agent")
    file_path: Optional[str] = Field(default=None, description="Path to the generated agent file")
    test_path: Optional[str] = Field(default=None, description="Path to the generated test file")
    confidence_score: Optional[float] = Field(default=None, description="Generation confidence score")
    suggestions: Optional[List[str]] = Field(default=None, description="Improvement suggestions")
    error: Optional[str] = Field(default=None, description="Error message if failed")
    generation_time_ms: float = Field(..., description="Generation time in milliseconds")
    metadata: Optional[Dict[str, Any]] = Field(default=None, description="Generation metadata")


# System Models
class SystemHealthResponse(BaseModel):
    """
    Response model for system health check.
    """
    status: str = Field(..., description="Overall system status")
    timestamp: str = Field(..., description="Health check timestamp")
    uptime_seconds: float = Field(..., description="System uptime in seconds")
    components: Dict[str, str] = Field(..., description="Status of individual components")
    version: str = Field(..., description="System version")


class ExpertListResponse(BaseModel):
    """
    Response model for expert agents list.
    """
    experts: List[Dict[str, Any]] = Field(..., description="List of available expert agents")
    total_count: int = Field(..., description="Total number of experts")
    categories: Dict[str, List[str]] = Field(..., description="Experts grouped by category")


class PerformanceMetricsResponse(BaseModel):
    """
    Response model for performance metrics.
    """
    metrics: Dict[str, Any] = Field(..., description="Performance metrics data")
    time_range: str = Field(..., description="Time range for the metrics")
    last_updated: str = Field(..., description="When metrics were last updated")


# Analytics Models
class AnalyticsRequest(BaseModel):
    """
    Request model for analytics queries.
    """
    metric_type: str = Field(..., description="Type of metrics to retrieve")
    time_range: Optional[str] = Field(default="24h", description="Time range for metrics")
    filters: Optional[Dict[str, Any]] = Field(default=None, description="Filters to apply")
    aggregation: Optional[str] = Field(default="average", description="Aggregation method")


class AnalyticsResponse(BaseModel):
    """
    Response model for analytics data.
    """
    data: Dict[str, Any] = Field(..., description="Analytics data")
    summary: Dict[str, Any] = Field(..., description="Summary statistics")
    visualization_data: Optional[Dict[str, Any]] = Field(default=None, description="Data formatted for visualization")
    generated_at: str = Field(..., description="When analytics were generated")


# Admin Models
class AdminAction(str, Enum):
    """Admin action types."""
    RESTART_EXPERT = "restart_expert"
    CLEAR_MEMORY = "clear_memory"
    UPDATE_CONFIG = "update_config"
    BACKUP_SYSTEM = "backup_system"
    RESTORE_SYSTEM = "restore_system"


class AdminRequest(BaseModel):
    """
    Request model for admin actions.
    """
    action: AdminAction = Field(..., description="Admin action to perform")
    parameters: Optional[Dict[str, Any]] = Field(default=None, description="Action parameters")
    confirmation: bool = Field(default=False, description="Confirmation for destructive actions")


class AdminResponse(BaseModel):
    """
    Response model for admin actions.
    """
    success: bool = Field(..., description="Whether action was successful")
    message: str = Field(..., description="Action result message")
    action_id: Optional[str] = Field(default=None, description="Action tracking ID")
    details: Optional[Dict[str, Any]] = Field(default=None, description="Additional details")


# Feedback Models
class FeedbackRequest(BaseModel):
    """
    Request model for submitting feedback.
    """
    agent_id: str = Field(..., description="ID of the agent being evaluated")
    processing_id: Optional[str] = Field(default=None, description="ID of the specific processing instance")
    feedback_type: str = Field(..., description="Type of feedback (positive, negative, suggestion)")
    content: str = Field(..., description="Feedback content")
    rating: Optional[int] = Field(default=None, description="Rating (1-5)")
    metadata: Optional[Dict[str, Any]] = Field(default=None, description="Additional feedback metadata")

    @validator('rating')
    def validate_rating(cls, v):
        if v is not None and (v < 1 or v > 5):
            raise ValueError('Rating must be between 1 and 5')
        return v


class FeedbackResponse(BaseModel):
    """
    Response model for feedback submission.
    """
    feedback_id: str = Field(..., description="Unique feedback ID")
    success: bool = Field(..., description="Whether feedback was successfully recorded")
    message: str = Field(..., description="Feedback submission message")
    will_improve: bool = Field(..., description="Whether this feedback will trigger improvements")


# Batch Processing Models
class BatchProcessingRequest(BaseModel):
    """
    Request model for batch processing.
    """
    requests: List[Union[ExpertProcessingRequest, OrchestrationRequest]] = Field(..., description="List of processing requests")
    batch_mode: str = Field(default="parallel", description="Batch processing mode")
    max_concurrency: Optional[int] = Field(default=5, description="Maximum concurrent requests")
    failure_mode: str = Field(default="continue", description="How to handle failures (continue, stop)")

    @validator('requests')
    def validate_requests(cls, v):
        if not v or len(v) == 0:
            raise ValueError('At least one request must be provided')
        if len(v) > 100:
            raise ValueError('Maximum 100 requests per batch')
        return v

    @validator('max_concurrency')
    def validate_concurrency(cls, v):
        if v is not None and (v < 1 or v > 20):
            raise ValueError('Concurrency must be between 1 and 20')
        return v


class BatchProcessingResponse(BaseModel):
    """
    Response model for batch processing.
    """
    batch_id: str = Field(..., description="Unique batch processing ID")
    total_requests: int = Field(..., description="Total number of requests")
    successful_requests: int = Field(..., description="Number of successful requests")
    failed_requests: int = Field(..., description="Number of failed requests")
    results: List[Union[ExpertProcessingResponse, OrchestrationResponse]] = Field(..., description="Individual results")
    processing_time_ms: float = Field(..., description="Total batch processing time")
    summary: Dict[str, Any] = Field(..., description="Batch processing summary")


# Configuration Models
class ConfigurationUpdate(BaseModel):
    """
    Model for configuration updates.
    """
    section: str = Field(..., description="Configuration section to update")
    key: str = Field(..., description="Configuration key")
    value: Any = Field(..., description="New configuration value")
    reason: Optional[str] = Field(default=None, description="Reason for the change")


class ConfigurationResponse(BaseModel):
    """
    Response model for configuration operations.
    """
    success: bool = Field(..., description="Whether configuration update was successful")
    old_value: Optional[Any] = Field(default=None, description="Previous configuration value")
    new_value: Any = Field(..., description="New configuration value")
    requires_restart: bool = Field(..., description="Whether the change requires system restart")
    message: str = Field(..., description="Configuration change message")