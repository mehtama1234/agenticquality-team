"""
Document Processor for Multi-Format Document Processing
=====================================================

Processes PDF, Word, Excel documents and extracts structured data
using AI-powered techniques for annotation platforms.
"""

import asyncio
import logging

try:
    import aiofiles
    AIOFILES_AVAILABLE = True
except ImportError:
    AIOFILES_AVAILABLE = False
    logging.warning("aiofiles not available - using synchronous file operations")
from typing import AsyncGenerator, Dict, List, Optional, Union, Any
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
import time

try:
    import magic
    MAGIC_AVAILABLE = True
except ImportError:
    MAGIC_AVAILABLE = False
    logging.warning("python-magic not available - MIME type detection disabled")

try:
    import PyPDF2
    PDF_AVAILABLE = True
except ImportError:
    PDF_AVAILABLE = False
    logging.warning("PyPDF2 not available - PDF processing disabled")

try:
    import docx
    DOCX_AVAILABLE = True
except ImportError:
    DOCX_AVAILABLE = False
    logging.warning("python-docx not available - Word processing disabled")

try:
    import pandas as pd
    EXCEL_AVAILABLE = True
except ImportError:
    EXCEL_AVAILABLE = False
    logging.warning("pandas not available - Excel processing disabled")

try:
    import pytesseract
    from PIL import Image
    OCR_AVAILABLE = True
except ImportError:
    OCR_AVAILABLE = False
    logging.warning("OCR libraries not available - OCR processing disabled")

from ...data.models.data_models import (
    ProcessedDocument, DocumentType, ExtractedContent,
    DocumentMetadata, ProcessingStage
)

logger = logging.getLogger(__name__)

class DocumentProcessorForAnnotationPlatforms:
    """
    Multi-format document processor that extracts structured data from various document types.
    Optimized for annotation guideline processing and quality document analysis.
    """

    def __init__(
        self,
        max_concurrent_docs: int = 10,
        ocr_enabled: bool = OCR_AVAILABLE,
        ai_extraction_enabled: bool = True,
        temp_dir: str = "/tmp/document_processing"
    ):
        self.max_concurrent_docs = max_concurrent_docs
        self.ocr_enabled = ocr_enabled and OCR_AVAILABLE
        self.ai_extraction_enabled = ai_extraction_enabled
        self.temp_dir = Path(temp_dir)
        self.temp_dir.mkdir(exist_ok=True)

        # Thread pool for CPU-intensive operations
        self.thread_pool = ThreadPoolExecutor(max_workers=max_concurrent_docs)

        # Semaphore to limit concurrent processing
        self.processing_semaphore = asyncio.Semaphore(max_concurrent_docs)

        # Processing statistics
        self.processing_stats = {
            "documents_processed": 0,
            "total_processing_time": 0.0,
            "average_processing_time": 0.0,
            "errors_count": 0,
            "success_rate": 1.0
        }

    async def process_document(
        self,
        file_path: Union[str, Path],
        project_id: Optional[str] = None,
        domain: Optional[str] = None
    ) -> ProcessedDocument:
        """
        Process a single document and extract structured data.

        Args:
            file_path: Path to the document file
            project_id: Optional project identifier
            domain: Optional domain classification

        Returns:
            ProcessedDocument with extracted and structured data
        """
        async with self.processing_semaphore:
            start_time = time.time()

            try:
                document = await self._initialize_document(file_path, project_id, domain)
                document.processing_stage = ProcessingStage.EXTRACTING
                document.metadata.processing_started = datetime.now()

                # Extract content based on document type
                if document.document_type == DocumentType.PDF and PDF_AVAILABLE:
                    document.extracted_content = await self._extract_pdf_content(file_path)
                elif document.document_type == DocumentType.WORD and DOCX_AVAILABLE:
                    document.extracted_content = await self._extract_word_content(file_path)
                elif document.document_type == DocumentType.EXCEL and EXCEL_AVAILABLE:
                    document.extracted_content = await self._extract_excel_content(file_path)
                else:
                    document.extracted_content = await self._extract_text_content(file_path)

                document.processing_stage = ProcessingStage.TRANSFORMING

                # Transform extracted content to structured data
                document.structured_data = await self._transform_to_structured_data(
                    document.extracted_content,
                    document.document_type,
                    domain
                )

                document.processing_stage = ProcessingStage.VALIDATING

                # Validate and calculate quality score
                document.quality_score = await self._calculate_quality_score(document)

                document.processing_stage = ProcessingStage.COMPLETED
                document.metadata.processing_completed = datetime.now()
                document.metadata.processing_duration = time.time() - start_time
                document.updated_at = datetime.now()

                # Update statistics
                self._update_processing_stats(document.metadata.processing_duration, success=True)

                logger.info(f"Successfully processed document {document.id} in {document.metadata.processing_duration:.2f}s")
                return document

            except Exception as e:
                # Handle processing errors
                document = ProcessedDocument()
                document.processing_stage = ProcessingStage.FAILED
                document.processing_errors.append(str(e))
                document.metadata.processing_completed = datetime.now()
                document.metadata.processing_duration = time.time() - start_time

                self._update_processing_stats(document.metadata.processing_duration, success=False)

                logger.error(f"Failed to process document: {str(e)}")
                raise

    async def _initialize_document(
        self,
        file_path: Union[str, Path],
        project_id: Optional[str] = None,
        domain: Optional[str] = None
    ) -> ProcessedDocument:
        """Initialize document with metadata"""
        file_path = Path(file_path)

        if not file_path.exists():
            raise FileNotFoundError(f"Document not found: {file_path}")

        # Get file metadata
        file_size = file_path.stat().st_size

        # Determine MIME type safely
        if MAGIC_AVAILABLE:
            try:
                mime_type = magic.from_file(str(file_path), mime=True)
            except Exception:
                # Fallback to extension-based detection
                mime_type = self._get_mime_from_extension(file_path.suffix)
        else:
            # Use extension-based detection when magic is not available
            mime_type = self._get_mime_from_extension(file_path.suffix)

        # Determine document type
        doc_type = self._determine_document_type(file_path, mime_type)

        # Create metadata
        metadata = DocumentMetadata(
            file_name=file_path.name,
            file_size=file_size,
            mime_type=mime_type,
            upload_timestamp=datetime.now(),
            project_id=project_id,
            domain=domain
        )

        # Create document
        document = ProcessedDocument(
            document_type=doc_type,
            metadata=metadata
        )

        # Load raw content
        try:
            if AIOFILES_AVAILABLE:
                async with aiofiles.open(file_path, 'rb') as f:
                    document.raw_content = await f.read()
            else:
                # Fallback to synchronous read in executor
                with open(file_path, 'rb') as f:
                    document.raw_content = f.read()
        except Exception as e:
            raise IOError(f"Failed to read document content: {str(e)}")

        return document

    def _get_mime_from_extension(self, extension: str) -> str:
        """Fallback MIME type detection from extension"""
        mime_map = {
            '.pdf': 'application/pdf',
            '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            '.doc': 'application/msword',
            '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            '.xls': 'application/vnd.ms-excel',
            '.txt': 'text/plain',
            '.html': 'text/html',
            '.xml': 'application/xml',
            '.json': 'application/json'
        }
        return mime_map.get(extension.lower(), 'application/octet-stream')

    def _determine_document_type(self, file_path: Path, mime_type: str) -> DocumentType:
        """Determine document type from file extension and MIME type"""
        extension = file_path.suffix.lower()

        if extension == '.pdf' or 'pdf' in mime_type:
            return DocumentType.PDF
        elif extension in ['.docx', '.doc'] or 'word' in mime_type:
            return DocumentType.WORD
        elif extension in ['.xlsx', '.xls'] or 'excel' in mime_type or 'spreadsheet' in mime_type:
            return DocumentType.EXCEL
        elif extension in ['.txt', '.md'] or 'text' in mime_type:
            return DocumentType.TEXT
        elif extension == '.html' or 'html' in mime_type:
            return DocumentType.HTML
        elif extension == '.xml' or 'xml' in mime_type:
            return DocumentType.XML
        elif extension == '.json' or 'json' in mime_type:
            return DocumentType.JSON
        else:
            return DocumentType.TEXT  # Default fallback

    async def _extract_pdf_content(self, file_path: Path) -> ExtractedContent:
        """Extract content from PDF files"""
        if not PDF_AVAILABLE:
            raise RuntimeError("PDF processing not available - PyPDF2 not installed")

        def extract_text_and_structure():
            text_content = []
            structured_content = {'pages': [], 'headings': [], 'paragraphs': []}
            images = []
            tables = []

            try:
                with open(file_path, 'rb') as file:
                    pdf_reader = PyPDF2.PdfReader(file)

                    for page_num, page in enumerate(pdf_reader.pages):
                        try:
                            page_text = page.extract_text()
                            text_content.append(page_text)

                            structured_content['pages'].append({
                                'page_number': page_num + 1,
                                'text': page_text,
                                'char_count': len(page_text)
                            })

                            # Basic paragraph detection
                            paragraphs = [p.strip() for p in page_text.split('\n\n') if p.strip()]
                            for para in paragraphs:
                                structured_content['paragraphs'].append({
                                    'page': page_num + 1,
                                    'text': para,
                                    'char_count': len(para)
                                })

                        except Exception as e:
                            logger.warning(f"Error extracting page {page_num + 1}: {str(e)}")
                            continue

                    return {
                        'raw_text': '\n'.join(text_content),
                        'structured_text': structured_content,
                        'images': images,
                        'tables': tables,
                        'metadata': {
                            'total_pages': len(pdf_reader.pages),
                            'extraction_method': 'native_pdf'
                        }
                    }

            except Exception as e:
                logger.error(f"Error processing PDF {file_path}: {str(e)}")
                return {
                    'raw_text': '',
                    'structured_text': {'pages': [], 'headings': [], 'paragraphs': []},
                    'images': [],
                    'tables': [],
                    'metadata': {'extraction_method': 'failed', 'error': str(e)}
                }

        # Run extraction in thread pool
        loop = asyncio.get_event_loop()
        extraction_data = await loop.run_in_executor(self.thread_pool, extract_text_and_structure)

        return ExtractedContent(
            raw_text=extraction_data['raw_text'],
            structured_text=extraction_data['structured_text'],
            images=extraction_data['images'],
            tables=extraction_data['tables'],
            metadata=extraction_data['metadata'],
            extraction_confidence=self._calculate_extraction_confidence(extraction_data),
            extraction_method=extraction_data['metadata']['extraction_method'],
            processing_notes=[]
        )

    async def _extract_word_content(self, file_path: Path) -> ExtractedContent:
        """Extract content from Word documents"""
        if not DOCX_AVAILABLE:
            raise RuntimeError("Word processing not available - python-docx not installed")

        def extract_word_structure():
            try:
                doc = docx.Document(file_path)

                text_content = []
                structured_content = {
                    'paragraphs': [],
                    'headings': [],
                    'tables': []
                }

                # Extract paragraphs and headings
                for para in doc.paragraphs:
                    paragraph_data = {
                        'text': para.text,
                        'style': para.style.name if para.style else 'Normal',
                        'level': 0
                    }

                    if para.style and 'Heading' in para.style.name:
                        structured_content['headings'].append(paragraph_data)
                        # Extract heading level
                        try:
                            paragraph_data['level'] = int(para.style.name.split()[-1])
                        except:
                            paragraph_data['level'] = 1

                    structured_content['paragraphs'].append(paragraph_data)
                    text_content.append(para.text)

                # Extract tables
                for table_idx, table in enumerate(doc.tables):
                    table_data = {
                        'table_id': table_idx,
                        'rows': [],
                        'columns': len(table.columns) if table.rows else 0
                    }

                    for row_idx, row in enumerate(table.rows):
                        row_data = {
                            'row_id': row_idx,
                            'cells': [cell.text for cell in row.cells]
                        }
                        table_data['rows'].append(row_data)

                    structured_content['tables'].append(table_data)

                return {
                    'raw_text': '\n'.join(text_content),
                    'structured_text': structured_content,
                    'images': [],  # Word image extraction would be more complex
                    'tables': structured_content['tables'],
                    'metadata': {
                        'paragraph_count': len(doc.paragraphs),
                        'table_count': len(doc.tables),
                        'extraction_method': 'native_docx'
                    }
                }

            except Exception as e:
                logger.error(f"Error processing Word document {file_path}: {str(e)}")
                return {
                    'raw_text': '',
                    'structured_text': {'paragraphs': [], 'headings': [], 'tables': []},
                    'images': [],
                    'tables': [],
                    'metadata': {'extraction_method': 'failed', 'error': str(e)}
                }

        loop = asyncio.get_event_loop()
        extraction_data = await loop.run_in_executor(self.thread_pool, extract_word_structure)

        return ExtractedContent(
            raw_text=extraction_data['raw_text'],
            structured_text=extraction_data['structured_text'],
            images=extraction_data['images'],
            tables=extraction_data['tables'],
            metadata=extraction_data['metadata'],
            extraction_confidence=self._calculate_extraction_confidence(extraction_data),
            extraction_method=extraction_data['metadata']['extraction_method'],
            processing_notes=[]
        )

    async def _extract_excel_content(self, file_path: Path) -> ExtractedContent:
        """Extract content from Excel files"""
        if not EXCEL_AVAILABLE:
            raise RuntimeError("Excel processing not available - pandas not installed")

        def extract_excel_structure():
            try:
                # Read all sheets
                excel_data = pd.read_excel(file_path, sheet_name=None, engine='openpyxl')

                text_content = []
                structured_content = {
                    'sheets': [],
                    'tables': []
                }

                for sheet_name, df in excel_data.items():
                    # Convert DataFrame to structured data
                    sheet_data = {
                        'name': sheet_name,
                        'rows': df.shape[0],
                        'columns': df.shape[1],
                        'column_names': df.columns.tolist(),
                        'data': df.head(100).to_dict('records')  # Limit to first 100 rows
                    }

                    structured_content['sheets'].append(sheet_data)

                    # Create table representation
                    table_data = {
                        'sheet': sheet_name,
                        'headers': df.columns.tolist(),
                        'rows': [df.iloc[i].tolist() for i in range(min(50, len(df)))]  # First 50 rows
                    }
                    structured_content['tables'].append(table_data)

                    # Add text representation
                    text_content.append(f"Sheet: {sheet_name}")
                    text_content.append(df.head(20).to_string())

                return {
                    'raw_text': '\n\n'.join(text_content),
                    'structured_text': structured_content,
                    'images': [],
                    'tables': structured_content['tables'],
                    'metadata': {
                        'sheet_count': len(excel_data),
                        'total_rows': sum(df.shape[0] for df in excel_data.values()),
                        'extraction_method': 'pandas_excel'
                    }
                }

            except Exception as e:
                logger.error(f"Error processing Excel file {file_path}: {str(e)}")
                return {
                    'raw_text': '',
                    'structured_text': {'sheets': [], 'tables': []},
                    'images': [],
                    'tables': [],
                    'metadata': {'extraction_method': 'failed', 'error': str(e)}
                }

        loop = asyncio.get_event_loop()
        extraction_data = await loop.run_in_executor(self.thread_pool, extract_excel_structure)

        return ExtractedContent(
            raw_text=extraction_data['raw_text'],
            structured_text=extraction_data['structured_text'],
            images=extraction_data['images'],
            tables=extraction_data['tables'],
            metadata=extraction_data['metadata'],
            extraction_confidence=self._calculate_extraction_confidence(extraction_data),
            extraction_method=extraction_data['metadata']['extraction_method'],
            processing_notes=[]
        )

    async def _extract_text_content(self, file_path: Path) -> ExtractedContent:
        """Extract content from text-based files"""
        def extract_text():
            try:
                with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                    content = f.read()

                return {
                    'raw_text': content,
                    'structured_text': {
                        'paragraphs': [p.strip() for p in content.split('\n\n') if p.strip()],
                        'lines': content.split('\n')
                    },
                    'images': [],
                    'tables': [],
                    'metadata': {
                        'line_count': len(content.split('\n')),
                        'char_count': len(content),
                        'extraction_method': 'text_file'
                    }
                }

            except Exception as e:
                logger.error(f"Error processing text file {file_path}: {str(e)}")
                return {
                    'raw_text': '',
                    'structured_text': {'paragraphs': [], 'lines': []},
                    'images': [],
                    'tables': [],
                    'metadata': {'extraction_method': 'failed', 'error': str(e)}
                }

        loop = asyncio.get_event_loop()
        extraction_data = await loop.run_in_executor(self.thread_pool, extract_text)

        return ExtractedContent(
            raw_text=extraction_data['raw_text'],
            structured_text=extraction_data['structured_text'],
            images=extraction_data['images'],
            tables=extraction_data['tables'],
            metadata=extraction_data['metadata'],
            extraction_confidence=self._calculate_extraction_confidence(extraction_data),
            extraction_method=extraction_data['metadata']['extraction_method'],
            processing_notes=[]
        )

    async def _transform_to_structured_data(
        self,
        extracted_content: ExtractedContent,
        doc_type: DocumentType,
        domain: Optional[str] = None
    ) -> Dict[str, Any]:
        """Transform extracted content into structured, typed data"""

        if not self.ai_extraction_enabled:
            return {
                "basic_structure": {
                    "text_length": len(extracted_content.raw_text),
                    "extraction_method": extracted_content.extraction_method,
                    "confidence": extracted_content.extraction_confidence
                }
            }

        # AI-powered structure extraction would go here
        # For now, return basic structured data
        structured_data = {
            "document_analysis": {
                "text_length": len(extracted_content.raw_text),
                "word_count": len(extracted_content.raw_text.split()),
                "paragraph_count": len(extracted_content.raw_text.split('\n\n')),
                "has_tables": len(extracted_content.tables) > 0,
                "table_count": len(extracted_content.tables),
                "has_images": len(extracted_content.images) > 0,
                "image_count": len(extracted_content.images)
            },
            "content_classification": {
                "document_type": doc_type.value,
                "domain": domain or "unknown",
                "language": "en",  # Language detection would be implemented
                "complexity": self._assess_document_complexity(extracted_content)
            },
            "extracted_entities": {
                "requirements": [],  # Would extract annotation requirements
                "guidelines": [],    # Would extract quality guidelines
                "examples": [],      # Would extract annotation examples
                "rules": []          # Would extract business rules
            }
        }

        return structured_data

    def _assess_document_complexity(self, content: ExtractedContent) -> str:
        """Assess document complexity based on content analysis"""
        text_length = len(content.raw_text)
        table_count = len(content.tables)

        if text_length > 50000 or table_count > 10:
            return "high"
        elif text_length > 10000 or table_count > 3:
            return "medium"
        else:
            return "low"

    def _calculate_extraction_confidence(self, extraction_data: Dict[str, Any]) -> float:
        """Calculate confidence score for extraction quality"""
        text_length = len(extraction_data.get('raw_text', ''))

        # Basic confidence calculation
        if text_length == 0:
            return 0.0
        elif text_length < 100:
            return 0.3
        elif text_length < 1000:
            return 0.7
        else:
            return 0.9

    async def _calculate_quality_score(self, document: ProcessedDocument) -> float:
        """Calculate overall quality score for the processed document"""
        if not document.extracted_content:
            return 0.0

        # Combine multiple quality factors
        extraction_quality = document.extracted_content.extraction_confidence

        # Content completeness (simplified)
        content_completeness = min(len(document.extracted_content.raw_text) / 1000, 1.0)

        # Structure richness
        structure_richness = 0.5
        if document.extracted_content.tables:
            structure_richness += 0.2
        if document.extracted_content.images:
            structure_richness += 0.1
        if len(document.structured_data) > 0:
            structure_richness += 0.2

        structure_richness = min(structure_richness, 1.0)

        # Weighted average
        quality_score = (
            extraction_quality * 0.4 +
            content_completeness * 0.3 +
            structure_richness * 0.3
        )

        return quality_score

    def _update_processing_stats(self, processing_time: float, success: bool):
        """Update processing statistics"""
        self.processing_stats["documents_processed"] += 1

        if success:
            self.processing_stats["total_processing_time"] += processing_time
            self.processing_stats["average_processing_time"] = (
                self.processing_stats["total_processing_time"] /
                self.processing_stats["documents_processed"]
            )
        else:
            self.processing_stats["errors_count"] += 1

        self.processing_stats["success_rate"] = (
            (self.processing_stats["documents_processed"] - self.processing_stats["errors_count"]) /
            max(self.processing_stats["documents_processed"], 1)
        )

    async def get_processing_stats(self) -> Dict[str, Any]:
        """Get current processing statistics"""
        return self.processing_stats.copy()

    async def process_batch(
        self,
        file_paths: List[Path],
        project_id: Optional[str] = None,
        domain: Optional[str] = None
    ) -> List[Union[ProcessedDocument, Exception]]:
        """Process multiple documents concurrently"""
        tasks = [
            self.process_document(path, project_id=project_id, domain=domain)
            for path in file_paths
        ]
        return await asyncio.gather(*tasks, return_exceptions=True)

    def cleanup(self):
        """Clean up resources"""
        self.thread_pool.shutdown(wait=True)