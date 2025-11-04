# Frontend-Backend Agent UX Data Mapping Analysis

## Frontend AI Agents Dashboard UX Requirements

### Initial Display (Card View)
| UX Element | Data Required | Data Type | Priority | Description |
|------------|---------------|-----------|----------|-------------|
| **Agent Name** | `name` | String | Critical | Primary identifier for user recognition |
| **Agent ID** | `id` | String | Medium | Technical reference for debugging |
| **Category Badge** | `category` | Enum | High | Visual grouping (vision/nlp/speech/safety/workflow) |
| **Status Indicator** | `status` | Enum | Critical | active/inactive/training/error with color coding |
| **Accuracy Percentage** | `accuracy` | Float | Critical | Main performance metric (0-100%) |
| **Throughput Rate** | `throughput` | Integer | High | Tasks per hour for capacity planning |
| **Last Used Time** | `lastUsed` | String | Medium | Relative time for usage tracking |
| **Icon Visual** | `icon` | Component | High | Visual identity (Eye, Brain, FileText, etc.) |
| **Performance Trend** | `performance.trend` | Enum | High | up/down/stable with visual indicators |
| **Alert Count** | `performance.alertCount` | Integer | High | Error/warning notifications |
| **Current Load** | `performance.currentLoad` | Float | Medium | Percentage utilization (0-100%) |
| **Response Time** | `performance.responseTime` | Integer | Medium | Latency in milliseconds |
| **Error Rate** | `performance.errorRate` | Float | High | Failure percentage |
| **Daily Processed** | `performance.processedToday` | Integer | Medium | Volume tracking |

### Detailed View (Modal/Expanded)
| UX Element | Data Required | Data Type | Priority | Description |
|------------|---------------|-----------|----------|-------------|
| **Full Description** | `description` | String | Critical | Detailed purpose and function |
| **Capabilities List** | `capabilities[]` | Array | Critical | Feature set for selection |
| **Contract Details** | `contract.inputTypes[]` | Array | High | Supported input formats |
| **Output Format** | `contract.outputFormat` | String | High | Response structure info |
| **SLA Max Latency** | `contract.sla.maxLatency` | String | High | Performance guarantee |
| **SLA Min Accuracy** | `contract.sla.minAccuracy` | Float | High | Quality guarantee |
| **SLA Uptime** | `contract.sla.uptime` | Float | High | Availability guarantee |
| **Historical Performance** | Performance history | Time Series | Medium | Trend charts and analytics |

## Frontend Quality Agents Dashboard UX Requirements

### Quality Agent Metrics Display
| UX Element | Data Required | Data Type | Priority | Description |
|------------|---------------|-----------|----------|-------------|
| **Error Detection Rate** | `autoDetectable`, `aiAssisted`, `humanOnly` | Float | Critical | Percentage breakdown by detection type |
| **Error Categories** | `errorType`, `category` | String | Critical | Classification system |
| **Total Error Count** | `totalCount` | Integer | High | Volume metrics |
| **Detection Examples** | `examples[]` | Array | Medium | Sample cases for context |
| **Cost Savings** | `humanCost`, `agentCost`, `savings` | Integer | High | Financial impact metrics |
| **Cumulative Savings** | `cumulativeSavings` | Integer | High | ROI tracking |
| **Accuracy by Complexity** | `complexity`, `accuracy`, `frequency` | Float | High | Performance across difficulty levels |
| **Pipeline Metrics** | `totalQueries`, `autoApproved`, `aiReviewed`, `humanReviewed` | Integer | Critical | Workflow distribution |
| **Live Queue Status** | `currentQueue` | Integer | High | Real-time workload |
| **Agent Performance** | `agentPerformance.accuracy`, `confidence`, `uptime` | Float | Critical | Core quality metrics |

## Backend-MoE Agent Data Capabilities

### Core Agent Metadata (AgentMetadata)
| Backend Field | Data Type | Available | Description |
|---------------|-----------|-----------|-------------|
| `id` | String | ✅ | Unique identifier (TEAM-CATEGORY-NAME) |
| `name` | String | ✅ | Human-readable name |
| `version` | String | ✅ | Semantic versioning |
| `description` | String | ✅ | Short description (<200 chars) |
| `long_description` | String | ✅ | Detailed description |
| `category` | String | ✅ | Primary categorization |
| `input_types[]` | Array | ✅ | Supported input formats |
| `output_types[]` | Array | ✅ | Output format types |
| `problems_solved[]` | Array | ✅ | Problem statements |

### MoE Performance Capabilities (MoECapabilities)
| Backend Field | Data Type | Available | Description |
|---------------|-----------|-----------|-------------|
| `domains[]` | Array | ✅ | Domain specializations |
| `domain_expertise{}` | Dict | ✅ | Expertise level per domain |
| `typical_latency_ms` | Integer | ✅ | Average response time |
| `max_concurrent_tasks` | Integer | ✅ | Capacity limits |
| `preferred_task_types[]` | Array | ✅ | Task specializations |
| `historical_accuracy` | Float | ✅ | Performance accuracy (0-1) |
| `peer_trust_score` | Float | ✅ | Reliability metric (0-1) |
| `adaptation_rate` | Float | ✅ | Learning speed (0-1) |
| `supports_online_learning` | Boolean | ✅ | Real-time learning capability |

### Runtime Performance Data (PerformanceMetrics)
| Backend Field | Data Type | Available | Description |
|---------------|-----------|-----------|-------------|
| `quality_score` | Float | ✅ | Current quality metric |
| `confidence` | Float | ✅ | Prediction confidence |
| `processing_time_ms` | Integer | ✅ | Actual response time |
| `business_impact` | Float | ✅ | Value contribution |
| `expert_count` | Integer | ✅ | Resource utilization |
| `task_success_rate` | Float | ✅ | Success percentage |
| `error_rate` | Float | ✅ | Failure percentage |

### Expert Registry Data (ExpertRegistry)
| Backend Field | Data Type | Available | Description |
|---------------|-----------|-----------|-------------|
| `experts_by_type{}` | Dict | ✅ | Grouped by ExpertType |
| `experts_by_capability{}` | Dict | ✅ | Grouped by capabilities |
| `experts_by_domain{}` | Dict | ✅ | Grouped by domain |
| `performance_summary{}` | Dict | ✅ | Aggregated metrics |
| `expert_status` | Enum | ✅ | Active/inactive states |

## Systematic Mapping: Frontend ← Backend

### AI Agents Dashboard Mapping
| Frontend Field | Backend Source | Transformation | Notes |
|----------------|----------------|----------------|-------|
| `id` | `AgentMetadata.id` | Direct | ✅ Perfect match |
| `name` | `AgentMetadata.name` | Direct | ✅ Perfect match |
| `category` | `AgentMetadata.category` | Map to enum | 🔄 Needs translation layer |
| `description` | `AgentMetadata.description` | Direct | ✅ Perfect match |
| `status` | `ExpertRegistry.expert_status` | Map to enum | 🔄 Needs active/inactive mapping |
| `accuracy` | `MoECapabilities.historical_accuracy` | Float → Percentage | 🔄 Scale 0-1 to 0-100 |
| `throughput` | `1000 / MoECapabilities.typical_latency_ms` | Calculate | 🔄 Inverse latency calculation |
| `lastUsed` | `PerformanceMetrics.timestamp` | Relative time | 🔄 Time formatting needed |
| `icon` | `MoECapabilities.preferred_task_types[0]` | Map to icon | 🔄 Icon assignment logic |
| `capabilities` | `AgentMetadata.problems_solved[]` | Format array | ✅ Good match |
| `contract.inputTypes` | `AgentMetadata.input_types[]` | Direct | ✅ Perfect match |
| `contract.outputFormat` | `AgentMetadata.output_types[0]` | Direct | ✅ Good match |
| `contract.sla.maxLatency` | `MoECapabilities.typical_latency_ms` | Format with units | 🔄 Add "ms" suffix |
| `contract.sla.minAccuracy` | `MoECapabilities.historical_accuracy` | Float → Percentage | 🔄 Scale 0-1 to 0-100 |
| `contract.sla.uptime` | `99.9` (default) | Static/calculated | ❌ No direct source |
| `performance.currentLoad` | `active_tasks / max_concurrent_tasks` | Calculate | 🔄 Runtime calculation |
| `performance.responseTime` | `PerformanceMetrics.processing_time_ms` | Direct | ✅ Perfect match |
| `performance.errorRate` | `1 - task_success_rate` | Calculate | 🔄 Inverse calculation |
| `performance.trend` | `performance_trend_analysis()` | Algorithm | ❌ Needs implementation |
| `performance.alertCount` | `error_count_last_24h` | Query | ❌ Needs implementation |
| `performance.processedToday` | `task_count_today` | Query | ❌ Needs implementation |

### Quality Agents Dashboard Mapping
| Frontend Field | Backend Source | Transformation | Notes |
|----------------|----------------|----------------|-------|
| `errorType` | `Quality Expert Categories` | Direct | ✅ Available in experts |
| `autoDetectable` | `Accuracy Analysis Results` | Calculate | 🔄 From accuracy_analysis expert |
| `aiAssisted` | `Behavioral Analysis Results` | Calculate | 🔄 From behavioral_analysis expert |
| `humanOnly` | `Consistency Analysis Results` | Calculate | 🔄 From consistency_analysis expert |
| `totalCount` | `PerformanceMetrics.aggregated` | Query | 🔄 Aggregation needed |
| `examples[]` | `Quality Expert Examples` | Format | ✅ Available in expert configs |
| `humanCost` | `Cost Analysis Data` | Calculate | ❌ Needs cost tracking implementation |
| `agentCost` | `Resource Usage Metrics` | Calculate | ❌ Needs cost tracking implementation |
| `savings` | `humanCost - agentCost` | Calculate | ❌ Depends on cost tracking |
| `accuracy` | `MoECapabilities.historical_accuracy` | Direct | ✅ Perfect match |
| `confidence` | `PerformanceMetrics.confidence` | Direct | ✅ Perfect match |
| `uptime` | `System Uptime Metrics` | Calculate | ❌ Needs monitoring implementation |

## Gap Analysis & Enhancement Opportunities

### ✅ Strong Matches (Ready to Use)
- Agent identity (id, name, description)
- Technical capabilities and input/output types
- Core performance metrics (accuracy, confidence, response time)
- Expert categorization and domain expertise

### 🔄 Needs Transformation (Implementation Required)
- Category mapping (domain-based → UI categories)
- Performance calculations (latency → throughput)
- Time formatting (timestamps → relative time)
- Percentage scaling (0-1 → 0-100%)

### ❌ Missing Data (Enhancement Needed)
- Real-time trend analysis
- Alert/notification system
- Cost tracking and ROI metrics
- System uptime monitoring
- Daily volume tracking
- Current load calculation

### 🚀 Recommended Implementation Priority

1. **Phase 1: Core Mapping** (Week 1)
   - Implement basic field mappings
   - Create category translation layer
   - Set up performance calculation utilities

2. **Phase 2: Performance Enhancements** (Week 2)
   - Add real-time metrics collection
   - Implement trend analysis algorithms
   - Create alert/notification system

3. **Phase 3: Advanced Features** (Week 3)
   - Cost tracking and ROI calculations
   - System monitoring and uptime tracking
   - Advanced analytics and reporting

This mapping provides a clear roadmap for systematic integration of backend-moe agent data into the frontend UX components.