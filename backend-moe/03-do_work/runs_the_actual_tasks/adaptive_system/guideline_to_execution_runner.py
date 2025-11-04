#!/usr/bin/env python3
"""
Guideline-to-Execution Orchestrator
===================================
Orchestrates the complete pipeline from processed GuidelineAnalyzer output
to live execution including:

1. Configuration Application
2. Workflow Creation/Update
3. Agent Generation/Assignment
4. Expert Registration
5. Quality Setup
6. Live System Deployment

This orchestrator coordinates all Backend-MoE components to transform
guideline analysis into operational execution.
"""

import asyncio
import json
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass, asdict
from pathlib import Path
import logging
from enum import Enum

# Import Backend-MoE core components
from ..system_orchestrator import BackendMOEOrchestrator
from ..workflows.workflow_engine import WorkflowExecutionEngine
from ..workflows.workflow_definition import WorkflowDefinition, WorkflowBlock, WorkflowStep
from ..generation.llm_agent_generator import LLMAgentGenerator, AgentGenerationRequest, AgentType
from ..expert import ExpertManager
from ..task import TaskManager

# Import adaptive system components
from .guideline_analyzer_processor import GuidelineAnalyzerProcessor, BackendMoeConfiguration, ConfigurationType
from .multi_component_adapter import MultiComponentAdapter
from .staging_safety_system import StagingSafetySystem, RolloutConfig, RolloutStrategy

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class OrchestrationPhase(Enum):
    """Phases of guideline-to-execution orchestration"""
    CONFIGURATION_PROCESSING = "configuration_processing"
    WORKFLOW_CREATION = "workflow_creation"
    AGENT_GENERATION = "agent_generation"
    EXPERT_REGISTRATION = "expert_registration"
    QUALITY_SETUP = "quality_setup"
    DEPLOYMENT = "deployment"
    VALIDATION = "validation"
    LIVE_EXECUTION = "live_execution"

@dataclass
class OrchestrationTask:
    """Individual orchestration task"""
    task_id: str
    phase: OrchestrationPhase
    description: str
    dependencies: List[str]
    estimated_duration_minutes: int
    status: str = "pending"  # pending, running, completed, failed
    result: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

@dataclass
class ExecutionPipeline:
    """Complete execution pipeline created from guidelines"""
    pipeline_id: str
    client: str
    domain: str
    workflow_definition: WorkflowDefinition
    generated_agents: List[Dict[str, Any]]
    expert_assignments: Dict[str, Any]
    quality_configuration: Dict[str, Any]
    deployment_config: Dict[str, Any]
    created_at: datetime
    status: str = "pending"

class GuidelineToExecutionOrchestrator:
    """
    Master orchestrator that coordinates the complete transformation from
    GuidelineAnalyzer output to live execution in Backend-MoE
    """

    def __init__(self):
        # Core Backend-MoE components
        self.backend_moe_orchestrator = BackendMOEOrchestrator()
        self.workflow_engine: Optional[WorkflowExecutionEngine] = None
        self.agent_generator = LLMAgentGenerator()
        self.expert_manager = ExpertManager()
        self.task_manager = TaskManager()

        # Adaptive system components
        self.component_adapter = MultiComponentAdapter()
        self.safety_system = StagingSafetySystem()

        # Orchestration state
        self.active_orchestrations: Dict[str, List[OrchestrationTask]] = {}
        self.execution_pipelines: Dict[str, ExecutionPipeline] = {}
        self.orchestration_history = []

        logger.info("Guideline-to-Execution Orchestrator initialized")

    async def orchestrate_guideline_to_execution(self,
                                                backend_moe_configurations: List[BackendMoeConfiguration],
                                                client: str,
                                                domain: str,
                                                project_context: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Orchestrate complete transformation from guideline configurations to live execution
        """
        orchestration_id = f"orchestration_{client}_{domain}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        logger.info(f"🚀 Starting guideline-to-execution orchestration: {orchestration_id}")

        project_context = project_context or {}

        orchestration_result = {
            'orchestration_id': orchestration_id,
            'client': client,
            'domain': domain,
            'start_time': datetime.now(),
            'phases_completed': [],
            'pipeline_created': None,
            'success': False,
            'error': None
        }

        try:
            # Create orchestration plan
            orchestration_tasks = await self._create_orchestration_plan(
                backend_moe_configurations, client, domain, project_context
            )

            self.active_orchestrations[orchestration_id] = orchestration_tasks

            # Execute orchestration phases
            pipeline = await self._execute_orchestration_phases(
                orchestration_id, orchestration_tasks, backend_moe_configurations,
                client, domain, project_context
            )

            if pipeline:
                # Store the execution pipeline
                self.execution_pipelines[pipeline.pipeline_id] = pipeline
                orchestration_result['pipeline_created'] = pipeline.pipeline_id
                orchestration_result['success'] = True

                # Start live execution
                await self._initiate_live_execution(pipeline)

                logger.info(f"✅ Orchestration {orchestration_id} completed successfully")

            else:
                orchestration_result['error'] = "Failed to create execution pipeline"

        except Exception as e:
            logger.error(f"❌ Orchestration {orchestration_id} failed: {str(e)}")
            orchestration_result['error'] = str(e)

        orchestration_result['end_time'] = datetime.now()
        orchestration_result['duration_minutes'] = (
            orchestration_result['end_time'] - orchestration_result['start_time']
        ).total_seconds() / 60

        # Store in history
        self.orchestration_history.append(orchestration_result)

        return orchestration_result

    async def _create_orchestration_plan(self,
                                       configurations: List[BackendMoeConfiguration],
                                       client: str,
                                       domain: str,
                                       context: Dict[str, Any]) -> List[OrchestrationTask]:
        """Create detailed orchestration plan"""

        tasks = []

        # Phase 1: Configuration Processing
        tasks.append(OrchestrationTask(
            task_id="config_processing",
            phase=OrchestrationPhase.CONFIGURATION_PROCESSING,
            description="Process and validate Backend-MoE configurations",
            dependencies=[],
            estimated_duration_minutes=5
        ))

        # Phase 2: Workflow Creation
        tasks.append(OrchestrationTask(
            task_id="workflow_creation",
            phase=OrchestrationPhase.WORKFLOW_CREATION,
            description="Create workflow definition from configurations",
            dependencies=["config_processing"],
            estimated_duration_minutes=10
        ))

        # Phase 3: Agent Generation (if needed)
        agent_configs = [c for c in configurations if c.config_type == ConfigurationType.EXPERT_REQUIREMENTS]
        if agent_configs:
            tasks.append(OrchestrationTask(
                task_id="agent_generation",
                phase=OrchestrationPhase.AGENT_GENERATION,
                description="Generate specialized agents for workflow execution",
                dependencies=["workflow_creation"],
                estimated_duration_minutes=15
            ))

        # Phase 4: Expert Registration
        tasks.append(OrchestrationTask(
            task_id="expert_registration",
            phase=OrchestrationPhase.EXPERT_REGISTRATION,
            description="Register and configure expert assignments",
            dependencies=["workflow_creation"],
            estimated_duration_minutes=8
        ))

        # Phase 5: Quality Setup
        quality_configs = [c for c in configurations if c.config_type == ConfigurationType.QUALITY_THRESHOLDS]
        if quality_configs:
            tasks.append(OrchestrationTask(
                task_id="quality_setup",
                phase=OrchestrationPhase.QUALITY_SETUP,
                description="Configure quality monitoring and thresholds",
                dependencies=["expert_registration"],
                estimated_duration_minutes=7
            ))

        # Phase 6: Deployment
        tasks.append(OrchestrationTask(
            task_id="deployment",
            phase=OrchestrationPhase.DEPLOYMENT,
            description="Deploy configurations to Backend-MoE system",
            dependencies=["quality_setup"] if quality_configs else ["expert_registration"],
            estimated_duration_minutes=12
        ))

        # Phase 7: Validation
        tasks.append(OrchestrationTask(
            task_id="validation",
            phase=OrchestrationPhase.VALIDATION,
            description="Validate deployed system configuration",
            dependencies=["deployment"],
            estimated_duration_minutes=5
        ))

        # Phase 8: Live Execution
        tasks.append(OrchestrationTask(
            task_id="live_execution",
            phase=OrchestrationPhase.LIVE_EXECUTION,
            description="Initiate live execution with monitoring",
            dependencies=["validation"],
            estimated_duration_minutes=3
        ))

        return tasks

    async def _execute_orchestration_phases(self,
                                          orchestration_id: str,
                                          tasks: List[OrchestrationTask],
                                          configurations: List[BackendMoeConfiguration],
                                          client: str,
                                          domain: str,
                                          context: Dict[str, Any]) -> Optional[ExecutionPipeline]:
        """Execute orchestration phases in dependency order"""

        logger.info(f"📋 Executing {len(tasks)} orchestration phases")

        # Create dependency graph and execution order
        execution_order = self._resolve_task_dependencies(tasks)

        # Execute tasks in order
        pipeline_data = {}

        for task in execution_order:
            logger.info(f"🔄 Executing phase: {task.phase.value}")

            task.status = "running"
            task.started_at = datetime.now()

            try:
                result = await self._execute_orchestration_task(
                    task, configurations, client, domain, context, pipeline_data
                )

                task.result = result
                task.status = "completed"
                task.completed_at = datetime.now()

                # Store result for subsequent phases
                pipeline_data[task.task_id] = result

                logger.info(f"✅ Completed phase: {task.phase.value}")

            except Exception as e:
                task.error = str(e)
                task.status = "failed"
                task.completed_at = datetime.now()

                logger.error(f"❌ Failed phase: {task.phase.value} - {str(e)}")
                return None

        # Create final execution pipeline
        return await self._create_execution_pipeline(
            client, domain, configurations, pipeline_data
        )

    def _resolve_task_dependencies(self, tasks: List[OrchestrationTask]) -> List[OrchestrationTask]:
        """Resolve task dependencies and return execution order"""

        task_map = {task.task_id: task for task in tasks}
        executed = set()
        execution_order = []

        def can_execute(task: OrchestrationTask) -> bool:
            return all(dep in executed for dep in task.dependencies)

        while len(execution_order) < len(tasks):
            # Find tasks that can be executed
            ready_tasks = [task for task in tasks
                          if task.task_id not in executed and can_execute(task)]

            if not ready_tasks:
                # Circular dependency or missing dependency
                remaining_tasks = [task.task_id for task in tasks if task.task_id not in executed]
                raise RuntimeError(f"Cannot resolve dependencies for tasks: {remaining_tasks}")

            # Execute the first ready task
            task = ready_tasks[0]
            execution_order.append(task)
            executed.add(task.task_id)

        return execution_order

    async def _execute_orchestration_task(self,
                                        task: OrchestrationTask,
                                        configurations: List[BackendMoeConfiguration],
                                        client: str,
                                        domain: str,
                                        context: Dict[str, Any],
                                        pipeline_data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute individual orchestration task"""

        if task.phase == OrchestrationPhase.CONFIGURATION_PROCESSING:
            return await self._process_configurations(configurations, client, domain)

        elif task.phase == OrchestrationPhase.WORKFLOW_CREATION:
            return await self._create_workflow_definition(configurations, client, domain, context)

        elif task.phase == OrchestrationPhase.AGENT_GENERATION:
            return await self._generate_required_agents(configurations, client, domain, context)

        elif task.phase == OrchestrationPhase.EXPERT_REGISTRATION:
            return await self._register_experts(configurations, client, domain)

        elif task.phase == OrchestrationPhase.QUALITY_SETUP:
            return await self._setup_quality_monitoring(configurations, client, domain)

        elif task.phase == OrchestrationPhase.DEPLOYMENT:
            return await self._deploy_configurations(configurations, pipeline_data)

        elif task.phase == OrchestrationPhase.VALIDATION:
            return await self._validate_deployment(pipeline_data)

        elif task.phase == OrchestrationPhase.LIVE_EXECUTION:
            return await self._setup_live_execution(pipeline_data)

        else:
            raise ValueError(f"Unknown orchestration phase: {task.phase}")

    async def _process_configurations(self, configurations: List[BackendMoeConfiguration], client: str, domain: str) -> Dict[str, Any]:
        """Process and validate configurations"""

        processed_configs = {}

        for config in configurations:
            config_key = f"{config.config_type.value}_{config.component_path}"
            processed_configs[config_key] = {
                'config_type': config.config_type.value,
                'component_path': config.component_path,
                'configuration': config.configuration,
                'confidence': config.confidence,
                'justification': config.justification
            }

        return {
            'processed_configurations': processed_configs,
            'total_configurations': len(configurations),
            'client': client,
            'domain': domain
        }

    async def _create_workflow_definition(self, configurations: List[BackendMoeConfiguration], client: str, domain: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Create workflow definition from configurations"""

        # Find workflow configurations
        workflow_configs = [c for c in configurations if c.config_type == ConfigurationType.WORKFLOW_DEFINITION]

        if not workflow_configs:
            # Create default workflow
            workflow_definition = self._create_default_workflow(client, domain, context)
        else:
            # Use configuration to create workflow
            workflow_config = workflow_configs[0]
            workflow_definition = await self._build_workflow_from_config(workflow_config, context)

        return {
            'workflow_definition': workflow_definition,
            'workflow_id': f"{client}_{domain}_workflow",
            'stage_count': len(workflow_definition.get('stages', [])),
            'automation_level': self._calculate_workflow_automation_level(workflow_definition)
        }

    def _create_default_workflow(self, client: str, domain: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Create default workflow definition"""

        return {
            'workflow_id': f"{client}_{domain}_default_workflow",
            'name': f"{client} {domain.title()} Annotation Workflow",
            'description': f"Default annotation workflow for {client} in {domain} domain",
            'stages': [
                {
                    'stage_id': 'initial_processing',
                    'name': 'Initial Processing',
                    'type': 'automated',
                    'automation_level': 0.8,
                    'estimated_duration_minutes': 5,
                    'quality_gates': [
                        {'type': 'confidence_check', 'threshold': 0.8}
                    ]
                },
                {
                    'stage_id': 'expert_review',
                    'name': 'Expert Review',
                    'type': 'human',
                    'automation_level': 0.2,
                    'estimated_duration_minutes': 15,
                    'quality_gates': [
                        {'type': 'accuracy_check', 'threshold': 0.95}
                    ]
                },
                {
                    'stage_id': 'quality_assurance',
                    'name': 'Quality Assurance',
                    'type': 'hybrid',
                    'automation_level': 0.6,
                    'estimated_duration_minutes': 8,
                    'quality_gates': [
                        {'type': 'final_validation', 'threshold': 0.98}
                    ]
                }
            ],
            'parallel_execution_enabled': True,
            'error_handling': {
                'retry_strategy': 'exponential_backoff',
                'max_retries': 3,
                'fallback_to_human': True
            }
        }

    async def _build_workflow_from_config(self, workflow_config: BackendMoeConfiguration, context: Dict[str, Any]) -> Dict[str, Any]:
        """Build workflow from configuration"""

        config = workflow_config.configuration

        # Extract stages
        stages = config.get('stages', [])

        # Build workflow definition
        workflow_def = {
            'workflow_id': config.get('workflow_name', 'generated_workflow'),
            'name': config.get('workflow_name', 'Generated Workflow'),
            'description': f"Workflow generated from guideline analysis - {workflow_config.justification}",
            'stages': stages,
            'parallel_execution_enabled': config.get('parallel_processing_enabled', True),
            'error_handling': config.get('error_handling', {
                'retry_strategy': 'exponential_backoff',
                'max_retries': 3,
                'fallback_to_human': True
            })
        }

        return workflow_def

    def _calculate_workflow_automation_level(self, workflow_definition: Dict[str, Any]) -> float:
        """Calculate overall automation level for workflow"""

        stages = workflow_definition.get('stages', [])
        if not stages:
            return 0.7  # Default

        automation_levels = [stage.get('automation_level', 0.7) for stage in stages]
        return sum(automation_levels) / len(automation_levels)

    async def _generate_required_agents(self, configurations: List[BackendMoeConfiguration], client: str, domain: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Generate specialized agents based on requirements"""

        # Find expert requirement configurations
        expert_configs = [c for c in configurations if c.config_type == ConfigurationType.EXPERT_REQUIREMENTS]

        if not expert_configs:
            return {'generated_agents': [], 'agent_count': 0}

        generated_agents = []

        for expert_config in expert_configs:
            config = expert_config.configuration

            # Extract required certifications
            required_certs = config.get('required_certifications', [])

            for cert_type in required_certs:
                # Generate agent request
                agent_request = AgentGenerationRequest(
                    name=f"{cert_type.title()}Expert",
                    description=f"Specialized {cert_type} expert for {domain} domain",
                    agent_type=AgentType.EXPERT,
                    domain=domain,
                    requirements=[
                        f"Certified {cert_type} expertise",
                        f"Experience in {domain} domain",
                        "Quality-focused annotation capabilities"
                    ],
                    input_schema={
                        "task_data": "object",
                        "annotation_requirements": "object",
                        "quality_criteria": "object"
                    },
                    output_schema={
                        "annotation_result": "object",
                        "confidence_score": "number",
                        "quality_assessment": "object"
                    }
                )

                # Generate the agent (simulated for now)
                generated_agent = await self._simulate_agent_generation(agent_request, client)
                generated_agents.append(generated_agent)

        return {
            'generated_agents': generated_agents,
            'agent_count': len(generated_agents),
            'agent_types': [agent['agent_type'] for agent in generated_agents]
        }

    async def _simulate_agent_generation(self, request: AgentGenerationRequest, client: str) -> Dict[str, Any]:
        """Simulate agent generation (replace with actual generation)"""

        return {
            'agent_id': f"{request.name.lower()}_{client.lower()}",
            'name': request.name,
            'agent_type': request.agent_type.value,
            'domain': request.domain,
            'requirements': request.requirements,
            'generated_at': datetime.now().isoformat(),
            'file_path': f"/agents/{client}/{request.name.lower()}.py",
            'status': 'generated'
        }

    async def _register_experts(self, configurations: List[BackendMoeConfiguration], client: str, domain: str) -> Dict[str, Any]:
        """Register experts and configure assignments"""

        # Find routing and expert configurations
        routing_configs = [c for c in configurations if c.config_type == ConfigurationType.ROUTING_RULES]
        expert_configs = [c for c in configurations if c.config_type == ConfigurationType.EXPERT_REQUIREMENTS]

        expert_assignments = {}

        # Process routing configurations
        for routing_config in routing_configs:
            config = routing_config.configuration
            expert_routing = config.get('expert_routing', {})

            for expert_type, routing_rules in expert_routing.items():
                expert_assignments[expert_type] = {
                    'certification_required': routing_rules.get('certification_required', True),
                    'experience_years_minimum': routing_rules.get('experience_years_minimum', 2),
                    'quality_threshold': routing_rules.get('quality_threshold', 0.95),
                    'max_concurrent_tasks': 5,
                    'domain_specialization': domain
                }

        # Process expert requirement configurations
        for expert_config in expert_configs:
            config = expert_config.configuration
            experience_reqs = config.get('experience_requirements', {})

            for expert_type, requirements in experience_reqs.items():
                if expert_type in expert_assignments:
                    expert_assignments[expert_type].update(requirements)
                else:
                    expert_assignments[expert_type] = requirements

        return {
            'expert_assignments': expert_assignments,
            'expert_types_registered': len(expert_assignments),
            'domain': domain,
            'client': client
        }

    async def _setup_quality_monitoring(self, configurations: List[BackendMoeConfiguration], client: str, domain: str) -> Dict[str, Any]:
        """Setup quality monitoring and thresholds"""

        # Find quality configurations
        quality_configs = [c for c in configurations if c.config_type == ConfigurationType.QUALITY_THRESHOLDS]

        if not quality_configs:
            return {'quality_monitoring': 'default', 'thresholds_configured': 0}

        quality_setup = {}

        for quality_config in quality_configs:
            config = quality_config.configuration

            # Setup monitoring configuration
            monitoring_config = config.get('monitoring_config', {})
            escalation_config = config.get('escalation_config', {})

            quality_setup = {
                'overall_threshold': config.get('overall_quality_threshold', 0.95),
                'dimension_thresholds': config.get('dimension_thresholds', {}),
                'monitoring_frequency': monitoring_config.get('frequency', 'daily'),
                'sampling_rate': monitoring_config.get('sampling_rate', 0.1),
                'escalation_thresholds': {
                    'immediate_escalation': escalation_config.get('immediate_escalation_threshold', 0.8),
                    'manager_notification': escalation_config.get('quality_manager_notification_threshold', 0.9)
                },
                'alert_configuration': {
                    'email_alerts': True,
                    'dashboard_alerts': True,
                    'real_time_monitoring': True
                }
            }

        return {
            'quality_monitoring': quality_setup,
            'thresholds_configured': len(quality_setup.get('dimension_thresholds', {})),
            'monitoring_enabled': True
        }

    async def _deploy_configurations(self, configurations: List[BackendMoeConfiguration], pipeline_data: Dict[str, Any]) -> Dict[str, Any]:
        """Deploy all configurations to Backend-MoE system"""

        # Use MultiComponentAdapter for safe deployment
        deployment_results = await self.component_adapter.apply_change_patterns(
            [self._config_to_change_pattern(config) for config in configurations]
        )

        # Use StagingAndSafetySystem for gradual rollout
        rollout_config = RolloutConfig(
            strategy=RolloutStrategy.GRADUAL,
            percentage_per_phase=[25, 50, 100],
            phase_duration_minutes=5,  # Shorter for orchestration
            success_threshold=0.95
        )

        safety_deployment = await self.safety_system.deploy_with_safety(
            deployment_results, rollout_config
        )

        return {
            'deployment_results': deployment_results,
            'safety_deployment': safety_deployment,
            'configurations_deployed': len(configurations),
            'deployment_success': safety_deployment.get('success', False)
        }

    def _config_to_change_pattern(self, config: BackendMoeConfiguration):
        """Convert BackendMoeConfiguration to ChangePattern for deployment"""
        from .pattern_recognition_engine import ChangePattern, ChangeType

        # Map ConfigurationType to ChangeType
        type_mapping = {
            ConfigurationType.ROUTING_RULES: ChangeType.ROUTING_RULES,
            ConfigurationType.QUALITY_THRESHOLDS: ChangeType.QUALITY_THRESHOLD,
            ConfigurationType.WORKFLOW_DEFINITION: ChangeType.WORKFLOW_DEFINITION,
            ConfigurationType.EXPERT_REQUIREMENTS: ChangeType.EXPERT_CERTIFICATION,
            ConfigurationType.AUTOMATION_LEVELS: ChangeType.AUTOMATION_LEVEL
        }

        return ChangePattern(
            change_id=f"guideline_change_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            change_type=type_mapping.get(config.config_type, ChangeType.ROUTING_RULES),
            component_path=config.component_path,
            current_config={},  # Will be determined by adapter
            proposed_config=config.configuration,
            confidence=config.confidence,
            justification=config.justification,
            impact_assessment={'estimated_improvement': 0.1},
            rollback_plan={'action': 'revert_config'},
            prerequisites=[],
            error_patterns=[]
        )

    async def _validate_deployment(self, pipeline_data: Dict[str, Any]) -> Dict[str, Any]:
        """Validate deployment was successful"""

        deployment_data = pipeline_data.get('deployment', {})
        deployment_success = deployment_data.get('deployment_success', False)

        if not deployment_success:
            raise RuntimeError("Deployment validation failed - deployment was not successful")

        # Additional validation checks
        validation_results = {
            'deployment_validated': deployment_success,
            'configurations_active': deployment_data.get('configurations_deployed', 0),
            'safety_checks_passed': deployment_data.get('safety_deployment', {}).get('success', False),
            'validation_timestamp': datetime.now().isoformat()
        }

        return validation_results

    async def _setup_live_execution(self, pipeline_data: Dict[str, Any]) -> Dict[str, Any]:
        """Setup live execution environment"""

        workflow_data = pipeline_data.get('workflow_creation', {})
        expert_data = pipeline_data.get('expert_registration', {})

        live_execution_config = {
            'workflow_active': True,
            'workflow_id': workflow_data.get('workflow_id'),
            'experts_registered': expert_data.get('expert_types_registered', 0),
            'monitoring_enabled': True,
            'execution_started_at': datetime.now().isoformat(),
            'status': 'live'
        }

        return live_execution_config

    async def _create_execution_pipeline(self,
                                       client: str,
                                       domain: str,
                                       configurations: List[BackendMoeConfiguration],
                                       pipeline_data: Dict[str, Any]) -> ExecutionPipeline:
        """Create final execution pipeline"""

        pipeline_id = f"pipeline_{client}_{domain}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"

        # Extract workflow definition
        workflow_data = pipeline_data.get('workflow_creation', {})
        workflow_definition = workflow_data.get('workflow_definition', {})

        # Extract generated agents
        agent_data = pipeline_data.get('agent_generation', {})
        generated_agents = agent_data.get('generated_agents', [])

        # Extract expert assignments
        expert_data = pipeline_data.get('expert_registration', {})
        expert_assignments = expert_data.get('expert_assignments', {})

        # Extract quality configuration
        quality_data = pipeline_data.get('quality_setup', {})
        quality_configuration = quality_data.get('quality_monitoring', {})

        # Extract deployment config
        deployment_data = pipeline_data.get('deployment', {})

        pipeline = ExecutionPipeline(
            pipeline_id=pipeline_id,
            client=client,
            domain=domain,
            workflow_definition=workflow_definition,
            generated_agents=generated_agents,
            expert_assignments=expert_assignments,
            quality_configuration=quality_configuration,
            deployment_config=deployment_data,
            created_at=datetime.now(),
            status="ready"
        )

        return pipeline

    async def _initiate_live_execution(self, pipeline: ExecutionPipeline):
        """Initiate live execution with the created pipeline"""

        logger.info(f"🚀 Initiating live execution for pipeline: {pipeline.pipeline_id}")

        # Initialize workflow engine with the pipeline
        # (This would integrate with the actual Backend-MoE workflow execution)

        pipeline.status = "executing"

        logger.info(f"✅ Live execution initiated for {pipeline.client} {pipeline.domain} pipeline")

    async def get_orchestration_status(self, orchestration_id: str) -> Optional[Dict[str, Any]]:
        """Get status of active orchestration"""

        if orchestration_id not in self.active_orchestrations:
            return None

        tasks = self.active_orchestrations[orchestration_id]

        completed_tasks = [t for t in tasks if t.status == "completed"]
        failed_tasks = [t for t in tasks if t.status == "failed"]
        running_tasks = [t for t in tasks if t.status == "running"]

        return {
            'orchestration_id': orchestration_id,
            'total_tasks': len(tasks),
            'completed_tasks': len(completed_tasks),
            'failed_tasks': len(failed_tasks),
            'running_tasks': len(running_tasks),
            'progress_percentage': (len(completed_tasks) / len(tasks)) * 100,
            'current_phase': running_tasks[0].phase.value if running_tasks else 'completed',
            'estimated_completion': self._estimate_completion_time(tasks)
        }

    def _estimate_completion_time(self, tasks: List[OrchestrationTask]) -> Optional[str]:
        """Estimate completion time for remaining tasks"""

        remaining_tasks = [t for t in tasks if t.status in ["pending", "running"]]

        if not remaining_tasks:
            return None

        total_remaining_minutes = sum(t.estimated_duration_minutes for t in remaining_tasks)
        estimated_completion = datetime.now() + timedelta(minutes=total_remaining_minutes)

        return estimated_completion.isoformat()

    def get_execution_pipelines(self) -> Dict[str, Dict[str, Any]]:
        """Get all active execution pipelines"""

        return {
            pipeline_id: {
                'pipeline_id': pipeline.pipeline_id,
                'client': pipeline.client,
                'domain': pipeline.domain,
                'status': pipeline.status,
                'created_at': pipeline.created_at.isoformat(),
                'workflow_stages': len(pipeline.workflow_definition.get('stages', [])),
                'agents_generated': len(pipeline.generated_agents),
                'experts_registered': len(pipeline.expert_assignments)
            }
            for pipeline_id, pipeline in self.execution_pipelines.items()
        }

# Example usage and testing
async def test_guideline_to_execution_orchestrator():
    """Test the guideline-to-execution orchestrator"""

    from .guideline_analyzer_processor import BackendMoeConfiguration, ConfigurationType

    orchestrator = GuidelineToExecutionOrchestrator()

    # Create sample configurations
    sample_configs = [
        BackendMoeConfiguration(
            config_type=ConfigurationType.QUALITY_THRESHOLDS,
            component_path="quality.thresholds.medical",
            configuration={
                "overall_quality_threshold": 0.98,
                "monitoring_config": {"frequency": "daily"}
            },
            justification="High quality requirements for medical domain",
            confidence=0.9,
            source_requirements=["REQ_001"],
            validation_criteria={"threshold_check": True}
        ),
        BackendMoeConfiguration(
            config_type=ConfigurationType.WORKFLOW_DEFINITION,
            component_path="workflows.medical_annotation",
            configuration={
                "workflow_name": "medical_annotation_workflow",
                "stages": [
                    {"stage_id": "initial", "automation_level": 0.8},
                    {"stage_id": "review", "automation_level": 0.3}
                ]
            },
            justification="Workflow for medical annotation",
            confidence=0.85,
            source_requirements=["REQ_002"],
            validation_criteria={"workflow_test": True}
        )
    ]

    # Test orchestration
    result = await orchestrator.orchestrate_guideline_to_execution(
        sample_configs, "TestClient", "medical"
    )

    print(f"Orchestration Result: {result['success']}")
    if result['success']:
        print(f"Pipeline Created: {result['pipeline_created']}")
        print(f"Duration: {result['duration_minutes']:.2f} minutes")

    # Check pipelines
    pipelines = orchestrator.get_execution_pipelines()
    print(f"Active Pipelines: {len(pipelines)}")

if __name__ == "__main__":
    asyncio.run(test_guideline_to_execution_orchestrator())