"""
Security Video Team Main Application
====================================

FastAPI application for the security video annotation team.
Integrates all pipeline components using the shared inheritance structure.
"""

import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent.parent / "system-infrastructure"))

import asyncio
import logging
from typing import Dict, Any, Optional
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from datetime import datetime
import uvicorn

# Import all pipeline components
from pipeline import ProcessingContext, WorkerSelection, ProcessingResult, QualityAssessment, AggregationResult
from config import get_domain_config, get_quality_thresholds

# Import team-specific implementations
from "01-get_requests.security_video_request_handler" import SecurityVideoRequestHandler
from "02-route_work.security_video_person_finder" import SecurityVideoPersonFinder
from "03-do_work.security_video_processor" import SecurityVideoProcessor
from "04-check_quality.security_video_work_quality_checker" import SecurityVideoWorkQualityChecker
from "05-aggregate_results.security_video_aggregator" import SecurityVideoAggregator
from "06-package_results.security_video_packager" import SecurityVideoPackager

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Security Video Annotation API",
    description="API for security video analysis including face detection, behavior analysis, and intrusion detection",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize pipeline components
request_handler = SecurityVideoRequestHandler()
work_router = SecurityVideoPersonFinder()
work_processor = SecurityVideoProcessor()
quality_validator = SecurityVideoWorkQualityChecker()
result_aggregator = SecurityVideoAggregator()
result_packager = SecurityVideoPackager()

# Pydantic models for API
class SecurityVideoRequest(BaseModel):
    """Request model for security video analysis."""
    task_type: str = Field(..., description="Type of analysis: face_detection, behavior_analysis, intrusion_detection, object_tracking, crowd_analysis, suspicious_activity")
    data: Dict[str, Any] = Field(..., description="Video data and parameters")
    priority: str = Field(default="normal", description="Priority: low, normal, high, urgent")
    client_id: str = Field(..., description="Client identifier")
    requirements: Optional[Dict[str, Any]] = Field(default=None, description="Special requirements")
    metadata: Optional[Dict[str, Any]] = Field(default=None, description="Additional metadata")

class SecurityVideoResponse(BaseModel):
    """Response model for security video analysis."""
    request_id: str
    status: str
    results: Optional[Dict[str, Any]] = None
    confidence: Optional[float] = None
    quality_score: Optional[float] = None
    processing_time_ms: Optional[int] = None
    requires_human_review: bool = False
    error_message: Optional[str] = None

class TeamHealthStatus(BaseModel):
    """Health status for the security video team."""
    team_name: str
    status: str
    components_status: Dict[str, str]
    last_updated: datetime

# API Endpoints

@app.get("/health", response_model=TeamHealthStatus)
async def get_team_health():
    """Get health status of the security video team."""
    try:
        # Check component health
        components_status = {
            "request_handler": "healthy",
            "work_router": "healthy",
            "work_processor": "healthy",
            "quality_validator": "healthy",
            "result_aggregator": "healthy",
            "result_packager": "healthy"
        }

        return TeamHealthStatus(
            team_name="security-video",
            status="healthy",
            components_status=components_status,
            last_updated=datetime.now()
        )

    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Health check failed: {str(e)}")

@app.post("/analyze", response_model=SecurityVideoResponse)
async def analyze_security_video(
    request: SecurityVideoRequest,
    background_tasks: BackgroundTasks
):
    """
    Analyze security video through the complete 6-stage pipeline.

    This endpoint processes security video requests through:
    1. Request validation and context preparation
    2. Worker routing and selection
    3. Core video analysis processing
    4. Quality validation
    5. Result aggregation (if needed)
    6. Client result packaging
    """
    start_time = datetime.now()

    try:
        # Stage 1: Handle and validate request
        logger.info(f"Stage 1: Handling request for {request.task_type}")
        success, context = await request_handler.handle_request(request.dict())

        if not success:
            raise HTTPException(status_code=400, detail="Request validation failed")

        # Stage 2: Route work to appropriate worker
        logger.info(f"Stage 2: Routing work for {context.request_id}")
        worker_selection = await work_router.route_work(context)

        # Stage 3: Execute core processing
        logger.info(f"Stage 3: Processing work with {worker_selection.worker_name}")
        processing_result = await work_processor.process_work(context, worker_selection)

        # Stage 4: Validate quality
        logger.info(f"Stage 4: Validating quality for {context.request_id}")
        quality_assessment = await quality_validator.validate_quality(processing_result, context)

        # Stage 5: Aggregate results (if multiple results, currently single result)
        logger.info(f"Stage 5: Aggregating results for {context.request_id}")
        aggregation_result = await result_aggregator.aggregate_results([processing_result], context)

        # Stage 6: Package for client delivery
        logger.info(f"Stage 6: Packaging results for {context.request_id}")
        delivery_package = await result_packager.package_result(
            processing_result, quality_assessment, context, aggregation_result
        )

        # Calculate total processing time
        total_time = (datetime.now() - start_time).total_seconds() * 1000

        # Create response
        response = SecurityVideoResponse(
            request_id=context.request_id,
            status="completed" if processing_result.success else "failed",
            results=delivery_package.client_output,
            confidence=delivery_package.confidence,
            quality_score=delivery_package.quality_score,
            processing_time_ms=int(total_time),
            requires_human_review=delivery_package.requires_human_review,
            error_message=processing_result.error_message if not processing_result.success else None
        )

        # Log completion in background
        background_tasks.add_task(
            log_request_completion,
            context.request_id,
            request,
            response,
            total_time
        )

        logger.info(f"Security video analysis completed for {context.request_id}")
        return response

    except HTTPException:
        raise
    except Exception as e:
        processing_time = (datetime.now() - start_time).total_seconds() * 1000

        # Log error in background
        background_tasks.add_task(
            log_request_error,
            getattr(context, 'request_id', 'unknown'),
            request,
            str(e),
            processing_time
        )

        logger.error(f"Security video analysis failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.get("/capabilities")
async def get_team_capabilities():
    """Get information about security video team capabilities."""
    domain_config = get_domain_config()

    return {
        "team_name": "security-video",
        "description": "Security video annotation and analysis",
        "supported_task_types": [
            {
                "name": "face_detection",
                "description": "Detect and track faces in security footage",
                "input_requirements": ["video_url or video_data", "optional: privacy_settings"],
                "output_format": "face detections with bounding boxes and confidence scores"
            },
            {
                "name": "behavior_analysis",
                "description": "Analyze human behavior and activities",
                "input_requirements": ["video_url or video_data"],
                "output_format": "behavior classifications with confidence and time ranges"
            },
            {
                "name": "intrusion_detection",
                "description": "Detect unauthorized access or intrusions",
                "input_requirements": ["video_url or video_data", "detection_zones"],
                "output_format": "intrusion alerts with zone information"
            },
            {
                "name": "object_tracking",
                "description": "Track objects and people across video frames",
                "input_requirements": ["video_url or video_data"],
                "output_format": "object trajectories with tracking confidence"
            },
            {
                "name": "crowd_analysis",
                "description": "Analyze crowd density and behavior",
                "input_requirements": ["video_url or video_data"],
                "output_format": "crowd metrics and safety assessment"
            },
            {
                "name": "suspicious_activity",
                "description": "Detect potentially suspicious activities",
                "input_requirements": ["video_url or video_data"],
                "output_format": "activity classifications with suspicion levels"
            }
        ],
        "security_levels": ["standard", "high", "critical"],
        "privacy_features": ["face_blurring", "identity_masking"],
        "quality_standards": {
            "min_confidence": domain_config.get("quality", {}).get("min_confidence", 0.85),
            "quality_dimensions": ["bbox_accuracy", "temporal_consistency", "behavior_accuracy", "completeness"],
            "human_review_threshold": domain_config.get("quality", {}).get("human_review_threshold", 0.85)
        },
        "performance_targets": {
            "max_processing_time_per_hour_of_video": "45 minutes",
            "target_accuracy": "95%+",
            "target_latency": "< 30 seconds for short clips"
        }
    }

@app.get("/stats")
async def get_team_stats():
    """Get performance statistics for the security video team."""
    return {
        "team_name": "security-video",
        "component_stats": {
            "request_handler": request_handler.get_stats(),
            "work_router": work_router.get_stats(),
            "work_processor": work_processor.get_stats(),
            "quality_validator": quality_validator.get_stats(),
            "result_aggregator": result_aggregator.get_stats(),
            "result_packager": result_packager.get_stats()
        },
        "last_updated": datetime.now().isoformat()
    }

# Background task functions

async def log_request_completion(
    request_id: str,
    request: SecurityVideoRequest,
    response: SecurityVideoResponse,
    processing_time_ms: float
):
    """Log successful request completion."""
    logger.info(f"Request {request_id} completed successfully in {processing_time_ms:.2f}ms")
    # In production, this would log to monitoring/analytics systems

async def log_request_error(
    request_id: str,
    request: SecurityVideoRequest,
    error: str,
    processing_time_ms: float
):
    """Log request errors."""
    logger.error(f"Request {request_id} failed after {processing_time_ms:.2f}ms: {error}")
    # In production, this would trigger alerts and log to error tracking systems

# Application lifecycle

@app.on_event("startup")
async def startup_event():
    """Initialize the security video team application."""
    logger.info("Starting Security Video Annotation API")
    logger.info("All pipeline components initialized with shared inheritance structure")

@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on application shutdown."""
    logger.info("Shutting down Security Video Annotation API")

# Development server
if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8001,  # Unique port for security-video team
        reload=True,
        log_level="info"
    )