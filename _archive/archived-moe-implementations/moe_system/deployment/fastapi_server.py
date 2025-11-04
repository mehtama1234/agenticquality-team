"""
FastAPI Production Server for MoE System
========================================

Production-ready REST API server for the MoE system.
Easy deployment and team integration.
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, List, Any, Optional
import asyncio
import uvicorn
from datetime import datetime

from ..core.moe_system import MoESystem
from ..core.expert import Expert, ExpertCapability, LegacyExpertWrapper
from ..utils.simple_client import SimpleMoEClient

# Pydantic models for API
class TaskRequest(BaseModel):
    description: str
    data: Dict[str, Any]
    domain: Optional[str] = None
    priority: Optional[str] = "medium"

class TaskResponse(BaseModel):
    task_id: str
    success: bool
    output: Dict[str, Any]
    confidence: float
    processing_time_seconds: float
    experts_used: List[str]
    requires_human_review: bool
    metadata: Dict[str, Any]

class ExpertRegistration(BaseModel):
    name: str
    capabilities: List[str]
    domains: Optional[List[str]] = None
    endpoint_url: Optional[str] = None  # For remote experts

class SystemStatus(BaseModel):
    status: str
    total_experts: int
    active_tasks: int
    uptime_seconds: float
    performance_metrics: Dict[str, Any]

# Create FastAPI app
app = FastAPI(
    title="MoE System API",
    description="Production-ready Mixture of Experts API",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global MoE system instance
moe_system: Optional[MoESystem] = None
simple_client: Optional[SimpleMoEClient] = None
startup_time: Optional[datetime] = None

@app.on_event("startup")
async def startup_event():
    """Initialize MoE system on startup"""
    global moe_system, simple_client, startup_time

    moe_system = MoESystem()
    simple_client = SimpleMoEClient()
    startup_time = datetime.now()

    print("🚀 MoE System API started successfully")

@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    print("🛑 MoE System API shutting down")

# Core API endpoints

@app.post("/api/v1/tasks", response_model=TaskResponse)
async def execute_task(task_request: TaskRequest):
    """
    Execute a task using the MoE system

    This is the main endpoint teams will use to process tasks.
    """
    try:
        if simple_client is None:
            raise HTTPException(status_code=503, detail="MoE system not initialized")

        # Execute task
        result_dict = await simple_client.process(
            task_request.description,
            task_request.data
        )

        return TaskResponse(**result_dict)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Task execution failed: {str(e)}")

@app.post("/api/v1/tasks/medical", response_model=TaskResponse)
async def execute_medical_task(task_request: TaskRequest):
    """Execute medical task with high safety standards"""
    try:
        if simple_client is None:
            raise HTTPException(status_code=503, detail="MoE system not initialized")

        result_dict = await simple_client.process_medical(
            task_request.description,
            task_request.data
        )

        return TaskResponse(**result_dict)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Medical task execution failed: {str(e)}")

@app.post("/api/v1/tasks/legal", response_model=TaskResponse)
async def execute_legal_task(task_request: TaskRequest):
    """Execute legal task with compliance focus"""
    try:
        if simple_client is None:
            raise HTTPException(status_code=503, detail="MoE system not initialized")

        result_dict = await simple_client.process_legal(
            task_request.description,
            task_request.data
        )

        return TaskResponse(**result_dict)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Legal task execution failed: {str(e)}")

@app.post("/api/v1/tasks/entertainment", response_model=TaskResponse)
async def execute_entertainment_task(task_request: TaskRequest):
    """Execute entertainment task with creativity focus"""
    try:
        if simple_client is None:
            raise HTTPException(status_code=503, detail="MoE system not initialized")

        result_dict = await simple_client.process_entertainment(
            task_request.description,
            task_request.data
        )

        return TaskResponse(**result_dict)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Entertainment task execution failed: {str(e)}")

@app.post("/api/v1/tasks/financial", response_model=TaskResponse)
async def execute_financial_task(task_request: TaskRequest):
    """Execute financial task with speed and accuracy focus"""
    try:
        if simple_client is None:
            raise HTTPException(status_code=503, detail="MoE system not initialized")

        result_dict = await simple_client.process_financial(
            task_request.description,
            task_request.data
        )

        return TaskResponse(**result_dict)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Financial task execution failed: {str(e)}")

# Expert management endpoints

@app.post("/api/v1/experts/register")
async def register_expert(expert_config: ExpertRegistration):
    """
    Register a new expert with the system

    Teams can use this to add their own experts to the MoE system.
    """
    try:
        if simple_client is None:
            raise HTTPException(status_code=503, detail="MoE system not initialized")

        # For now, create a simple placeholder expert
        # In production, this would handle remote expert registration
        async def placeholder_expert(data):
            return {
                "output": {"message": f"Processed by {expert_config.name}"},
                "confidence": 0.8
            }

        simple_client.add_expert(
            expert_config.name,
            placeholder_expert,
            expert_config.capabilities,
            expert_config.domains
        )

        return {"message": f"Expert '{expert_config.name}' registered successfully"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Expert registration failed: {str(e)}")

@app.get("/api/v1/experts")
async def list_experts():
    """List all available experts"""
    try:
        if simple_client is None:
            raise HTTPException(status_code=503, detail="MoE system not initialized")

        experts = simple_client.list_experts()
        return {"experts": experts}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list experts: {str(e)}")

# System monitoring endpoints

@app.get("/api/v1/status", response_model=SystemStatus)
async def get_system_status():
    """Get system status and health metrics"""
    try:
        if moe_system is None or simple_client is None or startup_time is None:
            raise HTTPException(status_code=503, detail="MoE system not initialized")

        status = simple_client.get_status()
        uptime = (datetime.now() - startup_time).total_seconds()

        return SystemStatus(
            status="healthy",
            total_experts=status.get("experts_count", 0),
            active_tasks=status.get("active_tasks", 0),
            uptime_seconds=uptime,
            performance_metrics=status.get("metrics", {})
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get status: {str(e)}")

@app.get("/api/v1/health")
async def health_check():
    """Simple health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "service": "moe-system-api"
    }

# Domain management endpoints

@app.get("/api/v1/domains")
async def list_domains():
    """List supported domains"""
    return {
        "domains": [
            {
                "name": "medical",
                "description": "Medical and healthcare tasks",
                "automation_level": "40%",
                "safety_level": "critical"
            },
            {
                "name": "legal",
                "description": "Legal and compliance tasks",
                "automation_level": "55%",
                "safety_level": "high"
            },
            {
                "name": "entertainment",
                "description": "Entertainment and creative content",
                "automation_level": "85%",
                "safety_level": "low"
            },
            {
                "name": "financial",
                "description": "Financial and trading tasks",
                "automation_level": "70%",
                "safety_level": "medium"
            },
            {
                "name": "general",
                "description": "General purpose tasks",
                "automation_level": "75%",
                "safety_level": "medium"
            }
        ]
    }

# Development and testing endpoints

@app.post("/api/v1/test/simple")
async def test_simple_task():
    """Simple test endpoint for development"""
    try:
        if simple_client is None:
            raise HTTPException(status_code=503, detail="MoE system not initialized")

        result = await simple_client.process(
            "Test task",
            {"test": True, "message": "Hello MoE!"}
        )

        return {"test_result": result}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Test failed: {str(e)}")

# Documentation and API info

@app.get("/api/v1/info")
async def get_api_info():
    """Get API information and usage examples"""
    return {
        "api_version": "1.0.0",
        "moe_framework": "WHO/HOW/DID IT WORK",
        "supported_domains": ["medical", "legal", "entertainment", "financial", "general"],
        "usage_examples": {
            "simple_task": {
                "endpoint": "/api/v1/tasks",
                "method": "POST",
                "body": {
                    "description": "Analyze this document",
                    "data": {"content": "Your document content here"}
                }
            },
            "domain_specific": {
                "endpoint": "/api/v1/tasks/medical",
                "method": "POST",
                "body": {
                    "description": "Analyze symptoms",
                    "data": {"symptoms": ["fever", "cough"]}
                }
            }
        },
        "expert_registration": {
            "endpoint": "/api/v1/experts/register",
            "method": "POST",
            "body": {
                "name": "my_expert",
                "capabilities": ["text_analysis"],
                "domains": ["general"]
            }
        }
    }

# Development server function
def run_development_server(host: str = "0.0.0.0", port: int = 8000):
    """Run development server"""
    print(f"🚀 Starting MoE System API on {host}:{port}")
    print(f"📖 API docs available at http://{host}:{port}/docs")
    print(f"🔍 Health check at http://{host}:{port}/api/v1/health")

    uvicorn.run(
        "moe_system.deployment.fastapi_server:app",
        host=host,
        port=port,
        reload=True,
        log_level="info"
    )

if __name__ == "__main__":
    run_development_server()