"""
Client Project Data Models for Backend API
==========================================

Handles client project data, workflow definitions, and demo data management.
Migrated from frontend hardcoded data to proper backend models.
"""

from dataclasses import dataclass, field
from typing import Dict, List, Optional, Union, Any
from datetime import datetime
from enum import Enum
import uuid

class ProjectComplexity(Enum):
    SIMPLE = "Simple"
    MEDIUM = "Medium"
    COMPLEX = "Complex"

class WorkflowStepType(Enum):
    AUTOMATED = "automated"
    AI_ASSISTED = "ai-assisted"
    MANUAL = "manual"
    REVIEW = "review"

class AgentType(Enum):
    AI = "ai"
    HUMAN = "human"
    HYBRID = "hybrid"

class AgentStatus(Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    PENDING = "pending"
    ERROR = "error"

@dataclass
class BusinessMetrics:
    """Business impact metrics for client projects"""
    time_reduction: str
    cost_savings: str
    accuracy_target: str
    throughput_increase: str
    automation_level: str

@dataclass
class AgentDefinition:
    """Definition of an agent in a workflow step"""
    name: str
    type: AgentType
    status: AgentStatus
    capabilities: List[str] = field(default_factory=list)
    configuration: Dict[str, Any] = field(default_factory=dict)

@dataclass
class WorkflowStep:
    """Individual step in a workflow process"""
    name: str
    type: WorkflowStepType
    duration: int  # minutes
    automation_level: int  # percentage
    inputs: List[str]
    outputs: List[str]
    agents: List[AgentDefinition]
    dependencies: List[str] = field(default_factory=list)
    quality_requirements: List[str] = field(default_factory=list)

@dataclass
class WorkflowDefinition:
    """Complete workflow configuration"""
    total_duration: int  # minutes
    expected_agents: int
    expected_steps: int
    estimated_time: str
    accuracy: str
    steps: List[WorkflowStep]

@dataclass
class ExtractedWorkflowStep:
    """Extracted workflow step from guideline analysis"""
    step_id: str
    step_name: str
    description: str
    estimated_duration: str
    automation_potential: str
    required_skills: List[str]
    quality_criteria: List[str]

@dataclass
class QualityRequirement:
    """Quality requirement extracted from guidelines"""
    requirement_id: str
    category: str
    description: str
    acceptance_criteria: str
    measurement_method: str
    target_value: str

@dataclass
class AgentRequirement:
    """Agent requirement specification"""
    agent_type: str
    capabilities: List[str]
    performance_requirements: Dict[str, str]
    integration_points: List[str]

@dataclass
class BusinessRequirement:
    """Business requirement specification"""
    requirement_type: str
    description: str
    priority: str
    success_metrics: List[str]

@dataclass
class ExtractedSections:
    """Extracted intelligence from guideline analysis"""
    workflow_steps: List[ExtractedWorkflowStep]
    quality_requirements: List[QualityRequirement]
    agent_requirements: List[AgentRequirement]
    business_requirements: List[BusinessRequirement]

@dataclass
class ProjectMetadata:
    """Project metadata and processing information"""
    source_page: int
    confidence: float
    text_length: int
    guideline_quote: str
    extraction_date: datetime
    last_updated: datetime

@dataclass
class ClientProject:
    """Complete client project definition"""
    id: str
    name: str
    description: str
    industry: str
    complexity: ProjectComplexity
    business_metrics: BusinessMetrics
    workflow: WorkflowDefinition
    extracted_sections: ExtractedSections
    metadata: ProjectMetadata

    # Optional fields with defaults
    is_real_project: bool = False
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)

@dataclass
class ClientProjectSummary:
    """Lightweight project summary for listings"""
    id: str
    name: str
    industry: str
    complexity: ProjectComplexity
    is_real_project: bool
    time_reduction: str
    cost_savings: str
    created_at: datetime

# Demo data configuration
@dataclass
class DemoDataConfig:
    """Configuration for demo data generation"""
    include_real_projects: bool = True
    max_projects: int = 50
    industries: List[str] = field(default_factory=lambda: [
        "Healthcare", "Finance", "E-commerce", "Manufacturing",
        "Technology", "Education", "Government", "Legal"
    ])
    complexity_distribution: Dict[str, float] = field(default_factory=lambda: {
        "Simple": 0.3,
        "Medium": 0.5,
        "Complex": 0.2
    })