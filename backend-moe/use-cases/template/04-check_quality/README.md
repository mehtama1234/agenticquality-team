# Step 04: Check Quality - Validate Work Standards

## 🎯 Purpose
Validate that processed results meet domain quality standards before delivery to clients.

## 📁 What's Here
- **`domain_work_quality_checker.py`** - Domain-specific quality validation
- Inherits from `WorkQualityChecker` base class (crystal clear naming)
- Multi-dimensional quality assessment and validation

## 🔧 Key Responsibilities
1. **Evaluate Quality Dimensions** - Assess accuracy, completeness, consistency
2. **Apply Domain Standards** - Use domain-specific quality criteria
3. **Calculate Quality Scores** - Generate overall and dimensional quality scores
4. **Determine Pass/Fail** - Decide if work meets quality gate requirements
5. **Provide Feedback** - Generate actionable quality improvement suggestions

## 🚀 Implementation Steps

### 1. Define Quality Dimensions
```python
async def _evaluate_quality_dimensions(self, work_result, original_request, requirements):
    """Evaluate each quality dimension for your domain."""
    dimensions = []

    # Standard dimensions (customize thresholds)
    dimensions.append(await self._check_accuracy(work_result, original_request))
    dimensions.append(await self._check_completeness(work_result, original_request))
    dimensions.append(await self._check_consistency(work_result, original_request))

    # Add domain-specific dimensions
    domain_dimensions = await self._check_domain_specific_quality(work_result, original_request)
    dimensions.extend(domain_dimensions)

    return dimensions
```

### 2. Implement Domain-Specific Quality Checks
```python
async def _check_domain_specific_quality(self, work_result, original_request):
    """Define quality dimensions specific to your domain."""
    dimensions = []

    # Examples for different domains:

    # Medical domain:
    # dimensions.append(await self._check_patient_safety(work_result))
    # dimensions.append(await self._check_medical_compliance(work_result))

    # Financial domain:
    # dimensions.append(await self._check_regulatory_compliance(work_result))
    # dimensions.append(await self._check_risk_assessment(work_result))

    # Content domain:
    # dimensions.append(await self._check_content_policy(work_result))
    # dimensions.append(await self._check_cultural_sensitivity(work_result))

    return dimensions
```

### 3. Define Domain-Specific Pass Criteria
```python
async def _check_domain_specific_pass_criteria(self, overall_score, quality_dimensions):
    """Define what must pass for your domain to accept results."""

    # Example domain-specific rules:

    # Medical: All safety dimensions must score > 0.9
    # for dimension in quality_dimensions:
    #     if dimension.name == "patient_safety" and dimension.score < 0.9:
    #         return False

    # Financial: Regulatory compliance is mandatory
    # for dimension in quality_dimensions:
    #     if dimension.name == "regulatory_compliance" and dimension.score < 0.8:
    #         return False

    # Content: No policy violations allowed
    # for dimension in quality_dimensions:
    #     if dimension.name == "policy_compliance" and dimension.score < 1.0:
    #         return False

    return True  # Template default
```

### 4. Validate Domain Accuracy
```python
async def _validate_domain_accuracy(self, work_result, original_request):
    """Check accuracy using domain-specific criteria."""

    # Examples of domain-specific accuracy validation:

    # Medical: Check against medical knowledge base
    # accuracy_score = await self._check_medical_knowledge_base(work_result)

    # Financial: Validate calculations and data sources
    # accuracy_score = await self._validate_financial_calculations(work_result)

    # Content: Check factual accuracy and sources
    # accuracy_score = await self._verify_content_facts(work_result)

    return 0.85  # Template default
```

## 📊 Quality Dimensions

### **Standard Dimensions**
1. **Accuracy** - How correct and precise the results are
2. **Completeness** - Whether all aspects of the request were addressed
3. **Consistency** - Adherence to domain standards and conventions

### **Domain-Specific Dimensions** (Examples)

#### Medical Domain
- **Patient Safety** - Results don't pose safety risks
- **Clinical Compliance** - Follows medical protocols
- **Privacy Compliance** - Meets HIPAA/privacy requirements

#### Financial Domain
- **Regulatory Compliance** - Meets SEC/FINRA requirements
- **Risk Assessment** - Appropriate risk evaluation
- **Audit Trail** - Sufficient documentation for audits

#### Content Domain
- **Policy Compliance** - Follows content guidelines
- **Cultural Sensitivity** - Appropriate for target audience
- **Source Verification** - Claims are properly sourced

## 🔗 Integration Points

### **Input**: From Step 03 (Do Work)
- Processing results to validate
- Original request for context
- Quality requirements and thresholds

### **Output**: To Step 05 (Aggregate Results)
- Quality assessment results
- Pass/fail determination
- Quality feedback and suggestions
- Required actions (accept, reject, review)

## 📊 Quality Result Format
```json
{
  "overall_score": 0.88,
  "passes_quality": true,
  "quality_dimensions": [
    {
      "name": "accuracy",
      "score": 0.90,
      "weight": 0.4,
      "description": "How correct and accurate the work result is",
      "issues": [],
      "suggestions": []
    }
  ],
  "feedback": {
    "overall_assessment": "Good quality",
    "strengths": ["Excellent accuracy"],
    "improvement_suggestions": [],
    "domain_specific_notes": []
  },
  "required_actions": ["ACCEPT"],
  "domain": "your-domain"
}
```

## 🎯 Quality Strategies

### **Threshold-Based Validation**
- Set minimum scores for each dimension
- Require overall score above domain threshold
- Escalate low-scoring results for review

### **Critical Dimension Gates**
- Identify critical dimensions (safety, compliance)
- Require higher thresholds for critical dimensions
- Fail immediately if critical dimensions don't pass

### **Confidence Correlation**
- Compare quality scores with processing confidence
- Flag results where scores don't align
- Use confidence to adjust quality thresholds

### **Domain Risk Assessment**
- Consider domain stakes (critical vs low-impact)
- Adjust quality requirements based on risk level
- Require human review for high-risk domains

## ⚡ Performance Optimization

### **Caching Quality Checks**
- Cache results of expensive validation operations
- Store domain knowledge base lookups
- Cache validation rule computations

### **Parallel Quality Assessment**
- Run independent quality checks in parallel
- Batch similar validation operations
- Use async operations for external validations

### **Progressive Quality Checking**
- Check critical dimensions first
- Stop early if critical checks fail
- Prioritize fast checks over expensive ones

## ✅ Success Criteria
- [ ] Implements WorkQualityChecker interface correctly
- [ ] Evaluates all relevant quality dimensions
- [ ] Applies appropriate domain-specific standards
- [ ] Provides clear pass/fail decisions
- [ ] Generates actionable feedback
- [ ] Handles edge cases and errors gracefully
- [ ] Meets performance requirements

## 🧪 Testing
```python
# Test the quality checker
python domain_work_quality_checker.py

# Sample work result to validate
work_result = {
    "output": "Sample domain-specific output",
    "confidence": 0.88,
    "processing_time_ms": 2500
}

# Expected output: QualityResult with detailed assessment
```

## 📚 Next Step
Once quality is validated, results move to **Step 05: Aggregate Results** where multiple results may be combined or workflow outputs are consolidated for final delivery.