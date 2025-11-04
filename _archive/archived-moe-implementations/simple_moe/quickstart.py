"""
Quick Start Script for Simple MoE
=================================

Copy this file and modify it to get started quickly.
"""

import asyncio
from simple_moe import MoE

async def quickstart_demo():
    """Quick demonstration of MoE system"""

    # 1. Create MoE system
    moe = MoE()

    # 2. Add your first expert (super simple)
    @moe.expert("my_first_expert")
    def my_analysis(data):
        """Your expert function - modify this!"""
        input_text = data.get("text", "")

        # Your analysis logic goes here
        result = f"Analyzed: '{input_text}' (length: {len(input_text)})"

        return {
            "analysis": result,
            "confidence": 0.9  # How confident you are (0.0 to 1.0)
        }

    # 3. Process a task
    result = await moe.process(
        description="Analyze my text",  # What you want to do
        data={"text": "Hello, this is my first MoE task!"}  # Your data
    )

    # 4. See the results
    print("=== MoE Results ===")
    print(f"Success: {result.success}")
    print(f"Output: {result.output}")
    print(f"Confidence: {result.confidence}")
    print(f"Experts used: {result.experts_used}")
    print(f"Processing time: {result.processing_time_ms:.1f}ms")

    return result

# Template for teams to copy
async def your_use_case():
    """Template for your specific use case - modify this!"""

    moe = MoE()

    # TODO: Replace this with your actual expert
    @moe.expert("your_expert_name", domains=["your_domain"])
    async def your_expert_function(data):
        """
        Replace this with your actual analysis logic

        Args:
            data: Dictionary with your input data

        Returns:
            Dictionary with:
            - Your analysis results
            - confidence: float between 0.0 and 1.0
        """

        # Your code here!
        # Example:
        # result = your_analysis_logic(data)

        return {
            "your_result_key": "your_result_value",
            "confidence": 0.85
        }

    # TODO: Replace this with your actual task
    result = await moe.process(
        description="Your task description",
        data={"your_input": "your_data"}
    )

    return result

if __name__ == "__main__":
    # Run the demo
    asyncio.run(quickstart_demo())

    # To run your use case, uncomment this:
    # asyncio.run(your_use_case())