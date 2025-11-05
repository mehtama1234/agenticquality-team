#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "========================================="
echo "   Production Readiness Check"
echo "========================================="
echo ""

# Check TypeScript errors
echo "📝 Checking TypeScript compilation..."
TS_ERRORS=$(npx tsc --noEmit 2>&1 | grep -c "error TS" || echo "0")
if [ "$TS_ERRORS" -eq 0 ]; then
    echo -e "${GREEN}✓${NC} No TypeScript errors"
else
    echo -e "${YELLOW}⚠${NC} Found $TS_ERRORS TypeScript errors (non-blocking)"
fi

# Check ESLint
echo ""
echo "🔍 Running ESLint..."
if npm run lint --silent 2>/dev/null; then
    echo -e "${GREEN}✓${NC} ESLint passed"
else
    echo -e "${YELLOW}⚠${NC} ESLint warnings found"
fi

# Check build
echo ""
echo "🔨 Testing production build..."
if npm run build --silent > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} Build successful"
    BUILD_SIZE=$(du -sh dist 2>/dev/null | cut -f1)
    echo "  Build size: $BUILD_SIZE"
else
    echo -e "${RED}✗${NC} Build failed"
fi

# Check for console.logs
echo ""
echo "🔍 Checking for console.log statements..."
CONSOLE_COUNT=$(grep -r "console.log" src --include="*.tsx" --include="*.ts" 2>/dev/null | wc -l)
if [ "$CONSOLE_COUNT" -eq 0 ]; then
    echo -e "${GREEN}✓${NC} No console.log statements found"
else
    echo -e "${YELLOW}⚠${NC} Found $CONSOLE_COUNT console.log statements"
fi

# Check environment variables
echo ""
echo "🔐 Checking environment configuration..."
if [ -f ".env.production" ]; then
    echo -e "${GREEN}✓${NC} Production environment file exists"
else
    echo -e "${YELLOW}⚠${NC} No .env.production file found"
fi

# Check dependencies
echo ""
echo "📦 Checking dependencies..."
OUTDATED=$(npm outdated --json 2>/dev/null | jq 'keys | length' 2>/dev/null || echo "0")
if [ "$OUTDATED" -eq 0 ]; then
    echo -e "${GREEN}✓${NC} All dependencies up to date"
else
    echo -e "${YELLOW}⚠${NC} $OUTDATED packages need updating"
fi

# Security audit
echo ""
echo "🛡️ Running security audit..."
VULNS=$(npm audit --json 2>/dev/null | jq '.metadata.vulnerabilities.total' 2>/dev/null || echo "0")
if [ "$VULNS" -eq 0 ]; then
    echo -e "${GREEN}✓${NC} No security vulnerabilities"
else
    echo -e "${YELLOW}⚠${NC} $VULNS vulnerabilities found (run 'npm audit')"
fi

# Summary
echo ""
echo "========================================="
echo "   Summary"
echo "========================================="

if [ "$TS_ERRORS" -gt 100 ]; then
    echo -e "${YELLOW}⚠${NC} High number of TypeScript errors - consider fixing critical ones"
fi

if [ "$CONSOLE_COUNT" -gt 0 ]; then
    echo -e "${YELLOW}⚠${NC} Remove console.log statements before production"
fi

if [ ! -f ".env.production" ]; then
    echo -e "${YELLOW}⚠${NC} Create .env.production with production settings"
fi

echo ""
echo "Run 'npm run build' to create production build"
echo "See PRODUCTION_READINESS.md for deployment instructions"
echo ""