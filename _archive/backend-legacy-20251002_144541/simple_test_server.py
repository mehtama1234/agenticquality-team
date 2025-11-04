"""
Simple Test Server for AgenticQuality Backend
=============================================

Minimal FastAPI server that provides the essential endpoints.
"""

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.active_components import router as active_components_router
from routes.metrics import router as metrics_router

# Create FastAPI application
app = FastAPI(
    title="AgenticQuality Backend",
    description="Backend API for the agentic quality platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(active_components_router, prefix="/api", tags=["active-components"])
app.include_router(metrics_router, prefix="/api/metrics", tags=["metrics"])

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "AgenticQuality Backend",
        "version": "1.0.0"
    }

# Root endpoint
@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "AgenticQuality Backend API",
        "description": "Transforms client guidelines into intelligent workflows",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health",
        "endpoints": {
            "live_operations": "/api/live-operations",
            "quality_agents": "/api/quality-agents",
            "agent_performance": "/api/agent-performance",
            "workflow_builder": "/api/workflow-builder",
            "quality_rules": "/api/quality-rules",
            "client_dashboard": "/api/client-dashboard",
            "metrics": "/api/metrics",
            "health": "/health"
        }
    }

if __name__ == "__main__":
    # Run the application
    uvicorn.run(
        "simple_test_server:app",
        host="0.0.0.0",
        port=8003,
        reload=True,
        log_level="info"
    )