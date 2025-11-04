# Frontend Architecture Recommendation for Multi-Team Platform

## 🎯 Recommended Approach: **Monorepo with Workspaces**

### Why This Approach?

1. **Team Independence**: Each team can develop in isolation
2. **Code Sharing**: Easy to share components and utilities
3. **Consistent Standards**: Enforced through shared configs
4. **Easy Integration**: Simple to compose into main platform
5. **Version Control**: All code in one repo, easier to manage

## 📁 Proposed Structure

```
agenticquality-team/
├── frontend/                              # Main workspace root
│   ├── apps/                             # Deployable applications
│   │   ├── platform/                     # Main integrated platform
│   │   │   ├── app/
│   │   │   │   ├── (routes)/            # Route groups
│   │   │   │   │   ├── surgical/
│   │   │   │   │   │   ├── layout.tsx
│   │   │   │   │   │   ├── page.tsx
│   │   │   │   │   │   └── [subroutes]/
│   │   │   │   │   ├── warehouse/
│   │   │   │   │   ├── pcb/
│   │   │   │   │   └── agricultural/
│   │   │   │   ├── layout.tsx           # Root layout
│   │   │   │   └── page.tsx             # Landing page
│   │   │   ├── components/              # Platform-specific components
│   │   │   │   ├── navigation/
│   │   │   │   ├── dashboard/
│   │   │   │   └── common/
│   │   │   └── package.json
│   │   │
│   │   ├── surgical-dev/                # Surgical team standalone app
│   │   │   ├── app/
│   │   │   ├── package.json
│   │   │   └── README.md                # Team documentation
│   │   │
│   │   ├── warehouse-dev/               # Warehouse team standalone app
│   │   └── pcb-dev/                     # PCB team standalone app
│   │
│   ├── packages/                         # Shared packages
│   │   ├── @company/ui/                 # Core UI library
│   │   │   ├── src/
│   │   │   │   ├── primitives/          # Base components
│   │   │   │   │   ├── Button/
│   │   │   │   │   ├── Card/
│   │   │   │   │   ├── Modal/
│   │   │   │   │   └── Alert/
│   │   │   │   ├── composite/           # Complex components
│   │   │   │   │   ├── DataTable/
│   │   │   │   │   ├── Charts/
│   │   │   │   │   └── Forms/
│   │   │   │   └── index.ts
│   │   │   ├── package.json
│   │   │   └── tsconfig.json
│   │   │
│   │   ├── @company/surgical/           # Surgical domain package
│   │   │   ├── src/
│   │   │   │   ├── components/
│   │   │   │   │   ├── Viewer3D/
│   │   │   │   │   ├── AIDetection/
│   │   │   │   │   ├── Collaboration/
│   │   │   │   │   └── Emergency/
│   │   │   │   ├── hooks/
│   │   │   │   │   ├── useAnnotation.ts
│   │   │   │   │   ├── useSurgicalAI.ts
│   │   │   │   │   └── useEmergency.ts
│   │   │   │   ├── stores/              # State management
│   │   │   │   │   ├── annotationStore.ts
│   │   │   │   │   └── collaborationStore.ts
│   │   │   │   ├── types/
│   │   │   │   └── utils/
│   │   │   └── package.json
│   │   │
│   │   ├── @company/warehouse/          # Warehouse domain package
│   │   ├── @company/pcb/               # PCB domain package
│   │   │
│   │   ├── @company/design-system/      # Design tokens & themes
│   │   │   ├── src/
│   │   │   │   ├── tokens/
│   │   │   │   │   ├── colors.ts
│   │   │   │   │   ├── spacing.ts
│   │   │   │   │   ├── typography.ts
│   │   │   │   │   └── animations.ts
│   │   │   │   ├── themes/
│   │   │   │   │   ├── base.theme.ts
│   │   │   │   │   ├── surgical.theme.ts
│   │   │   │   │   ├── warehouse.theme.ts
│   │   │   │   │   └── pcb.theme.ts
│   │   │   │   └── index.ts
│   │   │   └── package.json
│   │   │
│   │   ├── @company/api/                # API client
│   │   │   ├── src/
│   │   │   │   ├── clients/
│   │   │   │   ├── hooks/
│   │   │   │   └── types/
│   │   │   └── package.json
│   │   │
│   │   └── @company/utils/              # Shared utilities
│   │       ├── src/
│   │       │   ├── auth/
│   │       │   ├── validation/
│   │       │   ├── formatting/
│   │       │   └── helpers/
│   │       └── package.json
│   │
│   ├── config/                           # Shared configuration
│   │   ├── eslint/
│   │   ├── typescript/
│   │   ├── tailwind/
│   │   └── jest/
│   │
│   ├── docs/                            # Documentation
│   │   ├── architecture/
│   │   ├── components/
│   │   └── guides/
│   │
│   ├── turbo.json                       # Turborepo configuration
│   ├── package.json                     # Root package.json
│   ├── pnpm-workspace.yaml             # PNPM workspace config
│   └── README.md
```

## 🛠️ Implementation Steps

### Phase 1: Setup Infrastructure (Week 1)

1. **Initialize Monorepo**
```bash
# Install Turborepo
pnpm add -g turbo

# Initialize workspace
cd frontend
pnpm init
touch pnpm-workspace.yaml
```

2. **Configure Workspace**
```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

3. **Setup Turborepo**
```json
// turbo.json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {},
    "test": {}
  }
}
```

### Phase 2: Extract Shared Components (Week 2)

1. **Create UI Package**
```bash
mkdir -p packages/@company/ui
cd packages/@company/ui
pnpm init
```

2. **Move Common Components**
- Button, Card, Alert components
- Create proper exports
- Add TypeScript definitions

3. **Create Design System Package**
- Extract color tokens
- Define typography scales
- Create theme variants

### Phase 3: Refactor Domain Components (Week 3-4)

1. **Surgical Package**
```typescript
// packages/@company/surgical/src/index.ts
export * from './components/Viewer3D'
export * from './components/AIDetection'
export * from './components/Collaboration'
export * from './components/Emergency'
export * from './hooks'
export * from './types'
```

2. **Update Imports**
```typescript
// Before
import Surgical3DViewer from '../components/surgical/Surgical3DViewer'

// After
import { Surgical3DViewer } from '@company/surgical'
```

### Phase 4: Create Platform App (Week 5)

1. **Setup Main Platform**
```typescript
// apps/platform/app/page.tsx
import { SurgicalDashboard } from '@company/surgical'
import { WarehouseDashboard } from '@company/warehouse'
import { PCBDashboard } from '@company/pcb'

export default function PlatformHome() {
  return (
    <div className="platform-container">
      <h1>Annotation Platform</h1>
      <div className="use-case-grid">
        {/* Unified dashboard showing all use cases */}
      </div>
    </div>
  )
}
```

2. **Implement Routing**
```typescript
// apps/platform/app/surgical/page.tsx
import { SurgicalAnnotationApp } from '@company/surgical'

export default function SurgicalPage() {
  return <SurgicalAnnotationApp />
}
```

## 📦 Package Structure Example

### UI Package
```json
// packages/@company/ui/package.json
{
  "name": "@company/ui",
  "version": "1.0.0",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": "./dist/index.js",
    "./styles": "./dist/styles.css"
  },
  "scripts": {
    "build": "tsup src/index.ts --dts",
    "dev": "tsup src/index.ts --dts --watch"
  }
}
```

### Domain Package
```json
// packages/@company/surgical/package.json
{
  "name": "@company/surgical",
  "version": "1.0.0",
  "dependencies": {
    "@company/ui": "workspace:*",
    "@company/design-system": "workspace:*",
    "three": "^0.158.0",
    "@react-three/fiber": "^8.15.0"
  }
}
```

## 🔧 Development Workflow

### For Individual Teams

```bash
# Surgical team works on their standalone app
cd apps/surgical-dev
pnpm dev

# Or work on their package
cd packages/@company/surgical
pnpm dev
```

### For Platform Team

```bash
# Run entire platform
cd frontend
turbo dev --filter=platform

# Run all apps
turbo dev

# Build everything
turbo build
```

## 🎯 Benefits

1. **Team Autonomy**
   - Each team has their own app for development
   - Can deploy independently if needed

2. **Code Reuse**
   - Shared UI components across all teams
   - Consistent design system
   - Shared utilities and hooks

3. **Type Safety**
   - TypeScript definitions flow through packages
   - Compile-time checking across boundaries

4. **Performance**
   - Turborepo caching for faster builds
   - Only rebuild changed packages
   - Parallel execution

5. **Scalability**
   - Easy to add new use cases
   - Clear separation of concerns
   - Modular architecture

## 🚀 Migration Path

### From Current Structure
```bash
# Current
/surgical-robotics/frontend/components/surgical/*

# To
/frontend/packages/@company/surgical/src/components/*
```

### Import Updates
```typescript
// Update imports gradually
// Old
import Button from '../../components/ui/button'

// New
import { Button } from '@company/ui'
```

## 📊 Example Commands

```bash
# Development
turbo dev                          # Run all apps
turbo dev --filter=surgical-dev   # Run surgical only
turbo dev --filter=platform       # Run main platform

# Building
turbo build                        # Build everything
turbo build --filter=@company/ui  # Build UI package only

# Testing
turbo test                         # Test everything
turbo test --filter=surgical      # Test surgical only

# Linting
turbo lint                         # Lint everything
```

## 🔒 Best Practices

1. **Version Management**
   - Use `workspace:*` for internal dependencies
   - Semantic versioning for packages
   - Changeset for version management

2. **Code Quality**
   - Shared ESLint config
   - Shared Prettier config
   - Pre-commit hooks with Husky

3. **Documentation**
   - README in each package
   - Storybook for UI components
   - API documentation

4. **Testing**
   - Unit tests in packages
   - Integration tests in apps
   - E2E tests for critical paths

## 🎉 Result

This structure provides:
- ✅ Team independence
- ✅ Code sharing
- ✅ Consistent quality
- ✅ Easy integration
- ✅ Scalable architecture
- ✅ Great developer experience