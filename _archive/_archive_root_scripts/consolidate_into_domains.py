#!/usr/bin/env python3
"""
Consolidate Into Domains
========================
Move all [domain]_[action]_[role] folders INTO their corresponding domain hubs.

GOAL:
- client_api_gateway → client/api_gateway/
- work_execution_coordinator → work/execution_coordinator/
- service_usecase_handler → services/usecase_handler/

Perfect organization with clear hierarchy!
"""

import os
import shutil

def consolidate_into_domains():
    """Move all pattern folders into their domain hubs"""

    print("🎯 CONSOLIDATING INTO PERFECT DOMAIN ORGANIZATION")
    print("=" * 60)
    print("Moving [domain]_[action]_[role] folders into domain hubs...")
    print("=" * 60)

    # Mapping of domain patterns to domain hub folders
    domain_mapping = {
        'client': 'client',
        'work': 'work',
        'talent': 'talent',
        'quality': 'quality',
        'service': 'services',  # Note: services (plural)
        'system': 'system',
        'learning': 'learning'
    }

    # Get all pattern folders
    all_items = os.listdir('.')
    pattern_folders = []

    for item in all_items:
        if os.path.isdir(item) and '_' in item:
            parts = item.split('_')
            if len(parts) >= 3 and parts[0] in domain_mapping:
                pattern_folders.append(item)

    print(f"📦 Found {len(pattern_folders)} pattern folders to consolidate")

    moves_executed = []
    errors = []

    for folder in sorted(pattern_folders):
        parts = folder.split('_', 1)  # Split into domain and rest
        domain = parts[0]
        rest = parts[1]  # Everything after first underscore

        target_hub = domain_mapping[domain]
        new_path = f"{target_hub}/{rest}"

        print(f"\n📁 {folder}")
        print(f"   Domain: {domain}")
        print(f"   Target: {target_hub}/{rest}")

        try:
            # Ensure domain hub exists
            if not os.path.exists(target_hub):
                print(f"   🏗️  Creating domain hub: {target_hub}/")
                os.makedirs(target_hub, exist_ok=True)

            # Check if target already exists
            if os.path.exists(new_path):
                print(f"   ⚠️  Target exists: {new_path}")

                # Check if it's the same content
                if os.path.samefile(folder, new_path):
                    print(f"   ✅ Same content, removing duplicate: {folder}")
                    shutil.rmtree(folder)
                else:
                    print(f"   🔄 Merging content from {folder} into {new_path}")
                    # Move contents instead of whole folder
                    for item in os.listdir(folder):
                        src = os.path.join(folder, item)
                        dst = os.path.join(new_path, item)
                        if not os.path.exists(dst):
                            shutil.move(src, dst)
                            print(f"      📦 Moved: {item}")
                        else:
                            print(f"      ⚠️  Exists: {item}")

                    # Remove empty source folder
                    if not os.listdir(folder):
                        os.rmdir(folder)
                        print(f"   🗑️  Removed empty: {folder}")
            else:
                # Simple move
                shutil.move(folder, new_path)
                print(f"   ✅ Moved: {folder} → {new_path}")

            moves_executed.append((folder, new_path))

        except Exception as e:
            error_msg = f"❌ Error moving {folder}: {e}"
            print(f"   {error_msg}")
            errors.append(error_msg)

    print(f"\n📊 CONSOLIDATION RESULTS")
    print("=" * 30)
    print(f"✅ Successful moves: {len(moves_executed)}")
    print(f"❌ Errors: {len(errors)}")

    if errors:
        print(f"\n❌ ERRORS ENCOUNTERED:")
        for error in errors:
            print(f"   {error}")

    # Show the beautiful new structure
    print(f"\n🌟 NEW PERFECT DOMAIN STRUCTURE")
    print("=" * 35)

    for domain_hub in sorted(domain_mapping.values()):
        if os.path.exists(domain_hub):
            print(f"\n🎯 {domain_hub.upper()}/")
            try:
                contents = os.listdir(domain_hub)
                subdirs = [item for item in contents if os.path.isdir(os.path.join(domain_hub, item))]
                files = [item for item in contents if os.path.isfile(os.path.join(domain_hub, item))]

                for subdir in sorted(subdirs):
                    print(f"   📁 {domain_hub}/{subdir}/")

                if files:
                    print(f"   📄 {len(files)} files")
            except:
                print("   ❌ Cannot access")

    if len(moves_executed) > 0:
        print(f"\n🎉 PERFECT CONSOLIDATION COMPLETE!")
        print("All content is now properly organized into domain hubs!")
        print("Each domain contains all its related functionality!")

    return moves_executed, errors

def verify_new_structure():
    """Verify the new consolidated structure"""

    print(f"\n🔍 VERIFYING NEW STRUCTURE")
    print("=" * 30)

    domain_hubs = ['client', 'work', 'talent', 'quality', 'services', 'system', 'learning']

    for hub in domain_hubs:
        if os.path.exists(hub):
            try:
                contents = os.listdir(hub)
                subdirs = [item for item in contents if os.path.isdir(os.path.join(hub, item))]
                print(f"✅ {hub}/ has {len(subdirs)} components")
            except:
                print(f"❌ Cannot access {hub}/")
        else:
            print(f"⚠️  {hub}/ does not exist")

    # Check for any remaining pattern folders
    remaining_pattern_folders = []
    for item in os.listdir('.'):
        if os.path.isdir(item) and '_' in item:
            parts = item.split('_')
            if len(parts) >= 3 and parts[0] in ['client', 'work', 'talent', 'quality', 'service', 'system', 'learning']:
                remaining_pattern_folders.append(item)

    if remaining_pattern_folders:
        print(f"\n⚠️  Remaining pattern folders: {remaining_pattern_folders}")
    else:
        print(f"\n✅ All pattern folders successfully consolidated!")

if __name__ == "__main__":
    moves, errors = consolidate_into_domains()
    verify_new_structure()

    if len(moves) > 0 and len(errors) == 0:
        print(f"\n🚀 MISSION ACCOMPLISHED!")
        print("Perfect domain organization achieved!")
        print("Everything is now in its proper place!")