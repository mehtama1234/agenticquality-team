# Quality Dashboard Navigation Integration

## How to Add to Your Existing Navigation

### 1. Add to Navigation Items Array

In your `SidebarNavigation.tsx`, add this item to the `navItems` array:

```typescript
// Add this to your existing navItems array in SidebarNavigation.tsx
{
  id: 'comprehensive-quality-dashboard',
  label: 'Quality Intelligence Center',
  icon: <Sparkles className="w-5 h-5" />,
  category: 'quality-center',
  description: 'Unified quality monitoring, live operations, rules, and incident tracking',
  badge: 'NEW'
},
```

### 2. Import the Component

In your main component file (like `App.tsx` or wherever you handle routing):

```typescript
import { ComprehensiveQualityDashboard } from './src/components/quality';

// Or import individual components:
import {
  UnifiedQualityDashboard,
  QualityLiveOperations
} from './src/components/quality';
```

### 3. Add to Routing Logic

In your view handler/router:

```typescript
const renderView = (viewId: string) => {
  switch (viewId) {
    case 'comprehensive-quality-dashboard':
      return <ComprehensiveQualityDashboard />;

    // For individual components:
    case 'unified-quality-dashboard':
      return <UnifiedQualityDashboard />;

    case 'quality-live-operations':
      return <QualityLiveOperations />;

    // ... your existing cases
    default:
      return <YourDefaultComponent />;
  }
};
```

### 4. Quick Integration Example

If you want to quickly test, you can replace any existing dashboard temporarily:

```typescript
// In your main app component
return (
  <div className="app">
    <SidebarNavigation currentView={currentView} onNavigate={setCurrentView} />
    <div className="main-content">
      {currentView === 'comprehensive-quality-dashboard' ? (
        <ComprehensiveQualityDashboard />
      ) : (
        // Your existing view logic
        renderExistingView(currentView)
      )}
    </div>
  </div>
);
```

## Component Features

### What You Get:

✅ **Unified Quality Dashboard (4-tile layout)**
- Critical Alerts & Issues
- Quality Timeline Studio
- Quality Agents Performance
- Quality Rules & Penalties

✅ **Live Operations View**
- Real-time operation monitoring
- Workflow timeline execution
- Error pattern detection and correction

✅ **Purple & White Design**
- Line icons from Lucide React
- White backgrounds with purple accents
- Consistent with your existing design system

✅ **Borrowed Components Logic**
- Timeline visualization from `IntelligenceEventsTimeline`
- Aggregation patterns from `AggregationQualityTheatre`
- Workflow steps from existing showcase components
- Real-time indicators and animations

### Key Features Implemented:

1. **Same Mistake, Different Penalties**: Context-aware penalty scoring
2. **Quality Agents Performance**: Error detection rates, cost savings
3. **Recent Incidents & Response**: Timeline with response metrics
4. **Error Categories & Workflows**: Pattern detection and auto-correction
5. **Live Operations**: Real-time workflow execution monitoring

## Customization

### Color Scheme
```css
/* Purple accents used throughout */
--purple-50: #faf5ff;
--purple-100: #f3e8ff;
--purple-600: #9333ea;
--purple-700: #7c3aed;

/* Status colors */
--green-600: #16a34a;  /* Success */
--orange-600: #ea580c; /* Warning */
--red-600: #dc2626;    /* Error */
--blue-600: #2563eb;   /* Info */
```

### Icons Used
All line icons from Lucide React:
- `Sparkles`, `Activity`, `Bot`, `Shield` for main sections
- `AlertTriangle`, `CheckCircle2`, `Clock` for status
- `TrendingUp`, `BarChart3`, `Target` for metrics
- `Settings`, `Eye`, `PlayCircle` for actions

## Data Integration

The components currently use mock data. To connect to real APIs:

1. Replace mock data with API calls in `useEffect` hooks
2. Add real-time WebSocket connections for live updates
3. Connect to your backend MoE system endpoints
4. Implement actual quality rule configuration

All components are designed to be easily connected to your backend MoE system with minimal changes to the UI logic.