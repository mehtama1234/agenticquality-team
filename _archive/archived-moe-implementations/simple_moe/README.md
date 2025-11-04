# Simple MoE - Dead Simple Mixture of Experts

A **ridiculously simple** Mixture of Experts system that teams can start using in 5 minutes.

No complex setup, no over-engineering, just working MoE that implements WHO/HOW/DID IT WORK.

## 🚀 5-Minute Quick Start

### 1. Copy and Run

```python
from simple_moe import MoE

# Create system
moe = MoE()

# Add an expert (your function)
@moe.expert("text_analyzer")
def analyze_text(data):
    text = data.get("text", "")
    return {
        "word_count": len(text.split()),
        "confidence": 0.9
    }

# Use it
result = await moe.process("Count words", {"text": "Hello world"})
print(result.output)  # {'word_count': 2}
```

### 2. Run Examples

```bash
cd src/simple_moe
python examples.py
```

### 3. Start HTTP Server

```python
from simple_moe import MoE
from simple_moe.server import run_server

moe = MoE()

@moe.expert("demo")
def demo_expert(data):
    return {"result": f"Processed: {data}", "confidence": 0.8}

run_server(moe)  # Starts on http://localhost:8000
```

Test with curl:
```bash
curl -X POST "http://localhost:8000/process" \
  -H "Content-Type: application/json" \
  -d '{"description": "Test", "data": {"input": "hello"}}'
```

## 📖 How It Works

### WHO: Expert Routing
System automatically picks the best experts for each task based on:
- Domain compatibility
- Performance history
- Availability

### HOW: Result Aggregation
When multiple experts work on a task:
- Combines results intelligently
- Weights by confidence scores
- Returns unified output

### DID IT WORK: Learning
System learns from results:
- Tracks expert performance
- Adjusts routing decisions
- Improves over time

## 💡 Real Examples

### Basic Expert
```python
@moe.expert("document_analyzer")
async def analyze_document(data):
    content = data.get("content", "")

    # Your analysis logic
    word_count = len(content.split())
    has_numbers = any(char.isdigit() for char in content)

    return {
        "word_count": word_count,
        "contains_numbers": has_numbers,
        "summary": f"Document with {word_count} words",
        "confidence": 0.95
    }
```

### Domain-Specific Expert
```python
@moe.expert("medical_analyzer", domains=["medical"])
def analyze_symptoms(data):
    symptoms = data.get("symptoms", [])

    # Your medical logic here
    severity = "low" if len(symptoms) < 3 else "high"

    return {
        "symptom_count": len(symptoms),
        "severity": severity,
        "recommendation": "See healthcare provider if concerned",
        "confidence": 0.75  # Lower confidence for medical advice
    }
```

### Multiple Experts Working Together
```python
# Expert 1: Word counting
@moe.expert("word_counter")
def count_words(data):
    text = data.get("text", "")
    return {"word_count": len(text.split()), "confidence": 0.95}

# Expert 2: Sentiment analysis
@moe.expert("sentiment_analyzer")
def analyze_sentiment(data):
    text = data.get("text", "").lower()
    positive_words = ["good", "great", "awesome"]
    sentiment = "positive" if any(word in text for word in positive_words) else "neutral"
    return {"sentiment": sentiment, "confidence": 0.8}

# Both experts automatically work together
result = await moe.process("Analyze this text", {"text": "This is great!"})
# Result combines both analyses
```

## 🔧 Configuration

```python
moe = MoE()

# Simple configuration
moe.config["max_experts_per_task"] = 3      # Max experts per task
moe.config["min_confidence_threshold"] = 0.7  # Minimum confidence
moe.config["enable_consensus"] = True       # Use multiple experts
moe.config["parallel_execution"] = True     # Run experts in parallel
```

## 📊 Monitoring

```python
# Get system stats
stats = moe.get_stats()
print(f"Success rate: {stats['recent_success_rate']}")
print(f"Average confidence: {stats['avg_confidence']}")

# Expert performance
for name, performance in stats['expert_performance'].items():
    print(f"{name}: {performance['success_rate']:.2f} success rate")

# Save/load system state
moe.save_state("my_moe_system.json")
moe.load_state("my_moe_system.json")
```

## 🌐 HTTP API

Start server:
```python
from simple_moe.server import run_server
run_server(moe, port=8000)
```

Endpoints:
- `POST /process` - Process task
- `GET /stats` - System statistics
- `GET /experts` - List experts
- `GET /health` - Health check

Example request:
```json
{
  "description": "Analyze customer feedback",
  "data": {
    "feedback": "The product is great but delivery was slow",
    "customer_id": "12345"
  },
  "domain": "business"
}
```

## 🏗️ Architecture

```
Simple MoE System
├── WHO (Expert Routing)
│   ├── Domain matching
│   ├── Performance scoring
│   └── Load balancing
├── HOW (Result Aggregation)
│   ├── Confidence weighting
│   ├── Result combination
│   └── Output synthesis
└── DID IT WORK (Learning)
    ├── Performance tracking
    ├── Success rate monitoring
    └── Automatic improvement
```

## 🔌 Integration Patterns

### With Existing Functions
```python
# Wrap existing function
def my_existing_function(text):
    return {"analysis": f"Processed: {text}"}

@moe.expert("wrapper")
def wrapped_function(data):
    text = data.get("text", "")
    result = my_existing_function(text)
    return {**result, "confidence": 0.8}
```

### With External APIs
```python
import httpx

@moe.expert("external_api")
async def call_external_api(data):
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://api.example.com/analyze",
            json=data
        )
        result = response.json()
        return {**result, "confidence": 0.85}
```

### With Machine Learning Models
```python
# Assuming you have a trained model
import joblib
model = joblib.load("my_model.pkl")

@moe.expert("ml_predictor")
def ml_prediction(data):
    features = [data.get("feature1", 0), data.get("feature2", 0)]
    prediction = model.predict([features])[0]
    confidence = model.predict_proba([features])[0].max()

    return {
        "prediction": prediction,
        "confidence": float(confidence)
    }
```

## 🧪 Testing

```python
import asyncio

async def test_moe():
    moe = MoE()

    @moe.expert("test_expert")
    def test_function(data):
        return {"test": "passed", "confidence": 1.0}

    result = await moe.process("Test task", {"test_data": True})

    assert result.success == True
    assert result.confidence > 0.5
    assert "test_expert" in result.experts_used

    print("✅ Test passed!")

# Run test
asyncio.run(test_moe())
```

## 🚀 Deployment

### Simple Docker Setup
```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 8000

CMD ["python", "-c", "from simple_moe import MoE; from simple_moe.server import run_server; moe = MoE(); run_server(moe)"]
```

### Requirements
```txt
fastapi==0.104.1
uvicorn==0.24.0
pydantic==2.5.0
```

## ❓ FAQ

**Q: How is this different from complex MoE systems?**
A: This is intentionally simple. No complex routing algorithms, no advanced aggregation strategies. Just working MoE that teams can understand and modify.

**Q: Can I add my existing functions as experts?**
A: Yes! Just wrap them with the `@moe.expert()` decorator.

**Q: Does it scale?**
A: For small to medium workloads, yes. For massive scale, you'd want the full production system.

**Q: Can experts fail?**
A: Yes, the system handles expert failures gracefully and continues with other experts.

**Q: How do I debug issues?**
A: Check `moe.get_stats()` for performance metrics and expert success rates.

## 🛠️ Customization

### Custom Routing Logic
```python
class CustomMoE(MoE):
    def _route_task(self, task):
        # Your custom routing logic
        return super()._route_task(task)
```

### Custom Aggregation
```python
class CustomMoE(MoE):
    def _aggregate_results(self, expert_results):
        # Your custom aggregation logic
        return super()._aggregate_results(expert_results)
```

## 📞 Support

- Copy `quickstart.py` and modify for your use case
- Check `examples.py` for more patterns
- Look at expert performance with `moe.get_stats()`

## 🎯 Next Steps

1. **Start simple**: Copy `quickstart.py` and add your first expert
2. **Add more experts**: Create experts for different aspects of your problem
3. **Monitor performance**: Use `moe.get_stats()` to see how experts perform
4. **Scale up**: When ready, move to the full production MoE system

This is designed to be your **stepping stone** into MoE systems. Start here, learn the patterns, then graduate to more sophisticated systems when needed.