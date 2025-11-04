# 🚀 Team Onboarding Templates & Generators

## 🎯 **Complete Team Bootstrap System**

This document provides the **practical tooling** that enables any use-case team to get a **fully compliant frontend** up and running in **under 1 hour**.

---

## 🏭 **Team Starter Kit CLI**

### **1. Installation & Setup**
```bash
# Install the team generator globally
npm install -g @company/create-team-frontend

# Or use npx for one-time usage
npx @company/create-team-frontend@latest
```

### **2. Team Generation Command**
```bash
# Interactive mode
npx create-team-frontend

# Direct mode with options
npx create-team-frontend security-video \
  --template agent-dashboard \
  --features "kpis,pipeline,quality,real-time" \
  --auth enabled \
  --deployment vercel
```

### **3. Generated Structure**
```
security-video-frontend/
├── 📁 src/
│   ├── 📁 components/           # Team-specific components
│   │   ├── SecurityVideo_ThreatDetector.tsx
│   │   ├── SecurityVideo_VideoPlayer.tsx
│   │   └── SecurityVideo_IncidentReporter.tsx
│   ├── 📁 pages/               # Route pages
│   │   ├── dashboard.tsx
│   │   ├── incidents.tsx
│   │   └── settings.tsx
│   ├── 📁 hooks/               # Custom hooks
│   │   ├── useSecurityVideoData.ts
│   │   └── useThreatDetection.ts
│   ├── 📁 stores/              # State management
│   │   └── securityVideoStore.ts
│   ├── 📁 config/              # Team configuration
│   │   ├── dashboard.config.ts
│   │   ├── agent.config.ts
│   │   └── api.config.ts
│   └── 📁 types/               # TypeScript types
│       └── securityVideo.types.ts
├── 📁 tests/                   # Test files
│   ├── __mocks__/
│   ├── components/
│   └── e2e/
├── 📁 docs/                    # Team documentation
│   ├── README.md
│   ├── SETUP.md
│   └── DEPLOYMENT.md
├── 📄 .eslintrc.js            # Inherited + team rules
├── 📄 tsconfig.json           # TypeScript config
├── 📄 tailwind.config.js      # Design system config
├── 📄 package.json            # Dependencies
├── 📄 vite.config.ts          # Build config
└── 📄 .env.example            # Environment template
```

---

## 🎨 **Template Options**

### **Template 1: Agent Dashboard** (Most Common)
```yaml
name: agent-dashboard
description: "Complete agent workflow visualization with human-AI collaboration"

includes:
  - KPI Cards Grid
  - Agent Orchestration Pipeline
  - Quality Validation Radar
  - Human-AI Collaboration Panel
  - Standards Compliance Tracker
  - Real-time WebSocket integration

features:
  - Authentication
  - Role-based access
  - Data filtering
  - Export functionality
  - Mobile responsive

tech_stack:
  - React 18 + TypeScript
  - Vite build system
  - TailwindCSS + Design tokens
  - TanStack Query for data
  - WebSocket for real-time
  - Vitest for testing
```

### **Template 2: Validation Interface**
```yaml
name: validation-interface
description: "Human validation workflow with task management"

includes:
  - Validation Dashboard
  - Task Queue Management
  - Approval/Rejection Forms
  - Progress Tracking
  - Batch Operations
  - Analytics Panel

features:
  - Task prioritization
  - Collaborative validation
  - Deadline tracking
  - Performance metrics
  - Audit trails

tech_stack:
  - Form libraries (React Hook Form)
  - State management (Zustand)
  - Calendar/scheduling
  - File upload/preview
  - Print/PDF export
```

### **Template 3: Analytics Dashboard**
```yaml
name: analytics-dashboard
description: "Data visualization and business intelligence"

includes:
  - KPI Overview
  - Interactive Charts
  - Drill-down Reports
  - Trend Analysis
  - Comparative Views
  - Export Tools

features:
  - Date range selection
  - Chart customization
  - Data export (CSV, PDF)
  - Scheduled reports
  - Alert thresholds

tech_stack:
  - Recharts for visualization
  - Date picker libraries
  - PDF generation
  - CSV export
  - Caching strategies
```

---

## 🔧 **Component Generator**

### **1. Generate Individual Components**
```bash
# Generate a new component
npx generate-component ThreatDetector \
  --team security-video \
  --type visualization \
  --props "threats,onThreatClick,realTime" \
  --tests \
  --stories

# Generated files:
# - src/components/SecurityVideo_ThreatDetector.tsx
# - src/components/SecurityVideo_ThreatDetector.test.tsx
# - src/components/SecurityVideo_ThreatDetector.stories.tsx
# - src/components/SecurityVideo_ThreatDetector.types.ts
```

### **2. Component Template**
```typescript
// Generated: SecurityVideo_ThreatDetector.tsx
import React from 'react';
import { Card, Alert, Badge } from '@company/ui';
import { cn } from '@company/utils';
import { ThreatDetectorProps } from './SecurityVideo_ThreatDetector.types';

export const SecurityVideo_ThreatDetector: React.FC<ThreatDetectorProps> = ({
  threats,
  onThreatClick,
  realTime = false,
  className,
  ...props
}) => {
  // Auto-generated hooks for data management
  const { data: liveThreats } = useRealTimeThreats({ enabled: realTime });
  const { mutate: reportThreat } = useReportThreat();

  // Merge props data with real-time data
  const allThreats = realTime ? [...threats, ...liveThreats] : threats;

  return (
    <Card className={cn('security-video-threat-detector', className)} {...props}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Threat Detection</h3>
        {realTime && (
          <Badge variant="success">
            🔴 Live
          </Badge>
        )}
      </div>

      <div className="space-y-2">
        {allThreats.map(threat => (
          <ThreatItem
            key={threat.id}
            threat={threat}
            onClick={() => onThreatClick?.(threat)}
          />
        ))}
      </div>

      {allThreats.length === 0 && (
        <Alert variant="info">
          No threats detected
        </Alert>
      )}
    </Card>
  );
};
```

### **3. Auto-generated Tests**
```typescript
// Generated: SecurityVideo_ThreatDetector.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { SecurityVideo_ThreatDetector } from './SecurityVideo_ThreatDetector';

const mockThreats = [
  { id: '1', level: 'high', description: 'Suspicious behavior detected' },
  { id: '2', level: 'medium', description: 'Unauthorized access attempt' }
];

describe('SecurityVideo_ThreatDetector', () => {
  it('renders threats correctly', () => {
    render(
      <SecurityVideo_ThreatDetector
        threats={mockThreats}
        onThreatClick={jest.fn()}
      />
    );

    expect(screen.getByText('Threat Detection')).toBeInTheDocument();
    expect(screen.getByText('Suspicious behavior detected')).toBeInTheDocument();
  });

  it('handles threat clicks', () => {
    const onThreatClick = jest.fn();
    render(
      <SecurityVideo_ThreatDetector
        threats={mockThreats}
        onThreatClick={onThreatClick}
      />
    );

    fireEvent.click(screen.getByText('Suspicious behavior detected'));
    expect(onThreatClick).toHaveBeenCalledWith(mockThreats[0]);
  });

  it('shows live indicator when real-time enabled', () => {
    render(
      <SecurityVideo_ThreatDetector
        threats={[]}
        realTime={true}
      />
    );

    expect(screen.getByText('🔴 Live')).toBeInTheDocument();
  });
});
```

---

## 📄 **Page Generator**

### **1. Generate Dashboard Page**
```bash
npx generate-page dashboard \
  --team security-video \
  --layout agent-dashboard \
  --sections "kpis,pipeline,quality,custom" \
  --auth required
```

### **2. Generated Dashboard**
```typescript
// Generated: src/pages/dashboard.tsx
import React from 'react';
import { DashboardLayout, KPICard, Grid } from '@company/ui';
import { AgentPipeline, QualityRadar, HumanAIPanel } from '@company/agent-ui';
import { SecurityVideo_ThreatDetector, SecurityVideo_VideoPlayer } from '../components';
import { useSecurityVideoData } from '../hooks/useSecurityVideoData';
import { withAuth } from '@company/auth';

const SecurityVideoDashboard: React.FC = () => {
  const { data, isLoading, error } = useSecurityVideoData();

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} />;
  if (!data) return <EmptyState />;

  return (
    <DashboardLayout
      title="Security Video Analysis"
      subtitle="Real-time threat detection and analysis"
    >
      {/* KPI Section - Required */}
      <Grid cols={4} className="mb-8">
        <KPICard
          title="Overall Confidence"
          value={`${data.overallConfidence}%`}
          status={data.overallConfidence > 85 ? 'success' : 'warning'}
          icon="🎯"
        />
        <KPICard
          title="Faces Detected"
          value={data.facesDetected}
          subtitle="Current frame"
          icon="👤"
        />
        <KPICard
          title="Threat Level"
          value={data.threatLevel}
          status={data.threatLevel === 'high' ? 'error' : 'success'}
          icon="⚠️"
        />
        <KPICard
          title="Human Review"
          value={data.humanReviewStatus}
          subtitle={data.humanReviewReason}
          icon="👥"
        />
      </Grid>

      {/* Agent Pipeline - Required */}
      <AgentPipeline
        stages={data.pipeline.stages}
        currentStage={data.pipeline.currentStage}
        stageResults={data.pipeline.stageResults}
        className="mb-8"
      />

      {/* Quality & Human-AI - Required */}
      <Grid cols={2} className="mb-8">
        <QualityRadar
          dimensions={data.quality.dimensions}
          values={data.quality.scores}
          thresholds={data.quality.thresholds}
        />
        <HumanAIPanel
          aiResults={data.aiResults}
          humanReview={data.humanReview}
          escalationTriggers={data.escalationTriggers}
        />
      </Grid>

      {/* Custom Section - Team-specific */}
      <Grid cols={2} className="mb-8">
        <SecurityVideo_VideoPlayer
          videoUrl={data.currentVideo.url}
          annotations={data.currentVideo.annotations}
          onAnnotationClick={handleAnnotationClick}
        />
        <SecurityVideo_ThreatDetector
          threats={data.threats}
          onThreatClick={handleThreatClick}
          realTime={true}
        />
      </Grid>
    </DashboardLayout>
  );
};

export default withAuth(SecurityVideoDashboard, { role: 'security_analyst' });
```

---

## 🔌 **Hook Generator**

### **1. Generate Data Hook**
```bash
npx generate-hook useSecurityVideoData \
  --team security-video \
  --type data-fetching \
  --websocket \
  --caching
```

### **2. Generated Hook**
```typescript
// Generated: src/hooks/useSecurityVideoData.ts
import { useQuery } from '@tanstack/react-query';
import { useWebSocket } from '@company/hooks';
import { SecurityVideoData } from '../types';

export interface UseSecurityVideoDataOptions {
  videoId?: string;
  realTime?: boolean;
  refreshInterval?: number;
}

export const useSecurityVideoData = (options: UseSecurityVideoDataOptions = {}) => {
  const { videoId, realTime = true, refreshInterval = 5000 } = options;

  // Base data fetching
  const query = useQuery({
    queryKey: ['security-video', videoId],
    queryFn: () => fetchSecurityVideoData(videoId),
    refetchInterval: refreshInterval,
    staleTime: 30000,
  });

  // Real-time updates via WebSocket
  const { data: wsData, connectionStatus } = useWebSocket({
    url: `/ws/security-video/${videoId}`,
    enabled: realTime && !!videoId,
    events: {
      'threat-detected': handleThreatDetected,
      'face-recognized': handleFaceRecognized,
      'quality-updated': handleQualityUpdated,
      'human-review-requested': handleHumanReviewRequested
    }
  });

  // Merge static and real-time data
  const mergedData = React.useMemo(() => {
    if (!query.data) return null;

    return {
      ...query.data,
      ...wsData,
      // Computed properties
      threatScore: calculateThreatScore(query.data, wsData),
      complianceStatus: checkComplianceStatus(query.data),
      recommendedActions: getRecommendedActions(query.data, wsData)
    };
  }, [query.data, wsData]);

  return {
    ...query,
    data: mergedData,
    connectionStatus,
    // Helper methods
    refetchData: query.refetch,
    invalidateData: () => queryClient.invalidateQueries(['security-video', videoId])
  };
};

// Auto-generated helper functions
const fetchSecurityVideoData = async (videoId?: string): Promise<SecurityVideoData> => {
  const response = await fetch(`/api/security-video/${videoId || 'current'}`);
  if (!response.ok) throw new Error('Failed to fetch security video data');
  return response.json();
};

const calculateThreatScore = (data: SecurityVideoData, wsData: any): number => {
  // Team-specific threat calculation logic
  return 0;
};

const checkComplianceStatus = (data: SecurityVideoData): 'compliant' | 'warning' | 'violation' => {
  // Team-specific compliance logic
  return 'compliant';
};

const getRecommendedActions = (data: SecurityVideoData, wsData: any): string[] => {
  // Team-specific recommendation logic
  return [];
};
```

---

## 📋 **Configuration Generator**

### **1. Team Configuration**
```typescript
// Generated: src/config/dashboard.config.ts
export const securityVideoDashboardConfig = {
  team: 'security-video',
  displayName: 'Security Video Analysis',

  kpis: [
    {
      key: 'overall_confidence',
      title: 'Overall Confidence',
      dataKey: 'overallConfidence',
      format: 'percentage',
      icon: '🎯',
      getStatus: (value: number) => value > 85 ? 'success' : value > 70 ? 'warning' : 'error'
    },
    {
      key: 'faces_detected',
      title: 'Faces Detected',
      dataKey: 'facesDetected',
      format: 'number',
      icon: '👤'
    },
    {
      key: 'threat_level',
      title: 'Threat Level',
      dataKey: 'threatLevel',
      format: 'text',
      icon: '⚠️',
      getStatus: (value: string) => value === 'high' ? 'error' : value === 'medium' ? 'warning' : 'success'
    },
    {
      key: 'human_review_status',
      title: 'Human Review',
      dataKey: 'humanReviewStatus',
      format: 'text',
      icon: '👥'
    }
  ],

  quality: {
    dimensions: [
      { key: 'bbox_accuracy', name: 'Bbox Accuracy', weight: 0.35, threshold: 0.85 },
      { key: 'temporal_consistency', name: 'Temporal Consistency', weight: 0.25, threshold: 0.95 },
      { key: 'behavior_accuracy', name: 'Behavior Accuracy', weight: 0.25, threshold: 0.80 },
      { key: 'completeness', name: 'Completeness', weight: 0.15, threshold: 0.95 }
    ],
    escalationTriggers: [
      'confidence_below_threshold',
      'multiple_faces_detected',
      'suspicious_behavior_found',
      'quality_validation_failed'
    ]
  },

  pipeline: {
    stages: [
      { key: 'face_detection', name: 'Face Detection', type: 'ai', icon: '🤖' },
      { key: 'face_quality_validation', name: 'Face Quality Check', type: 'quality', icon: '🔍' },
      { key: 'behavior_classification', name: 'Behavior Analysis', type: 'ai', icon: '🤖' },
      { key: 'behavior_quality_validation', name: 'Behavior Quality Check', type: 'quality', icon: '🔍' },
      { key: 'human_review_assessment', name: 'Human Review Assessment', type: 'routing', icon: '🔄' },
      { key: 'human_review', name: 'Human Review', type: 'human', icon: '👥' },
      { key: 'final_integration', name: 'Final Integration', type: 'system', icon: '📋' }
    ]
  },

  customSections: [
    {
      id: 'video-preview',
      title: 'Live Video Feed',
      component: 'SecurityVideo_VideoPlayer',
      position: 'bottom-left'
    },
    {
      id: 'threat-timeline',
      title: 'Threat Detection Timeline',
      component: 'SecurityVideo_ThreatDetector',
      position: 'bottom-right'
    }
  ]
};
```

---

## 🎭 **Quick Start Scripts**

### **1. Team Setup Script**
```bash
#!/bin/bash
# setup-team.sh

TEAM_NAME=$1
TEMPLATE=$2

echo "🚀 Setting up $TEAM_NAME frontend..."

# Generate project
npx create-team-frontend $TEAM_NAME --template $TEMPLATE

# Enter project directory
cd $TEAM_NAME-frontend

# Install dependencies
npm install

# Set up git
git init
git add .
git commit -m "Initial commit - $TEAM_NAME frontend"

# Run development server
npm run dev

echo "✅ $TEAM_NAME frontend ready at http://localhost:5173"
```

### **2. Component Addition Script**
```bash
#!/bin/bash
# add-component.sh

COMPONENT_NAME=$1
TEAM_NAME=$2

echo "🔧 Adding $COMPONENT_NAME to $TEAM_NAME..."

# Generate component
npx generate-component $COMPONENT_NAME \
  --team $TEAM_NAME \
  --tests \
  --stories

# Update exports
echo "export { ${TEAM_NAME}_${COMPONENT_NAME} } from './${TEAM_NAME}_${COMPONENT_NAME}';" >> src/components/index.ts

# Run tests
npm run test $COMPONENT_NAME

echo "✅ $COMPONENT_NAME added successfully"
```

---

## 📚 **Documentation Generator**

### **1. Auto-generated README**
```markdown
# Security Video Frontend

Auto-generated frontend for the Security Video Analysis team.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

## 📁 Project Structure

- `src/components/` - Team-specific components
- `src/pages/` - Application pages
- `src/hooks/` - Custom React hooks
- `src/config/` - Team configuration
- `tests/` - Test files

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run test` - Run tests
- `npm run lint` - Lint code
- `npm run storybook` - View component library

## 📊 Team-Specific Features

- Real-time threat detection
- Video annotation tools
- Compliance tracking
- Human review workflow

## 🤝 Contributing

Please follow the [Frontend Standards](../docs/FRONTEND_STANDARDS.md) when contributing.
```

### **2. API Documentation**
```typescript
// Auto-generated API documentation
/**
 * Security Video Data Hook
 *
 * @example
 * ```tsx
 * const { data, isLoading } = useSecurityVideoData({
 *   videoId: 'video-123',
 *   realTime: true
 * });
 * ```
 */
export const useSecurityVideoData = (options: UseSecurityVideoDataOptions) => {
  // Implementation
};
```

---

## ✅ **Complete Onboarding Checklist**

```markdown
## Team Onboarding Checklist

### Initial Setup (30 minutes)
- [ ] Run `npx create-team-frontend <team-name>`
- [ ] Choose appropriate template
- [ ] Verify all dependencies installed
- [ ] Start development server
- [ ] Confirm dashboard loads correctly

### Customization (2-4 hours)
- [ ] Review team configuration
- [ ] Add team-specific KPIs
- [ ] Customize pipeline stages
- [ ] Add domain-specific components
- [ ] Configure API endpoints

### Testing & Quality (2-3 hours)
- [ ] Write component tests
- [ ] Run accessibility audit
- [ ] Performance optimization
- [ ] Code review with frontend team

### Deployment (1 hour)
- [ ] Set up CI/CD pipeline
- [ ] Deploy to staging
- [ ] Verify production build
- [ ] Set up monitoring

### Documentation (30 minutes)
- [ ] Update team README
- [ ] Document custom components
- [ ] Add troubleshooting guide
```

With these generators and templates, any team can have a **fully compliant, production-ready frontend** in **under 4 hours**! 🎉

<function_calls>
<invoke name="TodoWrite">
<parameter name="todos">[{"content": "Create Frontend Standardization Framework document", "status": "completed", "activeForm": "Creating Frontend Standardization Framework document"}, {"content": "Define mandatory vs optional frontend requirements for teams", "status": "completed", "activeForm": "Defining mandatory vs optional frontend requirements"}, {"content": "Design component inheritance system", "status": "completed", "activeForm": "Designing component inheritance system"}, {"content": "Create team onboarding templates and generators", "status": "completed", "activeForm": "Creating team onboarding templates and generators"}, {"content": "Establish enforcement mechanisms and CI/CD checks", "status": "in_progress", "activeForm": "Establishing enforcement mechanisms and CI/CD checks"}]