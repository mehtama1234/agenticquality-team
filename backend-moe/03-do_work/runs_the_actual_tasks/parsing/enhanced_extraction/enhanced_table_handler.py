#!/usr/bin/env python3
"""
Enhanced Table Processor with Advanced PDF Table Parsing
========================================================
Provides enterprise-grade table extraction using multiple methods:
- pdfplumber for precise table boundary detection
- camelot for lattice and stream table extraction
- tabula for complex tabular data extraction
"""

import asyncio
import logging
import sys
from pathlib import Path
from typing import List, Dict, Any, Optional, Union
from concurrent.futures import ThreadPoolExecutor
import time

# Add the parsing virtual environment to the path
parsing_env_path = Path(__file__).parent.parent.parent.parent / "parsing_env"
if parsing_env_path.exists():
    sys.path.insert(0, str(parsing_env_path / "lib" / "python3.12" / "site-packages"))

try:
    import pdfplumber
    PDFPLUMBER_AVAILABLE = True
except ImportError:
    PDFPLUMBER_AVAILABLE = False
    logging.warning("pdfplumber not available")

try:
    import camelot
    CAMELOT_AVAILABLE = True
except ImportError:
    CAMELOT_AVAILABLE = False
    logging.warning("camelot not available")

try:
    import tabula
    TABULA_AVAILABLE = True
except ImportError:
    TABULA_AVAILABLE = False
    logging.warning("tabula not available")

try:
    import pandas as pd
    PANDAS_AVAILABLE = True
except ImportError:
    PANDAS_AVAILABLE = False
    logging.warning("pandas not available")

logger = logging.getLogger(__name__)

class EnhancedTableExtractor:
    """
    Advanced table extraction using multiple PDF parsing methods
    Optimized for annotation guidelines and quality documents
    """

    def __init__(self, max_workers: int = 4):
        self.max_workers = max_workers
        self.thread_pool = ThreadPoolExecutor(max_workers=max_workers)

        # Table type classification patterns for PII annotation guidelines
        self.table_patterns = {
            "acceptance_criteria": {
                "headers": ["category", "issue", "description", "acceptance", "range", "measurement"],
                "indicators": ["70%", "95%", "99%", "num no issue", "total", "pass", "fail"],
                "confidence_threshold": 0.7
            },
            "batch_specifications": {
                "headers": ["batch", "prompts", "completions", "qa", "sample", "rows"],
                "indicators": ["batch 0", "batch 1", "batch 2", "pilot", "benchmarking", "training"],
                "confidence_threshold": 0.8
            },
            "quality_thresholds": {
                "headers": ["metric", "value", "threshold", "acceptance"],
                "indicators": ["fpr", "recall", "0.05", "0.9", "fine-grained", "coarse-grained"],
                "confidence_threshold": 0.8
            },
            "script_specifications": {
                "headers": ["script", "file", "parameter", "expected", "result"],
                "indicators": [".py", ".csv", ".xlsx", "postprocess", "merge", "metrics"],
                "confidence_threshold": 0.7
            }
        }

    async def extract_tables_from_pdf(
        self,
        pdf_path: Union[str, Path],
        use_all_methods: bool = True
    ) -> Dict[str, Any]:
        """
        Extract tables using multiple methods for maximum accuracy
        """
        pdf_path = Path(pdf_path)
        if not pdf_path.exists():
            raise FileNotFoundError(f"PDF not found: {pdf_path}")

        start_time = time.time()
        extraction_results = {
            "tables": [],
            "classified_tables": {},
            "extraction_metadata": {
                "methods_used": [],
                "total_tables_found": 0,
                "processing_time": 0,
                "confidence_scores": {}
            }
        }

        # Method 1: pdfplumber for precise extraction
        if PDFPLUMBER_AVAILABLE:
            try:
                plumber_tables = await self._extract_with_pdfplumber(pdf_path)
                extraction_results["tables"].extend(plumber_tables)
                extraction_results["extraction_metadata"]["methods_used"].append("pdfplumber")
                logger.info(f"pdfplumber found {len(plumber_tables)} tables")
            except Exception as e:
                logger.warning(f"pdfplumber extraction failed: {e}")

        # Method 2: camelot for lattice tables (bordered)
        if CAMELOT_AVAILABLE and use_all_methods:
            try:
                lattice_tables = await self._extract_with_camelot_lattice(pdf_path)
                extraction_results["tables"].extend(lattice_tables)
                extraction_results["extraction_metadata"]["methods_used"].append("camelot_lattice")
                logger.info(f"camelot lattice found {len(lattice_tables)} tables")
            except Exception as e:
                logger.warning(f"camelot lattice extraction failed: {e}")

        # Method 3: camelot for stream tables (borderless)
        if CAMELOT_AVAILABLE and use_all_methods:
            try:
                stream_tables = await self._extract_with_camelot_stream(pdf_path)
                extraction_results["tables"].extend(stream_tables)
                extraction_results["extraction_metadata"]["methods_used"].append("camelot_stream")
                logger.info(f"camelot stream found {len(stream_tables)} tables")
            except Exception as e:
                logger.warning(f"camelot stream extraction failed: {e}")

        # Method 4: tabula for complex tables
        if TABULA_AVAILABLE and use_all_methods:
            try:
                tabula_tables = await self._extract_with_tabula(pdf_path)
                extraction_results["tables"].extend(tabula_tables)
                extraction_results["extraction_metadata"]["methods_used"].append("tabula")
                logger.info(f"tabula found {len(tabula_tables)} tables")
            except Exception as e:
                logger.warning(f"tabula extraction failed: {e}")

        # Merge and deduplicate tables
        merged_tables = self._merge_and_deduplicate_tables(extraction_results["tables"])
        extraction_results["tables"] = merged_tables

        # Classify tables by type
        extraction_results["classified_tables"] = self._classify_tables(merged_tables)

        # Update metadata
        extraction_results["extraction_metadata"]["total_tables_found"] = len(merged_tables)
        extraction_results["extraction_metadata"]["processing_time"] = time.time() - start_time

        return extraction_results

    async def _extract_with_pdfplumber(self, pdf_path: Path) -> List[Dict[str, Any]]:
        """Extract tables using pdfplumber for precise boundary detection"""

        def extract_plumber():
            tables = []
            with pdfplumber.open(pdf_path) as pdf:
                for page_num, page in enumerate(pdf.pages):
                    try:
                        # Extract tables from page
                        page_tables = page.extract_tables()

                        for table_idx, table_data in enumerate(page_tables):
                            if table_data and len(table_data) > 1:  # Skip empty or single-row tables
                                processed_table = {
                                    "page": page_num + 1,
                                    "table_id": f"plumber_p{page_num + 1}_t{table_idx + 1}",
                                    "method": "pdfplumber",
                                    "headers": table_data[0] if table_data else [],
                                    "rows": table_data[1:] if len(table_data) > 1 else [],
                                    "row_count": len(table_data) - 1 if len(table_data) > 1 else 0,
                                    "column_count": len(table_data[0]) if table_data and table_data[0] else 0,
                                    "raw_data": table_data,
                                    "confidence": 0.9,  # pdfplumber is generally reliable
                                    "extraction_notes": []
                                }
                                tables.append(processed_table)

                    except Exception as e:
                        logger.warning(f"Error extracting tables from page {page_num + 1}: {e}")
                        continue

            return tables

        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(self.thread_pool, extract_plumber)

    async def _extract_with_camelot_lattice(self, pdf_path: Path) -> List[Dict[str, Any]]:
        """Extract lattice tables (bordered) using camelot"""

        def extract_camelot_lattice():
            tables = []
            try:
                # Extract lattice tables (bordered)
                camelot_tables = camelot.read_pdf(str(pdf_path), flavor='lattice', pages='all')

                for idx, table in enumerate(camelot_tables):
                    if table.df is not None and not table.df.empty:
                        # Convert DataFrame to our format
                        df = table.df
                        processed_table = {
                            "page": table.page,
                            "table_id": f"camelot_lattice_{idx + 1}",
                            "method": "camelot_lattice",
                            "headers": df.columns.tolist(),
                            "rows": df.values.tolist(),
                            "row_count": len(df),
                            "column_count": len(df.columns),
                            "raw_data": df.values.tolist(),
                            "confidence": table.parsing_report.get('accuracy', 0.8),
                            "extraction_notes": [f"Parsing accuracy: {table.parsing_report.get('accuracy', 'unknown')}"]
                        }
                        tables.append(processed_table)

            except Exception as e:
                logger.warning(f"Camelot lattice extraction error: {e}")

            return tables

        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(self.thread_pool, extract_camelot_lattice)

    async def _extract_with_camelot_stream(self, pdf_path: Path) -> List[Dict[str, Any]]:
        """Extract stream tables (borderless) using camelot"""

        def extract_camelot_stream():
            tables = []
            try:
                # Extract stream tables (borderless)
                camelot_tables = camelot.read_pdf(str(pdf_path), flavor='stream', pages='all')

                for idx, table in enumerate(camelot_tables):
                    if table.df is not None and not table.df.empty:
                        df = table.df
                        processed_table = {
                            "page": table.page,
                            "table_id": f"camelot_stream_{idx + 1}",
                            "method": "camelot_stream",
                            "headers": df.columns.tolist(),
                            "rows": df.values.tolist(),
                            "row_count": len(df),
                            "column_count": len(df.columns),
                            "raw_data": df.values.tolist(),
                            "confidence": table.parsing_report.get('accuracy', 0.7),
                            "extraction_notes": [f"Parsing accuracy: {table.parsing_report.get('accuracy', 'unknown')}"]
                        }
                        tables.append(processed_table)

            except Exception as e:
                logger.warning(f"Camelot stream extraction error: {e}")

            return tables

        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(self.thread_pool, extract_camelot_stream)

    async def _extract_with_tabula(self, pdf_path: Path) -> List[Dict[str, Any]]:
        """Extract tables using tabula for complex layouts"""

        def extract_tabula():
            tables = []
            try:
                # Extract all tables from all pages
                tabula_tables = tabula.read_pdf(str(pdf_path), pages='all', multiple_tables=True)

                for idx, df in enumerate(tabula_tables):
                    if df is not None and not df.empty:
                        processed_table = {
                            "page": "unknown",  # tabula doesn't provide page info easily
                            "table_id": f"tabula_{idx + 1}",
                            "method": "tabula",
                            "headers": df.columns.tolist(),
                            "rows": df.values.tolist(),
                            "row_count": len(df),
                            "column_count": len(df.columns),
                            "raw_data": df.values.tolist(),
                            "confidence": 0.75,  # tabula baseline confidence
                            "extraction_notes": ["Extracted with tabula-py"]
                        }
                        tables.append(processed_table)

            except Exception as e:
                logger.warning(f"Tabula extraction error: {e}")

            return tables

        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(self.thread_pool, extract_tabula)

    def _merge_and_deduplicate_tables(self, tables: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Merge similar tables and remove duplicates"""
        if not tables:
            return []

        # Simple deduplication based on content similarity
        unique_tables = []
        seen_signatures = set()

        for table in tables:
            # Create a signature based on table structure and first few cells
            signature_data = [
                table.get("row_count", 0),
                table.get("column_count", 0),
                str(table.get("headers", [])[:3]),  # First 3 headers
                str([str(row)[:50] for row in (table.get("rows", [])[:2])])  # First 2 rows, first 50 chars
            ]
            signature = str(signature_data)

            if signature not in seen_signatures:
                seen_signatures.add(signature)
                unique_tables.append(table)
            else:
                # Keep the one with higher confidence
                for i, existing_table in enumerate(unique_tables):
                    existing_sig_data = [
                        existing_table.get("row_count", 0),
                        existing_table.get("column_count", 0),
                        str(existing_table.get("headers", [])[:3]),
                        str([str(row)[:50] for row in (existing_table.get("rows", [])[:2])])
                    ]
                    if str(existing_sig_data) == signature:
                        if table.get("confidence", 0) > existing_table.get("confidence", 0):
                            unique_tables[i] = table
                        break

        return unique_tables

    def _classify_tables(self, tables: List[Dict[str, Any]]) -> Dict[str, List[Dict[str, Any]]]:
        """Classify tables by type using pattern matching"""
        classified = {table_type: [] for table_type in self.table_patterns.keys()}
        classified["unclassified"] = []

        for table in tables:
            best_match = None
            best_score = 0

            # Check headers and content for pattern matches
            headers_text = " ".join(str(h).lower() for h in table.get("headers", []))
            content_text = " ".join(
                " ".join(str(cell).lower() for cell in row)
                for row in table.get("rows", [])[:5]  # Check first 5 rows
            )

            combined_text = headers_text + " " + content_text

            for table_type, patterns in self.table_patterns.items():
                score = 0

                # Score based on header matches
                for header_pattern in patterns["headers"]:
                    if header_pattern in headers_text:
                        score += 2

                # Score based on content indicators
                for indicator in patterns["indicators"]:
                    if indicator in combined_text:
                        score += 1

                # Normalize score
                normalized_score = score / (len(patterns["headers"]) * 2 + len(patterns["indicators"]))

                if normalized_score > patterns["confidence_threshold"] and normalized_score > best_score:
                    best_match = table_type
                    best_score = normalized_score

            if best_match:
                table["classification"] = best_match
                table["classification_confidence"] = best_score
                classified[best_match].append(table)
            else:
                table["classification"] = "unclassified"
                table["classification_confidence"] = 0
                classified["unclassified"].append(table)

        return classified

    async def extract_acceptance_criteria_details(self, tables: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Extract detailed acceptance criteria from classified tables"""
        criteria = []

        for table in tables:
            if not table.get("headers") or not table.get("rows"):
                continue

            headers = [str(h).lower().strip() for h in table["headers"]]

            # Look for typical acceptance criteria structure
            category_idx = next((i for i, h in enumerate(headers) if "category" in h), None)
            issue_idx = next((i for i, h in enumerate(headers) if "issue" in h or "task" in h), None)
            desc_idx = next((i for i, h in enumerate(headers) if "description" in h), None)
            range_idx = next((i for i, h in enumerate(headers) if "range" in h or "acceptance" in h), None)

            for row in table["rows"]:
                if len(row) >= 4:  # Minimum expected columns
                    criterion = {
                        "category": str(row[category_idx]).strip() if category_idx is not None else "",
                        "issue": str(row[issue_idx]).strip() if issue_idx is not None else "",
                        "description": str(row[desc_idx]).strip() if desc_idx is not None else "",
                        "acceptance_range": str(row[range_idx]).strip() if range_idx is not None else "",
                        "threshold_value": self._extract_percentage(str(row[range_idx]) if range_idx is not None else ""),
                        "table_source": table["table_id"]
                    }
                    criteria.append(criterion)

        return criteria

    async def extract_batch_specifications_details(self, tables: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Extract detailed batch specifications from classified tables"""
        batches = []

        for table in tables:
            if not table.get("headers") or not table.get("rows"):
                continue

            headers = [str(h).lower().strip() for h in table["headers"]]

            # Look for batch specification structure
            batch_idx = next((i for i, h in enumerate(headers) if "batch" in h), None)
            prompts_idx = next((i for i, h in enumerate(headers) if "prompt" in h), None)
            completions_idx = next((i for i, h in enumerate(headers) if "completion" in h), None)
            qa_idx = next((i for i, h in enumerate(headers) if "qa" in h or "sample" in h), None)

            for row in table["rows"]:
                if len(row) >= 2 and batch_idx is not None:
                    batch = {
                        "batch_name": str(row[batch_idx]).strip(),
                        "prompts": self._extract_number(str(row[prompts_idx]) if prompts_idx is not None else ""),
                        "completions": self._extract_number(str(row[completions_idx]) if completions_idx is not None else ""),
                        "qa_sample_size": self._extract_number(str(row[qa_idx]) if qa_idx is not None else ""),
                        "table_source": table["table_id"]
                    }
                    batches.append(batch)

        return batches

    def _extract_percentage(self, text: str) -> Optional[float]:
        """Extract percentage value from text"""
        import re

        # Look for percentage patterns
        percentage_match = re.search(r'(\d+(?:\.\d+)?)%', str(text))
        if percentage_match:
            return float(percentage_match.group(1))

        # Look for decimal patterns that might be percentages
        decimal_match = re.search(r'0\.(\d+)', str(text))
        if decimal_match:
            return float(decimal_match.group(0)) * 100

        return None

    def _extract_number(self, text: str) -> Optional[int]:
        """Extract integer from text"""
        import re

        number_match = re.search(r'(\d+)', str(text))
        if number_match:
            return int(number_match.group(1))

        return None

    def cleanup(self):
        """Clean up resources"""
        self.thread_pool.shutdown(wait=True)

# Test function to verify installation
async def test_table_extraction():
    """Test function to verify table extraction works"""
    extractor = EnhancedTableExtractor()

    # Test with a sample PDF if available
    test_pdf = Path("/home/anishehta/agenticquality/annotation_intelligence/guidelines/Amazon/[Guardrails] PII Launch Kit (Vendor-Facing) v1.1 3 1.pdf")

    if test_pdf.exists():
        try:
            print("🧪 Testing enhanced table extraction...")
            results = await extractor.extract_tables_from_pdf(test_pdf)

            print(f"✅ Found {results['extraction_metadata']['total_tables_found']} tables")
            print(f"📊 Methods used: {', '.join(results['extraction_metadata']['methods_used'])}")
            print(f"⚡ Processing time: {results['extraction_metadata']['processing_time']:.2f}s")

            # Show classified tables
            for table_type, tables in results["classified_tables"].items():
                if tables:
                    print(f"🔍 {table_type}: {len(tables)} tables found")

            return True

        except Exception as e:
            print(f"❌ Test failed: {e}")
            return False
        finally:
            extractor.cleanup()
    else:
        print(f"⚠️  Test PDF not found at {test_pdf}")
        return False

if __name__ == "__main__":
    import asyncio
    asyncio.run(test_table_extraction())