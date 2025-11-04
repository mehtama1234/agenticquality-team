#!/usr/bin/env python3
"""
Verify Complete Organization
============================
Check if ALL related content is properly moved into the right domain folders.
We may have renamed top-level folders but left related subfolders scattered outside.

GOAL: Everything service-related should be IN the services folder, etc.
"""

import os
import shutil
from pathlib import Path

def analyze_complete_organization():
    """Analyze if all content is properly organized by domain"""

    print("🔍 VERIFYING COMPLETE DOMAIN ORGANIZATION")
    print("=" * 60)
    print("Checking if ALL related content is in the right domain folders...")
    print("=" * 60)

    # Our domain folders
    domain_folders = {
        'client': [],
        'work': [],
        'talent': [],
        'quality': [],
        'service': [],
        'system': [],
        'learning': []
    }

    # Get all current items
    all_items = os.listdir('.')
    directories = [item for item in all_items if os.path.isdir(item) and not item.startswith('.') and not item.startswith('__')]

    # Categorize what we have
    pattern_folders = []  # Folders following [domain]_[action]_[role]
    domain_hubs = []      # Our main domain folders (work/, talent/, etc.)
    orphaned_folders = [] # Folders that should be moved into domains
    other_folders = []    # System folders, scripts, etc.

    for folder in directories:
        if '_' in folder:
            parts = folder.split('_')
            if len(parts) >= 3 and parts[0] in domain_folders:
                pattern_folders.append(folder)
                domain_folders[parts[0]].append(folder)
            else:
                other_folders.append(folder)
        elif folder in ['client', 'work', 'talent', 'quality', 'services', 'system', 'learning']:
            domain_hubs.append(folder)
        else:
            # Check if this folder should belong to a domain
            folder_lower = folder.lower()

            # Service-related patterns
            if any(keyword in folder_lower for keyword in ['service', 'modality', 'usecase', 'domain']):
                orphaned_folders.append(('service', folder))
            # Work-related patterns
            elif any(keyword in folder_lower for keyword in ['work', 'task', 'job', 'execution']):
                orphaned_folders.append(('work', folder))
            # Talent-related patterns
            elif any(keyword in folder_lower for keyword in ['talent', 'worker', 'expert', 'agent']):
                orphaned_folders.append(('talent', folder))
            # Client-related patterns
            elif any(keyword in folder_lower for keyword in ['client', 'api', 'guideline']):
                orphaned_folders.append(('client', folder))
            # Quality-related patterns
            elif any(keyword in folder_lower for keyword in ['quality', 'test', 'validation', 'evaluation']):
                orphaned_folders.append(('quality', folder))
            # System-related patterns
            elif any(keyword in folder_lower for keyword in ['system', 'storage', 'deployment', 'integration', 'util']):
                orphaned_folders.append(('system', folder))
            # Learning-related patterns
            elif any(keyword in folder_lower for keyword in ['learning', 'reasoning', 'memory', 'example']):
                orphaned_folders.append(('learning', folder))
            else:
                other_folders.append(folder)

    print(f"\n📊 CURRENT ORGANIZATION ANALYSIS")
    print("=" * 40)
    print(f"📁 Pattern folders ([domain]_[action]_[role]): {len(pattern_folders)}")
    print(f"🏠 Domain hub folders: {len(domain_hubs)}")
    print(f"🏃 Orphaned folders (should be moved): {len(orphaned_folders)}")
    print(f"📂 Other folders: {len(other_folders)}")

    # Show current pattern folders by domain
    print(f"\n🎯 CURRENT PATTERN FOLDERS BY DOMAIN")
    print("=" * 45)
    for domain, folders in domain_folders.items():
        if folders:
            print(f"\n{domain.upper()} DOMAIN:")
            for folder in sorted(folders):
                print(f"   ✅ {folder}")

    # Show orphaned folders that should be moved
    if orphaned_folders:
        print(f"\n🏃 ORPHANED FOLDERS THAT SHOULD BE MOVED")
        print("=" * 45)

        orphaned_by_domain = {}
        for target_domain, folder in orphaned_folders:
            if target_domain not in orphaned_by_domain:
                orphaned_by_domain[target_domain] = []
            orphaned_by_domain[target_domain].append(folder)

        for domain, folders in orphaned_by_domain.items():
            print(f"\nShould move to {domain.upper()} domain:")
            for folder in folders:
                print(f"   📦 {folder} → {domain}/")

    # Show domain hub folders
    if domain_hubs:
        print(f"\n🏠 DOMAIN HUB FOLDERS")
        print("=" * 25)
        for hub in domain_hubs:
            print(f"   🏠 {hub}/")
            try:
                contents = os.listdir(hub)
                sub_dirs = [item for item in contents if os.path.isdir(os.path.join(hub, item))]
                files = [item for item in contents if os.path.isfile(os.path.join(hub, item)) and item.endswith('.py')]
                print(f"      📂 {len(sub_dirs)} subdirs, 📄 {len(files)} files")
            except:
                print("      ❌ Cannot access")

    # Show other folders
    if other_folders:
        print(f"\n📂 OTHER FOLDERS")
        print("=" * 20)
        for folder in sorted(other_folders):
            print(f"   📁 {folder}")

    print(f"\n🎯 REORGANIZATION NEEDED")
    print("=" * 30)

    if orphaned_folders:
        print("⚠️  Found orphaned folders that should be moved into domain folders!")
        print("🔧 Need to consolidate everything into proper domain organization")
    else:
        print("✅ All folders are properly organized!")

    if domain_hubs:
        print("🏠 Domain hub folders exist - content should be moved into them")

    return {
        'pattern_folders': pattern_folders,
        'domain_hubs': domain_hubs,
        'orphaned_folders': orphaned_folders,
        'other_folders': other_folders,
        'needs_reorganization': len(orphaned_folders) > 0 or len(domain_hubs) > 0
    }

def create_reorganization_plan(analysis_result):
    """Create a plan to move everything into the right places"""

    orphaned_folders = analysis_result['orphaned_folders']
    domain_hubs = analysis_result['domain_hubs']

    if not orphaned_folders and not domain_hubs:
        print("✅ No reorganization needed!")
        return []

    print(f"\n🚀 REORGANIZATION EXECUTION PLAN")
    print("=" * 40)

    moves = []

    # Plan to move orphaned folders into domain folders
    for target_domain, folder in orphaned_folders:
        # Check if target domain hub exists
        target_hub = target_domain if target_domain != 'service' else 'services'

        if target_hub in domain_hubs:
            # Move into existing hub
            move_cmd = f"mv {folder} {target_hub}/"
            moves.append((folder, f"{target_hub}/{folder}", move_cmd))
            print(f"📦 {move_cmd}")
        else:
            # Create hub first, then move
            create_cmd = f"mkdir -p {target_hub}"
            move_cmd = f"mv {folder} {target_hub}/"
            moves.append((folder, f"{target_hub}/{folder}", f"{create_cmd} && {move_cmd}"))
            print(f"🏗️  {create_cmd}")
            print(f"📦 {move_cmd}")

    print(f"\n📊 REORGANIZATION SUMMARY")
    print("=" * 30)
    print(f"📦 Folders to move: {len(orphaned_folders)}")
    print(f"🏠 Domain hubs to use: {len(domain_hubs)}")

    return moves

if __name__ == "__main__":
    print("Starting complete organization verification...")

    analysis = analyze_complete_organization()
    moves = create_reorganization_plan(analysis)

    if analysis['needs_reorganization']:
        print(f"\n⚠️  REORGANIZATION NEEDED!")
        print("We have properly named folders but content is still scattered!")
        print("Need to consolidate everything into proper domain organization.")
    else:
        print(f"\n✅ PERFECT ORGANIZATION!")
        print("Everything is properly placed in domain folders!")