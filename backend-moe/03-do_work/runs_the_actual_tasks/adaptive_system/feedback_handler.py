#!/usr/bin/env python3
"""
Adaptive Feedback Processing System
===================================
Processes feedback from multiple sources (Excel files, modified guidelines,
crowd worker insights) and identifies patterns for system adaptation.

This is the core feedback ingestion layer of the meta-adaptive system.
"""

import pandas as pd
import json
import sqlite3
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional, Tuple, Union
from dataclasses import dataclass, asdict
from pathlib import Path
import logging
import hashlib
from collections import defaultdict, Counter
import re

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class FeedbackItem:
    """Single feedback item from any source"""
    feedback_id: str
    source_type: str  # 'excel_correction', 'guideline_modification', 'crowd_worker_insight'
    timestamp: str
    domain: str
    category: str  # 'quality_issue', 'workflow_issue', 'routing_issue', 'capacity_issue'

    # Content
    original_value: Any
    corrected_value: Any
    context: Dict[str, Any]
    reasoning: str

    # Classification
    error_type: Optional[str] = None
    severity: str = 'medium'  # 'low', 'medium', 'high', 'critical'
    compliance_impact: bool = False

    # Metadata
    client_id: Optional[str] = None
    project_id: Optional[str] = None
    annotator_id: Optional[str] = None
    confidence: float = 0.8

@dataclass
class FeedbackSource:
    """Source of feedback data"""
    source_id: str
    type: str  # 'excel_file', 'modified_guideline', 'crowd_worker_report'
    content: Union[str, bytes, Dict[str, Any]]
    metadata: Dict[str, Any]
    timestamp: str

@dataclass
class ErrorCluster:
    """Cluster of related errors indicating systematic pattern"""
    cluster_id: str
    domain: str
    error_type: str
    frequency: int
    consistency: float  # How consistent the error pattern is
    examples: List[FeedbackItem]
    affects_compliance: bool
    suggested_fix: Optional[str] = None
    confidence: float = 0.8

@dataclass
class ChangePattern:
    """Identified pattern that suggests system changes"""
    pattern_id: str
    type: str  # 'systematic_error', 'capacity_optimization', 'quality_refinement'
    description: str
    affected_components: List[str]  # ['routing_rules', 'ai_models', 'workflow_definitions', 'quality_thresholds']
    urgency: str  # 'low', 'medium', 'high', 'critical'
    confidence: float
    examples: List[FeedbackItem]
    impact_estimate: Optional[str] = None

class ExcelFeedbackParser:
    """Parses Excel correction files into structured feedback"""

    def parse(self, excel_content: bytes, metadata: Dict[str, Any]) -> List[FeedbackItem]:
        """Parse Excel file with corrections"""

        try:
            # Read Excel file
            df = pd.read_excel(excel_content)

            # Standardize column names
            df.columns = df.columns.str.lower().str.strip()

            # Expected columns (flexible mapping)
            column_mapping = self._detect_column_mapping(df.columns)

            feedback_items = []

            for index, row in df.iterrows():
                try:
                    # Extract core information
                    original = row.get(column_mapping.get('original', ''), '')
                    corrected = row.get(column_mapping.get('corrected', ''), '')
                    notes = row.get(column_mapping.get('notes', ''), '')

                    if pd.isna(original) or pd.isna(corrected):
                        continue

                    # Create feedback item
                    feedback_item = FeedbackItem(
                        feedback_id=f"excel_{metadata.get('client_id', 'unknown')}_{index}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                        source_type='excel_correction',
                        timestamp=datetime.now().isoformat(),
                        domain=self._detect_domain(str(original) + ' ' + str(corrected)),
                        category=self._classify_error_category(original, corrected, notes),

                        original_value=original,
                        corrected_value=corrected,
                        context={
                            'excel_row': index,
                            'all_row_data': row.to_dict(),
                            'file_metadata': metadata
                        },
                        reasoning=str(notes) if not pd.isna(notes) else '',

                        error_type=self._classify_error_type(original, corrected),
                        severity=self._assess_severity(original, corrected, notes),
                        compliance_impact=self._check_compliance_impact(original, corrected, notes),

                        client_id=metadata.get('client_id'),
                        project_id=metadata.get('project_id'),
                        confidence=0.9  # High confidence for direct corrections
                    )

                    feedback_items.append(feedback_item)

                except Exception as e:
                    logger.warning(f"Error processing Excel row {index}: {e}")
                    continue

            logger.info(f"Parsed {len(feedback_items)} feedback items from Excel file")
            return feedback_items

        except Exception as e:
            logger.error(f"Error parsing Excel file: {e}")
            return []

    def _detect_column_mapping(self, columns: List[str]) -> Dict[str, str]:
        """Detect which columns contain original/corrected/notes data"""

        mapping = {}

        # Common patterns for original value columns
        original_patterns = ['original', 'before', 'current', 'wrong', 'error', 'old']
        for col in columns:
            if any(pattern in col.lower() for pattern in original_patterns):
                mapping['original'] = col
                break

        # Common patterns for corrected value columns
        corrected_patterns = ['corrected', 'correct', 'after', 'new', 'right', 'fixed']
        for col in columns:
            if any(pattern in col.lower() for pattern in corrected_patterns):
                mapping['corrected'] = col
                break

        # Common patterns for notes/reasoning columns
        notes_patterns = ['notes', 'reason', 'comment', 'explanation', 'why']
        for col in columns:
            if any(pattern in col.lower() for pattern in notes_patterns):
                mapping['notes'] = col
                break

        return mapping

    def _detect_domain(self, text: str) -> str:
        """Detect domain from text content"""

        text_lower = text.lower()

        # Healthcare indicators
        healthcare_terms = ['icd', 'medical', 'diagnosis', 'patient', 'clinical', 'healthcare', 'procedure', 'medication']
        if any(term in text_lower for term in healthcare_terms):
            return 'healthcare'

        # Finance indicators
        finance_terms = ['transaction', 'payment', 'financial', 'accounting', 'revenue', 'expense', 'invoice']
        if any(term in text_lower for term in finance_terms):
            return 'finance'

        # Legal indicators
        legal_terms = ['contract', 'legal', 'clause', 'agreement', 'compliance', 'regulation']
        if any(term in text_lower for term in legal_terms):
            return 'legal'

        return 'general'

    def _classify_error_category(self, original: Any, corrected: Any, notes: str) -> str:
        """Classify the type of error/correction"""

        notes_lower = str(notes).lower()

        if any(term in notes_lower for term in ['quality', 'accuracy', 'wrong', 'incorrect']):
            return 'quality_issue'
        elif any(term in notes_lower for term in ['time', 'slow', 'fast', 'deadline', 'capacity']):
            return 'workflow_issue'
        elif any(term in notes_lower for term in ['routing', 'assignment', 'specialist', 'expert']):
            return 'routing_issue'
        elif any(term in notes_lower for term in ['workload', 'capacity', 'volume', 'staffing']):
            return 'capacity_issue'
        else:
            return 'quality_issue'  # Default

    def _classify_error_type(self, original: Any, corrected: Any) -> str:
        """Classify specific error type"""

        original_str = str(original).lower()
        corrected_str = str(corrected).lower()

        # Common error patterns
        if 'icd' in original_str or 'icd' in corrected_str:
            return 'medical_coding_error'
        elif any(term in original_str for term in ['chest pain', 'symptom']):
            return 'symptom_classification_error'
        elif len(original_str) != len(corrected_str):
            return 'format_error'
        else:
            return 'classification_error'

    def _assess_severity(self, original: Any, corrected: Any, notes: str) -> str:
        """Assess severity of the error"""

        notes_lower = str(notes).lower()

        if any(term in notes_lower for term in ['critical', 'urgent', 'compliance', 'regulatory']):
            return 'high'
        elif any(term in notes_lower for term in ['important', 'significant']):
            return 'medium'
        else:
            return 'low'

    def _check_compliance_impact(self, original: Any, corrected: Any, notes: str) -> bool:
        """Check if error has compliance implications"""

        notes_lower = str(notes).lower()
        return any(term in notes_lower for term in [
            'compliance', 'regulatory', 'hipaa', 'sox', 'audit', 'regulation'
        ])

class GuidelineChangeParser:
    """Parses modified guidelines to identify requirement changes"""

    def parse(self, guideline_content: str, metadata: Dict[str, Any]) -> List[FeedbackItem]:
        """Parse guideline modifications"""

        feedback_items = []

        # For now, treat as single feedback item
        # In practice, would do diff analysis to identify specific changes

        feedback_item = FeedbackItem(
            feedback_id=f"guideline_{metadata.get('client_id', 'unknown')}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            source_type='guideline_modification',
            timestamp=datetime.now().isoformat(),
            domain=metadata.get('domain', 'general'),
            category='requirement_change',

            original_value=metadata.get('previous_guideline', ''),
            corrected_value=guideline_content,
            context={
                'guideline_version': metadata.get('version', '1.0'),
                'change_summary': metadata.get('change_summary', ''),
                'file_metadata': metadata
            },
            reasoning=metadata.get('change_reasoning', 'Updated guideline requirements'),

            error_type='requirement_change',
            severity='medium',
            compliance_impact=True,  # Guideline changes often have compliance impact

            client_id=metadata.get('client_id'),
            project_id=metadata.get('project_id'),
            confidence=0.95  # High confidence for official guideline changes
        )

        feedback_items.append(feedback_item)

        logger.info(f"Parsed guideline modification feedback")
        return feedback_items

class CrowdWorkerFeedbackParser:
    """Parses crowd worker insights and operational feedback"""

    def parse(self, feedback_content: Dict[str, Any], metadata: Dict[str, Any]) -> List[FeedbackItem]:
        """Parse crowd worker feedback"""

        feedback_items = []

        # Handle different crowd worker feedback formats
        if isinstance(feedback_content, dict):
            if 'issues' in feedback_content:
                # Structured feedback with multiple issues
                for i, issue in enumerate(feedback_content['issues']):
                    feedback_item = self._create_feedback_item_from_issue(
                        issue, i, metadata
                    )
                    feedback_items.append(feedback_item)
            else:
                # Single feedback item
                feedback_item = self._create_feedback_item_from_content(
                    feedback_content, metadata
                )
                feedback_items.append(feedback_item)

        logger.info(f"Parsed {len(feedback_items)} crowd worker feedback items")
        return feedback_items

    def _create_feedback_item_from_issue(self, issue: Dict[str, Any], index: int, metadata: Dict[str, Any]) -> FeedbackItem:
        """Create feedback item from structured issue"""

        return FeedbackItem(
            feedback_id=f"crowd_{metadata.get('worker_id', 'unknown')}_{index}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            source_type='crowd_worker_insight',
            timestamp=datetime.now().isoformat(),
            domain=issue.get('domain', 'general'),
            category=issue.get('category', 'workflow_issue'),

            original_value=issue.get('current_situation', ''),
            corrected_value=issue.get('suggested_improvement', ''),
            context={
                'worker_experience': metadata.get('worker_experience', ''),
                'task_context': issue.get('task_context', {}),
                'issue_metadata': issue
            },
            reasoning=issue.get('reasoning', ''),

            error_type=issue.get('issue_type', 'workflow_inefficiency'),
            severity=issue.get('severity', 'medium'),
            compliance_impact=issue.get('compliance_impact', False),

            client_id=metadata.get('client_id'),
            project_id=metadata.get('project_id'),
            annotator_id=metadata.get('worker_id'),
            confidence=0.7  # Medium confidence for crowd worker insights
        )

    def _create_feedback_item_from_content(self, content: Dict[str, Any], metadata: Dict[str, Any]) -> FeedbackItem:
        """Create feedback item from unstructured content"""

        return FeedbackItem(
            feedback_id=f"crowd_{metadata.get('worker_id', 'unknown')}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            source_type='crowd_worker_insight',
            timestamp=datetime.now().isoformat(),
            domain=content.get('domain', 'general'),
            category='workflow_issue',

            original_value=content.get('current_process', ''),
            corrected_value=content.get('suggested_improvement', ''),
            context={
                'worker_feedback': content,
                'worker_metadata': metadata
            },
            reasoning=content.get('explanation', ''),

            error_type='operational_inefficiency',
            severity='medium',
            compliance_impact=False,

            client_id=metadata.get('client_id'),
            project_id=metadata.get('project_id'),
            annotator_id=metadata.get('worker_id'),
            confidence=0.7
        )

class FeedbackPatternRecognizer:
    """Identifies systematic patterns in feedback that warrant system changes"""

    def __init__(self):
        self.pattern_threshold = 3  # Minimum occurrences to consider a pattern
        self.consistency_threshold = 0.8  # Minimum consistency for systematic pattern

    def identify_patterns(self, feedback_items: List[FeedbackItem]) -> List[ChangePattern]:
        """Identify systematic patterns across feedback items"""

        patterns = []

        # Pattern 1: Error type clustering
        error_clusters = self._cluster_error_types(feedback_items)
        for cluster in error_clusters:
            if cluster.frequency >= self.pattern_threshold and cluster.consistency >= self.consistency_threshold:
                pattern = ChangePattern(
                    pattern_id=f"error_cluster_{cluster.cluster_id}",
                    type='systematic_error',
                    description=f"Systematic {cluster.error_type} errors in {cluster.domain}",
                    affected_components=self._determine_affected_components(cluster),
                    urgency='high' if cluster.affects_compliance else 'medium',
                    confidence=cluster.confidence,
                    examples=cluster.examples[:5],  # Limit examples
                    impact_estimate=f"Expected to affect {cluster.frequency} similar cases"
                )
                patterns.append(pattern)

        # Pattern 2: Capacity/workflow optimization opportunities
        capacity_patterns = self._identify_capacity_patterns(feedback_items)
        patterns.extend(capacity_patterns)

        # Pattern 3: Quality refinement patterns
        quality_patterns = self._identify_quality_patterns(feedback_items)
        patterns.extend(quality_patterns)

        logger.info(f"Identified {len(patterns)} change patterns")
        return patterns

    def _cluster_error_types(self, feedback_items: List[FeedbackItem]) -> List[ErrorCluster]:
        """Cluster errors by type and domain"""

        clusters = []

        # Group by domain + error type
        error_groups = defaultdict(list)
        for item in feedback_items:
            if item.source_type == 'excel_correction':  # Focus on corrections for error clustering
                key = f"{item.domain}_{item.error_type}"
                error_groups[key].append(item)

        # Analyze each group for clustering
        for key, items in error_groups.items():
            if len(items) >= self.pattern_threshold:
                domain, error_type = key.split('_', 1)

                # Calculate consistency
                consistency = self._calculate_error_consistency(items)

                # Check compliance impact
                affects_compliance = any(item.compliance_impact for item in items)

                cluster = ErrorCluster(
                    cluster_id=hashlib.md5(key.encode()).hexdigest()[:8],
                    domain=domain,
                    error_type=error_type,
                    frequency=len(items),
                    consistency=consistency,
                    examples=items,
                    affects_compliance=affects_compliance,
                    confidence=min(0.95, 0.6 + (consistency * 0.3) + (len(items) * 0.05))
                )

                clusters.append(cluster)

        return clusters

    def _calculate_error_consistency(self, error_items: List[FeedbackItem]) -> float:
        """Calculate how consistent the error pattern is"""

        # Look at similarity of corrections
        corrections = [str(item.corrected_value) for item in error_items]
        original_values = [str(item.original_value) for item in error_items]

        # Simple consistency measure: how often similar corrections are made
        correction_counter = Counter(corrections)
        most_common_correction = correction_counter.most_common(1)[0][1]

        return most_common_correction / len(corrections)

    def _determine_affected_components(self, cluster: ErrorCluster) -> List[str]:
        """Determine which system components should be updated based on error cluster"""

        affected = []

        # Always consider AI model updates for systematic errors
        affected.append('ai_models')

        # If errors are domain-specific, update routing
        if cluster.domain != 'general':
            affected.append('routing_rules')

        # If errors affect compliance, update quality thresholds
        if cluster.affects_compliance:
            affected.append('quality_thresholds')

        # If error frequency is high, may need workflow changes
        if cluster.frequency > 10:
            affected.append('workflow_definitions')

        return affected

    def _identify_capacity_patterns(self, feedback_items: List[FeedbackItem]) -> List[ChangePattern]:
        """Identify capacity and workflow optimization patterns"""

        patterns = []

        # Focus on crowd worker feedback for capacity insights
        capacity_feedback = [
            item for item in feedback_items
            if item.source_type == 'crowd_worker_insight' and item.category == 'capacity_issue'
        ]

        if len(capacity_feedback) >= 2:  # Lower threshold for capacity issues
            pattern = ChangePattern(
                pattern_id=f"capacity_optimization_{datetime.now().strftime('%Y%m%d')}",
                type='capacity_optimization',
                description=f"Capacity optimization opportunities identified from {len(capacity_feedback)} worker reports",
                affected_components=['workflow_definitions', 'routing_rules'],
                urgency='medium',
                confidence=0.7,
                examples=capacity_feedback[:3],
                impact_estimate=f"Potential productivity improvement based on {len(capacity_feedback)} reports"
            )
            patterns.append(pattern)

        return patterns

    def _identify_quality_patterns(self, feedback_items: List[FeedbackItem]) -> List[ChangePattern]:
        """Identify quality refinement patterns"""

        patterns = []

        # Look for guideline changes that affect quality requirements
        guideline_changes = [
            item for item in feedback_items
            if item.source_type == 'guideline_modification'
        ]

        for change in guideline_changes:
            pattern = ChangePattern(
                pattern_id=f"quality_refinement_{change.feedback_id}",
                type='quality_refinement',
                description=f"Quality requirement refinement from guideline update",
                affected_components=['quality_thresholds', 'workflow_definitions'],
                urgency='low',
                confidence=0.95,
                examples=[change],
                impact_estimate="Updated quality standards based on revised guidelines"
            )
            patterns.append(pattern)

        return patterns

class AdaptiveFeedbackProcessor:
    """Main processor for all feedback sources"""

    def __init__(self, db_path: str = "adaptive_feedback.db"):
        self.db_path = db_path
        self.feedback_parsers = {
            'excel_files': ExcelFeedbackParser(),
            'modified_guidelines': GuidelineChangeParser(),
            'crowd_worker_insights': CrowdWorkerFeedbackParser()
        }
        self.pattern_recognizer = FeedbackPatternRecognizer()
        self._initialize_database()

    def _initialize_database(self):
        """Initialize database for storing feedback and patterns"""

        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        # Feedback items table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS feedback_items (
                feedback_id TEXT PRIMARY KEY,
                source_type TEXT,
                timestamp TEXT,
                domain TEXT,
                category TEXT,
                original_value TEXT,
                corrected_value TEXT,
                context TEXT,
                reasoning TEXT,
                error_type TEXT,
                severity TEXT,
                compliance_impact BOOLEAN,
                client_id TEXT,
                project_id TEXT,
                annotator_id TEXT,
                confidence REAL
            )
        ''')

        # Change patterns table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS change_patterns (
                pattern_id TEXT PRIMARY KEY,
                type TEXT,
                description TEXT,
                affected_components TEXT,
                urgency TEXT,
                confidence REAL,
                examples TEXT,
                impact_estimate TEXT,
                created_timestamp TEXT,
                status TEXT DEFAULT 'identified'
            )
        ''')

        conn.commit()
        conn.close()

    async def process_feedback_batch(self, feedback_sources: List[FeedbackSource]) -> List[ChangePattern]:
        """Process multiple feedback sources and identify adaptation patterns"""

        all_feedback_items = []

        # Parse all feedback sources
        for source in feedback_sources:
            try:
                if source.type == 'excel_file':
                    items = self.feedback_parsers['excel_files'].parse(
                        source.content, source.metadata
                    )
                elif source.type == 'modified_guideline':
                    items = self.feedback_parsers['modified_guidelines'].parse(
                        source.content, source.metadata
                    )
                elif source.type == 'crowd_worker_report':
                    items = self.feedback_parsers['crowd_worker_insights'].parse(
                        source.content, source.metadata
                    )
                else:
                    logger.warning(f"Unknown feedback source type: {source.type}")
                    continue

                all_feedback_items.extend(items)

            except Exception as e:
                logger.error(f"Error processing feedback source {source.source_id}: {e}")
                continue

        # Store feedback items
        self._store_feedback_items(all_feedback_items)

        # Identify patterns
        patterns = self.pattern_recognizer.identify_patterns(all_feedback_items)

        # Store patterns
        self._store_change_patterns(patterns)

        logger.info(f"Processed {len(all_feedback_items)} feedback items, identified {len(patterns)} patterns")

        return patterns

    def _store_feedback_items(self, feedback_items: List[FeedbackItem]):
        """Store feedback items in database"""

        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        for item in feedback_items:
            cursor.execute('''
                INSERT OR REPLACE INTO feedback_items VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                item.feedback_id, item.source_type, item.timestamp, item.domain,
                item.category, str(item.original_value), str(item.corrected_value),
                json.dumps(item.context), item.reasoning, item.error_type,
                item.severity, item.compliance_impact, item.client_id,
                item.project_id, item.annotator_id, item.confidence
            ))

        conn.commit()
        conn.close()

    def _store_change_patterns(self, patterns: List[ChangePattern]):
        """Store identified change patterns"""

        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        for pattern in patterns:
            cursor.execute('''
                INSERT OR REPLACE INTO change_patterns VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                pattern.pattern_id, pattern.type, pattern.description,
                json.dumps(pattern.affected_components), pattern.urgency,
                pattern.confidence, json.dumps([asdict(ex) for ex in pattern.examples]),
                pattern.impact_estimate, datetime.now().isoformat(), 'identified'
            ))

        conn.commit()
        conn.close()

    def get_recent_patterns(self, days_back: int = 7) -> List[ChangePattern]:
        """Get recent change patterns for processing"""

        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        cutoff_date = (datetime.now() - timedelta(days=days_back)).isoformat()

        cursor.execute('''
            SELECT * FROM change_patterns
            WHERE created_timestamp > ? AND status = 'identified'
            ORDER BY urgency DESC, confidence DESC
        ''', (cutoff_date,))

        rows = cursor.fetchall()
        conn.close()

        patterns = []
        for row in rows:
            # Reconstruct examples (simplified for now)
            examples = []  # Would deserialize from JSON

            pattern = ChangePattern(
                pattern_id=row[0], type=row[1], description=row[2],
                affected_components=json.loads(row[3]), urgency=row[4],
                confidence=row[5], examples=examples, impact_estimate=row[7]
            )
            patterns.append(pattern)

        return patterns

if __name__ == "__main__":
    # Test the feedback processor
    processor = AdaptiveFeedbackProcessor()

    # Create sample feedback sources
    sample_excel_data = {
        'Original Coding': ['R06.02', 'R06.02', 'Z51.11'],
        'Correct Coding': ['I20.9', 'I25.10', 'Z51.11'],
        'Notes': ['Chest pain in cardiac clinic = cardiac assessment', 'Same pattern', 'Already correct']
    }

    # Convert to Excel bytes (simplified)
    import io
    excel_buffer = io.BytesIO()
    pd.DataFrame(sample_excel_data).to_excel(excel_buffer, index=False)
    excel_content = excel_buffer.getvalue()

    feedback_sources = [
        FeedbackSource(
            source_id='test_excel_001',
            type='excel_file',
            content=excel_content,
            metadata={'client_id': 'test_client', 'project_id': 'test_project', 'domain': 'healthcare'},
            timestamp=datetime.now().isoformat()
        )
    ]

    # Process feedback
    import asyncio
    patterns = asyncio.run(processor.process_feedback_batch(feedback_sources))

    print(f"Test completed: {len(patterns)} patterns identified")
    for pattern in patterns:
        print(f"- {pattern.type}: {pattern.description}")