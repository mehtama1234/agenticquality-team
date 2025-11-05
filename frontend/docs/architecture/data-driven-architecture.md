# 📊 Data-Driven Architecture Plan

## 🎯 **Vision**

Transform the frontend from static demo data to a modern, data-driven architecture that seamlessly integrates with backend-moe while maintaining demo capabilities and ensuring zero downtime during migration.

## 📋 **Current State Analysis**

### **Current Data Sources**
- **Static Demo Data** (~54KB total)
  - `clientDemoData.ts` - Core client project definitions
  - `enhancedClientData.ts` - Enhanced e-commerce project data
  - Hardcoded TypeScript objects with complex business metrics

- **State Management**
  - `ClientDataContext` - React Context for project switching
  - `ClientProjectContext` - Additional project context
  - Event-driven project change notifications

- **API Layer**
  - `pipelineApi.ts` - Mock API service (stub implementation)
  - Hardcoded mock responses
  - No real backend integration

### **Current Data Types**
```typescript
interface ClientProject {
  id: string;
  name: string;
  description: string;
  industry: string;
  complexity: 'Simple' | 'Medium' | 'Complex';
  isRealProject?: boolean;
  businessMetrics: BusinessMetrics;
  workflow: WorkflowConfig;
  extractedSections: ExtractedSections;
  metadata: ProjectMetadata;
}
```

## 🏗️ **Target Architecture**

### **1. Modern Data Architecture Patterns**

#### **Server State vs Client State Separation**
```typescript
// Server State: Data from backend-moe
- Projects, workflows, agent configurations
- Real-time metrics, quality assessments
- User permissions, client configurations

// Client State: UI-specific state
- Active view, form inputs, UI preferences
- Local filters, sorting, pagination
- Component-level interactions
```

#### **Data Fetching & Caching Strategy**
- **TanStack Query** - Industry standard for server state
- **Zustand** - Lightweight client state management
- **WebSocket** - Real-time data integration

### **2. API Integration Strategy**

#### **RESTful API Design**
```typescript
// Backend-MoE API Endpoints
GET /api/v1/projects              // List all projects
GET /api/v1/projects/:id          // Get specific project
GET /api/v1/projects/:id/metrics  // Get project metrics
GET /api/v1/workflows/:id         // Get workflow definition
GET /api/v1/agents               // List available agents
POST /api/v1/projects            // Create new project
WebSocket /ws/projects/:id       // Real-time project updates
```

#### **Data Provider Interface**
```typescript
export interface DataProvider {
  mode: 'demo' | 'api' | 'hybrid';

  // Project Management
  getProjects(filters?: ProjectFilters): Promise<ApiResponse<ClientProject[]>>;
  getProject(id: string): Promise<ApiResponse<ClientProject>>;
  createProject(data: CreateProjectRequest): Promise<ApiResponse<ClientProject>>;

  // Metrics & Analytics
  getProjectMetrics(id: string): Promise<ApiResponse<ProjectMetrics>>;
  getRealTimeMetrics(id: string): Promise<EventSource>;

  // Agent Management
  getAvailableAgents(): Promise<ApiResponse<Agent[]>>;
  getAgentStatus(id: string): Promise<ApiResponse<AgentStatus>>;
}
```

### **3. Progressive Enhancement Strategy**

#### **Phase-by-Phase Integration**
1. **Phase 1**: Keep current demo data as fallback
2. **Phase 2**: Add API layer with mock/real toggle
3. **Phase 3**: Real-time updates and advanced features
4. **Phase 4**: Full backend-moe integration

## 🔄 **Implementation Phases**

### **Phase 1: Foundation & Data Abstraction Layer** *(3-5 days)*

#### **Dependencies Installation**
```bash
npm install @tanstack/react-query @tanstack/react-query-devtools
npm install zustand
npm install axios
npm install @types/ws # for future WebSocket support
```

#### **Core Type Definitions**
```typescript
// Unified API types that work with both demo and real data
export interface ApiResponse<T> {
  data: T;
  status: 'success' | 'error';
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasNext: boolean;
  };
}

export interface ProjectFilters {
  industry?: string;
  complexity?: 'Simple' | 'Medium' | 'Complex';
  isRealProject?: boolean;
  search?: string;
}
```

#### **Data Provider Implementation**
```typescript
export class DemoDataProvider implements DataProvider {
  mode: 'demo' = 'demo';

  async getProjects(filters?: ProjectFilters): Promise<ApiResponse<ClientProject[]>> {
    const projects = getClientProjects();
    const filtered = this.applyFilters(projects, filters);

    return {
      data: filtered,
      status: 'success',
      timestamp: new Date().toISOString()
    };
  }
}
```

### **Phase 2: Modern State Management** *(2-3 days)*

#### **Zustand Store for Client State**
```typescript
interface AppState {
  currentView: string;
  sidebarExpanded: boolean;
  dataMode: 'demo' | 'api' | 'hybrid';
  showRealProjectsOnly: boolean;
  projectFilters: ProjectFilters;

  setCurrentView: (view: string) => void;
  toggleSidebar: () => void;
  setDataMode: (mode: 'demo' | 'api' | 'hybrid') => void;
  updateFilters: (filters: Partial<ProjectFilters>) => void;
}
```

#### **Custom Data Hooks**
```typescript
export const useProjects = (filters?: ProjectFilters) => {
  const dataProvider = useDataProvider();

  return useQuery({
    queryKey: ['projects', filters],
    queryFn: () => dataProvider.getProjects(filters),
    select: (response) => response.data,
  });
};

export const useProject = (id: string) => {
  const dataProvider = useDataProvider();

  return useQuery({
    queryKey: ['project', id],
    queryFn: () => dataProvider.getProject(id),
    select: (response) => response.data,
    enabled: !!id,
  });
};
```

### **Phase 3: API Integration Layer** *(4-6 days)*

#### **API Client Implementation**
```typescript
class BackendMoeClient {
  private baseURL: string;
  private axios: AxiosInstance;

  constructor(baseURL: string) {
    this.axios = axios.create({
      baseURL,
      timeout: 10000,
      headers: { 'Content-Type': 'application/json' }
    });
    this.setupInterceptors();
  }

  async getProjects(filters?: ProjectFilters): Promise<ClientProject[]> {
    const response = await this.axios.get('/projects', { params: filters });
    return response.data;
  }
}
```

#### **Hybrid Data Provider**
```typescript
export class HybridDataProvider implements DataProvider {
  mode: 'hybrid' = 'hybrid';
  private apiProvider: ApiDataProvider;
  private demoProvider: DemoDataProvider;

  async getProjects(filters?: ProjectFilters): Promise<ApiResponse<ClientProject[]>> {
    try {
      const apiResponse = await this.apiProvider.getProjects(filters);
      if (apiResponse.status === 'success' && apiResponse.data.length > 0) {
        return apiResponse;
      }
    } catch (error) {
      console.warn('API fallback to demo data:', error);
    }

    return this.demoProvider.getProjects(filters);
  }
}
```

### **Phase 4: Real-time Data Integration** *(3-4 days)*

#### **WebSocket Integration**
```typescript
class WebSocketManager {
  private ws: WebSocket | null = null;
  private subscriptions: Map<string, Set<(data: any) => void>> = new Map();

  connect(url: string) {
    this.ws = new WebSocket(url);
    this.ws.onmessage = (event) => {
      const { type, data } = JSON.parse(event.data);
      this.notify(type, data);
    };
  }

  subscribe(channel: string, callback: (data: any) => void) {
    if (!this.subscriptions.has(channel)) {
      this.subscriptions.set(channel, new Set());
    }
    this.subscriptions.get(channel)?.add(callback);
  }
}
```

#### **Real-time Hooks**
```typescript
export const useRealTimeMetrics = (projectId: string) => {
  const [metrics, setMetrics] = useState<ProjectMetrics | null>(null);
  const wsManager = useWebSocketManager();

  useEffect(() => {
    const handleMetricsUpdate = (data: ProjectMetrics) => setMetrics(data);
    wsManager.subscribe(`project:${projectId}:metrics`, handleMetricsUpdate);
    return () => wsManager.unsubscribe(`project:${projectId}:metrics`, handleMetricsUpdate);
  }, [projectId, wsManager]);

  return metrics;
};
```

## 🎯 **Benefits**

### **🔄 Seamless Demo-to-Production**
- Gradual migration from demo to real data
- Zero downtime during transition
- Fallback mechanisms for reliability

### **⚡ Real-time Updates**
- Live metrics and status updates from backend-moe
- WebSocket integration for instant data synchronization
- Optimistic updates for better UX

### **📱 Offline Support**
- Cached data with background sync
- Graceful degradation when API unavailable
- Progressive enhancement approach

### **🎯 Type Safety**
- End-to-end TypeScript with API contracts
- Compile-time validation
- Reduced runtime errors

### **🚀 Performance**
- Optimistic updates
- Background fetching
- Smart caching strategies
- Request deduplication

### **🔧 Developer Experience**
- Hot reloading with data changes
- Rich dev tools and debugging
- Clear error messages
- Predictable state management

### **🌐 Scalability**
- Easy to add new data sources
- Modular architecture
- Clean separation of concerns
- Future-proof design

## 🧪 **Testing Strategy**

### **Unit Tests**
- Data provider implementations
- Hook functionality
- State management logic

### **Integration Tests**
- API client functionality
- WebSocket connection handling
- Error scenarios and fallbacks

### **E2E Tests**
- Complete data flow validation
- Real-time update scenarios
- Mode switching functionality

## 📊 **Success Metrics**

### **Technical Metrics**
- Query response times < 100ms
- 99.9% uptime with fallback mechanisms
- Zero data loss during mode switching
- 100% type safety coverage

### **Developer Experience Metrics**
- Component creation time < 5 minutes
- Zero configuration required
- 90% reduction in data-related bugs
- Improved code review efficiency

### **User Experience Metrics**
- Seamless real-time updates
- Instant mode switching
- Graceful error handling
- Consistent performance

---

📅 **Document Version**: 1.0
👥 **Team**: Frontend-MoE
🎯 **Target**: Modern, scalable, data-driven architecture