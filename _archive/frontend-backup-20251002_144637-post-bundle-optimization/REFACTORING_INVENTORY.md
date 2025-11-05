# Frontend Refactoring Inventory

## Analysis Summary
- **Total Components**: 140 TypeScript/React files
- **Unimported Files**: 14 files (safe to remove/review)
- **Unused Dependencies**: 6 packages (safe to remove)
- **Missing Dependencies**: 5 packages (need to install)

## HIGH PRIORITY: Safe to Remove (14 Files)

### Unused Source Files
These files are not imported anywhere and can be safely removed:
1. `src/api/validation.ts` - API validation utilities
2. `src/components/ApiTest.tsx` - Test component
3. `src/config/env.validation.ts` - Environment validation
4. `src/contexts/ClientDataContext.tsx` - Duplicate context (we have this in contexts/)
5. `src/data/enhancedClientData.ts` - Static data file
6. `src/hooks/useActiveComponents.ts` - Unused hook
7. `src/hooks/useCorrectionMetrics.ts` - Unused hook
8. `src/hooks/useWorkspaceData.ts` - Unused hook
9. `src/services/__test-active-api.ts` - Test service
10. `src/services/__test-api.ts` - Test service
11. `src/services/index.ts` - Empty/unused index
12. `src/services/pipelineApi.ts` - Unused API service
13. `src/types/explainability.ts` - Unused type definitions
14. `src/utils/dashboardDataAdapter.ts` - Unused utility

### Unused Dependencies (Safe to Remove)
1. `@radix-ui/react-collapsible` - Not used
2. `@radix-ui/react-dropdown-menu` - Not used
3. `@radix-ui/react-hover-card` - Not used
4. `@radix-ui/react-select` - Not used
5. `@radix-ui/react-toggle` - Not used
6. `react-force-graph-2d` - Not used

## MEDIUM PRIORITY: Need Dependencies

### Missing Dependencies (Need to Install)
1. `@eslint/js` - For ESLint configuration
2. `@emotion/is-prop-valid` - For styled components
3. `react-spring` - Used in MagneticConnectionOverlay.tsx
4. Import path issues to resolve:
   - `@components/explainability` path in ValidationReviewDisplay.tsx
   - `@components/ui` path in ValidationReviewDisplay.tsx

## COMPONENT STRUCTURE ANALYSIS

### Current Directory Structure
```
components/
├── agents/                    # 1 file - AIAgentsDashboard.tsx
├── enhanced-existing/         # 2 files - Index + EnhancedGuidelineIntelligenceCenterWithClientData.tsx
├── explainability/           # Unknown count - need investigation
├── navigation/               # Unknown count - need investigation
├── pipeline-showcase/        # ~50+ files in stages/ and displays/
├── projects/                 # Unknown count - need investigation
├── quality/                  # 4 files (recently synced from frontend-moe)
├── shared/                   # 1 file - ClientProjectSelector.tsx
├── ui/                       # Unknown count - UI components
├── workflow/                 # 1 file - WorkflowShowcase.tsx
├── workflow-builder/         # ~20 files - Complex workflow components
├── AnimatedMetricCounter.tsx # Standalone component
└── PriorProjectsSimple.tsx   # Standalone component
```

### Key Findings
1. **Pipeline Showcase** has the most files (~50+) - needs careful review
2. **Workflow Builder** has complex interdependencies
3. **Quality Components** are actively used (recently synced)
4. Several **standalone components** at root level should be organized

## REFACTORING PHASES

### Phase 1: Safe Cleanup (LOW RISK)
- Remove 14 unimported files
- Remove 6 unused dependencies
- Install 2 missing dependencies
- Fix import path issues

### Phase 2: Component Organization (MEDIUM RISK)
- Move standalone components to appropriate directories
- Consolidate similar components
- Fix import paths after moves

### Phase 3: Pipeline Showcase Review (HIGH RISK)
- Analyze which showcase components are actually used
- Many appear to be variations/experiments
- Consider archiving unused showcases

### Phase 4: Structure Optimization (HIGH RISK)
- Implement new directory structure
- Update all import paths
- Test all functionality

## RISK ASSESSMENT

### LOW RISK (Phase 1)
- Removing unused files/dependencies
- Files aren't imported, so removal is safe
- Dependencies aren't used, so removal is safe

### MEDIUM RISK (Phase 2)
- Moving components requires updating imports
- Systematic testing required
- Rollback plan essential

### HIGH RISK (Phase 3 & 4)
- Pipeline showcase components may have hidden dependencies
- Large-scale restructuring requires comprehensive testing
- Potential for breaking production build

## RECOMMENDED EXECUTION ORDER

1. **Start with Phase 1** - Maximum safety, immediate benefits
2. **Create git backup branch** before any changes
3. **Test thoroughly** after each phase
4. **Only proceed** if previous phase successful
5. **Document all changes** for potential rollback

## SUCCESS METRICS

- [ ] Frontend still loads and functions normally
- [ ] All navigation items still work
- [ ] Production build still succeeds
- [ ] Bundle size reduced
- [ ] No TypeScript errors
- [ ] No import path errors
- [ ] Cleaner component organization

---
*This inventory provides a systematic approach to safely refactoring while minimizing risk.*