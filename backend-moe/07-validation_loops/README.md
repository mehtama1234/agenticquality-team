# 🔄 Validation Loops - Shared Infrastructure

## 🎯 What This Is

This folder contains the **SHARED INFRASTRUCTURE** for validation loops that all teams use. This is not domain-specific code - it's the common foundation that ensures all domains work together consistently.

## 🏗️ Architecture Overview

```
backend-moe/07-validation_loops/     # ← SHARED INFRASTRUCTURE (this folder)
├── system_performance_metrics.py   # Cross-domain system health monitoring
├── validation_base_contracts.py    # Base classes all domains must implement
└── README.md                       # This file

use-cases/template/07-validation_loops/     # ← IMPLEMENTATION PATTERNS
├── domain_golden_dataset_template.py      # How to implement golden datasets
├── domain_client_tracker_template.py      # How to implement client tracking
├── domain_model_tracker_template.py       # How to implement model tracking
├── domain_threshold_learner_template.py   # How to implement threshold learning
└── validation_integration_guide.md        # How to integrate everything

use-cases/security-video/07-validation_loops/  # ← DOMAIN-SPECIFIC IMPLEMENTATION
├── security_golden_dataset_manager.py         # Security video golden datasets
├── security_client_acceptance_tracker.py      # Security video client feedback
├── security_model_performance_tracker.py      # Security video model monitoring
├── security_threshold_learner.py              # Security video threshold tuning
└── validation_orchestrator.py                 # Coordinates all validation for security video
```

## 🤝 What Each Level Does

### **This Level (backend-moe/07-validation_loops/)**
**Purpose**: Shared infrastructure that ALL domains use

**Contains**:
- `SystemPerformanceMetrics` - Cross-domain system health monitoring
- `ValidationBaseContracts` - Base classes that ensure consistency
- Shared database schemas and utility functions

**Teams should**: Import and use these, but NOT modify them

### **Template Level (use-cases/template/07-validation_loops/)**
**Purpose**: Implementation patterns and guides for teams

**Contains**:
- Template implementations showing how to use the base classes
- Documentation on how to integrate validation loops
- Best practices and common patterns

**Teams should**: Copy these templates and customize for their domain

### **Domain Level (use-cases/your-domain/07-validation_loops/)**
**Purpose**: Domain-specific validation logic

**Contains**:
- Golden datasets specific to your domain
- Client feedback handling for your domain
- Model performance tracking for your domain's models
- Threshold learning tuned for your domain's requirements

**Teams should**: Implement these for their specific domain needs

## 📊 Shared Infrastructure Components

### **1. System Performance Metrics** (`system_performance_metrics.py`)
🎯 **Purpose**: Monitor system health across ALL domains

**What it provides**:
- Cross-domain health scoring (0-100%)
- Shared performance thresholds (CPU, memory, response times)
- System-wide alerting when any domain has issues
- Standardized metrics format for all domains

**How domains use it**:
```python
from backend_moe.validation_loops.system_performance_metrics import SystemPerformanceMetrics, SystemMetric

# Record metrics from your domain
metrics = SystemPerformanceMetrics()
metrics.record_metric(SystemMetric(
    domain="your-domain",
    metric_name="api_response_time_ms",
    value=1200,
    unit="milliseconds",
    timestamp=datetime.now(),
    component="your_component"
))
```

### **2. Validation Base Contracts** (`validation_base_contracts.py`)
🎯 **Purpose**: Ensure all domains implement validation consistently

**What it provides**:
- `BaseGoldenDatasetManager` - Interface for golden dataset management
- `BaseClientAcceptanceTracker` - Interface for client feedback tracking
- `BaseModelPerformanceTracker` - Interface for model monitoring
- `BaseThresholdLearner` - Interface for threshold learning
- `ValidationLoopOrchestrator` - Coordinates all validation for a domain

**How domains use it**:
```python
from backend_moe.validation_loops.validation_base_contracts import BaseGoldenDatasetManager

class YourDomainGoldenDatasetManager(BaseGoldenDatasetManager):
    def create_domain_dataset(self, dataset_name: str, samples: List[Dict]) -> str:
        # Your domain-specific implementation
        pass
```

## 🔧 Integration Points

### **For Domain Developers**
1. **Import shared infrastructure**:
   ```python
   from backend_moe.validation_loops.system_performance_metrics import SystemPerformanceMetrics
   from backend_moe.validation_loops.validation_base_contracts import ValidationLoopOrchestrator
   ```

2. **Inherit from base classes**:
   ```python
   class YourDomainValidation(BaseGoldenDatasetManager):
       # Implement required methods
   ```

3. **Use shared metrics**:
   ```python
   # All domains report to the same system health dashboard
   metrics.record_metric(your_domain_metric)
   ```

### **For System Administrators**
1. **Monitor cross-domain health**:
   ```python
   health = metrics.get_cross_domain_health_score()
   # See health of all domains in one view
   ```

2. **Get system-wide alerts**:
   ```python
   alerts = metrics.get_system_wide_alerts()
   # Know when any domain is having issues
   ```

## 🚨 Critical Requirements

### **Database Consistency**
All domains MUST use the shared database schemas:
- System metrics go into `shared_system_metrics.db`
- Each domain gets its own namespace but uses shared tables
- This ensures cross-domain monitoring works properly

### **Interface Compliance**
All domains MUST implement the base contracts:
- This ensures all domains can be monitored consistently
- This allows shared tooling to work across all domains
- This enables cross-domain performance comparisons

### **Metric Standardization**
All domains MUST use standard metric formats:
- Use `SystemMetric` dataclass for all metrics
- Include domain name in all metrics
- Use standard units (milliseconds, percent, count, etc.)

## 🎯 Benefits of This Architecture

### **For Individual Domains**
- **Easy Implementation**: Base classes provide structure and guidance
- **Shared Infrastructure**: Don't reinvent monitoring and validation
- **Consistency**: Your validation works the same way as other domains

### **For the Organization**
- **Cross-Domain Visibility**: See health of all domains in one dashboard
- **Standardized Quality**: All domains follow the same validation patterns
- **Easy Maintenance**: Shared infrastructure means fewer bugs and easier updates

### **For System Operations**
- **Unified Monitoring**: One place to monitor all domain health
- **Consistent Alerting**: Same alert patterns across all domains
- **Easy Scaling**: Add new domains without changing monitoring infrastructure

## 🚀 Getting Started

### **As a Domain Developer**
1. Read the template implementation guides
2. Copy the template validation loops to your domain
3. Implement the base contract interfaces for your domain
4. Use the shared metrics system to report your domain's health

### **As a System Administrator**
1. Set up monitoring dashboards using the shared metrics
2. Configure alerting based on cross-domain health scores
3. Review domain validation readiness using the orchestrator

---

## 🏆 Success Metrics

You'll know this shared infrastructure is working when:

- ✅ **All domains report consistent metrics**
- ✅ **Cross-domain health dashboard shows all domain status**
- ✅ **System-wide alerts catch issues before they impact users**
- ✅ **New domains can be added quickly using the shared patterns**
- ✅ **Validation quality is consistently high across all domains**

**Remember**: This shared infrastructure is what makes the entire system work together. Domains provide the specific logic, but this layer ensures everything integrates properly.