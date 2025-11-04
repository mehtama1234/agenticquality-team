#!/usr/bin/env python3
"""
Data Format Extractor
====================
Extracts exact input/output data formats, schemas, and validation rules
from guideline documents. Critical for integration and automation.
"""

import re
import json
from dataclasses import dataclass, field
from typing import List, Dict, Any, Optional, Tuple
from enum import Enum

class DataFormatType(Enum):
    JSON = "json"
    XML = "xml"
    CSV = "csv"
    TEXT = "text"
    CUSTOM = "custom"

class FieldDataType(Enum):
    STRING = "string"
    INTEGER = "integer"
    FLOAT = "float"
    BOOLEAN = "boolean"
    ARRAY = "array"
    OBJECT = "object"
    TIMESTAMP = "timestamp"

@dataclass
class DataField:
    """Represents a single field in a data schema"""
    field_name: str
    data_type: FieldDataType
    required: bool
    description: str
    example_value: Any
    validation_rules: List[str]
    constraints: Dict[str, Any] = field(default_factory=dict)

@dataclass
class DataSchema:
    """Complete data schema specification"""
    schema_name: str
    format_type: DataFormatType
    fields: List[DataField]
    example_record: Dict[str, Any]
    validation_rules: List[str]
    source_context: str

@dataclass
class ExtractedDataFormat:
    """Complete extracted data format specification"""
    input_schemas: List[DataSchema]
    output_schemas: List[DataSchema]
    transformation_rules: List[str]
    validation_requirements: List[str]
    integration_notes: List[str]
    confidence_score: float

class DataFormatExtractor:
    """Extracts data format specifications from guidelines"""

    def __init__(self):
        self.format_patterns = self._initialize_format_patterns()
        self.field_patterns = self._initialize_field_patterns()
        self.validation_patterns = self._initialize_validation_patterns()

    def _initialize_format_patterns(self) -> Dict[str, List[str]]:
        """Initialize patterns for detecting data formats"""

        return {
            "json_indicators": [
                r'\{[^}]*\}',  # JSON objects
                r'"[^"]+"\s*:\s*[^,}\]]+',  # JSON key-value pairs
                r'\.json\b',  # .json file extension
                'JSON', 'json format', 'javascript object notation'
            ],
            "schema_indicators": [
                'schema', 'format', 'structure', 'specification',
                'field', 'attribute', 'property', 'element',
                'required', 'optional', 'mandatory'
            ],
            "example_indicators": [
                'example', 'e.g.', 'for instance', 'such as',
                'sample', 'like', 'format:', 'structure:'
            ]
        }

    def _initialize_field_patterns(self) -> Dict[str, str]:
        """Initialize patterns for extracting field specifications"""

        return {
            # Pattern for field definitions like "field_name: type (description)"
            "field_definition": r'(\w+)\s*[:=]\s*(\w+)(?:\s*[(\[]([^)\]]+)[)\]])?',

            # Pattern for detecting data types
            "data_types": r'\b(string|str|text|integer|int|number|float|boolean|bool|array|list|object|dict|timestamp|datetime)\b',

            # Pattern for field constraints
            "constraints": r'(min|max|length|size|range|pattern|format|enum)\s*[:=]\s*([^,\n]+)',

            # Pattern for required/optional indicators
            "requirement": r'\b(required|mandatory|optional|nullable)\b',

            # Pattern for index-based fields (like in Amazon PII)
            "index_fields": r'(\w+)_?(start|end|begin|stop|index)\b'
        }

    def _initialize_validation_patterns(self) -> List[str]:
        """Initialize patterns for validation rules"""

        return [
            r'must\s+(?:be|have|contain)\s+([^.]+)',
            r'should\s+(?:be|have|contain)\s+([^.]+)',
            r'(?:validate|verify|check)\s+(?:that\s+)?([^.]+)',
            r'(?:ensure|confirm)\s+(?:that\s+)?([^.]+)',
            r'(?:cannot|must not|should not)\s+([^.]+)',
            r'(?:minimum|maximum|at least|at most)\s+([^.]+)'
        ]

    def extract_data_formats(self, text: str) -> ExtractedDataFormat:
        """
        Main extraction method for data formats

        Args:
            text: Guideline text content

        Returns:
            Extracted data format specifications
        """

        print("📊 EXTRACTING DATA FORMATS")
        print("=" * 40)

        text_lower = text.lower()

        # Extract schemas
        input_schemas = self._extract_input_schemas(text)
        output_schemas = self._extract_output_schemas(text)

        # Extract transformation rules
        transformation_rules = self._extract_transformation_rules(text)

        # Extract validation requirements
        validation_requirements = self._extract_validation_requirements(text)

        # Extract integration notes
        integration_notes = self._extract_integration_notes(text)

        # Calculate confidence
        confidence = self._calculate_confidence(
            input_schemas, output_schemas, validation_requirements
        )

        result = ExtractedDataFormat(
            input_schemas=input_schemas,
            output_schemas=output_schemas,
            transformation_rules=transformation_rules,
            validation_requirements=validation_requirements,
            integration_notes=integration_notes,
            confidence_score=confidence
        )

        self._print_extraction_summary(result)

        return result

    def _extract_input_schemas(self, text: str) -> List[DataSchema]:
        """Extract input data schemas"""

        schemas = []

        # Look for input data descriptions
        input_sections = self._find_sections(text,
            ['input', 'source', 'incoming', 'provided', 'given'])

        for section in input_sections:
            schema = self._parse_schema_from_section(section, "input")
            if schema:
                schemas.append(schema)

        # Special case: Amazon PII-style span annotations
        if 'pii_start' in text.lower() or 'span' in text.lower():
            schemas.append(self._extract_span_annotation_schema(text))

        return schemas

    def _extract_output_schemas(self, text: str) -> List[DataSchema]:
        """Extract output data schemas"""

        schemas = []

        # Look for output data descriptions
        output_sections = self._find_sections(text,
            ['output', 'result', 'deliverable', 'format', 'submission'])

        for section in output_sections:
            schema = self._parse_schema_from_section(section, "output")
            if schema:
                schemas.append(schema)

        # Look for JSON examples
        json_examples = re.findall(r'\{[^}]{10,}\}', text)
        for example in json_examples:
            schema = self._parse_json_example_to_schema(example)
            if schema:
                schemas.append(schema)

        return schemas

    def _extract_span_annotation_schema(self, text: str) -> DataSchema:
        """Extract span annotation schema (like Amazon PII)"""

        fields = []

        # Common span annotation fields
        span_fields = [
            ('pii_start', 'start', 'character_start', 'begin'),
            ('pii_end', 'end', 'character_end', 'stop'),
            ('pii_text', 'text', 'content', 'value'),
            ('pii_type', 'type', 'category', 'label')
        ]

        for field_variants in span_fields:
            for variant in field_variants:
                if variant in text.lower():
                    # Determine field properties based on name
                    if 'start' in variant or 'end' in variant or 'index' in variant:
                        data_type = FieldDataType.INTEGER
                        description = "Character position index"
                        validation = ["Must be zero-indexed", "Must be non-negative"]
                    elif 'text' in variant or 'content' in variant:
                        data_type = FieldDataType.STRING
                        description = "Extracted text content"
                        validation = ["Must match source text exactly"]
                    elif 'type' in variant or 'category' in variant:
                        data_type = FieldDataType.STRING
                        description = "Classification category"
                        validation = ["Must be from predefined types"]
                    else:
                        data_type = FieldDataType.STRING
                        description = "Field value"
                        validation = []

                    fields.append(DataField(
                        field_name=variant,
                        data_type=data_type,
                        required=True,
                        description=description,
                        example_value=self._find_example_value(text, variant),
                        validation_rules=validation,
                        constraints=self._extract_field_constraints(text, variant)
                    ))
                    break

        if fields:
            return DataSchema(
                schema_name="Span Annotation Schema",
                format_type=DataFormatType.JSON,
                fields=fields,
                example_record=self._build_example_record(fields),
                validation_rules=["All fields required", "Indices must be valid"],
                source_context="Extracted from span annotation requirements"
            )

        return None

    def _parse_schema_from_section(self, section: str, schema_type: str) -> Optional[DataSchema]:
        """Parse a schema from a text section"""

        fields = []

        # Look for field definitions
        field_matches = re.findall(self.field_patterns["field_definition"], section)

        for match in field_matches:
            field_name = match[0]
            field_type = self._infer_field_type(match[1])
            description = match[2] if len(match) > 2 else ""

            fields.append(DataField(
                field_name=field_name,
                data_type=field_type,
                required=self._is_field_required(section, field_name),
                description=description,
                example_value=self._find_example_value(section, field_name),
                validation_rules=self._extract_field_validation(section, field_name),
                constraints=self._extract_field_constraints(section, field_name)
            ))

        if fields:
            return DataSchema(
                schema_name=f"{schema_type.capitalize()} Data Schema",
                format_type=self._detect_format_type(section),
                fields=fields,
                example_record=self._build_example_record(fields),
                validation_rules=self._extract_schema_validation(section),
                source_context=section[:200] + "..."
            )

        return None

    def _parse_json_example_to_schema(self, json_str: str) -> Optional[DataSchema]:
        """Parse a JSON example into a schema"""

        try:
            # Clean and parse JSON
            json_str = json_str.replace("'", '"')
            data = json.loads(json_str)

            fields = []
            for key, value in data.items():
                fields.append(DataField(
                    field_name=key,
                    data_type=self._infer_type_from_value(value),
                    required=True,  # Assume required if in example
                    description=f"Field {key}",
                    example_value=value,
                    validation_rules=[],
                    constraints={}
                ))

            return DataSchema(
                schema_name="JSON Output Schema",
                format_type=DataFormatType.JSON,
                fields=fields,
                example_record=data,
                validation_rules=[],
                source_context=f"Parsed from JSON example"
            )
        except:
            return None

    def _extract_transformation_rules(self, text: str) -> List[str]:
        """Extract data transformation rules"""

        rules = []

        transformation_keywords = [
            'convert', 'transform', 'map', 'translate',
            'change', 'modify', 'format', 'normalize'
        ]

        for keyword in transformation_keywords:
            pattern = f'{keyword}[^.]*\\.'
            matches = re.findall(pattern, text, re.IGNORECASE)
            rules.extend(matches)

        return rules

    def _extract_validation_requirements(self, text: str) -> List[str]:
        """Extract validation requirements"""

        requirements = []

        for pattern in self.validation_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            requirements.extend(matches)

        # Extract specific validation rules for Amazon PII
        if 'zero-indexed' in text.lower():
            requirements.append("Indices must be zero-indexed")
        if 'upper-bound exclusive' in text.lower():
            requirements.append("End index is upper-bound exclusive")
        if 'not be modified' in text.lower():
            requirements.append("Source text must not be modified")

        return requirements

    def _extract_integration_notes(self, text: str) -> List[str]:
        """Extract integration-relevant notes"""

        notes = []

        integration_keywords = [
            'api', 'endpoint', 'interface', 'integration',
            'submit', 'upload', 'send', 'receive'
        ]

        for keyword in integration_keywords:
            sentences = re.findall(f'[^.]*{keyword}[^.]*\\.', text, re.IGNORECASE)
            notes.extend(sentences)

        return notes

    def _find_sections(self, text: str, keywords: List[str]) -> List[str]:
        """Find text sections containing keywords"""

        sections = []
        sentences = text.split('.')

        for i, sentence in enumerate(sentences):
            if any(keyword in sentence.lower() for keyword in keywords):
                # Get context (previous and next sentence)
                start = max(0, i - 1)
                end = min(len(sentences), i + 2)
                section = '. '.join(sentences[start:end])
                sections.append(section)

        return sections

    def _infer_field_type(self, type_str: str) -> FieldDataType:
        """Infer field data type from string"""

        type_str = type_str.lower()

        if any(t in type_str for t in ['string', 'str', 'text', 'char']):
            return FieldDataType.STRING
        elif any(t in type_str for t in ['int', 'integer', 'number', 'index']):
            return FieldDataType.INTEGER
        elif any(t in type_str for t in ['float', 'decimal', 'double']):
            return FieldDataType.FLOAT
        elif any(t in type_str for t in ['bool', 'boolean', 'flag']):
            return FieldDataType.BOOLEAN
        elif any(t in type_str for t in ['array', 'list', 'collection']):
            return FieldDataType.ARRAY
        elif any(t in type_str for t in ['object', 'dict', 'map']):
            return FieldDataType.OBJECT
        elif any(t in type_str for t in ['time', 'date', 'timestamp']):
            return FieldDataType.TIMESTAMP
        else:
            return FieldDataType.STRING

    def _infer_type_from_value(self, value: Any) -> FieldDataType:
        """Infer field type from actual value"""

        if isinstance(value, bool):
            return FieldDataType.BOOLEAN
        elif isinstance(value, int):
            return FieldDataType.INTEGER
        elif isinstance(value, float):
            return FieldDataType.FLOAT
        elif isinstance(value, list):
            return FieldDataType.ARRAY
        elif isinstance(value, dict):
            return FieldDataType.OBJECT
        else:
            return FieldDataType.STRING

    def _is_field_required(self, text: str, field_name: str) -> bool:
        """Determine if a field is required"""

        field_context = text[max(0, text.find(field_name) - 50):
                            text.find(field_name) + 100]

        if 'required' in field_context.lower() or 'mandatory' in field_context.lower():
            return True
        elif 'optional' in field_context.lower():
            return False
        else:
            return True  # Default to required

    def _find_example_value(self, text: str, field_name: str) -> Any:
        """Find example value for a field"""

        # Look for examples near field name
        field_pos = text.lower().find(field_name.lower())
        if field_pos == -1:
            return None

        context = text[field_pos:field_pos + 200]

        # Look for quoted values
        quotes = re.findall(r'"([^"]+)"', context)
        if quotes:
            return quotes[0]

        # Look for numbers
        numbers = re.findall(r'\b\d+\b', context)
        if numbers:
            return int(numbers[0])

        return None

    def _extract_field_validation(self, text: str, field_name: str) -> List[str]:
        """Extract validation rules for a field"""

        rules = []

        # Find field context
        field_context = text[max(0, text.find(field_name) - 100):
                            text.find(field_name) + 200]

        for pattern in self.validation_patterns:
            matches = re.findall(pattern, field_context, re.IGNORECASE)
            rules.extend(matches)

        return rules

    def _extract_field_constraints(self, text: str, field_name: str) -> Dict[str, Any]:
        """Extract constraints for a field"""

        constraints = {}

        field_context = text[max(0, text.find(field_name) - 100):
                            text.find(field_name) + 200]

        # Look for min/max values
        min_match = re.search(r'min(?:imum)?\s*[:=]\s*(\d+)', field_context, re.IGNORECASE)
        if min_match:
            constraints['min'] = int(min_match.group(1))

        max_match = re.search(r'max(?:imum)?\s*[:=]\s*(\d+)', field_context, re.IGNORECASE)
        if max_match:
            constraints['max'] = int(max_match.group(1))

        # Look for length constraints
        length_match = re.search(r'length\s*[:=]\s*(\d+)', field_context, re.IGNORECASE)
        if length_match:
            constraints['length'] = int(length_match.group(1))

        return constraints

    def _detect_format_type(self, text: str) -> DataFormatType:
        """Detect the data format type"""

        text_lower = text.lower()

        if 'json' in text_lower or '{' in text:
            return DataFormatType.JSON
        elif 'xml' in text_lower or '<' in text:
            return DataFormatType.XML
        elif 'csv' in text_lower or 'comma' in text_lower:
            return DataFormatType.CSV
        else:
            return DataFormatType.TEXT

    def _build_example_record(self, fields: List[DataField]) -> Dict[str, Any]:
        """Build an example record from fields"""

        record = {}
        for field in fields:
            if field.example_value:
                record[field.field_name] = field.example_value
            else:
                # Generate default example based on type
                if field.data_type == FieldDataType.INTEGER:
                    record[field.field_name] = 0
                elif field.data_type == FieldDataType.BOOLEAN:
                    record[field.field_name] = False
                elif field.data_type == FieldDataType.ARRAY:
                    record[field.field_name] = []
                elif field.data_type == FieldDataType.OBJECT:
                    record[field.field_name] = {}
                else:
                    record[field.field_name] = f"example_{field.field_name}"

        return record

    def _extract_schema_validation(self, text: str) -> List[str]:
        """Extract schema-level validation rules"""

        rules = []

        schema_validations = [
            'all fields are required',
            'must include all fields',
            'complete record required',
            'validate against schema'
        ]

        for validation in schema_validations:
            if validation in text.lower():
                rules.append(validation)

        return rules

    def _calculate_confidence(self, input_schemas: List[DataSchema],
                             output_schemas: List[DataSchema],
                             validations: List[str]) -> float:
        """Calculate extraction confidence score"""

        confidence = 0.0

        # Points for finding schemas
        if input_schemas:
            confidence += 0.3
        if output_schemas:
            confidence += 0.3

        # Points for field details
        total_fields = sum(len(s.fields) for s in input_schemas + output_schemas)
        if total_fields > 0:
            confidence += min(0.2, total_fields * 0.02)

        # Points for validation rules
        if validations:
            confidence += min(0.2, len(validations) * 0.02)

        return min(confidence, 1.0)

    def _print_extraction_summary(self, result: ExtractedDataFormat):
        """Print extraction summary"""

        print(f"\n📋 EXTRACTION SUMMARY:")
        print(f"  Input Schemas: {len(result.input_schemas)}")
        for schema in result.input_schemas:
            print(f"    • {schema.schema_name}: {len(schema.fields)} fields")

        print(f"  Output Schemas: {len(result.output_schemas)}")
        for schema in result.output_schemas:
            print(f"    • {schema.schema_name}: {len(schema.fields)} fields")

        print(f"  Validation Rules: {len(result.validation_requirements)}")
        print(f"  Confidence: {result.confidence_score:.2f}")


# Test function
def test_data_format_extractor():
    """Test the data format extractor with Amazon PII-like content"""

    # Sample text similar to Amazon PII guideline
    sample_text = """
    2.1.1 Span annotation format Requirements:
    1. The start and end indices of the annotated spans should correspond to their start and end indices in the source text.
    2. The source text should not be modified in any way by the tooling/UI (for example, to strip white space, etc.)
    3. Each span has four keys: pii_start, pii_end, pii_text, and pii_type
    4. The start and end indices (pii_start and pii_end) should be zero-indexed and upper-bound exclusive.

    Example annotation:
    {
        "pii_start": 25,
        "pii_end": 39,
        "pii_text": "john@email.com",
        "pii_type": "email"
    }

    The pii_type field must be one of: name, email, phone, ssn, address

    Validation requirements:
    - All fields are required
    - Indices must be non-negative integers
    - Text must exactly match the substring at [pii_start:pii_end]
    - Type must be from the predefined list
    """

    extractor = DataFormatExtractor()
    result = extractor.extract_data_formats(sample_text)

    print("\n🔍 DETAILED RESULTS:")

    # Show extracted schemas
    for schema in result.output_schemas:
        print(f"\n📊 Schema: {schema.schema_name}")
        print(f"  Format: {schema.format_type.value}")
        print(f"  Fields:")
        for field in schema.fields:
            print(f"    • {field.field_name}: {field.data_type.value}")
            print(f"      Required: {field.required}")
            print(f"      Example: {field.example_value}")
            if field.validation_rules:
                print(f"      Validation: {', '.join(field.validation_rules)}")

        print(f"\n  Example Record:")
        print(f"    {json.dumps(schema.example_record, indent=4)}")

    print(f"\n✅ Validation Requirements:")
    for req in result.validation_requirements[:5]:
        print(f"  • {req}")

    return result


if __name__ == "__main__":
    test_data_format_extractor()