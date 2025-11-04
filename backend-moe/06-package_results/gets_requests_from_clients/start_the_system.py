#!/usr/bin/env python3
"""
Backend-MoE Unified API
======================

Comprehensive FastAPI application integrating all backend-moe capabilities:
- Core MoE system (WHO/HOW/DID IT WORK framework)
- Real-time analytics and intelligence engine
- Client project management
- Workflow orchestration
- Agent generation and management
- Document parsing and processing
"""

import logging
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

# Import existing core endpoints
from .endpoints import (
    app as core_app,
    create_unified_moe_app
)

# Import new specialized routers
from .routers.analytics import router as analytics_router
from .routers.client_projects import router as client_projects_router
from .workflow_endpoints import router as workflow_router
from .guideline_analysis_api import router as guideline_router

# Import parsing capabilities
from ..core.parsing import EnhancedTableExtractor, DocumentProcessorForAnnotationPlatforms

# Import analytics components
from ..core.analytics.intelligence.intelligence_engine import RealTimeIntelligenceEngine
from ..core.analytics.real_time_processor.stream_processor import RealTimeStreamProcessor

logger = logging.getLogger(__name__)

# Global instances for shared resources
table_extractor = None
document_processor = None
intelligence_engine = None
stream_processor = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage application lifecycle and shared resources"""
    global table_extractor, document_processor, intelligence_engine, stream_processor

    logger.info("🚀 Initializing Backend-MoE unified system...")

    try:
        # Initialize parsing components
        logger.info("📄 Initializing document parsing components...")
        table_extractor = EnhancedTableExtractor(max_workers=4)
        document_processor = DocumentProcessorForAnnotationPlatforms(
            max_concurrent_docs=10,
            ocr_enabled=True,
            ai_extraction_enabled=True
        )

        # Initialize analytics components
        logger.info("📊 Initializing analytics and intelligence engine...")
        intelligence_engine = RealTimeIntelligenceEngine()
        stream_processor = RealTimeStreamProcessor()

        # Start analytics components
        await intelligence_engine.start()
        await stream_processor.start()

        logger.info("✅ Backend-MoE system initialized successfully")

        yield  # Application runs here

    except Exception as e:
        logger.error(f"❌ Failed to initialize Backend-MoE system: {e}")
        raise

    finally:
        # Cleanup resources
        logger.info("🔄 Shutting down Backend-MoE system...")

        try:
            if table_extractor:
                table_extractor.cleanup()

            if intelligence_engine:
                await intelligence_engine.stop()

            if stream_processor:
                await stream_processor.stop()

            logger.info("✅ Backend-MoE system shutdown complete")

        except Exception as e:
            logger.error(f"⚠️ Error during shutdown: {e}")

def create_app(moe_system=None, adaptive_system=None, guideline_orchestrator=None) -> FastAPI:
    """
    Create the comprehensive Backend-MoE FastAPI application with integrated MoE system.
    """
    return create_comprehensive_moe_app(moe_system, adaptive_system, guideline_orchestrator)

def create_comprehensive_moe_app(moe_system=None, adaptive_system=None, guideline_orchestrator=None) -> FastAPI:
    """
    Create the comprehensive Backend-MoE FastAPI application with all capabilities.
    """

    app = FastAPI(
        title="Backend-MoE Unified API",
        description="""
        Comprehensive Mixture of Experts system for agentic how_good_the_work_is management.

        ## Core Capabilities
        - **WHO**: Expert routing and job_to_be_done distribution
        - **HOW**: Quality aggregation and workflow orchestration
        - **DID IT WORK**: Real-time analytics and evaluation

        ## Features
        - Multi-method PDF parsing with enterprise-grade table extraction
        - Real-time analytics with AI-powered insights
        - Client project management with business metrics
        - User-configurable workflow execution
        - Automated agent generation and management
        - Cross-domain intelligence and learning
        """,
        version="2.0.0",
        docs_url="/docs",
        redoc_url="/redoc",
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

    # Include all API routers

    # Core MoE system endpoints (existing)
    logger.info("📌 Registering core MoE endpoints...")
    app.include_router(core_app.router, prefix="/api/v1")

    # Advanced analytics and intelligence
    logger.info("📊 Registering analytics endpoints...")
    app.include_router(analytics_router, prefix="/api/v1/analytics", tags=["Analytics"])

    # Client project management
    logger.info("👥 Registering client project endpoints...")
    app.include_router(client_projects_router, prefix="/api/v1", tags=["Client Projects"])

    # Workflow orchestration
    logger.info("⚙️ Registering workflow endpoints...")
    app.include_router(workflow_router, prefix="/api/v1", tags=["Workflows"])

    # Guideline analysis with knowledge graph
    logger.info("📋 Registering guideline analysis endpoints...")
    app.include_router(guideline_router, prefix="/api/v1", tags=["Guidelines"])

    # Document parsing endpoints
    @app.post("/api/v1/parsing/extract-tables")
    async def extract_tables_from_pdf(
        file_path: str,
        use_all_methods: bool = True
    ):
        """Extract tables from PDF using multiple parsing methods"""
        try:
            if not table_extractor:
                raise HTTPException(status_code=503, detail="Table extractor not initialized")

            results = await table_extractor.extract_tables_from_pdf(
                file_path, use_all_methods=use_all_methods
            )
            return results

        except Exception as e:
            logger.error(f"Table extraction failed: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @app.post("/api/v1/parsing/process-document")
    async def process_document_comprehensive(
        file_path: str,
        project_id: str = "default",
        domain: str = "general"
    ):
        """Process document with OCR and structured extraction"""
        try:
            if not document_processor:
                raise HTTPException(status_code=503, detail="Document processor not initialized")

            what_we_got_back = await document_processor.process_document(
                file_path, project_id, domain
            )
            return {
                "document_id": what_we_got_back.document_id,
                "quality_score": what_we_got_back.quality_score,
                "processing_time_ms": what_we_got_back.processing_duration_ms,
                "structured_data": what_we_got_back.structured_data
            }

        except Exception as e:
            logger.error(f"Document processing failed: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # Real-time analytics endpoints
    @app.get("/api/v1/analytics/insights")
    async def get_real_time_insights(hours: int = 24):
        """Get AI-generated insights from the intelligence engine"""
        try:
            if not intelligence_engine:
                raise HTTPException(status_code=503, detail="Intelligence engine not initialized")

            insights = await intelligence_engine.get_recent_insights(hours=hours)
            return {
                "insights_count": len(insights),
                "insights": [
                    {
                        "id": insight.id,
                        "type": insight.insight_type.value,
                        "severity": insight.severity.value,
                        "title": insight.title,
                        "description": insight.description,
                        "confidence": insight.confidence,
                        "created_at": insight.created_at.isoformat()
                    }
                    for insight in insights
                ]
            }

        except Exception as e:
            logger.error(f"Failed to get insights: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @app.get("/api/v1/analytics/stream-metrics")
    async def get_stream_metrics():
        """Get real-time stream processing metrics"""
        try:
            if not stream_processor:
                raise HTTPException(status_code=503, detail="Stream processor not initialized")

            current_state_of_things = stream_processor.get_status()
            return current_state_of_things

        except Exception as e:
            logger.error(f"Failed to get stream metrics: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # System current_state_of_things endpoint
    @app.get("/api/v1/system/current_state_of_things")
    async def get_comprehensive_system_status():
        """Get comprehensive system current_state_of_things including all components"""
        try:
            current_state_of_things = {
                "system": "Backend-MoE Unified",
                "version": "2.0.0",
                "current_state_of_things": "operational",
                "timestamp": "2025-10-02T14:58:00Z",
                "components": {
                    "core_moe": "operational",
                    "parsing": {
                        "table_extractor": "operational" if table_extractor else "disabled",
                        "document_processor": "operational" if document_processor else "disabled"
                    },
                    "analytics": {
                        "intelligence_engine": "operational" if intelligence_engine else "disabled",
                        "stream_processor": "operational" if stream_processor else "disabled"
                    }
                }
            }

            return current_state_of_things

        except Exception as e:
            logger.error(f"Failed to get system current_state_of_things: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # Health check endpoint
    # ============= MOE SYSTEM INTEGRATION =============

    if moe_system:
        logger.info("🎯 Registering MoE job_to_be_done processing endpoints...")

        @app.post("/api/v1/moe/process-job_to_be_done")
        async def process_moe_task(task_request: dict):
            """Process job_to_be_done through MoE system (WHO/HOW/DID IT WORK pipeline)"""
            try:
                what_we_got_back = await moe_system.process_task(task_request)
                return {
                    "success": what_we_got_back.success,
                    "task_id": what_we_got_back.task_id,
                    "output": what_we_got_back.output,
                    "confidence": what_we_got_back.confidence,
                    "processing_time_ms": what_we_got_back.processing_time_ms,
                    "experts_used": what_we_got_back.experts_used,
                    "reasoning": what_we_got_back.reasoning,
                    "requires_human_review": what_we_got_back.requires_human_review,
                    "aggregation_info": what_we_got_back.metadata.get("aggregation_info", {})
                }
            except Exception as e:
                logger.error(f"MoE job_to_be_done processing failed: {e}")
                raise HTTPException(status_code=500, detail=str(e))

        @app.get("/api/v1/moe/experts")
        async def list_experts():
            """List all registered experts and their capabilities"""
            try:
                experts_info = []
                for expert_id, person_who_knows_how in moe_system.experts.items():
                    expert_info = {
                        "expert_id": expert_id,
                        "name": getattr(person_who_knows_how, 'name', expert_id),
                        "domain": getattr(person_who_knows_how, 'domain', 'unknown'),
                        "capabilities": getattr(person_who_knows_how, 'capabilities', []),
                        "expertise_level": getattr(person_who_knows_how, 'expertise_level', 'unknown'),
                        "is_available": person_who_knows_how.is_available(),
                        "performance_stats": getattr(person_who_knows_how, 'performance_stats', {})
                    }
                    experts_info.append(expert_info)

                return {
                    "experts_count": len(experts_info),
                    "experts": experts_info
                }
            except Exception as e:
                logger.error(f"Failed to list experts: {e}")
                raise HTTPException(status_code=500, detail=str(e))

        @app.get("/api/v1/moe/system-stats")
        async def get_moe_system_stats():
            """Get MoE system performance statistics"""
            try:
                return {
                    "system_stats": moe_system.system_stats,
                    "active_tasks": len(moe_system.active_tasks),
                    "registered_experts": len(moe_system.experts)
                }
            except Exception as e:
                logger.error(f"Failed to get MoE stats: {e}")
                raise HTTPException(status_code=500, detail=str(e))

    # ============= ADAPTIVE SYSTEM INTEGRATION =============

    if adaptive_system:
        logger.info("🧠 Registering Adaptive System endpoints...")

        @app.get("/api/v1/adaptive/current_state_of_things")
        async def get_adaptive_system_status():
            """Get adaptive system current_state_of_things and metrics"""
            try:
                current_state_of_things = await adaptive_system.get_system_status()
                return current_state_of_things
            except Exception as e:
                logger.error(f"Failed to get adaptive system current_state_of_things: {e}")
                raise HTTPException(status_code=500, detail=str(e))

        @app.post("/api/v1/adaptive/trigger-adaptation")
        async def trigger_manual_adaptation():
            """Manually trigger system adaptation cycle"""
            try:
                what_we_got_back = await adaptive_system.trigger_adaptation_cycle()
                return {
                    "success": True,
                    "adaptations_applied": what_we_got_back.get("adaptations_applied", 0),
                    "message": "Adaptation cycle completed successfully"
                }
            except Exception as e:
                logger.error(f"Failed to trigger adaptation: {e}")
                raise HTTPException(status_code=500, detail=str(e))

        @app.get("/api/v1/adaptive/insights")
        async def get_adaptive_insights():
            """Get adaptive system learning insights"""
            try:
                insights = await adaptive_system.get_learning_insights()
                return insights
            except Exception as e:
                logger.error(f"Failed to get adaptive insights: {e}")
                raise HTTPException(status_code=500, detail=str(e))

    # ============= GUIDELINE ORCHESTRATOR INTEGRATION =============

    if guideline_orchestrator:
        logger.info("⚡ Registering Guideline Orchestrator endpoints...")

        @app.post("/api/v1/guidelines/process-file")
        async def process_guideline_file(file_path: str):
            """Process guideline analysis file and configure system"""
            try:
                what_we_got_back = await guideline_orchestrator.orchestrate_guideline_to_execution(file_path)
                return what_we_got_back
            except Exception as e:
                logger.error(f"Guideline processing failed: {e}")
                raise HTTPException(status_code=500, detail=str(e))

        @app.get("/api/v1/guidelines/configurations")
        async def get_current_configurations():
            """Get current guideline-derived configurations"""
            try:
                # Get configurations from orchestrator
                configs = getattr(guideline_orchestrator, 'current_configurations', {})
                return {
                    "configurations": configs,
                    "timestamp": "2025-10-02T14:58:00Z"
                }
            except Exception as e:
                logger.error(f"Failed to get configurations: {e}")
                raise HTTPException(status_code=500, detail=str(e))

    # ============= INTEGRATED SYSTEM STATUS =============

    @app.get("/api/v1/system/integrated-current_state_of_things")
    async def get_integrated_system_status():
        """Get comprehensive current_state_of_things of all integrated systems"""
        try:
            current_state_of_things = {
                "system": "Backend-MoE Integrated",
                "version": "2.0.0",
                "current_state_of_things": "operational",
                "timestamp": "2025-10-02T14:58:00Z",
                "components": {
                    "moe_system": {
                        "current_state_of_things": "operational" if moe_system else "not_connected",
                        "experts_registered": len(moe_system.experts) if moe_system else 0,
                        "tasks_processed": moe_system.system_stats["tasks_processed"] if moe_system else 0
                    },
                    "adaptive_system": {
                        "current_state_of_things": "operational" if adaptive_system else "not_connected"
                    },
                    "guideline_orchestrator": {
                        "current_state_of_things": "operational" if guideline_orchestrator else "not_connected"
                    },
                    "parsing": {
                        "table_extractor": "operational" if table_extractor else "disabled",
                        "document_processor": "operational" if document_processor else "disabled"
                    },
                    "analytics": {
                        "intelligence_engine": "operational" if intelligence_engine else "disabled",
                        "stream_processor": "operational" if stream_processor else "disabled"
                    }
                }
            }

            # Add health check for each component
            if moe_system:
                try:
                    health = await moe_system.health_check() if hasattr(moe_system, 'health_check') else {"current_state_of_things": "unknown"}
                    current_state_of_things["components"]["moe_system"]["health"] = health
                except:
                    current_state_of_things["components"]["moe_system"]["health"] = {"current_state_of_things": "error"}

            return current_state_of_things

        except Exception as e:
            logger.error(f"Failed to get integrated system current_state_of_things: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @app.get("/health")
    async def health_check():
        """Simple health check endpoint"""
        return {"current_state_of_things": "healthy", "service": "backend-moe-unified"}

    logger.info("🎯 Backend-MoE unified API application created successfully")
    return app

# Create the main application instance
app = create_comprehensive_moe_app()

if __name__ == "__main__":
    # Run the application
    uvicorn.run(
        "backend_moe.api.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )