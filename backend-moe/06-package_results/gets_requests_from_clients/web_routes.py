"""
MoE API Endpoints
================

FastAPI endpoints for the unified MoE system.
Provides HTTP interface for task processing, monitoring, and management.
"""

import logging
from typing import Dict, List, Any, Optional
from datetime import datetime

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from ..core.system import UnifiedMoESystem
from ..core.config import MoEConfig
from ..core.task import Task, TaskType, TaskPriority

logger = logging.getLogger(__name__)


# Request/Response Models
class TaskRequest(BaseModel):
    description: str = Field(..., description="Task description")
    task_type: str = Field(default="analysis", description="Type of task")
    domain: str = Field(default="general", description="Domain for the task")
    data: Dict[str, Any] = Field(default_factory=dict, description="Task data")
    priority: str = Field(default="medium", description="Task priority")
    context: Optional[Dict[str, Any]] = Field(default=None, description="Additional context")

class TaskResponse(BaseModel):
    task_id: str
    success: bool
    output: Dict[str, Any]
    confidence: float
    quality_score: float
    processing_time_ms: int
    experts_used: List[str]
    routing_strategy: str
    aggregation_strategy: str
    requires_human_review: bool
    evaluation: Dict[str, Any]
    metadata: Dict[str, Any]

class SystemStatus(BaseModel):
    status: str
    uptime_seconds: float
    total_experts: int
    total_domains: int
    system_metrics: Dict[str, Any]
    recent_trends: Dict[str, str]

class ExpertRegistration(BaseModel):
    expert_id: Optional[str] = None
    name: str
    version: str = "1.0.0"
    description: str
    capabilities: List[str]
    domains: List[str]
    metadata: Optional[Dict[str, Any]] = None


def create_moe_app(config: Optional[MoEConfig] = None) -> FastAPI:
    """Create FastAPI application with MoE endpoints"""

    app = FastAPI(
        title="Unified MoE System API",
        description="Production-ready Mixture of Experts system",
        version="1.0.0"
    )

    # CORS configuration
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # Configure appropriately for production
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Initialize MoE system
    moe_config = config or MoEConfig.for_development()
    moe_system = UnifiedMoESystem(moe_config)

    @app.on_event("startup")
    async def startup_event():
        """Initialize MoE system on startup"""
        try:
            await moe_system.initialize()
            logger.info("MoE system initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize MoE system: {e}")
            raise

    @app.on_event("shutdown")
    async def shutdown_event():
        """Cleanup on shutdown"""
        try:
            await moe_system.close()
            logger.info("MoE system closed successfully")
        except Exception as e:
            logger.error(f"Error during shutdown: {e}")

    # Health check endpoint
    @app.get("/health")
    async def health_check():
        """System health check"""
        return {"status": "healthy", "timestamp": datetime.now().isoformat()}

    # System status endpoint
    @app.get("/status", response_model=SystemStatus)
    async def get_system_status():
        """Get comprehensive system status"""
        try:
            metrics_summary = moe_system.metrics_collector.get_system_summary()

            return SystemStatus(
                status="running",
                uptime_seconds=metrics_summary["uptime_seconds"],
                total_experts=len(moe_system.expert_pool.experts),
                total_domains=metrics_summary["domain_count"],
                system_metrics=metrics_summary["system_metrics"],
                recent_trends=metrics_summary["recent_trends"]
            )
        except Exception as e:
            logger.error(f"Error getting system status: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # Task processing endpoint
    @app.post("/tasks", response_model=TaskResponse)
    async def process_task(request: TaskRequest, background_tasks: BackgroundTasks):
        """Process a task through the MoE system"""
        try:
            # Create task from request
            task = Task.create_from_dict({
                "description": request.description,
                "task_type": request.task_type,
                "domain": request.domain,
                "data": request.data,
                "priority": request.priority,
                "context": request.context or {}
            })

            # Process task
            result = await moe_system.process_task(task)

            # Return structured response
            return TaskResponse(
                task_id=result.task_id,
                success=result.success,
                output=result.output,
                confidence=result.confidence,
                quality_score=result.quality_score,
                processing_time_ms=result.processing_time_ms,
                experts_used=result.experts_used,
                routing_strategy=result.routing_strategy,
                aggregation_strategy=result.aggregation_strategy,
                requires_human_review=result.requires_human_review,
                evaluation=result.metadata.get("evaluation", {}),
                metadata=result.metadata
            )

        except Exception as e:
            logger.error(f"Error processing task: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # Bulk task processing
    @app.post("/tasks/bulk")
    async def process_bulk_tasks(requests: List[TaskRequest]):
        """Process multiple tasks in parallel"""
        try:
            tasks = []
            for req in requests:
                task = Task.create_from_dict({
                    "description": req.description,
                    "task_type": req.task_type,
                    "domain": req.domain,
                    "data": req.data,
                    "priority": req.priority,
                    "context": req.context or {}
                })
                tasks.append(task)

            # Process all tasks
            results = []
            for task in tasks:
                result = await moe_system.process_task(task)
                results.append(TaskResponse(
                    task_id=result.task_id,
                    success=result.success,
                    output=result.output,
                    confidence=result.confidence,
                    quality_score=result.quality_score,
                    processing_time_ms=result.processing_time_ms,
                    experts_used=result.experts_used,
                    routing_strategy=result.routing_strategy,
                    aggregation_strategy=result.aggregation_strategy,
                    requires_human_review=result.requires_human_review,
                    evaluation=result.metadata.get("evaluation", {}),
                    metadata=result.metadata
                ))

            return {"results": results, "total_processed": len(results)}

        except Exception as e:
            logger.error(f"Error processing bulk tasks: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # Expert management endpoints
    @app.get("/experts")
    async def list_experts():
        """List all registered experts"""
        try:
            experts = []
            for expert_id, expert in moe_system.expert_pool.experts.items():
                profile = expert.get_profile()
                metrics = expert.get_metrics()
                experts.append({
                    "expert_id": expert_id,
                    "name": profile.name,
                    "version": profile.version,
                    "description": profile.description,
                    "capabilities": [cap.value for cap in profile.capabilities],
                    "domains": profile.domains,
                    "metrics": {
                        "tasks_completed": metrics.tasks_completed,
                        "success_rate": metrics.success_rate,
                        "avg_confidence": metrics.avg_confidence
                    }
                })
            return {"experts": experts, "total": len(experts)}
        except Exception as e:
            logger.error(f"Error listing experts: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @app.get("/experts/{expert_id}")
    async def get_expert_details(expert_id: str):
        """Get detailed information about a specific expert"""
        try:
            if expert_id not in moe_system.expert_pool.experts:
                raise HTTPException(status_code=404, detail="Expert not found")

            expert = moe_system.expert_pool.experts[expert_id]
            profile = expert.get_profile()
            metrics = expert.get_metrics()

            return {
                "expert_id": expert_id,
                "profile": {
                    "name": profile.name,
                    "version": profile.version,
                    "description": profile.description,
                    "capabilities": [cap.value for cap in profile.capabilities],
                    "domains": profile.domains
                },
                "metrics": {
                    "tasks_completed": metrics.tasks_completed,
                    "success_rate": metrics.success_rate,
                    "avg_confidence": metrics.avg_confidence,
                    "avg_response_time_ms": metrics.avg_response_time_ms
                }
            }
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error getting expert details: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # Domain analytics endpoints
    @app.get("/analytics/domains")
    async def get_domain_analytics():
        """Get performance analytics by domain"""
        try:
            domain_summary = moe_system.metrics_collector.get_domain_summary()
            return {"domains": domain_summary}
        except Exception as e:
            logger.error(f"Error getting domain analytics: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @app.get("/analytics/experts")
    async def get_expert_analytics():
        """Get performance analytics by expert"""
        try:
            expert_summary = moe_system.metrics_collector.get_expert_summary()
            return {"experts": expert_summary}
        except Exception as e:
            logger.error(f"Error getting expert analytics: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # System insights and optimization
    @app.get("/insights")
    async def get_system_insights():
        """Get AI-generated system insights and recommendations"""
        try:
            insights = await moe_system.evaluator.get_system_insights()
            optimizations = await moe_system.evaluator.optimize_system_parameters()

            return {
                "insights": insights,
                "optimizations": optimizations,
                "generated_at": datetime.now().isoformat()
            }
        except Exception as e:
            logger.error(f"Error getting system insights: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # Alerts endpoint
    @app.get("/alerts")
    async def get_system_alerts():
        """Get current system alerts"""
        try:
            alerts = moe_system.metrics_collector.get_alerts()
            return {"alerts": alerts, "count": len(alerts)}
        except Exception as e:
            logger.error(f"Error getting alerts: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # Recent tasks endpoint
    @app.get("/tasks/recent")
    async def get_recent_tasks(limit: int = 50):
        """Get recent tasks and their results"""
        try:
            tasks = await moe_system.task_repository.get_recent_tasks(limit)
            return {"tasks": tasks, "count": len(tasks)}
        except Exception as e:
            logger.error(f"Error getting recent tasks: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # Configuration endpoints
    @app.get("/config")
    async def get_system_config():
        """Get current system configuration"""
        try:
            return {
                "routing_strategy": moe_config.routing.default_strategy.value,
                "aggregation_strategy": moe_config.aggregation.default_strategy.value,
                "evaluation_strategy": moe_config.evaluation.default_strategy.value,
                "domain_count": len(moe_config.domains.domain_configs),
                "monitoring_enabled": moe_config.monitoring.enable_monitoring
            }
        except Exception as e:
            logger.error(f"Error getting config: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    return app


# Convenience function for development
def create_dev_app() -> FastAPI:
    """Create development instance of the MoE API"""
    config = MoEConfig.for_development()
    return create_moe_app(config)


# Convenience function for production
def create_prod_app() -> FastAPI:
    """Create production instance of the MoE API"""
    config = MoEConfig.for_production()
    return create_moe_app(config)