# Security to Surgical Robotics Component Audit

## Phase 1: Component Inventory

| Component Path | Type | Import Status | Security References | Transformation Priority |
|----------------|------|---------------|-------------------|------------------------|
| **PAGES** |
| `src/pages/SecurityQualityAnalyticsPage.tsx` | Page | ✅ IMPORTED in App.tsx | HIGH - Security analytics | 🔴 CRITICAL |
| `src/pages/SecurityQualityBuilderPage.tsx` | Page | ✅ IMPORTED in App.tsx | HIGH - Security builder | 🔴 CRITICAL |
| `src/pages/RiskCompliancePage.tsx` | Page | - | MEDIUM - Risk management | 🟡 HIGH |
| `src/pages/HumanAgentsAnalytics.tsx` | Page | - | MEDIUM - Human analysts | 🟡 HIGH |
| **COMPONENTS - Security Quality** |
| `src/components/security-quality/EnhancedSecurityQualityAnalytics.tsx` | Component | ✅ IMPORTED | HIGH - Analytics dashboard | 🔴 CRITICAL |
| `src/components/security-quality/SecurityQualitySystemBuilder.tsx` | Component | ✅ IMPORTED | HIGH - System builder | 🔴 CRITICAL |
| `src/components/security-quality/video-agents/SecurityVideoQualityAgents.tsx` | Component | ✅ IMPORTED in App.tsx | HIGH - Video agents | 🔴 CRITICAL |
| **COMPONENTS - Security Operations** |
| `src/components/security-operations/SecurityWorkflowLiveOperations.tsx` | Component | ✅ IMPORTED in App.tsx | HIGH - Live operations | 🔴 CRITICAL |
| **COMPONENTS - Human Agents** |
| `src/components/human-agents/SecurityTrainingEffectivenessDashboard.tsx` | Component | ✅ IMPORTED | MEDIUM - Training dashboard | 🟡 HIGH |
| `src/components/human-agents/SecurityAnalystLeaderboard.tsx` | Component | ✅ IMPORTED | MEDIUM - Analyst leaderboard | 🟡 HIGH |
| `src/components/human-agents/SecurityTemporalAnalytics.tsx` | Component | ✅ IMPORTED | MEDIUM - Temporal analytics | 🟡 HIGH |
| **COMPONENTS - Risk** |
| `src/components/risk/SecurityVideoQualityRiskRegister.tsx` | Component | ✅ IMPORTED | HIGH - Risk register | 🔴 CRITICAL |
| **COMPONENTS - Progressive** |
| `src/components/security-progressive/SecurityProgressiveDisclosure.tsx` | Component | ❌ NOT IMPORTED | LOW - Progressive UI | 🟢 LOW |
| `src/components/security-progressive/SecuritySmartProgressiveInterface.tsx` | Component | ❌ NOT IMPORTED | LOW - Progressive UI | 🟢 LOW |
| **COMPONENTS - Stakeholder** |
| `src/components/security-stakeholder/SecurityStakeholderReviewInterface.tsx` | Component | ❌ NOT IMPORTED | LOW - Stakeholder review | 🟢 LOW |
| **COMPONENTS - Timeline** |
| `src/components/security-timeline/SecurityQualityTimelineStudio.tsx` | Component | ❌ NOT IMPORTED | LOW - Timeline studio | 🟢 LOW |
| **COMPONENTS - Workflow Builder** |
| `src/components/security-workflow-builder/SecurityWorkflowBuilder.tsx` | Component | ❌ NOT IMPORTED | LOW - Workflow builder | 🟢 LOW |
| **COMPONENTS - UI** |
| `src/components/ui/SecurityMenuControls.tsx` | UI Component | ❌ NOT IMPORTED | LOW - Menu controls | 🟢 LOW |
| **HOOKS** |
| `src/hooks/useSecurityMenuToggle.ts` | Hook | ❌ NOT IMPORTED | LOW - Menu toggle | 🟢 LOW |
| `src/hooks/useSecurityVideoData.ts` | Hook | ❌ NOT IMPORTED | LOW - Video data | 🟢 LOW |

## Priority Legend
- 🔴 CRITICAL: Actively imported and used in the application
- 🟡 HIGH: Important components that may be used
- 🟢 LOW: Not currently imported, safe to transform later

## Next Steps
1. Start with CRITICAL priority components (🔴)
2. Audit each component line by line for security terminology
3. Create surgical data mappings for each component
4. Generate surgical data JSON files
5. Transform components to use surgical robotics terminology and data