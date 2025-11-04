# Agent Contracts - How Our Agents Work Together

This directory contains the contracts that define how all agents in our system work together. Think of these as "agreements" that every agent must follow so they can understand each other.

## 📁 What's In Here

### 🤝 **Core Contracts**
- **`base_contract.py`** - The main agreement all agents must follow
- **`human_agent_contract.py`** - Special agreement for human workers (they work differently than AI agents)

### 🔧 **Helper Tools**
- **`contract_checker.py`** - Checks that agents are following their agreements correctly
- **`registry.py`** - Keeps track of all our agents and what they can do

## 🎯 **What These Contracts Do**

### **For AI Agents:**
- Define how agents process work requests
- Specify what information agents must provide
- Set standards for quality and confidence reporting
- Enable agents to work together seamlessly

### **For Human Workers:**
- Adapt human work patterns to fit the system
- Handle scheduling and availability
- Support qualitative confidence assessments
- Manage communication preferences

## 🚀 **How To Use**

### **Creating a New Agent:**
```python
from agents.contracts.base_contract import AgentContract

class MyAgent(AgentContract):
    """My custom agent that follows the contract"""

    async def process_request(self, context, data):
        # Your agent logic here
        return ProcessingResult(
            success=True,
            output={"result": "Hello World"},
            confidence=0.95,
            # ... other required fields
        )
```

### **Working with Human Agents:**
```python
from agents.contracts.human_agent_contract import HumanAgentContract

class MyHumanWorker(HumanAgentContract):
    """Human worker that follows the contract"""

    # Implement human-specific methods for scheduling,
    # communication, and asynchronous work patterns
```

### **Validating Contracts:**
```python
from agents.contracts.contract_checker import ContractValidator

validator = ContractValidator()
results = await validator.validate_all_contracts()
```

## 🌟 **Key Benefits**

1. **Consistency** - All agents work the same way
2. **Quality** - Built-in quality tracking and reporting
3. **Flexibility** - Supports both AI and human workers
4. **Integration** - Works with our crystal clear naming system
5. **Reliability** - Comprehensive validation and error handling

## 🔗 **Integration with Crystal Clear System**

These contracts integrate seamlessly with our crystal clear naming system:
- Uses `RememberingThingsHelper` for memory management
- Supports `PersonFinder` and `WorkQualityChecker` base classes
- Follows everyday language naming conventions
- Provides clear, understandable interfaces

## 📖 **For More Information**

- See examples in `/agents/ai_agents/` and `/agents/human_agents/`
- Check the main system documentation in `/README.md`
- Review quality checking in `/agents/quality_agents/`

The contract system ensures all our agents can work together effectively while maintaining high quality standards!