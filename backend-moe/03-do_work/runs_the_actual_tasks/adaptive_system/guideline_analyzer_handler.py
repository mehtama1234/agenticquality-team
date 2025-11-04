#!/usr/bin/env python3
"""
GuidelineAnalyzer Structured Output Processor
============================================
Processes structured JSON output from GuidelineAnalyzer and converts it into
Backend-MoE operational configurations including routing rules, quality thresholds,
workflow definitions, and expert assignments.

This processor bridges the gap between GuidelineAnalyzer insights and
Backend-MoE execution by translating structured requirements into actionable
system configurations.
"""

import json
import asyncio
from datetime import datetime
from typing import List, Dict, Any, Optional, Tuple
from dataclasses import dataclass, asdict
from pathlib import Path
import logging
from enum import Enum

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class RequirementCategory(Enum):
    """Categories of requirements from GuidelineAnalyzer"""
    QUALITY_REQUIREMENTS = "quality_requirements"
    WORKFLOW_STEPS = "workflow_steps"
    AGENT_REQUIREMENTS = "agent_requirements"
    PERFORMANCE_METRICS = "performance_metrics"
    COMPLIANCE_STANDARDS = "compliance_standards"

class ConfigurationType(Enum):
    """Types of Backend-MoE configurations to generate"""
    ROUTING_RULES = "routing_rules"
    QUALITY_THRESHOLDS = "quality_thresholds"
    WORKFLOW_DEFINITION = "workflow_definition"
    EXPERT_REQUIREMENTS = "expert_requirements"
    AUTOMATION_LEVELS = "automation_levels"

@dataclass
class ProcessedRequirement:
    """A processed requirement from GuidelineAnalyzer output"""
    id: str
    text: str
    category: RequirementCategory
    confidence: float
    metrics: Dict[str, Any]
    backend_moe_mapping: Dict[str, Any]
    configuration_impact: List[ConfigurationType]

@dataclass
class BackendMoeConfiguration:
    """Generated Backend-MoE configuration"""
    config_type: ConfigurationType
    component_path: str
    configuration: Dict[str, Any]
    justification: str
    confidence: float
    source_requirements: List[str]
    validation_criteria: Dict[str, Any]

@dataclass
class WorkflowStageMapping:
    """Mapping of GuidelineAnalyzer workflow stages to Backend-MoE workflows"""
    stage_id: str
    stage_name: str
    backend_moe_workflow_step: Dict[str, Any]
    automation_level: float
    expert_requirements: List[str]
    quality_gates: List[Dict[str, Any]]

class GuidelineAnalyzerProcessor:
    """
    Processes structured GuidelineAnalyzer output and converts it into
    Backend-MoE operational configurations
    """

    def __init__(self):
        # Configuration mappings
        self.quality_threshold_mappings = {
            'accuracy': 'accuracy_threshold',
            'precision': 'precision_threshold',
            'recall': 'recall_threshold',
            'f1_score': 'f1_threshold'
        }

        self.automation_confidence_mappings = {
            'high_confidence': 0.9,
            'medium_confidence': 0.8,
            'low_confidence': 0.7
        }

        # Domain-specific expert mappings
        self.domain_expert_mappings = {
            'medical': {
                'radiologist': ['radiology', 'imaging', 'scan'],
                'cardiologist': ['cardiac', 'heart', 'cardio'],
                'oncologist': ['cancer', 'tumor', 'oncology'],
                'pathologist': ['pathology', 'biopsy', 'tissue']
            },
            'legal': {
                'contract_specialist': ['contract', 'agreement', 'terms'],
                'compliance_officer': ['compliance', 'regulation', 'audit'],
                'intellectual_property': ['patent', 'trademark', 'copyright']
            },
            'finance': {
                'cpa': ['accounting', 'financial', 'audit'],
                'tax_specialist': ['tax', 'taxation', 'irs'],
                'risk_analyst': ['risk', 'assessment', 'analysis']
            }
        }

    async def process_guideline_analyzer_output(self,
                                              output_file_path: str,
                                              project_context: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Process complete GuidelineAnalyzer output and generate Backend-MoE configurations
        """
        logger.info(f"Processing GuidelineAnalyzer output: {output_file_path}")

        try:
            # Load structured output
            with open(output_file_path, 'r') as f:
                analyzer_output = json.load(f)

            # Extract project context
            context = project_context or self._extract_project_context(analyzer_output)

            # Process different sections
            processed_requirements = await self._process_requirements(
                analyzer_output.get('extraction_results', {}).get('requirements', {}), context
            )

            workflow_mappings = await self._process_workflows(
                analyzer_output.get('extraction_results', {}).get('workflow', {}), context
            )

            quality_configurations = await self._process_quality_requirements(
                analyzer_output.get('extraction_results', {}).get('quality', {}), context
            )

            agent_configurations = await self._process_agent_requirements(
                analyzer_output.get('extraction_results', {}).get('agents', {}), context
            )

            # Generate Backend-MoE configurations
            backend_moe_configs = await self._generate_backend_moe_configurations(
                processed_requirements, workflow_mappings, quality_configurations,
                agent_configurations, context
            )

            # Create comprehensive result
            result = {
                'processing_metadata': {
                    'source_file': output_file_path,
                    'processed_at': datetime.now().isoformat(),
                    'analyzer_metadata': analyzer_output.get('metadata', {}),
                    'project_context': context
                },
                'processed_requirements': [self._req_to_dict(req) for req in processed_requirements],
                'workflow_mappings': [asdict(wf) for wf in workflow_mappings],
                'backend_moe_configurations': [self._config_to_dict(config) for config in backend_moe_configs],
                'configuration_summary': self._create_configuration_summary(backend_moe_configs),
                'implementation_recommendations': await self._generate_implementation_recommendations(
                    backend_moe_configs, context
                )
            }

            logger.info(f"Successfully processed {len(processed_requirements)} requirements into {len(backend_moe_configs)} configurations")
            return result

        except Exception as e:
            logger.error(f"Error processing GuidelineAnalyzer output: {str(e)}")
            raise

    def _config_to_dict(self, config: BackendMoeConfiguration) -> Dict[str, Any]:
        """Convert BackendMoeConfiguration to dictionary with proper serialization"""
        config_dict = asdict(config)
        # Convert enum to string
        config_dict['config_type'] = config.config_type.value
        return config_dict

    def _req_to_dict(self, req: ProcessedRequirement) -> Dict[str, Any]:
        """Convert ProcessedRequirement to dictionary with proper serialization"""
        req_dict = asdict(req)
        # Convert enum to string
        req_dict['category'] = req.category.value
        req_dict['configuration_impact'] = [impact.value for impact in req.configuration_impact]
        return req_dict

    def _extract_project_context(self, analyzer_output: Dict[str, Any]) -> Dict[str, Any]:
        """Extract project context from analyzer metadata"""

        metadata = analyzer_output.get('metadata', {})

        return {
            'domain': metadata.get('domain', 'general'),
            'client': metadata.get('client', 'unknown'),
            'project_type': self._infer_project_type(analyzer_output),
            'complexity_level': self._assess_complexity_level(analyzer_output),
            'quality_requirements': self._extract_quality_level(analyzer_output),
            'automation_preference': self._infer_automation_preference(analyzer_output)
        }

    def _infer_project_type(self, analyzer_output: Dict[str, Any]) -> str:
        """Infer project type from analyzer output"""

        # Check workflow steps and requirements for project type indicators
        requirements = analyzer_output.get('extraction_results', {}).get('requirements', {}).get('items', [])

        type_indicators = {
            'medical_annotation': ['medical', 'clinical', 'diagnosis', 'patient', 'radiology'],
            'legal_review': ['legal', 'contract', 'compliance', 'regulation'],
            'financial_analysis': ['financial', 'accounting', 'audit', 'tax'],
            'content_moderation': ['content', 'moderation', 'review', 'social'],
            'data_annotation': ['annotation', 'labeling', 'classification', 'training']
        }

        requirement_text = ' '.join([req.get('text', '').lower() for req in requirements])

        for project_type, indicators in type_indicators.items():
            if any(indicator in requirement_text for indicator in indicators):
                return project_type

        return 'general_annotation'

    def _assess_complexity_level(self, analyzer_output: Dict[str, Any]) -> str:
        """Assess project complexity level"""

        requirements = analyzer_output.get('extraction_results', {}).get('requirements', {})
        workflow = analyzer_output.get('extraction_results', {}).get('workflow', {})

        total_requirements = requirements.get('total', 0)
        workflow_stages = workflow.get('stages', 0)

        # Simple complexity scoring
        complexity_score = total_requirements + (workflow_stages * 2)

        if complexity_score >= 15:
            return 'high'
        elif complexity_score >= 8:
            return 'medium'
        else:
            return 'low'

    def _extract_quality_level(self, analyzer_output: Dict[str, Any]) -> str:
        """Extract quality requirements level"""

        quality_items = analyzer_output.get('extraction_results', {}).get('quality', {}).get('items', [])

        if not quality_items:
            return 'standard'

        # Check thresholds in quality items
        max_threshold = 0
        for item in quality_items:
            thresholds = item.get('thresholds', {})
            for threshold_value in thresholds.values():
                if isinstance(threshold_value, (int, float)):
                    max_threshold = max(max_threshold, threshold_value)

        if max_threshold >= 98:
            return 'premium'
        elif max_threshold >= 95:
            return 'high'
        elif max_threshold >= 90:
            return 'standard'
        else:
            return 'basic'

    def _infer_automation_preference(self, analyzer_output: Dict[str, Any]) -> str:
        """Infer automation preference from workflow and agents"""

        agents = analyzer_output.get('extraction_results', {}).get('agents', {})
        avg_automation = agents.get('avg_automation', 0)

        if avg_automation >= 0.8:
            return 'high_automation'
        elif avg_automation >= 0.5:
            return 'balanced'
        else:
            return 'human_centric'

    async def _process_requirements(self,
                                  requirements_section: Dict[str, Any],
                                  context: Dict[str, Any]) -> List[ProcessedRequirement]:
        """Process requirements section into structured requirements"""

        processed_requirements = []
        items = requirements_section.get('items', [])

        for item in items:
            # Map to requirement category
            category = RequirementCategory(item.get('category', 'quality_requirements'))

            # Determine Backend-MoE configuration impact
            config_impact = self._determine_configuration_impact(item, category, context)

            # Create Backend-MoE mapping
            backend_mapping = await self._create_backend_mapping(item, category, context)

            processed_req = ProcessedRequirement(
                id=item.get('id'),
                text=item.get('text'),
                category=category,
                confidence=item.get('confidence', 0.8),
                metrics=item.get('metrics', {}),
                backend_moe_mapping=backend_mapping,
                configuration_impact=config_impact
            )

            processed_requirements.append(processed_req)

        return processed_requirements

    def _determine_configuration_impact(self,
                                      item: Dict[str, Any],
                                      category: RequirementCategory,
                                      context: Dict[str, Any]) -> List[ConfigurationType]:
        """Determine which Backend-MoE configurations are impacted"""

        impact = []
        text = item.get('text', '').lower()

        # Quality requirements impact quality thresholds
        if category == RequirementCategory.QUALITY_REQUIREMENTS:
            impact.append(ConfigurationType.QUALITY_THRESHOLDS)

            # High quality requirements may also impact routing (to specialists)
            if any(keyword in text for keyword in ['high', 'critical', 'precision', '98%', '99%']):
                impact.append(ConfigurationType.ROUTING_RULES)

        # Workflow steps impact workflow definitions
        elif category == RequirementCategory.WORKFLOW_STEPS:
            impact.append(ConfigurationType.WORKFLOW_DEFINITION)

            # Steps mentioning experts impact routing and expert requirements
            if any(keyword in text for keyword in ['expert', 'specialist', 'review', 'approval']):
                impact.extend([ConfigurationType.ROUTING_RULES, ConfigurationType.EXPERT_REQUIREMENTS])

        # Agent requirements impact routing and automation
        elif category == RequirementCategory.AGENT_REQUIREMENTS:
            impact.extend([ConfigurationType.ROUTING_RULES, ConfigurationType.AUTOMATION_LEVELS])

        return impact

    async def _create_backend_mapping(self,
                                    item: Dict[str, Any],
                                    category: RequirementCategory,
                                    context: Dict[str, Any]) -> Dict[str, Any]:
        """Create Backend-MoE specific mapping for requirement"""

        mapping = {}
        text = item.get('text', '').lower()
        metrics = item.get('metrics', {})

        if category == RequirementCategory.QUALITY_REQUIREMENTS:
            # Map quality metrics to Backend-MoE thresholds
            for metric_name, metric_value in metrics.items():
                if isinstance(metric_value, (int, float)):
                    if metric_name in ['accuracy', 'precision', 'recall']:
                        mapping[f'{metric_name}_threshold'] = metric_value / 100 if metric_value > 1 else metric_value
                    elif 'threshold' in metric_name or 'target' in metric_name:
                        mapping['quality_threshold'] = metric_value / 100 if metric_value > 1 else metric_value

        elif category == RequirementCategory.WORKFLOW_STEPS:
            # Map workflow steps to Backend-MoE workflow configuration
            mapping['workflow_step'] = {
                'step_name': item.get('text'),
                'step_id': item.get('id'),
                'automation_eligible': self._assess_automation_eligibility(text),
                'expert_review_required': self._requires_expert_review(text),
                'quality_gate_required': self._requires_quality_gate(text)
            }

        # Add domain-specific mappings
        domain = context.get('domain', 'general')
        if domain in self.domain_expert_mappings:
            expert_type = self._identify_required_expert_type(text, domain)
            if expert_type:
                mapping['required_expert_type'] = expert_type

        return mapping

    def _assess_automation_eligibility(self, text: str) -> bool:
        """Assess if a workflow step is eligible for automation"""

        automation_friendly = ['initial', 'screening', 'basic', 'routine', 'standard']
        manual_required = ['expert', 'review', 'approval', 'complex', 'critical', 'final']

        if any(keyword in text for keyword in manual_required):
            return False
        elif any(keyword in text for keyword in automation_friendly):
            return True
        else:
            return True  # Default to automation eligible

    def _requires_expert_review(self, text: str) -> bool:
        """Check if step requires expert review"""

        expert_indicators = ['expert', 'specialist', 'review', 'approval', 'validation', 'verification']
        return any(indicator in text for indicator in expert_indicators)

    def _requires_quality_gate(self, text: str) -> bool:
        """Check if step requires quality gate"""

        quality_indicators = ['quality', 'assurance', 'validation', 'verification', 'check']
        return any(indicator in text for indicator in quality_indicators)

    def _identify_required_expert_type(self, text: str, domain: str) -> Optional[str]:
        """Identify specific expert type required based on text and domain"""

        if domain not in self.domain_expert_mappings:
            return None

        expert_mappings = self.domain_expert_mappings[domain]

        for expert_type, keywords in expert_mappings.items():
            if any(keyword in text for keyword in keywords):
                return expert_type

        return None

    async def _process_workflows(self,
                               workflow_section: Dict[str, Any],
                               context: Dict[str, Any]) -> List[WorkflowStageMapping]:
        """Process workflow section into Backend-MoE workflow mappings"""

        workflow_mappings = []
        stages = workflow_section.get('items', [])

        for stage in stages:
            # Create Backend-MoE workflow step
            workflow_step = {
                'step_id': stage.get('id'),
                'step_name': stage.get('name'),
                'step_type': stage.get('stage_type', 'processing'),
                'estimated_duration_minutes': stage.get('estimated_duration', 10),
                'parallel_capable': stage.get('parallel_capable', False),
                'required_agents': stage.get('required_agents', []),
                'human_checkpoints': stage.get('human_checkpoints', [])
            }

            # Determine automation level
            automation_level = self._calculate_automation_level(stage, context)

            # Extract expert requirements
            expert_requirements = self._extract_expert_requirements(stage, context)

            # Create quality gates
            quality_gates = self._create_quality_gates(stage, context)

            mapping = WorkflowStageMapping(
                stage_id=stage.get('id'),
                stage_name=stage.get('name'),
                backend_moe_workflow_step=workflow_step,
                automation_level=automation_level,
                expert_requirements=expert_requirements,
                quality_gates=quality_gates
            )

            workflow_mappings.append(mapping)

        return workflow_mappings

    def _calculate_automation_level(self, stage: Dict[str, Any], context: Dict[str, Any]) -> float:
        """Calculate appropriate automation level for workflow stage"""

        base_automation = 0.7  # Default automation level

        # Adjust based on stage type
        stage_type = stage.get('stage_type', '')
        if stage_type in ['quality_validation', 'expert_review']:
            base_automation *= 0.6  # Reduce automation for quality/expert stages
        elif stage_type in ['initial_processing', 'data_extraction']:
            base_automation *= 1.2  # Increase automation for initial stages

        # Adjust based on project context
        if context.get('quality_requirements') == 'premium':
            base_automation *= 0.8  # Reduce automation for premium quality
        elif context.get('quality_requirements') == 'basic':
            base_automation *= 1.1  # Increase automation for basic quality

        # Cap at reasonable limits
        return min(max(base_automation, 0.1), 0.9)

    def _extract_expert_requirements(self, stage: Dict[str, Any], context: Dict[str, Any]) -> List[str]:
        """Extract expert requirements for workflow stage"""

        expert_requirements = []

        # Check for explicit agent requirements
        required_agents = stage.get('required_agents', [])
        expert_requirements.extend(required_agents)

        # Check human checkpoints
        checkpoints = stage.get('human_checkpoints', [])
        for checkpoint in checkpoints:
            if checkpoint.get('type') == 'expert_review':
                expert_requirements.append('domain_expert')

        # Infer from stage name/description
        stage_name = stage.get('name', '').lower()
        domain = context.get('domain', 'general')

        expert_type = self._identify_required_expert_type(stage_name, domain)
        if expert_type and expert_type not in expert_requirements:
            expert_requirements.append(expert_type)

        return expert_requirements

    def _create_quality_gates(self, stage: Dict[str, Any], context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Create quality gates for workflow stage"""

        quality_gates = []

        # Extract existing quality gates
        existing_gates = stage.get('quality_gates', [])
        quality_gates.extend(existing_gates)

        # Add quality gates based on context
        quality_level = context.get('quality_requirements', 'standard')

        if quality_level in ['high', 'premium']:
            # Add accuracy gate
            quality_gates.append({
                'gate_type': 'accuracy_check',
                'threshold': 0.95 if quality_level == 'high' else 0.98,
                'sampling_rate': 0.1 if quality_level == 'high' else 0.2
            })

        # Add human review gate for complex stages
        stage_type = stage.get('stage_type', '')
        if stage_type in ['quality_validation', 'final_review']:
            quality_gates.append({
                'gate_type': 'human_review',
                'trigger_condition': 'confidence < 0.9',
                'reviewer_type': 'domain_expert'
            })

        return quality_gates

    async def _process_quality_requirements(self,
                                          quality_section: Dict[str, Any],
                                          context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Process quality section into Backend-MoE quality configurations"""

        quality_configs = []
        quality_items = quality_section.get('items', [])

        for item in quality_items:
            # Extract thresholds
            thresholds = item.get('thresholds', {})
            weights = item.get('weights', {})

            # Create Backend-MoE quality configuration
            quality_config = {
                'rubric_id': item.get('id'),
                'rubric_name': item.get('name'),
                'evaluation_type': item.get('evaluation_type'),
                'quality_dimensions': [],
                'overall_threshold': self._calculate_overall_threshold(thresholds, weights),
                'monitoring_frequency': self._determine_monitoring_frequency(context),
                'escalation_rules': self._create_escalation_rules(thresholds, context)
            }

            # Process dimensions
            dimensions = item.get('dimensions', [])
            for dimension in dimensions:
                dimension_name = dimension.get('name')
                if dimension_name in thresholds:
                    quality_config['quality_dimensions'].append({
                        'name': dimension_name,
                        'threshold': thresholds[dimension_name],
                        'weight': weights.get(dimension_name, 1.0),
                        'description': dimension.get('description')
                    })

            quality_configs.append(quality_config)

        return quality_configs

    def _calculate_overall_threshold(self, thresholds: Dict[str, float], weights: Dict[str, float]) -> float:
        """Calculate overall quality threshold from individual thresholds"""

        if not thresholds:
            return 0.95  # Default threshold

        # Weighted average of thresholds
        total_weight = sum(weights.values()) if weights else len(thresholds)
        weighted_sum = sum(
            threshold * weights.get(name, 1.0)
            for name, threshold in thresholds.items()
        )

        return weighted_sum / total_weight if total_weight > 0 else 0.95

    def _determine_monitoring_frequency(self, context: Dict[str, Any]) -> str:
        """Determine quality monitoring frequency based on context"""

        quality_level = context.get('quality_requirements', 'standard')
        complexity = context.get('complexity_level', 'medium')

        if quality_level == 'premium' or complexity == 'high':
            return 'hourly'
        elif quality_level == 'high' or complexity == 'medium':
            return 'daily'
        else:
            return 'weekly'

    def _create_escalation_rules(self, thresholds: Dict[str, float], context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Create escalation rules based on thresholds and context"""

        escalation_rules = []

        # Create threshold-based escalation
        for name, threshold in thresholds.items():
            escalation_rules.append({
                'trigger_condition': f'{name} < {threshold * 0.9}',  # 90% of threshold
                'escalation_action': 'notify_quality_manager',
                'severity': 'medium'
            })

            escalation_rules.append({
                'trigger_condition': f'{name} < {threshold * 0.8}',  # 80% of threshold
                'escalation_action': 'stop_processing_notify_manager',
                'severity': 'high'
            })

        return escalation_rules

    async def _process_agent_requirements(self,
                                        agents_section: Dict[str, Any],
                                        context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Process agent requirements into Backend-MoE configurations"""

        agent_configs = []
        agent_items = agents_section.get('items', [])

        for agent in agent_items:
            # Create Backend-MoE agent configuration
            agent_config = {
                'agent_type': agent.get('type'),
                'automation_level': agent.get('automation_level', 0.7),
                'confidence_threshold': agent.get('confidence_threshold', 0.8),
                'fallback_strategy': agent.get('fallback_strategy', 'human_review'),
                'performance_requirements': agent.get('performance_requirements', {}),
                'routing_criteria': self._create_routing_criteria(agent, context)
            }

            agent_configs.append(agent_config)

        return agent_configs

    def _create_routing_criteria(self, agent: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """Create routing criteria for agent"""

        criteria = {
            'domain_match': context.get('domain'),
            'complexity_level': context.get('complexity_level'),
            'quality_requirements': context.get('quality_requirements')
        }

        # Add agent-specific criteria
        agent_type = agent.get('type', '')
        if 'expert' in agent_type.lower():
            criteria['expert_certification_required'] = True
            criteria['minimum_experience_years'] = 3

        return criteria

    async def _generate_backend_moe_configurations(self,
                                                 processed_requirements: List[ProcessedRequirement],
                                                 workflow_mappings: List[WorkflowStageMapping],
                                                 quality_configurations: List[Dict[str, Any]],
                                                 agent_configurations: List[Dict[str, Any]],
                                                 context: Dict[str, Any]) -> List[BackendMoeConfiguration]:
        """Generate complete Backend-MoE configurations"""

        configurations = []

        # Generate routing rules configuration
        routing_config = await self._generate_routing_configuration(
            processed_requirements, workflow_mappings, context
        )
        if routing_config:
            configurations.append(routing_config)

        # Generate quality thresholds configuration
        quality_config = await self._generate_quality_configuration(
            processed_requirements, quality_configurations, context
        )
        if quality_config:
            configurations.append(quality_config)

        # Generate workflow definition configuration
        workflow_config = await self._generate_workflow_configuration(
            workflow_mappings, context
        )
        if workflow_config:
            configurations.append(workflow_config)

        # Generate expert requirements configuration
        expert_config = await self._generate_expert_configuration(
            processed_requirements, agent_configurations, context
        )
        if expert_config:
            configurations.append(expert_config)

        # Generate automation levels configuration
        automation_config = await self._generate_automation_configuration(
            workflow_mappings, agent_configurations, context
        )
        if automation_config:
            configurations.append(automation_config)

        return configurations

    async def _generate_routing_configuration(self,
                                            processed_requirements: List[ProcessedRequirement],
                                            workflow_mappings: List[WorkflowStageMapping],
                                            context: Dict[str, Any]) -> Optional[BackendMoeConfiguration]:
        """Generate routing rules configuration"""

        routing_rules = {
            'domain_routing': {
                'domain': context.get('domain'),
                'project_type': context.get('project_type'),
                'complexity_routing': self._create_complexity_routing_rules(context)
            },
            'expert_routing': {},
            'quality_based_routing': {},
            'load_balancing': {
                'strategy': 'quality_weighted',
                'max_concurrent_tasks': 5,
                'overflow_strategy': 'queue'
            }
        }

        # Add expert routing rules from requirements
        for req in processed_requirements:
            backend_mapping = req.backend_moe_mapping
            if 'required_expert_type' in backend_mapping:
                expert_type = backend_mapping['required_expert_type']
                routing_rules['expert_routing'][expert_type] = {
                    'certification_required': True,
                    'experience_years_minimum': 2,
                    'quality_threshold': 0.95
                }

        # Add quality-based routing
        quality_level = context.get('quality_requirements', 'standard')
        if quality_level in ['high', 'premium']:
            routing_rules['quality_based_routing'] = {
                'high_quality_cases': {
                    'route_to': 'specialist',
                    'confidence_threshold': 0.9,
                    'double_review_required': quality_level == 'premium'
                }
            }

        return BackendMoeConfiguration(
            config_type=ConfigurationType.ROUTING_RULES,
            component_path='routing.domain_expert_routing',
            configuration=routing_rules,
            justification=f"Routing configuration for {context.get('domain')} domain with {quality_level} quality requirements",
            confidence=0.85,
            source_requirements=[req.id for req in processed_requirements if ConfigurationType.ROUTING_RULES in req.configuration_impact],
            validation_criteria={
                'expert_availability_check': True,
                'quality_threshold_validation': True,
                'load_testing_required': True
            }
        )

    def _create_complexity_routing_rules(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """Create complexity-based routing rules"""

        complexity_level = context.get('complexity_level', 'medium')

        rules = {
            'low_complexity': {
                'automation_level': 0.8,
                'expert_review_required': False,
                'quality_sampling_rate': 0.1
            },
            'medium_complexity': {
                'automation_level': 0.6,
                'expert_review_required': True,
                'quality_sampling_rate': 0.2
            },
            'high_complexity': {
                'automation_level': 0.3,
                'expert_review_required': True,
                'quality_sampling_rate': 0.5
            }
        }

        return rules

    async def _generate_quality_configuration(self,
                                            processed_requirements: List[ProcessedRequirement],
                                            quality_configurations: List[Dict[str, Any]],
                                            context: Dict[str, Any]) -> Optional[BackendMoeConfiguration]:
        """Generate quality thresholds configuration"""

        quality_thresholds = {
            'domain': context.get('domain'),
            'overall_quality_threshold': 0.95,  # Default
            'dimension_thresholds': {},
            'monitoring_config': {
                'frequency': 'daily',
                'sampling_rate': 0.1,
                'alert_thresholds': {}
            },
            'escalation_config': {
                'immediate_escalation_threshold': 0.8,
                'quality_manager_notification_threshold': 0.9
            }
        }

        # Extract thresholds from processed requirements
        for req in processed_requirements:
            if req.category == RequirementCategory.QUALITY_REQUIREMENTS:
                backend_mapping = req.backend_moe_mapping
                for key, value in backend_mapping.items():
                    if 'threshold' in key and isinstance(value, (int, float)):
                        quality_thresholds['dimension_thresholds'][key] = value
                        quality_thresholds['overall_quality_threshold'] = max(
                            quality_thresholds['overall_quality_threshold'], value
                        )

        # Update from quality configurations
        for config in quality_configurations:
            if 'overall_threshold' in config:
                quality_thresholds['overall_quality_threshold'] = max(
                    quality_thresholds['overall_quality_threshold'],
                    config['overall_threshold']
                )

            quality_thresholds['monitoring_config']['frequency'] = config.get('monitoring_frequency', 'daily')

        return BackendMoeConfiguration(
            config_type=ConfigurationType.QUALITY_THRESHOLDS,
            component_path='quality.thresholds',
            configuration=quality_thresholds,
            justification=f"Quality thresholds for {context.get('quality_requirements')} quality level",
            confidence=0.9,
            source_requirements=[req.id for req in processed_requirements if req.category == RequirementCategory.QUALITY_REQUIREMENTS],
            validation_criteria={
                'threshold_achievability_check': True,
                'monitoring_infrastructure_check': True,
                'escalation_workflow_validation': True
            }
        )

    async def _generate_workflow_configuration(self,
                                             workflow_mappings: List[WorkflowStageMapping],
                                             context: Dict[str, Any]) -> Optional[BackendMoeConfiguration]:
        """Generate workflow definition configuration"""

        if not workflow_mappings:
            return None

        workflow_definition = {
            'workflow_name': f"{context.get('project_type', 'annotation')}_workflow",
            'domain': context.get('domain'),
            'stages': [],
            'parallel_processing_enabled': True,
            'error_handling': {
                'retry_strategy': 'exponential_backoff',
                'max_retries': 3,
                'fallback_to_human': True
            }
        }

        # Add workflow stages
        for mapping in workflow_mappings:
            stage_config = mapping.backend_moe_workflow_step.copy()
            stage_config['automation_level'] = mapping.automation_level
            stage_config['expert_requirements'] = mapping.expert_requirements
            stage_config['quality_gates'] = mapping.quality_gates

            workflow_definition['stages'].append(stage_config)

        return BackendMoeConfiguration(
            config_type=ConfigurationType.WORKFLOW_DEFINITION,
            component_path='workflows.definitions',
            configuration=workflow_definition,
            justification=f"Workflow definition for {context.get('project_type')} in {context.get('domain')} domain",
            confidence=0.85,
            source_requirements=[mapping.stage_id for mapping in workflow_mappings],
            validation_criteria={
                'workflow_simulation_test': True,
                'stage_dependency_validation': True,
                'resource_availability_check': True
            }
        )

    async def _generate_expert_configuration(self,
                                           processed_requirements: List[ProcessedRequirement],
                                           agent_configurations: List[Dict[str, Any]],
                                           context: Dict[str, Any]) -> Optional[BackendMoeConfiguration]:
        """Generate expert requirements configuration"""

        expert_requirements = {
            'domain': context.get('domain'),
            'required_certifications': [],
            'experience_requirements': {},
            'skill_requirements': [],
            'capacity_planning': {
                'estimated_experts_needed': 5,  # Default
                'peak_capacity_multiplier': 1.5,
                'cross_training_requirements': []
            }
        }

        # Extract expert requirements from processed requirements
        expert_types = set()
        for req in processed_requirements:
            backend_mapping = req.backend_moe_mapping
            if 'required_expert_type' in backend_mapping:
                expert_type = backend_mapping['required_expert_type']
                expert_types.add(expert_type)

        # Configure requirements for each expert type
        domain = context.get('domain', 'general')
        if domain in self.domain_expert_mappings:
            for expert_type in expert_types:
                if expert_type in self.domain_expert_mappings[domain]:
                    expert_requirements['required_certifications'].append(expert_type)
                    expert_requirements['experience_requirements'][expert_type] = {
                        'minimum_years': 2,
                        'relevant_domains': [domain],
                        'certification_level': 'certified'
                    }

        # Estimate capacity needs
        complexity_multiplier = {'low': 1.0, 'medium': 1.5, 'high': 2.0}
        complexity = context.get('complexity_level', 'medium')
        expert_requirements['capacity_planning']['estimated_experts_needed'] = int(
            5 * complexity_multiplier.get(complexity, 1.5)
        )

        return BackendMoeConfiguration(
            config_type=ConfigurationType.EXPERT_REQUIREMENTS,
            component_path='experts.requirements',
            configuration=expert_requirements,
            justification=f"Expert requirements for {domain} domain with {complexity} complexity",
            confidence=0.8,
            source_requirements=[req.id for req in processed_requirements if 'required_expert_type' in req.backend_moe_mapping],
            validation_criteria={
                'expert_marketplace_availability': True,
                'certification_verification': True,
                'capacity_modeling': True
            }
        )

    async def _generate_automation_configuration(self,
                                               workflow_mappings: List[WorkflowStageMapping],
                                               agent_configurations: List[Dict[str, Any]],
                                               context: Dict[str, Any]) -> Optional[BackendMoeConfiguration]:
        """Generate automation levels configuration"""

        automation_config = {
            'domain': context.get('domain'),
            'overall_automation_target': 0.7,  # Default
            'stage_automation_levels': {},
            'confidence_thresholds': {
                'high_automation': 0.9,
                'medium_automation': 0.8,
                'low_automation': 0.7
            },
            'fallback_strategies': {
                'low_confidence': 'human_review',
                'system_error': 'expert_escalation',
                'quality_failure': 'stop_and_review'
            }
        }

        # Set automation levels from workflow mappings
        total_automation = 0
        for mapping in workflow_mappings:
            automation_config['stage_automation_levels'][mapping.stage_id] = mapping.automation_level
            total_automation += mapping.automation_level

        if workflow_mappings:
            automation_config['overall_automation_target'] = total_automation / len(workflow_mappings)

        # Adjust based on context
        automation_preference = context.get('automation_preference', 'balanced')
        if automation_preference == 'high_automation':
            automation_config['overall_automation_target'] *= 1.2
        elif automation_preference == 'human_centric':
            automation_config['overall_automation_target'] *= 0.7

        # Cap automation level
        automation_config['overall_automation_target'] = min(automation_config['overall_automation_target'], 0.9)

        return BackendMoeConfiguration(
            config_type=ConfigurationType.AUTOMATION_LEVELS,
            component_path='automation.levels',
            configuration=automation_config,
            justification=f"Automation configuration for {automation_preference} preference",
            confidence=0.8,
            source_requirements=[mapping.stage_id for mapping in workflow_mappings],
            validation_criteria={
                'automation_performance_testing': True,
                'human_fallback_validation': True,
                'quality_impact_assessment': True
            }
        )

    def _create_configuration_summary(self, configurations: List[BackendMoeConfiguration]) -> Dict[str, Any]:
        """Create summary of generated configurations"""

        summary = {
            'total_configurations': len(configurations),
            'configuration_types': {},
            'average_confidence': 0.0,
            'key_changes': [],
            'validation_requirements': set()
        }

        total_confidence = 0
        for config in configurations:
            config_type = config.config_type.value
            if config_type not in summary['configuration_types']:
                summary['configuration_types'][config_type] = 0
            summary['configuration_types'][config_type] += 1

            total_confidence += config.confidence

            # Collect key changes
            if config.config_type == ConfigurationType.QUALITY_THRESHOLDS:
                quality_config = config.configuration
                if 'overall_quality_threshold' in quality_config:
                    summary['key_changes'].append(
                        f"Quality threshold set to {quality_config['overall_quality_threshold']:.1%}"
                    )

            elif config.config_type == ConfigurationType.ROUTING_RULES:
                routing_config = config.configuration
                if 'expert_routing' in routing_config:
                    expert_count = len(routing_config['expert_routing'])
                    summary['key_changes'].append(f"Expert routing configured for {expert_count} specialist types")

            # Collect validation requirements
            for validation in config.validation_criteria:
                summary['validation_requirements'].add(validation)

        if configurations:
            summary['average_confidence'] = total_confidence / len(configurations)

        summary['validation_requirements'] = list(summary['validation_requirements'])

        return summary

    async def _generate_implementation_recommendations(self,
                                                     configurations: List[BackendMoeConfiguration],
                                                     context: Dict[str, Any]) -> Dict[str, Any]:
        """Generate implementation recommendations"""

        recommendations = {
            'deployment_strategy': 'gradual_rollout',
            'priority_order': [],
            'risk_assessment': {},
            'testing_requirements': [],
            'monitoring_recommendations': [],
            'success_metrics': []
        }

        # Determine deployment priority
        priority_order = [
            ConfigurationType.EXPERT_REQUIREMENTS,
            ConfigurationType.QUALITY_THRESHOLDS,
            ConfigurationType.ROUTING_RULES,
            ConfigurationType.WORKFLOW_DEFINITION,
            ConfigurationType.AUTOMATION_LEVELS
        ]

        recommendations['priority_order'] = [
            config_type.value for config_type in priority_order
            if any(config.config_type == config_type for config in configurations)
        ]

        # Risk assessment
        quality_level = context.get('quality_requirements', 'standard')
        complexity = context.get('complexity_level', 'medium')

        if quality_level == 'premium' or complexity == 'high':
            recommendations['deployment_strategy'] = 'canary_deployment'
            recommendations['risk_assessment']['high_risk_factors'] = [
                'High quality requirements may impact throughput',
                'Complex workflows may require extended testing',
                'Expert availability may be limited'
            ]

        # Testing requirements
        recommendations['testing_requirements'] = [
            'Configuration validation testing',
            'End-to-end workflow testing',
            'Quality threshold validation',
            'Expert routing testing',
            'Load testing with expected volume'
        ]

        # Monitoring recommendations
        recommendations['monitoring_recommendations'] = [
            'Real-time quality metrics monitoring',
            'Expert utilization tracking',
            'Automation success rate monitoring',
            'Workflow completion time tracking',
            'Error rate and escalation monitoring'
        ]

        # Success metrics
        recommendations['success_metrics'] = [
            f"Achieve {quality_level} quality targets",
            'Maintain or improve processing throughput',
            'Expert satisfaction scores > 4.0/5.0',
            'Automation efficiency gains measurable',
            'Client satisfaction improvement'
        ]

        return recommendations

# Example usage and testing
async def test_guideline_analyzer_processor():
    """Test the GuidelineAnalyzer processor"""

    processor = GuidelineAnalyzerProcessor()

    # Test with sample file path (replace with actual file)
    sample_output_path = "/home/anishehta/agenticquality/backend-main/unified_pipeline_results.json"

    try:
        result = await processor.process_guideline_analyzer_output(sample_output_path)

        print("Processing Results:")
        print(f"  - Processed {len(result['processed_requirements'])} requirements")
        print(f"  - Generated {len(result['backend_moe_configurations'])} configurations")
        print(f"  - Configuration types: {list(result['configuration_summary']['configuration_types'].keys())}")
        print(f"  - Average confidence: {result['configuration_summary']['average_confidence']:.2f}")

        # Show sample configuration
        if result['backend_moe_configurations']:
            sample_config = result['backend_moe_configurations'][0]
            print(f"\nSample Configuration ({sample_config['config_type']}):")
            print(f"  - Component: {sample_config['component_path']}")
            print(f"  - Justification: {sample_config['justification']}")
            print(f"  - Confidence: {sample_config['confidence']:.2f}")

    except Exception as e:
        print(f"Test failed: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_guideline_analyzer_processor())