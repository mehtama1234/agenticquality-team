#!/usr/bin/env python3
"""
Guideline Integration Bridge
===========================
Bridges the gap between GuidelineAnalyzer structured output and the adaptive
system by automatically processing new guideline analyses and feeding them
into the adaptive feedback loop.

This module monitors for new GuidelineAnalyzer outputs and converts them into
actionable Backend-MoE configurations through the adaptive system.
"""

import json
import asyncio
import os
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from dataclasses import dataclass, asdict
from pathlib import Path
import logging
import hashlib

# Import adaptive system components
from .guideline_analyzer_processor import GuidelineAnalyzerProcessor
from .feedback_processor import FeedbackSource, AdaptiveFeedbackProcessor
from .adaptive_system_orchestrator import AdaptiveSystemOrchestrator

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class GuidelineAnalysisEvent:
    """Event representing a new GuidelineAnalyzer output"""
    analysis_file_path: str
    analysis_id: str
    client: str
    domain: str
    processed_at: datetime
    configuration_hash: str
    backend_moe_configs: List[Dict[str, Any]]

class GuidelineIntegrationBridge:
    """
    Bridges GuidelineAnalyzer outputs with the adaptive system by:
    1. Monitoring for new GuidelineAnalyzer outputs
    2. Processing them into Backend-MoE configurations
    3. Feeding them into the adaptive system as structured feedback
    4. Tracking configuration changes and their effectiveness
    """

    def __init__(self,
                 guideline_output_directories: List[str] = None,
                 adaptive_orchestrator: AdaptiveSystemOrchestrator = None):

        self.guideline_processor = GuidelineAnalyzerProcessor()
        self.feedback_processor = AdaptiveFeedbackProcessor()
        self.adaptive_orchestrator = adaptive_orchestrator

        # Default directories to monitor
        self.guideline_output_directories = guideline_output_directories or [
            "/home/anishehta/agenticquality/backend-moe/guidelineanalyzer/data/output",
            "/home/anishehta/agenticquality/backend-main",
            "/home/anishehta/agenticquality/annotation_intelligence/guidelines"
        ]

        # Tracking processed files
        self.processed_files = set()
        self.analysis_history = []

        # Configuration change tracking
        self.configuration_changes = {}
        self.effectiveness_tracking = {}

        logger.info(f"GuidelineIntegrationBridge initialized with {len(self.guideline_output_directories)} monitoring directories")

    async def start_monitoring(self):
        """Start continuous monitoring for new GuidelineAnalyzer outputs"""

        logger.info("🔍 Starting GuidelineAnalyzer output monitoring")

        while True:
            try:
                # Discover new guideline analysis files
                new_files = await self._discover_new_guideline_outputs()

                if new_files:
                    logger.info(f"Found {len(new_files)} new GuidelineAnalyzer outputs")

                    # Process each new file
                    for file_path in new_files:
                        await self._process_guideline_output(file_path)

                # Wait before next check (every 30 seconds)
                await asyncio.sleep(30)

            except Exception as e:
                logger.error(f"Error in monitoring loop: {str(e)}")
                await asyncio.sleep(300)  # Wait 5 minutes on error

    async def _discover_new_guideline_outputs(self) -> List[str]:
        """Discover new GuidelineAnalyzer output files"""

        new_files = []

        for directory in self.guideline_output_directories:
            dir_path = Path(directory)

            if not dir_path.exists():
                continue

            # Look for JSON files that look like GuidelineAnalyzer outputs
            for file_path in dir_path.rglob("*.json"):
                # Skip if already processed
                file_str = str(file_path)
                if file_str in self.processed_files:
                    continue

                # Check if file was modified recently (last hour)
                try:
                    file_mtime = datetime.fromtimestamp(file_path.stat().st_mtime)
                    if datetime.now() - file_mtime > timedelta(hours=1):
                        continue

                    # Quick check if this looks like a GuidelineAnalyzer output
                    if await self._is_guideline_analyzer_output(file_path):
                        new_files.append(file_str)
                        self.processed_files.add(file_str)

                except Exception as e:
                    logger.warning(f"Error checking file {file_path}: {str(e)}")
                    continue

        return new_files

    async def _is_guideline_analyzer_output(self, file_path: Path) -> bool:
        """Check if file is a GuidelineAnalyzer output"""

        try:
            with open(file_path, 'r') as f:
                data = json.load(f)

            # Check for expected structure
            required_keys = ['metadata', 'extraction_results']
            if not all(key in data for key in required_keys):
                return False

            # Check for extraction_results structure
            extraction = data.get('extraction_results', {})
            expected_sections = ['requirements', 'workflow', 'quality']
            if not any(section in extraction for section in expected_sections):
                return False

            return True

        except Exception:
            return False

    async def _process_guideline_output(self, file_path: str):
        """Process a single GuidelineAnalyzer output file"""

        try:
            logger.info(f"📋 Processing GuidelineAnalyzer output: {file_path}")

            # Process through GuidelineAnalyzer processor
            processed_result = await self.guideline_processor.process_guideline_analyzer_output(file_path)

            # Create analysis event
            analysis_event = self._create_analysis_event(file_path, processed_result)

            # Convert to feedback source for adaptive system
            feedback_source = await self._convert_to_feedback_source(analysis_event, processed_result)

            # Feed into adaptive system if available
            if self.adaptive_orchestrator and feedback_source:
                await self._feed_to_adaptive_system(feedback_source, analysis_event)

            # Track the analysis
            self.analysis_history.append(analysis_event)

            # Store processed configurations for tracking
            await self._store_configuration_tracking(analysis_event)

            logger.info(f"✅ Successfully processed GuidelineAnalyzer output from {analysis_event.client}")

        except Exception as e:
            logger.error(f"Error processing guideline output {file_path}: {str(e)}")

    def _create_analysis_event(self, file_path: str, processed_result: Dict[str, Any]) -> GuidelineAnalysisEvent:
        """Create analysis event from processed result"""

        metadata = processed_result.get('processing_metadata', {})
        analyzer_metadata = metadata.get('analyzer_metadata', {})

        # Generate analysis ID
        analysis_id = f"analysis_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{hashlib.md5(file_path.encode()).hexdigest()[:8]}"

        # Calculate configuration hash for change tracking
        configs = processed_result.get('backend_moe_configurations', [])
        config_str = json.dumps(configs, sort_keys=True)
        configuration_hash = hashlib.md5(config_str.encode()).hexdigest()

        return GuidelineAnalysisEvent(
            analysis_file_path=file_path,
            analysis_id=analysis_id,
            client=analyzer_metadata.get('client', 'unknown'),
            domain=analyzer_metadata.get('domain', 'general'),
            processed_at=datetime.now(),
            configuration_hash=configuration_hash,
            backend_moe_configs=configs
        )

    async def _convert_to_feedback_source(self,
                                        analysis_event: GuidelineAnalysisEvent,
                                        processed_result: Dict[str, Any]) -> Optional[FeedbackSource]:
        """Convert analysis event to feedback source for adaptive system"""

        try:
            # Create structured feedback data with JSON-serializable format
            feedback_data = {
                'source_type': 'guideline_analysis',
                'analysis_id': analysis_event.analysis_id,
                'client': analysis_event.client,
                'domain': analysis_event.domain,
                'configurations': self._make_json_serializable(analysis_event.backend_moe_configs),
                'requirements': self._make_json_serializable(processed_result.get('processed_requirements', [])),
                'workflow_mappings': self._make_json_serializable(processed_result.get('workflow_mappings', [])),
                'configuration_summary': processed_result.get('configuration_summary', {}),
                'implementation_recommendations': processed_result.get('implementation_recommendations', {}),
                'confidence_scores': self._extract_confidence_scores(processed_result),
                'change_indicators': self._identify_change_indicators(analysis_event, processed_result)
            }

            # Create temporary file for feedback data
            feedback_file_path = f"/tmp/guideline_feedback_{analysis_event.analysis_id}.json"
            with open(feedback_file_path, 'w') as f:
                json.dump(feedback_data, f, indent=2, default=str)

            return FeedbackSource(
                source_id=analysis_event.analysis_id,
                type='guideline_analysis',
                content=feedback_file_path,
                metadata={
                    'analysis_id': analysis_event.analysis_id,
                    'client': analysis_event.client,
                    'domain': analysis_event.domain,
                    'configuration_count': len(analysis_event.backend_moe_configs),
                    'configuration_hash': analysis_event.configuration_hash,
                    'processed_at': analysis_event.processed_at.isoformat()
                },
                timestamp=analysis_event.processed_at.isoformat()
            )

        except Exception as e:
            logger.error(f"Error converting to feedback source: {str(e)}")
            return None

    def _make_json_serializable(self, obj):
        """Convert objects to JSON-serializable format"""
        if isinstance(obj, list):
            return [self._make_json_serializable(item) for item in obj]
        elif isinstance(obj, dict):
            return {key: self._make_json_serializable(value) for key, value in obj.items()}
        elif hasattr(obj, '__dict__'):
            # Convert dataclass or object to dict
            if hasattr(obj, '_asdict'):
                return self._make_json_serializable(obj._asdict())
            else:
                return self._make_json_serializable(obj.__dict__)
        elif hasattr(obj, 'value'):
            # Handle Enum types
            return obj.value
        elif isinstance(obj, (datetime,)):
            return obj.isoformat()
        else:
            return obj

    def _extract_confidence_scores(self, processed_result: Dict[str, Any]) -> Dict[str, float]:
        """Extract confidence scores from processed result"""

        confidence_scores = {}

        # Extract from configurations
        configs = processed_result.get('backend_moe_configurations', [])
        for config in configs:
            config_type = config.get('config_type')
            confidence = config.get('confidence', 0.0)
            confidence_scores[config_type] = confidence

        # Extract from requirements
        requirements = processed_result.get('processed_requirements', [])
        avg_req_confidence = sum(req.get('confidence', 0.0) for req in requirements) / max(len(requirements), 1)
        confidence_scores['requirements_average'] = avg_req_confidence

        return confidence_scores

    def _identify_change_indicators(self,
                                   analysis_event: GuidelineAnalysisEvent,
                                   processed_result: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Identify what changes this analysis indicates"""

        change_indicators = []

        # Check against previous configurations for this client/domain
        previous_config = self._get_previous_configuration(analysis_event.client, analysis_event.domain)

        if previous_config and previous_config.configuration_hash != analysis_event.configuration_hash:
            change_indicators.append({
                'change_type': 'configuration_update',
                'reason': 'New guideline analysis detected different configuration requirements',
                'impact_level': 'medium',
                'previous_hash': previous_config.configuration_hash,
                'new_hash': analysis_event.configuration_hash
            })

        # Check for high-confidence requirements that differ from current system
        configs = analysis_event.backend_moe_configs
        for config in configs:
            if config.get('confidence', 0.0) > 0.85:
                change_indicators.append({
                    'change_type': 'high_confidence_requirement',
                    'config_type': config.get('config_type'),
                    'component_path': config.get('component_path'),
                    'justification': config.get('justification'),
                    'confidence': config.get('confidence')
                })

        return change_indicators

    def _get_previous_configuration(self, client: str, domain: str) -> Optional[GuidelineAnalysisEvent]:
        """Get previous configuration for client/domain"""

        # Find most recent analysis for this client/domain
        matching_analyses = [
            event for event in self.analysis_history
            if event.client == client and event.domain == domain
        ]

        if matching_analyses:
            return max(matching_analyses, key=lambda x: x.processed_at)

        return None

    async def _feed_to_adaptive_system(self, feedback_source: FeedbackSource, analysis_event: GuidelineAnalysisEvent):
        """Feed feedback source to adaptive system"""

        try:
            logger.info(f"🔄 Feeding guideline analysis to adaptive system: {analysis_event.analysis_id}")

            # Trigger manual adaptation with the guideline feedback
            result = await self.adaptive_orchestrator.trigger_manual_adaptation([feedback_source])

            if result.get('success'):
                logger.info(f"✅ Adaptive system successfully processed guideline analysis")

                # Track effectiveness
                self.effectiveness_tracking[analysis_event.analysis_id] = {
                    'fed_to_system': True,
                    'adaptation_triggered': True,
                    'feedback_sources_processed': result.get('feedback_sources_processed', 0),
                    'processed_at': datetime.now()
                }

            else:
                logger.warning(f"⚠️ Adaptive system failed to process guideline analysis: {result.get('error')}")
                self.effectiveness_tracking[analysis_event.analysis_id] = {
                    'fed_to_system': True,
                    'adaptation_triggered': False,
                    'error': result.get('error'),
                    'processed_at': datetime.now()
                }

        except Exception as e:
            logger.error(f"Error feeding to adaptive system: {str(e)}")
            self.effectiveness_tracking[analysis_event.analysis_id] = {
                'fed_to_system': False,
                'error': str(e),
                'processed_at': datetime.now()
            }

    async def _store_configuration_tracking(self, analysis_event: GuidelineAnalysisEvent):
        """Store configuration for change tracking"""

        tracking_key = f"{analysis_event.client}_{analysis_event.domain}"

        self.configuration_changes[tracking_key] = {
            'latest_analysis_id': analysis_event.analysis_id,
            'latest_configuration_hash': analysis_event.configuration_hash,
            'configuration_count': len(analysis_event.backend_moe_configs),
            'last_updated': analysis_event.processed_at,
            'config_types': [config.get('config_type') for config in analysis_event.backend_moe_configs]
        }

    async def process_guideline_file_directly(self, file_path: str) -> Dict[str, Any]:
        """Process a specific guideline file directly (for testing/manual processing)"""

        logger.info(f"🔍 Direct processing of guideline file: {file_path}")

        try:
            # Process through GuidelineAnalyzer processor
            processed_result = await self.guideline_processor.process_guideline_analyzer_output(file_path)

            # Create analysis event
            analysis_event = self._create_analysis_event(file_path, processed_result)

            # Convert to feedback source
            feedback_source = await self._convert_to_feedback_source(analysis_event, processed_result)

            result = {
                'success': True,
                'analysis_event': self._make_json_serializable(asdict(analysis_event)),
                'processed_result': self._make_json_serializable(processed_result),
                'feedback_source': self._make_json_serializable(asdict(feedback_source)) if feedback_source else None,
                'configurations_generated': len(analysis_event.backend_moe_configs)
            }

            # Feed to adaptive system if available
            if self.adaptive_orchestrator and feedback_source:
                await self._feed_to_adaptive_system(feedback_source, analysis_event)
                result['fed_to_adaptive_system'] = True
                result['effectiveness_tracking'] = self.effectiveness_tracking.get(analysis_event.analysis_id)

            logger.info(f"✅ Direct processing completed for {analysis_event.client}")
            return result

        except Exception as e:
            logger.error(f"Error in direct processing: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'file_path': file_path
            }

    def get_integration_status(self) -> Dict[str, Any]:
        """Get current integration status and metrics"""

        return {
            'monitoring_directories': self.guideline_output_directories,
            'processed_files_count': len(self.processed_files),
            'analysis_history_count': len(self.analysis_history),
            'configuration_changes_tracked': len(self.configuration_changes),
            'effectiveness_tracking_count': len(self.effectiveness_tracking),
            'recent_analyses': [
                {
                    'analysis_id': event.analysis_id,
                    'client': event.client,
                    'domain': event.domain,
                    'processed_at': event.processed_at.isoformat(),
                    'config_count': len(event.backend_moe_configs)
                }
                for event in sorted(self.analysis_history, key=lambda x: x.processed_at, reverse=True)[:5]
            ],
            'adaptive_system_connected': self.adaptive_orchestrator is not None
        }

# Example usage and testing
async def test_guideline_integration_bridge():
    """Test the guideline integration bridge"""

    # Initialize bridge
    bridge = GuidelineIntegrationBridge()

    # Test direct file processing
    test_file = "/home/anishehta/agenticquality/backend-main/unified_pipeline_results.json"

    if Path(test_file).exists():
        result = await bridge.process_guideline_file_directly(test_file)

        print("Integration Bridge Test Results:")
        print(f"  Success: {result['success']}")

        if result['success']:
            print(f"  Analysis ID: {result['analysis_event']['analysis_id']}")
            print(f"  Client: {result['analysis_event']['client']}")
            print(f"  Domain: {result['analysis_event']['domain']}")
            print(f"  Configurations: {result['configurations_generated']}")
            print(f"  Fed to adaptive system: {result.get('fed_to_adaptive_system', False)}")
        else:
            print(f"  Error: {result['error']}")

    # Get status
    status = bridge.get_integration_status()
    print(f"\nIntegration Status:")
    print(f"  Monitoring directories: {len(status['monitoring_directories'])}")
    print(f"  Processed files: {status['processed_files_count']}")
    print(f"  Analysis history: {status['analysis_history_count']}")

if __name__ == "__main__":
    asyncio.run(test_guideline_integration_bridge())