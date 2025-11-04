# Step 05: Aggregate Results - Combine Multiple Outputs

## 🎯 Purpose
Combine and aggregate results from multiple workers or processing steps into a cohesive final output.

## 📁 What's Here
- **`domain_result_combiner.py`** - Domain-specific result aggregation logic
- Multiple aggregation strategies for different scenarios
- Consensus building and conflict resolution

## 🔧 Key Responsibilities
1. **Combine Worker Results** - Merge outputs from multiple workers on same task
2. **Aggregate Workflow Steps** - Combine results from different processing stages
3. **Resolve Conflicts** - Handle disagreements between multiple results
4. **Calculate Combined Confidence** - Generate overall confidence from multiple inputs
5. **Generate Aggregation Reasoning** - Explain how results were combined

## 🚀 Implementation Steps

### 1. Choose Aggregation Strategy
```python
# Available strategies:
MAJORITY_VOTE = "majority_vote"          # Use most common result
WEIGHTED_AVERAGE = "weighted_average"    # Weight by confidence scores
BEST_CONFIDENCE = "best_confidence"      # Use highest confidence result
CONSENSUS_BUILDING = "consensus_building" # Build consensus from multiple results
EXPERT_OVERRIDE = "expert_override"      # Let expert results override others
CUSTOM_DOMAIN = "custom_domain"          # Domain-specific aggregation logic
```

### 2. Implement Domain-Specific Aggregation
```python
async def _custom_domain_aggregation(self, results, original_request):
    """Apply your domain's specific aggregation requirements."""

    # Examples for different domains:

    # Medical: Prioritize safety, require consensus for critical decisions
    # if self._is_critical_medical_decision(results):
    #     return await self._require_medical_consensus(results)

    # Financial: Weight by risk assessment, require expert approval for high-risk
    # if self._is_high_risk_financial(results):
    #     return await self._require_expert_financial_approval(results)

    # Content: Combine moderation decisions, handle edge cases
    # if self._has_content_policy_conflicts(results):
    #     return await self._resolve_content_conflicts(results)

    # Template implementation
    return await self._weighted_average_aggregation(results)
```

### 3. Validate Results for Aggregation
```python
async def _is_result_valid_for_domain(self, result):
    """Check if a result should be included in aggregation."""

    # Basic validation
    confidence = result.get("confidence", 0.0)
    min_confidence = self.quality_thresholds.get("min_confidence", 0.5)

    if confidence < min_confidence * 0.8:  # Allow slightly lower for aggregation
        return False

    # Domain-specific validation
    return await self._validate_domain_result(result)
```

### 4. Handle Disagreements
```python
async def _resolve_result_conflicts(self, conflicting_results):
    """Handle cases where workers disagree."""

    # Strategy 1: Expert override
    expert_results = [r for r in conflicting_results if r.get("worker_type") == "expert"]
    if expert_results:
        return expert_results[0]

    # Strategy 2: Confidence-based selection
    best_confidence = max(conflicting_results, key=lambda r: r.get("confidence", 0))
    if best_confidence.get("confidence", 0) > 0.9:
        return best_confidence

    # Strategy 3: Domain-specific resolution
    return await self._domain_specific_conflict_resolution(conflicting_results)
```

## 🧠 Aggregation Strategies

### **1. Majority Vote**
**Best for**: Classification tasks, discrete outputs
- Count occurrences of each output
- Select most common result
- Weight by number of agreeing workers

```python
async def _majority_vote_aggregation(self, results):
    # Count votes for each unique output
    output_counts = {}
    for result in results:
        output_key = json.dumps(result.get("output", {}), sort_keys=True)
        output_counts[output_key] = output_counts.get(output_key, 0) + 1

    # Return most common output
    most_common = max(output_counts.items(), key=lambda x: x[1])
    return json.loads(most_common[0])
```

### **2. Weighted Average**
**Best for**: Numerical outputs, confidence-based weighting
- Weight each result by its confidence score
- Calculate weighted average of outputs
- Higher confidence results have more influence

```python
async def _weighted_average_aggregation(self, results):
    total_weight = sum(r.get("confidence", 0.5) for r in results)
    if total_weight == 0:
        return await self._simple_average_aggregation(results)

    # Weight outputs by confidence
    weighted_output = await self._weight_outputs_by_confidence(results, total_weight)
    return weighted_output
```

### **3. Best Confidence**
**Best for**: When you trust confidence scores, expert systems
- Simply use the result with highest confidence
- Fastest aggregation method
- Good when confidence scores are well-calibrated

### **4. Consensus Building**
**Best for**: Complex outputs with multiple components
- Find common elements across all results
- Build consensus on shared components
- Handle disagreements through negotiation

### **5. Expert Override**
**Best for**: When you have clear expert vs generalist hierarchy
- Prioritize results from expert workers
- Use expert judgment to override generalist results
- Fall back to standard aggregation if no experts

### **6. Custom Domain Logic**
**Best for**: Domain-specific requirements
- Implement your domain's unique aggregation needs
- Handle domain-specific edge cases
- Apply domain knowledge to combination logic

## 🔗 Integration Points

### **Input**: From Step 04 (Check Quality)
- Quality-validated results from multiple workers
- Quality scores and assessments
- Pass/fail determinations

### **Output**: To Step 06 (Package Results)
- Aggregated final result
- Combined confidence score
- Aggregation metadata and reasoning
- Contributing worker information

## 📊 Aggregation Result Format
```json
{
  "success": true,
  "aggregated_output": {
    "combined_analysis": "...",
    "consensus_insights": {...},
    "aggregated_recommendations": [...]
  },
  "confidence": 0.89,
  "reasoning": "Weighted average of 3 results by confidence",
  "contributing_results": [...],
  "aggregation_metadata": {
    "strategy": "weighted_average",
    "agreement_ratio": 0.85,
    "conflicts_resolved": 1
  },
  "quality_score": 0.87,
  "requires_human_review": false
}
```

## ⚡ Aggregation Scenarios

### **Scenario 1: Multiple Workers, Same Task**
- 3 AI agents analyze the same document
- Results are similar but with different confidence
- Use weighted average based on confidence scores

### **Scenario 2: Expert vs Generalist Disagreement**
- Expert worker gives one answer (high confidence)
- Two generalist workers give different answer (medium confidence)
- Use expert override strategy

### **Scenario 3: Complex Multi-Step Workflow**
- Document preprocessing → analysis → validation → enhancement
- Each step produces partial results
- Combine using workflow step aggregation

### **Scenario 4: Conflicting Quality Assessments**
- Different workers disagree on result quality
- Some say "acceptable", others say "needs improvement"
- Use consensus building with domain-specific tiebreakers

## 🛡️ Error Handling

### **No Valid Results**
```python
if not valid_results:
    return AggregationResult(
        success=False,
        reasoning="No valid results to aggregate",
        requires_human_review=True
    )
```

### **High Disagreement**
```python
if disagreement_score > 0.5:  # High disagreement
    result.requires_human_review = True
    result.reasoning += " High disagreement between workers detected."
```

### **Aggregation Failures**
```python
try:
    aggregated = await self._apply_aggregation_strategy(results)
except Exception as e:
    return AggregationResult(
        success=False,
        reasoning=f"Aggregation failed: {str(e)}",
        requires_human_review=True
    )
```

## ✅ Success Criteria
- [ ] Combines multiple results appropriately
- [ ] Chooses optimal aggregation strategy
- [ ] Handles disagreements and conflicts
- [ ] Calculates meaningful combined confidence
- [ ] Provides clear aggregation reasoning
- [ ] Maintains result quality through combination
- [ ] Escalates complex cases appropriately

## 🧪 Testing
```python
# Test the result combiner
python domain_result_combiner.py

# Sample results from multiple workers
sample_results = [
    {"success": True, "output": {"analysis": "positive"}, "confidence": 0.85},
    {"success": True, "output": {"analysis": "positive"}, "confidence": 0.90},
    {"success": True, "output": {"analysis": "neutral"}, "confidence": 0.70}
]

# Expected output: Aggregated result with combined confidence
```

## 📚 Next Step
Once results are aggregated and finalized, they move to **Step 06: Package Results** where the output is formatted and prepared for client delivery according to their specific requirements.