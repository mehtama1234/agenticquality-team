#!/bin/bash

# Backup Verification Script
# Usage: ./verify-backup.sh [backup-name]

BACKUP_NAME=${1:-"frontend-before-design-system-20251002_160142"}
PROJECT_ROOT="/home/anishehta/agenticquality-team"

echo "🔍 Verifying backup: $BACKUP_NAME"
echo "=================================="

# Check if backup exists
if [ ! -d "$PROJECT_ROOT/$BACKUP_NAME" ]; then
    echo "❌ Backup directory not found: $BACKUP_NAME"
    exit 1
fi

echo "✅ Backup directory exists"

# Check key files
key_files=(
    "package.json"
    "tsconfig.json"
    "vite.config.ts"
    "tailwind.config.js"
    "src/main.tsx"
    "App.tsx"
    "index.html"
)

echo "🔍 Checking key files..."
for file in "${key_files[@]}"; do
    if [ -f "$PROJECT_ROOT/$BACKUP_NAME/$file" ]; then
        echo "  ✅ $file"
    else
        echo "  ❌ $file MISSING"
    fi
done

# Check key directories
key_dirs=(
    "src"
    "components"
    "contexts"
    "data"
    "lib"
    "services"
)

echo "🔍 Checking key directories..."
for dir in "${key_dirs[@]}"; do
    if [ -d "$PROJECT_ROOT/$BACKUP_NAME/$dir" ]; then
        file_count=$(find "$PROJECT_ROOT/$BACKUP_NAME/$dir" -type f | wc -l)
        echo "  ✅ $dir ($file_count files)"
    else
        echo "  ❌ $dir MISSING"
    fi
done

# Check backup size
backup_size=$(du -sh "$PROJECT_ROOT/$BACKUP_NAME" | cut -f1)
echo "📊 Backup size: $backup_size"

# Check if it's a git repository
if [ -d "$PROJECT_ROOT/$BACKUP_NAME/.git" ]; then
    echo "📦 Git repository: YES"
else
    echo "📦 Git repository: NO"
fi

echo "=================================="
echo "🎯 Backup verification complete!"