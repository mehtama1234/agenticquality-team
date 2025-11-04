"""
Database Service Layer for Client Projects
==========================================

Provides CRUD operations and business logic for client project data.
Handles conversion between database models and API models.
"""

from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session, joinedload
from datetime import datetime
import uuid

from .models import (
    ClientProject as DBClientProject,
    BusinessMetrics as DBBusinessMetrics,
    WorkflowDefinition as DBWorkflowDefinition,
    ExtractedSections as DBExtractedSections,
    ProjectMetadata as DBProjectMetadata,
    ProjectComplexityEnum
)
from ..data.models.client_project_models import (
    ClientProject,
    ClientProjectSummary,
    BusinessMetrics,
    WorkflowDefinition,
    ExtractedSections,
    ProjectMetadata,
    ProjectComplexity
)

class ClientProjectService:
    """Service class for client project operations"""

    def __init__(self, db: Session):
        self.db = db

    def create_project(self, project_data: Dict[str, Any]) -> ClientProject:
        """Create a new client project"""
        # Generate unique project ID
        project_id = str(uuid.uuid4())
        now = datetime.utcnow()

        # Create main project record
        db_project = DBClientProject(
            id=project_id,
            name=project_data["name"],
            description=project_data["description"],
            industry=project_data["industry"],
            complexity=ProjectComplexityEnum(project_data.get("complexity", "Medium")),
            is_real_project=project_data.get("is_real_project", False),
            created_at=now,
            updated_at=now
        )

        # Create business metrics
        metrics_data = project_data.get("business_metrics", {})
        db_business_metrics = DBBusinessMetrics(
            project_id=project_id,
            time_reduction=metrics_data.get("time_reduction", "0%"),
            cost_savings=metrics_data.get("cost_savings", "$0"),
            accuracy_target=metrics_data.get("accuracy_target", "90%"),
            throughput_increase=metrics_data.get("throughput_increase", "0%"),
            automation_level=metrics_data.get("automation_level", "50%")
        )

        # Create workflow definition
        workflow_data = project_data.get("workflow", {})
        db_workflow = DBWorkflowDefinition(
            project_id=project_id,
            total_duration=workflow_data.get("total_duration", 120),
            expected_agents=workflow_data.get("expected_agents", 5),
            expected_steps=workflow_data.get("expected_steps", 3),
            estimated_time=workflow_data.get("estimated_time", "2 hours"),
            accuracy=workflow_data.get("accuracy", "90%")
        )

        # Create extracted sections
        db_extracted_sections = DBExtractedSections(
            project_id=project_id
        )

        # Create project metadata
        metadata_data = project_data.get("metadata", {})
        db_metadata = DBProjectMetadata(
            project_id=project_id,
            source_page=metadata_data.get("source_page", 1),
            confidence=metadata_data.get("confidence", 0.85),
            text_length=metadata_data.get("text_length", 0),
            guideline_quote=metadata_data.get("guideline_quote", ""),
            extraction_date=now,
            last_updated=now
        )

        # Add all to session
        self.db.add(db_project)
        self.db.add(db_business_metrics)
        self.db.add(db_workflow)
        self.db.add(db_extracted_sections)
        self.db.add(db_metadata)

        # Commit transaction
        self.db.commit()
        self.db.refresh(db_project)

        return self._convert_db_to_api_model(db_project)

    def get_project(self, project_id: str) -> Optional[ClientProject]:
        """Get a project by ID with all related data"""
        db_project = self.db.query(DBClientProject).options(
            joinedload(DBClientProject.business_metrics),
            joinedload(DBClientProject.workflow),
            joinedload(DBClientProject.extracted_sections),
            joinedload(DBClientProject.project_metadata)
        ).filter(DBClientProject.id == project_id).first()

        if not db_project:
            return None

        # Update last accessed timestamp
        db_project.project_metadata.last_updated = datetime.utcnow()
        self.db.commit()

        return self._convert_db_to_api_model(db_project)

    def list_projects(
        self,
        industry: Optional[str] = None,
        complexity: Optional[ProjectComplexity] = None,
        real_projects_only: bool = False,
        limit: int = 20,
        offset: int = 0
    ) -> List[ClientProjectSummary]:
        """List projects with filtering and pagination"""
        query = self.db.query(DBClientProject).options(
            joinedload(DBClientProject.business_metrics)
        )

        # Apply filters
        if industry:
            query = query.filter(DBClientProject.industry.ilike(f"%{industry}%"))
        if complexity:
            query = query.filter(DBClientProject.complexity == ProjectComplexityEnum(complexity.value))
        if real_projects_only:
            query = query.filter(DBClientProject.is_real_project == True)

        # Order by creation date (newest first)
        query = query.order_by(DBClientProject.created_at.desc())

        # Apply pagination
        db_projects = query.offset(offset).limit(limit).all()

        # Convert to summaries
        summaries = []
        for db_project in db_projects:
            summary = ClientProjectSummary(
                id=db_project.id,
                name=db_project.name,
                industry=db_project.industry,
                complexity=ProjectComplexity(db_project.complexity.value),
                is_real_project=db_project.is_real_project,
                time_reduction=db_project.business_metrics.time_reduction if db_project.business_metrics else "0%",
                cost_savings=db_project.business_metrics.cost_savings if db_project.business_metrics else "$0",
                created_at=db_project.created_at
            )
            summaries.append(summary)

        return summaries

    def update_project(self, project_id: str, project_data: Dict[str, Any]) -> Optional[ClientProject]:
        """Update an existing project"""
        db_project = self.db.query(DBClientProject).filter(
            DBClientProject.id == project_id
        ).first()

        if not db_project:
            return None

        # Update main project fields
        if "name" in project_data:
            db_project.name = project_data["name"]
        if "description" in project_data:
            db_project.description = project_data["description"]
        if "industry" in project_data:
            db_project.industry = project_data["industry"]
        if "complexity" in project_data:
            db_project.complexity = ProjectComplexityEnum(project_data["complexity"])

        # Update business metrics if provided
        if "business_metrics" in project_data and db_project.business_metrics:
            metrics_data = project_data["business_metrics"]
            for field, value in metrics_data.items():
                if hasattr(db_project.business_metrics, field):
                    setattr(db_project.business_metrics, field, value)

        # Update timestamps
        db_project.updated_at = datetime.utcnow()
        if db_project.project_metadata:
            db_project.project_metadata.last_updated = datetime.utcnow()

        self.db.commit()
        self.db.refresh(db_project)

        return self._convert_db_to_api_model(db_project)

    def delete_project(self, project_id: str) -> bool:
        """Delete a project and all related data"""
        db_project = self.db.query(DBClientProject).filter(
            DBClientProject.id == project_id
        ).first()

        if not db_project:
            return False

        self.db.delete(db_project)
        self.db.commit()
        return True

    def get_project_stats(self) -> Dict[str, Any]:
        """Get summary statistics about all projects"""
        total_projects = self.db.query(DBClientProject).count()
        real_projects = self.db.query(DBClientProject).filter(
            DBClientProject.is_real_project == True
        ).count()
        demo_projects = total_projects - real_projects

        # Group by industry
        industries = {}
        complexities = {"Simple": 0, "Medium": 0, "Complex": 0}

        projects = self.db.query(DBClientProject).all()
        for project in projects:
            # Count by industry
            industry = project.industry
            industries[industry] = industries.get(industry, 0) + 1

            # Count by complexity
            complexity = project.complexity.value
            complexities[complexity] = complexities.get(complexity, 0) + 1

        return {
            "total_projects": total_projects,
            "real_projects": real_projects,
            "demo_projects": demo_projects,
            "by_industry": industries,
            "by_complexity": complexities,
            "last_updated": datetime.utcnow().isoformat()
        }

    def _convert_db_to_api_model(self, db_project: DBClientProject) -> ClientProject:
        """Convert database model to API model"""
        # Convert business metrics
        business_metrics = BusinessMetrics(
            time_reduction=db_project.business_metrics.time_reduction,
            cost_savings=db_project.business_metrics.cost_savings,
            accuracy_target=db_project.business_metrics.accuracy_target,
            throughput_increase=db_project.business_metrics.throughput_increase,
            automation_level=db_project.business_metrics.automation_level
        ) if db_project.business_metrics else BusinessMetrics(
            time_reduction="0%",
            cost_savings="$0",
            accuracy_target="90%",
            throughput_increase="0%",
            automation_level="50%"
        )

        # Convert workflow definition
        workflow = WorkflowDefinition(
            total_duration=db_project.workflow.total_duration,
            expected_agents=db_project.workflow.expected_agents,
            expected_steps=db_project.workflow.expected_steps,
            estimated_time=db_project.workflow.estimated_time,
            accuracy=db_project.workflow.accuracy,
            steps=[]  # TODO: Load workflow steps
        ) if db_project.workflow else WorkflowDefinition(
            total_duration=120,
            expected_agents=5,
            expected_steps=3,
            estimated_time="2 hours",
            accuracy="90%",
            steps=[]
        )

        # Convert extracted sections
        extracted_sections = ExtractedSections(
            workflow_steps=[],
            quality_requirements=[],
            agent_requirements=[],
            business_requirements=[]
        )

        # Convert metadata
        metadata = ProjectMetadata(
            source_page=db_project.project_metadata.source_page,
            confidence=db_project.project_metadata.confidence,
            text_length=db_project.project_metadata.text_length,
            guideline_quote=db_project.project_metadata.guideline_quote,
            extraction_date=db_project.project_metadata.extraction_date,
            last_updated=db_project.project_metadata.last_updated
        ) if db_project.project_metadata else ProjectMetadata(
            source_page=1,
            confidence=0.85,
            text_length=0,
            guideline_quote="",
            extraction_date=datetime.utcnow(),
            last_updated=datetime.utcnow()
        )

        return ClientProject(
            id=db_project.id,
            name=db_project.name,
            description=db_project.description,
            industry=db_project.industry,
            complexity=ProjectComplexity(db_project.complexity.value),
            is_real_project=db_project.is_real_project,
            business_metrics=business_metrics,
            workflow=workflow,
            extracted_sections=extracted_sections,
            metadata=metadata,
            created_at=db_project.created_at,
            updated_at=db_project.updated_at
        )