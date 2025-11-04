# Backend-MoE PDF Parsing Module

Enterprise-grade PDF and document parsing capabilities integrated into the Backend-MoE system.

## 🔧 Parsing Tools Available

### Table Extraction Specialists
- **pdfplumber** - Precise table boundary detection with cell-level accuracy
- **camelot-py** - Professional table extraction with lattice/stream methods
- **tabula-py** - Java-based robust table extraction with JAR dependencies

### Text & Document Processing
- **PyPDF2** - Basic PDF text extraction and manipulation
- **pdfminer/pdfminer-six** - Advanced text extraction with layout analysis
- **pytesseract + PIL** - OCR capabilities for scanned documents
- **opencv-python** - Computer vision for image preprocessing

### Data Processing Support
- **pandas** - DataFrame operations for extracted data
- **python-docx** - Microsoft Word document processing
- **openpyxl** - Excel spreadsheet processing

## 📁 Module Structure

```
core/parsing/
├── enhanced_extraction/
│   ├── enhanced_table_processor.py    # Multi-method table extraction
│   └── table_content_refiner.py       # Post-processing & refinement
├── document_processing/
│   └── document_processor.py          # Full document processing pipeline
└── utils/                             # Parsing utilities
```

## 🚀 Key Features

### Multi-Method Table Extraction
- **Parallel Processing**: Runs multiple extraction tools simultaneously
- **Quality Scoring**: Each method provides confidence scores
- **Deduplication**: Intelligently merges results from different tools
- **Content Classification**: Automatically identifies table types:
  - Acceptance criteria tables
  - Batch specification tables
  - Quality threshold tables
  - Script specification tables

### Advanced Content Refinement
- **Text Truncation Repair**: Fixes incomplete text extraction
- **Fragmented Cell Reconstruction**: Merges split table cells
- **Missing Value Interpolation**: Recovers lost data
- **Percentage/Threshold Extraction**: Identifies numeric criteria

### Enterprise Features
- **Asynchronous Processing**: Non-blocking document processing
- **Concurrent Handling**: Process multiple documents simultaneously
- **OCR Fallback**: Handles scanned/image-based documents
- **Quality Validation**: Comprehensive quality scoring

## 📦 Installation & Setup

### Install Dependencies
```bash
# Install parsing requirements
pip install -r parsing_requirements.txt

# Or install individually
pip install pdfplumber camelot-py[cv] tabula-py pandas opencv-python pytesseract pillow
```

### System Requirements
- **Java**: Required for tabula-py table extraction
- **Tesseract**: Required for OCR capabilities
- **OpenCV**: Required for image processing

## 💻 Usage Examples

### Basic Table Extraction
```python
from backend_moe.core.parsing import EnhancedTableExtractor

extractor = EnhancedTableExtractor()
results = await extractor.extract_tables_from_pdf("document.pdf")

print(f"Found {results['extraction_metadata']['total_tables_found']} tables")
print(f"Methods used: {results['extraction_metadata']['methods_used']}")
```

### Full Document Processing
```python
from backend_moe.core.parsing import DocumentProcessorForAnnotationPlatforms

processor = DocumentProcessorForAnnotationPlatforms(ocr_enabled=True)
doc = await processor.process_document("guidelines.pdf", domain="annotation")

print(f"Quality score: {doc.quality_score}")
print(f"Processing time: {doc.processing_duration_ms}ms")
```

### Content Refinement
```python
from backend_moe.core.parsing import TableContentRefiner

refiner = TableContentRefiner()
refined_table = await refiner.refine_table_content(extracted_table)

print(f"Refinements applied: {refined_table['refinements_applied']}")
```

## 🎯 MoE Integration

### Quality Assessment (DID IT WORK)
Extract acceptance criteria and quality thresholds from documents:
```python
# Extract acceptance criteria for evaluation framework
criteria = await extractor.extract_acceptance_criteria_details(tables)

for criterion in criteria:
    print(f"{criterion['category']}: {criterion['threshold_value']}%")
```

### Workflow Planning (HOW)
Extract batch specifications and workflow phases:
```python
# Extract batch specifications for workflow orchestration
batches = await extractor.extract_batch_specifications_details(tables)

for batch in batches:
    print(f"{batch['batch_name']}: {batch['prompts']} prompts")
```

### Expert Routing (WHO)
Process documents to understand expert requirements:
```python
# Process documents to extract expert requirements
doc = await processor.process_document(pdf_path, domain="specialized")
structured_data = doc.structured_data
```

## 🔄 Multi-Method Approach

The parsing system uses a sophisticated multi-method strategy:

1. **pdfplumber**: High-precision boundary detection
2. **camelot lattice**: Bordered tables with accuracy scoring
3. **camelot stream**: Borderless tables with flexible detection
4. **tabula**: Complex layouts with Java-based processing

Results are merged, deduplicated, and classified for optimal accuracy.

## 📊 Performance Characteristics

- **Concurrent Processing**: Up to 10 documents simultaneously
- **Memory Efficient**: Streaming processing for large documents
- **Error Recovery**: Graceful fallback between methods
- **Quality Metrics**: Comprehensive confidence scoring

## 🛠️ Configuration

### Environment Variables
```bash
# Optional: Custom parsing environment path
PARSING_ENV_PATH=/path/to/parsing_env

# Optional: Tesseract path for OCR
TESSERACT_CMD=/usr/bin/tesseract
```

### Performance Tuning
```python
# Adjust concurrent processing
extractor = EnhancedTableExtractor(max_workers=8)

# Configure document processor
processor = DocumentProcessorForAnnotationPlatforms(
    max_concurrent_docs=15,
    ocr_enabled=True,
    ai_extraction_enabled=True
)
```

## 🧪 Testing

Run the comprehensive parsing example:
```bash
python -m backend_moe.examples.parsing_example
```

## 📈 Quality Metrics

The parsing system provides detailed quality metrics:
- **Extraction confidence**: Per-method confidence scores
- **Content completeness**: Coverage analysis
- **Processing performance**: Timing and throughput metrics
- **Error tracking**: Detailed error reporting and recovery

## 🔍 Troubleshooting

### Common Issues
1. **Java not found**: Install Java for tabula-py
2. **Tesseract missing**: Install tesseract-ocr for OCR
3. **OpenCV errors**: Install opencv-python and dependencies
4. **Memory issues**: Reduce max_workers or max_concurrent_docs

### Debug Mode
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

## 🤝 Integration with Backend-MoE

This parsing module seamlessly integrates with:
- **Expert System**: Document analysis for expert routing
- **Quality Framework**: Extraction of acceptance criteria
- **Workflow Engine**: Batch specification processing
- **Memory System**: Persistent storage of parsing results
- **Analytics Pipeline**: Document processing metrics