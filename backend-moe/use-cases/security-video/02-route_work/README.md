# Step 02: Route Work - Find the Right Person

## 🎯 Purpose
Determine which worker (AI agent or human) is best suited to handle each specific task.

## 📁 What's Here
- **`domain_person_finder.py`** - Domain-specific routing logic
- Inherits from `PersonFinder` base class (crystal clear naming)
- Smart worker selection and load balancing

## 🔧 Key Responsibilities
1. **Analyze Job Requirements** - Understand what the task needs
2. **Find Available Workers** - Get list of capable workers
3. **Score Worker Suitability** - Rate how well each worker fits the job
4. **Select Best Worker** - Choose optimal worker and provide reasoning

## 🚀 Implementation Steps

### 1. Analyze Job Requirements
```python
async def _analyze_job_requirements(self, job_description):
    """Understand what this job needs."""
    return {
        "complexity": self._assess_job_complexity(job_description),
        "required_skills": self._extract_required_skills(job_description),
        "quality_requirements": self._determine_quality_requirements(job_description)
    }
```

### 2. Define Domain-Specific Complexity
```python
def _assess_job_complexity(self, job_description):
    """Define what makes jobs complex in your domain."""
    # Example for medical domain:
    # if "emergency" in job_description: return "expert_level"
    # if "routine_checkup" in job_description: return "simple"
    return "moderate"  # Default
```

### 3. Extract Required Skills
```python
def _extract_required_skills(self, job_description):
    """What skills are needed for your domain tasks?"""
    # Example for financial domain:
    # return ["risk_analysis", "regulatory_compliance", "market_knowledge"]
    return ["domain_knowledge", "quality_analysis"]
```

### 4. Score Workers for Jobs
```python
async def _calculate_worker_score(self, worker, job_analysis, context):
    """Rate how suitable a worker is for this job."""
    score = 0.0
    # Domain expertise (40%)
    score += self._score_domain_expertise(worker, job_analysis) * 0.4
    # Skill match (30%)
    score += self._score_skill_match(worker, job_analysis) * 0.3
    # Performance history (20%)
    score += self._score_performance_history(worker) * 0.2
    # Availability (10%)
    score += self._score_availability(worker, context) * 0.1
    return score
```

## 🧠 Routing Strategies

### **Domain Expertise Scoring**
- Rate workers based on their domain knowledge
- Consider specialization vs generalist capabilities
- Factor in experience with similar tasks

### **Skill Matching**
- Match required skills to worker capabilities
- Consider skill levels and certifications
- Account for learning and adaptation abilities

### **Performance History**
- Use past success rates and confidence scores
- Consider domain-specific performance metrics
- Weight recent performance more heavily

### **Load Balancing**
- Distribute work across available workers
- Avoid overloading high-performing workers
- Consider processing time and capacity

## 🔗 Integration Points

### **Input**: From Step 01 (Get Requests)
- Validated job description
- Routing context and requirements
- Quality thresholds and constraints

### **Output**: To Step 03 (Do Work)
- Selected worker information
- Routing confidence and reasoning
- Alternative worker suggestions
- Job analysis details

## 📊 Routing Decision Format
```json
{
  "selected_worker": {
    "worker_id": "domain_specialist_001",
    "name": "Domain Specialist",
    "suitability_score": 0.92,
    "estimated_confidence": 0.88,
    "estimated_latency_ms": 2500
  },
  "confidence": 0.92,
  "reasoning": "Selected Domain Specialist (confidence: 0.92) for moderate complexity task. Excellent match for requirements.",
  "alternatives": [...],
  "domain": "your-domain",
  "job_analysis": {...}
}
```

## ⚡ Performance Optimization

### **Caching**
- Cache worker performance metrics
- Store routing decisions for similar jobs
- Cache domain expertise assessments

### **Fallback Strategies**
- Handle cases when no worker meets threshold
- Provide backup routing options
- Escalate to human review when needed

### **Learning**
- Update routing based on actual outcomes
- Learn from successful routing decisions
- Adapt to changing worker performance

## ✅ Success Criteria
- [ ] Correctly identifies job requirements
- [ ] Finds appropriate workers for domain
- [ ] Scores workers accurately for suitability
- [ ] Selects optimal worker with good reasoning
- [ ] Handles edge cases and fallbacks
- [ ] Provides clear routing explanations

## 🧪 Testing
```python
# Test the router
python domain_person_finder.py

# Sample test job
job = {
    "task_type": "domain_analysis",
    "data": {"content": "Sample content"},
    "priority": "normal"
}

# Expected output: routing decision with worker selection
```

## 📚 Next Step
Once the best worker is selected, the job moves to **Step 03: Do Work** where the chosen worker processes the task according to domain requirements.