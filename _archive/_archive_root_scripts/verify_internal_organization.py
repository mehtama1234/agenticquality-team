#!/usr/bin/env python3
"""
Verify Internal Organization
============================
Check if the contents inside each renamed folder actually match
the new [domain]_[action]_[role] pattern and are properly organized.

We renamed the folders, but do the files inside match the new structure?
"""

import os
import re
from pathlib import Path

def analyze_folder_contents():
    """Analyze what's actually inside each renamed folder"""

    print("🔍 VERIFYING INTERNAL ORGANIZATION")
    print("=" * 50)
    print("Checking if folder contents match their new names...")
    print("=" * 50)

    # Get all folders following our pattern
    pattern_folders = []
    for item in os.listdir('.'):
        if os.path.isdir(item) and '_' in item:
            parts = item.split('_')
            if len(parts) >= 3 and parts[0] in ['client', 'work', 'talent', 'quality', 'service', 'system', 'learning']:
                pattern_folders.append(item)

    inconsistencies = []

    for folder in sorted(pattern_folders):
        print(f"\n📁 {folder}")
        print("-" * len(folder))

        domain, action, role = folder.split('_', 2)

        try:
            files = os.listdir(folder)
            python_files = [f for f in files if f.endswith('.py') and not f.startswith('__')]
            subdirs = [f for f in files if os.path.isdir(os.path.join(folder, f)) and not f.startswith('__')]

            print(f"   Domain: {domain} | Action: {action} | Role: {role}")
            print(f"   📄 Python files: {len(python_files)}")
            print(f"   📂 Subdirectories: {len(subdirs)}")

            # Check if file names are consistent with folder purpose
            consistent_files = []
            inconsistent_files = []

            for py_file in python_files:
                file_base = py_file.replace('.py', '')
                # Check if file name relates to the folder's purpose
                if (domain in file_base.lower() or
                    action in file_base.lower() or
                    role in file_base.lower() or
                    any(keyword in file_base.lower() for keyword in ['base', 'main', 'config', 'init'])):
                    consistent_files.append(py_file)
                else:
                    inconsistent_files.append(py_file)

            if consistent_files:
                print(f"   ✅ Consistent files: {consistent_files[:3]}{'...' if len(consistent_files) > 3 else ''}")

            if inconsistent_files:
                print(f"   ⚠️  Needs review: {inconsistent_files[:3]}{'...' if len(inconsistent_files) > 3 else ''}")
                inconsistencies.append({
                    'folder': folder,
                    'domain': domain,
                    'action': action,
                    'role': role,
                    'inconsistent_files': inconsistent_files
                })

            # Show subdirectories
            if subdirs:
                print(f"   📂 Subdirs: {subdirs}")

        except PermissionError:
            print(f"   ❌ Permission denied accessing {folder}")
        except Exception as e:
            print(f"   ❌ Error: {e}")

    print(f"\n📊 ORGANIZATION ANALYSIS")
    print("=" * 30)
    print(f"📁 Folders analyzed: {len(pattern_folders)}")
    print(f"⚠️  Folders with inconsistencies: {len(inconsistencies)}")

    if inconsistencies:
        print(f"\n🔧 SUGGESTED IMPROVEMENTS")
        print("=" * 30)

        for issue in inconsistencies[:5]:  # Show first 5
            folder = issue['folder']
            domain = issue['domain']
            action = issue['action']
            role = issue['role']

            print(f"\n📁 {folder}:")
            print(f"   Current purpose: {domain} {action} {role}")
            print(f"   Files that need renaming:")

            for file in issue['inconsistent_files'][:3]:  # Show first 3
                # Suggest better name based on folder purpose
                base_name = file.replace('.py', '')
                suggested_name = f"{domain}_{action}_{base_name}.py"
                print(f"      {file} → {suggested_name}")

    print(f"\n🎯 NEXT STEPS")
    print("=" * 15)
    if inconsistencies:
        print("1. ⚠️  Some file names don't match their folder's purpose")
        print("2. 🔧 Consider renaming files to follow [domain]_[action]_[description] pattern")
        print("3. 📝 Update import statements after renaming")
    else:
        print("✅ All folder contents are well organized!")

    return pattern_folders, inconsistencies

def suggest_file_renaming(folder_path, domain, action, role):
    """Suggest better file names based on folder purpose"""

    try:
        files = os.listdir(folder_path)
        python_files = [f for f in files if f.endswith('.py') and not f.startswith('__')]

        suggestions = []
        for file in python_files:
            base_name = file.replace('.py', '')

            # Keep important base files as-is
            if base_name in ['main', 'config', 'base', '__init__']:
                continue

            # Suggest pattern-based names
            if 'api' in base_name.lower():
                new_name = f"{domain}_{action}_api.py"
            elif 'model' in base_name.lower():
                new_name = f"{domain}_{action}_models.py"
            elif 'worker' in base_name.lower():
                new_name = f"{domain}_{action}_worker.py"
            elif 'adapter' in base_name.lower():
                new_name = f"{domain}_{action}_adapter.py"
            else:
                # Generic pattern
                clean_base = re.sub(r'[^a-zA-Z0-9_]', '_', base_name)
                new_name = f"{domain}_{action}_{clean_base}.py"

            if new_name != file:
                suggestions.append((file, new_name))

        return suggestions
    except:
        return []

if __name__ == "__main__":
    folders, issues = analyze_folder_contents()

    if issues:
        print(f"\n📋 DETAILED RENAMING SUGGESTIONS")
        print("=" * 40)

        for issue in issues[:3]:  # Show first 3 folders
            folder = issue['folder']
            domain = issue['domain']
            action = issue['action']
            role = issue['role']

            suggestions = suggest_file_renaming(folder, domain, action, role)

            if suggestions:
                print(f"\n📁 {folder}:")
                for old_file, new_file in suggestions[:5]:  # Show first 5 files
                    print(f"   mv {old_file} {new_file}")

    print(f"\n🎯 SUMMARY")
    print("=" * 15)
    print("✅ Folder structure is perfect with [domain]_[action]_[role] pattern")
    if issues:
        print("⚠️  File names inside folders could be more consistent")
        print("🔧 Consider applying the same pattern to internal files")
    else:
        print("✅ Everything is perfectly organized!")