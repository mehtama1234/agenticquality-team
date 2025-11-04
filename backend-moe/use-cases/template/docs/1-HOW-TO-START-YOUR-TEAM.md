# Team Development Guide - Use Case Implementation

## 🎯 Quick Start for Team Members

Each team member gets their own use case folder to work independently while using shared infrastructure.

### **Your Use Case Structure**
```
use-cases/your-domain/
├── README.md                    # Your domain overview
├── requirements.txt             # Your specific dependencies
├── config.py                   # Your domain configuration
├── 01-get_requests/            # How clients send you work
├── 02-route_work/              # How you find the right person for jobs
├── 03-do_work/                 # Your domain-specific workers
├── 04-check_quality/           # Your quality standards
├── 05-aggregate_results/       # How you combine results
├── 06-package_results/         # How you deliver to clients
└── tests/                      # Your domain tests
```

## 🚀 Setting Up Your Use Case

### **Step 1: Create Your Domain Folder**
```bash
# Replace 'your-domain' with your actual domain (e.g., 'healthcare', 'finance', 'retail')
cd use-cases/
mkdir your-domain
cd your-domain
```

### **Step 2: Copy Template Structure**
```bash
# Copy the template (we'll create this)
cp -r ../template/* .
```

### **Step 3: Configure Your Domain**
Edit `config.py` with your domain settings:
```python
DOMAIN_NAME = "your-domain"
DOMAIN_STAKES = "high"  # low, medium, high, critical
TEAM_LEAD = "your-name"
QUALITY_THRESHOLD = 0.85
```

### **Step 4: Install Dependencies**
```bash
# Install shared backend-moe system
pip install -e ../../

# Install your domain-specific requirements
pip install -r requirements.txt
```

## 🏗️ Implementation Workflow

### **Phase 1: Define Your Domain (Day 1)**
1. **Update `README.md`** - Describe what your domain does
2. **Configure `config.py`** - Set domain parameters
3. **Define quality standards** in `04-check_quality/`

### **Phase 2: Build Core Components (Days 2-3)**
1. **Implement work router** in `02-route_work/`
   - Inherit from `PersonFinder`
   - Define how to match tasks to workers
2. **Create domain workers** in `03-do_work/`
   - Inherit from `AgentContract`
   - Implement domain-specific processing

### **Phase 3: Quality & Integration (Days 4-5)**
1. **Implement quality checker** in `04-check_quality/`
   - Inherit from `WorkQualityChecker`
   - Define domain quality standards
2. **Test end-to-end workflow**
3. **Package results** in `06-package_results/`

## 🔧 Shared Infrastructure You Get For Free

### **Crystal Clear Base Classes**
- `PersonFinder` - Routes work to right people
- `WorkQualityChecker` - Checks if work is good enough
- `RememberingThingsHelper` - Manages memory/storage
- `SettingsKeeper` - Manages configuration

### **Agent Contracts System**
- `AgentContract` - Standard interface for all workers
- `HumanAgentContract` - Interface for human workers
- Contract validation and testing tools

### **MoE Expert System**
- Expert routing and coordination
- Performance metrics and monitoring
- Multi-expert task handling

### **Ready-to-Use Components**
- FastAPI web interfaces
- Database connections
- Monitoring and logging
- Error handling and retries

## 🤝 Team Collaboration Rules

### **Your Folder = Your Responsibility**
- ✅ **You own**: Everything in `use-cases/your-domain/`
- ✅ **You control**: Your dependencies, config, and implementation
- ✅ **You test**: Your domain workflows independently

### **Shared Infrastructure = Read-Only**
- ❌ **Don't modify**: Base classes, shared utilities, core system
- ✅ **Do inherit**: From base classes to get functionality
- ✅ **Do extend**: Add domain-specific capabilities

### **Integration Points**
- **Agent Registry**: Register your workers in the shared marketplace
- **Quality Standards**: Follow contract interfaces for consistency
- **API Endpoints**: Use standard patterns for client integration

## 📁 File Ownership Matrix

| Location | Owner | Purpose |
|----------|-------|---------|
| `use-cases/your-domain/` | **Your Team** | Domain implementation |
| `agents/contracts/` | **Shared** | Standard interfaces |
| `02-route_work/`, `03-do_work/`, etc. | **Shared** | Base classes |
| `src/memory/`, `src/config/` | **Shared** | Core infrastructure |

## 🧪 Testing Your Implementation

### **Local Testing**
```bash
# Test just your domain
cd use-cases/your-domain
python -m pytest tests/

# Test integration with shared system
python test_integration.py
```

### **Integration Testing**
```bash
# Test all domains together (run occasionally)
cd ../../
python -m pytest use-cases/*/tests/
```

## 🚨 Common Pitfalls to Avoid

### **❌ Don't Do This:**
- Modify shared base classes for your domain needs
- Import directly from other use cases
- Hard-code paths to shared infrastructure
- Skip contract validation

### **✅ Do This Instead:**
- Inherit from base classes and extend functionality
- Use shared infrastructure through proper interfaces
- Configure through your `config.py` file
- Implement required contract methods

## 🎉 Getting Help

### **For Domain-Specific Issues:**
- Ask your team lead
- Check examples in existing use cases
- Review domain documentation

### **For Infrastructure Issues:**
- Check base class documentation
- Review contract system docs in `agents/contracts/README.md`
- Ask infrastructure team

### **For Integration Issues:**
- Run integration tests
- Check shared component logs
- Review API documentation

## 📚 Key Documentation

- **Your Domain**: `use-cases/your-domain/README.md`
- **Contract System**: `agents/contracts/README.md`
- **Base Classes**: Each has inline documentation
- **API Endpoints**: FastAPI auto-generated docs
- **System Overview**: `/README.md`

---

## 🎯 Success Checklist

- [ ] Domain folder created and configured
- [ ] All 6 workflow steps implemented
- [ ] Quality standards defined and tested
- [ ] Integration tests passing
- [ ] Documentation updated
- [ ] Team members can work independently
- [ ] No conflicts with other domains

**Remember**: Your use case should work independently while integrating seamlessly with the shared system!