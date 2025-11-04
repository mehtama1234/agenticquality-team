"""
Backend-MoE Parsing Module
==========================

Comprehensive PDF and document parsing capabilities using multiple specialized tools:

- Enhanced table extraction with pdfplumber, camelot, and tabula
- Advanced text extraction with OCR support
- Multi-format document processing (PDF, Word, Excel)
- Content refinement and quality scoring

Components:
- enhanced_extraction/: Multi-method table parsing
- document_processing/: Full document processing pipeline
- utils/: Parsing utilities and helpers
"""

from .enhanced_extraction.enhanced_table_processor import EnhancedTableExtractor
from .enhanced_extraction.table_content_refiner import TableContentRefiner
from .document_processing.document_processor import DocumentProcessorForAnnotationPlatforms

__all__ = [
    'EnhancedTableExtractor',
    'TableContentRefiner',
    'DocumentProcessorForAnnotationPlatforms'
]

# Parsing capabilities summary
PARSING_CAPABILITIES = {
    "table_extraction": {
        "tools": ["pdfplumber", "camelot", "tabula"],
        "methods": ["lattice", "stream", "complex_layout"],
        "features": ["multi_method", "deduplication", "classification"]
    },
    "text_extraction": {
        "tools": ["PyPDF2", "pdfminer", "pytesseract"],
        "formats": ["PDF", "Word", "Excel", "images"],
        "features": ["OCR", "layout_analysis", "structured_output"]
    },
    "image_processing": {
        "tools": ["opencv", "PIL", "tesseract"],
        "capabilities": ["preprocessing", "OCR", "enhancement"]
    }
}