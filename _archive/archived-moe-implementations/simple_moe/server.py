"""
Simple FastAPI Server for MoE System
====================================

Basic HTTP API for the MoE system. No bells and whistles.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, List, Any, Optional
import uvicorn

from .core import MoE, Result

class TaskRequest(BaseModel):
    description: str
    data: Dict[str, Any]
    domain: Optional[str] = None

class TaskResponse(BaseModel):
    task_id: str
    success: bool
    output: Dict[str, Any]
    confidence: float
    experts_used: List[str]
    processing_time_ms: float

def create_api_server(moe_system: MoE) -> FastAPI:
    """Create FastAPI server for MoE system"""

    app = FastAPI(
        title="Simple MoE API",
        description="Simple Mixture of Experts API",
        version="0.1.0"
    )

    # Enable CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.post("/process", response_model=TaskResponse)
    async def process_task(request: TaskRequest):
        """Process a task using the MoE system"""
        try:
            result = await moe_system.process(
                request.description,
                request.data,
                request.domain
            )

            return TaskResponse(
                task_id=result.task_id,
                success=result.success,
                output=result.output,
                confidence=result.confidence,
                experts_used=result.experts_used,
                processing_time_ms=result.processing_time_ms
            )

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @app.get("/stats")
    async def get_stats():
        """Get system statistics"""
        return moe_system.get_stats()

    @app.get("/experts")
    async def list_experts():
        """List available experts"""
        return {
            "experts": [
                {
                    "name": name,
                    "domains": expert.domains,
                    "capabilities": expert.capabilities,
                    "performance_score": expert.performance_score,
                    "total_tasks": expert.total_tasks
                }
                for name, expert in moe_system.experts.items()
            ]
        }

    @app.get("/health")
    async def health_check():
        """Health check endpoint"""
        return {"status": "healthy", "experts_count": len(moe_system.experts)}

    @app.post("/test")
    async def test_endpoint():
        """Simple test endpoint"""
        result = await moe_system.process(
            "Test task",
            {"test": True, "message": "Hello MoE!"}
        )
        return {"test_successful": result.success, "result": result.output}

    return app

def run_server(moe_system: MoE, host: str = "0.0.0.0", port: int = 8000):
    """Run the API server"""
    app = create_api_server(moe_system)
    print(f"🚀 Starting Simple MoE API on {host}:{port}")
    print(f"📖 API docs: http://{host}:{port}/docs")

    uvicorn.run(app, host=host, port=port)

# Convenience function
def quick_server(experts_dict: Dict[str, Any] = None):
    """Quick server setup with optional experts"""
    moe = MoE()

    # Add any provided experts
    if experts_dict:
        for name, func in experts_dict.items():
            from .core import Expert
            expert = Expert(name, func)
            moe.add_expert(expert)

    # Add a default expert if none provided
    if not moe.experts:
        def default_expert(data):
            return {
                "output": {"message": f"Processed: {data}"},
                "confidence": 0.8
            }

        from .core import Expert
        expert = Expert("default", default_expert)
        moe.add_expert(expert)

    return run_server(moe)