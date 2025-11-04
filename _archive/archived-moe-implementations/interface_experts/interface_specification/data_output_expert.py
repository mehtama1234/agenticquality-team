"""
Data Output Expert for Guideline Analysis
=========================================

This expert analyzes guidelines to extract data output requirements,
including output formats, delivery methods, integration specifications,
storage solutions, and post-processing steps for annotation projects.

It identifies how the annotated data should be formatted, packaged,
delivered, and integrated into downstream systems.
"""

import re
from typing import Dict, Any, List, Optional, Tuple
from dataclasses import dataclass, field
import json


class DataOutputRequirementsForAnnotationProjects:
    """Structured data output requirements extracted from guidelines"""

    def __init__(self):
        self.output_formats: List[Dict[str, Any]] = []
        self.export_specifications: List[Dict[str, Any]] = []
        self.delivery_methods: List[Dict[str, Any]] = []
        self.storage_requirements: Dict[str, Any] = {}
        self.integration_requirements: List[Dict[str, Any]] = []
        self.post_processing: List[Dict[str, Any]] = []
        self.quality_assurance: Dict[str, Any] = {}
        self.versioning_strategy: Dict[str, Any] = {}
        self.metadata_requirements: List[Dict[str, Any]] = []
        self.reporting_requirements: Dict[str, Any] = {}

    def to_dict(self) -> Dict[str, Any]:
        return {
            "output_formats": self.output_formats,
            "export_specifications": self.export_specifications,
            "delivery_methods": self.delivery_methods,
            "storage_requirements": self.storage_requirements,
            "integration_requirements": self.integration_requirements,
            "post_processing": self.post_processing,
            "quality_assurance": self.quality_assurance,
            "versioning_strategy": self.versioning_strategy,
            "metadata_requirements": self.metadata_requirements,
            "reporting_requirements": self.reporting_requirements
        }


class DataOutputExpertForGuidelineAnalysis:
    """
    Expert that extracts comprehensive data output requirements from project guidelines.

    This expert identifies:
    - Output formats (JSON, XML, CSV, custom formats)
    - Export specifications (structure, schema, validation)
    - Delivery methods (API, FTP, cloud storage, batch)
    - Storage requirements (databases, file systems, cloud)
    - Integration specifications (downstream systems, protocols)
    - Post-processing requirements (aggregation, transformation)
    - Quality assurance for outputs
    - Versioning and change management
    - Metadata and documentation
    - Reporting requirements
    """

    def __init__(self):
        self.name = "DataOutputExpertForGuidelineAnalysis"
        self.expertise_areas = [
            "output_format_specification",
            "data_export_requirements",
            "delivery_mechanism_analysis",
            "integration_requirements",
            "post_processing_workflow",
            "quality_assurance_outputs",
            "metadata_documentation",
            "reporting_analytics"
        ]

        # Pattern definitions for output requirement extraction
        self._output_patterns = {
            'formats': [
                r'output.*?format[s]?(?:\s+(?:is|are|should|must))?\s*[:\-]?\s*([^\.]+)',
                r'export.*?as\s+([^\.]+)',
                r'deliver.*?(?:in|as)\s+(\w+)\s+format',
                r'(?:JSON|XML|CSV|COCO|YOLO|Pascal VOC|custom)\s+format',
                r'annotation.*?format[s]?\s*[:\-]?\s*([^\.]+)',
                r'data\s+(?:should|must|will)\s+be\s+(?:in|formatted as)\s+([^\.]+)'
            ],
            'delivery': [
                r'deliver(?:y|ed|ing)?\s+(?:via|through|using|by)\s+([^\.]+)',
                r'(?:API|FTP|SFTP|S3|cloud storage|webhook)\s+delivery',
                r'real[\-\s]?time\s+(?:delivery|streaming|export)',
                r'batch\s+(?:delivery|export|transfer)',
                r'push\s+to\s+([^\.]+)',
                r'upload\s+to\s+([^\.]+)'
            ],
            'storage': [
                r'stor(?:e|ed|age)\s+(?:in|on|at)\s+([^\.]+)',
                r'(?:database|filesystem|cloud|S3|Azure|GCS)\s+storage',
                r'data\s+(?:retention|archival)\s+([^\.]+)',
                r'backup\s+(?:to|in)\s+([^\.]+)',
                r'replicate\s+to\s+([^\.]+)'
            ],
            'integration': [
                r'integrat(?:e|ion)\s+(?:with|to|into)\s+([^\.]+)',
                r'(?:connect|sync|interface)\s+(?:with|to)\s+([^\.]+)',
                r'downstream\s+(?:system[s]?|application[s]?)\s*[:\-]?\s*([^\.]+)',
                r'(?:ERP|CRM|data warehouse|ML pipeline)\s+integration',
                r'(?:REST|SOAP|GraphQL|gRPC)\s+(?:API|endpoint[s]?)'
            ],
            'quality': [
                r'quality\s+(?:check[s]?|assurance|control)\s+(?:for|on)\s+output[s]?',
                r'validat(?:e|ion)\s+(?:output[s]?|export[s]?)',
                r'(?:accuracy|completeness|consistency)\s+(?:check[s]?|validation)',
                r'output\s+(?:verification|validation)\s+([^\.]+)',
                r'(?:error|issue)\s+reporting\s+([^\.]+)'
            ],
            'versioning': [
                r'version(?:ing)?\s+(?:strategy|control|management)',
                r'(?:track|maintain)\s+(?:version[s]?|revision[s]?)',
                r'change\s+(?:management|tracking|history)',
                r'(?:semantic|incremental)\s+versioning',
                r'version\s+(?:\d+\.\d+|\d+)'
            ],
            'metadata': [
                r'metadata\s+(?:requirement[s]?|specification[s]?)',
                r'(?:include|provide|attach)\s+metadata',
                r'(?:provenance|lineage|audit)\s+(?:data|information)',
                r'(?:timestamp[s]?|annotation date[s]?|annotator ID[s]?)',
                r'(?:project|task|batch)\s+(?:ID[s]?|identifier[s]?)'
            ],
            'reporting': [
                r'report(?:ing)?\s+(?:requirement[s]?|specification[s]?)',
                r'(?:generate|produce|create)\s+report[s]?',
                r'(?:daily|weekly|monthly)\s+report[s]?',
                r'(?:progress|status|quality)\s+report[s]?',
                r'(?:analytics|metrics|statistics)\s+(?:dashboard|report)'
            ]
        }

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process guidelines to extract data output requirements.

        Args:
            input_data: Dictionary containing guideline_content and optional project_context

        Returns:
            Dictionary with extracted output requirements and confidence score
        """
        try:
            guideline_content = input_data.get("guideline_content", "")
            project_context = input_data.get("project_context", {})

            if not guideline_content:
                raise ValueError("guideline_content is required")

            # Extract data output requirements
            requirements = await self._extract_output_requirements(
                guideline_content, project_context
            )

            # Calculate confidence score
            confidence_score = self._calculate_confidence_score(requirements, guideline_content)

            # Generate extraction metadata
            extraction_metadata = self._generate_extraction_metadata(
                guideline_content, requirements
            )

            return {
                "data_output_requirements": requirements.to_dict(),
                "confidence_score": confidence_score,
                "extraction_metadata": extraction_metadata,
                "expert_name": self.name,
                "expertise_areas": self.expertise_areas
            }

        except Exception as e:
            return {
                "error": str(e),
                "data_output_requirements": DataOutputRequirementsForAnnotationProjects().to_dict(),
                "confidence_score": 0.0,
                "expert_name": self.name
            }

    async def _extract_output_requirements(
        self,
        guideline_content: str,
        project_context: Dict[str, Any]
    ) -> DataOutputRequirementsForAnnotationProjects:
        """Extract comprehensive output requirements from guidelines"""

        requirements = DataOutputRequirementsForAnnotationProjects()
        guideline_lower = guideline_content.lower()

        # Extract output formats
        requirements.output_formats = self._extract_output_formats(guideline_content)

        # Extract export specifications
        requirements.export_specifications = self._extract_export_specifications(guideline_content)

        # Extract delivery methods
        requirements.delivery_methods = self._extract_delivery_methods(guideline_content)

        # Extract storage requirements
        requirements.storage_requirements = self._extract_storage_requirements(guideline_content)

        # Extract integration requirements
        requirements.integration_requirements = self._extract_integration_requirements(guideline_content)

        # Extract post-processing steps
        requirements.post_processing = self._extract_post_processing(guideline_content)

        # Extract quality assurance requirements
        requirements.quality_assurance = self._extract_quality_assurance(guideline_content)

        # Extract versioning strategy
        requirements.versioning_strategy = self._extract_versioning_strategy(guideline_content)

        # Extract metadata requirements
        requirements.metadata_requirements = self._extract_metadata_requirements(guideline_content)

        # Extract reporting requirements
        requirements.reporting_requirements = self._extract_reporting_requirements(guideline_content)

        return requirements

    def _extract_output_formats(self, content: str) -> List[Dict[str, Any]]:
        """Extract output format specifications"""
        formats = []
        content_lower = content.lower()

        # Common annotation formats
        format_keywords = {
            'json': {'type': 'JSON', 'structured': True, 'human_readable': True},
            'xml': {'type': 'XML', 'structured': True, 'human_readable': True},
            'csv': {'type': 'CSV', 'structured': True, 'tabular': True},
            'coco': {'type': 'COCO', 'domain': 'computer_vision', 'standard': True},
            'yolo': {'type': 'YOLO', 'domain': 'object_detection', 'bbox_format': 'normalized'},
            'pascal voc': {'type': 'Pascal VOC', 'domain': 'computer_vision', 'xml_based': True},
            'jsonl': {'type': 'JSONL', 'streaming': True, 'line_delimited': True},
            'parquet': {'type': 'Parquet', 'columnar': True, 'compressed': True},
            'tfrecord': {'type': 'TFRecord', 'framework': 'tensorflow', 'binary': True},
            'hdf5': {'type': 'HDF5', 'hierarchical': True, 'binary': True},
            'nifti': {'type': 'NIfTI', 'domain': 'medical_imaging', 'volumetric': True},
            'dicom': {'type': 'DICOM', 'domain': 'medical_imaging', 'metadata_rich': True}
        }

        for format_key, format_info in format_keywords.items():
            if format_key in content_lower:
                format_spec = {
                    'format': format_info,
                    'context': self._extract_context(content, format_key, 50)
                }

                # Check for schema information
                if 'schema' in content_lower:
                    format_spec['has_schema'] = True

                # Check for validation requirements
                if 'validat' in content_lower:
                    format_spec['requires_validation'] = True

                formats.append(format_spec)

        # Extract custom format specifications
        for pattern in self._output_patterns['formats']:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                format_desc = match.group(1) if match.lastindex else match.group(0)
                if format_desc and not any(f['format'].get('type', '').lower() in format_desc.lower()
                                          for f in formats):
                    formats.append({
                        'format': {'type': 'custom', 'description': format_desc.strip()},
                        'context': self._extract_context(content, match.group(0), 50)
                    })

        return formats[:10]  # Limit to top 10 formats

    def _extract_export_specifications(self, content: str) -> List[Dict[str, Any]]:
        """Extract detailed export specifications"""
        specs = []
        content_lower = content.lower()

        # Schema-related patterns
        schema_patterns = [
            r'schema\s*[:\-]?\s*([^\.]+)',
            r'(?:data|export)\s+structure\s*[:\-]?\s*([^\.]+)',
            r'(?:field[s]?|attribute[s]?)\s+(?:include[d]?|required)\s*[:\-]?\s*([^\.]+)'
        ]

        for pattern in schema_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                spec = {
                    'type': 'schema_specification',
                    'description': match.group(1).strip() if match.lastindex else match.group(0),
                    'context': self._extract_context(content, match.group(0), 30)
                }
                specs.append(spec)

        # Encoding specifications
        if 'utf-8' in content_lower or 'utf8' in content_lower:
            specs.append({'type': 'encoding', 'value': 'UTF-8'})
        if 'base64' in content_lower:
            specs.append({'type': 'encoding', 'value': 'Base64'})

        # Compression specifications
        compression_types = ['gzip', 'zip', 'tar', 'bzip2', 'lz4', 'snappy']
        for comp in compression_types:
            if comp in content_lower:
                specs.append({'type': 'compression', 'method': comp})

        return specs[:15]

    def _extract_delivery_methods(self, content: str) -> List[Dict[str, Any]]:
        """Extract data delivery methods"""
        methods = []
        content_lower = content.lower()

        # Common delivery methods
        delivery_keywords = {
            'api': {'method': 'API', 'type': 'programmatic'},
            'rest': {'method': 'REST API', 'type': 'web_service'},
            'ftp': {'method': 'FTP', 'type': 'file_transfer'},
            'sftp': {'method': 'SFTP', 'type': 'secure_file_transfer'},
            's3': {'method': 'AWS S3', 'type': 'cloud_storage'},
            'azure blob': {'method': 'Azure Blob Storage', 'type': 'cloud_storage'},
            'google cloud storage': {'method': 'GCS', 'type': 'cloud_storage'},
            'webhook': {'method': 'Webhook', 'type': 'event_driven'},
            'kafka': {'method': 'Kafka', 'type': 'streaming'},
            'email': {'method': 'Email', 'type': 'notification'},
            'database': {'method': 'Database', 'type': 'direct_write'}
        }

        for keyword, method_info in delivery_keywords.items():
            if keyword in content_lower:
                method = {
                    'delivery_method': method_info,
                    'context': self._extract_context(content, keyword, 50)
                }

                # Check for real-time vs batch
                if 'real-time' in content_lower or 'realtime' in content_lower:
                    method['mode'] = 'real-time'
                elif 'batch' in content_lower:
                    method['mode'] = 'batch'

                methods.append(method)

        # Extract delivery patterns
        for pattern in self._output_patterns['delivery']:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                delivery_desc = match.group(1) if match.lastindex else match.group(0)
                if delivery_desc and not any(m.get('delivery_method', {}).get('method', '').lower()
                                            in delivery_desc.lower() for m in methods):
                    methods.append({
                        'delivery_method': {'method': 'custom', 'description': delivery_desc.strip()},
                        'context': self._extract_context(content, match.group(0), 50)
                    })

        return methods[:10]

    def _extract_storage_requirements(self, content: str) -> Dict[str, Any]:
        """Extract storage and persistence requirements"""
        storage = {}
        content_lower = content.lower()

        # Storage types
        if 'database' in content_lower:
            storage['database'] = True
            if 'sql' in content_lower:
                storage['database_type'] = 'SQL'
            elif 'nosql' in content_lower or 'mongodb' in content_lower:
                storage['database_type'] = 'NoSQL'

        if 'cloud storage' in content_lower or 's3' in content_lower:
            storage['cloud_storage'] = True

        if 'file system' in content_lower or 'filesystem' in content_lower:
            storage['file_system'] = True

        # Retention policies
        retention_match = re.search(r'(?:retain|keep|store)\s+(?:for|up to)\s+(\d+)\s*(day|week|month|year)',
                                   content, re.IGNORECASE)
        if retention_match:
            storage['retention_period'] = {
                'value': int(retention_match.group(1)),
                'unit': retention_match.group(2)
            }

        # Backup requirements
        if 'backup' in content_lower:
            storage['backup_required'] = True
            if 'daily' in content_lower:
                storage['backup_frequency'] = 'daily'
            elif 'weekly' in content_lower:
                storage['backup_frequency'] = 'weekly'

        # Redundancy
        if 'redundan' in content_lower or 'replicat' in content_lower:
            storage['redundancy_required'] = True

        return storage

    def _extract_integration_requirements(self, content: str) -> List[Dict[str, Any]]:
        """Extract system integration requirements"""
        integrations = []
        content_lower = content.lower()

        # Common integration patterns
        integration_types = {
            'erp': 'Enterprise Resource Planning',
            'crm': 'Customer Relationship Management',
            'data warehouse': 'Data Warehouse',
            'data lake': 'Data Lake',
            'ml pipeline': 'Machine Learning Pipeline',
            'bi tool': 'Business Intelligence Tool',
            'analytics platform': 'Analytics Platform'
        }

        for int_key, int_name in integration_types.items():
            if int_key in content_lower:
                integrations.append({
                    'system_type': int_name,
                    'keyword': int_key,
                    'context': self._extract_context(content, int_key, 50)
                })

        # Protocol specifications
        protocols = ['rest', 'soap', 'graphql', 'grpc', 'mqtt', 'amqp']
        for protocol in protocols:
            if protocol in content_lower:
                integrations.append({
                    'protocol': protocol.upper(),
                    'type': 'communication_protocol'
                })

        # Extract integration patterns
        for pattern in self._output_patterns['integration']:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                integration_desc = match.group(1) if match.lastindex else match.group(0)
                integrations.append({
                    'description': integration_desc.strip(),
                    'type': 'custom_integration'
                })

        return integrations[:10]

    def _extract_post_processing(self, content: str) -> List[Dict[str, Any]]:
        """Extract post-processing requirements"""
        processing = []
        content_lower = content.lower()

        # Post-processing keywords
        process_keywords = [
            'aggregat', 'consolidat', 'merg', 'combin', 'transform',
            'enrich', 'augment', 'filter', 'deduplicate', 'normalize'
        ]

        for keyword in process_keywords:
            if keyword in content_lower:
                # Find context around the keyword
                pattern = rf'{keyword}\w*\s+[^\.]+\.?'
                matches = re.finditer(pattern, content, re.IGNORECASE)
                for match in matches:
                    processing.append({
                        'type': keyword,
                        'description': match.group(0).strip(),
                        'context': self._extract_context(content, match.group(0), 30)
                    })

        return processing[:10]

    def _extract_quality_assurance(self, content: str) -> Dict[str, Any]:
        """Extract quality assurance requirements for outputs"""
        qa = {}
        content_lower = content.lower()

        # Quality checks
        if 'quality check' in content_lower or 'quality assurance' in content_lower:
            qa['quality_checks_required'] = True

        # Validation requirements
        if 'validat' in content_lower:
            qa['validation_required'] = True

            # Schema validation
            if 'schema validat' in content_lower:
                qa['schema_validation'] = True

            # Content validation
            if 'content validat' in content_lower:
                qa['content_validation'] = True

        # Accuracy thresholds
        accuracy_match = re.search(r'accuracy\s*(?:threshold|requirement|level)?\s*[:\-]?\s*(\d+)\s*%',
                                   content, re.IGNORECASE)
        if accuracy_match:
            qa['accuracy_threshold'] = float(accuracy_match.group(1)) / 100

        # Completeness requirements
        if 'completeness' in content_lower:
            qa['completeness_check'] = True

        # Error handling
        if 'error report' in content_lower or 'issue report' in content_lower:
            qa['error_reporting'] = True

        return qa

    def _extract_versioning_strategy(self, content: str) -> Dict[str, Any]:
        """Extract versioning and change management requirements"""
        versioning = {}
        content_lower = content.lower()

        # Version control
        if 'version' in content_lower:
            versioning['versioning_required'] = True

            # Semantic versioning
            if 'semantic version' in content_lower:
                versioning['type'] = 'semantic'

            # Version pattern
            version_match = re.search(r'version\s*(\d+)\.(\d+)(?:\.(\d+))?', content, re.IGNORECASE)
            if version_match:
                versioning['current_version'] = version_match.group(0)

        # Change tracking
        if 'change track' in content_lower or 'change history' in content_lower:
            versioning['change_tracking'] = True

        # Audit trail
        if 'audit trail' in content_lower or 'audit log' in content_lower:
            versioning['audit_trail'] = True

        return versioning

    def _extract_metadata_requirements(self, content: str) -> List[Dict[str, Any]]:
        """Extract metadata requirements"""
        metadata = []
        content_lower = content.lower()

        # Common metadata fields
        metadata_fields = [
            'timestamp', 'annotation_date', 'annotator_id', 'project_id',
            'batch_id', 'task_id', 'version', 'source', 'confidence_score',
            'quality_score', 'processing_time', 'tool_version'
        ]

        for field in metadata_fields:
            if field.replace('_', ' ') in content_lower or field in content_lower:
                metadata.append({
                    'field': field,
                    'required': True,
                    'context': self._extract_context(content, field, 30)
                })

        # Provenance information
        if 'provenance' in content_lower or 'lineage' in content_lower:
            metadata.append({
                'field': 'data_provenance',
                'type': 'tracking',
                'required': True
            })

        return metadata[:15]

    def _extract_reporting_requirements(self, content: str) -> Dict[str, Any]:
        """Extract reporting and analytics requirements"""
        reporting = {}
        content_lower = content.lower()

        # Report types
        report_types = []
        if 'progress report' in content_lower:
            report_types.append('progress')
        if 'quality report' in content_lower:
            report_types.append('quality')
        if 'status report' in content_lower:
            report_types.append('status')
        if 'summary report' in content_lower:
            report_types.append('summary')
        if 'analytics' in content_lower or 'metrics' in content_lower:
            report_types.append('analytics')

        if report_types:
            reporting['report_types'] = report_types

        # Report frequency
        frequencies = ['daily', 'weekly', 'monthly', 'quarterly', 'real-time']
        for freq in frequencies:
            if freq in content_lower:
                reporting['frequency'] = freq
                break

        # Dashboard requirements
        if 'dashboard' in content_lower:
            reporting['dashboard_required'] = True

        # Metrics
        metrics = []
        metric_keywords = ['throughput', 'accuracy', 'completeness', 'quality score',
                          'processing time', 'error rate', 'volume']
        for metric in metric_keywords:
            if metric in content_lower:
                metrics.append(metric)

        if metrics:
            reporting['metrics'] = metrics

        return reporting

    def _extract_context(self, content: str, keyword: str, context_size: int = 50) -> str:
        """Extract context around a keyword"""
        try:
            index = content.lower().find(keyword.lower())
            if index == -1:
                return ""

            start = max(0, index - context_size)
            end = min(len(content), index + len(keyword) + context_size)

            return content[start:end].strip()
        except:
            return ""

    def _calculate_confidence_score(
        self,
        requirements: DataOutputRequirementsForAnnotationProjects,
        guideline_content: str
    ) -> float:
        """Calculate confidence score based on extraction completeness"""

        scores = []

        # Check output formats
        if requirements.output_formats:
            scores.append(min(len(requirements.output_formats) / 2, 1.0))
        else:
            scores.append(0.0)

        # Check export specifications
        if requirements.export_specifications:
            scores.append(min(len(requirements.export_specifications) / 3, 1.0))
        else:
            scores.append(0.0)

        # Check delivery methods
        if requirements.delivery_methods:
            scores.append(min(len(requirements.delivery_methods) / 2, 1.0))
        else:
            scores.append(0.0)

        # Check storage requirements
        if requirements.storage_requirements:
            scores.append(min(len(requirements.storage_requirements) / 3, 1.0))
        else:
            scores.append(0.0)

        # Check integration requirements
        if requirements.integration_requirements:
            scores.append(min(len(requirements.integration_requirements) / 2, 1.0))
        else:
            scores.append(0.0)

        # Check quality assurance
        if requirements.quality_assurance:
            scores.append(min(len(requirements.quality_assurance) / 3, 1.0))
        else:
            scores.append(0.0)

        # Check metadata requirements
        if requirements.metadata_requirements:
            scores.append(min(len(requirements.metadata_requirements) / 3, 1.0))
        else:
            scores.append(0.0)

        # Calculate weighted average
        if scores:
            base_score = sum(scores) / len(scores)

            # Boost score if guideline is comprehensive
            if len(guideline_content) > 1000:
                base_score = min(base_score * 1.1, 1.0)

            # Boost if multiple requirement types are found
            requirement_types_found = sum([
                1 if requirements.output_formats else 0,
                1 if requirements.delivery_methods else 0,
                1 if requirements.integration_requirements else 0,
                1 if requirements.quality_assurance else 0,
                1 if requirements.reporting_requirements else 0
            ])

            if requirement_types_found >= 4:
                base_score = min(base_score * 1.15, 1.0)

            return round(base_score, 2)

        return 0.0

    def _generate_extraction_metadata(
        self,
        guideline_content: str,
        requirements: DataOutputRequirementsForAnnotationProjects
    ) -> Dict[str, Any]:
        """Generate metadata about the extraction process"""

        return {
            "guideline_length": len(guideline_content),
            "extraction_summary": {
                "output_formats_found": len(requirements.output_formats),
                "export_specifications_found": len(requirements.export_specifications),
                "delivery_methods_found": len(requirements.delivery_methods),
                "storage_requirements_found": len(requirements.storage_requirements),
                "integration_requirements_found": len(requirements.integration_requirements),
                "post_processing_steps_found": len(requirements.post_processing),
                "metadata_requirements_found": len(requirements.metadata_requirements)
            },
            "coverage": {
                "has_output_formats": bool(requirements.output_formats),
                "has_delivery_methods": bool(requirements.delivery_methods),
                "has_storage_requirements": bool(requirements.storage_requirements),
                "has_integration_requirements": bool(requirements.integration_requirements),
                "has_quality_assurance": bool(requirements.quality_assurance),
                "has_versioning": bool(requirements.versioning_strategy),
                "has_reporting": bool(requirements.reporting_requirements)
            }
        }


# Create singleton instance
data_output_expert = DataOutputExpertForGuidelineAnalysis()