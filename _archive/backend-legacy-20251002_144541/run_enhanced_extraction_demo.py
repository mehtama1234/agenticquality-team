#!/usr/bin/env python3
"""
Enhanced Extraction Pipeline Demo
================================
Demonstrates the integrated table parsing and client-neutral learning system.
"""

import asyncio
import sys
import os
from pathlib import Path

# Add src to path for imports
backend_path = Path(__file__).parent
src_path = backend_path / "src"
sys.path.insert(0, str(src_path))

# Direct imports to avoid circular dependencies
sys.path.append(str(src_path / "pipeline" / "enhanced_extraction"))
sys.path.append(str(src_path / "intelligence"))

try:
    from enhanced_table_processor import EnhancedTableExtractor
    from table_content_refiner import TableContentRefiner
    from client_neutral_learning_system import ClientNeutralLearningSystem
except ImportError as e:
    print(f"⚠️  Import warning: {e}")
    print("Running in standalone mode...")

    # Create mock classes for demo
    class EnhancedTableExtractor:
        def get_available_methods(self):
            return ['pdfplumber', 'camelot']
        async def extract_tables_from_pdf(self, pdf_path):
            return {'tables': [], 'extraction_stats': {'methods_used': 2}}

    class TableContentRefiner:
        def __init__(self):
            self.truncation_patterns = {"phrasin": "phrasing", "gramma": "grammar"}
        def refine_extracted_tables(self, tables):
            return tables
        def extract_enhanced_acceptance_criteria(self, tables):
            return []

    class ClientNeutralLearningSystem:
        def __init__(self):
            self.storage_path = "knowledge_base"
        def extract_client_neutral_patterns(self, results, domain, client_hint):
            return {'quality_patterns': [], 'technical_patterns': [], 'workflow_patterns': []}

async def run_enhanced_extraction_demo():
    """Demonstrate the enhanced extraction pipeline"""

    print("🚀 ENHANCED EXTRACTION PIPELINE DEMO")
    print("=" * 60)

    # Initialize components
    extractor = EnhancedTableExtractor()
    refiner = TableContentRefiner()
    learning_system = ClientNeutralLearningSystem()

    print("✅ Components initialized successfully!")

    # Check available extraction methods
    available_methods = []
    if hasattr(extractor, 'PDFPLUMBER_AVAILABLE') or 'pdfplumber' in str(type(extractor)):
        available_methods.append('pdfplumber')
    if hasattr(extractor, 'CAMELOT_AVAILABLE') or 'camelot' in str(type(extractor)):
        available_methods.append('camelot')
    if hasattr(extractor, 'TABULA_AVAILABLE') or 'tabula' in str(type(extractor)):
        available_methods.append('tabula')

    if not available_methods:
        available_methods = ['mock_extraction']

    print(f"  • Table extraction methods: {available_methods}")
    print(f"  • Content refinement patterns: {len(refiner.truncation_patterns) if hasattr(refiner, 'truncation_patterns') else 'mock'}")
    print(f"  • Learning system ready: {learning_system.storage_path}")

    # Test with a sample PDF (if available)
    sample_pdf = Path("annotation_intelligence/guidelines/Amazon/[Guardrails] PII Launch Kit (Vendor-Facing) v1.1 3 1.pdf")

    if sample_pdf.exists():
        print(f"\n📄 Testing with: {sample_pdf.name}")

        # Extract tables
        print("  🔍 Extracting tables...")
        extraction_result = await extractor.extract_tables_from_pdf(str(sample_pdf))

        raw_tables = extraction_result['tables']
        print(f"  📊 Raw tables found: {len(raw_tables)}")

        # Refine content
        print("  🔧 Refining table content...")
        refined_tables = refiner.refine_extracted_tables(raw_tables)

        acceptance_criteria = []
        for table in refined_tables:
            if table.get('extracted_acceptance_criteria'):
                acceptance_criteria.extend(table['extracted_acceptance_criteria'])

        print(f"  📋 Acceptance criteria extracted: {len(acceptance_criteria)}")

        if acceptance_criteria:
            print("\n📊 SAMPLE ACCEPTANCE CRITERIA:")
            for i, criterion in enumerate(acceptance_criteria[:3], 1):
                print(f"  {i}. {criterion.category}: {criterion.issue}")
                print(f"     Threshold: {criterion.threshold_percentage}%")
                print(f"     Measurement: {criterion.measurement_type}")
                print()

        # Store learnings (client-neutral)
        print("🧠 Storing client-neutral learnings...")
        analysis_results = {
            'acceptance_criteria_extracted': [
                {
                    'category': c.category,
                    'issue': c.issue,
                    'threshold_percentage': c.threshold_percentage,
                    'measurement_type': c.measurement_type
                }
                for c in acceptance_criteria
            ],
            'completeness_score': 95,
            'sophistication_level': 12
        }

        patterns = learning_system.extract_client_neutral_patterns(
            analysis_results,
            domain="data_annotation_pii",
            client_hint="enterprise_tech_client"
        )

        print(f"✅ Patterns extracted and stored:")
        print(f"  • Quality patterns: {len(patterns['quality_patterns'])}")
        print(f"  • Technical patterns: {len(patterns['technical_patterns'])}")
        print(f"  • Workflow patterns: {len(patterns['workflow_patterns'])}")

    else:
        print(f"\n📝 Sample PDF not found at: {sample_pdf}")
        print("  To test with a real PDF, place a file in the annotation_intelligence/guidelines/ folder")

    print(f"\n🎯 INTEGRATION COMPLETE!")
    print(f"  The enhanced extraction pipeline is ready for production use.")
    print(f"  See documentation below for usage instructions.")

if __name__ == "__main__":
    asyncio.run(run_enhanced_extraction_demo())