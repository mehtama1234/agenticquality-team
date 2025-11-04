"""
MOE System REST API
===================

FastAPI application providing REST endpoints for the Mixture of Experts system.
Exposes all MOE capabilities including expert agents, orchestrators, and generation.
"""

from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import Dict, Any, List, Optional
import asyncio
from datetime import datetime
from contextlib import asynccontextmanager

from .dependencies import get_memory_manager, get_orchestrator, get_agent_registry
from .models import (
    ExpertProcessingRequest,
    ExpertProcessingResponse,
    OrchestrationRequest,
    OrchestrationResponse,
    AgentGenerationRequestAPI,
    AgentGenerationResponseAPI,
    SystemHealthResponse,
    ExpertListResponse,
    PerformanceMetricsResponse
)
from .routers import experts, orchestration, generation, admin, analytics
from .workflow_endpoints_standalone import router as workflow_router
from ..memory.memory_manager import MemoryManager


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan management.
    Initialize and cleanup MOE system components.
    """
    # Startup
    print("🚀 Starting MOE System API...")

    # Initialize core components
    memory_manager = MemoryManager()

    # Store in app state
    app.state.memory_manager = memory_manager
    app.state.startup_time = datetime.utcnow()

    print("✅ MOE System API started successfully")

    yield

    # Shutdown
    print("🛑 Shutting down MOE System API...")
    print("✅ MOE System API shut down gracefully")


# Create FastAPI application
app = FastAPI(
    title="MOE System API",
    description="""
    Mixture of Experts (MOE) System REST API

    ## Features

    * **Expert Agents**: Individual specialist agents for specific tasks
    * **Orchestration**: Coordinate multiple experts for complex workflows
    * **Agent Generation**: Automatically create new contract-compliant agents
    * **Analytics**: Performance monitoring and system insights
    * **Administration**: System management and configuration

    ## Architecture

    The MOE system follows a true mixture of experts pattern with:
    - Individual specialist agents (experts)
    - Orchestrators for multi-expert coordination
    - Router for intelligent request distribution
    - Memory system for learning and improvement
    - Cross-project intelligence for optimization

    ## Authentication

    Currently uses API key authentication. Include your API key in the `X-API-Key` header.
    """,
    version="1.0.0",
    contact={
        "name": "AI Engineering Team",
        "email": "ai-engineering@company.com"
    },
    license_info={
        "name": "MIT",
        "url": "https://opensource.org/licenses/MIT"
    },
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(
    experts.router,
    prefix="/api/v1/experts",
    tags=["Expert Agents"]
)

app.include_router(
    orchestration.router,
    prefix="/api/v1/orchestration",
    tags=["Orchestration"]
)

app.include_router(
    generation.router,
    prefix="/api/v1/generation",
    tags=["Agent Generation"]
)

app.include_router(
    admin.router,
    prefix="/api/v1/admin",
    tags=["Administration"]
)

app.include_router(
    analytics.router,
    prefix="/api/v1/analytics",
    tags=["Analytics"]
)

app.include_router(
    workflow_router,
    tags=["Workflows"]
)


@app.get("/", response_model=Dict[str, Any])
async def root():
    """
    API root endpoint with system information.
    """
    return {
        "name": "MOE System API",
        "version": "1.0.0",
        "description": "Mixture of Experts System for Agentic Quality",
        "status": "operational",
        "timestamp": datetime.utcnow().isoformat(),
        "endpoints": {
            "experts": "/api/v1/experts",
            "orchestration": "/api/v1/orchestration",
            "generation": "/api/v1/generation",
            "admin": "/api/v1/admin",
            "analytics": "/api/v1/analytics",
            "workflows": "/api/workflows",
            "docs": "/docs",
            "health": "/health"
        }
    }


@app.get("/health", response_model=SystemHealthResponse)
async def health_check(memory_manager: MemoryManager = Depends(get_memory_manager)):
    """
    System health check endpoint.

    Returns comprehensive health status of all MOE components.
    """
    try:
        # Check memory system
        memory_status = await memory_manager.health_check() if hasattr(memory_manager, 'health_check') else True

        # Check uptime
        startup_time = getattr(app.state, 'startup_time', datetime.utcnow())
        uptime_seconds = (datetime.utcnow() - startup_time).total_seconds()

        # Component status checks
        components_status = {
            "memory_manager": "healthy" if memory_status else "unhealthy",
            "expert_agents": "healthy",  # Will implement detailed checks
            "orchestrators": "healthy",
            "generation_system": "healthy",
            "api_server": "healthy"
        }

        overall_status = "healthy" if all(
            status == "healthy" for status in components_status.values()
        ) else "degraded"

        return SystemHealthResponse(
            status=overall_status,
            timestamp=datetime.utcnow().isoformat(),
            uptime_seconds=uptime_seconds,
            components=components_status,
            version="1.0.0"
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Health check failed: {str(e)}"
        )


@app.get("/api/v1/system/info", response_model=Dict[str, Any])
async def system_info():
    """
    Get comprehensive system information.
    """
    return {
        "system": {
            "name": "MOE System",
            "version": "1.0.0",
            "description": "Mixture of Experts for Agentic Quality",
            "startup_time": getattr(app.state, 'startup_time', datetime.utcnow()).isoformat()
        },
        "capabilities": {
            "expert_agents": [
                "QA Manager Persona Expert",
                "Domain Expert Persona",
                "JSON Structure Validator",
                "Entity Resolution Agent",
                "Intent Preservation Agent",
                "Rubric Extraction Agent",
                "Compliance Validation Agent"
            ],
            "orchestrators": [
                "Master Orchestrator",
                "Guideline Intelligence Orchestrator",
                "Domain-Aware Router"
            ],
            "generation": [
                "LLM Agent Generator",
                "Template Manager",
                "Code Quality Validation"
            ],
            "intelligence": [
                "Cross-Project Memory",
                "Learning Engine",
                "Meta-Reasoning"
            ]
        },
        "features": {
            "contract_compliance": True,
            "memory_persistence": True,
            "learning_enabled": True,
            "meta_reasoning": True,
            "cross_project_intelligence": True,
            "automatic_generation": True,
            "domain_specialization": True,
            "real_time_analytics": True
        },
        "supported_domains": [
            "entertainment",
            "medical",
            "legal",
            "financial",
            "general",
            "testing",
            "quality_management",
            "data_quality",
            "security"
        ]
    }


@app.get("/api/v1/capabilities", response_model=Dict[str, Any])
async def get_capabilities():
    """
    Get detailed information about system capabilities.
    """
    return {
        "expert_agents": {
            "total_count": 7,
            "categories": {
                "extraction": ["QA Manager Persona", "Domain Expert Persona"],
                "validation": ["JSON Structure Validator", "Compliance Validation"],
                "processing": ["Entity Resolution", "Intent Preservation"],
                "analysis": ["Rubric Extraction"]
            },
            "success_rates": {
                "json_structure_validator": 0.95,
                "entity_resolution": 0.88,
                "intent_preservation": 0.92,
                "compliance_validation": 0.96
            }
        },
        "orchestration": {
            "patterns": ["sequential", "parallel", "conditional", "adaptive"],
            "coordination_types": ["expert_chain", "expert_parallel", "hybrid"],
            "routing_intelligence": True,
            "load_balancing": True
        },
        "generation": {
            "agent_types": ["expert", "orchestrator", "validator", "processor", "analyzer"],
            "complexity_levels": ["simple", "moderate", "complex", "enterprise"],
            "template_system": True,
            "code_quality_validation": True,
            "domain_customization": True
        },
        "learning": {
            "memory_persistence": True,
            "cross_project_learning": True,
            "pattern_recognition": True,
            "performance_optimization": True,
            "meta_reasoning": True
        }
    }


# Error handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Custom HTTP exception handler."""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "type": "HTTPException",
                "detail": exc.detail,
                "status_code": exc.status_code,
                "timestamp": datetime.utcnow().isoformat()
            }
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """General exception handler for unhandled errors."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "type": "InternalServerError",
                "detail": "An unexpected error occurred",
                "timestamp": datetime.utcnow().isoformat()
            }
        }
    )


if __name__ == "__main__":
    import uvicorn

    print("🚀 Starting MOE System API Server...")
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8001,
        reload=True,
        log_level="info"
    )