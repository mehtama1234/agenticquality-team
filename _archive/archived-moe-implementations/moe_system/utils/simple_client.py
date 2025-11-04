"""
Simple MoE Client - Easy API for Development Teams
==================================================

Provides the simplest possible interface for teams to use the MoE system.
No complex configuration required.
"""

from typing import Dict, List, Any, Optional
import asyncio
from ..core.moe_system import MoESystem, MoEConfig
from ..core.expert import Expert, ExpertCapability, SimpleExpert

class SimpleMoEClient:
    """
    Ultra-simple MoE client for development teams

    Example Usage:
    -------------

    # Basic usage
    client = SimpleMoEClient()
    result = await client.process("Analyze this document", {"content": "..."})

    # Add your own expert
    def my_expert_function(data):
        return {"analysis": "...", "confidence": 0.9}

    client.add_expert("my_expert", my_expert_function, ["text_analysis"])

    # Use specific domain
    result = await client.process_medical("Analyze symptoms", patient_data)
    """

    def __init__(self):
        self.moe_system = MoESystem()
        self._setup_default_experts()

    def _setup_default_experts(self):
        """Setup some default experts for common use cases"""

        # Text analysis expert
        async def text_analyzer(data):
            content = data.get("content", "")
            return {
                "word_count": len(content.split()),
                "character_count": len(content),
                "analysis": f"Analyzed text with {len(content.split())} words",
                "confidence": 0.85
            }

        text_expert = SimpleExpert(
            id="default_text_analyzer",
            name="Default Text Analyzer",
            capabilities=[ExpertCapability.TEXT_ANALYSIS],
            function=text_analyzer
        )
        self.moe_system.register_expert(text_expert)

        # Document parser expert
        async def document_parser(data):
            return {
                "parsed": True,
                "sections": ["header", "body", "footer"],
                "confidence": 0.8
            }

        doc_expert = SimpleExpert(
            id="default_document_parser",
            name="Default Document Parser",
            capabilities=[ExpertCapability.DOCUMENT_PARSING],
            function=document_parser
        )
        self.moe_system.register_expert(doc_expert)

    async def process(self, description: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process a task - simplest interface

        Args:
            description: What you want to do
            data: Your data

        Returns:
            Result dictionary
        """
        result = await self.moe_system.execute(description, data)
        return result.to_dict()

    async def process_medical(self, description: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """Process medical task with high safety standards"""
        result = await self.moe_system.execute_for_domain("medical", data, description)
        return result.to_dict()

    async def process_legal(self, description: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """Process legal task with compliance focus"""
        result = await self.moe_system.execute_for_domain("legal", data, description)
        return result.to_dict()

    async def process_entertainment(self, description: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """Process entertainment content with creativity focus"""
        result = await self.moe_system.execute_for_domain("entertainment", data, description)
        return result.to_dict()

    async def process_financial(self, description: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """Process financial task with speed and accuracy focus"""
        result = await self.moe_system.execute_for_domain("financial", data, description)
        return result.to_dict()

    def add_expert(self,
                   name: str,
                   function,
                   capabilities: List[str],
                   domains: Optional[List[str]] = None):
        """
        Add your own expert - simple function-based interface

        Args:
            name: Name for your expert
            function: Function that processes data and returns results
            capabilities: List of capability strings
            domains: Optional list of domains this expert supports

        Example:
        -------
        def my_analyzer(data):
            return {"result": "analysis", "confidence": 0.9}

        client.add_expert("my_analyzer", my_analyzer, ["text_analysis"])
        """
        expert_caps = []
        for cap_str in capabilities:
            try:
                expert_caps.append(ExpertCapability(cap_str))
            except ValueError:
                # Handle custom capability strings
                expert_caps.append(ExpertCapability.TEXT_ANALYSIS)  # Default fallback

        expert = SimpleExpert(
            id=f"user_{name}",
            name=name,
            capabilities=expert_caps,
            function=function,
            supported_domains=domains or ["general"]
        )

        self.moe_system.register_expert(expert)

    def get_status(self) -> Dict[str, Any]:
        """Get system status"""
        return self.moe_system.get_system_status()

    def list_experts(self) -> List[Dict[str, Any]]:
        """List available experts"""
        return self.moe_system.get_available_experts()

# Convenience functions for one-off usage

async def analyze_text(text: str) -> Dict[str, Any]:
    """Quick text analysis"""
    client = SimpleMoEClient()
    return await client.process("Analyze text", {"content": text})

async def parse_document(content: str) -> Dict[str, Any]:
    """Quick document parsing"""
    client = SimpleMoEClient()
    return await client.process("Parse document", {"content": content})

async def process_data(description: str, data: Dict[str, Any]) -> Dict[str, Any]:
    """Quick data processing"""
    client = SimpleMoEClient()
    return await client.process(description, data)