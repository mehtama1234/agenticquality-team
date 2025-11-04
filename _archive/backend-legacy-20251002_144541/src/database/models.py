"""
Database Models for Client Projects
==================================

SQLAlchemy models for persisting client project data, workflows, and business metrics.
Implements the complete data schema for the agentic quality platform.
"""

from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, JSON, ForeignKey, Enum as SQLEnum
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
import uuid

Base = declarative_base()

class ProjectComplexityEnum(enum.Enum):
    SIMPLE = "Simple"
    MEDIUM = "Medium"
    COMPLEX = "Complex"

class WorkflowStepTypeEnum(enum.Enum):
    AUTOMATED = "automated"
    AI_ASSISTED = "ai-assisted"
    MANUAL = "manual"
    REVIEW = "review"

class AgentTypeEnum(enum.Enum):
    AI = "ai"
    HUMAN = "human"
    HYBRID = "hybrid"

class AgentStatusEnum(enum.Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    PENDING = "pending"
    ERROR = "error"

class ClientProject(Base):
    """Main client project table"""
    __tablename__ = "client_projects"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    industry = Column(String(100), nullable=False)
    complexity = Column(SQLEnum(ProjectComplexityEnum), nullable=False)
    is_real_project = Column(Boolean, default=False)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    business_metrics = relationship("BusinessMetrics", back_populates="project", uselist=False, cascade="all, delete-orphan")
    workflow = relationship("WorkflowDefinition", back_populates="project", uselist=False, cascade="all, delete-orphan")
    extracted_sections = relationship("ExtractedSections", back_populates="project", uselist=False, cascade="all, delete-orphan")
    project_metadata = relationship("ProjectMetadata", back_populates="project", uselist=False, cascade="all, delete-orphan")

class BusinessMetrics(Base):
    """Business impact metrics for projects"""
    __tablename__ = "business_metrics"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("client_projects.id"), nullable=False)

    time_reduction = Column(String(100), nullable=False)
    cost_savings = Column(String(100), nullable=False)
    accuracy_target = Column(String(100), nullable=False)
    throughput_increase = Column(String(100), nullable=False)
    automation_level = Column(String(100), nullable=False)

    # Relationship
    project = relationship("ClientProject", back_populates="business_metrics")

class WorkflowDefinition(Base):
    """Workflow configuration for projects"""
    __tablename__ = "workflow_definitions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("client_projects.id"), nullable=False)

    total_duration = Column(Integer, nullable=False)  # minutes
    expected_agents = Column(Integer, nullable=False)
    expected_steps = Column(Integer, nullable=False)
    estimated_time = Column(String(100), nullable=False)
    accuracy = Column(String(100), nullable=False)

    # Relationships
    project = relationship("ClientProject", back_populates="workflow")
    steps = relationship("WorkflowStep", back_populates="workflow", cascade="all, delete-orphan")

class WorkflowStep(Base):
    """Individual workflow steps"""
    __tablename__ = "workflow_steps"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    workflow_id = Column(String(36), ForeignKey("workflow_definitions.id"), nullable=False)

    name = Column(String(255), nullable=False)
    step_type = Column(SQLEnum(WorkflowStepTypeEnum), nullable=False)
    duration = Column(Integer, nullable=False)  # minutes
    automation_level = Column(Integer, nullable=False)  # percentage
    inputs = Column(JSON, nullable=False)  # List[str]
    outputs = Column(JSON, nullable=False)  # List[str]
    dependencies = Column(JSON, default=list)  # List[str]
    quality_requirements = Column(JSON, default=list)  # List[str]

    # Relationships
    workflow = relationship("WorkflowDefinition", back_populates="steps")
    agents = relationship("AgentDefinition", back_populates="workflow_step", cascade="all, delete-orphan")

class AgentDefinition(Base):
    """Agent definitions for workflow steps"""
    __tablename__ = "agent_definitions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    workflow_step_id = Column(String(36), ForeignKey("workflow_steps.id"), nullable=False)

    name = Column(String(255), nullable=False)
    agent_type = Column(SQLEnum(AgentTypeEnum), nullable=False)
    status = Column(SQLEnum(AgentStatusEnum), nullable=False)
    capabilities = Column(JSON, default=list)  # List[str]
    configuration = Column(JSON, default=dict)  # Dict[str, Any]

    # Relationship
    workflow_step = relationship("WorkflowStep", back_populates="agents")

class ExtractedSections(Base):
    """Container for extracted intelligence from guidelines"""
    __tablename__ = "extracted_sections"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("client_projects.id"), nullable=False)

    # Relationships
    project = relationship("ClientProject", back_populates="extracted_sections")
    workflow_steps = relationship("ExtractedWorkflowStep", back_populates="extracted_sections", cascade="all, delete-orphan")
    quality_requirements = relationship("QualityRequirement", back_populates="extracted_sections", cascade="all, delete-orphan")
    agent_requirements = relationship("AgentRequirement", back_populates="extracted_sections", cascade="all, delete-orphan")
    business_requirements = relationship("BusinessRequirement", back_populates="extracted_sections", cascade="all, delete-orphan")

class ExtractedWorkflowStep(Base):
    """Extracted workflow steps from guideline analysis"""
    __tablename__ = "extracted_workflow_steps"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    extracted_sections_id = Column(String(36), ForeignKey("extracted_sections.id"), nullable=False)

    step_id = Column(String(100), nullable=False)
    step_name = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    estimated_duration = Column(String(100), nullable=False)
    automation_potential = Column(String(100), nullable=False)
    required_skills = Column(JSON, default=list)  # List[str]
    quality_criteria = Column(JSON, default=list)  # List[str]

    # Relationship
    extracted_sections = relationship("ExtractedSections", back_populates="workflow_steps")

class QualityRequirement(Base):
    """Quality requirements extracted from guidelines"""
    __tablename__ = "quality_requirements"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    extracted_sections_id = Column(String(36), ForeignKey("extracted_sections.id"), nullable=False)

    requirement_id = Column(String(100), nullable=False)
    category = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    acceptance_criteria = Column(Text, nullable=False)
    measurement_method = Column(String(255), nullable=False)
    target_value = Column(String(100), nullable=False)

    # Relationship
    extracted_sections = relationship("ExtractedSections", back_populates="quality_requirements")

class AgentRequirement(Base):
    """Agent requirement specifications"""
    __tablename__ = "agent_requirements"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    extracted_sections_id = Column(String(36), ForeignKey("extracted_sections.id"), nullable=False)

    agent_type = Column(String(100), nullable=False)
    capabilities = Column(JSON, default=list)  # List[str]
    performance_requirements = Column(JSON, default=dict)  # Dict[str, str]
    integration_points = Column(JSON, default=list)  # List[str]

    # Relationship
    extracted_sections = relationship("ExtractedSections", back_populates="agent_requirements")

class BusinessRequirement(Base):
    """Business requirement specifications"""
    __tablename__ = "business_requirements"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    extracted_sections_id = Column(String(36), ForeignKey("extracted_sections.id"), nullable=False)

    requirement_type = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    priority = Column(String(50), nullable=False)
    success_metrics = Column(JSON, default=list)  # List[str]

    # Relationship
    extracted_sections = relationship("ExtractedSections", back_populates="business_requirements")

class ProjectMetadata(Base):
    """Project metadata and processing information"""
    __tablename__ = "project_metadata"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("client_projects.id"), nullable=False)

    source_page = Column(Integer, nullable=False)
    confidence = Column(Float, nullable=False)
    text_length = Column(Integer, nullable=False)
    guideline_quote = Column(Text, nullable=False)
    extraction_date = Column(DateTime, default=datetime.utcnow)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship
    project = relationship("ClientProject", back_populates="project_metadata")