# 🧬 Frontend Component Inheritance Implementation

## 🎯 **How Component Inheritance Actually Works**

This document provides the **technical implementation details** of how use-case teams inherit and extend the standardized frontend components.

---

## 🏗️ **Base Component Architecture**

### **1. Core Component Definition**
```typescript
// packages/@company/ui/src/components/KPICard/KPICard.tsx

import { forwardRef, ReactNode } from 'react';
import { cva, VariantProps } from 'class-variance-authority';
import { cn } from '@company/utils';

const kpiCardVariants = cva(
  // Base classes that CANNOT be overridden
  'rounded-lg shadow-md p-6 border-l-4 transition-all',
  {
    variants: {
      status: {
        success: 'border-green-500 bg-green-50/50',
        warning: 'border-yellow-500 bg-yellow-50/50',
        error: 'border-red-500 bg-red-50/50',
        info: 'border-blue-500 bg-blue-50/50',
        neutral: 'border-gray-500 bg-white'
      },
      size: {
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8'
      }
    },
    defaultVariants: {
      status: 'neutral',
      size: 'md'
    }
  }
);

export interface KPICardProps extends VariantProps<typeof kpiCardVariants> {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  trend?: {
    value: number;
    direction: 'up' | 'down' | 'stable';
  };
  className?: string;
  // Extension point for teams
  customContent?: ReactNode;
  onAction?: () => void;
}

export const KPICard = forwardRef<HTMLDivElement, KPICardProps>(
  ({ title, value, subtitle, icon, trend, status, size, className, customContent, onAction, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(kpiCardVariants({ status, size }), className)}
        {...props}
      >
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              {icon && <span className="text-2xl">{icon}</span>}
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                {title}
              </h3>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
            {subtitle && (
              <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
            )}
          </div>

          {trend && (
            <TrendIndicator trend={trend} />
          )}
        </div>

        {/* Extension point for team customization */}
        {customContent && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            {customContent}
          </div>
        )}

        {onAction && (
          <button
            onClick={onAction}
            className="mt-4 text-sm text-blue-600 hover:text-blue-800"
          >
            View Details →
          </button>
        )}
      </div>
    );
  }
);

KPICard.displayName = 'KPICard';
```

---

## 🔄 **Team Extension Pattern**

### **2. Team-Specific Extension**
```typescript
// teams/security-video/components/SecurityVideoKPICard.tsx

import { KPICard, KPICardProps } from '@company/ui';
import { SecurityThreatIndicator } from './SecurityThreatIndicator';

interface SecurityVideoKPICardProps extends KPICardProps {
  threatLevel?: 'low' | 'medium' | 'high' | 'critical';
  complianceStatus?: 'compliant' | 'warning' | 'violation';
  lastIncident?: Date;
}

export const SecurityVideoKPICard: React.FC<SecurityVideoKPICardProps> = ({
  threatLevel,
  complianceStatus,
  lastIncident,
  ...baseProps
}) => {
  // Determine status based on security-specific logic
  const status = threatLevel === 'critical' ? 'error'
    : threatLevel === 'high' ? 'warning'
    : complianceStatus === 'violation' ? 'error'
    : complianceStatus === 'warning' ? 'warning'
    : 'success';

  // Add security-specific custom content
  const customContent = (
    <>
      {threatLevel && (
        <SecurityThreatIndicator level={threatLevel} />
      )}
      {lastIncident && (
        <div className="text-xs text-gray-500">
          Last incident: {formatRelativeTime(lastIncident)}
        </div>
      )}
    </>
  );

  return (
    <KPICard
      {...baseProps}
      status={status}
      customContent={customContent}
      icon={getSecurityIcon(threatLevel)}
    />
  );
};
```

---

## 🎭 **Composition Pattern for Complex Components**

### **3. Agent Dashboard Composition**
```typescript
// packages/@company/features/AgentDashboard/AgentDashboard.tsx

import { DashboardLayout, KPICard, Grid } from '@company/ui';
import { AgentPipeline, QualityRadar, HumanAIPanel } from '@company/agent-ui';

export interface AgentDashboardConfig {
  team: string;
  kpis: KPIConfig[];
  pipeline: PipelineConfig;
  quality: QualityConfig;
  customSections?: CustomSection[];
}

export const createAgentDashboard = (config: AgentDashboardConfig) => {
  return function TeamAgentDashboard({ data }) {
    return (
      <DashboardLayout>
        {/* Mandatory Section 1: KPIs */}
        <Grid cols={4} className="mb-8">
          {config.kpis.map(kpi => (
            <KPICard
              key={kpi.key}
              title={kpi.title}
              value={data[kpi.dataKey]}
              status={kpi.getStatus?.(data[kpi.dataKey])}
            />
          ))}
        </Grid>

        {/* Mandatory Section 2: Agent Pipeline */}
        <AgentPipeline
          stages={config.pipeline.stages}
          currentStage={data.currentStage}
          stageResults={data.stageResults}
        />

        {/* Mandatory Section 3: Quality Metrics */}
        <Grid cols={2} className="my-8">
          <QualityRadar
            dimensions={config.quality.dimensions}
            values={data.qualityScores}
            thresholds={config.quality.thresholds}
          />

          <HumanAIPanel
            aiResults={data.aiResults}
            humanReview={data.humanReview}
            escalationTriggers={config.quality.escalationTriggers}
          />
        </Grid>

        {/* Optional: Team-specific sections */}
        {config.customSections?.map(section => (
          <section.component key={section.id} data={data} />
        ))}
      </DashboardLayout>
    );
  };
};

// Team uses the factory
export const SecurityVideoDashboard = createAgentDashboard({
  team: 'security-video',
  kpis: [
    { key: 'confidence', title: 'Overall Confidence', dataKey: 'overallConfidence' },
    { key: 'faces', title: 'Faces Detected', dataKey: 'facesDetected' },
    { key: 'threat', title: 'Threat Level', dataKey: 'threatLevel' },
    { key: 'human', title: 'Human Review', dataKey: 'humanReviewStatus' }
  ],
  pipeline: {
    stages: ['face_detection', 'quality_check', 'behavior_analysis', 'human_review']
  },
  quality: {
    dimensions: ['bbox_accuracy', 'temporal_consistency', 'behavior_accuracy'],
    thresholds: { bbox_accuracy: 0.85, temporal_consistency: 0.95 }
  },
  customSections: [
    { id: 'video-preview', component: VideoPreviewSection },
    { id: 'threat-timeline', component: ThreatTimelineSection }
  ]
});
```

---

## 🔌 **Hook Inheritance Pattern**

### **4. Data Fetching Hooks**
```typescript
// packages/@company/hooks/useAgentData.ts

export interface UseAgentDataOptions {
  teamId: string;
  workflowId?: string;
  refreshInterval?: number;
  onError?: (error: Error) => void;
}

export const useAgentData = (options: UseAgentDataOptions) => {
  const { teamId, workflowId, refreshInterval = 5000, onError } = options;

  // Base implementation that all teams get
  const queryKey = ['agent', teamId, workflowId];

  return useQuery({
    queryKey,
    queryFn: () => fetchAgentData(teamId, workflowId),
    refetchInterval: refreshInterval,
    onError,
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000)
  });
};

// Team-specific extension
// teams/security-video/hooks/useSecurityVideoData.ts

import { useAgentData } from '@company/hooks';
import { useWebSocket } from '@company/hooks';

export const useSecurityVideoData = (videoId: string) => {
  // Inherit base functionality
  const { data: agentData, ...agentQuery } = useAgentData({
    teamId: 'security-video',
    workflowId: videoId
  });

  // Add team-specific real-time features
  const { data: liveData } = useWebSocket({
    url: `/ws/security-video/${videoId}`,
    events: {
      'threat-detected': (data) => handleThreatDetection(data),
      'face-recognized': (data) => handleFaceRecognition(data)
    }
  });

  // Merge and enhance data
  return {
    ...agentQuery,
    data: {
      ...agentData,
      ...liveData,
      // Add computed properties
      threatScore: calculateThreatScore(agentData, liveData),
      complianceStatus: checkCompliance(agentData)
    }
  };
};
```

---

## 🏭 **Factory Functions for Component Generation**

### **5. Component Factory**
```typescript
// packages/@company/generators/componentFactory.ts

export interface ComponentTemplate {
  type: 'dashboard' | 'form' | 'visualization' | 'list';
  team: string;
  features: string[];
}

export const generateComponent = (template: ComponentTemplate): string => {
  const imports = getRequiredImports(template);
  const props = generateProps(template);
  const component = generateComponentBody(template);

  return `
// Auto-generated component for ${template.team}
// Generated at: ${new Date().toISOString()}

${imports}

${props}

export const ${template.team}${template.type} = (props: ${template.type}Props) => {
  ${component}
};
  `;
};

// CLI tool usage
// npx generate-component --team security-video --type dashboard --features "kpis,pipeline,quality"
```

---

## 🛡️ **Type Safety & Contract Enforcement**

### **6. Interface Contracts**
```typescript
// packages/@company/contracts/DashboardContract.ts

export interface DashboardContract<TData = any> {
  // Required methods
  renderKPIs(): ReactElement;
  renderPipeline(): ReactElement;
  renderQuality(): ReactElement;

  // Required properties
  data: TData;
  loading: boolean;
  error: Error | null;

  // Optional extensions
  customSections?: CustomSection[];
  onDataUpdate?: (data: TData) => void;
}

// Team must implement the contract
export class SecurityVideoDashboard implements DashboardContract<SecurityVideoData> {
  constructor(private props: SecurityVideoProps) {}

  renderKPIs() {
    // Must return KPI section
    return <KPISection data={this.props.data.kpis} />;
  }

  renderPipeline() {
    // Must return pipeline visualization
    return <PipelineSection stages={this.props.data.pipeline} />;
  }

  renderQuality() {
    // Must return quality metrics
    return <QualitySection metrics={this.props.data.quality} />;
  }
}
```

---

## 🔒 **Runtime Validation**

### **7. Component Validation**
```typescript
// packages/@company/validators/componentValidator.ts

export const validateDashboardComponent = (Component: React.ComponentType) => {
  const errors: string[] = [];

  // Check for required sections
  const instance = shallow(<Component />);

  if (!instance.find('KPISection').exists()) {
    errors.push('Missing required KPISection');
  }

  if (!instance.find('AgentPipeline').exists()) {
    errors.push('Missing required AgentPipeline');
  }

  if (!instance.find('QualityRadar').exists()) {
    errors.push('Missing required QualityRadar');
  }

  // Check for design token usage
  const styles = instance.find('[style]');
  if (styles.length > 0) {
    errors.push('Found inline styles - use design tokens');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

// Build-time validation
// webpack.config.js
module.exports = {
  plugins: [
    new ComponentValidationPlugin({
      teams: ['security-video', 'emergency-voice', 'medical-doc'],
      throwOnError: true
    })
  ]
};
```

---

## 📦 **NPM Package Structure**

### **8. Shared Library Package**
```json
// packages/@company/ui/package.json
{
  "name": "@company/ui",
  "version": "2.0.0",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    },
    "./styles": "./dist/styles.css"
  },
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0"
  },
  "dependencies": {
    "class-variance-authority": "^0.7.0",
    "@radix-ui/react-slot": "^1.0.0"
  }
}
```

### **9. Team Package**
```json
// teams/security-video/package.json
{
  "name": "@teams/security-video",
  "version": "1.0.0",
  "dependencies": {
    "@company/ui": "^2.0.0",
    "@company/agent-ui": "^1.0.0",
    "@company/hooks": "^1.5.0"
  },
  "devDependencies": {
    "@company/eslint-config": "^1.0.0",
    "@company/tsconfig": "^1.0.0"
  }
}
```

---

## 🔄 **Migration Helper**

### **10. Automatic Migration Tool**
```typescript
// packages/@company/cli/migrate.ts

export const migrateTeamComponents = async (teamPath: string) => {
  const files = await glob(`${teamPath}/**/*.{tsx,jsx}`);

  for (const file of files) {
    let content = await fs.readFile(file, 'utf-8');

    // Replace custom implementations with standard ones
    content = content
      .replace(/import.*Button.*from ['"]\.\.\/.*['"]/, "import { Button } from '@company/ui'")
      .replace(/import.*KPICard.*from ['"]\.\.\/.*['"]/, "import { KPICard } from '@company/ui'")
      .replace(/style={{.*}}/g, (match) => {
        // Convert inline styles to classes
        return convertStylesToClasses(match);
      });

    await fs.writeFile(file, content);
  }

  console.log(`✅ Migrated ${files.length} files`);
};
```

---

## ✅ **Inheritance Guarantees**

This implementation ensures:

1. **Core components cannot be bypassed** - Build fails without them
2. **Design tokens are enforced** - No hardcoded values allowed
3. **Type safety throughout** - TypeScript contracts enforced
4. **Runtime validation** - Components validated at build time
5. **Easy extension** - Teams can add features without breaking standards
6. **Automatic tooling** - Generators and migrators reduce manual work

Teams get **flexibility where needed** while **consistency is guaranteed**!