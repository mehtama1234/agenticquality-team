"""
Generation Router
=================

API endpoints for agent generation operations.
Handles LLM-powered creation of new contract-compliant agents.
"""

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, status
from typing import Dict, Any, List
import time
from datetime import datetime

from ..models import (
    AgentGenerationRequestAPI,
    AgentGenerationResponseAPI,
    AgentTypeAPI,
    ComplexityLevelAPI
)
from ..dependencies import (
    get_agent_generator,
    verify_api_key,
    validate_request_size
)
from ...generation.llm_agent_generator import (
    LLMAgentGeneratorForAutomaticExpertCreation,
    AgentGenerationRequest,
    AgentType,
    GenerationComplexity
)

router = APIRouter()


@router.post("/", response_model=AgentGenerationResponseAPI)
async def generate_agent(
    request: AgentGenerationRequestAPI,
    background_tasks: BackgroundTasks,
    generator: LLMAgentGeneratorForAutomaticExpertCreation = Depends(get_agent_generator),
    api_key: str = Depends(verify_api_key),
    _: bool = Depends(validate_request_size)
):
    """
    Generate a new contract-compliant agent using LLM assistance.

    Creates a complete agent implementation including code, tests,
    and documentation based on the provided specifications.
    """
    start_time = time.time()

    try:
        # Convert API request to internal request format
        internal_request = AgentGenerationRequest(
            name=request.name,
            description=request.description,
            agent_type=AgentType(request.agent_type.value),
            domain=request.domain,
            requirements=request.requirements,
            input_schema=request.input_schema,
            output_schema=request.output_schema,
            complexity=GenerationComplexity(request.complexity.value),
            team_owner=request.team_owner,
            dependencies=request.dependencies or [],
            examples=request.examples or []
        )

        # Generate the agent
        generated_agent = await generator.generateAgentFromRequirements(internal_request)

        generation_time_ms = (time.time() - start_time) * 1000

        # Write agent files in background
        background_tasks.add_task(
            _write_generated_agent,
            generator,
            generated_agent
        )

        return AgentGenerationResponseAPI(
            success=True,
            agent_id=generated_agent.metadata.get("agent_id"),
            file_path=generated_agent.file_path,
            test_path=generated_agent.test_path,
            confidence_score=generated_agent.confidence_score,
            suggestions=generated_agent.suggested_improvements,
            generation_time_ms=generation_time_ms,
            metadata=generated_agent.metadata
        )

    except Exception as e:
        generation_time_ms = (time.time() - start_time) * 1000

        return AgentGenerationResponseAPI(
            success=False,
            error=str(e),
            generation_time_ms=generation_time_ms,
            metadata={
                "error_type": type(e).__name__,
                "timestamp": datetime.utcnow().isoformat()
            }
        )


@router.get("/templates", response_model=Dict[str, Any])
async def get_available_templates(
    generator: LLMAgentGeneratorForAutomaticExpertCreation = Depends(get_agent_generator),
    api_key: str = Depends(verify_api_key)
):
    """
    Get available agent templates and their capabilities.
    """
    try:
        template_info = {
            "agent_types": [t.value for t in AgentTypeAPI],
            "complexity_levels": [c.value for c in ComplexityLevelAPI],
            "supported_domains": [
                "entertainment", "medical", "legal", "financial",
                "general", "testing", "quality_management",
                "data_quality", "security"
            ],
            "template_features": {
                "contract_compliance": True,
                "memory_integration": True,
                "meta_reasoning": True,
                "test_generation": True,
                "documentation": True,
                "domain_customization": True
            }
        }

        return template_info

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get templates: {str(e)}"
        )


@router.post("/quick", response_model=AgentGenerationResponseAPI)
async def quick_generate(
    domain: str,
    requirements: List[str],
    agent_type: AgentTypeAPI = AgentTypeAPI.EXPERT,
    complexity: ComplexityLevelAPI = ComplexityLevelAPI.MODERATE,
    generator: LLMAgentGeneratorForAutomaticExpertCreation = Depends(get_agent_generator),
    api_key: str = Depends(verify_api_key)
):
    """
    Quick agent generation with minimal parameters.
    """
    start_time = time.time()

    try:
        generated_agent = await generator.generateAgentFromDomainRequirements(
            domain=domain,
            requirements=requirements
        )

        generation_time_ms = (time.time() - start_time) * 1000

        return AgentGenerationResponseAPI(
            success=True,
            agent_id=generated_agent.metadata.get("agent_id"),
            file_path=generated_agent.file_path,
            test_path=generated_agent.test_path,
            confidence_score=generated_agent.confidence_score,
            suggestions=generated_agent.suggested_improvements,
            generation_time_ms=generation_time_ms,
            metadata=generated_agent.metadata
        )

    except Exception as e:
        generation_time_ms = (time.time() - start_time) * 1000

        return AgentGenerationResponseAPI(
            success=False,
            error=str(e),
            generation_time_ms=generation_time_ms
        )


async def _write_generated_agent(
    generator: LLMAgentGeneratorForAutomaticExpertCreation,
    generated_agent
):
    """Background task to write generated agent files."""
    try:
        success = await generator.writeGeneratedAgentToFile(generated_agent)
        if success:
            print(f"✅ Generated agent written to {generated_agent.file_path}")
        else:
            print(f"❌ Failed to write generated agent")
    except Exception as e:
        print(f"❌ Error writing generated agent: {str(e)}")