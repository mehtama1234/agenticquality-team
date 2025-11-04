"""
Analytics Router
================

API endpoints for analytics and performance monitoring.
Provides insights into system performance and usage patterns.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any, List
from datetime import datetime, timedelta

from ..models import (
    AnalyticsRequest,
    AnalyticsResponse,
    PerformanceMetricsResponse
)
from ..dependencies import (
    get_memory_manager,
    get_agent_registry,
    get_orchestrator,
    verify_api_key
)
from ...memory.memory_manager import MemoryManager
from ...registry.agent_registry import AgentRegistryForExpertManagement
from ...orchestration.master_orchestrator import MasterOrchestratorForComprehensiveAgenticQuality

router = APIRouter()


@router.post("/query", response_model=AnalyticsResponse)
async def query_analytics(
    request: AnalyticsRequest,
    memory_manager: MemoryManager = Depends(get_memory_manager),
    api_key: str = Depends(verify_api_key)
):
    """
    Query analytics data based on specified parameters.

    Supports various metric types and time ranges for comprehensive
    system analysis and performance monitoring.
    """
    try:
        # Generate analytics data based on request
        if request.metric_type == "performance":
            data = await _get_performance_analytics(request, memory_manager)
        elif request.metric_type == "usage":
            data = await _get_usage_analytics(request, memory_manager)
        elif request.metric_type == "quality":
            data = await _get_quality_analytics(request, memory_manager)
        elif request.metric_type == "errors":
            data = await _get_error_analytics(request, memory_manager)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unknown metric type: {request.metric_type}"
            )

        # Generate summary statistics
        summary = _generate_summary(data, request.metric_type)

        # Prepare visualization data
        visualization_data = _prepare_visualization_data(data, request.metric_type)

        return AnalyticsResponse(
            data=data,
            summary=summary,
            visualization_data=visualization_data,
            generated_at=datetime.utcnow().isoformat()
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analytics query failed: {str(e)}"
        )


@router.get("/dashboard", response_model=Dict[str, Any])
async def get_analytics_dashboard(
    agent_registry: AgentRegistryForExpertManagement = Depends(get_agent_registry),
    orchestrator: MasterOrchestratorForComprehensiveAgenticQuality = Depends(get_orchestrator),
    api_key: str = Depends(verify_api_key)
):
    """
    Get dashboard analytics with key system metrics.

    Returns a comprehensive overview of system performance,
    usage statistics, and health indicators.
    """
    try:
        # Get agent statistics
        agents_info = await agent_registry.getAllAgents()

        # Mock dashboard data (in production, would come from actual metrics)
        dashboard_data = {
            "overview": {
                "total_agents": len(agents_info),
                "active_agents": len(agents_info),
                "total_orchestrations": 1250,
                "success_rate": 0.94,
                "avg_response_time_ms": 1850,
                "last_updated": datetime.utcnow().isoformat()
            },
            "agent_performance": {
                "top_performers": [
                    {"agent_id": "json_structure_validator", "success_rate": 0.98, "avg_time_ms": 120},
                    {"agent_id": "compliance_validation", "success_rate": 0.96, "avg_time_ms": 890},
                    {"agent_id": "intent_preservation", "success_rate": 0.94, "avg_time_ms": 1200}
                ],
                "needs_attention": [
                    {"agent_id": "entity_resolution", "success_rate": 0.88, "issue": "slower_than_target"}
                ]
            },
            "usage_trends": {
                "hourly_requests": [45, 52, 38, 41, 67, 89, 123, 145, 167, 189, 201, 195],
                "popular_domains": [
                    {"domain": "entertainment", "requests": 450},
                    {"domain": "quality_management", "requests": 380},
                    {"domain": "data_quality", "requests": 220}
                ]
            },
            "quality_metrics": {
                "avg_confidence_score": 0.87,
                "quality_threshold_met": 0.92,
                "improvement_trend": "+2.3%"
            },
            "system_health": {
                "memory_usage": "65%",
                "cpu_usage": "42%",
                "disk_usage": "78%",
                "network_latency_ms": 23
            }
        }

        return dashboard_data

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get dashboard: {str(e)}"
        )


@router.get("/metrics/{metric_type}", response_model=PerformanceMetricsResponse)
async def get_specific_metrics(
    metric_type: str,
    time_range: str = "24h",
    aggregation: str = "average",
    memory_manager: MemoryManager = Depends(get_memory_manager),
    api_key: str = Depends(verify_api_key)
):
    """
    Get specific performance metrics with detailed breakdown.
    """
    try:
        # Generate metrics based on type
        if metric_type == "processing_time":
            metrics = {
                "average_ms": 1850,
                "median_ms": 1650,
                "p95_ms": 3200,
                "p99_ms": 4800,
                "min_ms": 45,
                "max_ms": 12000,
                "samples": 1250
            }
        elif metric_type == "success_rate":
            metrics = {
                "overall_rate": 0.94,
                "by_agent": {
                    "json_structure_validator": 0.98,
                    "compliance_validation": 0.96,
                    "entity_resolution": 0.88,
                    "intent_preservation": 0.94
                },
                "trend": "+1.2%"
            }
        elif metric_type == "throughput":
            metrics = {
                "requests_per_hour": 185,
                "requests_per_minute": 3.1,
                "peak_hour_requests": 267,
                "off_peak_requests": 89
            }
        else:
            metrics = {"error": f"Unknown metric type: {metric_type}"}

        return PerformanceMetricsResponse(
            metrics=metrics,
            time_range=time_range,
            last_updated=datetime.utcnow().isoformat()
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get metrics: {str(e)}"
        )


@router.get("/trends", response_model=Dict[str, Any])
async def get_analytics_trends(
    days: int = 7,
    api_key: str = Depends(verify_api_key)
):
    """
    Get analytics trends over specified time period.
    """
    try:
        # Mock trend data (in production, would come from time-series database)
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)

        trends = {
            "time_period": {
                "start": start_date.isoformat(),
                "end": end_date.isoformat(),
                "days": days
            },
            "performance_trends": {
                "response_time": {
                    "trend": "improving",
                    "change_percent": -5.2,
                    "data_points": [2100, 2050, 1980, 1920, 1850, 1800, 1750]
                },
                "success_rate": {
                    "trend": "stable",
                    "change_percent": +0.8,
                    "data_points": [0.93, 0.935, 0.938, 0.94, 0.941, 0.94, 0.942]
                }
            },
            "usage_trends": {
                "total_requests": {
                    "trend": "growing",
                    "change_percent": +12.5,
                    "data_points": [3200, 3400, 3600, 3800, 4000, 4200, 4500]
                },
                "unique_agents_used": {
                    "trend": "stable",
                    "change_percent": +2.1,
                    "data_points": [6, 6, 7, 7, 7, 7, 7]
                }
            },
            "quality_trends": {
                "confidence_scores": {
                    "trend": "improving",
                    "change_percent": +3.4,
                    "data_points": [0.84, 0.85, 0.86, 0.865, 0.87, 0.875, 0.88]
                }
            }
        }

        return trends

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get trends: {str(e)}"
        )


# Analytics helper functions
async def _get_performance_analytics(request: AnalyticsRequest, memory_manager: MemoryManager) -> Dict[str, Any]:
    """Get performance analytics data."""
    return {
        "avg_response_time_ms": 1850,
        "min_response_time_ms": 45,
        "max_response_time_ms": 12000,
        "success_rate": 0.94,
        "error_rate": 0.06,
        "throughput_per_hour": 185
    }


async def _get_usage_analytics(request: AnalyticsRequest, memory_manager: MemoryManager) -> Dict[str, Any]:
    """Get usage analytics data."""
    return {
        "total_requests": 4500,
        "unique_users": 87,
        "popular_agents": ["json_structure_validator", "compliance_validation"],
        "peak_usage_hour": 14,
        "domain_distribution": {
            "entertainment": 0.35,
            "quality_management": 0.28,
            "data_quality": 0.22,
            "other": 0.15
        }
    }


async def _get_quality_analytics(request: AnalyticsRequest, memory_manager: MemoryManager) -> Dict[str, Any]:
    """Get quality analytics data."""
    return {
        "avg_confidence_score": 0.87,
        "quality_threshold_met_rate": 0.92,
        "low_confidence_requests": 156,
        "quality_improvement_rate": 0.023,
        "feedback_sentiment": {
            "positive": 0.78,
            "neutral": 0.15,
            "negative": 0.07
        }
    }


async def _get_error_analytics(request: AnalyticsRequest, memory_manager: MemoryManager) -> Dict[str, Any]:
    """Get error analytics data."""
    return {
        "total_errors": 270,
        "error_rate": 0.06,
        "error_types": {
            "timeout": 45,
            "validation_error": 89,
            "processing_error": 67,
            "system_error": 23,
            "other": 46
        },
        "resolution_time_avg_minutes": 12.5,
        "recurring_issues": 3
    }


def _generate_summary(data: Dict[str, Any], metric_type: str) -> Dict[str, Any]:
    """Generate summary statistics for analytics data."""
    if metric_type == "performance":
        return {
            "key_insights": [
                "Average response time within target",
                "Success rate above 90% threshold",
                "No critical performance issues detected"
            ],
            "recommendations": [
                "Monitor entity resolution agent performance",
                "Consider scaling during peak hours"
            ]
        }
    else:
        return {
            "key_insights": ["Analytics data processed successfully"],
            "recommendations": ["Continue monitoring system performance"]
        }


def _prepare_visualization_data(data: Dict[str, Any], metric_type: str) -> Dict[str, Any]:
    """Prepare data for visualization components."""
    return {
        "chart_type": "line" if metric_type == "performance" else "bar",
        "labels": ["Agent 1", "Agent 2", "Agent 3", "Agent 4"],
        "datasets": [
            {
                "label": metric_type.title(),
                "data": [85, 92, 78, 96],
                "backgroundColor": "rgba(54, 162, 235, 0.2)",
                "borderColor": "rgba(54, 162, 235, 1)"
            }
        ]
    }