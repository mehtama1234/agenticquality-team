"""
Client Projects API Router
==========================

RESTful API endpoints for managing client projects and demo data.
Replaces frontend hardcoded data with proper backend API calls.
"""

from fastapi import APIRouter, HTTPException, Depends, Query, BackgroundTasks
from fastapi.responses import JSONResponse
from typing import List, Optional, Dict, Any
from datetime import datetime
from sqlalchemy.orm import Session

from ...data.models.client_project_models import (
    ClientProject,
    ClientProjectSummary,
    ProjectComplexity,
    DemoDataConfig,
    BusinessMetrics,
    WorkflowDefinition,
    ExtractedSections,
    ProjectMetadata
)
from ...database.config import get_database_session
from ...database.services import ClientProjectService

router = APIRouter(prefix="/api/client-projects", tags=["client-projects"])

@router.get("/", response_model=List[ClientProjectSummary])
async def list_client_projects(
    industry: Optional[str] = Query(None, description="Filter by industry"),
    complexity: Optional[ProjectComplexity] = Query(None, description="Filter by complexity"),
    real_projects_only: bool = Query(False, description="Show only real projects"),
    limit: int = Query(20, description="Maximum number of projects to return"),
    offset: int = Query(0, description="Number of projects to skip"),
    db: Session = Depends(get_database_session)
):
    """
    List client projects with optional filtering.
    Returns lightweight project summaries for efficient listing.
    """
    try:
        service = ClientProjectService(db)
        projects = service.list_projects(
            industry=industry,
            complexity=complexity,
            real_projects_only=real_projects_only,
            limit=limit,
            offset=offset
        )
        return projects

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list projects: {str(e)}")

@router.get("/{project_id}", response_model=ClientProject)
async def get_client_project(project_id: str, db: Session = Depends(get_database_session)):
    """
    Get complete client project details by ID.
    Returns full project data including workflow definitions and extracted intelligence.
    """
    try:
        service = ClientProjectService(db)
        project = service.get_project(project_id)

        if not project:
            raise HTTPException(status_code=404, detail=f"Project {project_id} not found")

        return project

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get project: {str(e)}")

@router.post("/", response_model=ClientProject)
async def create_client_project(project_data: Dict[str, Any], db: Session = Depends(get_database_session)):
    """
    Create a new client project.
    Accepts project data and creates a new project with generated ID.
    """
    try:
        service = ClientProjectService(db)
        project = service.create_project(project_data)
        return project

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create project: {str(e)}")

@router.put("/{project_id}", response_model=ClientProject)
async def update_client_project(project_id: str, project_data: Dict[str, Any], db: Session = Depends(get_database_session)):
    """
    Update an existing client project.
    """
    try:
        service = ClientProjectService(db)
        project = service.update_project(project_id, project_data)

        if not project:
            raise HTTPException(status_code=404, detail=f"Project {project_id} not found")

        return project

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update project: {str(e)}")

@router.delete("/{project_id}")
async def delete_client_project(project_id: str, db: Session = Depends(get_database_session)):
    """
    Delete a client project.
    """
    try:
        service = ClientProjectService(db)
        success = service.delete_project(project_id)

        if not success:
            raise HTTPException(status_code=404, detail=f"Project {project_id} not found")

        return {"message": f"Project {project_id} deleted successfully"}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete project: {str(e)}")

@router.get("/{project_id}/workflow", response_model=WorkflowDefinition)
async def get_project_workflow(project_id: str, db: Session = Depends(get_database_session)):
    """
    Get workflow definition for a specific project.
    """
    try:
        service = ClientProjectService(db)
        project = service.get_project(project_id)

        if not project:
            raise HTTPException(status_code=404, detail=f"Project {project_id} not found")

        return project.workflow

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get workflow: {str(e)}")

@router.get("/{project_id}/metrics", response_model=BusinessMetrics)
async def get_project_metrics(project_id: str, db: Session = Depends(get_database_session)):
    """
    Get business metrics for a specific project.
    """
    try:
        service = ClientProjectService(db)
        project = service.get_project(project_id)

        if not project:
            raise HTTPException(status_code=404, detail=f"Project {project_id} not found")

        return project.business_metrics

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get metrics: {str(e)}")

@router.post("/demo-data/populate")
async def populate_demo_data(background_tasks: BackgroundTasks, db: Session = Depends(get_database_session)):
    """
    Populate the system with demo data.
    This endpoint migrates the hardcoded frontend data to the backend.
    """
    try:
        service = ClientProjectService(db)

        # Get demo projects data from organized demo-data folder
        import sys
        import os
        backend_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
        sys.path.append(backend_root)
        from demo_data.client_projects import get_demo_client_projects

        demo_projects_data = get_demo_client_projects()

        # Create projects in database
        created_projects = []
        for project_data in demo_projects_data:
            project = service.create_project(project_data)
            created_projects.append(project)

        return {
            "message": f"Successfully populated {len(created_projects)} demo projects",
            "project_count": len(created_projects)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to populate demo data: {str(e)}")

@router.get("/stats/summary")
async def get_project_stats(db: Session = Depends(get_database_session)):
    """
    Get summary statistics about all projects.
    """
    try:
        service = ClientProjectService(db)
        stats = service.get_project_stats()
        return stats

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get stats: {str(e)}")

def _get_demo_projects_data() -> List[Dict[str, Any]]:
    """
    Generate demo projects data (migrated from frontend data).
    Returns raw data dictionaries for the service layer to process.
    """
    projects_data = []

    # Sample project 1: E-commerce categorization
    project1_data = {
        "name": "Marketplace Product Categorization",
        "description": "AI-driven product categorization system achieving 96.8% accuracy across 12,000+ categories",
        "industry": "E-commerce",
        "complexity": "Complex",
        "is_real_project": True,
        "business_metrics": {
            "time_reduction": "78% (12 hours → 2.6 hours)",
            "cost_savings": "$45M annually",
            "accuracy_target": "96.8% (up from 74%)",
            "throughput_increase": "340% (3.2K → 14K products/day)",
            "automation_level": "78% overall"
        },
        "workflow": {
            "total_duration": 156,
            "expected_agents": 14,
            "expected_steps": 6,
            "estimated_time": "2.6 hours per batch",
            "accuracy": "96.8%"
        },
        "metadata": {
            "source_page": 1,
            "confidence": 0.95,
            "text_length": 2500,
            "guideline_quote": "Achieve 95%+ accuracy in product categorization..."
        }
    }
    projects_data.append(project1_data)

    # Sample project 2: Healthcare Claims Processing
    project2_data = {
        "name": "Healthcare Claims Processing",
        "description": "Automated medical claims validation and processing system for insurance providers",
        "industry": "Healthcare",
        "complexity": "Complex",
        "is_real_project": True,
        "business_metrics": {
            "time_reduction": "65% (8 hours → 2.8 hours)",
            "cost_savings": "$12M annually",
            "accuracy_target": "94.2% (up from 82%)",
            "throughput_increase": "280% (500 → 1.9K claims/day)",
            "automation_level": "72% overall"
        },
        "workflow": {
            "total_duration": 168,
            "expected_agents": 12,
            "expected_steps": 5,
            "estimated_time": "2.8 hours per batch",
            "accuracy": "94.2%"
        },
        "metadata": {
            "source_page": 1,
            "confidence": 0.92,
            "text_length": 3200,
            "guideline_quote": "Ensure HIPAA compliance while maintaining processing speed..."
        }
    }
    projects_data.append(project2_data)

    # Sample project 3: Financial Document Analysis
    project3_data = {
        "name": "Financial Document Analysis",
        "description": "AI-powered financial document extraction and risk assessment system",
        "industry": "Finance",
        "complexity": "Medium",
        "is_real_project": True,
        "business_metrics": {
            "time_reduction": "58% (6 hours → 2.5 hours)",
            "cost_savings": "$8.5M annually",
            "accuracy_target": "91.8% (up from 78%)",
            "throughput_increase": "240% (200 → 680 docs/day)",
            "automation_level": "68% overall"
        },
        "workflow": {
            "total_duration": 150,
            "expected_agents": 8,
            "expected_steps": 4,
            "estimated_time": "2.5 hours per batch",
            "accuracy": "91.8%"
        },
        "metadata": {
            "source_page": 1,
            "confidence": 0.89,
            "text_length": 2800,
            "guideline_quote": "Maintain regulatory compliance while maximizing automation..."
        }
    }
    projects_data.append(project3_data)

    return projects_data