# Step 03: Do Work - Process the Task

## 🎯 Purpose
Execute the actual domain-specific processing using specialized workers (AI agents or humans).

## 📁 What's Here
- **`domain_specialist.py`** - Main domain worker implementation
- Implements `AgentContract` interface for seamless integration
- Domain-specific processing logic and validation

## 🔧 Key Responsibilities
1. **Process Domain Tasks** - Apply domain-specific logic to input data
2. **Validate Input** - Ensure input meets domain processing requirements
3. **Generate Results** - Produce domain-appropriate outputs
4. **Calculate Confidence** - Assess confidence in processing results
5. **Provide Reasoning** - Explain processing decisions and outcomes

## 🚀 Implementation Steps

### 1. Implement Core Processing Logic
```python
async def _process_domain_task(self, data, context):
    """Your main domain processing logic goes here."""
    task_type = data.get("task_type")
    input_content = data.get("content")

    # Apply your domain-specific processing
    processed_content = await self._apply_domain_processing(input_content, task_type)

    return {
        "processed_content": processed_content,
        "domain_insights": await self._generate_domain_insights(data),
        "recommendations": await self._generate_recommendations(data)
    }
```

### 2. Define Domain-Specific Processing
```python
async def _apply_domain_processing(self, content, task_type):
    """Apply your domain's specific processing logic."""
    # Examples:
    # Medical: Apply clinical protocols, check against medical databases
    # Financial: Perform risk analysis, apply regulatory rules
    # Content: Apply content policies, perform sentiment analysis

    return f"[{self.domain_name.upper()}] Processed: {content}"
```

### 3. Implement Input Validation
```python
def _validate_domain_input(self, data):
    """Validate domain-specific input requirements."""
    errors = []

    # Add your domain's validation rules
    # Example: if "required_field" not in data:
    #     errors.append("Missing required field: required_field")

    return errors
```

### 4. Calculate Domain Confidence
```python
async def _assess_domain_confidence(self, data, output):
    """Assess confidence using domain-specific criteria."""
    # Consider factors like:
    # - Data quality and completeness
    # - Processing complexity
    # - Domain-specific risk factors
    # - Historical accuracy for similar tasks

    return 0.85  # Placeholder - implement your logic
```

## 🧠 Domain Processing Patterns

### **Pattern 1: Analysis Pipeline**
```python
async def _process_analysis_task(self, data):
    # Step 1: Preprocess input
    cleaned_data = await self._preprocess_input(data)

    # Step 2: Apply domain analysis
    analysis_result = await self._analyze_domain_content(cleaned_data)

    # Step 3: Generate insights
    insights = await self._extract_insights(analysis_result)

    # Step 4: Format output
    return self._format_analysis_output(insights)
```

### **Pattern 2: Validation Workflow**
```python
async def _process_validation_task(self, data):
    # Step 1: Parse validation requirements
    requirements = await self._parse_validation_rules(data)

    # Step 2: Apply domain-specific checks
    validation_results = await self._apply_domain_validation(data, requirements)

    # Step 3: Calculate compliance score
    compliance_score = await self._calculate_compliance(validation_results)

    return {
        "validation_status": "passed" if compliance_score > 0.8 else "failed",
        "compliance_score": compliance_score,
        "validation_details": validation_results
    }
```

### **Pattern 3: Enhancement Processing**
```python
async def _process_enhancement_task(self, data):
    # Step 1: Analyze current state
    current_analysis = await self._analyze_current_state(data)

    # Step 2: Identify improvement opportunities
    improvements = await self._identify_improvements(current_analysis)

    # Step 3: Apply enhancements
    enhanced_output = await self._apply_enhancements(data, improvements)

    return {
        "enhanced_content": enhanced_output,
        "improvements_applied": improvements,
        "enhancement_confidence": await self._calculate_enhancement_confidence(enhanced_output)
    }
```

## 🔗 Integration Points

### **Input**: From Step 02 (Route Work)
- Task data and requirements
- Processing context
- Quality thresholds
- Worker selection reasoning

### **Output**: To Step 04 (Check Quality)
- Processing results
- Confidence scores
- Processing metadata
- Domain-specific insights

## 📊 Processing Result Format
```json
{
  "success": true,
  "output": {
    "processed_content": "...",
    "domain_insights": {...},
    "recommendations": [...]
  },
  "confidence": 0.88,
  "reasoning": "Processed analysis task using domain specialist with 88% confidence.",
  "requires_human_review": false,
  "metadata": {
    "domain": "your-domain",
    "worker_type": "specialist",
    "processing_details": {...}
  }
}
```

## ⚡ Performance Optimization

### **Caching Strategies**
- Cache domain knowledge bases
- Store preprocessed common inputs
- Cache model outputs for similar inputs

### **Parallel Processing**
- Process independent components in parallel
- Use async/await for I/O operations
- Batch similar operations together

### **Resource Management**
- Monitor memory usage for large datasets
- Implement timeout handling
- Graceful degradation for resource constraints

## 🛡️ Error Handling

### **Input Validation Errors**
```python
if not is_valid:
    return ProcessingResult(
        success=False,
        output={"errors": validation_errors},
        confidence=0.0,
        reasoning="Input validation failed",
        requires_human_review=True
    )
```

### **Processing Exceptions**
```python
try:
    output = await self._process_domain_task(data, context)
except Exception as e:
    return ProcessingResult(
        success=False,
        output={"error": str(e)},
        confidence=0.0,
        reasoning=f"Processing failed: {e}",
        requires_human_review=True
    )
```

## ✅ Success Criteria
- [ ] Implements AgentContract interface correctly
- [ ] Processes domain tasks accurately
- [ ] Validates input appropriately
- [ ] Calculates meaningful confidence scores
- [ ] Provides clear reasoning for decisions
- [ ] Handles errors gracefully
- [ ] Meets performance requirements

## 🧪 Testing
```python
# Test the worker
python domain_specialist.py

# Sample test data
data = {
    "task_type": "analysis",
    "content": "Sample content for domain processing",
    "priority": "normal"
}

# Expected output: ProcessingResult with domain-specific output
```

## 📚 Next Step
Once processing is complete, results move to **Step 04: Check Quality** where the output is validated against domain quality standards before delivery.