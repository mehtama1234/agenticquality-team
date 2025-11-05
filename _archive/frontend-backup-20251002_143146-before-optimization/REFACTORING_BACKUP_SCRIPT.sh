#!/bin/bash

# Frontend Refactoring Backup Script
# This script creates comprehensive backups before each refactoring phase

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Timestamp for unique naming
TIMESTAMP=$(date +%Y%m%d-%H%M%S)

echo -e "${BLUE}🔄 Frontend Refactoring Backup System${NC}"
echo "=================================================="

# Function to create backup branch
create_backup_branch() {
    local phase_name=$1
    local branch_name="refactoring-backup-${phase_name}-${TIMESTAMP}"

    echo -e "${YELLOW}📦 Creating backup branch: ${branch_name}${NC}"

    # Ensure we're on main/current branch
    echo "🔍 Current branch status:"
    git status --short

    # Create and push backup branch
    git checkout -b "$branch_name"
    git add .
    git commit -m "Backup before refactoring phase: $phase_name" || echo "No changes to commit"
    git push -u origin "$branch_name"

    # Return to main
    git checkout main

    echo -e "${GREEN}✅ Backup branch created: ${branch_name}${NC}"
    echo "🔗 To restore: git checkout $branch_name"

    # Save backup info to file
    echo "$branch_name" >> .refactoring-backups.log
}

# Function to create local backup tag
create_backup_tag() {
    local phase_name=$1
    local tag_name="backup-${phase_name}-${TIMESTAMP}"

    echo -e "${YELLOW}🏷️  Creating backup tag: ${tag_name}${NC}"

    git tag "$tag_name"
    git push origin "$tag_name"

    echo -e "${GREEN}✅ Backup tag created: ${tag_name}${NC}"
    echo "🔗 To restore: git reset --hard $tag_name"

    # Save tag info to file
    echo "$tag_name" >> .refactoring-backups.log
}

# Function to verify frontend is working
verify_frontend() {
    echo -e "${YELLOW}🧪 Verifying frontend functionality...${NC}"

    # Check if dev server is running
    if ! lsof -Pi :5174 -sTCP:LISTEN -t >/dev/null; then
        echo -e "${RED}⚠️  Dev server not running on port 5174${NC}"
        echo "💡 Run 'npm run dev' to start the server"
    else
        echo -e "${GREEN}✅ Dev server running on port 5174${NC}"
    fi

    # Run type check
    echo "🔍 Running TypeScript check..."
    if npm run type-check; then
        echo -e "${GREEN}✅ TypeScript check passed${NC}"
    else
        echo -e "${RED}❌ TypeScript errors found${NC}"
        return 1
    fi

    # Test build
    echo "🏗️  Testing production build..."
    if npm run build; then
        echo -e "${GREEN}✅ Production build successful${NC}"
    else
        echo -e "${RED}❌ Production build failed${NC}"
        return 1
    fi
}

# Function to show rollback options
show_rollback_options() {
    echo -e "${BLUE}🔄 Available Rollback Options${NC}"
    echo "================================"

    if [ -f .refactoring-backups.log ]; then
        echo "📦 Recent backups:"
        cat .refactoring-backups.log | tail -10
    else
        echo "No backup log found"
    fi

    echo ""
    echo "🔧 Rollback commands:"
    echo "  git reset --hard HEAD~1           # Undo last commit"
    echo "  git checkout <backup-branch>      # Switch to backup branch"
    echo "  git reset --hard <backup-tag>     # Reset to backup tag"
    echo "  git revert <commit-hash>          # Revert specific commit"
}

# Main menu
case "$1" in
    "phase1")
        echo "🚀 Preparing for Phase 1: Safe Cleanup"
        verify_frontend
        create_backup_branch "phase1-safe-cleanup"
        create_backup_tag "phase1-safe-cleanup"
        ;;
    "phase2")
        echo "🚀 Preparing for Phase 2: Component Organization"
        verify_frontend
        create_backup_branch "phase2-component-organization"
        create_backup_tag "phase2-component-organization"
        ;;
    "phase3")
        echo "🚀 Preparing for Phase 3: Pipeline Showcase Review"
        verify_frontend
        create_backup_branch "phase3-pipeline-review"
        create_backup_tag "phase3-pipeline-review"
        ;;
    "phase4")
        echo "🚀 Preparing for Phase 4: Structure Optimization"
        verify_frontend
        create_backup_branch "phase4-structure-optimization"
        create_backup_tag "phase4-structure-optimization"
        ;;
    "verify")
        verify_frontend
        ;;
    "rollback")
        show_rollback_options
        ;;
    *)
        echo "🎯 Frontend Refactoring Backup System"
        echo ""
        echo "Usage: $0 [phase1|phase2|phase3|phase4|verify|rollback]"
        echo ""
        echo "Commands:"
        echo "  phase1   - Backup before Phase 1 (Safe Cleanup)"
        echo "  phase2   - Backup before Phase 2 (Component Organization)"
        echo "  phase3   - Backup before Phase 3 (Pipeline Showcase Review)"
        echo "  phase4   - Backup before Phase 4 (Structure Optimization)"
        echo "  verify   - Verify frontend is working properly"
        echo "  rollback - Show available rollback options"
        echo ""
        echo "📚 Documentation:"
        echo "  SYSTEMATIC_REFACTORING_PLAN.md - Overall strategy"
        echo "  REFACTORING_INVENTORY.md      - Detailed component analysis"
        echo "  SAFE_CLEANUP_GUIDE.md         - Safety procedures"
        ;;
esac

echo ""
echo -e "${GREEN}🎉 Operation completed successfully!${NC}"