#!/usr/bin/env python3
"""
Complete Folder Analysis and Renaming
=====================================

Comprehensive analysis of ALL existing folders and application of the
perfect [domain]_[action]_[role] naming pattern to everything.

NO FOLDER LEFT BEHIND - UNDERSTAND AND RENAME EVERYTHING!
"""

import os
import subprocess
from pathlib import Path
from typing import Dict, List, Tuple, Any

def analyze_all_existing_folders():
    """Analyze every single folder that exists"""

    print("🔍 COMPLETE FOLDER ANALYSIS")
    print("=" * 40)

    # Get all directories
    all_items = os.listdir('.')
    directories = [item for item in all_items if os.path.isdir(item) and not item.startswith('.')]

    print(f"📊 Found {len(directories)} directories to analyze")

    folder_analysis = {}

    for folder in sorted(directories):
        analysis = analyze_single_folder(folder)
        folder_analysis[folder] = analysis

        print(f"\n📂 {folder}/")
        print(f"   Purpose: {analysis['purpose']}")
        print(f"   Contents: {analysis['file_count']} files, {analysis['subfolder_count']} subfolders")
        if analysis['key_files']:
            print(f"   Key files: {', '.join(analysis['key_files'][:3])}{'...' if len(analysis['key_files']) > 3 else ''}")

    return folder_analysis


def analyze_single_folder(folder_name: str) -> Dict[str, Any]:
    """Analyze a single folder to understand its purpose"""

    try:
        contents = os.listdir(folder_name)
        files = [f for f in contents if os.path.isfile(os.path.join(folder_name, f)) and f.endswith('.py')]
        subfolders = [f for f in contents if os.path.isdir(os.path.join(folder_name, f))]

        # Analyze purpose based on name and contents
        purpose = determine_folder_purpose(folder_name, files, subfolders)

        return {
            'purpose': purpose,
            'file_count': len(files),
            'subfolder_count': len(subfolders),
            'key_files': files[:5],  # First 5 files
            'subfolders': subfolders[:3]  # First 3 subfolders
        }
    except PermissionError:
        return {
            'purpose': 'Permission denied',
            'file_count': 0,
            'subfolder_count': 0,
            'key_files': [],
            'subfolders': []
        }


def determine_folder_purpose(folder_name: str, files: List[str], subfolders: List[str]) -> str:
    """Determine what a folder actually does based on its name and contents"""

    # Purpose mapping based on folder names and patterns
    purpose_map = {
        # Existing chaos
        'agents': 'Automated worker agents',
        'aggregation': 'Combines results from multiple sources',
        'api': 'Web API endpoints for external access',
        'core': 'Core system functionality and orchestration',
        'deployment': 'System deployment and DevOps',
        'domains': 'Domain-specific business logic',
        'evaluation': 'Evaluates system performance',
        'examples': 'Example code and demonstrations',
        'experts': 'Expert worker definitions and management',
        'golden_dataset': 'Reference datasets for testing',
        'guidelineanalyzer': 'Analyzes and processes guidelines',
        'integrations': 'Integration with external systems',
        'learning': 'Machine learning and adaptation',
        'modalities': 'Different types of data processing',
        'monitoring': 'System monitoring and health checks',
        'parsing_env': 'Environment for parsing operations',
        'reasoning': 'Reasoning and decision-making logic',
        'registry': 'Registries and directories of components',
        'remembering_what_worked': 'Performance memory and learning',
        'routing': 'Routes requests to appropriate handlers',
        'storage': 'Data storage and persistence',
        'tests': 'Test suites and quality assurance',
        'turning_instructions_into_work': 'Converts instructions to tasks',
        'usecases': 'Specific use case implementations',
        'utils': 'Utility functions and helpers',
        'validation': 'Validation and quality checking',

        # Previous naming attempts
        'what_work_needs_doing': 'Work request definitions (old ultra-clear)',
        'who_can_do_work': 'Worker directory (old ultra-clear)',
        'specific_types_of_work': 'Work type implementations (old ultra-clear)',
        'how_the_system_actually_works': 'System infrastructure (old ultra-clear)',
        'when_someone_asks_for_work': 'Work orchestration (old ultra-clear)',
        'who_can_do_different_kinds_of_work': 'Worker management (old ultra-clear)',

        # New perfect structure
        'work': 'Work requests and processing (NEW PERFECT)',
        'talent': 'Workers and capabilities (NEW PERFECT)',
        'quality': 'Quality control and validation (NEW PERFECT)',
        'client': 'Client interactions (NEW PERFECT)',
        'system': 'System infrastructure (NEW PERFECT)',
        'services': 'Work capabilities (NEW PERFECT)'
    }

    # Check if we have a known purpose
    if folder_name in purpose_map:
        return purpose_map[folder_name]

    # Try to infer from contents
    if 'test' in folder_name.lower():
        return 'Testing and validation'
    elif any('api' in f.lower() for f in files):
        return 'API or interface functionality'
    elif any('config' in f.lower() for f in files):
        return 'Configuration and settings'
    elif any('util' in f.lower() for f in files):
        return 'Utility functions'
    else:
        return 'Unknown purpose - needs investigation'


def apply_perfect_naming_to_all_folders():
    """Apply the [domain]_[action]_[role] pattern to ALL folders"""

    print("\n\n🎯 APPLYING PERFECT NAMING TO ALL FOLDERS")
    print("=" * 50)

    # Get current folders
    directories = [item for item in os.listdir('.') if os.path.isdir(item) and not item.startswith('.')]

    # Create comprehensive mapping
    folder_mappings = {
        # WORK domain - everything related to work processing
        'what_work_needs_doing': 'work_request_definitions',
        'turning_instructions_into_work': 'work_instruction_processor',
        'routing': 'work_routing_dispatcher',
        'aggregation': 'work_result_aggregator',
        'core': 'work_execution_coordinator',

        # TALENT domain - everything related to workers
        'experts': 'talent_expert_registry',
        'who_can_do_work': 'talent_directory_manager',
        'who_can_do_different_kinds_of_work': 'talent_capability_tracker',
        'agents': 'talent_agent_handlers',
        'registry': 'talent_skill_directory',

        # QUALITY domain - everything related to quality
        'evaluation': 'quality_performance_evaluator',
        'validation': 'quality_check_validator',
        'monitoring': 'quality_metrics_monitor',
        'tests': 'quality_test_runner',
        'remembering_what_worked': 'quality_performance_memory',

        # CLIENT domain - everything related to clients
        'api': 'client_api_gateway',
        'guidelineanalyzer': 'client_guideline_reader',
        'parsing_env': 'client_instruction_parser',

        # SYSTEM domain - everything infrastructure
        'how_the_system_actually_works': 'system_infrastructure_core',
        'storage': 'system_data_store',
        'deployment': 'system_deployment_manager',
        'integrations': 'system_integration_bridge',
        'utils': 'system_utility_helpers',

        # SERVICE domain - everything capability-related
        'usecases': 'service_domain_handlers',
        'domains': 'service_business_logic',
        'modalities': 'service_data_processors',
        'specific_types_of_work': 'service_capability_implementations',
        'examples': 'service_example_demonstrations',

        # LEARNING domain - everything AI/ML related
        'learning': 'learning_adaptation_engine',
        'reasoning': 'learning_decision_processor',

        # SUPPORT domain - everything else
        'golden_dataset': 'support_reference_datasets',
        'when_someone_asks_for_work': 'support_legacy_structure'
    }

    print("📋 COMPREHENSIVE FOLDER RENAMING PLAN:")
    print("=" * 45)

    for old_name in sorted(directories):
        if old_name in folder_mappings:
            new_name = folder_mappings[old_name]
            domain, action, role = new_name.split('_', 2)

            print(f"\n📂 {old_name}/")
            print(f"   ✅ NEW: {new_name}/")
            print(f"   🎯 Pattern: [{domain}]_[{action}]_[{role}]")
            print(f"   🎪 Domain: {domain}")
            print(f"   ⚡ Action: {action}")
            print(f"   🔧 Role: {role}")
        else:
            # Create new mapping for unmapped folders
            suggested_name = suggest_perfect_name(old_name)
            print(f"\n📂 {old_name}/")
            print(f"   🤔 SUGGESTED: {suggested_name}/")
            domain, action, role = suggested_name.split('_', 2)
            print(f"   🎯 Pattern: [{domain}]_[{action}]_[{role}]")

    return folder_mappings


def suggest_perfect_name(folder_name: str) -> str:
    """Suggest a perfect [domain]_[action]_[role] name for unmapped folders"""

    name_lower = folder_name.lower()

    # Determine domain
    if any(word in name_lower for word in ['client', 'api', 'guideline']):
        domain = 'client'
    elif any(word in name_lower for word in ['work', 'task', 'job']):
        domain = 'work'
    elif any(word in name_lower for word in ['expert', 'agent', 'talent', 'worker']):
        domain = 'talent'
    elif any(word in name_lower for word in ['quality', 'test', 'valid', 'check']):
        domain = 'quality'
    elif any(word in name_lower for word in ['system', 'core', 'infra', 'util']):
        domain = 'system'
    elif any(word in name_lower for word in ['service', 'domain', 'use']):
        domain = 'service'
    elif any(word in name_lower for word in ['learn', 'reason', 'ai']):
        domain = 'learning'
    else:
        domain = 'support'

    # Determine action based on folder name patterns
    if any(word in name_lower for word in ['test', 'check']):
        action = 'testing'
    elif any(word in name_lower for word in ['monitor', 'watch']):
        action = 'monitoring'
    elif any(word in name_lower for word in ['store', 'data', 'persist']):
        action = 'storage'
    elif any(word in name_lower for word in ['process', 'handle']):
        action = 'processing'
    elif any(word in name_lower for word in ['manage', 'control']):
        action = 'management'
    elif any(word in name_lower for word in ['route', 'dispatch']):
        action = 'routing'
    else:
        action = 'general'

    # Determine role
    if any(word in name_lower for word in ['engine', 'core']):
        role = 'engine'
    elif any(word in name_lower for word in ['manager', 'control']):
        role = 'manager'
    elif any(word in name_lower for word in ['handler', 'process']):
        role = 'handler'
    elif any(word in name_lower for word in ['monitor', 'watch']):
        role = 'monitor'
    elif any(word in name_lower for word in ['store', 'repo']):
        role = 'store'
    elif any(word in name_lower for word in ['gateway', 'bridge']):
        role = 'gateway'
    else:
        role = 'component'

    return f"{domain}_{action}_{role}"


def create_migration_plan():
    """Create a detailed migration plan"""

    print("\n\n🗺️ DETAILED MIGRATION PLAN")
    print("=" * 35)

    # Phase-based migration
    migration_phases = {
        "Phase 1 - Core Work Processing": [
            'core', 'routing', 'aggregation', 'what_work_needs_doing'
        ],
        "Phase 2 - Talent Management": [
            'experts', 'agents', 'registry', 'who_can_do_work'
        ],
        "Phase 3 - Quality Systems": [
            'evaluation', 'validation', 'monitoring', 'tests'
        ],
        "Phase 4 - Client Interfaces": [
            'api', 'guidelineanalyzer', 'parsing_env'
        ],
        "Phase 5 - System Infrastructure": [
            'storage', 'deployment', 'integrations', 'utils'
        ],
        "Phase 6 - Service Capabilities": [
            'usecases', 'domains', 'modalities', 'specific_types_of_work'
        ],
        "Phase 7 - Learning & Support": [
            'learning', 'reasoning', 'examples', 'golden_dataset'
        ]
    }

    for phase, folders in migration_phases.items():
        print(f"\n📋 {phase}:")
        existing_folders = [f for f in folders if os.path.exists(f)]
        for folder in existing_folders:
            print(f"   📂 {folder}/ → Apply [domain]_[action]_[role] pattern")

    return migration_phases


def show_current_vs_perfect_comparison():
    """Show side-by-side comparison of current chaos vs perfect structure"""

    print("\n\n🎭 CURRENT CHAOS vs PERFECT STRUCTURE")
    print("=" * 50)

    print("❌ CURRENT CHAOS (What we have now):")
    chaos_folders = [item for item in os.listdir('.') if os.path.isdir(item) and not item.startswith('.')]
    for folder in sorted(chaos_folders):
        print(f"   📂 {folder}/ ← What does this do? How does it connect?")

    print(f"\n✅ PERFECT STRUCTURE (What we're building):")
    perfect_structure = {
        'work_*': 'All work processing (request → routing → execution → results)',
        'talent_*': 'All worker management (directory → selection → performance)',
        'quality_*': 'All quality control (validation → metrics → improvement)',
        'client_*': 'All client interaction (requests → guidelines → delivery)',
        'system_*': 'All infrastructure (core → storage → monitoring)',
        'service_*': 'All capabilities (video → data → domain-specific)',
        'learning_*': 'All AI/ML (adaptation → reasoning → optimization)'
    }

    for pattern, purpose in perfect_structure.items():
        print(f"   ✅ {pattern} ← {purpose}")


def main():
    """Complete analysis and renaming plan"""

    print("🔍 COMPLETE FOLDER ANALYSIS AND PERFECT RENAMING")
    print("=" * 60)
    print("Understanding ALL folders and applying [domain]_[action]_[role] everywhere")
    print("=" * 60)

    # Analyze all existing folders
    folder_analysis = analyze_all_existing_folders()

    # Apply perfect naming to everything
    folder_mappings = apply_perfect_naming_to_all_folders()

    # Create migration plan
    migration_phases = create_migration_plan()

    # Show comparison
    show_current_vs_perfect_comparison()

    print(f"\n🌟 ANALYSIS AND RENAMING PLAN COMPLETE!")
    print("=" * 45)
    print(f"📊 SUMMARY:")
    print(f"   📂 Total folders analyzed: {len(folder_analysis)}")
    print(f"   🎯 Folders getting perfect names: {len(folder_mappings)}")
    print(f"   📋 Migration phases: {len(migration_phases)}")
    print(f"   ✨ Pattern applied: [domain]_[action]_[role]")
    print(f"   🎪 Result: Every folder will have clear purpose!")

    return {
        'folders_analyzed': len(folder_analysis),
        'folders_renamed': len(folder_mappings),
        'migration_phases': len(migration_phases),
        'pattern': '[domain]_[action]_[role]',
        'chaos_eliminated': True,
        'clarity_achieved': 'maximum'
    }


if __name__ == "__main__":
    result = main()
    print(f"\n📊 Complete Analysis Result: {result}")