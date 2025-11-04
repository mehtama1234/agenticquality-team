"""
Data Collection Expert Agent
============================

Analyzes guidelines to extract comprehensive data collection requirements including:
- Data sources and types
- Collection methods and frequency
- Volume and storage requirements
- Security and compliance needs
- Quality and validation requirements
"""

from typing import Dict, Any, List, Optional
import json
import re
from datetime import datetime

from typing import Dict, Any, List, Optional
from dataclasses import dataclass


class DataCollectionRequirementsForAnnotationProjects:
    """Structured data collection requirements extracted from guidelines"""

    def __init__(self):
        self.data_sources: List[Dict[str, Any]] = []
        self.collection_methods: List[str] = []
        self.data_types: List[str] = []
        self.volume_requirements: Dict[str, Any] = {}
        self.frequency_requirements: Dict[str, Any] = {}
        self.storage_requirements: Dict[str, Any] = {}
        self.security_requirements: List[str] = []
        self.compliance_requirements: List[str] = []
        self.quality_requirements: Dict[str, Any] = {}
        self.technical_constraints: List[str] = []

    def to_dict(self) -> Dict[str, Any]:
        return {
            "data_sources": self.data_sources,
            "collection_methods": self.collection_methods,
            "data_types": self.data_types,
            "volume_requirements": self.volume_requirements,
            "frequency_requirements": self.frequency_requirements,
            "storage_requirements": self.storage_requirements,
            "security_requirements": self.security_requirements,
            "compliance_requirements": self.compliance_requirements,
            "quality_requirements": self.quality_requirements,
            "technical_constraints": self.technical_constraints
        }


class DataCollectionExpertForGuidelineAnalysis:
    """
    Expert agent that analyzes guidelines to extract comprehensive data collection requirements.

    Identifies data sources, collection methods, storage needs, security requirements,
    and technical constraints for annotation projects.
    """

    def __init__(self):
        self.agent_id = "data_collection_expert"
        self.name = "Data Collection Expert for Annotation Projects"
        self.description = "Analyzes guidelines to extract data collection requirements, sources, methods, and constraints"
        self.version = "1.0.0"

        # Domain expertise patterns
        self.data_source_patterns = [
            r"(?i)(collect|gather|obtain|source|pull|fetch|retrieve)\s+(?:data\s+)?(?:from|via|through|using)\s+([^.]+)",
            r"(?i)(data\s+(?:source|origin|location))\s*(?:is|are|include|includes)?\s*([^.]+)",
            r"(?i)(files?\s+(?:located|stored|available)\s+(?:in|at|on|via))\s+([^.]+)",
            r"(?i)(database|DB|storage|repository|warehouse|lake)\s*(?:contains|holds|stores)?\s*([^.]+)",
            r"(?i)(API|endpoint|service|feed|stream)\s+(?:provides|supplies|delivers)\s+([^.]+)"
        ]

        self.volume_patterns = [
            r"(?i)(\d+(?:,\d+)*)\s*(TB|GB|MB|KB|terabytes?|gigabytes?|megabytes?|kilobytes?)",
            r"(?i)(\d+(?:,\d+)*)\s*(million|thousand|billion)\s+(?:files?|records?|documents?)",
            r"(?i)(?:approximately|about|around|up\s+to|maximum\s+of)\s+(\d+(?:,\d+)*)\s*(files?|records?|documents?)",
            r"(?i)(large|small|medium|massive|huge)\s+(?:volume|dataset|amount)",
            r"(?i)(\d+(?:,\d+)*)\s+(?:files?|records?|documents?)\s+per\s+(day|hour|week|month|year)"
        ]

        self.frequency_patterns = [
            r"(?i)(daily|weekly|monthly|yearly|hourly|real-time|continuous)",
            r"(?i)(?:every|each)\s+(\d+)\s+(minutes?|hours?|days?|weeks?|months?)",
            r"(?i)(batch|stream|streaming|real-time|near-real-time|periodic)",
            r"(?i)(?:update|refresh|sync|collect)\s+(?:data\s+)?(?:every|each)\s+([^.]+)",
            r"(?i)(once|twice|multiple\s+times)\s+(?:per|each)\s+(day|hour|week|month|year)"
        ]

        self.security_patterns = [
            r"(?i)(encrypted?|encryption|secure|security|protected?|protection)",
            r"(?i)(HIPAA|SOC2?|GDPR|PCI|compliance|compliant)",
            r"(?i)(authentication|authorization|access\s+control|permissions?)",
            r"(?i)(SSL|TLS|HTTPS|VPN|secure\s+transfer)",
            r"(?i)(anonymize|anonymization|de-identify|mask|obfuscate)"
        ]

    def get_capabilities(self) -> List[str]:
        """Get the capabilities of this expert agent"""
        return [
            "data_source_identification",
            "volume_estimation",
            "frequency_analysis",
            "security_requirement_extraction",
            "compliance_identification",
            "storage_requirement_analysis"
        ]

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process guidelines to extract data collection requirements.

        Args:
            input_data: Dictionary containing guideline_content and optional project_context

        Returns:
            Dictionary with extracted data collection requirements
        """
        try:
            guideline_content = input_data.get("guideline_content", "")
            project_context = input_data.get("project_context", {})

            if not guideline_content:
                raise ValueError("guideline_content is required")

            # Extract data collection requirements
            requirements = await self._extract_data_collection_requirements(
                guideline_content, project_context
            )

            # Calculate confidence score
            confidence_score = self._calculate_confidence_score(requirements, guideline_content)

            # Generate extraction metadata
            extraction_metadata = self._generate_extraction_metadata(
                guideline_content, requirements
            )

            return {
                "data_collection_requirements": requirements.to_dict(),
                "confidence_score": confidence_score,
                "extraction_metadata": extraction_metadata,
                "processing_timestamp": datetime.utcnow().isoformat(),
                "agent_id": self.agent_id,
                "agent_version": self.version
            }

        except Exception as e:
            return {
                "error": f"Data collection analysis failed: {str(e)}",
                "data_collection_requirements": {},
                "confidence_score": 0.0,
                "extraction_metadata": {"error": str(e)},
                "processing_timestamp": datetime.utcnow().isoformat(),
                "agent_id": self.agent_id
            }

    async def _extract_data_collection_requirements(
        self,
        guideline_content: str,
        project_context: Dict[str, Any]
    ) -> DataCollectionRequirementsForAnnotationProjects:
        """Extract comprehensive data collection requirements from guidelines"""

        requirements = DataCollectionRequirementsForAnnotationProjects()

        # Extract data sources
        requirements.data_sources = self._extract_data_sources(guideline_content)

        # Extract collection methods
        requirements.collection_methods = self._extract_collection_methods(guideline_content)

        # Extract data types
        requirements.data_types = self._extract_data_types(guideline_content)

        # Extract volume requirements
        requirements.volume_requirements = self._extract_volume_requirements(guideline_content)

        # Extract frequency requirements
        requirements.frequency_requirements = self._extract_frequency_requirements(guideline_content)

        # Extract storage requirements
        requirements.storage_requirements = self._extract_storage_requirements(guideline_content)

        # Extract security requirements
        requirements.security_requirements = self._extract_security_requirements(guideline_content)

        # Extract compliance requirements
        requirements.compliance_requirements = self._extract_compliance_requirements(guideline_content)

        # Extract quality requirements
        requirements.quality_requirements = self._extract_quality_requirements(guideline_content)

        # Extract technical constraints
        requirements.technical_constraints = self._extract_technical_constraints(guideline_content)

        return requirements

    def _extract_data_sources(self, content: str) -> List[Dict[str, Any]]:
        """Extract data sources and their characteristics"""
        sources = []

        for pattern in self.data_source_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                source_info = {
                    "type": self._classify_source_type(match.group(0)),
                    "description": match.group(0).strip(),
                    "location": match.group(2).strip() if len(match.groups()) > 1 else "",
                    "access_method": self._determine_access_method(match.group(0))
                }
                sources.append(source_info)

        # Also look for specific source types
        source_keywords = {
            "database": ["database", "DB", "SQL", "PostgreSQL", "MySQL", "MongoDB"],
            "file_system": ["file", "folder", "directory", "disk", "drive"],
            "cloud_storage": ["S3", "GCS", "Azure", "cloud", "bucket"],
            "api": ["API", "REST", "GraphQL", "endpoint", "service"],
            "stream": ["stream", "kafka", "queue", "real-time", "live"],
            "manual": ["manual", "human", "upload", "submit"]
        }

        for source_type, keywords in source_keywords.items():
            for keyword in keywords:
                if re.search(rf"\b{keyword}\b", content, re.IGNORECASE):
                    sources.append({
                        "type": source_type,
                        "description": f"Detected {keyword} reference",
                        "location": "TBD",
                        "access_method": source_type
                    })

        return self._deduplicate_sources(sources)

    def _extract_collection_methods(self, content: str) -> List[str]:
        """Extract data collection methods"""
        methods = []

        method_patterns = {
            "batch": r"(?i)\b(batch|bulk|scheduled|periodic)\b",
            "streaming": r"(?i)\b(stream|real-time|live|continuous)\b",
            "manual": r"(?i)\b(manual|human|upload|submit)\b",
            "automated": r"(?i)\b(automated|automatic|scheduled|cron)\b",
            "api": r"(?i)\b(API|REST|webhook|endpoint)\b",
            "file_transfer": r"(?i)\b(FTP|SFTP|transfer|copy|sync)\b"
        }

        for method, pattern in method_patterns.items():
            if re.search(pattern, content):
                methods.append(method)

        return list(set(methods))

    def _extract_data_types(self, content: str) -> List[str]:
        """Extract data types and formats"""
        data_types = []

        type_patterns = {
            "text": r"(?i)\b(text|document|article|transcript|note)\b",
            "image": r"(?i)\b(image|photo|picture|JPG|PNG|JPEG)\b",
            "video": r"(?i)\b(video|movie|MP4|AVI|MOV)\b",
            "audio": r"(?i)\b(audio|sound|MP3|WAV|voice)\b",
            "csv": r"(?i)\b(CSV|comma.separated|spreadsheet)\b",
            "json": r"(?i)\b(JSON|javascript|object)\b",
            "xml": r"(?i)\b(XML|markup)\b",
            "pdf": r"(?i)\b(PDF|portable|document)\b",
            "database": r"(?i)\b(table|row|column|record|SQL)\b",
            "log": r"(?i)\b(log|event|trace|audit)\b"
        }

        for data_type, pattern in type_patterns.items():
            if re.search(pattern, content):
                data_types.append(data_type)

        return list(set(data_types))

    def _extract_volume_requirements(self, content: str) -> Dict[str, Any]:
        """Extract volume and scale requirements"""
        volume_info = {
            "estimated_size": "unknown",
            "estimated_count": "unknown",
            "growth_rate": "unknown",
            "peak_load": "unknown"
        }

        for pattern in self.volume_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                volume_text = match.group(0)
                if any(unit in volume_text.lower() for unit in ["tb", "gb", "mb", "kb", "terabyte", "gigabyte"]):
                    volume_info["estimated_size"] = volume_text
                elif any(unit in volume_text.lower() for unit in ["million", "thousand", "billion"]):
                    volume_info["estimated_count"] = volume_text
                elif "per" in volume_text.lower():
                    volume_info["growth_rate"] = volume_text

        return volume_info

    def _extract_frequency_requirements(self, content: str) -> Dict[str, Any]:
        """Extract frequency and timing requirements"""
        frequency_info = {
            "collection_frequency": "unknown",
            "processing_frequency": "unknown",
            "delivery_frequency": "unknown",
            "real_time_requirements": False
        }

        for pattern in self.frequency_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                freq_text = match.group(0).lower()
                if "real-time" in freq_text or "streaming" in freq_text:
                    frequency_info["real_time_requirements"] = True
                    frequency_info["collection_frequency"] = "real-time"
                elif any(term in freq_text for term in ["daily", "weekly", "monthly", "hourly"]):
                    frequency_info["collection_frequency"] = freq_text

        return frequency_info

    def _extract_storage_requirements(self, content: str) -> Dict[str, Any]:
        """Extract storage requirements and constraints"""
        storage_info = {
            "retention_period": "unknown",
            "backup_requirements": "unknown",
            "archival_policy": "unknown",
            "geographic_restrictions": []
        }

        # Look for retention patterns
        retention_patterns = [
            r"(?i)(retain|keep|store|maintain)\s+(?:for\s+)?(\d+)\s+(years?|months?|days?)",
            r"(?i)(archive|backup)\s+(?:for\s+)?(\d+)\s+(years?|months?|days?)",
            r"(?i)(delete|remove|purge)\s+(?:after\s+)?(\d+)\s+(years?|months?|days?)"
        ]

        for pattern in retention_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                storage_info["retention_period"] = match.group(0)
                break

        # Look for geographic restrictions
        geo_patterns = [
            r"(?i)(US|United\s+States|EU|Europe|Canada|Australia)",
            r"(?i)(region|jurisdiction|country|location)\s+(?:specific|restricted|required)"
        ]

        for pattern in geo_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                storage_info["geographic_restrictions"].append(match.group(0))

        return storage_info

    def _extract_security_requirements(self, content: str) -> List[str]:
        """Extract security requirements"""
        security_reqs = []

        for pattern in self.security_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                security_reqs.append(match.group(0).strip())

        return list(set(security_reqs))

    def _extract_compliance_requirements(self, content: str) -> List[str]:
        """Extract compliance and regulatory requirements"""
        compliance_reqs = []

        compliance_keywords = ["HIPAA", "GDPR", "SOC2", "PCI", "FERPA", "CCPA", "compliance", "regulation"]

        for keyword in compliance_keywords:
            if re.search(rf"\b{keyword}\b", content, re.IGNORECASE):
                compliance_reqs.append(keyword)

        return list(set(compliance_reqs))

    def _extract_quality_requirements(self, content: str) -> Dict[str, Any]:
        """Extract data quality requirements"""
        quality_info = {
            "accuracy_requirements": "unknown",
            "completeness_requirements": "unknown",
            "validation_rules": [],
            "quality_thresholds": {}
        }

        # Look for quality patterns
        quality_patterns = [
            r"(?i)(\d+)%\s+(accuracy|precision|recall|quality)",
            r"(?i)(validate|validation|check|verify)\s+([^.]+)",
            r"(?i)(quality|completeness|accuracy)\s+(?:must\s+be|should\s+be|above|below)\s+([^.]+)"
        ]

        for pattern in quality_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                if "%" in match.group(0):
                    quality_info["quality_thresholds"][match.group(2)] = match.group(1) + "%"
                else:
                    quality_info["validation_rules"].append(match.group(0))

        return quality_info

    def _extract_technical_constraints(self, content: str) -> List[str]:
        """Extract technical constraints and limitations"""
        constraints = []

        constraint_patterns = [
            r"(?i)(must\s+not|cannot|prohibited|restricted|limited\s+to)\s+([^.]+)",
            r"(?i)(only\s+supports?|compatible\s+with|requires?)\s+([^.]+)",
            r"(?i)(maximum|minimum|limit|constraint)\s+([^.]+)"
        ]

        for pattern in constraint_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                constraints.append(match.group(0).strip())

        return constraints

    def _classify_source_type(self, source_text: str) -> str:
        """Classify the type of data source"""
        source_text_lower = source_text.lower()

        if any(keyword in source_text_lower for keyword in ["database", "db", "sql"]):
            return "database"
        elif any(keyword in source_text_lower for keyword in ["api", "endpoint", "service"]):
            return "api"
        elif any(keyword in source_text_lower for keyword in ["file", "folder", "directory"]):
            return "file_system"
        elif any(keyword in source_text_lower for keyword in ["s3", "cloud", "storage"]):
            return "cloud_storage"
        elif any(keyword in source_text_lower for keyword in ["stream", "kafka", "queue"]):
            return "stream"
        else:
            return "unknown"

    def _determine_access_method(self, source_text: str) -> str:
        """Determine how to access the data source"""
        source_text_lower = source_text.lower()

        if any(keyword in source_text_lower for keyword in ["api", "rest", "http"]):
            return "api"
        elif any(keyword in source_text_lower for keyword in ["ftp", "sftp", "transfer"]):
            return "file_transfer"
        elif any(keyword in source_text_lower for keyword in ["sql", "database", "query"]):
            return "database_query"
        elif any(keyword in source_text_lower for keyword in ["manual", "upload", "submit"]):
            return "manual"
        else:
            return "unknown"

    def _deduplicate_sources(self, sources: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Remove duplicate sources"""
        seen = set()
        unique_sources = []

        for source in sources:
            source_key = (source["type"], source["location"])
            if source_key not in seen:
                seen.add(source_key)
                unique_sources.append(source)

        return unique_sources

    def _calculate_confidence_score(
        self,
        requirements: DataCollectionRequirementsForAnnotationProjects,
        content: str
    ) -> float:
        """Calculate confidence score based on extraction completeness"""

        # Weight different components
        weights = {
            "data_sources": 0.25,
            "data_types": 0.15,
            "collection_methods": 0.15,
            "volume_requirements": 0.10,
            "frequency_requirements": 0.10,
            "security_requirements": 0.15,
            "compliance_requirements": 0.10
        }

        score = 0.0

        # Calculate scores for each component
        if requirements.data_sources:
            score += weights["data_sources"]

        if requirements.data_types:
            score += weights["data_types"]

        if requirements.collection_methods:
            score += weights["collection_methods"]

        if requirements.volume_requirements.get("estimated_size") != "unknown":
            score += weights["volume_requirements"]

        if requirements.frequency_requirements.get("collection_frequency") != "unknown":
            score += weights["frequency_requirements"]

        if requirements.security_requirements:
            score += weights["security_requirements"]

        if requirements.compliance_requirements:
            score += weights["compliance_requirements"]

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
        requirements: DataCollectionRequirementsForAnnotationProjects
    ) -> Dict[str, Any]:
        """Generate metadata about the extraction process"""

        return {
            "content_length": len(content),
            "extraction_timestamp": datetime.utcnow().isoformat(),
            "sources_found": len(requirements.data_sources),
            "data_types_identified": len(requirements.data_types),
            "collection_methods_found": len(requirements.collection_methods),
            "security_requirements_found": len(requirements.security_requirements),
            "compliance_requirements_found": len(requirements.compliance_requirements),
            "processing_quality": "high" if len(requirements.data_sources) > 0 else "low"
        }