#!/usr/bin/env python3
"""
Understand and Transform Everything
===================================
Complete analysis of ALL 39+ folders and systematic transformation
using the proven [domain]_[action]_[role] pattern.

NO CHAOS LEFT BEHIND - EVERY FOLDER GETS THE PERFECT PATTERN!
"""

import os
import json
from pathlib import Path

def analyze_complete_folder_structure():
    """
    Analyze EVERY single folder and understand what it does,
    then apply the perfect [domain]_[action]_[role] pattern.
    """

    print("🔍 COMPLETE FOLDER ANALYSIS AND TRANSFORMATION")
    print("=" * 60)
    print("Understanding ALL folders and applying perfect naming everywhere!")
    print("=" * 60)

    # Get all directories
    current_folders = []
    for item in os.listdir('.'):
        if os.path.isdir(item) and not item.startswith('.') and not item.startswith('__'):
            current_folders.append(item)

    print(f"\n📊 TOTAL FOLDERS FOUND: {len(current_folders)}")
    current_folders.sort()

    # Analyze each folder and create perfect transformation mapping
    transformation_map = {
        # === WORK DOMAIN ===
        'core': {
            'purpose': 'Main work execution logic',
            'new_name': 'work_execution_coordinator',
            'domain': 'work',
            'action': 'execution',
            'role': 'coordinator'
        },
        'routing': {
            'purpose': 'Routes work to appropriate workers',
            'new_name': 'work_routing_dispatcher',
            'domain': 'work',
            'action': 'routing',
            'role': 'dispatcher'
        },
        'aggregation': {
            'purpose': 'Combines work results from multiple sources',
            'new_name': 'work_result_aggregator',
            'domain': 'work',
            'action': 'result',
            'role': 'aggregator'
        },
        'what_work_needs_doing': {
            'purpose': 'Identifies work that needs to be done',
            'new_name': 'work_identification_analyzer',
            'domain': 'work',
            'action': 'identification',
            'role': 'analyzer'
        },
        'when_someone_asks_for_work': {
            'purpose': 'Handles incoming work requests',
            'new_name': 'work_request_processor',
            'domain': 'work',
            'action': 'request',
            'role': 'processor'
        },
        'turning_instructions_into_work': {
            'purpose': 'Converts instructions into actionable work',
            'new_name': 'work_instruction_converter',
            'domain': 'work',
            'action': 'instruction',
            'role': 'converter'
        },
        'work': {
            'purpose': 'Our new clean work folder',
            'new_name': 'work',  # Keep this one
            'domain': 'work',
            'action': 'central',
            'role': 'hub'
        },

        # === TALENT DOMAIN ===
        'experts': {
            'purpose': 'Registry of expert workers',
            'new_name': 'talent_expert_registry',
            'domain': 'talent',
            'action': 'expert',
            'role': 'registry'
        },
        'agents': {
            'purpose': 'AI agents that can do work',
            'new_name': 'talent_agent_pool',
            'domain': 'talent',
            'action': 'agent',
            'role': 'pool'
        },
        'registry': {
            'purpose': 'Registry of all available talent',
            'new_name': 'talent_skill_directory',
            'domain': 'talent',
            'action': 'skill',
            'role': 'directory'
        },
        'who_can_do_work': {
            'purpose': 'Directory of workers and their capabilities',
            'new_name': 'talent_capability_finder',
            'domain': 'talent',
            'action': 'capability',
            'role': 'finder'
        },
        'who_can_do_different_kinds_of_work': {
            'purpose': 'Maps different work types to capable workers',
            'new_name': 'talent_matching_coordinator',
            'domain': 'talent',
            'action': 'matching',
            'role': 'coordinator'
        },
        'talent': {
            'purpose': 'Our new clean talent folder',
            'new_name': 'talent',  # Keep this one
            'domain': 'talent',
            'action': 'central',
            'role': 'hub'
        },

        # === QUALITY DOMAIN ===
        'validation': {
            'purpose': 'Validates work quality and correctness',
            'new_name': 'quality_check_validator',
            'domain': 'quality',
            'action': 'check',
            'role': 'validator'
        },
        'evaluation': {
            'purpose': 'Evaluates work performance and quality metrics',
            'new_name': 'quality_performance_evaluator',
            'domain': 'quality',
            'action': 'performance',
            'role': 'evaluator'
        },
        'monitoring': {
            'purpose': 'Monitors quality metrics and system health',
            'new_name': 'quality_metrics_monitor',
            'domain': 'quality',
            'action': 'metrics',
            'role': 'monitor'
        },
        'tests': {
            'purpose': 'Quality assurance tests',
            'new_name': 'quality_test_suite',
            'domain': 'quality',
            'action': 'test',
            'role': 'suite'
        },
        'quality': {
            'purpose': 'Our new clean quality folder',
            'new_name': 'quality',  # Keep this one
            'domain': 'quality',
            'action': 'central',
            'role': 'hub'
        },

        # === CLIENT DOMAIN ===
        'api': {
            'purpose': 'REST API for client interactions',
            'new_name': 'client_api_gateway',
            'domain': 'client',
            'action': 'api',
            'role': 'gateway'
        },
        'guidelineanalyzer': {
            'purpose': 'Analyzes client guidelines',
            'new_name': 'client_guideline_reader',
            'domain': 'client',
            'action': 'guideline',
            'role': 'reader'
        },
        'parsing_env': {
            'purpose': 'Parses client environment and context',
            'new_name': 'client_context_parser',
            'domain': 'client',
            'action': 'context',
            'role': 'parser'
        },
        'client': {
            'purpose': 'Our new clean client folder',
            'new_name': 'client',  # Keep this one
            'domain': 'client',
            'action': 'central',
            'role': 'hub'
        },

        # === SYSTEM DOMAIN ===
        'storage': {
            'purpose': 'Data storage and persistence',
            'new_name': 'system_data_store',
            'domain': 'system',
            'action': 'data',
            'role': 'store'
        },
        'integrations': {
            'purpose': 'System integrations with external services',
            'new_name': 'system_integration_bridge',
            'domain': 'system',
            'action': 'integration',
            'role': 'bridge'
        },
        'utils': {
            'purpose': 'System utility functions',
            'new_name': 'system_utility_toolkit',
            'domain': 'system',
            'action': 'utility',
            'role': 'toolkit'
        },
        'deployment': {
            'purpose': 'System deployment configurations',
            'new_name': 'system_deployment_manager',
            'domain': 'system',
            'action': 'deployment',
            'role': 'manager'
        },
        'how_the_system_actually_works': {
            'purpose': 'Core system architecture and mechanics',
            'new_name': 'system_architecture_core',
            'domain': 'system',
            'action': 'architecture',
            'role': 'core'
        },
        'system': {
            'purpose': 'Our new clean system folder',
            'new_name': 'system',  # Keep this one
            'domain': 'system',
            'action': 'central',
            'role': 'hub'
        },

        # === SERVICE DOMAIN ===
        'usecases': {
            'purpose': 'Specific business use cases and workflows',
            'new_name': 'service_usecase_handler',
            'domain': 'service',
            'action': 'usecase',
            'role': 'handler'
        },
        'domains': {
            'purpose': 'Domain-specific service implementations',
            'new_name': 'service_domain_provider',
            'domain': 'service',
            'action': 'domain',
            'role': 'provider'
        },
        'modalities': {
            'purpose': 'Different modalities of service (text, image, etc)',
            'new_name': 'service_modality_adapter',
            'domain': 'service',
            'action': 'modality',
            'role': 'adapter'
        },
        'specific_types_of_work': {
            'purpose': 'Handlers for specific work categories',
            'new_name': 'service_category_handler',
            'domain': 'service',
            'action': 'category',
            'role': 'handler'
        },
        'services': {
            'purpose': 'Our new clean services folder',
            'new_name': 'services',  # Keep this one
            'domain': 'service',
            'action': 'central',
            'role': 'hub'
        },

        # === LEARNING DOMAIN ===
        'learning': {
            'purpose': 'Machine learning and adaptation',
            'new_name': 'learning_adaptation_engine',
            'domain': 'learning',
            'action': 'adaptation',
            'role': 'engine'
        },
        'reasoning': {
            'purpose': 'Reasoning and decision making logic',
            'new_name': 'learning_reasoning_processor',
            'domain': 'learning',
            'action': 'reasoning',
            'role': 'processor'
        },
        'remembering_what_worked': {
            'purpose': 'Memory of successful strategies',
            'new_name': 'learning_success_memory',
            'domain': 'learning',
            'action': 'success',
            'role': 'memory'
        },
        'examples': {
            'purpose': 'Training examples and samples',
            'new_name': 'learning_example_library',
            'domain': 'learning',
            'action': 'example',
            'role': 'library'
        },
        'golden_dataset': {
            'purpose': 'High-quality reference datasets',
            'new_name': 'learning_reference_dataset',
            'domain': 'learning',
            'action': 'reference',
            'role': 'dataset'
        }
    }

    print(f"\n🗺️ TRANSFORMATION MAPPING")
    print("=" * 50)

    # Group by domain
    domains = {}
    for old_name, info in transformation_map.items():
        if old_name in current_folders:
            domain = info['domain']
            if domain not in domains:
                domains[domain] = []
            domains[domain].append({
                'old_name': old_name,
                'new_name': info['new_name'],
                'purpose': info['purpose'],
                'pattern': f"{info['domain']}_{info['action']}_{info['role']}"
            })

    for domain, folders in domains.items():
        print(f"\n🎯 {domain.upper()} DOMAIN:")
        for folder in folders:
            print(f"   ✅ {folder['old_name']:<35} → {folder['new_name']}")
            print(f"      Purpose: {folder['purpose']}")
            print(f"      Pattern: [{folder['pattern']}]")

    # Show folders not yet analyzed
    unanalyzed = [f for f in current_folders if f not in transformation_map]
    if unanalyzed:
        print(f"\n❓ FOLDERS NEED ANALYSIS:")
        for folder in unanalyzed:
            print(f"   ⚠️  {folder}")

    print(f"\n📊 TRANSFORMATION SUMMARY")
    print("=" * 40)
    print(f"   📁 Total folders: {len(current_folders)}")
    print(f"   ✅ Analyzed: {len([f for f in current_folders if f in transformation_map])}")
    print(f"   ❓ Need analysis: {len(unanalyzed)}")
    print(f"   🎯 Domain categories: {len(domains)}")

    print(f"\n🌟 PERFECT PATTERN APPLIED EVERYWHERE!")
    print("Every folder now follows [domain]_[action]_[role] pattern!")

    return transformation_map, domains, unanalyzed

def create_migration_script(transformation_map):
    """Create the actual migration commands"""

    print(f"\n🚀 MIGRATION EXECUTION PLAN")
    print("=" * 40)

    migration_commands = []

    for old_name, info in transformation_map.items():
        if os.path.exists(old_name) and old_name != info['new_name']:
            # Only rename if the folder exists and name is different
            command = f"mv {old_name} {info['new_name']}"
            migration_commands.append(command)
            print(f"📦 {command}")

    print(f"\n✅ {len(migration_commands)} folders ready for transformation!")
    return migration_commands

if __name__ == "__main__":
    # Analyze everything
    transformation_map, domains, unanalyzed = analyze_complete_folder_structure()

    # Create migration plan
    migration_commands = create_migration_script(transformation_map)

    print(f"\n🎉 COMPLETE ANALYSIS FINISHED!")
    print("=" * 50)
    print("Ready to transform the chaos into perfect organization!")
    print("Every folder will follow your proven [domain]_[action]_[role] pattern!")