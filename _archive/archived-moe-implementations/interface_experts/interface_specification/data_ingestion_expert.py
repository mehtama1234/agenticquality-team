"""
Data Ingestion Expert Agent
===========================

Analyzes guidelines to extract comprehensive data ingestion requirements including:
- Ingestion pipelines and workflows
- Data formats and validation rules
- ETL/ELT processes
- Error handling and recovery
- Data quality checks
"""

from typing import Dict, Any, List, Optional
from dataclasses import dataclass
import json
import re
from datetime import datetime


class DataIngestionRequirementsForAnnotationProjects:
    """Structured data ingestion requirements extracted from guidelines"""

    def __init__(self):
        self.ingestion_pipelines: List[Dict[str, Any]] = []
        self.supported_formats: List[str] = []
        self.validation_rules: List[Dict[str, Any]] = []
        self.transformation_requirements: List[Dict[str, Any]] = []
        self.error_handling: Dict[str, Any] = {}
        self.quality_checks: List[Dict[str, Any]] = []
        self.batch_processing: Dict[str, Any] = {}
        self.streaming_requirements: Dict[str, Any] = {}
        self.data_routing: List[Dict[str, Any]] = []
        self.monitoring_requirements: Dict[str, Any] = {}

    def to_dict(self) -> Dict[str, Any]:
        return {
            "ingestion_pipelines": self.ingestion_pipelines,
            "supported_formats": self.supported_formats,
            "validation_rules": self.validation_rules,
            "transformation_requirements": self.transformation_requirements,
            "error_handling": self.error_handling,
            "quality_checks": self.quality_checks,
            "batch_processing": self.batch_processing,
            "streaming_requirements": self.streaming_requirements,
            "data_routing": self.data_routing,
            "monitoring_requirements": self.monitoring_requirements
        }


class DataIngestionExpertForGuidelineAnalysis:
    """
    Expert agent that analyzes guidelines to extract comprehensive data ingestion requirements.

    Identifies ingestion pipelines, formats, validation rules, transformations, and processing needs
    for annotation projects.
    """

    def __init__(self):
        self.agent_id = "data_ingestion_expert"
        self.name = "Data Ingestion Expert for Annotation Projects"
        self.description = "Analyzes guidelines to extract ingestion pipelines, formats, validation, and processing requirements"
        self.version = "1.0.0"

        # Domain expertise patterns
        self.format_patterns = [
            r"(?i)(JSON|XML|CSV|TSV|Excel|PDF|TXT|HTML|Markdown)",
            r"(?i)(image|JPG|JPEG|PNG|GIF|BMP|TIFF|SVG)",
            r"(?i)(video|MP4|AVI|MOV|MKV|FLV|WebM)",
            r"(?i)(audio|MP3|WAV|AAC|OGG|FLAC|M4A)",
            r"(?i)(document|DOC|DOCX|ODT|RTF)",
            r"(?i)(?:format|file\s+type|extension)(?:s)?\s*(?:is|are|include|:|=)\s*([^.]+)"
        ]

        self.validation_patterns = [
            r"(?i)(validate|validation|verify|verification|check)\s+(?:for\s+)?([^.]+)",
            r"(?i)(must\s+(?:be|have|contain|include))\s+([^.]+)",
            r"(?i)(required|mandatory|essential)\s+(?:field|attribute|property|column)(?:s)?\s*(?::|are|is|include)?\s*([^.]+)",
            r"(?i)(schema|structure|format)\s+(?:validation|check|requirement)",
            r"(?i)(?:ensure|confirm|guarantee)\s+([^.]+)"
        ]

        self.transformation_patterns = [
            r"(?i)(convert|transform|translate|map|normalize)\s+(?:from\s+)?([^.]+?)(?:\s+to\s+([^.]+))?",
            r"(?i)(extract|parse|split|combine|merge)\s+([^.]+)",
            r"(?i)(preprocessing|preprocess|prepare|clean|cleanse)\s+([^.]+)",
            r"(?i)(enrich|augment|enhance|annotate)\s+(?:with\s+)?([^.]+)",
            r"(?i)(standardize|normalize|format)\s+([^.]+)"
        ]

        self.pipeline_patterns = [
            r"(?i)(pipeline|workflow|process|flow)\s+(?:for\s+)?([^.]+)",
            r"(?i)(ETL|ELT|data\s+pipeline|ingestion\s+pipeline)",
            r"(?i)(stage|step|phase)\s+\d+\s*(?::|-)?\s*([^.]+)",
            r"(?i)(?:first|then|next|finally|after)\s+([^.]+)"
        ]

        self.error_patterns = [
            r"(?i)(error|failure|exception|fault)\s+(?:handling|recovery|management)",
            r"(?i)(?:retry|reprocess|recover)\s+(?:on|after|when)\s+([^.]+)",
            r"(?i)(dead.?letter|failed|error)\s+(?:queue|processing)",
            r"(?i)(timeout|deadline|limit)\s+(?:of\s+)?(\d+)\s*(seconds?|minutes?|hours?)",
            r"(?i)(skip|ignore|continue)\s+(?:on|when|if)\s+([^.]+)"
        ]

        self.quality_patterns = [
            r"(?i)(quality|completeness|accuracy|consistency)\s+(?:check|validation|threshold)",
            r"(?i)(\d+)%?\s+(?:accuracy|completeness|quality|threshold)",
            r"(?i)(duplicate|duplication|dedup|unique)\s+(?:detection|check|removal)",
            r"(?i)(data\s+quality|DQ|quality\s+assurance|QA)",
            r"(?i)(anomaly|outlier|suspicious)\s+(?:detection|check)"
        ]

    def get_capabilities(self) -> List[str]:
        """Get the capabilities of this expert agent"""
        return [
            "pipeline_identification",
            "format_extraction",
            "validation_rule_detection",
            "transformation_mapping",
            "error_handling_analysis",
            "quality_check_extraction",
            "batch_vs_streaming_analysis"
        ]

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process guidelines to extract data ingestion requirements.

        Args:
            input_data: Dictionary containing guideline_content and optional project_context

        Returns:
            Dictionary with extracted data ingestion requirements
        """
        try:
            guideline_content = input_data.get("guideline_content", "")
            project_context = input_data.get("project_context", {})

            if not guideline_content:
                raise ValueError("guideline_content is required")

            # Extract data ingestion requirements
            requirements = await self._extract_data_ingestion_requirements(
                guideline_content, project_context
            )

            # Calculate confidence score
            confidence_score = self._calculate_confidence_score(requirements, guideline_content)

            # Generate extraction metadata
            extraction_metadata = self._generate_extraction_metadata(
                guideline_content, requirements
            )

            return {
                "data_ingestion_requirements": requirements.to_dict(),
                "confidence_score": confidence_score,
                "extraction_metadata": extraction_metadata,
                "processing_timestamp": datetime.utcnow().isoformat(),
                "agent_id": self.agent_id,
                "agent_version": self.version
            }

        except Exception as e:
            return {
                "error": f"Data ingestion analysis failed: {str(e)}",
                "data_ingestion_requirements": {},
                "confidence_score": 0.0,
                "extraction_metadata": {"error": str(e)},
                "processing_timestamp": datetime.utcnow().isoformat(),
                "agent_id": self.agent_id
            }

    async def _extract_data_ingestion_requirements(
        self,
        guideline_content: str,
        project_context: Dict[str, Any]
    ) -> DataIngestionRequirementsForAnnotationProjects:
        """Extract comprehensive data ingestion requirements from guidelines"""

        requirements = DataIngestionRequirementsForAnnotationProjects()

        # Extract supported formats
        requirements.supported_formats = self._extract_supported_formats(guideline_content)

        # Extract validation rules
        requirements.validation_rules = self._extract_validation_rules(guideline_content)

        # Extract transformation requirements
        requirements.transformation_requirements = self._extract_transformations(guideline_content)

        # Extract pipeline information
        requirements.ingestion_pipelines = self._extract_pipelines(guideline_content)

        # Extract error handling
        requirements.error_handling = self._extract_error_handling(guideline_content)

        # Extract quality checks
        requirements.quality_checks = self._extract_quality_checks(guideline_content)

        # Extract batch processing requirements
        requirements.batch_processing = self._extract_batch_processing(guideline_content)

        # Extract streaming requirements
        requirements.streaming_requirements = self._extract_streaming_requirements(guideline_content)

        # Extract data routing
        requirements.data_routing = self._extract_data_routing(guideline_content)

        # Extract monitoring requirements
        requirements.monitoring_requirements = self._extract_monitoring(guideline_content)

        return requirements

    def _extract_supported_formats(self, content: str) -> List[str]:
        """Extract supported data formats"""
        formats = set()

        for pattern in self.format_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                format_text = match.group(0)
                # Extract specific format names
                format_keywords = ["JSON", "XML", "CSV", "TSV", "Excel", "PDF", "TXT", "HTML",
                                 "JPG", "JPEG", "PNG", "GIF", "MP4", "AVI", "MP3", "WAV"]
                for keyword in format_keywords:
                    if keyword.upper() in format_text.upper():
                        formats.add(keyword.upper())

        return list(formats)

    def _extract_validation_rules(self, content: str) -> List[Dict[str, Any]]:
        """Extract validation rules and requirements"""
        rules = []

        for pattern in self.validation_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                rule_text = match.group(0)
                rule = {
                    "type": self._classify_validation_type(rule_text),
                    "description": rule_text.strip(),
                    "fields": self._extract_field_names(rule_text),
                    "severity": self._determine_severity(rule_text)
                }
                rules.append(rule)

        return rules

    def _extract_transformations(self, content: str) -> List[Dict[str, Any]]:
        """Extract data transformation requirements"""
        transformations = []

        for pattern in self.transformation_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                transform_text = match.group(0)
                transformation = {
                    "type": self._classify_transformation_type(transform_text),
                    "description": transform_text.strip(),
                    "source_format": self._extract_source_format(transform_text),
                    "target_format": self._extract_target_format(transform_text),
                    "complexity": self._estimate_complexity(transform_text)
                }
                transformations.append(transformation)

        return transformations

    def _extract_pipelines(self, content: str) -> List[Dict[str, Any]]:
        """Extract ingestion pipeline information"""
        pipelines = []

        for pattern in self.pipeline_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                pipeline_text = match.group(0)
                pipeline = {
                    "name": self._extract_pipeline_name(pipeline_text),
                    "type": self._classify_pipeline_type(pipeline_text),
                    "description": pipeline_text.strip(),
                    "stages": self._extract_pipeline_stages(content, pipeline_text),
                    "complexity": "medium"
                }
                pipelines.append(pipeline)

        return pipelines

    def _extract_error_handling(self, content: str) -> Dict[str, Any]:
        """Extract error handling requirements"""
        error_handling = {
            "strategy": "retry",
            "max_retries": 3,
            "timeout_seconds": 300,
            "dead_letter_queue": False,
            "error_types": []
        }

        for pattern in self.error_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                error_text = match.group(0).lower()

                if "retry" in error_text:
                    error_handling["strategy"] = "retry"
                    # Try to extract retry count
                    retry_match = re.search(r"(\d+)\s*(?:times?|attempts?)", error_text)
                    if retry_match:
                        error_handling["max_retries"] = int(retry_match.group(1))

                if "timeout" in error_text:
                    timeout_match = re.search(r"(\d+)\s*(seconds?|minutes?|hours?)", error_text)
                    if timeout_match:
                        value = int(timeout_match.group(1))
                        unit = timeout_match.group(2)
                        if "minute" in unit:
                            value *= 60
                        elif "hour" in unit:
                            value *= 3600
                        error_handling["timeout_seconds"] = value

                if "dead" in error_text and "letter" in error_text:
                    error_handling["dead_letter_queue"] = True

                if "skip" in error_text or "ignore" in error_text:
                    error_handling["strategy"] = "skip_on_error"

        return error_handling

    def _extract_quality_checks(self, content: str) -> List[Dict[str, Any]]:
        """Extract data quality check requirements"""
        checks = []

        for pattern in self.quality_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                check_text = match.group(0)
                check = {
                    "type": self._classify_quality_check_type(check_text),
                    "description": check_text.strip(),
                    "threshold": self._extract_threshold(check_text),
                    "action_on_failure": "alert"
                }
                checks.append(check)

        # Also look for specific quality keywords
        quality_keywords = {
            "completeness": "Check for missing or null values",
            "accuracy": "Validate data accuracy",
            "consistency": "Ensure data consistency",
            "duplicate": "Detect and handle duplicates",
            "anomaly": "Detect anomalies or outliers"
        }

        for keyword, description in quality_keywords.items():
            if keyword in content.lower():
                checks.append({
                    "type": keyword,
                    "description": description,
                    "threshold": None,
                    "action_on_failure": "alert"
                })

        return checks

    def _extract_batch_processing(self, content: str) -> Dict[str, Any]:
        """Extract batch processing requirements"""
        batch_info = {
            "enabled": False,
            "batch_size": None,
            "schedule": None,
            "processing_window": None
        }

        # Look for batch patterns
        batch_patterns = [
            r"(?i)(batch|bulk)\s+(?:size|processing|load)",
            r"(?i)(\d+)\s+(?:records?|items?|files?)\s+(?:per|at\s+a\s+time)",
            r"(?i)(daily|nightly|weekly|monthly)\s+(?:batch|processing|load)",
            r"(?i)(?:process|run|execute)\s+(?:at|during)\s+([^.]+)"
        ]

        for pattern in batch_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                batch_info["enabled"] = True
                batch_text = match.group(0).lower()

                # Extract batch size
                size_match = re.search(r"(\d+)\s+(?:records?|items?|files?)", batch_text)
                if size_match:
                    batch_info["batch_size"] = int(size_match.group(1))

                # Extract schedule
                for schedule in ["daily", "nightly", "weekly", "monthly", "hourly"]:
                    if schedule in batch_text:
                        batch_info["schedule"] = schedule
                        break

        return batch_info

    def _extract_streaming_requirements(self, content: str) -> Dict[str, Any]:
        """Extract streaming/real-time processing requirements"""
        streaming_info = {
            "enabled": False,
            "latency_requirements": None,
            "throughput": None,
            "windowing": None
        }

        streaming_keywords = ["real-time", "streaming", "live", "continuous", "event-driven"]

        for keyword in streaming_keywords:
            if keyword in content.lower():
                streaming_info["enabled"] = True
                break

        # Look for latency requirements
        latency_pattern = r"(?i)(?:latency|delay|response\s+time)\s*(?:of|less\s+than|below|under)\s*(\d+)\s*(ms|milliseconds?|seconds?)"
        latency_matches = re.finditer(latency_pattern, content)
        for match in latency_matches:
            value = int(match.group(1))
            unit = match.group(2).lower()
            if "ms" in unit or "millisecond" in unit:
                streaming_info["latency_requirements"] = f"{value}ms"
            else:
                streaming_info["latency_requirements"] = f"{value}s"

        return streaming_info

    def _extract_data_routing(self, content: str) -> List[Dict[str, Any]]:
        """Extract data routing and distribution requirements"""
        routing = []

        routing_patterns = [
            r"(?i)(route|send|forward|distribute)\s+(?:to|into)\s+([^.]+)",
            r"(?i)(?:based\s+on|depending\s+on)\s+([^,]+),?\s+(?:route|send|forward)\s+(?:to|into)\s+([^.]+)",
            r"(?i)(partition|shard|split)\s+(?:by|on|using)\s+([^.]+)"
        ]

        for pattern in routing_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                route = {
                    "type": "conditional" if "based on" in match.group(0).lower() else "static",
                    "description": match.group(0).strip(),
                    "condition": None,
                    "destination": None
                }
                routing.append(route)

        return routing

    def _extract_monitoring(self, content: str) -> Dict[str, Any]:
        """Extract monitoring and alerting requirements"""
        monitoring = {
            "metrics_required": [],
            "alerting_enabled": False,
            "logging_level": "INFO",
            "dashboards_required": False
        }

        # Look for monitoring keywords
        if any(keyword in content.lower() for keyword in ["monitor", "track", "observe", "watch"]):
            monitoring["metrics_required"].append("ingestion_rate")
            monitoring["metrics_required"].append("error_rate")
            monitoring["metrics_required"].append("processing_time")

        if any(keyword in content.lower() for keyword in ["alert", "notify", "alarm", "warning"]):
            monitoring["alerting_enabled"] = True

        if "dashboard" in content.lower():
            monitoring["dashboards_required"] = True

        # Determine logging level
        if "debug" in content.lower():
            monitoring["logging_level"] = "DEBUG"
        elif "trace" in content.lower():
            monitoring["logging_level"] = "TRACE"
        elif "error" in content.lower():
            monitoring["logging_level"] = "ERROR"

        return monitoring

    def _classify_validation_type(self, text: str) -> str:
        """Classify the type of validation"""
        text_lower = text.lower()
        if "schema" in text_lower:
            return "schema_validation"
        elif "format" in text_lower:
            return "format_validation"
        elif "required" in text_lower or "mandatory" in text_lower:
            return "required_field_validation"
        elif "range" in text_lower or "between" in text_lower:
            return "range_validation"
        elif "pattern" in text_lower or "regex" in text_lower:
            return "pattern_validation"
        else:
            return "general_validation"

    def _classify_transformation_type(self, text: str) -> str:
        """Classify the type of transformation"""
        text_lower = text.lower()
        if "convert" in text_lower or "transform" in text_lower:
            return "format_conversion"
        elif "extract" in text_lower or "parse" in text_lower:
            return "extraction"
        elif "merge" in text_lower or "combine" in text_lower:
            return "aggregation"
        elif "clean" in text_lower or "cleanse" in text_lower:
            return "cleaning"
        elif "enrich" in text_lower or "augment" in text_lower:
            return "enrichment"
        else:
            return "general_transformation"

    def _classify_pipeline_type(self, text: str) -> str:
        """Classify the type of pipeline"""
        text_lower = text.lower()
        if "etl" in text_lower:
            return "ETL"
        elif "elt" in text_lower:
            return "ELT"
        elif "stream" in text_lower:
            return "streaming"
        elif "batch" in text_lower:
            return "batch"
        else:
            return "hybrid"

    def _classify_quality_check_type(self, text: str) -> str:
        """Classify the type of quality check"""
        text_lower = text.lower()
        if "completeness" in text_lower:
            return "completeness_check"
        elif "accuracy" in text_lower:
            return "accuracy_check"
        elif "duplicate" in text_lower or "dedup" in text_lower:
            return "duplicate_detection"
        elif "anomaly" in text_lower or "outlier" in text_lower:
            return "anomaly_detection"
        elif "consistency" in text_lower:
            return "consistency_check"
        else:
            return "general_quality_check"

    def _extract_field_names(self, text: str) -> List[str]:
        """Extract field or column names from text"""
        fields = []
        # Look for quoted field names
        quoted_fields = re.findall(r"['\"]([^'\"]+)['\"]", text)
        fields.extend(quoted_fields)

        # Look for common field patterns
        field_pattern = r"\b([A-Za-z_][A-Za-z0-9_]*)\s+(?:field|column|attribute|property)"
        field_matches = re.findall(field_pattern, text)
        fields.extend(field_matches)

        return list(set(fields))

    def _determine_severity(self, text: str) -> str:
        """Determine the severity level"""
        text_lower = text.lower()
        if any(word in text_lower for word in ["critical", "must", "required", "mandatory"]):
            return "critical"
        elif any(word in text_lower for word in ["should", "recommended", "important"]):
            return "warning"
        else:
            return "info"

    def _extract_source_format(self, text: str) -> Optional[str]:
        """Extract source format from transformation text"""
        from_match = re.search(r"(?i)from\s+(\w+)", text)
        if from_match:
            return from_match.group(1).upper()
        return None

    def _extract_target_format(self, text: str) -> Optional[str]:
        """Extract target format from transformation text"""
        to_match = re.search(r"(?i)to\s+(\w+)", text)
        if to_match:
            return to_match.group(1).upper()
        return None

    def _estimate_complexity(self, text: str) -> str:
        """Estimate transformation complexity"""
        complex_keywords = ["complex", "multi-step", "advanced", "sophisticated"]
        simple_keywords = ["simple", "basic", "straightforward", "direct"]

        text_lower = text.lower()
        if any(keyword in text_lower for keyword in complex_keywords):
            return "complex"
        elif any(keyword in text_lower for keyword in simple_keywords):
            return "simple"
        else:
            return "medium"

    def _extract_pipeline_name(self, text: str) -> str:
        """Extract pipeline name from text"""
        # Try to extract a specific name
        name_match = re.search(r"(?i)(?:pipeline|workflow|process)\s+(?:for|called|named)?\s*['\"]?([^'\"]+)['\"]?", text)
        if name_match:
            return name_match.group(1).strip()
        return "Main Pipeline"

    def _extract_pipeline_stages(self, full_content: str, pipeline_text: str) -> List[str]:
        """Extract pipeline stages from content"""
        stages = []

        # Look for numbered stages
        stage_pattern = r"(?i)(?:stage|step|phase)\s+(\d+)\s*(?::|-)?\s*([^.\n]+)"
        stage_matches = re.finditer(stage_pattern, full_content)
        for match in stage_matches:
            stages.append(match.group(2).strip())

        # Look for sequential indicators
        sequence_pattern = r"(?i)(?:first|then|next|after|finally)\s+([^.\n]+)"
        sequence_matches = re.finditer(sequence_pattern, full_content)
        for match in sequence_matches:
            stages.append(match.group(1).strip())

        return stages[:5]  # Limit to first 5 stages

    def _extract_threshold(self, text: str) -> Optional[float]:
        """Extract numerical threshold from text"""
        threshold_match = re.search(r"(\d+(?:\.\d+)?)\s*%?", text)
        if threshold_match:
            value = float(threshold_match.group(1))
            if "%" in text:
                value = value / 100.0
            return value
        return None

    def _calculate_confidence_score(
        self,
        requirements: DataIngestionRequirementsForAnnotationProjects,
        content: str
    ) -> float:
        """Calculate confidence score based on extraction completeness"""

        # Weight different components
        weights = {
            "formats": 0.15,
            "validation": 0.20,
            "transformation": 0.15,
            "pipelines": 0.15,
            "error_handling": 0.10,
            "quality_checks": 0.15,
            "processing_type": 0.10
        }

        score = 0.0

        # Calculate scores for each component
        if requirements.supported_formats:
            score += weights["formats"]

        if requirements.validation_rules:
            score += weights["validation"]

        if requirements.transformation_requirements:
            score += weights["transformation"]

        if requirements.ingestion_pipelines:
            score += weights["pipelines"]

        if requirements.error_handling.get("strategy"):
            score += weights["error_handling"]

        if requirements.quality_checks:
            score += weights["quality_checks"]

        if requirements.batch_processing.get("enabled") or requirements.streaming_requirements.get("enabled"):
            score += weights["processing_type"]

        # Boost score if content is comprehensive
        content_length = len(content)
        if content_length > 5000:
            score = min(1.0, score * 1.1)
        elif content_length < 1000:
            score = score * 0.8

        return round(score, 2)

    def _generate_extraction_metadata(
        self,
        content: str,
        requirements: DataIngestionRequirementsForAnnotationProjects
    ) -> Dict[str, Any]:
        """Generate metadata about the extraction process"""

        return {
            "content_length": len(content),
            "extraction_timestamp": datetime.utcnow().isoformat(),
            "formats_identified": len(requirements.supported_formats),
            "validation_rules_found": len(requirements.validation_rules),
            "transformations_found": len(requirements.transformation_requirements),
            "pipelines_found": len(requirements.ingestion_pipelines),
            "quality_checks_found": len(requirements.quality_checks),
            "processing_type": "streaming" if requirements.streaming_requirements.get("enabled") else "batch" if requirements.batch_processing.get("enabled") else "unknown"
        }