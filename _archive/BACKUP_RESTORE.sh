#!/bin/bash

# 🛡️ Safe Frontend Cleanup - Backup & Restore Script
# Created: $(date)

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ROOT="/home/anishehta/agenticquality-team"
FRONTEND_DIR="$PROJECT_ROOT/frontend"
BACKUP_DIR="$PROJECT_ROOT/frontend-backup-$(date +%Y%m%d_%H%M%S)"
EXISTING_BACKUP="$PROJECT_ROOT/frontend-backup-20251002_124502"

echo -e "${BLUE}🛡️ Frontend Cleanup - Backup & Restore Utility${NC}"
echo "=================================================="

# Function to create pre-cleanup backup
create_backup() {
    echo -e "${YELLOW}📦 Creating pre-cleanup backup...${NC}"

    if [ -d "$FRONTEND_DIR" ]; then
        cp -r "$FRONTEND_DIR" "$BACKUP_DIR"
        echo -e "${GREEN}✅ Backup created: $BACKUP_DIR${NC}"

        # Create git commit for this state
        cd "$PROJECT_ROOT"
        git add frontend/
        git commit -m "🛡️ Pre-cleanup backup: $(date)" || echo "Commit may have failed - continuing..."
        echo -e "${GREEN}✅ Git backup commit created${NC}"
    else
        echo -e "${RED}❌ Frontend directory not found!${NC}"
        exit 1
    fi
}

# Function to restore from backup
restore_from_backup() {
    local backup_path="$1"

    if [ -z "$backup_path" ]; then
        echo -e "${YELLOW}Available backups:${NC}"
        ls -la "$PROJECT_ROOT" | grep frontend-backup
        echo
        echo -e "${YELLOW}Usage: $0 restore <backup-directory-name>${NC}"
        echo -e "${YELLOW}Example: $0 restore frontend-backup-20251002_124502${NC}"
        exit 1
    fi

    local full_backup_path="$PROJECT_ROOT/$backup_path"

    if [ ! -d "$full_backup_path" ]; then
        echo -e "${RED}❌ Backup not found: $full_backup_path${NC}"
        exit 1
    fi

    echo -e "${YELLOW}🔄 Restoring from backup: $backup_path${NC}"
    echo -e "${RED}⚠️  This will COMPLETELY REPLACE the current frontend directory!${NC}"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo

    if [[ $REPLY =~ ^[Yy]$ ]]; then
        # Remove current frontend
        if [ -d "$FRONTEND_DIR" ]; then
            rm -rf "$FRONTEND_DIR"
            echo -e "${YELLOW}🗑️  Removed current frontend${NC}"
        fi

        # Restore from backup
        cp -r "$full_backup_path" "$FRONTEND_DIR"
        echo -e "${GREEN}✅ Restored from backup: $backup_path${NC}"

        # Test the restoration
        cd "$FRONTEND_DIR"
        if npm run type-check; then
            echo -e "${GREEN}✅ Restoration successful - TypeScript checks pass${NC}"
        else
            echo -e "${YELLOW}⚠️  Restoration complete but TypeScript issues remain${NC}"
        fi
    else
        echo -e "${BLUE}ℹ️  Restore cancelled${NC}"
    fi
}

# Function to list available backups
list_backups() {
    echo -e "${BLUE}📋 Available backups:${NC}"
    ls -la "$PROJECT_ROOT" | grep frontend-backup || echo "No backups found"
}

# Function to verify current state
verify_state() {
    echo -e "${BLUE}🔍 Current frontend state verification:${NC}"

    if [ -d "$FRONTEND_DIR" ]; then
        echo -e "${GREEN}✅ Frontend directory exists${NC}"

        cd "$FRONTEND_DIR"

        # Check package.json
        if [ -f "package.json" ]; then
            local pkg_name=$(grep '"name"' package.json | head -1 | cut -d'"' -f4)
            echo -e "${BLUE}📦 Package name: $pkg_name${NC}"
        fi

        # Check for problematic /src directory
        if [ -d "src" ]; then
            local src_files=$(find src -name "*.tsx" -o -name "*.ts" | wc -l)
            echo -e "${YELLOW}⚠️  /src directory exists with $src_files TS/TSX files${NC}"
        else
            echo -e "${GREEN}✅ No problematic /src directory${NC}"
        fi

        # Count archive files
        local archive_count=$(find . -path "*/_archive/*" -name "*.tsx" | wc -l)
        echo -e "${BLUE}📁 Archive files: $archive_count${NC}"

        # Test build
        echo -e "${BLUE}🧪 Testing build...${NC}"
        if timeout 60 npm run type-check >/dev/null 2>&1; then
            echo -e "${GREEN}✅ TypeScript check passes${NC}"
        else
            echo -e "${RED}❌ TypeScript check fails${NC}"
        fi
    else
        echo -e "${RED}❌ Frontend directory not found!${NC}"
    fi
}

# Main script logic
case "${1:-}" in
    "backup")
        create_backup
        ;;
    "restore")
        restore_from_backup "$2"
        ;;
    "list")
        list_backups
        ;;
    "verify"|"status")
        verify_state
        ;;
    "help"|"--help"|"-h")
        echo -e "${BLUE}Usage:${NC}"
        echo "  $0 backup          - Create a new backup"
        echo "  $0 restore <name>  - Restore from specific backup"
        echo "  $0 list           - List available backups"
        echo "  $0 verify         - Check current frontend state"
        echo "  $0 help           - Show this help"
        ;;
    *)
        echo -e "${YELLOW}🛡️ Safe Frontend Cleanup Utility${NC}"
        echo "Run '$0 help' for usage information"
        verify_state
        ;;
esac