"""
Workflow System Package
=======================

User-configurable workflow building blocks and execution engine.
Integrates with Domain-Aware Router for intelligent agent coordination.

Components:
- Workflow Definition Language (YAML/JSON schemas)
- Building Blocks (Agent, Flow Control, Data, Quality blocks)
- Workflow Execution Engine
- Template Library for common patterns
"""

from .workflow_definition import (
    WorkflowDefinition,
    WorkflowStep,
    WorkflowBlock,
    BlockType,
    FlowControl
)
from .workflow_engine import WorkflowExecutionEngine
from .building_blocks import *
from .templates import WorkflowTemplateLibrary

__all__ = [
    'WorkflowDefinition',
    'WorkflowStep',
    'WorkflowBlock',
    'BlockType',
    'FlowControl',
    'WorkflowExecutionEngine',
    'WorkflowTemplateLibrary'
]