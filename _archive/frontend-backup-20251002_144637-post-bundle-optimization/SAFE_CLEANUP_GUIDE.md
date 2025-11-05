# Safe Frontend Cleanup Guide

## 🚨 BACKUP STATUS
- ✅ Git initialized and working state committed
- ✅ Tagged as `working-frontend-v1`
- ✅ Physical backups created: `package.json.backup`, `package-lock.json.backup`
- ✅ Installed packages backed up: `installed-packages-backup.txt`
- ✅ Working on branch: `safe-cleanup`

## 🔄 ROLLBACK INSTRUCTIONS
```bash
# If anything breaks, immediately restore:
git checkout master               # Return to working state
# OR
git checkout working-frontend-v1  # Return to tagged version
# OR
cp package.json.backup package.json && npm install  # Restore packages
```

## 📊 ANALYSIS RESULTS

### ✅ Safe to Remove (Dependencies)
```bash
npm run cleanup:deps
# Removes: @types/d3 @types/d3-force @types/d3-selection @types/react-window
#          d3-force d3-selection date-fns react-spring react-window recharts
```

### ✅ Safe to Install (Missing Dependencies)
```bash
npm run install:missing
# Installs: @radix-ui/react-collapsible @radix-ui/react-dropdown-menu
#           @radix-ui/react-hover-card @radix-ui/react-select
#           @radix-ui/react-toggle sonner@2.0.3
```

### ⚠️ REQUIRES MANUAL REVIEW (Files)
These files were flagged as unused but need verification:

**Probably Safe to Archive:**
- `src/api/validation.ts` - Test file
- `src/components/ApiTest.tsx` - Test component
- `src/services/__test-active-api.ts` - Test file
- `src/services/__test-api.ts` - Test file

**DO NOT REMOVE (False Positives):**
- `src/contexts/ClientDataContext.tsx` - Actually used via provider pattern!
- UI components in `components/ui/` - Used by imported components

**Need Investigation:**
- Hook files in `src/hooks/` - May be used by components
- `src/types/explainability.ts` - May be used by TypeScript

## 📋 CLEANUP PROCESS

### Step 1: Install Missing Dependencies (Safest)
```bash
npm run install:missing
npm run dev  # Test that app still works
```

### Step 2: Remove Unused Dependencies (Safe)
```bash
npm run cleanup:deps
npm run dev  # Test that app still works
```

### Step 3: Manual File Analysis (Careful)
```bash
npm run analyze:files  # Re-run analysis
# Manually review each flagged file before removing
```

### Step 4: Test & Commit Each Step
```bash
git add package.json package-lock.json
git commit -m "Step 1: Install missing dependencies"

git add package.json package-lock.json
git commit -m "Step 2: Remove unused dependencies"
```

## 🔍 ANALYSIS COMMANDS

```bash
npm run analyze:deps     # Check dependency usage
npm run analyze:files    # Check file usage
npm run analyze:circular # Check for circular dependencies
```

## ⚡ EMERGENCY RESTORE

If the frontend breaks at any point:

```bash
# Quick restore to working state
git checkout working-frontend-v1 -- package.json package-lock.json
npm install
npm run dev
```

## 📈 MONITORING

After each cleanup step, verify:
- ✅ `npm run dev` starts without errors
- ✅ All sidebar navigation items work
- ✅ All synced components load properly
- ✅ No console errors in browser

## 🎯 EXPECTED RESULTS

After safe cleanup:
- ~10 fewer unused dependencies
- Missing dependencies installed
- Cleaner package.json
- Same functionality
- Faster build times
- Smaller bundle size

## ⚠️ WHAT NOT TO DO

❌ Never remove files without verification
❌ Never batch multiple changes without testing
❌ Never remove anything from `components/quality/`, `components/navigation/`, etc.
❌ Never touch the working App.tsx or core components
❌ Never remove `ClientDataContext.tsx` (it's actually used!)

## 🎉 SUCCESS CRITERIA

Cleanup is successful when:
- All navigation items work
- No console errors
- App loads faster
- Bundle size reduced
- Dependencies are only what's actually used