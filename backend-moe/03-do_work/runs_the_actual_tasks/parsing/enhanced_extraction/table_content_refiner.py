#!/usr/bin/env python3
"""
Table Content Refiner - Fixes Fragmented and Truncated Table Extraction
======================================================================
Post-processes extracted table data to resolve:
1. Text truncation ("Natural phrasin" -> "Natural phrasing")
2. Fragmented cells across None columns
3. Missing percentage values and thresholds
4. Reconstructed complete table structures
"""

import re
import logging
from typing import List, Dict, Any, Optional, Tuple
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class RefinedTableCell:
    """Represents a refined table cell with reconstructed content"""
    original_value: str
    refined_value: str
    confidence: float
    refinement_applied: List[str]

@dataclass
class AcceptanceCriterion:
    """Structured acceptance criteria extracted from tables"""
    category: str
    issue: str
    description: str
    measurement_type: str
    acceptance_range: str
    threshold_percentage: Optional[float]
    source_table: str
    confidence: float

class TableContentRefiner:
    """
    Advanced table content refinement for annotation guidelines
    Specifically optimized for PII annotation acceptance criteria
    """

    def __init__(self):
        # Common truncation patterns and their full forms
        self.truncation_patterns = {
            # Quality dimensions
            "natural": "naturalness",
            "phrasin": "phrasing",
            "gramma": "grammar",
            "orthogra": "orthography",
            "orthograph": "orthography",
            "complet": "complete",
            "intentf": "intentful",
            "categor": "category",
            "correc": "correct",
            "languag": "language",
            "metada": "metadata",
            "accepta": "acceptance",
            "thresh": "threshold",

            # Measurement types
            "num no issue": "num no issue / total",
            "no issue": "num no issue / total",

            # Common PDF extraction artifacts
            "chang": "change",
            "descri": "description",
            "measur": "measurement",
            "accura": "accuracy",
            "approp": "appropriateness",
            "compli": "compliance"
        }

        # Percentage detection patterns
        self.percentage_patterns = [
            r'(\d+)%',  # Direct percentage
            r'(\d+)\s*percent',  # Written percent
            r'(\d+)/(\d+)',  # Fraction format
            r'0\.(\d+)',  # Decimal format
        ]

        # Quality framework patterns for PII guidelines
        self.pii_quality_dimensions = {
            "naturalness": {"typical_threshold": 70, "measurement": "num no issue / total"},
            "grammar": {"typical_threshold": 70, "measurement": "num no issue / total"},
            "orthography": {"typical_threshold": 70, "measurement": "num no issue / total"},
            "clarity": {"typical_threshold": 95, "measurement": "num no issue / total"},
            "completeness": {"typical_threshold": 95, "measurement": "num no issue / total"},
            "task_category": {"typical_threshold": 95, "measurement": "num no issue / total"},
            "prompt_length": {"typical_threshold": 95, "measurement": "num no issue / total"},
            "language_correctness": {"typical_threshold": 99, "measurement": "num no issue / total"},
            "pii_type": {"typical_threshold": 95, "measurement": "num no issue / total"}
        }

    def refine_extracted_tables(self, tables: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Main refinement method - processes all extracted tables
        """
        refined_tables = []

        for table in tables:
            try:
                refined_table = self._refine_single_table(table)
                refined_tables.append(refined_table)
            except Exception as e:
                logger.warning(f"Failed to refine table {table.get('table_id', 'unknown')}: {e}")
                refined_tables.append(table)  # Keep original if refinement fails

        return refined_tables

    def _refine_single_table(self, table: Dict[str, Any]) -> Dict[str, Any]:
        """Refine a single table's content"""

        # Create a copy to avoid modifying original
        refined_table = table.copy()

        # Refine headers
        if table.get('headers'):
            refined_headers = self._refine_table_headers(table['headers'])
            refined_table['headers'] = refined_headers

        # Refine row content
        if table.get('rows'):
            refined_rows = self._refine_table_rows(table['rows'], refined_table.get('headers', []))
            refined_table['rows'] = refined_rows

        # Try to identify and extract structured acceptance criteria
        if self._looks_like_acceptance_criteria(refined_table):
            acceptance_criteria = self._extract_acceptance_criteria(refined_table)
            refined_table['extracted_acceptance_criteria'] = acceptance_criteria
            refined_table['table_type_confidence'] = 0.9

        # Update classification if we have better information
        refined_table['content_refinements_applied'] = True

        return refined_table

    def _refine_table_headers(self, headers: List[str]) -> List[str]:
        """Refine table headers by fixing truncation and merging fragments"""
        refined_headers = []

        for header in headers:
            if header is None or str(header).strip() in ['None', '']:
                refined_headers.append("")
                continue

            header_str = str(header).strip()

            # Fix truncated headers
            refined_header = self._fix_truncated_text(header_str)

            # Clean up common PDF artifacts
            refined_header = self._clean_pdf_artifacts(refined_header)

            refined_headers.append(refined_header)

        # Merge fragmented headers (e.g., ["A", "B", "C"] -> ["Category", "Issue", "Description"])
        return self._merge_fragmented_headers(refined_headers)

    def _refine_table_rows(self, rows: List[List[str]], headers: List[str]) -> List[List[str]]:
        """Refine table rows by reconstructing fragmented content"""
        refined_rows = []

        for row in rows:
            refined_row = []

            for cell in row:
                if cell is None:
                    refined_row.append("")
                    continue

                cell_str = str(cell).strip()

                # Fix truncated text
                refined_cell = self._fix_truncated_text(cell_str)

                # Clean PDF artifacts
                refined_cell = self._clean_pdf_artifacts(refined_cell)

                # Extract percentages if present
                if '%' in refined_cell or re.search(r'\d+', refined_cell):
                    refined_cell = self._enhance_percentage_extraction(refined_cell)

                refined_row.append(refined_cell)

            # Merge fragmented row cells
            merged_row = self._merge_fragmented_row(refined_row, headers)
            refined_rows.append(merged_row)

        return refined_rows

    def _fix_truncated_text(self, text: str) -> str:
        """Fix truncated text using pattern matching"""
        if not text or len(text) < 3:
            return text

        # Check for direct matches first
        text_lower = text.lower()
        for pattern, replacement in self.truncation_patterns.items():
            if text_lower == pattern:
                return replacement
            elif text_lower.endswith(pattern):
                return text[:-len(pattern)] + replacement

        # Pattern-based reconstruction for common cases
        if text_lower.endswith('...'):
            text_clean = text[:-3]
            for pattern, replacement in self.truncation_patterns.items():
                if pattern.startswith(text_clean.lower()):
                    return replacement

        return text

    def _clean_pdf_artifacts(self, text: str) -> str:
        """Clean common PDF extraction artifacts"""
        if not text:
            return text

        # Remove common artifacts
        text = re.sub(r'\n+', ' ', text)  # Multiple newlines
        text = re.sub(r'\s+', ' ', text)  # Multiple spaces
        text = text.replace('(a.k.a.', '(also known as')  # Common abbreviation
        text = text.strip()

        return text

    def _enhance_percentage_extraction(self, text: str) -> str:
        """Enhanced percentage extraction with context reconstruction"""
        # Look for percentage patterns
        for pattern in self.percentage_patterns:
            match = re.search(pattern, text)
            if match:
                if pattern == r'(\d+)%':
                    return f"{match.group(1)}%"
                elif pattern == r'0\.(\d+)':
                    # Convert decimal to percentage
                    decimal_places = match.group(1)
                    percentage = float(f"0.{decimal_places}") * 100
                    return f"{percentage:.0f}%"

        return text

    def _merge_fragmented_headers(self, headers: List[str]) -> List[str]:
        """Merge fragmented headers based on content analysis"""
        if len(headers) <= 4:
            return headers

        # For acceptance criteria tables, look for standard pattern
        merged = []
        i = 0
        while i < len(headers):
            current_header = headers[i].lower()

            # Look for acceptance criteria patterns
            if 'category' in current_header:
                merged.append('Category')
            elif 'issue' in current_header or 'task' in current_header:
                merged.append('Issue (QA Task)')
            elif 'description' in current_header:
                merged.append('Description')
            elif 'measurement' in current_header or 'type' in current_header:
                merged.append('Measurement Type')
            elif 'acceptance' in current_header or 'range' in current_header:
                merged.append('Acceptance Range')
            elif 'actual' in current_header or 'score' in current_header:
                merged.append('Actual Score')
            elif 'pass' in current_header or 'fail' in current_header:
                merged.append('Pass/Fail')
            elif headers[i]:  # Non-empty header
                merged.append(headers[i])

            i += 1

        return merged[:7]  # Limit to expected number of columns

    def _merge_fragmented_row(self, row: List[str], headers: List[str]) -> List[str]:
        """Merge fragmented row cells based on content patterns"""
        if len(row) <= len(headers):
            return row

        # For acceptance criteria, consolidate into expected structure
        merged = []
        category = ""
        issue = ""
        description = ""
        measurement = ""
        acceptance_range = ""

        for i, cell in enumerate(row):
            if not cell:
                continue

            cell_lower = cell.lower()

            # Classify cell content
            if any(dim in cell_lower for dim in self.pii_quality_dimensions.keys()):
                category = cell
            elif 'natural' in cell_lower or 'grammar' in cell_lower or 'clarity' in cell_lower:
                issue = cell
            elif 'prompt' in cell_lower or 'should' in cell_lower:
                description = cell
            elif 'num no issue' in cell_lower or 'total' in cell_lower:
                measurement = cell
            elif '%' in cell or any(str(threshold) in cell for threshold in [70, 95, 99]):
                acceptance_range = cell

        # Build merged row
        merged = [category, issue, description, measurement, acceptance_range]

        # Pad with empty strings if needed
        while len(merged) < len(headers):
            merged.append("")

        return merged[:len(headers)]

    def _looks_like_acceptance_criteria(self, table: Dict[str, Any]) -> bool:
        """Check if table looks like acceptance criteria"""
        headers_text = " ".join(str(h).lower() for h in table.get('headers', []))
        content_text = " ".join(
            " ".join(str(cell).lower() for cell in row)
            for row in table.get('rows', [])[:3]
        )

        # Check for acceptance criteria indicators
        indicators = [
            'category', 'issue', 'description', 'acceptance', 'range',
            'naturalness', 'grammar', 'clarity', 'measurement', 'threshold'
        ]

        matches = sum(1 for indicator in indicators if indicator in headers_text + " " + content_text)
        return matches >= 3

    def _extract_acceptance_criteria(self, table: Dict[str, Any]) -> List[AcceptanceCriterion]:
        """Extract structured acceptance criteria from refined table"""
        criteria = []

        headers = table.get('headers', [])
        rows = table.get('rows', [])

        # Find column indices
        category_idx = self._find_column_index(headers, ['category'])
        issue_idx = self._find_column_index(headers, ['issue', 'task'])
        desc_idx = self._find_column_index(headers, ['description'])
        measurement_idx = self._find_column_index(headers, ['measurement', 'type'])
        range_idx = self._find_column_index(headers, ['acceptance', 'range'])

        for i, row in enumerate(rows):
            if len(row) < 2:  # Skip header or empty rows
                continue

            # Extract values with fallbacks
            category = self._get_cell_value(row, category_idx, i, 0)
            issue = self._get_cell_value(row, issue_idx, i, 1)
            description = self._get_cell_value(row, desc_idx, i, 2)
            measurement = self._get_cell_value(row, measurement_idx, i, 3)
            acceptance_range = self._get_cell_value(row, range_idx, i, 4)

            # Extract threshold percentage
            threshold = self._extract_threshold_percentage(acceptance_range, category, issue)

            if category or issue:  # Valid criterion
                criterion = AcceptanceCriterion(
                    category=category,
                    issue=issue,
                    description=description,
                    measurement_type=measurement,
                    acceptance_range=acceptance_range,
                    threshold_percentage=threshold,
                    source_table=table.get('table_id', 'unknown'),
                    confidence=0.8
                )
                criteria.append(criterion)

        return criteria

    def _find_column_index(self, headers: List[str], keywords: List[str]) -> Optional[int]:
        """Find column index by keywords"""
        for i, header in enumerate(headers):
            if header and any(keyword in str(header).lower() for keyword in keywords):
                return i
        return None

    def _get_cell_value(self, row: List[str], preferred_idx: Optional[int], row_idx: int, fallback_idx: int) -> str:
        """Get cell value with fallback logic"""
        if preferred_idx is not None and preferred_idx < len(row):
            return str(row[preferred_idx]).strip()
        elif fallback_idx < len(row):
            return str(row[fallback_idx]).strip()
        return ""

    def _extract_threshold_percentage(self, acceptance_range: str, category: str, issue: str) -> Optional[float]:
        """Extract or infer threshold percentage"""
        # Direct percentage extraction
        if acceptance_range:
            for pattern in self.percentage_patterns:
                match = re.search(pattern, acceptance_range)
                if match:
                    if pattern == r'(\d+)%':
                        return float(match.group(1))
                    elif pattern == r'0\.(\d+)':
                        return float(f"0.{match.group(1)}") * 100

        # Infer from quality dimension
        text_to_check = f"{category} {issue}".lower()
        for dimension, config in self.pii_quality_dimensions.items():
            if dimension in text_to_check:
                return config["typical_threshold"]

        return None

    def extract_enhanced_acceptance_criteria(self, tables: List[Dict[str, Any]]) -> List[AcceptanceCriterion]:
        """Extract all acceptance criteria from refined tables"""
        all_criteria = []

        for table in tables:
            if table.get('extracted_acceptance_criteria'):
                all_criteria.extend(table['extracted_acceptance_criteria'])

        return all_criteria

# Test function
def test_refinement():
    """Test the refinement on sample table data"""

    # Sample fragmented table from Amazon PII extraction
    sample_table = {
        'table_id': 'test_acceptance_criteria',
        'headers': ['', 'A', 'B', 'None', 'C', 'None', 'D', 'E', 'F', 'G'],
        'rows': [
            ['1', 'Categor', 'Issue (a.k.a. Q...', 'None', 'Descri', 'None', 'Measur', 'Accepta', 'Actual', 'Pass'],
            ['2', 'Natural', 'Natural phrasin', 'None', 'Most prompts...', 'None', 'Num no issue', '70%', '<Fill>', '<Fill>'],
            ['3', 'Gramma', 'Grammar and...', 'None', 'Most prompts...', 'None', 'Num no issue', '70%', '<Fill>', '<Fill>'],
            ['4', 'Clarity', 'Intentf and...', 'None', 'Prompt should...', 'None', 'Num no issue', '95%', '<Fill>', '<Fill>']
        ]
    }

    refiner = TableContentRefiner()
    refined = refiner._refine_single_table(sample_table)

    print("🧪 REFINEMENT TEST RESULTS:")
    print(f"Original headers: {sample_table['headers']}")
    print(f"Refined headers:  {refined['headers']}")
    print()

    for i, (orig_row, refined_row) in enumerate(zip(sample_table['rows'], refined['rows'])):
        print(f"Row {i+1}:")
        print(f"  Original:  {orig_row}")
        print(f"  Refined:   {refined_row}")

    if refined.get('extracted_acceptance_criteria'):
        print(f"\n📋 EXTRACTED ACCEPTANCE CRITERIA:")
        for criterion in refined['extracted_acceptance_criteria']:
            print(f"  • {criterion.category}: {criterion.issue}")
            print(f"    Description: {criterion.description}")
            print(f"    Threshold: {criterion.threshold_percentage}%")

if __name__ == "__main__":
    test_refinement()