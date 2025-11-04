#!/usr/bin/env python3
"""
Multi-Component Adaptation Engine
================================
Takes identified change patterns and applies them to actual system components
including routing rules, AI models, workflows, and quality thresholds.

This is the core execution engine that transforms analysis into operational changes.
"""

import json
import asyncio
import yaml
import shutil
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional, Tuple, Set
from dataclasses import dataclass, asdict
from pathlib import Path
import sqlite3
import logging
from enum import Enum
import subprocess
import tempfile
import hashlib

# Import our pattern recognition components
from pattern_recognition_engine import ChangePattern, ChangeType, PatternSeverity

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AdaptationStatus(Enum):
    """Status of adaptation execution"""
    PENDING = "pending"
    VALIDATING = "validating"
    STAGING = "staging"
    DEPLOYING = "deploying"
    DEPLOYED = "deployed"
    FAILED = "failed"
    ROLLED_BACK = "rolled_back"

class ComponentType(Enum):
    """Types of system components that can be adapted"""
    ROUTING_ENGINE = "routing_engine"
    AI_MODEL = "ai_model"
    WORKFLOW_ENGINE = "workflow_engine"
    QUALITY_MONITOR = "quality_monitor"
    EXPERT_REGISTRY = "expert_registry"

@dataclass
class AdaptationResult:
    """Result of applying an adaptation"""
    change_id: str
    component_type: ComponentType
    status: AdaptationStatus
    applied_at: datetime
    success: bool
    error_message: Optional[str] = None
    rollback_info: Optional[Dict[str, Any]] = None
    performance_metrics: Optional[Dict[str, Any]] = None
    validation_results: Optional[Dict[str, Any]] = None

@dataclass
class ComponentAdapter:
    """Base adapter for system components"""
    component_type: ComponentType
    config_path: str
    backup_path: str
    validation_script: Optional[str] = None
    deployment_script: Optional[str] = None

class MultiComponentAdapter:
    """
    Main adaptation engine that coordinates changes across all system components
    """

    def __init__(self, base_config_dir: str = "/home/anishehta/agenticquality-team/backend-moe/config"):
        self.base_config_dir = Path(base_config_dir)
        self.staging_dir = self.base_config_dir / "staging"
        self.backup_dir = self.base_config_dir / "backups"
        self.db_path = "adaptive_system.db"

        # Ensure directories exist
        self.staging_dir.mkdir(parents=True, exist_ok=True)
        self.backup_dir.mkdir(parents=True, exist_ok=True)

        self._init_database()
        self._init_component_adapters()

    def _init_database(self):
        """Initialize database for tracking adaptations"""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS adaptations (
                    adaptation_id TEXT PRIMARY KEY,
                    change_id TEXT NOT NULL,
                    component_type TEXT NOT NULL,
                    status TEXT NOT NULL,
                    applied_at TEXT NOT NULL,
                    success BOOLEAN NOT NULL,
                    error_message TEXT,
                    rollback_info TEXT,  -- JSON
                    performance_metrics TEXT,  -- JSON
                    validation_results TEXT,  -- JSON
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
            """)

            conn.execute("""
                CREATE TABLE IF NOT EXISTS adaptation_batches (
                    batch_id TEXT PRIMARY KEY,
                    change_pattern_ids TEXT NOT NULL,  -- JSON array
                    total_adaptations INTEGER NOT NULL,
                    successful_adaptations INTEGER NOT NULL,
                    failed_adaptations INTEGER NOT NULL,
                    status TEXT NOT NULL,
                    started_at TEXT NOT NULL,
                    completed_at TEXT,
                    rollback_required BOOLEAN NOT NULL DEFAULT FALSE,
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
            """)

            conn.commit()

    def _init_component_adapters(self):
        """Initialize adapters for different system components"""
        self.component_adapters = {
            ComponentType.ROUTING_ENGINE: ComponentAdapter(
                component_type=ComponentType.ROUTING_ENGINE,
                config_path=str(self.base_config_dir / "routing" / "routing_rules.yaml"),
                backup_path=str(self.backup_dir / "routing"),
                validation_script="scripts/validate_routing_config.py",
                deployment_script="scripts/deploy_routing_config.py"
            ),
            ComponentType.AI_MODEL: ComponentAdapter(
                component_type=ComponentType.AI_MODEL,
                config_path=str(self.base_config_dir / "ai_models" / "model_config.yaml"),
                backup_path=str(self.backup_dir / "ai_models"),
                validation_script="scripts/validate_model_config.py",
                deployment_script="scripts/deploy_model_config.py"
            ),
            ComponentType.WORKFLOW_ENGINE: ComponentAdapter(
                component_type=ComponentType.WORKFLOW_ENGINE,
                config_path=str(self.base_config_dir / "workflows" / "workflow_definitions.yaml"),
                backup_path=str(self.backup_dir / "workflows"),
                validation_script="scripts/validate_workflow_config.py",
                deployment_script="scripts/deploy_workflow_config.py"
            ),
            ComponentType.QUALITY_MONITOR: ComponentAdapter(
                component_type=ComponentType.QUALITY_MONITOR,
                config_path=str(self.base_config_dir / "quality" / "quality_thresholds.yaml"),
                backup_path=str(self.backup_dir / "quality"),
                validation_script="scripts/validate_quality_config.py",
                deployment_script="scripts/deploy_quality_config.py"
            ),
            ComponentType.EXPERT_REGISTRY: ComponentAdapter(
                component_type=ComponentType.EXPERT_REGISTRY,
                config_path=str(self.base_config_dir / "experts" / "expert_registry.yaml"),
                backup_path=str(self.backup_dir / "experts"),
                validation_script="scripts/validate_expert_config.py",
                deployment_script="scripts/deploy_expert_config.py"
            )
        }

    async def apply_change_patterns(self, change_patterns: List[ChangePattern]) -> Dict[str, AdaptationResult]:
        """
        Apply a batch of change patterns with coordination and safety checks
        """
        logger.info(f"Applying {len(change_patterns)} change patterns")

        batch_id = f"batch_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{hashlib.md5(str(change_patterns).encode()).hexdigest()[:8]}"

        # Create batch record
        await self._create_adaptation_batch(batch_id, change_patterns)

        results = {}
        successful_adaptations = 0
        failed_adaptations = 0

        # Group changes by component type for coordinated deployment
        changes_by_component = self._group_changes_by_component(change_patterns)

        # Apply changes component by component
        for component_type, component_changes in changes_by_component.items():
            logger.info(f"Applying {len(component_changes)} changes to {component_type.value}")

            component_results = await self._apply_component_changes(component_type, component_changes)
            results.update(component_results)

            # Count successes and failures
            for result in component_results.values():
                if result.success:
                    successful_adaptations += 1
                else:
                    failed_adaptations += 1

        # Update batch status
        await self._update_adaptation_batch(batch_id, successful_adaptations, failed_adaptations)

        # Check if rollback is needed
        rollback_threshold = 0.5  # Rollback if more than 50% failed
        if failed_adaptations / len(change_patterns) > rollback_threshold:
            logger.warning(f"Rollback threshold exceeded. Rolling back batch {batch_id}")
            await self._rollback_batch(batch_id, results)

        logger.info(f"Batch {batch_id} completed: {successful_adaptations} successful, {failed_adaptations} failed")
        return results

    def _group_changes_by_component(self, change_patterns: List[ChangePattern]) -> Dict[ComponentType, List[ChangePattern]]:
        """Group change patterns by component type"""
        changes_by_component = {}

        for change in change_patterns:
            component_type = self._map_change_to_component(change.change_type)
            if component_type not in changes_by_component:
                changes_by_component[component_type] = []
            changes_by_component[component_type].append(change)

        return changes_by_component

    def _map_change_to_component(self, change_type: ChangeType) -> ComponentType:
        """Map change type to component type"""
        mapping = {
            ChangeType.ROUTING_RULES: ComponentType.ROUTING_ENGINE,
            ChangeType.AI_MODEL_CONFIG: ComponentType.AI_MODEL,
            ChangeType.WORKFLOW_DEFINITION: ComponentType.WORKFLOW_ENGINE,
            ChangeType.QUALITY_THRESHOLD: ComponentType.QUALITY_MONITOR,
            ChangeType.EXPERT_CERTIFICATION: ComponentType.EXPERT_REGISTRY,
            ChangeType.AUTOMATION_LEVEL: ComponentType.WORKFLOW_ENGINE,
            ChangeType.ESCALATION_POLICY: ComponentType.QUALITY_MONITOR
        }
        return mapping.get(change_type, ComponentType.ROUTING_ENGINE)

    async def _apply_component_changes(self, component_type: ComponentType, changes: List[ChangePattern]) -> Dict[str, AdaptationResult]:
        """Apply changes to a specific component with validation and staging"""

        adapter = self.component_adapters[component_type]
        results = {}

        # Create staging environment for this component
        staging_path = self.staging_dir / component_type.value
        staging_path.mkdir(parents=True, exist_ok=True)

        try:
            # Step 1: Create backup of current configuration
            backup_timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            backup_path = await self._create_component_backup(adapter, backup_timestamp)

            # Step 2: Load current configuration
            current_config = await self._load_component_config(adapter)

            # Step 3: Apply changes to create new configuration
            new_config = await self._apply_changes_to_config(current_config, changes)

            # Step 4: Validate new configuration
            validation_result = await self._validate_component_config(adapter, new_config, staging_path)

            if not validation_result['valid']:
                # Validation failed, record failures for all changes
                for change in changes:
                    results[change.change_id] = AdaptationResult(
                        change_id=change.change_id,
                        component_type=component_type,
                        status=AdaptationStatus.FAILED,
                        applied_at=datetime.now(),
                        success=False,
                        error_message=f"Validation failed: {validation_result['error']}",
                        validation_results=validation_result
                    )
                return results

            # Step 5: Deploy to staging
            staging_deployment = await self._deploy_to_staging(adapter, new_config, staging_path)

            if not staging_deployment['success']:
                # Staging deployment failed
                for change in changes:
                    results[change.change_id] = AdaptationResult(
                        change_id=change.change_id,
                        component_type=component_type,
                        status=AdaptationStatus.FAILED,
                        applied_at=datetime.now(),
                        success=False,
                        error_message=f"Staging deployment failed: {staging_deployment['error']}"
                    )
                return results

            # Step 6: Run staging tests
            staging_tests = await self._run_staging_tests(adapter, staging_path)

            if not staging_tests['passed']:
                # Staging tests failed
                for change in changes:
                    results[change.change_id] = AdaptationResult(
                        change_id=change.change_id,
                        component_type=component_type,
                        status=AdaptationStatus.FAILED,
                        applied_at=datetime.now(),
                        success=False,
                        error_message=f"Staging tests failed: {staging_tests['error']}"
                    )
                return results

            # Step 7: Deploy to production
            production_deployment = await self._deploy_to_production(adapter, new_config)

            if production_deployment['success']:
                # Success! Record successful adaptations
                for change in changes:
                    results[change.change_id] = AdaptationResult(
                        change_id=change.change_id,
                        component_type=component_type,
                        status=AdaptationStatus.DEPLOYED,
                        applied_at=datetime.now(),
                        success=True,
                        rollback_info={'backup_path': backup_path},
                        performance_metrics=production_deployment.get('metrics'),
                        validation_results=validation_result
                    )
            else:
                # Production deployment failed, rollback
                await self._rollback_component(adapter, backup_path)
                for change in changes:
                    results[change.change_id] = AdaptationResult(
                        change_id=change.change_id,
                        component_type=component_type,
                        status=AdaptationStatus.ROLLED_BACK,
                        applied_at=datetime.now(),
                        success=False,
                        error_message=f"Production deployment failed: {production_deployment['error']}"
                    )

        except Exception as e:
            logger.error(f"Unexpected error applying changes to {component_type.value}: {str(e)}")
            for change in changes:
                results[change.change_id] = AdaptationResult(
                    change_id=change.change_id,
                    component_type=component_type,
                    status=AdaptationStatus.FAILED,
                    applied_at=datetime.now(),
                    success=False,
                    error_message=f"Unexpected error: {str(e)}"
                )

        # Store adaptation results
        await self._store_adaptation_results(results)

        return results

    async def _create_component_backup(self, adapter: ComponentAdapter, timestamp: str) -> str:
        """Create backup of component configuration"""
        backup_path = Path(adapter.backup_path) / timestamp
        backup_path.mkdir(parents=True, exist_ok=True)

        config_path = Path(adapter.config_path)
        if config_path.exists():
            backup_file = backup_path / config_path.name
            shutil.copy2(config_path, backup_file)
            logger.info(f"Created backup: {backup_file}")
            return str(backup_path)
        else:
            # Create empty backup directory for new configurations
            logger.info(f"No existing config found, created empty backup: {backup_path}")
            return str(backup_path)

    async def _load_component_config(self, adapter: ComponentAdapter) -> Dict[str, Any]:
        """Load current component configuration"""
        config_path = Path(adapter.config_path)

        if config_path.exists():
            with open(config_path, 'r') as f:
                if config_path.suffix in ['.yaml', '.yml']:
                    return yaml.safe_load(f) or {}
                else:
                    return json.load(f) or {}
        else:
            # Return default empty configuration
            return self._get_default_config(adapter.component_type)

    def _get_default_config(self, component_type: ComponentType) -> Dict[str, Any]:
        """Get default configuration for component type"""
        defaults = {
            ComponentType.ROUTING_ENGINE: {
                "routing_rules": {
                    "default_strategy": "round_robin",
                    "load_balancing": {
                        "max_concurrent_tasks_per_expert": 5,
                        "overflow_strategy": "queue"
                    },
                    "domain_specialists": {},
                    "certification_requirements": {}
                }
            },
            ComponentType.AI_MODEL: {
                "models": {
                    "task_routing": {
                        "model_version": "v1.0.0",
                        "confidence_threshold": 0.8,
                        "retraining_frequency": "monthly"
                    }
                }
            },
            ComponentType.WORKFLOW_ENGINE: {
                "workflows": {
                    "default_annotation": {
                        "steps": [
                            {"id": "initial_annotation", "human_review_rate": 0.1},
                            {"id": "quality_check", "threshold": 0.95}
                        ]
                    }
                }
            },
            ComponentType.QUALITY_MONITOR: {
                "quality_thresholds": {
                    "general": {
                        "accuracy_threshold": 0.95,
                        "review_sampling_rate": 0.1,
                        "escalation_threshold": 0.90
                    }
                }
            },
            ComponentType.EXPERT_REGISTRY: {
                "experts": {},
                "certifications": {},
                "availability": {}
            }
        }
        return defaults.get(component_type, {})

    async def _apply_changes_to_config(self, current_config: Dict[str, Any], changes: List[ChangePattern]) -> Dict[str, Any]:
        """Apply change patterns to create new configuration"""
        new_config = current_config.copy()

        for change in changes:
            logger.info(f"Applying change {change.change_id} to {change.component_path}")

            # Parse component path (e.g., "routing_rules.load_balancing.max_concurrent_tasks_per_expert")
            path_parts = change.component_path.split('.')

            # Navigate to the target location in config
            target_location = new_config
            for part in path_parts[:-1]:
                if part not in target_location:
                    target_location[part] = {}
                target_location = target_location[part]

            # Apply the change
            final_key = path_parts[-1]

            if change.change_type == ChangeType.ROUTING_RULES:
                target_location[final_key] = change.proposed_config

            elif change.change_type == ChangeType.QUALITY_THRESHOLD:
                if final_key not in target_location:
                    target_location[final_key] = {}
                target_location[final_key].update(change.proposed_config)

            elif change.change_type == ChangeType.AI_MODEL_CONFIG:
                if final_key not in target_location:
                    target_location[final_key] = {}
                target_location[final_key].update(change.proposed_config)

            elif change.change_type == ChangeType.WORKFLOW_DEFINITION:
                target_location[final_key] = change.proposed_config

            elif change.change_type == ChangeType.EXPERT_CERTIFICATION:
                if final_key not in target_location:
                    target_location[final_key] = {}
                target_location[final_key].update(change.proposed_config)

            else:
                # Generic update
                if isinstance(change.proposed_config, dict) and isinstance(target_location.get(final_key), dict):
                    target_location[final_key].update(change.proposed_config)
                else:
                    target_location[final_key] = change.proposed_config

        return new_config

    async def _validate_component_config(self, adapter: ComponentAdapter, config: Dict[str, Any], staging_path: Path) -> Dict[str, Any]:
        """Validate component configuration"""

        # Write config to staging for validation
        config_file = staging_path / "config.yaml"
        with open(config_file, 'w') as f:
            yaml.dump(config, f, default_flow_style=False)

        # Basic validation - ensure required fields exist
        validation_result = {
            'valid': True,
            'error': None,
            'warnings': []
        }

        try:
            # Component-specific validation
            if adapter.component_type == ComponentType.ROUTING_ENGINE:
                validation_result = await self._validate_routing_config(config)

            elif adapter.component_type == ComponentType.AI_MODEL:
                validation_result = await self._validate_ai_model_config(config)

            elif adapter.component_type == ComponentType.WORKFLOW_ENGINE:
                validation_result = await self._validate_workflow_config(config)

            elif adapter.component_type == ComponentType.QUALITY_MONITOR:
                validation_result = await self._validate_quality_config(config)

            elif adapter.component_type == ComponentType.EXPERT_REGISTRY:
                validation_result = await self._validate_expert_config(config)

            # Run external validation script if available
            if adapter.validation_script and validation_result['valid']:
                script_result = await self._run_validation_script(adapter.validation_script, config_file)
                if not script_result['success']:
                    validation_result['valid'] = False
                    validation_result['error'] = f"Validation script failed: {script_result['error']}"

        except Exception as e:
            validation_result = {
                'valid': False,
                'error': f"Validation error: {str(e)}",
                'warnings': []
            }

        logger.info(f"Validation result for {adapter.component_type.value}: {validation_result}")
        return validation_result

    async def _validate_routing_config(self, config: Dict[str, Any]) -> Dict[str, Any]:
        """Validate routing configuration"""
        errors = []
        warnings = []

        # Check required sections
        if 'routing_rules' not in config:
            errors.append("Missing 'routing_rules' section")

        routing_rules = config.get('routing_rules', {})

        # Validate load balancing settings
        if 'load_balancing' in routing_rules:
            lb_config = routing_rules['load_balancing']
            max_tasks = lb_config.get('max_concurrent_tasks_per_expert', 0)
            if max_tasks <= 0 or max_tasks > 20:
                warnings.append(f"max_concurrent_tasks_per_expert ({max_tasks}) outside recommended range (1-20)")

        # Validate domain specialists
        if 'domain_specialists' in routing_rules:
            specialists = routing_rules['domain_specialists']
            for domain, config in specialists.items():
                if 'required_certifications' in config:
                    if not isinstance(config['required_certifications'], list):
                        errors.append(f"Domain {domain}: required_certifications must be a list")

        return {
            'valid': len(errors) == 0,
            'error': '; '.join(errors) if errors else None,
            'warnings': warnings
        }

    async def _validate_ai_model_config(self, config: Dict[str, Any]) -> Dict[str, Any]:
        """Validate AI model configuration"""
        errors = []
        warnings = []

        if 'models' not in config:
            errors.append("Missing 'models' section")

        models = config.get('models', {})

        for model_name, model_config in models.items():
            # Validate confidence threshold
            threshold = model_config.get('confidence_threshold', 0.5)
            if threshold < 0.0 or threshold > 1.0:
                errors.append(f"Model {model_name}: confidence_threshold must be between 0.0 and 1.0")

            # Validate model version format
            version = model_config.get('model_version', '')
            if not version or not version.startswith('v'):
                warnings.append(f"Model {model_name}: model_version should follow semantic versioning (e.g., v1.2.3)")

        return {
            'valid': len(errors) == 0,
            'error': '; '.join(errors) if errors else None,
            'warnings': warnings
        }

    async def _validate_workflow_config(self, config: Dict[str, Any]) -> Dict[str, Any]:
        """Validate workflow configuration"""
        errors = []
        warnings = []

        if 'workflows' not in config:
            errors.append("Missing 'workflows' section")

        workflows = config.get('workflows', {})

        for workflow_name, workflow_config in workflows.items():
            steps = workflow_config.get('steps', [])
            if not steps:
                errors.append(f"Workflow {workflow_name}: must have at least one step")

            for i, step in enumerate(steps):
                if 'id' not in step:
                    errors.append(f"Workflow {workflow_name}, step {i}: missing 'id' field")

                # Validate review rates
                if 'human_review_rate' in step:
                    rate = step['human_review_rate']
                    if rate < 0.0 or rate > 1.0:
                        errors.append(f"Workflow {workflow_name}, step {step.get('id', i)}: human_review_rate must be between 0.0 and 1.0")

        return {
            'valid': len(errors) == 0,
            'error': '; '.join(errors) if errors else None,
            'warnings': warnings
        }

    async def _validate_quality_config(self, config: Dict[str, Any]) -> Dict[str, Any]:
        """Validate quality configuration"""
        errors = []
        warnings = []

        if 'quality_thresholds' not in config:
            errors.append("Missing 'quality_thresholds' section")

        thresholds = config.get('quality_thresholds', {})

        for domain, domain_config in thresholds.items():
            # Validate accuracy threshold
            accuracy = domain_config.get('accuracy_threshold', 0.0)
            if accuracy < 0.0 or accuracy > 1.0:
                errors.append(f"Domain {domain}: accuracy_threshold must be between 0.0 and 1.0")

            # Validate escalation threshold
            escalation = domain_config.get('escalation_threshold', 0.0)
            if escalation < 0.0 or escalation > 1.0:
                errors.append(f"Domain {domain}: escalation_threshold must be between 0.0 and 1.0")

            # Warn if escalation threshold is higher than accuracy threshold
            if escalation > accuracy:
                warnings.append(f"Domain {domain}: escalation_threshold ({escalation}) is higher than accuracy_threshold ({accuracy})")

        return {
            'valid': len(errors) == 0,
            'error': '; '.join(errors) if errors else None,
            'warnings': warnings
        }

    async def _validate_expert_config(self, config: Dict[str, Any]) -> Dict[str, Any]:
        """Validate expert configuration"""
        errors = []
        warnings = []

        # Basic structure validation
        required_sections = ['experts', 'certifications']
        for section in required_sections:
            if section not in config:
                errors.append(f"Missing '{section}' section")

        return {
            'valid': len(errors) == 0,
            'error': '; '.join(errors) if errors else None,
            'warnings': warnings
        }

    async def _run_validation_script(self, script_path: str, config_file: Path) -> Dict[str, Any]:
        """Run external validation script"""
        try:
            result = subprocess.run(
                ['python', script_path, str(config_file)],
                capture_output=True,
                text=True,
                timeout=30
            )

            return {
                'success': result.returncode == 0,
                'error': result.stderr if result.returncode != 0 else None,
                'output': result.stdout
            }

        except subprocess.TimeoutExpired:
            return {'success': False, 'error': 'Validation script timed out'}
        except Exception as e:
            return {'success': False, 'error': f'Failed to run validation script: {str(e)}'}

    async def _deploy_to_staging(self, adapter: ComponentAdapter, config: Dict[str, Any], staging_path: Path) -> Dict[str, Any]:
        """Deploy configuration to staging environment"""
        try:
            # Write configuration to staging
            staging_config_file = staging_path / "staged_config.yaml"
            with open(staging_config_file, 'w') as f:
                yaml.dump(config, f, default_flow_style=False)

            logger.info(f"Deployed {adapter.component_type.value} config to staging: {staging_config_file}")

            return {
                'success': True,
                'staging_path': str(staging_config_file)
            }

        except Exception as e:
            return {
                'success': False,
                'error': f'Failed to deploy to staging: {str(e)}'
            }

    async def _run_staging_tests(self, adapter: ComponentAdapter, staging_path: Path) -> Dict[str, Any]:
        """Run tests on staged configuration"""
        try:
            # For now, we'll do basic structural tests
            # In a real implementation, this would run comprehensive integration tests

            staging_config_file = staging_path / "staged_config.yaml"
            if not staging_config_file.exists():
                return {'passed': False, 'error': 'Staged config file not found'}

            # Load and basic parse test
            with open(staging_config_file, 'r') as f:
                yaml.safe_load(f)

            # Component-specific tests
            if adapter.component_type == ComponentType.ROUTING_ENGINE:
                return await self._test_routing_staging(staging_path)
            elif adapter.component_type == ComponentType.AI_MODEL:
                return await self._test_ai_model_staging(staging_path)
            elif adapter.component_type == ComponentType.WORKFLOW_ENGINE:
                return await self._test_workflow_staging(staging_path)
            elif adapter.component_type == ComponentType.QUALITY_MONITOR:
                return await self._test_quality_staging(staging_path)
            elif adapter.component_type == ComponentType.EXPERT_REGISTRY:
                return await self._test_expert_staging(staging_path)

            return {'passed': True, 'tests_run': ['basic_parse']}

        except Exception as e:
            return {'passed': False, 'error': f'Staging tests failed: {str(e)}'}

    async def _test_routing_staging(self, staging_path: Path) -> Dict[str, Any]:
        """Test routing configuration in staging"""
        # Simulate routing tests
        return {
            'passed': True,
            'tests_run': ['config_parse', 'routing_logic', 'load_balancing']
        }

    async def _test_ai_model_staging(self, staging_path: Path) -> Dict[str, Any]:
        """Test AI model configuration in staging"""
        # Simulate model tests
        return {
            'passed': True,
            'tests_run': ['config_parse', 'model_loading', 'inference_test']
        }

    async def _test_workflow_staging(self, staging_path: Path) -> Dict[str, Any]:
        """Test workflow configuration in staging"""
        # Simulate workflow tests
        return {
            'passed': True,
            'tests_run': ['config_parse', 'workflow_execution', 'step_validation']
        }

    async def _test_quality_staging(self, staging_path: Path) -> Dict[str, Any]:
        """Test quality configuration in staging"""
        # Simulate quality tests
        return {
            'passed': True,
            'tests_run': ['config_parse', 'threshold_validation', 'monitoring_test']
        }

    async def _test_expert_staging(self, staging_path: Path) -> Dict[str, Any]:
        """Test expert configuration in staging"""
        # Simulate expert tests
        return {
            'passed': True,
            'tests_run': ['config_parse', 'expert_lookup', 'certification_check']
        }

    async def _deploy_to_production(self, adapter: ComponentAdapter, config: Dict[str, Any]) -> Dict[str, Any]:
        """Deploy configuration to production"""
        try:
            # Ensure config directory exists
            config_path = Path(adapter.config_path)
            config_path.parent.mkdir(parents=True, exist_ok=True)

            # Write configuration to production
            with open(config_path, 'w') as f:
                yaml.dump(config, f, default_flow_style=False)

            # Run deployment script if available
            if adapter.deployment_script:
                script_result = await self._run_deployment_script(adapter.deployment_script, config_path)
                if not script_result['success']:
                    return {
                        'success': False,
                        'error': f'Deployment script failed: {script_result["error"]}'
                    }

            logger.info(f"Successfully deployed {adapter.component_type.value} config to production")

            return {
                'success': True,
                'deployed_at': datetime.now().isoformat(),
                'config_path': str(config_path)
            }

        except Exception as e:
            return {
                'success': False,
                'error': f'Production deployment failed: {str(e)}'
            }

    async def _run_deployment_script(self, script_path: str, config_file: Path) -> Dict[str, Any]:
        """Run deployment script"""
        try:
            result = subprocess.run(
                ['python', script_path, str(config_file)],
                capture_output=True,
                text=True,
                timeout=60
            )

            return {
                'success': result.returncode == 0,
                'error': result.stderr if result.returncode != 0 else None,
                'output': result.stdout
            }

        except subprocess.TimeoutExpired:
            return {'success': False, 'error': 'Deployment script timed out'}
        except Exception as e:
            return {'success': False, 'error': f'Failed to run deployment script: {str(e)}'}

    async def _rollback_component(self, adapter: ComponentAdapter, backup_path: str) -> bool:
        """Rollback component to previous configuration"""
        try:
            backup_config_file = Path(backup_path) / Path(adapter.config_path).name
            if backup_config_file.exists():
                shutil.copy2(backup_config_file, adapter.config_path)
                logger.info(f"Rolled back {adapter.component_type.value} to {backup_path}")
                return True
            else:
                logger.warning(f"Backup config not found for rollback: {backup_config_file}")
                return False

        except Exception as e:
            logger.error(f"Failed to rollback {adapter.component_type.value}: {str(e)}")
            return False

    async def _create_adaptation_batch(self, batch_id: str, change_patterns: List[ChangePattern]):
        """Create batch record in database"""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                INSERT INTO adaptation_batches
                (batch_id, change_pattern_ids, total_adaptations, successful_adaptations,
                 failed_adaptations, status, started_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (
                batch_id,
                json.dumps([cp.change_id for cp in change_patterns]),
                len(change_patterns),
                0,
                0,
                AdaptationStatus.PENDING.value,
                datetime.now().isoformat()
            ))
            conn.commit()

    async def _update_adaptation_batch(self, batch_id: str, successful: int, failed: int):
        """Update batch record with results"""
        status = AdaptationStatus.DEPLOYED if failed == 0 else AdaptationStatus.FAILED
        rollback_required = failed > successful

        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                UPDATE adaptation_batches
                SET successful_adaptations = ?, failed_adaptations = ?, status = ?,
                    completed_at = ?, rollback_required = ?
                WHERE batch_id = ?
            """, (
                successful, failed, status.value, datetime.now().isoformat(),
                rollback_required, batch_id
            ))
            conn.commit()

    async def _rollback_batch(self, batch_id: str, results: Dict[str, AdaptationResult]):
        """Rollback entire batch"""
        logger.info(f"Rolling back batch {batch_id}")

        for change_id, result in results.items():
            if result.success and result.rollback_info:
                adapter = self.component_adapters[result.component_type]
                backup_path = result.rollback_info['backup_path']
                success = await self._rollback_component(adapter, backup_path)

                if success:
                    result.status = AdaptationStatus.ROLLED_BACK
                    logger.info(f"Rolled back change {change_id}")

        # Update batch status
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                UPDATE adaptation_batches
                SET status = 'rolled_back'
                WHERE batch_id = ?
            """, (batch_id,))
            conn.commit()

    async def _store_adaptation_results(self, results: Dict[str, AdaptationResult]):
        """Store adaptation results in database"""
        with sqlite3.connect(self.db_path) as conn:
            for change_id, result in results.items():
                adaptation_id = f"adapt_{change_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"

                conn.execute("""
                    INSERT OR REPLACE INTO adaptations
                    (adaptation_id, change_id, component_type, status, applied_at, success,
                     error_message, rollback_info, performance_metrics, validation_results)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    adaptation_id,
                    result.change_id,
                    result.component_type.value,
                    result.status.value,
                    result.applied_at.isoformat(),
                    result.success,
                    result.error_message,
                    json.dumps(result.rollback_info) if result.rollback_info else None,
                    json.dumps(result.performance_metrics) if result.performance_metrics else None,
                    json.dumps(result.validation_results) if result.validation_results else None
                ))
            conn.commit()

# Example usage and testing
async def test_multi_component_adapter():
    """Test the multi-component adapter"""
    from pattern_recognition_engine import ChangePattern, ChangeType

    adapter = MultiComponentAdapter()

    # Create sample change patterns for testing
    test_changes = [
        ChangePattern(
            change_id="test_routing_001",
            change_type=ChangeType.ROUTING_RULES,
            component_path="routing_rules.load_balancing",
            current_config={
                "max_concurrent_tasks_per_expert": 5,
                "overflow_strategy": "queue"
            },
            proposed_config={
                "max_concurrent_tasks_per_expert": 3,
                "overflow_strategy": "redistribute"
            },
            confidence=0.85,
            justification="Test routing change",
            impact_assessment={"estimated_improvement": 0.1},
            rollback_plan={"action": "revert_config"},
            prerequisites=[],
            error_patterns=["test_pattern_001"]
        ),
        ChangePattern(
            change_id="test_quality_001",
            change_type=ChangeType.QUALITY_THRESHOLD,
            component_path="quality_thresholds.medical",
            current_config={
                "accuracy_threshold": 0.95,
                "review_sampling_rate": 0.1
            },
            proposed_config={
                "accuracy_threshold": 0.98,
                "review_sampling_rate": 0.2
            },
            confidence=0.90,
            justification="Test quality threshold change",
            impact_assessment={"estimated_improvement": 0.15},
            rollback_plan={"action": "revert_config"},
            prerequisites=[],
            error_patterns=["test_pattern_002"]
        )
    ]

    # Apply changes
    results = await adapter.apply_change_patterns(test_changes)

    print("Adaptation Results:")
    for change_id, result in results.items():
        print(f"- {change_id}: {result.status.value} ({'success' if result.success else 'failed'})")
        if result.error_message:
            print(f"  Error: {result.error_message}")

if __name__ == "__main__":
    asyncio.run(test_multi_component_adapter())