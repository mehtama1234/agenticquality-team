"""
Domain Result Packaging Template
================================

This template shows how to package and format results for client delivery.
Replace 'domain' with your actual domain name throughout this file.
"""

from typing import Dict, List, Any, Optional, Union
from datetime import datetime
from enum import Enum
from dataclasses import dataclass
import json
import uuid

from ..config import get_domain_config

class OutputFormat(Enum):
    """Supported output formats for client delivery."""
    JSON = "json"
    XML = "xml"
    CSV = "csv"
    PDF = "pdf"
    EXCEL = "excel"
    TEXT = "text"
    CUSTOM = "custom"

class DeliveryMethod(Enum):
    """Methods for delivering results to clients."""
    API_RESPONSE = "api_response"
    EMAIL = "email"
    FILE_DOWNLOAD = "file_download"
    WEBHOOK = "webhook"
    FTP_UPLOAD = "ftp_upload"
    S3_BUCKET = "s3_bucket"

@dataclass
class PackagingRequirements:
    """Requirements for how to package results."""
    output_format: OutputFormat
    delivery_method: DeliveryMethod
    include_metadata: bool = True
    include_quality_metrics: bool = True
    include_processing_details: bool = False
    custom_formatting: Optional[Dict[str, Any]] = None
    client_specific_fields: Optional[List[str]] = None
    anonymize_data: bool = False
    encryption_required: bool = False

@dataclass
class PackagedResult:
    """Packaged result ready for client delivery."""
    package_id: str
    client_id: str
    formatted_output: Union[str, bytes, Dict[str, Any]]
    metadata: Dict[str, Any]
    delivery_instructions: Dict[str, Any]
    quality_summary: Dict[str, Any]
    packaging_timestamp: datetime
    format_type: OutputFormat
    size_bytes: int

class DomainResultPackager:
    """
    Domain-specific result packaging and formatting for client delivery.

    This class handles the final step of the workflow - taking processed
    and validated results and packaging them according to client requirements.
    """

    def __init__(self):
        self.domain_config = get_domain_config()
        self.domain_name = self.domain_config["domain"]["name"]

    async def package_for_client(
        self,
        processing_result: Dict[str, Any],
        client_requirements: PackagingRequirements,
        original_request: Dict[str, Any]
    ) -> PackagedResult:
        """
        Package processing results according to client requirements.

        Args:
            processing_result: The completed processing result
            client_requirements: How the client wants results packaged
            original_request: Original client request for context

        Returns:
            PackagedResult ready for delivery
        """

        package_id = f"{self.domain_name}_{uuid.uuid4().hex[:12]}"
        packaging_start = datetime.now()

        try:
            # Step 1: Extract and prepare core data
            core_data = await self._extract_core_data(processing_result, original_request)

            # Step 2: Apply domain-specific formatting
            formatted_data = await self._apply_domain_formatting(core_data, client_requirements)

            # Step 3: Format according to client requirements
            formatted_output = await self._format_output(
                formatted_data,
                client_requirements.output_format,
                client_requirements.custom_formatting
            )

            # Step 4: Prepare metadata
            metadata = await self._prepare_metadata(
                processing_result,
                original_request,
                client_requirements,
                packaging_start
            )

            # Step 5: Create quality summary
            quality_summary = await self._create_quality_summary(
                processing_result,
                client_requirements
            )

            # Step 6: Prepare delivery instructions
            delivery_instructions = await self._prepare_delivery_instructions(
                client_requirements,
                original_request
            )

            # Step 7: Apply security measures
            if client_requirements.anonymize_data:
                formatted_output = await self._anonymize_output(formatted_output)

            if client_requirements.encryption_required:
                formatted_output = await self._encrypt_output(formatted_output)

            # Step 8: Calculate package size
            size_bytes = await self._calculate_package_size(formatted_output)

            return PackagedResult(
                package_id=package_id,
                client_id=original_request.get("client_id", "unknown"),
                formatted_output=formatted_output,
                metadata=metadata,
                delivery_instructions=delivery_instructions,
                quality_summary=quality_summary,
                packaging_timestamp=datetime.now(),
                format_type=client_requirements.output_format,
                size_bytes=size_bytes
            )

        except Exception as e:
            # Create error package
            return await self._create_error_package(
                package_id,
                original_request,
                str(e),
                client_requirements
            )

    async def package_multiple_results(
        self,
        results_batch: List[Dict[str, Any]],
        client_requirements: PackagingRequirements,
        batch_context: Dict[str, Any]
    ) -> PackagedResult:
        """
        Package multiple results into a single delivery.

        Useful for batch processing or when combining related results.
        """

        package_id = f"{self.domain_name}_batch_{uuid.uuid4().hex[:8]}"

        try:
            # Step 1: Combine multiple results
            combined_data = await self._combine_multiple_results(results_batch)

            # Step 2: Apply batch formatting
            formatted_output = await self._format_batch_output(
                combined_data,
                client_requirements,
                batch_context
            )

            # Step 3: Create batch metadata
            batch_metadata = await self._create_batch_metadata(
                results_batch,
                batch_context,
                client_requirements
            )

            # Step 4: Create batch quality summary
            batch_quality = await self._create_batch_quality_summary(results_batch)

            return PackagedResult(
                package_id=package_id,
                client_id=batch_context.get("client_id", "unknown"),
                formatted_output=formatted_output,
                metadata=batch_metadata,
                delivery_instructions=await self._prepare_delivery_instructions(
                    client_requirements,
                    batch_context
                ),
                quality_summary=batch_quality,
                packaging_timestamp=datetime.now(),
                format_type=client_requirements.output_format,
                size_bytes=await self._calculate_package_size(formatted_output)
            )

        except Exception as e:
            return await self._create_error_package(
                package_id,
                batch_context,
                str(e),
                client_requirements
            )

    # Core data extraction and formatting

    async def _extract_core_data(
        self,
        processing_result: Dict[str, Any],
        original_request: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Extract the core data that should be delivered to the client.

        TODO: Customize based on your domain's output structure.
        """
        core_data = {
            "request_id": original_request.get("request_id"),
            "task_type": original_request.get("task_type"),
            "results": processing_result.get("output", {}),
            "confidence": processing_result.get("confidence", 0.0),
            "processing_status": "completed" if processing_result.get("success") else "failed"
        }

        # Add domain-specific core data
        domain_data = await self._extract_domain_specific_data(processing_result, original_request)
        core_data.update(domain_data)

        return core_data

    async def _extract_domain_specific_data(
        self,
        processing_result: Dict[str, Any],
        original_request: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Extract domain-specific data for client delivery.

        TODO: Implement based on your domain's specific outputs.
        Examples:
        - Medical: Patient ID, diagnosis codes, recommendations
        - Financial: Account info, risk scores, compliance status
        - Content: Content analysis, policy violations, recommendations
        """
        # Template implementation
        return {
            "domain": self.domain_name,
            "domain_specific_insights": processing_result.get("domain_insights", {}),
            "recommendations": processing_result.get("recommendations", [])
        }

    async def _apply_domain_formatting(
        self,
        core_data: Dict[str, Any],
        client_requirements: PackagingRequirements
    ) -> Dict[str, Any]:
        """
        Apply domain-specific formatting rules.

        TODO: Implement your domain's formatting requirements.
        """
        formatted_data = core_data.copy()

        # Apply domain-specific formatting
        formatted_data = await self._format_domain_outputs(formatted_data, client_requirements)

        # Apply client-specific field filtering
        if client_requirements.client_specific_fields:
            formatted_data = self._filter_client_fields(
                formatted_data,
                client_requirements.client_specific_fields
            )

        return formatted_data

    async def _format_domain_outputs(
        self,
        data: Dict[str, Any],
        requirements: PackagingRequirements
    ) -> Dict[str, Any]:
        """
        Format outputs according to domain standards.

        TODO: Implement domain-specific output formatting.
        """
        # Template implementation
        return data

    # Output format implementations

    async def _format_output(
        self,
        data: Dict[str, Any],
        output_format: OutputFormat,
        custom_formatting: Optional[Dict[str, Any]] = None
    ) -> Union[str, bytes, Dict[str, Any]]:
        """Format data according to requested output format."""

        if output_format == OutputFormat.JSON:
            return await self._format_as_json(data, custom_formatting)
        elif output_format == OutputFormat.XML:
            return await self._format_as_xml(data, custom_formatting)
        elif output_format == OutputFormat.CSV:
            return await self._format_as_csv(data, custom_formatting)
        elif output_format == OutputFormat.PDF:
            return await self._format_as_pdf(data, custom_formatting)
        elif output_format == OutputFormat.EXCEL:
            return await self._format_as_excel(data, custom_formatting)
        elif output_format == OutputFormat.TEXT:
            return await self._format_as_text(data, custom_formatting)
        elif output_format == OutputFormat.CUSTOM:
            return await self._format_as_custom(data, custom_formatting)
        else:
            # Default to JSON
            return await self._format_as_json(data, custom_formatting)

    async def _format_as_json(
        self,
        data: Dict[str, Any],
        custom_formatting: Optional[Dict[str, Any]] = None
    ) -> str:
        """Format as JSON with optional custom formatting."""
        formatting_options = {
            "indent": 2,
            "sort_keys": True,
            "ensure_ascii": False
        }

        if custom_formatting:
            formatting_options.update(custom_formatting.get("json_options", {}))

        return json.dumps(data, **formatting_options)

    async def _format_as_xml(
        self,
        data: Dict[str, Any],
        custom_formatting: Optional[Dict[str, Any]] = None
    ) -> str:
        """Format as XML."""
        # TODO: Implement XML formatting based on your needs
        # You might want to use libraries like xml.etree.ElementTree or lxml
        return f"<{self.domain_name}_result>{json.dumps(data)}</{self.domain_name}_result>"

    async def _format_as_csv(
        self,
        data: Dict[str, Any],
        custom_formatting: Optional[Dict[str, Any]] = None
    ) -> str:
        """Format as CSV."""
        # TODO: Implement CSV formatting based on your data structure
        # This is a simple example - customize for your domain
        import csv
        import io

        output = io.StringIO()
        writer = csv.writer(output)

        # Write headers
        if isinstance(data.get("results"), list) and data["results"]:
            headers = list(data["results"][0].keys())
            writer.writerow(headers)

            # Write data rows
            for row in data["results"]:
                writer.writerow([row.get(h, "") for h in headers])

        return output.getvalue()

    async def _format_as_pdf(
        self,
        data: Dict[str, Any],
        custom_formatting: Optional[Dict[str, Any]] = None
    ) -> bytes:
        """Format as PDF."""
        # TODO: Implement PDF generation using libraries like reportlab
        # This is a placeholder implementation
        pdf_content = f"Domain: {self.domain_name}\n\nResults:\n{json.dumps(data, indent=2)}"
        return pdf_content.encode('utf-8')

    async def _format_as_excel(
        self,
        data: Dict[str, Any],
        custom_formatting: Optional[Dict[str, Any]] = None
    ) -> bytes:
        """Format as Excel file."""
        # TODO: Implement Excel generation using libraries like openpyxl or xlsxwriter
        # This is a placeholder implementation
        excel_content = f"Domain: {self.domain_name}\n\nResults:\n{json.dumps(data, indent=2)}"
        return excel_content.encode('utf-8')

    async def _format_as_text(
        self,
        data: Dict[str, Any],
        custom_formatting: Optional[Dict[str, Any]] = None
    ) -> str:
        """Format as human-readable text."""
        text_lines = [
            f"{self.domain_name.title()} Domain Results",
            "=" * 40,
            "",
            f"Request ID: {data.get('request_id', 'N/A')}",
            f"Task Type: {data.get('task_type', 'N/A')}",
            f"Status: {data.get('processing_status', 'N/A')}",
            f"Confidence: {data.get('confidence', 0.0):.2f}",
            "",
            "Results:",
            "-" * 20
        ]

        # Add domain-specific text formatting
        domain_text = await self._format_domain_text(data)
        text_lines.extend(domain_text)

        return "\n".join(text_lines)

    async def _format_as_custom(
        self,
        data: Dict[str, Any],
        custom_formatting: Optional[Dict[str, Any]] = None
    ) -> Union[str, bytes, Dict[str, Any]]:
        """Apply custom formatting logic."""
        # TODO: Implement custom formatting based on client requirements
        return data

    async def _format_domain_text(self, data: Dict[str, Any]) -> List[str]:
        """Format domain-specific data as text."""
        # TODO: Implement domain-specific text formatting
        lines = []
        results = data.get("results", {})

        for key, value in results.items():
            lines.append(f"{key}: {value}")

        return lines

    # Metadata and quality summaries

    async def _prepare_metadata(
        self,
        processing_result: Dict[str, Any],
        original_request: Dict[str, Any],
        client_requirements: PackagingRequirements,
        packaging_start: datetime
    ) -> Dict[str, Any]:
        """Prepare comprehensive metadata for the package."""

        metadata = {
            "package_info": {
                "domain": self.domain_name,
                "packaging_timestamp": datetime.now().isoformat(),
                "packaging_duration_ms": (datetime.now() - packaging_start).total_seconds() * 1000,
                "format": client_requirements.output_format.value,
                "delivery_method": client_requirements.delivery_method.value
            },
            "processing_info": {
                "request_id": original_request.get("request_id"),
                "processing_time_ms": processing_result.get("processing_time_ms"),
                "workers_used": processing_result.get("workers_used", []),
                "quality_score": processing_result.get("quality_score"),
                "requires_human_review": processing_result.get("requires_human_review", False)
            }
        }

        # Add optional metadata based on client requirements
        if client_requirements.include_processing_details:
            metadata["detailed_processing"] = await self._get_detailed_processing_info(processing_result)

        # Add domain-specific metadata
        metadata["domain_metadata"] = await self._get_domain_metadata(processing_result, original_request)

        return metadata

    async def _create_quality_summary(
        self,
        processing_result: Dict[str, Any],
        client_requirements: PackagingRequirements
    ) -> Dict[str, Any]:
        """Create quality summary for client."""

        if not client_requirements.include_quality_metrics:
            return {}

        return {
            "overall_quality_score": processing_result.get("quality_score", 0.0),
            "confidence_score": processing_result.get("confidence", 0.0),
            "quality_dimensions": processing_result.get("quality_dimensions", {}),
            "validation_status": "passed" if processing_result.get("quality_passed", True) else "failed",
            "human_review_required": processing_result.get("requires_human_review", False),
            "domain_quality_notes": await self._get_domain_quality_notes(processing_result)
        }

    # Helper methods

    def _filter_client_fields(
        self,
        data: Dict[str, Any],
        allowed_fields: List[str]
    ) -> Dict[str, Any]:
        """Filter data to only include client-requested fields."""
        filtered_data = {}

        for field in allowed_fields:
            if field in data:
                filtered_data[field] = data[field]

        return filtered_data

    async def _anonymize_output(self, output: Union[str, bytes, Dict[str, Any]]) -> Union[str, bytes, Dict[str, Any]]:
        """Anonymize sensitive data in output."""
        # TODO: Implement anonymization based on your domain's requirements
        return output

    async def _encrypt_output(self, output: Union[str, bytes, Dict[str, Any]]) -> bytes:
        """Encrypt output for secure delivery."""
        # TODO: Implement encryption based on client security requirements
        if isinstance(output, str):
            return output.encode('utf-8')
        elif isinstance(output, dict):
            return json.dumps(output).encode('utf-8')
        else:
            return output

    async def _calculate_package_size(self, output: Union[str, bytes, Dict[str, Any]]) -> int:
        """Calculate the size of the packaged output in bytes."""
        if isinstance(output, str):
            return len(output.encode('utf-8'))
        elif isinstance(output, bytes):
            return len(output)
        elif isinstance(output, dict):
            return len(json.dumps(output).encode('utf-8'))
        else:
            return 0

    async def _create_error_package(
        self,
        package_id: str,
        original_request: Dict[str, Any],
        error_message: str,
        client_requirements: PackagingRequirements
    ) -> PackagedResult:
        """Create error package when packaging fails."""

        error_output = {
            "error": True,
            "message": error_message,
            "request_id": original_request.get("request_id"),
            "timestamp": datetime.now().isoformat()
        }

        formatted_output = await self._format_output(
            error_output,
            client_requirements.output_format
        )

        return PackagedResult(
            package_id=package_id,
            client_id=original_request.get("client_id", "unknown"),
            formatted_output=formatted_output,
            metadata={"error": True, "error_message": error_message},
            delivery_instructions={},
            quality_summary={},
            packaging_timestamp=datetime.now(),
            format_type=client_requirements.output_format,
            size_bytes=await self._calculate_package_size(formatted_output)
        )

# Example usage and testing
if __name__ == "__main__":
    import asyncio

    async def test_result_packager():
        """Test the result packager with sample data."""
        packager = DomainResultPackager()

        # Sample processing result
        processing_result = {
            "success": True,
            "output": {
                "analysis": "positive sentiment",
                "score": 0.85,
                "recommendations": ["Continue monitoring", "Implement feedback"]
            },
            "confidence": 0.88,
            "quality_score": 0.92,
            "processing_time_ms": 2500
        }

        # Sample client requirements
        requirements = PackagingRequirements(
            output_format=OutputFormat.JSON,
            delivery_method=DeliveryMethod.API_RESPONSE,
            include_metadata=True,
            include_quality_metrics=True
        )

        # Sample original request
        original_request = {
            "request_id": "test_001",
            "task_type": "sentiment_analysis",
            "client_id": "test_client"
        }

        # Test packaging
        result = await packager.package_for_client(
            processing_result,
            requirements,
            original_request
        )

        print("✅ Packaging test results:")
        print(f"   Package ID: {result.package_id}")
        print(f"   Format: {result.format_type.value}")
        print(f"   Size: {result.size_bytes} bytes")
        print(f"   Quality Score: {result.quality_summary.get('overall_quality_score', 'N/A')}")

    # Run test
    asyncio.run(test_result_packager())