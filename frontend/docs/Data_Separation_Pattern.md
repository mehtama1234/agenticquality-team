# Data Separation Pattern for Backend Integration

## Overview

This document explains the data separation pattern implemented to enable clean separation between frontend demo data and backend API integration. This approach allows seamless switching between demo mode (JSON files) and production mode (backend APIs) without changing application logic.

## Problem Statement

Previously, demo data was hard-coded directly in TypeScript files, making it difficult to:
- Separate demo data from application logic
- Switch between demo and production data sources
- Integrate with backend APIs without major code changes
- Maintain data consistency across environments

## Solution Architecture

### 1. Data Storage Structure

```
src/data/
├── json/                          # JSON data files
│   ├── projects-index.json        # Project metadata and index
│   ├── amazon-retail-q4.json      # Individual project files
│   ├── ecommerce-3p-consistency.json
│   └── medical-pneumonia.json
├── dataLoader.ts                  # Data loading abstraction layer
└── clientDemoData.ts             # Type definitions and utilities
```

### 2. Data Loading Abstraction Layer

The `DataLoader` class provides a unified interface that can switch between data sources:

```typescript
// Configuration determines data source
const config = {
  source: 'json' | 'api' | 'hybrid',
  apiBaseUrl: 'http://localhost:8000/api/v1',
  fallbackToJson: true
};

// Single interface for all data operations
const projects = await dataLoader.loadAllProjects();
const project = await dataLoader.loadProject('amazon-retail-q4');
```

### 3. Environment-Based Configuration

The system automatically configures itself based on environment variables:

```bash
# .env file
VITE_DATA_SOURCE=json           # 'json', 'api', or 'hybrid'
VITE_API_URL=http://localhost:8000/api/v1
VITE_FALLBACK_TO_JSON=true
```

## Implementation Details

### JSON Data Structure

Each project is stored as a separate JSON file with the complete data structure:

```json
{
  "id": "amazon-retail-q4",
  "name": "Amazon Retail Q4 Product Quality Initiative",
  "industry": "E-commerce",
  "complexity": "Complex",
  "isRealProject": true,
  "businessMetrics": {
    "timeReduction": "67% (8 hours → 2.5 hours)",
    "costSavings": "$2.4M Q4 savings",
    // ... more metrics
  },
  "workflow": {
    "totalDuration": 150,
    "expectedAgents": 12,
    "steps": [
      // ... workflow steps
    ]
  },
  "extractedSections": {
    // ... extracted data sections
  },
  "metadata": {
    // ... project metadata
  }
}
```

### Projects Index

The `projects-index.json` provides metadata about all available projects:

```json
{
  "projects": [
    {
      "id": "amazon-retail-q4",
      "name": "Amazon Retail Q4 Product Quality Initiative",
      "industry": "E-commerce",
      "complexity": "Complex",
      "isRealProject": true,
      "file": "amazon-retail-q4.json"
    }
    // ... more projects
  ],
  "meta": {
    "defaultProjectId": "amazon-retail-q4",
    "lastUpdated": "2024-10-02",
    "totalProjects": 3,
    "realProjects": 2,
    "demoProjects": 1
  }
}
```

### Data Source Modes

#### 1. JSON Mode (`source: 'json'`)
- Loads data from static JSON files
- Perfect for demo environments and development
- No backend dependency
- Fast and reliable

#### 2. API Mode (`source: 'api'`)
- Loads data from backend REST APIs
- Production-ready mode
- Real-time data updates
- Requires backend infrastructure

#### 3. Hybrid Mode (`source: 'hybrid'`)
- Tries API first, falls back to JSON if API fails
- Best for development and staging environments
- Provides resilience during backend development
- Allows gradual migration to API mode

### Backend Integration Requirements

When the backend is ready, it should provide these endpoints:

```
GET /api/v1/projects                    # Get projects index
GET /api/v1/projects/{projectId}        # Get specific project
```

#### Expected API Response Format

The backend should return data in the same structure as the JSON files:

```json
{
  "data": {
    "id": "amazon-retail-q4",
    "name": "Amazon Retail Q4 Product Quality Initiative",
    // ... same structure as JSON files
  },
  "status": "success",
  "timestamp": "2024-10-02T10:30:00Z"
}
```

## Usage Examples

### Basic Usage

```typescript
import { getProjects, getProject } from './data/dataLoader';

// Load all projects
const projects = await getProjects();

// Load specific project
const project = await getProject('amazon-retail-q4');

// Check if project exists
if (project) {
  console.log(`Loaded project: ${project.name}`);
}
```

### Switching Data Sources

```typescript
import { switchDataSource, clearDataCache } from './data/dataLoader';

// Switch to API mode
switchDataSource('api', 'https://api.mybackend.com/v1');

// Switch to hybrid mode with fallback
switchDataSource('hybrid', 'https://api.mybackend.com/v1');

// Switch back to JSON mode
switchDataSource('json');
```

### Error Handling

```typescript
import { getProject } from './data/dataLoader';

try {
  const project = await getProject('some-project-id');
  if (!project) {
    console.log('Project not found');
  }
} catch (error) {
  console.error('Failed to load project:', error);
  // Handle error appropriately
}
```

## Migration Guide

### For New Components

New components should use the async data loading functions:

```typescript
// ✅ Correct - Use async data loading
const MyComponent = () => {
  const [projects, setProjects] = useState<ClientProject[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const data = await getProjects();
      setProjects(data);
    };
    loadData();
  }, []);

  return <div>{/* Render projects */}</div>;
};
```

### For Existing Components

Existing components can be gradually migrated:

```typescript
// ❌ Old - Hard-coded data import
import { CLIENT_PROJECTS } from './data/clientDemoData';

// ✅ New - Async data loading
import { getProjects } from './data/dataLoader';
```

### Using React Query/TanStack Query

For better caching and state management:

```typescript
import { useQuery } from '@tanstack/react-query';
import { getProjects, getProject } from './data/dataLoader';

// Query for all projects
const useProjects = () => {
  return useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Query for specific project
const useProject = (projectId: string) => {
  return useQuery({
    queryKey: ['project', projectId],
    queryFn: () => getProject(projectId),
    enabled: !!projectId,
  });
};
```

## Benefits

### 1. Clean Separation of Concerns
- Data is separated from application logic
- Components don't need to know where data comes from
- Easy to switch between demo and production modes

### 2. Backend Integration Ready
- API endpoints can be implemented gradually
- No frontend changes needed when backend is ready
- Fallback mechanisms ensure reliability

### 3. Development Flexibility
- Developers can work with consistent data
- No backend dependency during frontend development
- Easy to add new demo projects

### 4. Production Scalability
- Real-time data updates when using API mode
- Caching and error handling built-in
- Monitoring and logging capabilities

## Environment Variables Reference

```bash
# Data source configuration
VITE_DATA_SOURCE=json               # json, api, or hybrid
VITE_API_URL=http://localhost:8000/api/v1
VITE_FALLBACK_TO_JSON=true

# Optional: Caching configuration
VITE_CACHE_TTL=300000              # Cache TTL in milliseconds (5 minutes)
VITE_ENABLE_OFFLINE_MODE=true      # Enable offline mode with cached data
```

## Testing Strategy

### Unit Tests
- Test DataLoader with different configurations
- Mock API responses and test error handling
- Verify JSON file loading and parsing

### Integration Tests
- Test component integration with data loading
- Verify fallback mechanisms work correctly
- Test environment variable configuration

### End-to-End Tests
- Test complete user workflows with different data sources
- Verify UI behaves correctly with async data loading
- Test error states and loading states

## Monitoring and Debugging

### Development Tools
- Console logging for data source switching
- Error reporting for failed API calls
- Performance monitoring for data loading times

### Production Monitoring
- API response time tracking
- Error rate monitoring for data loading
- Cache hit/miss ratios

## Future Enhancements

### 1. Real-time Updates
- WebSocket integration for live data updates
- Server-Sent Events for project status changes
- Optimistic updates for better UX

### 2. Advanced Caching
- Smart cache invalidation
- Background data refresh
- Offline-first capabilities

### 3. Data Validation
- Runtime validation of loaded data
- Schema validation for API responses
- Type safety improvements

## Conclusion

The data separation pattern provides a robust foundation for scaling from demo mode to production with backend integration. It ensures clean separation of concerns, provides flexibility during development, and enables seamless transitions between data sources.

This pattern follows industry best practices for:
- Clean architecture principles
- Progressive enhancement
- Graceful degradation
- Separation of concerns

The implementation is ready for backend integration and provides a solid foundation for future enhancements.