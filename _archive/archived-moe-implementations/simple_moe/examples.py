"""
Practical Examples for Simple MoE System
========================================

Real examples that teams can copy and modify.
"""

import asyncio
from .core import MoE

# Example 1: Basic Usage
async def example_basic():
    """Most basic example"""
    print("=== Basic MoE Example ===")

    # Create MoE system
    moe = MoE()

    # Add a simple expert
    @moe.expert("text_counter")
    async def count_words(data):
        text = data.get("text", "")
        word_count = len(text.split())
        return {
            "word_count": word_count,
            "character_count": len(text),
            "confidence": 0.95
        }

    # Process a task
    result = await moe.process(
        "Count words in text",
        {"text": "Hello world! This is a test."}
    )

    print(f"Result: {result.output}")
    print(f"Confidence: {result.confidence}")
    print(f"Experts used: {result.experts_used}")

# Example 2: Multiple Experts
async def example_multiple_experts():
    """Example with multiple experts for same task"""
    print("\n=== Multiple Experts Example ===")

    moe = MoE()

    # Expert 1: Word counter
    @moe.expert("word_counter", capabilities=["text_analysis"])
    def count_words(data):
        text = data.get("text", "")
        return {
            "analysis_type": "word_count",
            "word_count": len(text.split()),
            "confidence": 0.9
        }

    # Expert 2: Sentiment analyzer (mock)
    @moe.expert("sentiment_analyzer", capabilities=["text_analysis"])
    def analyze_sentiment(data):
        text = data.get("text", "").lower()
        # Simple sentiment analysis
        positive_words = ["good", "great", "awesome", "love", "excellent"]
        negative_words = ["bad", "terrible", "hate", "awful", "horrible"]

        pos_count = sum(1 for word in positive_words if word in text)
        neg_count = sum(1 for word in negative_words if word in text)

        if pos_count > neg_count:
            sentiment = "positive"
        elif neg_count > pos_count:
            sentiment = "negative"
        else:
            sentiment = "neutral"

        return {
            "analysis_type": "sentiment",
            "sentiment": sentiment,
            "confidence": 0.8
        }

    # Process with multiple experts
    result = await moe.process(
        "Analyze this text",
        {"text": "This is a great example of awesome technology!"}
    )

    print(f"Combined result: {result.output}")
    print(f"Experts used: {result.experts_used}")
    print(f"Overall confidence: {result.confidence}")

# Example 3: Domain-Specific Experts
async def example_domain_experts():
    """Example with domain-specific routing"""
    print("\n=== Domain-Specific Example ===")

    moe = MoE()

    # Medical expert
    @moe.expert("medical_analyzer", domains=["medical"])
    async def analyze_medical(data):
        symptoms = data.get("symptoms", [])
        # Mock medical analysis
        return {
            "analysis": f"Analyzed {len(symptoms)} symptoms",
            "recommendation": "Consult healthcare provider",
            "urgency": "medium",
            "confidence": 0.75  # Lower confidence for medical
        }

    # Legal expert
    @moe.expert("legal_analyzer", domains=["legal"])
    def analyze_legal(data):
        document_type = data.get("type", "unknown")
        return {
            "analysis": f"Legal analysis of {document_type}",
            "compliance_score": 0.85,
            "risks": ["standard contract risks"],
            "confidence": 0.88
        }

    # General expert (fallback)
    @moe.expert("general_analyzer", domains=["general"])
    def analyze_general(data):
        return {
            "analysis": "General analysis performed",
            "summary": str(data),
            "confidence": 0.7
        }

    # Test medical domain
    medical_result = await moe.process(
        "Analyze patient symptoms",
        {"symptoms": ["fever", "cough", "fatigue"]},
        domain="medical"
    )

    print(f"Medical analysis: {medical_result.output}")

    # Test legal domain
    legal_result = await moe.process(
        "Review contract terms",
        {"type": "employment_contract", "clauses": 15},
        domain="legal"
    )

    print(f"Legal analysis: {legal_result.output}")

# Example 4: Error Handling
async def example_error_handling():
    """Example showing error handling"""
    print("\n=== Error Handling Example ===")

    moe = MoE()

    # Expert that sometimes fails
    @moe.expert("unreliable_expert")
    def unreliable_analysis(data):
        if data.get("cause_error"):
            raise ValueError("Simulated expert failure")

        return {
            "analysis": "Successful analysis",
            "confidence": 0.9
        }

    # Reliable backup expert
    @moe.expert("backup_expert")
    def backup_analysis(data):
        return {
            "analysis": "Backup analysis completed",
            "confidence": 0.7
        }

    # Test with error - MoE should handle gracefully
    result = await moe.process(
        "Analyze with potential failure",
        {"cause_error": True, "data": "test"}
    )

    print(f"Result after expert failure: {result.output}")
    print(f"Success: {result.success}")
    print(f"Experts used: {result.experts_used}")

# Example 5: Performance Tracking
async def example_performance_tracking():
    """Example showing performance tracking"""
    print("\n=== Performance Tracking Example ===")

    moe = MoE()

    # Fast expert
    @moe.expert("fast_expert")
    async def fast_analysis(data):
        await asyncio.sleep(0.01)  # 10ms
        return {"analysis": "fast", "confidence": 0.8}

    # Slow expert
    @moe.expert("slow_expert")
    async def slow_analysis(data):
        await asyncio.sleep(0.1)  # 100ms
        return {"analysis": "thorough", "confidence": 0.95}

    # Process several tasks
    for i in range(5):
        await moe.process(f"Task {i}", {"data": f"test_{i}"})

    # Check performance stats
    stats = moe.get_stats()
    print(f"System stats: {stats}")

# Example 6: Simple HTTP Server
def example_http_server():
    """Example of running HTTP server"""
    print("\n=== HTTP Server Example ===")
    print("Run this separately to start the server:")
    print("""
from simple_moe import MoE, run_server

# Create MoE with experts
moe = MoE()

@moe.expert("demo_expert")
def demo_analysis(data):
    return {
        "demo_result": f"Processed: {data}",
        "confidence": 0.9
    }

# Start server
run_server(moe, port=8000)

# Then test with:
# curl -X POST "http://localhost:8000/process" \\
#   -H "Content-Type: application/json" \\
#   -d '{"description": "Demo task", "data": {"input": "test"}}'
""")

# Main example runner
async def run_all_examples():
    """Run all examples"""
    await example_basic()
    await example_multiple_experts()
    await example_domain_experts()
    await example_error_handling()
    await example_performance_tracking()
    example_http_server()

if __name__ == "__main__":
    asyncio.run(run_all_examples())