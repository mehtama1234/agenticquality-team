"""
Generation Package
==================

Automatic agent generation system using LLMs and templates.
Enables rapid creation of contract-compliant MOE expert agents.

Components:
- LLM Agent Generator: Core generation engine
- Template Manager: Template system for different agent types
- Agent Generator Helpers: Utility functions for generation tasks
"""

from .llm_agent_generator import (
    LLMAgentGeneratorForAutomaticExpertCreation,
    AgentGenerationRequest,
    AgentType,
    GenerationComplexity,
    GeneratedAgent
)
from .template_manager import TemplateManagerForCodeGeneration, TemplateType
from .agent_generator_helpers import AgentGeneratorHelpers

__all__ = [
    'LLMAgentGeneratorForAutomaticExpertCreation',
    'AgentGenerationRequest',
    'AgentType',
    'GenerationComplexity',
    'GeneratedAgent',
    'TemplateManagerForCodeGeneration',
    'TemplateType',
    'AgentGeneratorHelpers'
]